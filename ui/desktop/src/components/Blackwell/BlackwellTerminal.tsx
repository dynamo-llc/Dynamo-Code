import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { useBlackwell } from '../../contexts/BlackwellContext';
import { cn } from '../../utils';
import { X, Activity, Database, Cpu, Terminal as TerminalIcon, Clock, Crosshair, Radar, Brain } from 'lucide-react';
import { QuantumTimeline } from './QuantumTimeline';
import { NeuralArchive } from './NeuralArchive';
import { PlanCommander } from './PlanCommander';
import { CodebaseRadar } from './CodebaseRadar';
import { ContextSynthesizerPanel } from './ContextSynthesizerPanel';

export const BlackwellTerminal: React.FC = () => {
  const { isTerminalOpen, setTerminalOpen, telemetry, tokenMetrics, blackwellState } = useBlackwell();
  const [activeTab, setActiveTab] = useState<'telemetry' | 'temporal' | 'archive' | 'commander' | 'radar' | 'intel'>('telemetry');
  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to bottom on new telemetry
  useEffect(() => {
    if (scrollRef.current && activeTab === 'telemetry') {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [telemetry, activeTab]);

  if (!isTerminalOpen) return null;

  return (
    <motion.div
      initial={{ x: '100%' }}
      animate={{ x: 0 }}
      exit={{ x: '100%' }}
      transition={{ type: 'spring', damping: 25, stiffness: 200 }}
      className="fixed right-0 top-0 h-full w-80 bg-background-primary/80 backdrop-blur-xl border-l border-border-subtle z-50 flex flex-col shadow-2xl overflow-hidden"
    >
      {/* CRT Scanline Overlay */}
      <div className="absolute inset-0 pointer-events-none z-10 opacity-[0.03] bg-[linear-gradient(rgba(18,16,16,0)_50%,rgba(0,0,0,0.25)_50%),linear-gradient(90deg,rgba(255,0,0,0.06),rgba(0,255,0,0.02),rgba(0,0,255,0.06))] bg-[length:100%_4px,3px_100%]" />
      
      {/* Header */}
      <div className="p-4 border-b border-border-subtle flex items-center justify-between bg-background-secondary/50">
        <div className="flex items-center gap-2">
          <TerminalIcon className="w-4 h-4 text-primary" />
          <span className="text-xs font-bold font-mono tracking-tighter uppercase">Blackwell.SYS-HUD</span>
        </div>
        <button 
          onClick={() => setTerminalOpen(false)}
          className="p-1 hover:bg-background-tertiary rounded-md transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Tabs */}
      <div className="flex border-b border-white/5 bg-black/20">
        <button 
          onClick={() => setActiveTab('telemetry')}
          className={cn(
            "flex-1 p-3 flex flex-col items-center gap-1 transition-all border-b-2",
            activeTab === 'telemetry' ? "border-primary bg-primary/5 text-primary" : "border-transparent text-text-tertiary hover:bg-white/5"
          )}
        >
          <Activity className="w-3 h-3" />
          <span className="text-[7.5px] font-bold tracking-widest uppercase">TELEMETRY</span>
        </button>
        <button 
          onClick={() => setActiveTab('temporal')}
          className={cn(
            "flex-1 p-3 flex flex-col items-center gap-1 transition-all border-b-2",
            activeTab === 'temporal' ? "border-fuchsia-500 bg-fuchsia-500/5 text-fuchsia-400" : "border-transparent text-text-tertiary hover:bg-white/5"
          )}
        >
          <Clock className="w-3 h-3" />
          <span className="text-[7.5px] font-bold tracking-widest uppercase">TIMELINE</span>
        </button>
        <button 
          onClick={() => setActiveTab('archive')}
          className={cn(
            "flex-1 p-3 flex flex-col items-center gap-1 transition-all border-b-2",
            activeTab === 'archive' ? "border-amber-500 bg-amber-500/5 text-amber-400" : "border-transparent text-text-tertiary hover:bg-white/5"
          )}
        >
          <Database className="w-3 h-3" />
          <span className="text-[7.5px] font-bold tracking-widest uppercase">ARCHIVE</span>
        </button>
        <button 
          onClick={() => setActiveTab('commander')}
          className={cn(
            "flex-1 p-3 flex flex-col items-center gap-1 transition-all border-b-2",
            activeTab === 'commander' ? "border-fuchsia-600 bg-fuchsia-600/5 text-fuchsia-500" : "border-transparent text-text-tertiary hover:bg-white/5"
          )}
        >
          <Crosshair className="w-3 h-3" />
          <span className="text-[7.5px] font-bold tracking-widest uppercase">MISSION</span>
        </button>
        <button 
          onClick={() => setActiveTab('radar')}
          className={cn(
            "flex-1 p-3 flex flex-col items-center gap-1 transition-all border-b-2",
            activeTab === 'radar' ? "border-cyan-500 bg-cyan-500/5 text-cyan-400" : "border-transparent text-text-tertiary hover:bg-white/5"
          )}
        >
          <Radar className="w-3 h-3" />
          <span className="text-[7.5px] font-bold tracking-widest uppercase">RADAR</span>
        </button>
        <button 
          onClick={() => setActiveTab('intel')}
          className={cn(
            "flex-1 p-3 flex flex-col items-center gap-1 transition-all border-b-2",
            activeTab === 'intel' ? "border-violet-500 bg-violet-500/5 text-violet-400" : "border-transparent text-text-tertiary hover:bg-white/5"
          )}
        >
          <Brain className="w-3 h-3" />
          <span className="text-[7.5px] font-bold tracking-widest uppercase">INTEL</span>
        </button>
      </div>

      {/* Metrics Header */}
      <div className="grid grid-cols-3 gap-1 p-2 bg-black/20">
        <MetricBox 
          icon={<Cpu className="w-3 h-3" />} 
          label="STATUS" 
          value={blackwellState.toUpperCase()} 
          color={blackwellState === 'idle' ? 'text-cyan-400' : 'text-fuchsia-400'}
        />
        <MetricBox 
          icon={<Crosshair className="w-3 h-3" />} 
          label="MISSION" 
          value="STEP 2/5" 
          color="text-fuchsia-400"
        />
        <MetricBox 
          icon={<Activity className="w-3 h-3" />} 
          label="SYNC" 
          value="STABLE" 
          color="text-green-400"
        />
      </div>

      {/* Content Area */}
      <div className="flex-1 overflow-hidden flex flex-col relative">
        <AnimatePresence mode="wait">
          {activeTab === 'telemetry' ? (
            <motion.div 
              key="telemetry"
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: 10 }}
              ref={scrollRef}
              className="flex-1 overflow-y-auto p-4 font-mono text-[10px] leading-relaxed space-y-2 scroll-smooth custom-scrollbar"
            >
              {telemetry.length === 0 && (
                <div className="text-text-tertiary italic">Waiting for neural uplink...</div>
              )}
              {telemetry.map((entry, i) => (
                <div key={i} className="flex gap-2 animate-in fade-in slide-in-from-right-1 duration-300">
                  <span className="text-text-tertiary opacity-50">[{new Date(entry.timestamp).toLocaleTimeString([], { hour12: false, hour: '2-digit', minute: '2-digit', second: '2-digit' })}]</span>
                  <span className={cn(
                    "font-bold px-1.5 py-0.5 rounded-[2px] transition-all",
                    entry.type === 'exec' && "bg-fuchsia-500/20 text-fuchsia-400 neural-glow",
                    entry.type === 'thought' && "bg-cyan-500/20 text-cyan-400 neural-glow-cyan",
                    entry.type === 'log' && "text-white/40",
                    entry.type === 'token' && "text-emerald-400"
                  )}>
                    {entry.type.toUpperCase()}
                  </span>
                  <span className="text-text-primary break-all opacity-90">{entry.content}</span>
                </div>
              ))}
            </motion.div>
          ) : activeTab === 'temporal' ? (
            <motion.div 
              key="temporal"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex-1"
            >
              <QuantumTimeline />
            </motion.div>
          ) : activeTab === 'archive' ? (
            <motion.div 
              key="archive"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex-1"
            >
              <NeuralArchive />
            </motion.div>
          ) : activeTab === 'commander' ? (
            <motion.div 
              key="commander"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex-1"
            >
              <PlanCommander />
            </motion.div>
          ) : activeTab === 'radar' ? (
            <motion.div 
              key="radar"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex-1"
            >
              <CodebaseRadar />
            </motion.div>
          ) : (
            <motion.div 
              key="intel"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="flex-1"
            >
              <ContextSynthesizerPanel />
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Footer / Status */}
      <div className="p-4 bg-black/60 border-t border-white/5 flex items-center justify-between overflow-hidden">
         <div className="flex items-center gap-3">
            <div className="relative">
              <motion.div 
                animate={{ scale: [1, 1.4, 1], opacity: [0.3, 0.6, 0.3] }}
                transition={{ duration: blackwellState === 'idle' ? 3 : 0.8, repeat: Infinity }}
                className={cn(
                  "absolute inset-0 rounded-full blur-[4px]",
                  blackwellState === 'idle' ? "bg-cyan-500/40" : "bg-fuchsia-500/40"
                )}
              />
              <div className={cn(
                "w-2 h-2 rounded-full relative z-10 shadow-lg",
                blackwellState === 'idle' ? "bg-cyan-400 neural-glow-cyan" : "bg-fuchsia-500 neural-glow"
              )} />
            </div>
            <div className="flex flex-col">
              <span className="text-[8px] font-mono font-bold text-white/40 uppercase tracking-[0.2em]">Neural Core</span>
              <span className="text-[10px] font-mono text-white/80 uppercase tracking-widest leading-none">
                {blackwellState === 'idle' ? 'System Sync: Stable' : 'Link Active: Computing'}
              </span>
            </div>
         </div>
         <div className="h-1.5 w-24 bg-white/5 rounded-full overflow-hidden border border-white/5">
            <motion.div 
               animate={{ 
                 width: blackwellState === 'idle' ? '12%' : '85%',
                 backgroundColor: blackwellState === 'idle' ? '#22d3ee' : '#e879f9'
               }}
               className="h-full shadow-[0_0_8px_rgba(232,121,249,0.5)]"
            />
         </div>
      </div>
    </motion.div>
  );
};

const MetricBox: React.FC<{ icon: React.ReactNode, label: string, value: string, color: string }> = ({ icon, label, value, color }) => (
  <div className="bg-background-primary/40 p-2 rounded border border-white/5 flex flex-col items-center justify-center gap-1">
    <div className="flex items-center gap-1 opacity-50">
      {icon}
      <span className="text-[8px] font-mono tracking-tighter">{label}</span>
    </div>
    <span className={cn("text-[10px] font-bold font-mono tracking-tighter uppercase", color)}>{value}</span>
  </div>
);
