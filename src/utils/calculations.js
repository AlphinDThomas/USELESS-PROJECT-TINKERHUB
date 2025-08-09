import { differenceInWeeks, isWeekend, addDays, format, isToday, getDay, startOfDay } from 'date-fns';

export function calculateWeeks(startDate, endDate) {
  if (!startDate || !endDate) return 0;
  
  const start = new Date(startDate);
  const end = new Date(endDate);
  
  // Calculate total days between start and end
  const totalDays = Math.ceil((end - start) / (1000 * 60 * 60 * 24));
  
  // Calculate working weeks (Monday-Friday)
  let workingDays = 0;
  let currentDate = new Date(start);
  
  for (let i = 0; i <= totalDays; i++) {
    const dayOfWeek = currentDate.getDay();
    if (dayOfWeek >= 1 && dayOfWeek <= 5) { // Monday = 1, Friday = 5
      workingDays++;
    }
    currentDate = addDays(currentDate, 1);
  }
  
  return Math.ceil(workingDays / 5); // Convert working days to weeks
}

export function calculateAttendance(timetable, attendance, totalWeeks) {
  if (!timetable || !totalWeeks) {
    return {
      overallAttendance: 0,
      totalBunksUsed: 0,
      totalBunksRemaining: 0,
      subjectStats: {}
    };
  }

  let totalPeriods = 0;
  let attendedPeriods = 0;
  const subjectStats = {};

  // Calculate total periods and attendance for each subject
  Object.entries(timetable).forEach(([dayName, daySchedule]) => {
    if (Array.isArray(daySchedule)) {
      daySchedule.forEach(period => {
        const subject = period.subject;
        const hours = period.hours;
        const totalSubjectPeriods = totalWeeks * hours;
        
        if (!subjectStats[subject]) {
          subjectStats[subject] = {
            totalPeriods: 0,
            attendedPeriods: 0,
            bunksUsed: 0,
            attendance: 0,
            maxBunks: 0,
            remainingBunks: 0
          };
        }
        
        subjectStats[subject].totalPeriods += totalSubjectPeriods;
        totalPeriods += totalSubjectPeriods;
      });
    }
  });

  // Calculate attendance for each subject
  Object.entries(attendance).forEach(([dateKey, dayAttendance]) => {
    if (typeof dayAttendance === 'object' && dayAttendance !== null) {
      Object.entries(dayAttendance).forEach(([periodId, isPresent]) => {
        if (typeof isPresent === 'boolean') {
          // Find the subject for this period
          Object.entries(timetable).forEach(([dayName, daySchedule]) => {
            if (Array.isArray(daySchedule)) {
              const period = daySchedule.find(p => p.id === periodId);
              if (period) {
                const subject = period.subject;
                if (subjectStats[subject]) {
                  if (isPresent) {
                    subjectStats[subject].attendedPeriods++;
                    attendedPeriods++;
                  } else {
                    subjectStats[subject].bunksUsed++;
                  }
                }
              }
            }
          });
        }
      });
    }
  });

  // Calculate percentages and remaining bunks for each subject
  Object.values(subjectStats).forEach(stats => {
    stats.attendance = stats.totalPeriods > 0 ? (stats.attendedPeriods / stats.totalPeriods) * 100 : 0;
    stats.maxBunks = Math.floor(stats.totalPeriods * 0.25); // 75% minimum attendance
    stats.remainingBunks = Math.max(0, stats.maxBunks - stats.bunksUsed);
  });

  const overallAttendance = totalPeriods > 0 ? (attendedPeriods / totalPeriods) * 100 : 0;
  const totalBunksUsed = Object.values(subjectStats).reduce((sum, stats) => sum + stats.bunksUsed, 0);
  const totalBunksRemaining = Object.values(subjectStats).reduce((sum, stats) => sum + stats.remainingBunks, 0);

  return {
    overallAttendance,
    totalBunksUsed,
    totalBunksRemaining,
    subjectStats
  };
}

