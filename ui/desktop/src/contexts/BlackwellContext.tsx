import React, { createContext, useContext, useState, useEffect, useCallback, useRef } from 'react';
import AudioManifestationService from '../services/AudioManifestationService';

interface TelemetryEntry {
  timestamp: number;
  type: 'log' | 'exec' | 'thought' | 'token';
  content: string;
  metadata?: Record<string, any>;
}

interface BlackwellContextType {
  isTerminalOpen: boolean;
  setTerminalOpen: (open: boolean) => void;
  isAtmosphereEnabled: boolean;
  setAtmosphereEnabled: (enabled: boolean) => void;
  telemetry: TelemetryEntry[];
  addTelemetry: (entry: Omit<TelemetryEntry, 'timestamp'>) => void;
  blackwellState: 'idle' | 'thinking' | 'executing';
  setBlackwellState: (state: 'idle' | 'thinking' | 'executing') => void;
  tokenMetrics: {
    input: number;
    output: number;
    total: number;
  };
  updateTokenMetrics: (metrics: { input: number; output: number; total: number }) => void;
  activeSessionId: string | null;
  setActiveSessionId: (id: string | null) => void;
  isFluxActive: boolean;
  setFluxActive: (active: boolean) => void;
  currentPlan: PlanStep[];
  setCurrentPlan: (plan: PlanStep[]) => void;
}

export interface PlanStep {
  id: string;
  label: string;
  task: string;
  status: 'completed' | 'in-progress' | 'pending';
  warnings: string[];
}


const BlackwellContext = createContext<BlackwellContextType | undefined>(undefined);

export const BlackwellProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [isTerminalOpen, setTerminalOpen] = useState(false);
  const [isAtmosphereEnabled, setAtmosphereEnabled] = useState(false);
  const [telemetry, setTelemetry] = useState<TelemetryEntry[]>([]);
  const [blackwellState, setBlackwellState] = useState<'idle' | 'thinking' | 'executing'>('idle');
  const [tokenMetrics, setTokenMetrics] = useState({ input: 0, output: 0, total: 0 });
  const [activeSessionId, setActiveSessionId] = useState<string | null>(null);
  const [isFluxActive, setFluxActive] = useState(false);
  const [currentPlan, setCurrentPlan] = useState<PlanStep[]>([
    { 
        id: '1', 
        label: 'NEURAL SWARM', 
        task: 'Implement CoordinatorAgent & Task Graph decomposition', 
        status: 'in-progress',
        warnings: []
    },
    { 
        id: '2', 
        label: 'COMMAND CENTER', 
        task: 'Initialize Three.js Mission Radar & UI context sync', 
        status: 'pending',
        warnings: []
    },
    { 
        id: '3', 
        label: 'SEMANTIC BRAIN', 
        task: 'Enable background indexing worker & context synthesizer', 
        status: 'pending',
        warnings: []
    }
  ]);
  const audioService = useRef(AudioManifestationService.getInstance());


  const addTelemetry = useCallback((entry: Omit<TelemetryEntry, 'timestamp'>) => {
    setTelemetry((prev) => [
      ...prev.slice(-199), // Keep last 200 entries
      { ...entry, timestamp: Date.now() },
    ]);
    
    // Trigger audio chirps for execution or data
    if (entry.type === 'exec') {
      audioService.current.triggerChirp('success');
    } else if (entry.type === 'token') {
      // Don't chirp for every token, maybe just data surges
    }
  }, []);

  const updateTokenMetrics = useCallback((metrics: { input: number; output: number; total: number }) => {
    setTokenMetrics(metrics);
  }, []);

  // Sync audio atmosphere with context
  useEffect(() => {
    audioService.current.setAtmosphereEnabled(isAtmosphereEnabled);
  }, [isAtmosphereEnabled]);

  // Sync state changes with audio service hum
  useEffect(() => {
    audioService.current.updateState(blackwellState);
    
    // Auto-open terminal when thinking starts if it was closed
    if (blackwellState === 'thinking' || blackwellState === 'executing') {
       // We can decide whether to auto-open here
        // setTerminalOpen(true);
     }

     // Trigger Flux on high activity
     if (blackwellState === 'executing') {
       setFluxActive(true);
     } else {
       setFluxActive(false);
     }
  }, [blackwellState]);

  // Sync Flux state with body class
  useEffect(() => {
    if (isFluxActive) {
      document.body.classList.add('blackwell-flux-active');
    } else {
      document.body.classList.remove('blackwell-flux-active');
    }
  }, [isFluxActive]);


  // Initialize audio context on first click
  useEffect(() => {
    const handleFirstClick = () => {
      audioService.current.initialize();
      document.removeEventListener('mousedown', handleFirstClick);
    };
    document.addEventListener('mousedown', handleFirstClick);
    return () => document.removeEventListener('mousedown', handleFirstClick);
  }, []);

  return (
    <BlackwellContext.Provider
      value={{
        isTerminalOpen,
        setTerminalOpen,
        isAtmosphereEnabled,
        setAtmosphereEnabled,
        telemetry,
        addTelemetry,
        blackwellState,
        setBlackwellState,
        tokenMetrics,
        updateTokenMetrics,
        activeSessionId,
        setActiveSessionId,
        isFluxActive,
        setFluxActive,
        currentPlan,
        setCurrentPlan,
      }}
    >
      <div className="blackwell-flux-overlay" />
      {children}
    </BlackwellContext.Provider>

  );
};

export const useBlackwell = () => {
  const context = useContext(BlackwellContext);
  if (context === undefined) {
    throw new Error('useBlackwell must be used within a BlackwellProvider');
  }
  return context;
};
