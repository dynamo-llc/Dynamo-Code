import React from 'react';
import { 
  Activity, 
  Cpu, 
  Zap, 
  Layers, 
  Clock, 
  Shield, 
  ChevronRight,
  TrendingUp,
  Box
} from 'lucide-react';
import { motion } from 'framer-motion';
import { useBlackwell } from '../../contexts/BlackwellContext';

interface MissionDashboardProps {
  sessionTitle?: string;
  onClose?: () => void;
}

export const MissionDashboard: React.FC<MissionDashboardProps> = ({
  sessionTitle = 'Neural Loop Delta-9',
}) => {
  const { blackwellState, tokenMetrics, currentPlan, telemetry } = useBlackwell();
  const activeLoops = telemetry.filter(t => t.type === 'exec').length;
  const loopProgress = currentPlan.findIndex(p => p.status === 'in-progress') + 1;

  return (
    <div className="w-full h-full p-8 flex flex-col gap-6 text-white overflow-hidden">
      {/* Header */}
      <div className="flex justify-between items-start">
        <div className="space-y-1">
          <div className="flex items-center gap-2 text-fuchsia-400 text-sm font-mono tracking-widest uppercase">
            <Shield className="w-4 h-4" />
            Mission Status: {blackwellState === 'idle' ? 'Secure' : 'In Progress'}
          </div>
          <h1 className="text-3xl font-light tracking-tight">{sessionTitle}</h1>
        </div>
        <div className="p-3 bg-white/5 backdrop-blur-md rounded-2xl border border-white/10 flex items-center gap-3">
          <Clock className="w-5 h-5 text-cyan-400" />
          <span className="font-mono text-xl tabular-nums tracking-tighter">
            {new Date().toLocaleTimeString([], { hour12: false })}
          </span>
        </div>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-12 gap-6 flex-1 min-h-0">
        
        {/* Left Column: Telemetry */}
        <div className="col-span-4 flex flex-col gap-6 overflow-y-auto pr-2 no-scrollbar">
          <TelemetryCard 
            icon={<Cpu className="w-5 h-5" />}
            label="Neural Load"
            value={blackwellState === 'thinking' ? '88%' : blackwellState === 'executing' ? '94%' : '12%'}
            trend={blackwellState === 'idle' ? 'Normal' : 'Surged'}
            color="fuchsia"
          />
          <TelemetryCard 
            icon={<Zap className="w-5 h-5" />}
            label="Token Flow"
            value={(tokenMetrics.total / 1000).toFixed(1) + 'k'}
            trend={`${tokenMetrics.output} out`}
            color="cyan"
          />
          <TelemetryCard 
            icon={<Layers className="w-5 h-5" />}
            label="Active Loops"
            value={activeLoops.toString()}
            trend={`Step ${loopProgress}/${currentPlan.length}`}
            color="amber"
          />
          <TelemetryCard 
            icon={<Activity className="w-5 h-5" />}
            label="System Sync"
            value={blackwellState === 'idle' ? 'STABLE' : 'SYNCING'}
            trend="Live"
            color="emerald"
          />
        </div>

        {/* Center: Neural Core Visualizer */}
        <div className="col-span-8 relative bg-white/[0.02] backdrop-blur-sm rounded-[2rem] border border-white/5 overflow-hidden flex items-center justify-center group">
          {/* Animated Background Grid */}
          <div className="absolute inset-0 opacity-10 pointer-events-none" 
               style={{ backgroundImage: 'radial-gradient(circle at 2px 2px, rgba(255,255,255,0.1) 1px, transparent 0)', backgroundSize: '40px 40px' }} />
          
          <div className="relative w-80 h-80">
            {/* Pulsing Circles */}
            <motion.div 
              animate={{ scale: [1, 1.2, 1], opacity: [0.3, 0.6, 0.3] }}
              transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-0 rounded-full bg-fuchsia-500/20 blur-3xl" 
            />
            <motion.div 
              animate={{ scale: [1.2, 1, 1.2], opacity: [0.2, 0.5, 0.2] }}
              transition={{ duration: 5, repeat: Infinity, ease: "easeInOut" }}
              className="absolute inset-4 rounded-full bg-cyan-500/10 blur-3xl" 
            />

            {/* Neural Matrix Spinner */}
            <div className="absolute inset-0 flex items-center justify-center">
              <motion.div 
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: "linear" }}
                className="w-full h-full border-[1.5px] border-dashed border-fuchsia-500/30 rounded-full"
              />
              <motion.div 
                animate={{ rotate: -360 }}
                transition={{ duration: 30, repeat: Infinity, ease: "linear" }}
                className="absolute inset-8 border-[1.5px] border-dashed border-cyan-500/30 rounded-full"
              />
            </div>

            {/* Core Icon */}
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-32 h-32 bg-black/40 backdrop-blur-xl border border-white/10 rounded-full flex items-center justify-center shadow-[0_0_50px_rgba(232,121,249,0.3)] group-hover:shadow-[0_0_80px_rgba(232,121,249,0.5)] transition-shadow duration-500 neural-glow glitch-hover">
                <Box className="w-12 h-12 text-white group-hover:scale-110 transition-transform duration-500" />
              </div>
            </div>
          </div>

          {/* Bottom Data Peek */}
          <div className="absolute bottom-8 left-8 right-8 flex justify-between items-end">
            <div className="space-y-1">
              <p className="text-[10px] text-white/30 uppercase tracking-[0.2em]">Data Stream Active</p>
              <div className="flex gap-1">
                {[...Array(12)].map((_, i) => (
                  <motion.div 
                    key={i}
                    animate={{ height: [4, 12, 4] }}
                    transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.1 }}
                    className="w-1 bg-fuchsia-500/40 rounded-full"
                  />
                ))}
              </div>
            </div>
            <div className="text-right">
              <p className="text-[10px] text-white/30 uppercase tracking-[0.2em]">Uptime</p>
              <p className="font-mono text-xs">00:14:42:04</p>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Activities */}
      <div className="h-20 bg-white/5 backdrop-blur-md border border-white/10 rounded-2xl p-4 flex items-center justify-between">
        <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
          {currentPlan.map((step, i) => (
            <React.Fragment key={step.id}>
              <ActivityItem 
                label={step.label} 
                status={step.status === 'completed' ? 'complete' : step.status === 'in-progress' ? 'active' : 'pending'} 
              />
              {i < currentPlan.length - 1 && <div className="w-px h-8 bg-white/10 shrink-0" />}
            </React.Fragment>
          ))}
        </div>
        <button className="flex items-center gap-2 text-sm text-fuchsia-400 hover:text-fuchsia-300 transition-colors group shrink-0 ml-4">
          View Logs
          <ChevronRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
        </button>
      </div>
    </div>
  );
};

