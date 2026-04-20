import React, { useState } from 'react';
import { useBlackwell } from '../../contexts/BlackwellContext';
import { CheckCircle2, Circle, Clock, AlertTriangle, Play, Pause, ChevronRight, Zap } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import { cn } from '../../utils';

export const BlackwellTaskDeck: React.FC = () => {
    const { blackwellState } = useBlackwell();
    
    // Simulated task data for UI development
    const [tasks, setTasks] = useState([
        { 
            id: '1', 
            title: 'INTEGRATE NEURAL ARCHIVE', 
            status: 'completed', 
            priority: 'high',
            description: 'Implement persistent knowledge extraction hook in context_mgmt'
        },
        { 
            id: '2', 
            title: 'MANIFEST TASK LEDGER', 
            status: 'in-progress', 
            priority: 'high',
            description: 'Develop React frontend for real-time objective tracking'
        },
        { 
            id: '3', 
            title: 'OPTIMIZE COMPUTE FLUX', 
            status: 'pending', 
            priority: 'medium',
            description: 'Fine-tune glitch intensity during heavy execution loads'
        }
    ]);

    const activeCount = tasks.filter(t => t.status !== 'completed').length;
    const progress = Math.round(((tasks.length - activeCount) / tasks.length) * 100);

    return (
        <div className="flex flex-col h-full bg-black/40 font-mono text-[10px] overflow-hidden">
            {/* Task Header / Progress */}
            <div className="p-4 border-b border-white/5 bg-black/40">
                <div className="flex justify-between items-center mb-3">
                    <div className="flex items-center gap-2">
                        <Zap size={14} className="text-fuchsia-500 animate-pulse" />
                        <span className="text-xs font-bold tracking-[0.2em] text-white">OBJECTIVE STREAM</span>
                    </div>
                    <span className="text-fuchsia-400 font-bold">{progress}%</span>
                </div>
                <div className="h-1 w-full bg-white/5 rounded-full overflow-hidden">
                    <motion.div 
                        initial={{ width: 0 }}
                        animate={{ width: `${progress}%` }}
                        className="h-full bg-fuchsia-500 shadow-[0_0_10px_rgba(217,70,239,0.5)]"
                    />
                </div>
            </div>

            {/* Task List */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar">
                <AnimatePresence>
                    {tasks.map((task, i) => (
                        <motion.div 
                            key={task.id}
                            initial={{ opacity: 0, x: 20 }}
                            animate={{ opacity: 1, x: 0 }}
                            transition={{ delay: i * 0.1 }}
                            className={cn(
                                "relative group border-l-2 pl-4 py-2 transition-all",
                                task.status === 'completed' ? "border-green-500/30 opacity-50" : 
                                task.status === 'in-progress' ? "border-fuchsia-500 bg-fuchsia-500/5 shadow-[inset_10px_0_20px_-10px_rgba(217,70,239,0.1)]" : 
                                "border-white/10 hover:border-white/30"
                            )}
                        >
                            {/* Scanning Line (if in progress) */}
                            {task.status === 'in-progress' && (
                                <motion.div 
                                    animate={{ top: ['0%', '100%'], opacity: [0, 1, 0] }}
                                    transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                                    className="absolute left-0 right-0 h-[1px] bg-fuchsia-400/30 z-0"
                                />
                            )}

                            <div className="flex items-start justify-between relative z-10">
                                <div className="flex gap-3">
                                    <div className="mt-1">
                                        {task.status === 'completed' ? <CheckCircle2 size={12} className="text-green-500" /> :
                                         task.status === 'in-progress' ? <Play size={12} className="text-fuchsia-400 animate-pulse" /> :
                                         <Circle size={12} className="text-white/20" />}
                                    </div>
                                    <div>
                                        <h3 className={cn(
                                            "text-[10px] font-bold tracking-widest uppercase mb-1",
                                            task.status === 'in-progress' ? "text-fuchsia-400" : "text-white/80"
                                        )}>
                                            {task.title}
                                        </h3>
                                        <p className="text-[9px] text-white/40 leading-tight">
                                            {task.description}
                                        </p>
                                    </div>
                                </div>
                                <button className="opacity-0 group-hover:opacity-100 transition-opacity p-1 hover:bg-white/5 rounded">
                                    <ChevronRight size={14} className="text-white/40" />
                                </button>
                            </div>

                            {/* Status Pills */}
                            <div className="mt-3 flex gap-2">
                                <span className={cn(
                                    "px-1.5 py-0.5 rounded-[2px] text-[7px] font-bold tracking-tighter",
                                    task.status === 'in-progress' ? "bg-fuchsia-500/20 text-fuchsia-400" : "bg-white/5 text-white/30"
                                )}>
                                    {task.status.toUpperCase()}
                                </span>
                                {task.priority === 'high' && (
                                    <span className="bg-red-500/10 text-red-400 px-1.5 py-0.5 rounded-[2px] text-[7px] font-bold tracking-tighter">
                                        PRIORITY_CRITICAL
                                    </span>
                                )}
                            </div>
                        </motion.div>
                    ))}
                </AnimatePresence>
            </div>

            {/* Footer / Meta */}
            <div className="p-3 bg-black/60 border-t border-white/5 flex items-center justify-between text-[8px] text-white/20 tracking-widest uppercase">
                <div className="flex items-center gap-2">
                    <Clock size={10} />
                    <span>Last Sync: {new Date().toLocaleTimeString()}</span>
                </div>
                <div className="flex gap-1">
                    <div className="w-1 h-1 bg-fuchsia-500 rounded-full animate-pulse" />
                    <span>Neural Link: Stable</span>
                </div>
            </div>
        </div>
    );
};
