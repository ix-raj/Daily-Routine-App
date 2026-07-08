import { useState, useEffect, useMemo } from 'react';
import {
  Sun, Moon, Check, Play, Pause, RotateCcw,
  Flame, Zap, Trophy, Sparkles, Clock, CalendarDays, ArrowRight, Settings2, Settings, Target
} from 'lucide-react';

import ProgressRing from './components/ProgressRing';
import SettingsModal from './components/SettingsModal';
import { formatTime, formatDuration } from './utils/timeFormatters';
import { getIconColorStyles, ICON_MAP } from './constants/routineData';
import type { Task } from './types';
import {
  PROGRESS_TTL_MS,
  clearProgress,
  loadProgress,
  loadSettings,
  saveProgress,
  saveSettings,
} from './utils/storage';

const resolveProgressExpiry = (previousExpiresAt: number, now: number) => {
  return previousExpiresAt > now ? previousExpiresAt : now + PROGRESS_TTL_MS;
};

export default function App() {
  const [initialSettings] = useState(() => loadSettings());
  const [initialProgress] = useState(() => loadProgress());

  const [userName, setUserName] = useState(initialSettings.userName);
  const [tasks, setTasks] = useState<Task[]>(initialSettings.tasks);
  const [wakeUpTime, setWakeUpTime] = useState(initialSettings.wakeUpTime);
  const [completedTasks, setCompletedTasks] = useState<number[]>(initialProgress.completedTasks);
  const [progressExpiresAt, setProgressExpiresAt] = useState<number>(initialProgress.expiresAt); 
  const [currentTime, setCurrentTime] = useState(new Date());
  const [isCalibrationOpen, setIsCalibrationOpen] = useState(false);
  const [isGlobalSettingsOpen, setIsGlobalSettingsOpen] = useState(false);
  const [isDarkMode, setIsDarkMode] = useState(true);
  
  // Focus Timer State
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isTimerRunning, setIsTimerRunning] = useState(false);

  const persistProgress = (nextCompletedTasks: number[], now: number) => {
    if (nextCompletedTasks.length === 0) {
      setProgressExpiresAt(0);
      clearProgress();
      return;
    }

    const nextExpiresAt = resolveProgressExpiry(progressExpiresAt, now);
    setProgressExpiresAt(nextExpiresAt);
    saveProgress({ completedTasks: nextCompletedTasks, expiresAt: nextExpiresAt });
  };

  const handleTasksChange = (nextTasks: Task[]) => {
    setTasks(nextTasks);

    const validIds = new Set(nextTasks.map((task) => task.id));
    const nextCompletedTasks = completedTasks.filter((id) => validIds.has(id));
    setCompletedTasks(nextCompletedTasks);
    persistProgress(nextCompletedTasks, Date.now());
  };

  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    saveSettings({ userName, tasks, wakeUpTime });
  }, [userName, tasks, wakeUpTime]);

  useEffect(() => {
    if (!progressExpiresAt) return;

    const remainingMs = Math.max(progressExpiresAt - Date.now(), 0);
    const timeout = setTimeout(() => {
      setCompletedTasks([]);
      setProgressExpiresAt(0);
      clearProgress();
    }, remainingMs);

    return () => clearTimeout(timeout);
  }, [progressExpiresAt]);

  useEffect(() => {
    let interval: ReturnType<typeof setInterval>;
    if (isTimerRunning && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft((t) => {
          if (t <= 1) {
            setIsTimerRunning(false); // Cleanly set state within the interval callback
            return 0;
          }
          return t - 1;
        });
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isTimerRunning, timeLeft]);

  const processedTasks = useMemo(() => {
    // Replaced map() with reduce() to prevent mutating 'currentMins' outside block scope
    return tasks.reduce<{ items: Task[], currentMins: number }>(
      (acc, task) => {
        const startMins = acc.currentMins;
        const endMins = startMins + task.duration;
        acc.items.push({ 
          ...task, 
          startMins, 
          endMins, 
          isCompleted: completedTasks.includes(task.id) 
        });
        acc.currentMins = endMins;
        return acc;
      }, 
      { items: [], currentMins: wakeUpTime }
    ).items;
  }, [wakeUpTime, completedTasks, tasks]);

  const progressPercentage = tasks.length > 0 ? (completedTasks.length / tasks.length) * 100 : 0;
  const firstIncompleteId = processedTasks.find(t => !t.isCompleted)?.id;

  const adjustWakeUpTime = (amount: number) => {
    setWakeUpTime(prev => {
      let newTime = prev + amount;
      if (newTime < 0) newTime += 24 * 60;
      return newTime % (24 * 60);
    });
  };

  const toggleTask = (id: number) => {
    setCompletedTasks((prev) => {
      const nextCompletedTasks = prev.includes(id)
        ? prev.filter((taskId) => taskId !== id)
        : [...prev, id];

      persistProgress(nextCompletedTasks, Date.now());
      return nextCompletedTasks;
    });
  };

  return (
    <div className={`min-h-screen font-sans selection:bg-purple-500/30 overflow-x-hidden pb-20 transition-colors duration-500 ${isDarkMode ? 'bg-[#0B1020] text-slate-300' : 'bg-slate-50 text-slate-600'}`}>
      
      {isGlobalSettingsOpen && (
        <SettingsModal
          isOpen={isGlobalSettingsOpen}
          onClose={() => setIsGlobalSettingsOpen(false)}
          userName={userName}
          setUserName={setUserName}
          tasks={tasks}
          setTasks={handleTasksChange}
          isDarkMode={isDarkMode}
        />
      )}

      {/* Background Ambient Glows */}
      <div className={`fixed top-[-10%] left-[-10%] w-[40%] h-[40%] rounded-full blur-[120px] pointer-events-none transition-colors duration-500 ${isDarkMode ? 'bg-purple-600/10' : 'bg-purple-300/30'}`}></div>
      <div className={`fixed bottom-[-10%] right-[-10%] w-[30%] h-[40%] rounded-full blur-[120px] pointer-events-none transition-colors duration-500 ${isDarkMode ? 'bg-blue-600/10' : 'bg-blue-300/30'}`}></div>

      <div className="max-w-[1280px] mx-auto px-4 md:px-8 pt-8 md:pt-12 relative z-10 space-y-8">
        
        {/* Header */}
        <header className={`flex flex-col md:flex-row justify-between items-start md:items-end gap-6 border-b pb-8 transition-colors ${isDarkMode ? 'border-white/[0.05]' : 'border-slate-200'}`}>
          <div>
            <h1 className={`text-4xl md:text-5xl font-bold tracking-tight mb-2 flex items-center gap-3 transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
              Good morning, {userName}! <span className="animate-wave origin-bottom-right inline-block">👋</span>
            </h1>
            <p className="text-purple-500 font-medium text-lg flex items-center gap-2">
              <Sparkles size={18} /> Consistency today. Success tomorrow.
            </p>
          </div>
          
          <div className={`flex gap-4 md:gap-6 items-center rounded-2xl p-4 shadow-lg backdrop-blur-sm transition-colors border ${isDarkMode ? 'bg-[#131A2B] border-white/[0.05]' : 'bg-white border-slate-200 shadow-sm'}`}>
            <div className="flex flex-col">
              <span className={`text-xs font-semibold uppercase tracking-wider mb-1 transition-colors ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Time</span>
              <div className={`flex items-center gap-2 font-bold text-xl tracking-tight transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                <Clock size={18} className="text-blue-500" />
                {currentTime.toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })}
              </div>
            </div>
            
            <div className={`w-px h-10 transition-colors ${isDarkMode ? 'bg-white/[0.05]' : 'bg-slate-200'}`}></div>
            
            <div className="flex flex-col sm:flex">
               <span className={`text-xs font-semibold uppercase tracking-wider mb-1 transition-colors ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Today</span>
               <div className={`flex items-center gap-2 font-medium transition-colors ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                 <CalendarDays size={18} className="text-purple-500" />
                 {currentTime.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })}
               </div>
            </div>

            <div className={`w-px h-10 hidden sm:block transition-colors ${isDarkMode ? 'bg-white/[0.05]' : 'bg-slate-200'}`}></div>

            <div className="flex items-center gap-2">
              <button 
                onClick={() => setIsGlobalSettingsOpen(true)}
                className={`p-2.5 rounded-xl transition-all active:scale-95 flex items-center justify-center ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white' : 'bg-slate-100 hover:bg-slate-200 text-slate-600 hover:text-slate-900'}`}
                title="Routine Settings"
              >
                <Settings size={20} />
              </button>

              <button 
                onClick={() => setIsDarkMode(!isDarkMode)}
                className={`p-2.5 rounded-xl transition-all active:scale-95 flex items-center justify-center ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-yellow-400' : 'bg-slate-100 hover:bg-slate-200 text-slate-700'}`}
                title="Toggle Theme"
              >
                {isDarkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
            </div>
          </div>
        </header>

        {/* Wake-up Calibration Feature */}
        <div className={`transition-all duration-500 overflow-hidden ${isCalibrationOpen ? 'max-h-[500px] opacity-100 mb-8' : 'max-h-0 opacity-0 mb-0'}`}>
          <section>
            <div className={`rounded-[24px] p-[1px] relative overflow-hidden shadow-2xl transition-colors ${isDarkMode ? 'bg-[#131A2B]' : 'bg-white border border-slate-200'}`}>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-blue-500/10 to-transparent opacity-50"></div>
              <div className={`backdrop-blur-2xl rounded-[23px] p-6 md:p-8 flex flex-col lg:flex-row items-center justify-between gap-8 relative z-10 transition-colors ${isDarkMode ? 'bg-[#0B1020]/80' : 'bg-white/90'}`}>
                
                <div className="text-center lg:text-left flex-1">
                  <div className={`inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-widest mb-4 border transition-colors ${isDarkMode ? 'bg-blue-500/10 text-blue-400 border-blue-500/20' : 'bg-blue-50 text-blue-600 border-blue-200'}`}>
                    <Sun size={12} /> Core Settings
                  </div>
                  <h2 className={`text-2xl md:text-3xl font-bold mb-3 tracking-tight transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                    Calibrate your Wake-up Time
                  </h2>
                  <p className={`text-sm md:text-base max-w-xl leading-relaxed transition-colors ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                    Shift your morning alarm, and we'll seamlessly recalculate your entire daily schedule. Task durations and structural flow remain perfectly intact.
                  </p>
                </div>

                <div className={`flex items-center gap-3 p-2 rounded-2xl shadow-inner shrink-0 border transition-colors ${isDarkMode ? 'bg-[#131A2B] border-white/[0.08]' : 'bg-slate-50 border-slate-200'}`}>
                  <button 
                    onClick={() => adjustWakeUpTime(-15)} 
                    className={`w-12 h-14 flex items-center justify-center rounded-xl transition-all active:scale-95 font-medium ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white' : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 hover:text-slate-900'}`}
                  >
                    -15
                  </button>
                  <div className="w-36 flex flex-col items-center justify-center px-2">
                    <span className="text-4xl font-bold text-transparent bg-clip-text bg-gradient-to-br from-blue-500 to-purple-500 tracking-tighter">
                      {formatTime(wakeUpTime).split(' ')[0]}
                    </span>
                    <span className={`text-xs font-bold tracking-widest uppercase mt-0.5 transition-colors ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>
                      {formatTime(wakeUpTime).split(' ')[1]}
                    </span>
                  </div>
                  <button 
                    onClick={() => adjustWakeUpTime(15)} 
                    className={`w-12 h-14 flex items-center justify-center rounded-xl transition-all active:scale-95 font-medium ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-slate-300 hover:text-white' : 'bg-white hover:bg-slate-100 text-slate-600 border border-slate-200 hover:text-slate-900'}`}
                  >
                    +15
                  </button>
                  <div className={`w-px h-10 mx-1 transition-colors ${isDarkMode ? 'bg-slate-700/50' : 'bg-slate-300'}`}></div>
                  <button 
                    onClick={() => setWakeUpTime(8 * 60 + 30)} 
                    className={`w-12 h-14 flex items-center justify-center rounded-xl transition-all group ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-slate-400 hover:text-white' : 'bg-white hover:bg-slate-100 text-slate-500 border border-slate-200 hover:text-slate-900'}`} 
                    title="Reset to Default"
                  >
                    <RotateCcw size={18} className="group-hover:-rotate-90 transition-transform duration-300" />
                  </button>
                </div>
              </div>
            </div>
          </section>
        </div>

        {/* Main Grid: Timeline & Utilities */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 pt-4">
          
          {/* Left Column: Routine Timeline */}
          <div className="lg:col-span-8">
            <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
              <h2 className={`text-2xl font-bold flex items-center gap-3 transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                 Today's Routine
                 <span className={`px-2 py-0.5 rounded-md text-xs font-medium transition-colors ${isDarkMode ? 'bg-white/10 text-slate-300' : 'bg-slate-200 text-slate-700'}`}>{tasks.length} Steps</span>
              </h2>
              <button 
                onClick={() => setIsCalibrationOpen(!isCalibrationOpen)}
                className={`px-4 py-2 rounded-xl text-sm font-semibold transition-all flex items-center gap-2 border ${
                  isCalibrationOpen 
                    ? (isDarkMode ? 'bg-white/10 text-white border-white/20 hover:bg-white/20' : 'bg-slate-800 text-white border-slate-700 hover:bg-slate-700') 
                    : (isDarkMode ? 'bg-purple-500/10 text-purple-400 border-purple-500/20 hover:bg-purple-500/20' : 'bg-purple-50 text-purple-600 border-purple-200 hover:bg-purple-100')
                }`}
              >
                <Settings2 size={16} /> {isCalibrationOpen ? 'Close Settings' : 'Calibrate Schedule'}
              </button>
            </div>

            <div className="relative">
              <div className={`absolute top-[33px] bottom-[33px] left-[15px] w-[2px] bg-gradient-to-b ${isDarkMode ? 'from-purple-500/50 via-blue-500/20' : 'from-purple-500/30 via-blue-500/20'} to-transparent rounded-full`}></div>

              <div className="space-y-6">
                {processedTasks.map((task) => {
                  const isActive = task.id === firstIncompleteId;
                  const Icon = ICON_MAP[task.iconName] || ICON_MAP.Sun;
                  const iconStyles = getIconColorStyles(task.iconColor);

                  return (
                    <div key={task.id} className="relative w-full group pl-10 md:pl-12">
                      <div className={`absolute top-6 left-[7px] w-[18px] h-[18px] rounded-full border-[3.5px] z-10 ring-4 transition-all duration-500 ${
                        task.isCompleted 
                          ? `border-emerald-500 shadow-[0_0_12px_rgba(16,185,129,0.5)] ${isDarkMode ? 'bg-[#0B1020] ring-[#0B1020]' : 'bg-slate-50 ring-slate-50'}`
                          : isActive 
                            ? `border-blue-500 shadow-[0_0_16px_rgba(59,130,246,0.8)] scale-110 ${isDarkMode ? 'bg-[#0B1020] ring-[#0B1020]' : 'bg-slate-50 ring-slate-50'}` 
                            : isDarkMode 
                              ? 'border-slate-700 bg-[#0B1020] ring-[#0B1020]' 
                              : 'border-slate-300 bg-slate-50 ring-slate-50'
                      }`}>
                        {isActive && (
                          <span className="absolute inset-0 rounded-full bg-blue-500 animate-ping opacity-60 scale-150"></span>
                        )}
                      </div>

                      <div className={`
                        flex flex-col md:flex-row rounded-[20px] p-5 md:p-6 border transition-all duration-300
                        hover:-translate-y-1 hover:shadow-xl
                        ${task.isCompleted ? (isDarkMode ? 'opacity-60 grayscale-[0.2] bg-[#131A2B] border-white/[0.04]' : 'opacity-60 grayscale-[0.2] bg-slate-100 border-slate-200') : ''}
                        ${!task.isCompleted && isActive 
                          ? (isDarkMode ? 'border-blue-500/50 shadow-[0_8px_30px_rgba(59,130,246,0.15)] bg-gradient-to-r from-blue-900/10 to-[#131A2B]' : 'border-blue-400 shadow-[0_8px_30px_rgba(59,130,246,0.1)] bg-blue-50/50') 
                          : ''
                        }
                        ${!task.isCompleted && !isActive 
                          ? (isDarkMode ? 'bg-[#131A2B] border-white/[0.04] hover:border-white/10' : 'bg-white border-slate-200 hover:border-slate-300 shadow-sm') 
                          : ''
                        }
                      `}>
                        <div className="flex-1 flex items-start gap-4 md:gap-5">
                          <div
                            className="w-14 h-14 rounded-2xl flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-110 border"
                            style={{
                              color: iconStyles.color,
                              backgroundColor: iconStyles.backgroundColor,
                              borderColor: iconStyles.borderColor,
                            }}
                          >
                            <Icon size={26} strokeWidth={1.5} />
                          </div>
                          
                          <div className="flex-1 min-w-0 pt-1">
                            <div className="flex flex-wrap items-center gap-2 mb-1">
                              <h3 className={`text-lg font-semibold truncate transition-colors ${
                                task.isCompleted 
                                  ? (isDarkMode ? 'text-slate-500 line-through decoration-slate-600' : 'text-slate-400 line-through decoration-slate-300') 
                                  : (isDarkMode ? 'text-slate-100' : 'text-slate-900')
                              }`}>
                                {task.title}
                              </h3>
                              {isActive && (
                                <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-500 text-white animate-pulse">
                                  Current
                                </span>
                              )}
                            </div>
                            <p className={`text-sm line-clamp-2 md:line-clamp-1 transition-colors ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                              {task.subtitle}
                            </p>
                            
                            <div className={`flex items-center flex-wrap gap-3 mt-4 text-xs font-medium transition-colors ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>
                              <div className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg border transition-colors ${isDarkMode ? 'bg-[#0B1020] border-white/[0.05]' : 'bg-slate-50 border-slate-200'}`}>
                                <Clock size={14} className={task.color} />
                                {task.duration === 0 
                                  ? <span>{formatTime(task.startMins!)}</span> 
                                  : <span>{formatTime(task.startMins!)} <ArrowRight size={10} className="inline mx-1 opacity-50"/> {formatTime(task.endMins!)}</span>
                                }
                              </div>
                              {task.duration > 0 && (
                                <>
                                  <div className={`w-1 h-1 rounded-full transition-colors ${isDarkMode ? 'bg-slate-600' : 'bg-slate-300'}`}></div>
                                  <span className={`px-2 py-1 rounded-md transition-colors ${isDarkMode ? 'bg-white/5 text-slate-300' : 'bg-slate-100 text-slate-600'}`}>
                                    {formatDuration(task.duration)}
                                  </span>
                                </>
                              )}
                              <div className={`w-1 h-1 rounded-full hidden sm:block transition-colors ${isDarkMode ? 'bg-slate-600' : 'bg-slate-300'}`}></div>
                              <span className={`hidden sm:block ${task.color} opacity-80`}>#{task.tag}</span>
                            </div>
                          </div>
                        </div>

                        <div className={`mt-4 md:mt-0 flex md:flex-col items-center justify-between md:justify-center shrink-0 border-t md:border-t-0 md:border-l pt-4 md:pt-0 md:pl-6 transition-colors ${isDarkMode ? 'border-white/[0.05]' : 'border-slate-200'}`}>
                           <span className={`md:hidden text-xs font-medium uppercase tracking-wider transition-colors ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Status</span>
                           <button
                             onClick={() => toggleTask(task.id)}
                             className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all duration-300 border-[2.5px] active:scale-90 relative ${
                               task.isCompleted
                                 ? 'bg-emerald-500 border-emerald-500 shadow-[0_0_20px_rgba(16,185,129,0.3)] text-white'
                                 : isDarkMode 
                                    ? 'bg-transparent border-slate-600 hover:border-emerald-500/50 text-[#0B1020]' 
                                    : 'bg-white border-slate-300 hover:border-emerald-500/50 text-white'
                             }`}
                           >
                             <Check 
                               size={18} 
                               strokeWidth={3.5} 
                               className={`transition-all duration-300 ${task.isCompleted ? 'opacity-100 scale-100' : 'opacity-0 scale-50'}`} 
                             />
                           </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* Right Column: Utilities */}
          <div className="lg:col-span-4 space-y-6 sticky top-8 self-start">
            
            {/* Overall Progress */}
            <div className={`rounded-[24px] p-6 border shadow-lg transition-colors ${isDarkMode ? 'bg-[#131A2B] border-white/[0.04]' : 'bg-white border-slate-200'}`}>
              <h3 className={`text-lg font-semibold mb-2 transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Overall Progress</h3>
              <p className={`text-sm mb-4 transition-colors ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>You're doing amazing! Keep it up.</p>
              <div className={`rounded-2xl border transition-colors ${isDarkMode ? 'bg-[#0B1020] border-white/[0.02]' : 'bg-slate-50 border-slate-100'}`}>
                 <ProgressRing percentage={progressPercentage} isDarkMode={isDarkMode} />
              </div>
              <div className="grid grid-cols-2 gap-3 mt-4">
                 <div className={`rounded-xl p-3 text-center border transition-colors ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                   <div className={`text-2xl font-bold transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>{completedTasks.length}</div>
                   <div className={`text-xs mt-1 uppercase tracking-wider font-semibold transition-colors ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Done</div>
                 </div>
                 <div className={`rounded-xl p-3 text-center border transition-colors ${isDarkMode ? 'bg-white/5 border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                   <div className={`text-2xl font-bold transition-colors ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>{tasks.length - completedTasks.length}</div>
                   <div className={`text-xs mt-1 uppercase tracking-wider font-semibold transition-colors ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Left</div>
                 </div>
              </div>
            </div>

            {/* Highlights */}
            <div className={`rounded-[24px] p-6 border shadow-lg transition-colors ${isDarkMode ? 'bg-[#131A2B] border-white/[0.04]' : 'bg-white border-slate-200'}`}>
              <h3 className={`text-lg font-semibold mb-4 transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Highlights</h3>
              <div className="space-y-3">
                <div className={`flex items-center gap-4 p-3 rounded-xl border transition-colors ${isDarkMode ? 'bg-gradient-to-r from-blue-500/10 to-transparent border-blue-500/20' : 'bg-blue-50 border-blue-100'}`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${isDarkMode ? 'bg-blue-500/20' : 'bg-blue-100'}`}>
                    <Zap size={20} className="text-blue-500" />
                  </div>
                  <div>
                    <h4 className={`text-sm font-semibold transition-colors ${isDarkMode ? 'text-blue-100' : 'text-blue-900'}`}>DSA Goal</h4>
                    <p className={`text-xs mt-0.5 transition-colors ${isDarkMode ? 'text-blue-400/80' : 'text-blue-600'}`}>On track for today! 🎉</p>
                  </div>
                </div>
                <div className={`flex items-center gap-4 p-3 rounded-xl border transition-colors ${isDarkMode ? 'bg-gradient-to-r from-orange-500/10 to-transparent border-orange-500/20' : 'bg-orange-50 border-orange-100'}`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${isDarkMode ? 'bg-orange-500/20' : 'bg-orange-100'}`}>
                    <Flame size={20} className="text-orange-500" />
                  </div>
                  <div>
                    <h4 className={`text-sm font-semibold transition-colors ${isDarkMode ? 'text-orange-100' : 'text-orange-900'}`}>Consistency</h4>
                    <p className={`text-xs mt-0.5 transition-colors ${isDarkMode ? 'text-orange-400/80' : 'text-orange-600'}`}>18 Day Streak 🔥</p>
                  </div>
                </div>
                <div className={`flex items-center gap-4 p-3 rounded-xl border transition-colors ${isDarkMode ? 'bg-gradient-to-r from-yellow-500/10 to-transparent border-yellow-500/20' : 'bg-yellow-50 border-yellow-100'}`}>
                  <div className={`w-10 h-10 rounded-lg flex items-center justify-center transition-colors ${isDarkMode ? 'bg-yellow-500/20' : 'bg-yellow-100'}`}>
                    <Trophy size={20} className="text-yellow-500" />
                  </div>
                  <div>
                    <h4 className={`text-sm font-semibold transition-colors ${isDarkMode ? 'text-yellow-100' : 'text-yellow-900'}`}>Dev Time</h4>
                    <p className={`text-xs mt-0.5 transition-colors ${isDarkMode ? 'text-yellow-400/80' : 'text-yellow-600'}`}>5.5 hrs focused coding 💻</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Focus Timer */}
            <div className={`rounded-[24px] p-8 border flex flex-col items-center text-center relative overflow-hidden shadow-lg group transition-colors ${isDarkMode ? 'bg-[#131A2B] border-white/[0.04]' : 'bg-white border-slate-200'}`}>
              <div className={`absolute top-0 left-1/2 -translate-x-1/2 w-40 h-40 rounded-full blur-3xl transition-all duration-1000 ${isTimerRunning ? 'opacity-100' : 'opacity-30'} ${isDarkMode ? 'bg-purple-500/10' : 'bg-purple-300/30'}`}></div>
              
              <h3 className={`text-sm font-semibold mb-6 uppercase tracking-widest relative z-10 transition-colors ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Pomodoro Timer</h3>
              <div className={`text-6xl font-bold mb-8 tracking-tighter relative z-10 font-mono transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                {String(Math.floor(timeLeft / 60)).padStart(2, '0')}:{String(timeLeft % 60).padStart(2, '0')}
              </div>
              <div className="flex gap-4 relative z-10">
                <button 
                  onClick={() => setIsTimerRunning(!isTimerRunning)} 
                  className={`px-8 py-3.5 rounded-xl font-bold transition-all flex items-center gap-2 shadow-lg active:scale-95 ${
                    isTimerRunning 
                      ? (isDarkMode ? 'bg-slate-700 hover:bg-slate-600 text-white shadow-slate-900/50' : 'bg-slate-200 hover:bg-slate-300 text-slate-800 shadow-slate-200/50')
                      : (isDarkMode ? 'bg-purple-600 hover:bg-purple-500 text-white shadow-purple-900/50' : 'bg-purple-500 hover:bg-purple-600 text-white shadow-purple-200')
                  }`}
                >
                  {isTimerRunning ? <Pause size={18} fill="currentColor"/> : <Play size={18} fill="currentColor" />}
                  {isTimerRunning ? 'Pause' : 'Start Focus'}
                </button>
                <button 
                  onClick={() => { setIsTimerRunning(false); setTimeLeft(25 * 60); }} 
                  className={`w-14 h-14 flex items-center justify-center rounded-xl transition-colors border active:scale-95 ${isDarkMode ? 'bg-white/5 hover:bg-white/10 text-slate-300 border-white/5' : 'bg-slate-50 hover:bg-slate-100 text-slate-600 border-slate-200'}`}
                >
                  <RotateCcw size={20} />
                </button>
              </div>
            </div>

          </div>
        </div>

        {/* Footer Summary */}
        <div className={`mt-12 rounded-[32px] p-8 md:p-10 border shadow-2xl relative overflow-hidden transition-colors ${isDarkMode ? 'bg-gradient-to-br from-[#131A2B] to-[#0d1222] border-white/[0.05]' : 'bg-gradient-to-br from-white to-slate-50 border-slate-200'}`}>
          <div className="absolute right-0 bottom-0 opacity-10 pointer-events-none">
            <svg width="300" height="200" viewBox="0 0 300 200" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M0 200L50 150L100 180L150 100L200 130L300 0V200H0Z" fill="url(#paint0_linear)"/>
              <defs>
                <linearGradient id="paint0_linear" x1="150" y1="0" x2="150" y2="200" gradientUnits="userSpaceOnUse">
                  <stop stopColor="#8B5CF6"/>
                  <stop offset="1" stopColor="#3B82F6" stopOpacity="0"/>
                </linearGradient>
              </defs>
            </svg>
          </div>

          <div className="flex flex-col md:flex-row justify-between items-center gap-8 relative z-10">
            <div>
              <h2 className={`text-xl font-bold mb-6 flex items-center gap-2 transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                <Target className="text-purple-500" size={24}/> Non-Negotiables
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-8 gap-y-4">
                {['Solve 5 DSA Problems', 'Complete Development Session', 'Revise CS Fundamentals', 'Sleep for 7 Hours'].map((goal, i) => (
                  <div key={i} className={`flex items-center gap-3 font-medium transition-colors ${isDarkMode ? 'text-slate-300' : 'text-slate-600'}`}>
                     <div className="w-6 h-6 rounded-full bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center shrink-0">
                       <Check size={14} className="text-emerald-500" />
                     </div>
                     <span>{goal}</span>
                  </div>
                ))}
              </div>
            </div>
            
            <div className={`p-8 rounded-[24px] border text-center shrink-0 shadow-inner w-full md:w-auto transition-colors ${isDarkMode ? 'bg-[#0B1020] border-white/5' : 'bg-slate-50 border-slate-200'}`}>
              <div className="font-bold text-transparent bg-clip-text bg-gradient-to-r from-purple-500 to-blue-500 mb-2 tracking-wide uppercase text-sm">
                The Formula
              </div>
              <div className={`text-2xl md:text-3xl font-black flex items-center justify-center gap-3 tracking-tight transition-colors ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
                Focus + Discipline = Success <span className="animate-bounce">🚀</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