const TelemetryCard: React.FC<{ 
  icon: React.ReactNode; 
  label: string; 
  value: string; 
  trend: string;
  color: 'fuchsia' | 'cyan' | 'amber' | 'emerald';
}> = ({ icon, label, value, trend, color }) => {
  const colorMap = {
    fuchsia: 'text-fuchsia-400 bg-fuchsia-500/10 border-fuchsia-500/20 shadow-fuchsia-500/5',
    cyan: 'text-cyan-400 bg-cyan-500/10 border-cyan-500/20 shadow-cyan-500/5',
    amber: 'text-amber-400 bg-amber-500/10 border-amber-500/20 shadow-amber-500/5',
    emerald: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/20 shadow-emerald-500/5'
  };

  return (
    <div className={`p-5 rounded-2xl border backdrop-blur-sm transition-all duration-300 hover:scale-[1.02] hover:bg-white/[0.07] ${colorMap[color].split(' ').slice(2).join(' ')}`}>
      <div className="flex justify-between items-start mb-3">
        <div className={`p-2 rounded-lg ${colorMap[color].split(' ').slice(0,2).join(' ')}`}>
          {icon}
        </div>
        <div className="text-[10px] font-mono opacity-50 uppercase tracking-widest">{label}</div>
      </div>
      <div className="flex justify-between items-end">
        <div className="text-2xl font-medium tracking-tight whitespace-nowrap">{value}</div>
        <div className="flex items-center gap-1 text-[10px] font-mono text-white/40">
          <TrendingUp className="w-3 h-3" />
          {trend}
        </div>
      </div>
    </div>
  );
};

const ActivityItem: React.FC<{ label: string; status: 'complete' | 'active' | 'pending' }> = ({ label, status }) => {
  return (
    <div className="flex items-center gap-3">
      <div className={`w-2 h-2 rounded-full ${
        status === 'active' ? 'bg-fuchsia-500 animate-pulse shadow-[0_0_8px_rgba(232,121,249,0.8)]' : 
        status === 'complete' ? 'bg-cyan-500' : 'bg-white/20'
      }`} />
      <span className={`text-sm tracking-tight ${status === 'pending' ? 'opacity-30' : 'opacity-80'}`}>{label}</span>
      {status === 'active' && <motion.div 
        animate={{ width: [0, 40] }}
        transition={{ duration: 2, repeat: Infinity }}
        className="h-1 bg-fuchsia-500/20 rounded-full overflow-hidden"
      >
        <div className="w-full h-full bg-fuchsia-500" />
      </motion.div>}
    </div>
  );
};

export default MissionDashboard;
