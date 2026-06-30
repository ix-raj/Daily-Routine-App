import { useState } from 'react';
import { Settings, X, Plus, Trash2 } from 'lucide-react';
import { ICON_MAP, INITIAL_TASKS } from '../constants/routineData';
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

const SettingsModal = ({ isOpen, onClose, userName, setUserName, tasks, setTasks, isDarkMode }: SettingsModalProps) => {
  const [localName, setLocalName] = useState(userName);
  const [localTasks, setLocalTasks] = useState<Task[]>(tasks);
  const [activeIconPicker, setActiveIconPicker] = useState<number | null>(null);
  
  // Replace useEffect with "Derived State" to safely sync props to state on open
  const [prevIsOpen, setPrevIsOpen] = useState(isOpen);
  if (isOpen !== prevIsOpen) {
    setPrevIsOpen(isOpen);
    if (isOpen) {
      setLocalName(userName);
      setLocalTasks(tasks);
      setActiveIconPicker(null);
    }
  }

  if (!isOpen) return null;

  const handleSave = () => {
    setUserName(localName);
    setTasks(localTasks);
    onClose();
  };

  const updateTask = (id: number, field: keyof Task, value: string | number) => {
    setLocalTasks(localTasks.map(t => t.id === id ? { ...t, [field]: value } : t));
  };

  const addTask = () => {
    const newId = localTasks.length > 0 ? Math.max(...localTasks.map(t => t.id)) + 1 : 1;
    setLocalTasks([...localTasks, {
      id: newId, title: "New Activity", subtitle: "Add a description", duration: 30, iconName: "Sun", tag: "Custom", color: "text-purple-500", bg: "bg-purple-500/10"
    }]);
  };

  const removeTask = (id: number) => {
    setLocalTasks(localTasks.filter(t => t.id !== id));
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/60 backdrop-blur-sm animate-in fade-in duration-200">
      <div className={`w-full max-w-3xl max-h-[90vh] flex flex-col rounded-3xl shadow-2xl border overflow-hidden ${isDarkMode ? 'bg-[#131A2B] border-white/10' : 'bg-white border-slate-200'}`}>
        
        {/* Header */}
        <div className={`flex items-center justify-between p-6 border-b shrink-0 ${isDarkMode ? 'border-white/10' : 'border-slate-200'}`}>
          <h2 className={`text-2xl font-bold flex items-center gap-2 ${isDarkMode ? 'text-white' : 'text-slate-900'}`}>
            <Settings size={24} className="text-purple-500" /> Routine Settings
          </h2>
          <button onClick={onClose} className={`p-2 rounded-xl transition-colors ${isDarkMode ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'}`}>
            <X size={24} />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-8 custom-scrollbar">
          
          {/* Profile Settings */}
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

          {/* Tasks Settings */}
          <section>
            <div className="flex items-center justify-between mb-4">
              <h3 className={`text-sm font-bold uppercase tracking-wider ${isDarkMode ? 'text-slate-500' : 'text-slate-400'}`}>Daily Tasks</h3>
              <span className={`text-xs px-2 py-1 rounded-md ${isDarkMode ? 'bg-white/5 text-slate-400' : 'bg-slate-100 text-slate-500'}`}>{localTasks.length} Steps</span>
            </div>
            
            <div className="space-y-4">
              {localTasks.map((task) => {
                const CurrentIcon = ICON_MAP[task.iconName] || ICON_MAP.Sun;
                
                return (
                  <div key={task.id} className={`p-4 sm:p-5 rounded-2xl border relative transition-colors ${isDarkMode ? 'bg-[#0B1020] border-white/5' : 'bg-slate-50 border-slate-200'}`}>
                    
                    {/* Delete Button */}
                    <button 
                      onClick={() => removeTask(task.id)}
                      className={`absolute top-4 right-4 p-2 rounded-lg transition-colors ${isDarkMode ? 'hover:bg-red-500/20 text-slate-500 hover:text-red-400' : 'hover:bg-red-50 text-slate-400 hover:text-red-500'}`}
                      title="Remove Task"
                    >
                      <Trash2 size={18} />
                    </button>

                    <div className="flex flex-col sm:flex-row gap-4 sm:gap-6 pr-10">
                      
                      {/* Icon Picker Toggle */}
                      <div className="shrink-0 relative">
                        <button 
                          onClick={() => setActiveIconPicker(activeIconPicker === task.id ? null : task.id)}
                          className={`w-14 h-14 rounded-xl flex items-center justify-center transition-all border ${task.bg} ${task.color} ${activeIconPicker === task.id ? 'ring-2 ring-purple-500' : ''} ${isDarkMode ? 'border-white/5 hover:border-white/20' : 'border-slate-200 hover:border-slate-300'}`}
                          title="Change Icon"
                        >
                          <CurrentIcon size={24} />
                        </button>
                        
                        {/* Icon Dropdown */}
                        {activeIconPicker === task.id && (
                          <div className={`absolute top-16 left-0 w-64 p-3 rounded-2xl shadow-xl border grid grid-cols-5 gap-2 z-20 ${isDarkMode ? 'bg-[#131A2B] border-white/10' : 'bg-white border-slate-200'}`}>
                            {Object.keys(ICON_MAP).map(iconKey => {
                              const PickerIcon = ICON_MAP[iconKey];
                              return (
                                <button
                                  key={iconKey}
                                  onClick={() => { updateTask(task.id, 'iconName', iconKey); setActiveIconPicker(null); }}
                                  className={`p-2.5 rounded-lg flex items-center justify-center transition-all ${task.iconName === iconKey ? 'bg-purple-500 text-white' : isDarkMode ? 'hover:bg-white/10 text-slate-400 hover:text-white' : 'hover:bg-slate-100 text-slate-500 hover:text-slate-900'}`}
                                >
                                  <PickerIcon size={20} />
                                </button>
                              );
                            })}
                          </div>
                        )}
                      </div>

                      {/* Inputs */}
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
                              onChange={(e) => updateTask(task.id, 'duration', parseInt(e.target.value) || 0)}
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

        {/* Footer Actions */}
        <div className={`p-6 border-t flex items-center justify-between shrink-0 ${isDarkMode ? 'border-white/10 bg-[#0B1020]' : 'border-slate-200 bg-slate-50'}`}>
          <button 
            onClick={() => { setLocalTasks(INITIAL_TASKS); setLocalName("Ankit"); }}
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