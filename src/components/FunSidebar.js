import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, Trophy, Coffee, Pizza, Heart, TrendingUp, Zap, Star, Target, Award } from 'lucide-react';
import { 
  getRandomBunkSuggestion, 
  getLifeOutcome, 
  getCrushCorrelationScore, 
  convertToFunUnits,
  calculateCurrentAttendance,
  getDayAwareBunkSuggestion,
  getSubjectSpecificSuggestions,
  getAttendanceAlerts
} from '../utils/calculations';

const FunSidebar = ({ isOpen, onClose, attendance, timetable, semesterData }) => {
  const [showAchievements, setShowAchievements] = useState(false);
  const [bunkSuggestion, setBunkSuggestion] = useState('');
  const [showSubjectSuggestions, setShowSubjectSuggestions] = useState(false);

  const generateBunkSuggestion = () => {
    setBunkSuggestion(getRandomBunkSuggestion());
  };

  const calculateAttendancePercentage = () => {
    if (!timetable || !attendance || Object.keys(attendance).length === 0) {
      return 0;
    }

    let totalPeriods = 0;
    let attendedPeriods = 0;

    Object.values(attendance).forEach(dayAttendance => {
      if (typeof dayAttendance === 'object' && dayAttendance !== null) {
        Object.values(dayAttendance).forEach(isPresent => {
          totalPeriods++;
          if (isPresent) attendedPeriods++;
        });
      }
    });

    return totalPeriods > 0 ? Math.round((attendedPeriods / totalPeriods) * 100) : 0;
  };

  const attendancePercentage = calculateAttendancePercentage();
  const lifeOutcome = getLifeOutcome(attendancePercentage);
  const crushScore = getCrushCorrelationScore(attendancePercentage);
  
  // Get current attendance stats and suggestions
  const currentStats = semesterData ? calculateCurrentAttendance(timetable, attendance, semesterData) : null;
  const dayAwareSuggestion = semesterData ? getDayAwareBunkSuggestion(timetable, attendance, semesterData) : null;
  const subjectSuggestions = semesterData ? getSubjectSpecificSuggestions(timetable, attendance, semesterData) : null;
  const attendanceAlerts = semesterData ? getAttendanceAlerts(timetable, attendance, semesterData) : null;

  const achievements = [
    {
      id: 1,
      title: "First Bunk",
      description: "Skipped your first class",
      icon: "🎯",
      unlocked: Object.keys(attendance).length > 0,
      color: "bg-blue-500"
    },
    {
      id: 2,
      title: "Bunk Master",
      description: "Used 10 bunks",
      icon: "👑",
      unlocked: attendancePercentage < 90,
      color: "bg-purple-500"
    },
    {
      id: 3,
      title: "Perfect Attendance",
      description: "100% attendance for a week",
      icon: "⭐",
      unlocked: attendancePercentage === 100,
      color: "bg-yellow-500"
    },
    {
      id: 4,
      title: "Strategic Bunker",
      description: "Bunked only difficult subjects",
      icon: "🧠",
      unlocked: attendancePercentage < 80,
      color: "bg-green-500"
    },
    {
      id: 5,
      title: "Ghost Student",
      description: "Less than 50% attendance",
      icon: "👻",
      unlocked: attendancePercentage < 50,
      color: "bg-gray-500"
    }
  ];

  const unlockedAchievements = achievements.filter(achievement => achievement.unlocked);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          className="fixed inset-0 z-50 flex justify-end"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
        >
          {/* Backdrop */}
          <motion.div
            className="absolute inset-0 bg-black/50"
            onClick={onClose}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          />

          {/* Sidebar */}
          <motion.div
            className="relative w-full max-w-md bg-gradient-to-b from-purple-900 via-pink-900 to-red-900 text-white shadow-2xl"
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ type: "spring", stiffness: 300, damping: 30 }}
          >
            {/* Header */}
            <div className="flex items-center justify-between p-6 border-b border-white/20">
              <h2 className="text-2xl font-bold bg-gradient-to-r from-yellow-400 to-pink-400 bg-clip-text text-transparent">
                🎭 Bunk Buddy
              </h2>
              <button
                onClick={onClose}
                className="p-2 hover:bg-white/20 rounded-full transition-colors"
              >
                <X className="w-6 h-6" />
              </button>
            </div>

            {/* Content */}
            <div className="p-6 space-y-6 overflow-y-auto max-h-[calc(100vh-120px)]">
              {/* Quick Actions */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-yellow-300">🚀 Quick Actions</h3>
                
                {/* Smart Bunk Suggestion */}
                {dayAwareSuggestion && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/10 p-4 rounded-xl border border-white/20"
                  >
                    <div className="flex items-center space-x-3 mb-3">
                      <span className="text-2xl">{dayAwareSuggestion.icon}</span>
                      <span className="font-medium text-yellow-300">Today's Suggestion</span>
                    </div>
                    <p className="text-center text-sm">{dayAwareSuggestion.message}</p>
                  </motion.div>
                )}

                {/* Random Bunk Suggestion */}
                <motion.button
                  onClick={generateBunkSuggestion}
                  className="w-full bg-gradient-to-r from-blue-600 to-purple-600 p-4 rounded-xl hover:from-blue-700 hover:to-purple-700 transition-all duration-300 transform hover:scale-105"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center space-x-3">
                    <Zap className="w-6 h-6 text-yellow-300" />
                    <span className="font-medium">Get Random Suggestion</span>
                  </div>
                </motion.button>

                {bunkSuggestion && (
                  <motion.div
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="bg-white/10 p-4 rounded-xl border border-white/20"
                  >
                    <p className="text-center text-lg">{bunkSuggestion}</p>
                  </motion.div>
                )}

                {/* Subject-Specific Suggestions */}
                {subjectSuggestions && subjectSuggestions.length > 0 && (
                  <motion.button
                    onClick={() => setShowSubjectSuggestions(true)}
                    className="w-full bg-gradient-to-r from-pink-600 to-red-600 p-4 rounded-xl hover:from-pink-700 hover:to-red-700 transition-all duration-300 transform hover:scale-105"
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center space-x-3">
                      <Target className="w-6 h-6 text-yellow-300" />
                      <span className="font-medium">Subject Suggestions</span>
                    </div>
                  </motion.button>
                )}

                {/* View Achievements */}
                <motion.button
                  onClick={() => setShowAchievements(true)}
                  className="w-full bg-gradient-to-r from-green-600 to-teal-600 p-4 rounded-xl hover:from-green-700 hover:to-teal-700 transition-all duration-300 transform hover:scale-105"
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <div className="flex items-center space-x-3">
                    <Trophy className="w-6 h-6 text-yellow-300" />
                    <span className="font-medium">View Achievements</span>
                  </div>
                </motion.button>
              </div>

              {/* Stats Overview */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-yellow-300">📊 Your Stats</h3>
                
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-white/10 p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold text-green-400">
                      {currentStats ? currentStats.overallAttendance.toFixed(1) : attendancePercentage}%
                    </div>
                    <div className="text-sm text-gray-300">Current Attendance</div>
                  </div>
                  
                  <div className="bg-white/10 p-4 rounded-xl text-center">
                    <div className="text-2xl font-bold text-pink-400">{unlockedAchievements.length}</div>
                    <div className="text-sm text-gray-300">Achievements</div>
                  </div>
                </div>

                {currentStats && (
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-white/10 p-4 rounded-xl text-center">
                      <div className="text-xl font-bold text-blue-400">{currentStats.totalBunksUsed}</div>
                      <div className="text-sm text-gray-300">Bunks Used</div>
                    </div>
                    
                    <div className="bg-white/10 p-4 rounded-xl text-center">
                      <div className="text-xl font-bold text-orange-400">{currentStats.totalBunksRemaining}</div>
                      <div className="text-sm text-gray-300">Bunks Left</div>
                    </div>
                  </div>
                )}

                {/* Life Outcome */}
                <div className="bg-white/10 p-4 rounded-xl border border-white/20">
                  <div className="flex items-center space-x-2 mb-2">
                    <Target className="w-5 h-5 text-yellow-300" />
                    <span className="font-medium text-yellow-300">Life Outcome</span>
                  </div>
                  <p className="text-sm">{lifeOutcome}</p>
                </div>

                {/* Crush Score */}
                <div className="bg-white/10 p-4 rounded-xl border border-white/20">
                  <div className="flex items-center space-x-2 mb-2">
                    <Heart className="w-5 h-5 text-pink-300" />
                    <span className="font-medium text-pink-300">Crush Correlation</span>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold text-pink-400">{Math.round(crushScore.score)}%</div>
                    <p className="text-sm text-gray-300">{crushScore.message}</p>
                  </div>
                </div>
              </div>

              {/* Attendance Alerts */}
              {attendanceAlerts && attendanceAlerts.length > 0 && (
                <div className="space-y-4">
                  <h3 className="text-lg font-semibold text-yellow-300">🚨 Alerts</h3>
                  
                  <div className="space-y-2">
                    {attendanceAlerts.slice(0, 3).map((alert, index) => (
                      <motion.div
                        key={index}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                        className={`p-3 rounded-xl border-l-4 ${
                          alert.type === 'danger' 
                            ? 'bg-red-500/20 border-red-400 text-red-200' 
                            : 'bg-yellow-500/20 border-yellow-400 text-yellow-200'
                        }`}
                      >
                        <div className="flex items-center space-x-2">
                          <span className="text-sm">{alert.icon}</span>
                          <span className="text-sm font-medium">{alert.message}</span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </div>
              )}

              {/* Fun Facts */}
              <div className="space-y-4">
                <h3 className="text-lg font-semibold text-yellow-300">🎉 Fun Facts</h3>
                
                <div className="space-y-3">
                  <div className="bg-white/10 p-3 rounded-xl">
                    <div className="flex items-center space-x-2">
                      <Coffee className="w-4 h-4 text-orange-400" />
                      <span className="text-sm">Coffee consumed: {convertToFunUnits(attendancePercentage, 'coffee')}</span>
                    </div>
                  </div>
                  
                  <div className="bg-white/10 p-3 rounded-xl">
                    <div className="flex items-center space-x-2">
                      <Pizza className="w-4 h-4 text-red-400" />
                      <span className="text-sm">Pizzas earned: {convertToFunUnits(100 - attendancePercentage, 'pizzas')}</span>
                    </div>
                  </div>
                  
                  <div className="bg-white/10 p-3 rounded-xl">
                    <div className="flex items-center space-x-2">
                      <TrendingUp className="w-4 h-4 text-green-400" />
                      <span className="text-sm">Productivity: {attendancePercentage > 80 ? 'High' : attendancePercentage > 60 ? 'Medium' : 'Low'}</span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Achievements Modal */}
          <AnimatePresence>
            {showAchievements && (
              <motion.div
                className="fixed inset-0 z-60 flex items-center justify-center p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="absolute inset-0 bg-black/70"
                  onClick={() => setShowAchievements(false)}
                />
                
                <motion.div
                  className="relative bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 text-white rounded-2xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-yellow-300">🏆 Achievements</h2>
                    <button
                      onClick={() => setShowAchievements(false)}
                      className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {achievements.map((achievement) => (
                      <motion.div
                        key={achievement.id}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                          achievement.unlocked
                            ? `${achievement.color} border-white/30`
                            : 'bg-gray-800/50 border-gray-600 text-gray-400'
                        }`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: achievement.id * 0.1 }}
                      >
                        <div className="flex items-center space-x-3">
                          <span className="text-2xl">{achievement.icon}</span>
                          <div className="flex-1">
                            <h3 className={`font-semibold ${achievement.unlocked ? 'text-white' : 'text-gray-400'}`}>
                              {achievement.title}
                            </h3>
                            <p className={`text-sm ${achievement.unlocked ? 'text-gray-200' : 'text-gray-500'}`}>
                              {achievement.description}
                            </p>
                          </div>
                          {achievement.unlocked && (
                            <Award className="w-6 h-6 text-yellow-400" />
                          )}
                        </div>
                      </motion.div>
                    ))}
                  </div>

                  <div className="mt-6 text-center">
                    <p className="text-sm text-gray-300">
                      {unlockedAchievements.length} of {achievements.length} achievements unlocked
                    </p>
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>

          {/* Subject-Specific Suggestions Modal */}
          <AnimatePresence>
            {showSubjectSuggestions && subjectSuggestions && (
              <motion.div
                className="fixed inset-0 z-60 flex items-center justify-center p-4"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
              >
                <motion.div
                  className="absolute inset-0 bg-black/70"
                  onClick={() => setShowSubjectSuggestions(false)}
                />
                
                <motion.div
                  className="relative bg-gradient-to-br from-purple-900 via-pink-900 to-red-900 text-white rounded-2xl p-6 max-w-md w-full max-h-[80vh] overflow-y-auto"
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0.8, opacity: 0 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  <div className="flex items-center justify-between mb-6">
                    <h2 className="text-2xl font-bold text-yellow-300">📚 Subject Suggestions</h2>
                    <button
                      onClick={() => setShowSubjectSuggestions(false)}
                      className="p-2 hover:bg-white/20 rounded-full transition-colors"
                    >
                      <X className="w-6 h-6" />
                    </button>
                  </div>

                  <div className="space-y-4">
                    {subjectSuggestions.map((subject, index) => (
                      <motion.div
                        key={subject.subject}
                        className={`p-4 rounded-xl border-2 transition-all duration-300 ${
                          subject.canBunk
                            ? 'bg-green-600/30 border-green-400 text-green-200'
                            : 'bg-red-600/30 border-red-400 text-red-200'
                        }`}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: index * 0.1 }}
                      >
                        <div className="flex items-center justify-between mb-2">
                          <h3 className="font-semibold text-lg">{subject.subject}</h3>
                          <span className={`text-2xl font-bold ${
                            subject.attendance >= 90 ? 'text-green-400' :
                            subject.attendance >= 75 ? 'text-blue-400' :
                            subject.attendance >= 70 ? 'text-yellow-400' :
                            'text-red-400'
                          }`}>
                            {subject.attendance.toFixed(1)}%
                          </span>
                        </div>
                        <p className="text-sm mb-2">{subject.suggestion.message}</p>
                        <div className="flex items-center justify-between text-xs">
                          <span>Bunks remaining: {subject.remainingBunks}</span>
                          <span className={`font-medium ${
                            subject.canBunk ? 'text-green-400' : 'text-red-400'
                          }`}>
                            {subject.canBunk ? '✅ Can bunk' : '❌ Don\'t bunk'}
                          </span>
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </motion.div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      )}
    </AnimatePresence>
  );
};

export default FunSidebar; 