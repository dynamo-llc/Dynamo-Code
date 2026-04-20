import { useState, useEffect } from 'react';

interface PulsingEnergyProps {
  className?: string;
  cycleInterval?: number;
}

export default function PulsingEnergy({ className = '', cycleInterval = 800 }: PulsingEnergyProps) {
  const [phase, setPhase] = useState(0);

  useEffect(() => {
    const interval = setInterval(() => {
      setPhase((p) => (p + 1) % 4);
    }, cycleInterval);

    return () => clearInterval(interval);
  }, [cycleInterval]);

  return (
    <div className={`relative flex items-center justify-center w-4 h-4 ${className}`}>
      <div className={`absolute w-full h-full rounded-full bg-dynamo-energy opacity-20 animate-ping`} />
      <div className={`w-2 h-2 rounded-full bg-dynamo-blue transition-all duration-500 ${phase % 2 === 0 ? 'scale-125' : 'scale-75'}`} />
    </div>
  );
}