// New function to calculate attendance up to present date
export function calculateCurrentAttendance(timetable, attendance, semesterData) {
  if (!timetable || !semesterData || !semesterData.startDate) {
    return {
      overallAttendance: 0,
      subjectStats: {}
    };
  }

  const startDate = new Date(semesterData.startDate);
  const today = startOfDay(new Date());
  const endDate = semesterData.endDate ? new Date(semesterData.endDate) : today;
  
  // Use the earlier of today or semester end date
  const currentEndDate = today < endDate ? today : endDate;
  
  // Calculate weeks from start to current date
  const currentWeeks = calculateWeeks(startDate, currentEndDate);
  
  return calculateAttendance(timetable, attendance, currentWeeks);
}

// Smart bunk suggestions based on attendance percentage
export function getSmartBunkSuggestion(attendancePercentage) {
  if (attendancePercentage >= 90) {
    return {
      type: 'strong_suggestion',
      message: "🎉 Your attendance is excellent! You can definitely bunk today without any worries!",
      icon: "🚀",
      color: "text-green-600",
      bgColor: "bg-green-100",
      borderColor: "border-green-300"
    };
  } else if (attendancePercentage >= 75) {
    return {
      type: 'suggestion',
      message: "😎 Your attendance is good! You can probably bunk today safely.",
      icon: "👍",
      color: "text-blue-600",
      bgColor: "bg-blue-100",
      borderColor: "border-blue-300"
    };
  } else if (attendancePercentage >= 70) {
    return {
      type: 'warning',
      message: "⚠️ Your attendance is close to 75%. Be careful about bunking today!",
      icon: "⚠️",
      color: "text-yellow-600",
      bgColor: "bg-yellow-100",
      borderColor: "border-yellow-300"
    };
  } else {
    return {
      type: 'danger',
      message: "🚨 Your attendance is below 75%! Don't bunk today - you need to attend!",
      icon: "🚨",
      color: "text-red-600",
      bgColor: "bg-red-100",
      borderColor: "border-red-300"
    };
  }
}

// Day-aware bunk suggestions
export function getDayAwareBunkSuggestion(timetable, attendance, semesterData) {
  const today = new Date();
  const dayOfWeek = getDay(today);
  
  // Only show suggestions on weekdays
  if (dayOfWeek === 0 || dayOfWeek === 6) {
    return {
      type: 'weekend',
      message: "🎉 It's the weekend! No classes today!",
      icon: "🎉",
      color: "text-purple-600",
      bgColor: "bg-purple-100",
      borderColor: "border-purple-300"
    };
  }

  // Get current attendance stats
  const currentStats = calculateCurrentAttendance(timetable, attendance, semesterData);
  
  // Check if there are classes today
  const dayNames = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
  const todaySchedule = timetable[dayNames[dayOfWeek]] || [];
  
  if (todaySchedule.length === 0) {
    return {
      type: 'no_classes',
      message: "😴 No classes scheduled for today!",
      icon: "😴",
      color: "text-gray-600",
      bgColor: "bg-gray-100",
      borderColor: "border-gray-300"
    };
  }

  // Get overall suggestion
  const overallSuggestion = getSmartBunkSuggestion(currentStats.overallAttendance);
  
  return {
    ...overallSuggestion,
    subjects: todaySchedule.map(period => period.subject),
    dayName: dayNames[dayOfWeek]
  };
}

// Subject-specific bunk suggestions
export function getSubjectSpecificSuggestions(timetable, attendance, semesterData) {
  const currentStats = calculateCurrentAttendance(timetable, attendance, semesterData);
  const suggestions = [];
  
  Object.entries(currentStats.subjectStats).forEach(([subject, stats]) => {
    const suggestion = getSmartBunkSuggestion(stats.attendance);
    
    suggestions.push({
      subject,
      attendance: stats.attendance,
      remainingBunks: stats.remainingBunks,
      suggestion: suggestion,
      canBunk: stats.attendance >= 75
    });
  });
  
  return suggestions.sort((a, b) => b.attendance - a.attendance);
}

// Get next working day
export function getNextWorkingDay(currentDate = new Date()) {
  const dayOfWeek = getDay(currentDate);
  
  if (dayOfWeek === 5) { // Friday
    return addDays(currentDate, 3); // Monday
  } else if (dayOfWeek === 6) { // Saturday
    return addDays(currentDate, 2); // Monday
  } else {
    return addDays(currentDate, 1); // Next day
  }
}

