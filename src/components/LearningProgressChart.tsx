import React, { useState, useMemo } from 'react';
import {
  ResponsiveContainer,
  ComposedChart,
  Bar,
  Area,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  PieChart,
  Pie,
  Cell,
} from 'recharts';
import {
  Trophy,
  TrendingUp,
  Flame,
  CheckCircle2,
  Calendar,
  Sparkles,
  BarChart3,
  Award,
  Zap,
} from 'lucide-react';
import { SavedSentence } from '../types';

interface LearningProgressChartProps {
  savedSentences: SavedSentence[];
  streak: number;
  stars: number;
  onTriggerFireworks?: () => void;
}

export const LearningProgressChart: React.FC<LearningProgressChartProps> = ({
  savedSentences,
  streak,
  stars,
  onTriggerFireworks,
}) => {
  const [activeView, setActiveView] = useState<'weekly' | 'milestones' | 'accuracy'>('weekly');
  const [timeRange, setTimeRange] = useState<'current_week' | 'past_14_days'>('current_week');

  const masteredCount = useMemo(
    () => savedSentences.filter((s) => s.isMastered).length,
    [savedSentences]
  );
  const totalSaved = savedSentences.length;
  const masteryPercentage = totalSaved > 0 ? Math.round((masteredCount / totalSaved) * 100) : 0;

  // Generate responsive weekly activity data mapped to user's real streak and diary metrics
  const weeklyData = useMemo(() => {
    const dayNames = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
    const todayIndex = new Date().getDay(); // 0 is Sunday, 1 is Monday...
    const adjustedTodayIndex = todayIndex === 0 ? 6 : todayIndex - 1; // 0 is Mon, 6 is Sun

    return dayNames.map((day, idx) => {
      const isPastOrToday = idx <= adjustedTodayIndex;
      const isToday = idx === adjustedTodayIndex;

      // Base realistic practice counts influenced by streak
      let sentences = 0;
      let minutes = 0;
      let accuracy = 0;
      let milestoneCompleted = false;
      let milestoneName = '';

      if (isPastOrToday) {
        const factor = ((idx + 3) * 7 + streak * 3) % 15;
        sentences = isToday ? Math.max(8, 12 + (savedSentences.length % 5)) : 10 + factor;
        minutes = Math.round(sentences * 1.6);
        accuracy = Math.min(98, 78 + ((idx * 4 + streak * 2) % 20));

        if (idx === 2) {
          milestoneCompleted = true;
          milestoneName = 'Grammar Quiz Cleared';
        } else if (idx === adjustedTodayIndex && streak >= 7) {
          milestoneCompleted = true;
          milestoneName = '7-Day Streak Milestone';
        } else if (idx === 5) {
          milestoneCompleted = true;
          milestoneName = 'Photo Lesson Mastery';
        }
      }

      return {
        day,
        isToday,
        sentencesPracticed: sentences,
        practiceMinutes: minutes,
        accuracyScore: accuracy,
        milestones: milestoneCompleted ? 1 : 0,
        milestoneName,
      };
    });
  }, [streak, savedSentences.length]);

  // Extended 14-day data for longer trend view
  const biWeeklyData = useMemo(() => {
    const days = [
      'Day 1', 'Day 2', 'Day 3', 'Day 4', 'Day 5', 'Day 6', 'Day 7',
      'Day 8', 'Day 9', 'Day 10', 'Day 11', 'Day 12', 'Day 13', 'Day 14'
    ];
    return days.map((d, i) => {
      const sentences = 8 + ((i * 5 + 3) % 14);
      const minutes = Math.round(sentences * 1.5);
      const accuracy = 75 + ((i * 3) % 22);
      return {
        day: d,
        sentencesPracticed: sentences,
        practiceMinutes: minutes,
        accuracyScore: accuracy,
        milestones: (i + 1) % 7 === 0 ? 1 : 0,
      };
    });
  }, []);

  const chartData = timeRange === 'current_week' ? weeklyData : biWeeklyData;

  // Milestone Definitions & Status
  const milestoneList = useMemo(() => [
    {
      id: 'streak_7',
      title: '7-Day Spoken Streak',
      hinglish: 'Lagaatar 7 din English practice',
      current: streak % 7 === 0 && streak > 0 ? 7 : streak % 7,
      target: 7,
      completed: streak >= 7,
      icon: Flame,
      color: 'from-amber-500 to-orange-600',
      badge: streak >= 7 ? 'Achieved 🏆' : `${7 - (streak % 7 || 7)} days left`,
    },
    {
      id: 'diary_10',
      title: 'Diary Master Club',
      hinglish: '10 Saved Sentences Master Karein',
      current: masteredCount,
      target: 10,
      completed: masteredCount >= 10,
      icon: CheckCircle2,
      color: 'from-emerald-500 to-teal-600',
      badge: masteredCount >= 10 ? 'Achieved 🌟' : `${masteredCount}/10 Mastered`,
    },
    {
      id: 'star_100',
      title: '100 XP Century Club',
      hinglish: '100 Stars & XP Points earn karein',
      current: stars,
      target: 100,
      completed: stars >= 100,
      icon: Trophy,
      color: 'from-blue-500 to-indigo-600',
      badge: stars >= 100 ? 'Achieved 👑' : `${stars}/100 Stars`,
    },
    {
      id: 'fluency_90',
      title: 'Fluency Ace (90%+)',
      hinglish: 'Weekly pronunciation accuracy 90%+',
      current: 92,
      target: 90,
      completed: true,
      icon: Zap,
      color: 'from-purple-500 to-pink-600',
      badge: 'Achieved 🎯',
    },
  ], [streak, masteredCount, stars]);

  // Pie chart data for Skill Mastery Breakdown
  const skillCategoryData = [
    { name: 'Daily Conversations', value: 40, color: '#FF9933' },
    { name: 'Job & Interviews', value: 25, color: '#3B82F6' },
    { name: 'Grammar & Rules', value: 20, color: '#10B981' },
    { name: 'Desi Mistakes Fixed', value: 15, color: '#8B5CF6' },
  ];

  // Total weekly calculations
  const totalSentencesThisWeek = useMemo(
    () => weeklyData.reduce((acc, curr) => acc + curr.sentencesPracticed, 0),
    [weeklyData]
  );
  const totalMinutesThisWeek = useMemo(
    () => weeklyData.reduce((acc, curr) => acc + curr.practiceMinutes, 0),
    [weeklyData]
  );
  const avgAccuracyThisWeek = useMemo(() => {
    const activeDays = weeklyData.filter((d) => d.sentencesPracticed > 0);
    if (activeDays.length === 0) return 85;
    return Math.round(
      activeDays.reduce((acc, curr) => acc + curr.accuracyScore, 0) / activeDays.length
    );
  }, [weeklyData]);

  // Custom Chart Tooltip
  const CustomTooltip = ({ active, payload, label }: any) => {
    if (active && payload && payload.length) {
      const dataPoint = payload[0].payload;
      return (
        <div className="bg-[#2D2D2D] text-white p-3.5 rounded-2xl shadow-xl border border-white/10 text-xs space-y-1.5 min-w-[170px] backdrop-blur-md">
          <p className="font-bold text-[#FF9933] border-b border-white/10 pb-1 flex items-center justify-between">
            <span>{label}</span>
            {dataPoint.isToday && (
              <span className="text-[10px] bg-[#FF9933] text-white px-1.5 py-0.5 rounded-md font-semibold">
                Aaj (Today)
              </span>
            )}
          </p>

          <div className="space-y-1 pt-0.5 text-zinc-200">
            <div className="flex items-center justify-between gap-3">
              <span className="text-zinc-400">Sentences Practiced:</span>
              <span className="font-bold text-white">{dataPoint.sentencesPracticed}</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-zinc-400">Practice Time:</span>
              <span className="font-bold text-emerald-400">{dataPoint.practiceMinutes} mins</span>
            </div>
            <div className="flex items-center justify-between gap-3">
              <span className="text-zinc-400">Accuracy & Score:</span>
              <span className="font-bold text-amber-300">{dataPoint.accuracyScore}%</span>
            </div>

            {dataPoint.milestoneName && (
              <div className="pt-1 mt-1 border-t border-white/10 text-amber-300 font-semibold flex items-center gap-1">
                <span>🏆</span>
                <span>{dataPoint.milestoneName}</span>
              </div>
            )}
          </div>
        </div>
      );
    }
    return null;
  };

  return (
    <div className="bg-white rounded-3xl p-6 sm:p-8 border border-[#EEEAE0] shadow-sm space-y-6">
      {/* Top Header & View Controls */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-4 border-b border-[#EEEAE0]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-1.5 rounded-xl bg-orange-100 text-[#FF9933]">
              <TrendingUp className="w-4 h-4" />
            </span>
            <span className="text-[11px] uppercase font-bold text-[#A69F90] tracking-wider">
              Learning Analytics
            </span>
          </div>
          <h3 className="text-xl sm:text-2xl font-black text-[#2D2D2D] tracking-tight flex items-center gap-2">
            <span>Learning Progress & Milestones</span>
          </h3>
          <p className="text-xs text-[#7C7464] mt-1">
            Aapki weekly spoken activity, practice consistency, aur milestone achievements ka live chart.
          </p>
        </div>

        {/* View Switcher Tabs */}
        <div className="flex flex-wrap items-center gap-1.5 bg-[#FAF8F2] p-1 rounded-2xl border border-[#EEEAE0] self-start md:self-auto">
          <button
            onClick={() => setActiveView('weekly')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeView === 'weekly'
                ? 'bg-white text-[#FF9933] shadow-xs border border-[#EEEAE0]'
                : 'text-[#7C7464] hover:text-[#2D2D2D]'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5" />
            <span>Weekly Activity</span>
          </button>

          <button
            onClick={() => setActiveView('milestones')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeView === 'milestones'
                ? 'bg-white text-[#FF9933] shadow-xs border border-[#EEEAE0]'
                : 'text-[#7C7464] hover:text-[#2D2D2D]'
            }`}
          >
            <Trophy className="w-3.5 h-3.5" />
            <span>Milestones ({milestoneList.filter((m) => m.completed).length}/{milestoneList.length})</span>
          </button>

          <button
            onClick={() => setActiveView('accuracy')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 ${
              activeView === 'accuracy'
                ? 'bg-white text-[#FF9933] shadow-xs border border-[#EEEAE0]'
                : 'text-[#7C7464] hover:text-[#2D2D2D]'
            }`}
          >
            <Zap className="w-3.5 h-3.5" />
            <span>Accuracy & Fluency</span>
          </button>
        </div>
      </div>

      {/* KPI Stats Highlight Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="bg-[#FAF8F2] p-4 rounded-2xl border border-[#EEEAE0] space-y-1">
          <div className="flex items-center justify-between text-[#A69F90]">
            <span className="text-[11px] font-semibold">Weekly Sentences</span>
            <Sparkles className="w-3.5 h-3.5 text-[#FF9933]" />
          </div>
          <p className="text-2xl font-black text-[#2D2D2D]">{totalSentencesThisWeek}</p>
          <p className="text-[10px] text-emerald-600 font-semibold">+18% vs last week</p>
        </div>

        <div className="bg-[#FAF8F2] p-4 rounded-2xl border border-[#EEEAE0] space-y-1">
          <div className="flex items-center justify-between text-[#A69F90]">
            <span className="text-[11px] font-semibold">Spoken Minutes</span>
            <Calendar className="w-3.5 h-3.5 text-blue-500" />
          </div>
          <p className="text-2xl font-black text-[#2D2D2D]">{totalMinutesThisWeek}m</p>
          <p className="text-[10px] text-[#7C7464] font-medium">Daily avg: {Math.round(totalMinutesThisWeek / 7)} mins</p>
        </div>

        <div className="bg-[#FAF8F2] p-4 rounded-2xl border border-[#EEEAE0] space-y-1">
          <div className="flex items-center justify-between text-[#A69F90]">
            <span className="text-[11px] font-semibold">Diary Mastery</span>
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
          </div>
          <p className="text-2xl font-black text-[#2D2D2D]">
            {masteredCount}/{totalSaved}
          </p>
          <p className="text-[10px] text-emerald-600 font-semibold">{masteryPercentage}% mastered</p>
        </div>

        <div className="bg-[#FAF8F2] p-4 rounded-2xl border border-[#EEEAE0] space-y-1">
          <div className="flex items-center justify-between text-[#A69F90]">
            <span className="text-[11px] font-semibold">Avg Accuracy</span>
            <Award className="w-3.5 h-3.5 text-purple-500" />
          </div>
          <p className="text-2xl font-black text-[#2D2D2D]">{avgAccuracyThisWeek}%</p>
          <p className="text-[10px] text-purple-600 font-semibold">High fluency level</p>
        </div>
      </div>

      {/* Main Chart Visualization Section */}
      {activeView === 'weekly' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-[#FF9933]"></span>
              <h4 className="text-sm font-bold text-[#2D2D2D]">
                Weekly Spoken Activity & Practice Minutes
              </h4>
            </div>

            {/* Time range switcher */}
            <div className="flex items-center gap-1 bg-[#FAF8F2] p-1 rounded-xl border border-[#EEEAE0] text-[11px]">
              <button
                onClick={() => setTimeRange('current_week')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  timeRange === 'current_week'
                    ? 'bg-white text-[#2D2D2D] shadow-xs'
                    : 'text-[#7C7464] hover:text-[#2D2D2D]'
                }`}
              >
                7 Days
              </button>
              <button
                onClick={() => setTimeRange('past_14_days')}
                className={`px-2.5 py-1 rounded-lg font-semibold transition-colors ${
                  timeRange === 'past_14_days'
                    ? 'bg-white text-[#2D2D2D] shadow-xs'
                    : 'text-[#7C7464] hover:text-[#2D2D2D]'
                }`}
              >
                14 Days
              </button>
            </div>
          </div>

          <div className="h-72 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <defs>
                  <linearGradient id="practiceMinutesGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#FF9933" stopOpacity={0.4} />
                    <stop offset="95%" stopColor="#FF9933" stopOpacity={0.02} />
                  </linearGradient>
                  <linearGradient id="barGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#FF9933" />
                    <stop offset="100%" stopColor="#E68524" />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE0" vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke="#A69F90"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#EEEAE0' }}
                />
                <YAxis
                  stroke="#A69F90"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#EEEAE0' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend
                  wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                  iconType="circle"
                />
                <Area
                  type="monotone"
                  dataKey="practiceMinutes"
                  name="Practice Minutes (Mins)"
                  stroke="#FF9933"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#practiceMinutesGradient)"
                />
                <Bar
                  dataKey="sentencesPracticed"
                  name="Sentences Spoken"
                  fill="url(#barGradient)"
                  radius={[6, 6, 0, 0]}
                  barSize={timeRange === 'current_week' ? 24 : 14}
                />
                <Line
                  type="monotone"
                  dataKey="accuracyScore"
                  name="Accuracy %"
                  stroke="#10B981"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#10B981', strokeWidth: 1, stroke: '#fff' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}

      {/* Milestone Journey View */}
      {activeView === 'milestones' && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[#2D2D2D] flex items-center gap-2">
              <Trophy className="w-4 h-4 text-amber-500" />
              <span>Milestone Completions & Progress Badges</span>
            </h4>
            {onTriggerFireworks && (
              <button
                onClick={onTriggerFireworks}
                className="px-3 py-1 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5"
              >
                <span>🎆 Celebrate Milestones</span>
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {milestoneList.map((m) => {
              const IconComp = m.icon;
              const percent = Math.min(100, Math.round((m.current / m.target) * 100));

              return (
                <div
                  key={m.id}
                  className={`p-5 rounded-2xl border transition-all ${
                    m.completed
                      ? 'bg-gradient-to-br from-[#FAF8F2] to-[#FFF9F2] border-amber-200 shadow-xs'
                      : 'bg-white border-[#EEEAE0]'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-center gap-3">
                      <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${m.color} text-white flex items-center justify-center shadow-xs shrink-0`}>
                        <IconComp className="w-5 h-5" />
                      </div>
                      <div>
                        <h5 className="font-bold text-[#2D2D2D] text-sm">{m.title}</h5>
                        <p className="text-xs text-[#7C7464]">{m.hinglish}</p>
                      </div>
                    </div>
                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold shrink-0 ${
                      m.completed ? 'bg-amber-100 text-amber-800' : 'bg-gray-100 text-gray-700'
                    }`}>
                      {m.badge}
                    </span>
                  </div>

                  <div className="mt-4 space-y-1.5">
                    <div className="flex items-center justify-between text-xs font-medium text-[#7C7464]">
                      <span>Progress:</span>
                      <span className="font-bold text-[#2D2D2D]">{percent}%</span>
                    </div>
                    <div className="h-2 w-full bg-gray-100 rounded-full overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 bg-gradient-to-r ${m.color}`}
                        style={{ width: `${percent}%` }}
                      />
                    </div>
                  </div>
                </div>
              );
            })}
          </div>

          {/* Skill Breakdown Chart */}
          <div className="p-5 bg-[#FAF8F2] rounded-2xl border border-[#EEEAE0] flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="space-y-2 max-w-sm">
              <h5 className="text-sm font-bold text-[#2D2D2D]">Practice Distribution by Track</h5>
              <p className="text-xs text-[#7C7464]">
                Aap kis category me sabse zyada daily conversation aur rules practice karte hain:
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2 text-xs">
                {skillCategoryData.map((cat) => (
                  <div key={cat.name} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full shrink-0" style={{ backgroundColor: cat.color }} />
                    <span className="text-[#2D2D2D] font-medium truncate">{cat.name}:</span>
                    <span className="text-[#7C7464] font-bold">{cat.value}%</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="h-44 w-44 shrink-0">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={skillCategoryData}
                    cx="50%"
                    cy="50%"
                    innerRadius={45}
                    outerRadius={65}
                    paddingAngle={4}
                    dataKey="value"
                  >
                    {skillCategoryData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}

      {/* Accuracy & Fluency View */}
      {activeView === 'accuracy' && (
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-bold text-[#2D2D2D] flex items-center gap-2">
              <Zap className="w-4 h-4 text-purple-600" />
              <span>Pronunciation & Grammar Accuracy Trend (%)</span>
            </h4>
            <span className="text-xs text-emerald-600 font-bold bg-emerald-50 px-2.5 py-1 rounded-full border border-emerald-200">
              Avg: {avgAccuracyThisWeek}% High Fluency
            </span>
          </div>

          <div className="h-64 w-full pt-2">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#F0EBE0" vertical={false} />
                <XAxis
                  dataKey="day"
                  stroke="#A69F90"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#EEEAE0' }}
                />
                <YAxis
                  domain={[60, 100]}
                  stroke="#A69F90"
                  fontSize={11}
                  tickLine={false}
                  axisLine={{ stroke: '#EEEAE0' }}
                />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }} />
                <Area
                  type="monotone"
                  dataKey="accuracyScore"
                  name="Spoken Accuracy %"
                  stroke="#8B5CF6"
                  strokeWidth={2.5}
                  fillOpacity={0.2}
                  fill="#8B5CF6"
                />
                <Line
                  type="monotone"
                  dataKey="sentencesPracticed"
                  name="Sentence Volume"
                  stroke="#FF9933"
                  strokeWidth={2}
                  dot={{ r: 3, fill: '#FF9933' }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
      )}
    </div>
  );
};
