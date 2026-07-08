import { useEffect, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import { Check, GripVertical, Palette, Plus, Settings, Trash2, X } from 'lucide-react';
import {
  DEFAULT_ICON_COLOR,
  getIconColorStyles,
  ICON_COLOR_PALETTE,
  ICON_MAP,
  INITIAL_TASKS,
  normalizeTask,
} from '../constants/routineData';
import type { Task } from '../types';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  userName: string;
  setUserName: (name: string) => void;
  tasks: Task[];
  setTasks: (tasks: Task[]) => void;
  isDarkMode: boolean;
}

const LONG_PRESS_MS = 250;
const MOVE_THRESHOLD = 8;
const EDGE_SCROLL_THRESHOLD = 80;
const EDGE_SCROLL_SPEED = 18;
const ICON_PICKER_WIDTH = 288;
const COLOR_PICKER_WIDTH = 288;
const ICON_PICKER_HEIGHT = 286;
const COLOR_PICKER_HEIGHT = 260;

type PickerKind = 'icon' | 'color';
type PickerState = {
  taskId: number;
  kind: PickerKind;
  top: number;
  left: number;
};

const SettingsModal = ({ isOpen, onClose, userName, setUserName, tasks, setTasks, isDarkMode }: SettingsModalProps) => {
  const [localName, setLocalName] = useState(userName);
  const [localTasks, setLocalTasks] = useState<Task[]>(tasks.map(normalizeTask));
  const [activePicker, setActivePicker] = useState<PickerState | null>(null);
  const [draggingTaskId, setDraggingTaskId] = useState<number | null>(null);
  

  const cardRefs = useRef<Record<number, HTMLDivElement | null>>({});
  const scrollContainerRef = useRef<HTMLDivElement | null>(null);
  const dragStateRef = useRef<{
    taskId: number | null;
    pointerId: number | null;
    startX: number;
    startY: number;
    timer: ReturnType<typeof window.setTimeout> | null;
    dragging: boolean;
  }>({
    taskId: null,
    pointerId: null,
    startX: 0,
    startY: 0,
    timer: null,
    dragging: false,
  });

  useEffect(() => {
    return () => {
      const state = dragStateRef.current;
      if (state.timer) {
        window.clearTimeout(state.timer);
      }
    };
  }, []);

  if (!isOpen) return null;

  const cancelPendingDrag = () => {
    const state = dragStateRef.current;
    if (state.timer) {
      window.clearTimeout(state.timer);
    }
    dragStateRef.current = {
      taskId: null,
      pointerId: null,
      startX: 0,
      startY: 0,
      timer: null,
      dragging: false,
    };
    setDraggingTaskId(null);
  };

  const finishDrag = () => {
    const state = dragStateRef.current;
    if (state.timer) {
      window.clearTimeout(state.timer);
    }
    dragStateRef.current = {
      taskId: null,
      pointerId: null,
      startX: 0,
      startY: 0,
      timer: null,
      dragging: false,
    };
    setDraggingTaskId(null);
  };

  const reorderTasks = (draggedId: number, targetId: number | null) => {
    setLocalTasks((prev) => {
      const fromIndex = prev.findIndex((task) => task.id === draggedId);
      if (fromIndex === -1) return prev;

      const next = [...prev];
      const [draggedTask] = next.splice(fromIndex, 1);
      if (!draggedTask) return prev;

      if (targetId === null) {
        next.push(draggedTask);
        return next;
      }

      const targetIndex = next.findIndex((task) => task.id === targetId);
      if (targetIndex === -1) {
        next.push(draggedTask);
        return next;
      }

      next.splice(targetIndex, 0, draggedTask);
      return next;
    });
  };

  const updateTask = (id: number, field: keyof Task, value: string | number) => {
    setLocalTasks((prev) => prev.map((task) => (task.id === id ? { ...task, [field]: value } : task)));
  };

  const addTask = () => {
    const newId = localTasks.length > 0 ? Math.max(...localTasks.map((task) => task.id)) + 1 : 1;
    setLocalTasks([
      ...localTasks,
      {
        id: newId,
        title: 'New Activity',
        subtitle: 'Add a description',
        duration: 30,
        iconName: 'Sun',
        iconColor: DEFAULT_ICON_COLOR,
        tag: 'Custom',
        color: 'text-purple-500',
        bg: 'bg-purple-500/10',
      },
    ]);
  };

  const removeTask = (id: number) => {
    setLocalTasks(localTasks.filter((task) => task.id !== id));
    if (activePicker?.taskId === id) setActivePicker(null);
    if (draggingTaskId === id) finishDrag();
  };

  const handleSave = () => {
    setUserName(localName);
    setTasks(localTasks.map(normalizeTask));
    onClose();
  };

  const startDrag = (taskId: number, event: ReactPointerEvent<HTMLDivElement>) => {
    if (event.button !== 0) return;
    if (event.target instanceof HTMLElement && event.target.closest('button, input, textarea, select')) return;
    
    const state = dragStateRef.current;
    if (state.timer) {
      window.clearTimeout(state.timer);
    }
    
    state.taskId = taskId;
    state.pointerId = event.pointerId;
    state.startX = event.clientX;
    state.startY = event.clientY;
    state.dragging = false;

    state.timer = window.setTimeout(() => {
      const currentState = dragStateRef.current;
      if (currentState.taskId === taskId) {
        currentState.dragging = true;
        setDraggingTaskId(taskId);
        // Capture pointer ONLY after long press is verified
        try {
          (event.target as HTMLElement).setPointerCapture(event.pointerId);
        } catch {
          // Fallback if browser doesn't support capture here
        }
      }
    }, LONG_PRESS_MS);
  };

  const handlePointerMove = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (state.taskId === null || state.pointerId !== event.pointerId) return;

    const movedDistance = Math.hypot(event.clientX - state.startX, event.clientY - state.startY);
    if (!state.dragging && movedDistance > MOVE_THRESHOLD) {
      cancelPendingDrag();
      return;
    }

    if (!state.dragging || draggingTaskId === null) return;

    event.preventDefault();

    const scrollContainer = scrollContainerRef.current;
    if (scrollContainer) {
      const bounds = scrollContainer.getBoundingClientRect();
      if (event.clientY < bounds.top + EDGE_SCROLL_THRESHOLD) {
        scrollContainer.scrollBy({ top: -EDGE_SCROLL_SPEED, behavior: 'auto' });
      } else if (event.clientY > bounds.bottom - EDGE_SCROLL_THRESHOLD) {
        scrollContainer.scrollBy({ top: EDGE_SCROLL_SPEED, behavior: 'auto' });
      }
    }

    const draggedElement = cardRefs.current[draggingTaskId];
    if (draggedElement) {
      const rect = draggedElement.getBoundingClientRect();
      if (event.clientY < rect.top) {
        reorderTasks(draggingTaskId, localTasks.find((task) => task.id !== draggingTaskId)?.id ?? null);
        return;
      }
    }

    const siblings = localTasks.filter((task) => task.id !== draggingTaskId);
    let targetId: number | null = null;

    for (const task of siblings) {
      const element = cardRefs.current[task.id];
      if (!element) continue;

      const rect = element.getBoundingClientRect();
      const middle = rect.top + rect.height / 2;
      if (event.clientY < middle) {
        targetId = task.id;
        break;
      }
    }

    reorderTasks(draggingTaskId, targetId);
  };

  const handlePointerUp = (event: ReactPointerEvent<HTMLDivElement>) => {
    const state = dragStateRef.current;
    if (state.pointerId !== event.pointerId) return;
    finishDrag();
  };

  const openPicker = (taskId: number, kind: PickerKind, anchor: HTMLElement) => {
    const rect = anchor.getBoundingClientRect();
    const pickerWidth = kind === 'icon' ? ICON_PICKER_WIDTH : COLOR_PICKER_WIDTH;
    const pickerHeight = kind === 'icon' ? ICON_PICKER_HEIGHT : COLOR_PICKER_HEIGHT;
    const padding = 16;
    const belowTop = rect.bottom + 12;
    const aboveTop = rect.top - pickerHeight - 12;
    const shouldOpenAbove = belowTop + pickerHeight > window.innerHeight && aboveTop > padding;
    const top = shouldOpenAbove ? aboveTop : belowTop;
    const left = Math.min(
      Math.max(rect.left, padding),
      window.innerWidth - pickerWidth - padding
    );

    setActivePicker({ taskId, kind, top: Math.max(top, padding), left });
  };

  const activeTask = activePicker ? localTasks.find((task) => task.id === activePicker.taskId) : null;
  const ActiveIcon = activeTask ? ICON_MAP[activeTask.iconName] || ICON_MAP.Sun : ICON_MAP.Sun;
  const activeIconStyles = getIconColorStyles(activeTask?.iconColor);

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`w-full max-w-4xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl border overflow-hidden ${isDarkMode ? 'bg-[#131A2B] border-white/10' : 'bg-white border-slate-200'}`}>
        <div className={`flex items-center justify-between p-6 border-b shrink-0 ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
          <h2 className={`text-2xl font-bold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            <Settings size={24} className="text-purple-500" /> Routine Settings
          </h2>
          <button onClick={onClose} className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'}`}>
            <X size={24} />
          </button>
        </div>

        <div ref={scrollContainerRef} className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          <section>
            <h3 className={`text-sm font-bold uppercase tracking-wider mb-4 ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Profile</h3>
            <div className="flex flex-col gap-2">
              <label className={`text-sm font-medium ${isDarkMode ? 'text-slate-300' : 'text-slate-700'}`}>Your Name</label>
              <input
                type="text"
                value={localName}
                onChange={(e) => setLocalName(e.target.value)}
                className={`px-4 py-3 rounded-xl border focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${isDarkMode ? 'bg-[#0B1020] border-white/10 text-white' : 'bg-slate-50 border-slate-300 text-slate-900'}`}
              />
            </div>
          </section>

          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-sm font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Daily Tasks</h3>
              <span className={`text-xs px-2 py-1 rounded-md ${isDarkMode ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>{localTasks.length} Steps</span>
            </div>

            <div className="space-y-4">
              {localTasks.map((task) => {
                const CurrentIcon = ICON_MAP[task.iconName] || ICON_MAP.Sun;
                const iconStyles = getIconColorStyles(task.iconColor);

                return (
                  <div
                    key={task.id}
                    ref={(element) => {
                      cardRefs.current[task.id] = element;
                    }}
                    onPointerDown={(event) => startDrag(task.id, event)}
                    onPointerMove={handlePointerMove}
                    onPointerUp={handlePointerUp}
                    onPointerCancel={handlePointerUp}
                    className={`p-4 sm:p-5 rounded-2xl border relative transition-all duration-200 select-none ios-no-callout overflow-visible ${
                      isDarkMode ? 'bg-[#0B1020] border-white/5' : 'bg-slate-50 border-slate-200'
                    } ${
                      draggingTaskId === task.id 
                        ? isDarkMode
                          ? 'scale-[1.03] shadow-[0_0_30px_rgba(139,92,246,0.3)] ring-2 ring-purple-500 bg-[#1e293b] brightness-125 z-20 touch-none text-white'
                          : 'scale-[1.03] shadow-[0_0_30px_rgba(139,92,246,0.15)] ring-2 ring-purple-500 bg-white z-20 touch-none'
                        : 'hover:-translate-y-0.5 touch-pan-y'
                    }`}
                    style={{
                      transformOrigin: 'center',
                      opacity: draggingTaskId === task.id ? 0.96 : 1,
                    }}
                  >
                    <button
                      onClick={() => removeTask(task.id)}
                      className={`absolute top-4 right-4 p-2 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-red-500/20 text-slate-500 hover:text-red-400' : 'hover:bg-red-50 text-slate-400 hover:text-red-500'}`}
                      title="Remove Task"
                    >
                      <Trash2 size={18} />
                    </button>

                    <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 pr-10">
                      <div className="shrink-0 relative">
                        <div className="flex items-center gap-2 mb-3">
                          <GripVertical size={16} className={`${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`} />
                          <span className={`text-[11px] font-bold uppercase tracking-widest ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Drag to reorder</span>
                        </div>

                        <button
                          onClick={(event) => {
                            event.stopPropagation();
                            if (activePicker?.taskId === task.id && activePicker.kind === 'icon') {
                              setActivePicker(null);
                              return;
                            }
                            openPicker(task.id, 'icon', event.currentTarget);
                          }}
                          className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all border ${activePicker?.taskId === task.id && activePicker.kind === 'icon' ? 'ring-2 ring-purple-500' : ''} ${isDarkMode ? 'border-white/5 hover:border-white/20' : 'border-slate-200 hover:border-slate-300'}`}
                          title="Change Icon"
                          style={{
                            color: iconStyles.color,
                            backgroundColor: iconStyles.backgroundColor,
                            borderColor: activePicker?.taskId === task.id && activePicker.kind === 'icon' ? iconStyles.borderColor : undefined,
                          }}
                        >
                          <CurrentIcon size={24} />
                        </button>

                        <div className="mt-3 flex items-center gap-2">
                          <button
                            onClick={(event) => {
                              event.stopPropagation();
                              if (activePicker?.taskId === task.id && activePicker.kind === 'color') {
                                setActivePicker(null);
                                return;
                              }
                              openPicker(task.id, 'color', event.currentTarget);
                            }}
                            className={`w-10 h-10 rounded-lg border flex items-center justify-center transition-colors ${activePicker?.taskId === task.id && activePicker.kind === 'color' ? 'bg-purple-500 text-white border-purple-500' : isDarkMode ? 'bg-white/5 text-slate-300 border-white/10 hover:bg-white/10' : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'}`}
                            title="Change Color"
                          >
                            <Palette size={14} />
                          </button>
                          <span className={`text-xs font-semibold ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Icon color</span>
                        </div>
                      </div>

                      <div className="flex-1 space-y-3">
                        <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                          <div className="sm:col-span-3 flex flex-col gap-1.5">
                            <label className={`text-xs font-semibold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Title</label>
                            <input
                              type="text"
                              value={task.title}
                              onChange={(e) => updateTask(task.id, 'title', e.target.value)}
                              className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${isDarkMode ? 'bg-[#131A2B] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                            />
                          </div>
                          <div className="flex flex-col gap-1.5">
                            <label className={`text-xs font-semibold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Mins</label>
                            <input
                              type="number"
                              min="0"
                              value={task.duration}
                              onChange={(e) => updateTask(task.id, 'duration', Number.parseInt(e.target.value, 10) || 0)}
                              className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${isDarkMode ? 'bg-[#131A2B] border-white/10 text-white' : 'bg-white border-slate-300 text-slate-900'}`}
                            />
                          </div>
                        </div>
                        <div className="flex flex-col gap-1.5">
                          <label className={`text-xs font-semibold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Description</label>
                          <input
                            type="text"
                            value={task.subtitle}
                            onChange={(e) => updateTask(task.id, 'subtitle', e.target.value)}
                            className={`w-full px-3 py-2 rounded-lg border text-sm focus:outline-none focus:ring-2 focus:ring-purple-500 transition-all ${isDarkMode ? 'bg-[#131A2B] border-white/10 text-slate-300' : 'bg-white border-slate-300 text-slate-600'}`}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}

              <button
                onClick={addTask}
                className={`w-full py-4 rounded-2xl border-2 border-dashed flex items-center justify-center gap-2 font-semibold transition-all ${isDarkMode ? 'border-white/10 text-slate-400 hover:border-purple-500 hover:text-purple-400 hover:bg-purple-500/5' : 'border-slate-300 text-slate-500 hover:border-purple-500 hover:text-purple-600 hover:bg-purple-50'}`}
              >
                <Plus size={20} /> Add New Task
              </button>
            </div>
          </section>
        </div>

        {activePicker && (
          <div className="fixed inset-0 z-[60]" onClick={() => setActivePicker(null)}>
            <div
              className={`absolute p-4 rounded-2xl shadow-2xl border pointer-events-auto ${isDarkMode ? 'bg-[#131A2B] border-white/10' : 'bg-white border-slate-200'}`}
              style={{
                top: activePicker.top,
                left: activePicker.left,
                width: activePicker.kind === 'icon' ? ICON_PICKER_WIDTH : COLOR_PICKER_WIDTH,
                maxWidth: 'calc(100vw - 2rem)',
              }}
              onClick={(event) => event.stopPropagation()}
            >
              {activePicker.kind === 'icon' ? (
                <div className="grid grid-cols-5 gap-2">
                  {Object.keys(ICON_MAP).map((iconKey) => {
                    const PickerIcon = ICON_MAP[iconKey];
                    const isSelected = localTasks.find((task) => task.id === activePicker.taskId)?.iconName === iconKey;
                    return (
                      <button
                        key={iconKey}
                        onClick={() => {
                          updateTask(activePicker.taskId, 'iconName', iconKey);
                          setActivePicker(null);
                        }}
                        className={`p-2.5 rounded-lg flex items-center justify-center transition-all ${isSelected ? 'bg-purple-500 text-white' : isDarkMode ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'}`}
                      >
                        <PickerIcon size={20} />
                      </button>
                    );
                  })}
                </div>
              ) : (
                <>
                  <div className="flex items-center justify-between mb-3">
                    <div>
                      <p className={`text-sm font-semibold ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>Icon Color</p>
                      <p className={`text-xs ${isDarkMode ? 'text-slate-400' : 'text-slate-500'}`}>Pick a palette color for the icon and accent.</p>
                    </div>
                    <div
                      className="w-10 h-10 rounded-xl flex items-center justify-center border"
                      style={{
                        color: activeIconStyles.color,
                        backgroundColor: activeIconStyles.backgroundColor,
                        borderColor: activeIconStyles.borderColor,
                      }}
                    >
                      <ActiveIcon size={18} />
                    </div>
                  </div>

                  <div className="grid grid-cols-6 gap-2">
                    {ICON_COLOR_PALETTE.map((option) => {
                      const isSelected = localTasks.find((task) => task.id === activePicker.taskId)?.iconColor === option.key;
                      return (
                        <button
                          key={option.key}
                          onClick={() => {
                            updateTask(activePicker.taskId, 'iconColor', option.key);
                            setActivePicker(null);
                          }}
                          className="relative h-10 rounded-xl border transition-transform duration-150 hover:scale-105"
                          title={option.label}
                          style={{
                            backgroundColor: option.hex,
                            borderColor: isSelected ? option.hex : 'transparent',
                            boxShadow: isSelected ? '0 0 0 3px rgba(255,255,255,0.08)' : undefined,
                          }}
                        >
                          {isSelected && (
                            <span className="absolute inset-0 flex items-center justify-center text-white">
                              <Check size={16} strokeWidth={3} />
                            </span>
                          )}
                        </button>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          </div>
        )}

        <div className={`p-6 border-t flex items-center justify-between shrink-0 ${isDarkMode ? 'border-white/10 bg-[#0B1020]' : 'border-slate-200 bg-slate-50'}`}>
          <button
            onClick={() => {
              setLocalTasks(INITIAL_TASKS.map(normalizeTask));
              setLocalName('Ankit');
              setActivePicker(null);
              finishDrag();
            }}
            className={`px-4 py-2.5 text-sm font-semibold rounded-xl transition-colors ${isDarkMode ? 'text-slate-400 hover:text-white hover:bg-white/5' : 'text-slate-500 hover:text-slate-900 hover:bg-slate-200'}`}
          >
            Reset to Defaults
          </button>
          <div className="flex gap-3">
            <button
              onClick={onClose}
              className={`px-5 py-2.5 text-sm font-bold rounded-xl transition-all border ${isDarkMode ? 'bg-transparent border-white/20 text-slate-300 hover:bg-white/5' : 'bg-white border-slate-300 text-slate-700 hover:bg-slate-100'}`}
            >
              Cancel
            </button>
            <button
              onClick={handleSave}
              className="px-6 py-2.5 text-sm font-bold rounded-xl transition-all bg-purple-600 hover:bg-purple-500 text-white shadow-lg shadow-purple-500/25 active:scale-95"
            >
              Save Changes
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SettingsModal;
