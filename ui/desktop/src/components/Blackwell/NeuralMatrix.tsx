import React, { useEffect, useRef, useState } from 'react';
import { useConfig } from '../ConfigContext';

interface Star {
  x: number;
  y: number;
  z: number;
  ox: number;
  oy: number;
  oz: number;
  radius: number;
  path: string;
  name: string;
  color: string;
}

export const NeuralMatrix: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [stars, setStars] = useState<Star[]>([]);
  const { workingDir } = useConfig();
  const requestRef = useRef<number>();

  useEffect(() => {
    const fetchFiles = async () => {
      try {
        // Fetch top-level files and directories
        const files = await window.electron.listFiles(workingDir);
        const newStars: Star[] = [];
        
        // Create 200 stars (mix of real files and background noise)
        for (let i = 0; i < 200; i++) {
          const isReal = i < files.length;
          const name = isReal ? files[i].split(/[/\\]/).pop() || '' : '';
          const path = isReal ? files[i] : '';
          
          // Random 3D position
          const angle = Math.random() * Math.PI * 2;
          const radius = 100 + Math.random() * 500;
          const x = Math.cos(angle) * radius;
          const y = (Math.random() - 0.5) * 400;
          const z = Math.sin(angle) * radius;

          newStars.push({
            x, y, z,
            ox: x, oy: y, oz: z,
            radius: isReal ? 1.5 + Math.random() * 2 : 0.5 + Math.random(),
            name,
            path,
            color: isReal ? '#00f2ff' : '#ffffff'
          });
        }
        setStars(newStars);
      } catch (err) {
        console.error('Failed to list files for Neural Matrix:', err);
      }
    };

    fetchFiles();
  }, [workingDir]);

  const animate = (time: number) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    const centerX = canvas.width / 2;
    const centerY = canvas.height / 2;
    const focalLength = 500;

    // Rotation speed based on load (static for now)
    const rotation = time * 0.0001;

    ctx.fillStyle = '#00000000';
    
    stars.forEach(star => {
      // Rotation
      const x = star.ox * Math.cos(rotation) - star.oz * Math.sin(rotation);
      const z = star.ox * Math.sin(rotation) + star.oz * Math.cos(rotation);
      const y = star.oy;

      // Projection
      const scale = focalLength / (focalLength + z);
      const px = x * scale + centerX;
      const py = y * scale + centerY;

      if (scale > 0) {
        ctx.beginPath();
        ctx.arc(px, py, star.radius * scale, 0, Math.PI * 2);
        
        // Glow for real files
        if (star.path) {
          ctx.shadowBlur = 10 * scale;
          ctx.shadowColor = star.color;
          ctx.fillStyle = star.color;
        } else {
          ctx.shadowBlur = 0;
          ctx.fillStyle = `rgba(255, 255, 255, ${0.1 + scale * 0.5})`;
        }
        
        ctx.fill();

        // Label for real files (if close enough)
        if (star.path && scale > 1.2) {
          ctx.font = `${Math.floor(10 * scale)}px 'Inter'`;
          ctx.fillStyle = 'rgba(0, 242, 255, 0.6)';
          ctx.fillText(star.name, px + 5, py + 5);
        }
      }
    });

    requestRef.current = requestAnimationFrame(animate);
  };

  useEffect(() => {
    requestRef.current = requestAnimationFrame(animate);
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [stars]);

  useEffect(() => {
    const handleResize = () => {
      const canvas = canvasRef.current;
      if (canvas) {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
      }
    };
    handleResize();
    window.addEventListener('resize', handleResize);
    return () => window.removeEventListener('resize', handleResize);
  }, []);

  return (
    <canvas 
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-0 opacity-40 transition-opacity duration-1000"
      style={{ filter: 'blur(0.5px)' }}
    />
  );
};
