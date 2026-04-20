import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Float, Sphere, MeshDistortMaterial, Text, Stars, PerspectiveCamera } from '@react-three/drei';
import * as THREE from 'three';
import { useBlackwell, PlanStep } from '../../contexts/BlackwellContext';

const Node: React.FC<{ step: PlanStep, index: number, total: number }> = ({ step, index, total }) => {
  const meshRef = useRef<THREE.Mesh>(null);
  const position = useMemo(() => {
    const angle = (index / total) * Math.PI * 2;
    const radius = 3;
    return new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, index * 0.5);
  }, [index, total]);

  const color = useMemo(() => {
    if (step.status === 'completed') return '#10b981';
    if (step.status === 'in-progress') return '#f59e0b';
    return '#475569';
  }, [step.status]);

  useFrame((state) => {
    if (meshRef.current) {
        meshRef.current.rotation.y += 0.01;
        if (step.status === 'in-progress') {
            const scale = 1 + Math.sin(state.clock.elapsedTime * 2) * 0.1;
            meshRef.current.scale.set(scale, scale, scale);
        }
    }
  });

  return (
    <Float speed={2} rotationIntensity={0.5} floatIntensity={0.5}>
      <Sphere ref={meshRef} args={[0.4, 32, 32]} position={position}>
        <MeshDistortMaterial color={color} speed={2} distort={0.3} radius={0.4} emissive={color} emissiveIntensity={0.5} />
      </Sphere>
      <Text
        position={[position.x, position.y - 0.7, position.z]}
        fontSize={0.2}
        color="white"
        font="/fonts/Inter-Bold.woff"
        anchorX="center"
        anchorY="middle"
      >
        {step.label}
      </Text>
    </Float>
  );
};

const Connection: React.FC<{ start: THREE.Vector3, end: THREE.Vector3, active: boolean }> = ({ start, end, active }) => {
    const points = useMemo(() => [start, end], [start, end]);
    const lineGeometry = useMemo(() => new THREE.BufferGeometry().setFromPoints(points), [points]);
    
    return (
        <line geometry={lineGeometry}>
            <lineBasicMaterial color={active ? "#f59e0b" : "#475569"} transparent opacity={0.3} />
        </line>
    );
};

const RadarCore: React.FC = () => {
  const { currentPlan } = useBlackwell();
  const groupRef = useRef<THREE.Group>(null);

  useFrame(() => {
    if (groupRef.current) {
      groupRef.current.rotation.y += 0.002;
    }
  });

  const nodePositions = useMemo(() => {
    return currentPlan.map((_, i) => {
        const angle = (i / currentPlan.length) * Math.PI * 2;
        const radius = 3;
        return new THREE.Vector3(Math.cos(angle) * radius, Math.sin(angle) * radius, i * 0.5);
    });
  }, [currentPlan]);

  return (
    <group ref={groupRef}>
      {currentPlan.map((step, i) => (
        <React.Fragment key={step.id}>
            <Node step={step} index={i} total={currentPlan.length} />
            {i > 0 && (
                <Connection 
                    start={nodePositions[i-1]} 
                    end={nodePositions[i]} 
                    active={currentPlan[i].status === 'in-progress' || currentPlan[i-1].status === 'completed'}
                />
            )}
        </React.Fragment>
      ))}
    </group>
  );
};

export const MissionRadar: React.FC = () => {
    return (
        <div className="w-full h-full bg-[#050505] rounded-xl border border-white/5 overflow-hidden relative shadow-2xl">
            <div className="absolute top-4 left-4 z-10 font-mono text-[10px] tracking-widest text-[#f59e0b] flex items-center gap-2">
                <div className="w-2 h-2 rounded-full bg-[#f59e0b] animate-ping" />
                DYNAMO MISSION RADAR v1.0
            </div>
            
            <Canvas dpr={[1, 2]}>
                <PerspectiveCamera makeDefault position={[0, 0, 10]} fov={50} />
                <Stars radius={100} depth={50} count={5000} factor={4} saturation={0} fade speed={1} />
                <ambientLight intensity={0.5} />
                <pointLight position={[10, 10, 10]} intensity={1} />
                <RadarCore />
            </Canvas>

            <div className="absolute bottom-4 right-4 z-10 flex gap-4 text-[8px] text-white/30 font-mono">
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-green-500" /> COMPLETE</div>
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-orange-500" /> ACTIVE</div>
                <div className="flex items-center gap-1"><div className="w-2 h-2 rounded-full bg-slate-500" /> PENDING</div>
            </div>
        </div>
    );
};
