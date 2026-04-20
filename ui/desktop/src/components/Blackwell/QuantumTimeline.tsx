import React from 'react';
import { useBlackwell } from '../../contexts/BlackwellContext';
import { Button } from '../ui/button';
import { GitBranch, Box, Clock } from 'lucide-react';
import { forkSession } from '../../api';
import { useNavigation } from '../../hooks/useNavigation';

export const QuantumTimeline: React.FC = () => {
  const { telemetry, activeSessionId } = useBlackwell();
  const setView = useNavigation();

  const handleFork = async (messageId: string) => {
    if (!activeSessionId) return;
    try {
      const response = await forkSession({
        path: { session_id: activeSessionId },
        body: { message_id: messageId }
      });
      
      // Navigate to the new session
      if (response.data?.id) {
        setView('pair', {
          resumeSessionId: response.data.id,
          disableAnimation: true
        });
      }
    } catch (err) {
      console.error('Failed to fork session at point:', messageId, err);
    }
  };

  // We'll simulate a timeline based on captured telemetry messages if full history isn't available
  // In a real implementation, we'd fetch the session history.
  // For now, we'll show the "Quantum Nodes" captured in current session.
  const nodes = telemetry.filter(t => t.type === 'thought' || t.type === 'system');

  return (
    <div className="flex flex-col h-full bg-black/40 p-4 font-mono text-[10px]">
      <div className="flex items-center gap-2 mb-4 text-cyan-400">
        <Clock size={14} />
        <span className="uppercase tracking-widest text-xs">Temporal Anchor Points</span>
      </div>

      <div className="flex-1 overflow-y-auto space-y-4 pr-2 custom-scrollbar">
        {nodes.map((node, i) => (
          <div key={i} className="relative pl-6 border-l border-cyan-900/50 pb-4 last:border-l-0">
            <div className="absolute left-[-5px] top-0 w-2 h-2 rounded-full bg-cyan-500 shadow-[0_0_8px_rgba(0,242,255,0.8)]" />
            
            <div className="bg-black/60 border border-white/5 p-2 rounded group hover:border-cyan-500/50 transition-colors">
              <div className="flex justify-between items-start mb-1">
                <span className="text-white/40">{new Date(node.timestamp).toLocaleTimeString()}</span>
                <span className="bg-cyan-500/10 text-cyan-400 px-1 rounded uppercase">node_{i.toString(16).padStart(4, '0')}</span>
              </div>
              <p className="line-clamp-2 text-white/80 italic mb-2">
                {node.message}
              </p>
              
              <Button 
                variant="ghost" 
                size="sm" 
                className="w-full h-6 text-[9px] bg-cyan-500/5 hover:bg-cyan-500/20 text-cyan-400 border border-cyan-500/20 py-0"
                onClick={() => handleFork(node.type)} // Using type as placeholder for ID if not present
              >
                <GitBranch size={10} className="mr-1" />
                INITIATE QUANTUM FORK
              </Button>
            </div>
          </div>
        ))}

        {nodes.length === 0 && (
          <div className="flex flex-col items-center justify-center h-full text-white/20 opacity-50">
            <Box size={40} className="mb-4 stroke-[1px]" />
            <p className="text-center">Awaiting temporal data...<br />Execute agent commands to populate timeline.</p>
          </div>
        )}
      </div>

      <div className="mt-4 pt-4 border-t border-white/5">
        <p className="text-[8px] text-white/30 uppercase tracking-tighter">
          Warning: Forking creates a parallel session state. Anchor points are immutable.
        </p>
      </div>
    </div>
  );
};