// Get attendance alerts
export function getAttendanceAlerts(timetable, attendance, semesterData) {
  const alerts = [];
  const currentStats = calculateCurrentAttendance(timetable, attendance, semesterData);
  
  // Overall attendance alerts
  if (currentStats.overallAttendance < 75) {
    alerts.push({
      type: 'danger',
      message: `Overall attendance is ${currentStats.overallAttendance.toFixed(1)}% - below 75% threshold!`,
      icon: "🚨"
    });
  } else if (currentStats.overallAttendance < 80) {
    alerts.push({
      type: 'warning',
      message: `Overall attendance is ${currentStats.overallAttendance.toFixed(1)}% - getting close to threshold!`,
      icon: "⚠️"
    });
  }
  
  // Subject-specific alerts
  Object.entries(currentStats.subjectStats).forEach(([subject, stats]) => {
    if (stats.attendance < 75) {
      alerts.push({
        type: 'danger',
        message: `${subject}: ${stats.attendance.toFixed(1)}% attendance - needs attention!`,
        icon: "📚"
      });
    } else if (stats.attendance < 80) {
      alerts.push({
        type: 'warning',
        message: `${subject}: ${stats.attendance.toFixed(1)}% attendance - monitor closely!`,
        icon: "📖"
      });
    }
  });
  
  return alerts;
}

export function getRandomBunkSuggestion() {
  const suggestions = [
    "Bunk today, it's a sunny day! ☀️",
    "Skipping maths improves your artistic vision by 23% 🎨",
    "Your bed is calling your name louder than the professor 📚",
    "Netflix has better plot development than this lecture 🍿",
    "Your future self will thank you for this strategic bunk ⏰",
    "The cafeteria food tastes better when you're not in class 🍕",
    "Your attendance percentage is like a diet - sometimes you need a cheat day 🎯",
    "Bunking builds character and resilience 💪",
    "The library is quieter when everyone else is in class 🤫",
    "Your pet needs attention more than this lecture 🐕"
  ];
  
  return suggestions[Math.floor(Math.random() * suggestions.length)];
}

export function getLifeOutcome(attendancePercentage) {
  if (attendancePercentage >= 95) return "Government agent with no social life 🕴️";
  if (attendancePercentage >= 90) return "Motivational speaker for bunkers 🎤";
  if (attendancePercentage >= 80) return "Professional Netflix critic 🍿";
  if (attendancePercentage >= 70) return "Owner of a stale bread bakery 🥖";
  if (attendancePercentage >= 60) return "Professional procrastinator ⏰";
  if (attendancePercentage >= 50) return "Master of excuses 🎭";
  if (attendancePercentage >= 40) return "Professional bunker 🏃‍♂️";
  if (attendancePercentage >= 30) return "Legendary ghost student 👻";
  if (attendancePercentage >= 20) return "Mythical creature 🦄";
  return "Probably graduated from the University of Life 🎓";
}

export function getCrushCorrelationScore(attendancePercentage) {
  const baseScore = Math.random() * 100;
  const attendanceBonus = attendancePercentage * 0.3;
  const finalScore = Math.min(100, baseScore + attendanceBonus);
  
  if (finalScore >= 90) return { score: finalScore, message: "Your crush definitely noticed you! 💕" };
  if (finalScore >= 70) return { score: finalScore, message: "Your crush might have noticed you... 🤔" };
  if (finalScore >= 50) return { score: finalScore, message: "Your crush probably thinks you're a ghost 👻" };
  return { score: finalScore, message: "Your crush doesn't know you exist 😅" };
}

export function convertToFunUnits(value, unitType) {
  const units = {
    attendance: { name: '🍌 bananas', ratio: 1 },
    bunks: { name: '🥟 samosas', ratio: 1 },
    coffee: { name: '☕ liters of coffee', ratio: 1 },
    pizzas: { name: '🍕 pizzas', ratio: 1 },
    memes: { name: '😂 memes', ratio: 1 }
  };
  
  const unit = units[unitType] || units.bananas;
  const convertedValue = Math.round(value / unit.ratio);
  
  return `${convertedValue} ${unit.name}`;
} 