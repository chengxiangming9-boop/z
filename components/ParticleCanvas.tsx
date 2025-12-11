import React, { useEffect, useRef } from 'react';
import { Particle, PhysicsConfig, SimulationMode } from '../types';

interface ParticleCanvasProps {
  config: PhysicsConfig;
}

const ParticleCanvas: React.FC<ParticleCanvasProps> = ({ config }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const particlesRef = useRef<Particle[]>([]);
  const animationFrameRef = useRef<number>();
  const mouseRef = useRef<{ x: number; y: number }>({ x: -1000, y: -1000 });

  // Initialize Particles based on config
  const initParticles = (width: number, height: number) => {
    const newParticles: Particle[] = [];
    for (let i = 0; i < config.particleCount; i++) {
      newParticles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        vx: (Math.random() - 0.5) * config.speedMax,
        vy: (Math.random() - 0.5) * config.speedMax,
        size: Math.random() * (config.sizeMax - config.sizeMin) + config.sizeMin,
        color: config.colors[Math.floor(Math.random() * config.colors.length)],
        life: 1.0,
        maxLife: 1.0,
        history: []
      });
    }
    particlesRef.current = newParticles;
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    // Handle Resize
    const resizeObserver = new ResizeObserver(() => {
        canvas.width = window.innerWidth;
        canvas.height = window.innerHeight;
        // Re-init particles on drastic resize or just let them exist? 
        // Let's keep them but re-init if count changes drastically which is handled by next effect
    });
    resizeObserver.observe(document.body);
    
    // Initial size
    canvas.width = window.innerWidth;
    canvas.height = window.innerHeight;

    return () => resizeObserver.disconnect();
  }, []);

  // Re-initialize particles when key config parameters change (count or mode mainly)
  // We check particle count specifically to avoid full resets on minor tweaks if we were building a slider UI
  useEffect(() => {
    if (canvasRef.current) {
        initParticles(canvasRef.current.width, canvasRef.current.height);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [config.particleCount, config.mode, config.colors]); 


  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false }); // alpha: false for performance if opaque bg
    if (!ctx) return;

    const render = () => {
      // Clear canvas with trail effect
      ctx.fillStyle = `rgba(0, 0, 0, ${1 - config.trailLength})`;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      
      const width = canvas.width;
      const height = canvas.height;
      const centerX = width / 2;
      const centerY = height / 2;
      const { x: mouseX, y: mouseY } = mouseRef.current;

      particlesRef.current.forEach((p) => {
        // --- PHYSICS UPDATE ---
        
        // Base Gravity
        p.vx += config.gravityX;
        p.vy += config.gravityY;

        // Friction
        p.vx *= config.friction;
        p.vy *= config.friction;

        // Mouse Interaction
        const dx = p.x - mouseX;
        const dy = p.y - mouseY;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < config.mouseInteractionRadius) {
            const force = (config.mouseInteractionRadius - dist) / config.mouseInteractionRadius;
            const angle = Math.atan2(dy, dx);
            const moveX = Math.cos(angle) * force * config.mouseForce;
            const moveY = Math.sin(angle) * force * config.mouseForce;
            p.vx += moveX;
            p.vy += moveY;
        }

        // Mode Specific Behaviors
        switch (config.mode) {
          case SimulationMode.VORTEX:
            const vdx = p.x - centerX;
            const vdy = p.y - centerY;
            const vAngle = Math.atan2(vdy, vdx);
            // Tangential force
            p.vx += Math.sin(vAngle) * 0.5;
            p.vy -= Math.cos(vAngle) * 0.5;
            // Slight attraction to center to keep them in
            p.vx -= Math.cos(vAngle) * 0.1;
            p.vy -= Math.sin(vAngle) * 0.1;
            break;

          case SimulationMode.ORBIT:
             const odx = p.x - centerX;
             const ody = p.y - centerY;
             const distCenter = Math.sqrt(odx*odx + ody*ody);
             const forceOrbit = 500 / (distCenter * distCenter + 100); // Simple inverse square
             p.vx -= (odx / distCenter) * forceOrbit;
             p.vy -= (ody / distCenter) * forceOrbit;
             break;
             
          case SimulationMode.MATRIX:
             if (p.y > height) {
                p.y = 0;
                p.x = Math.random() * width;
                p.vy = Math.random() * config.speedMax + 2;
             }
             break;

          case SimulationMode.SNOW:
             p.vx += Math.sin(p.y * 0.01) * 0.02; // Wiggle
             if (p.y > height) {
                p.y = -10;
                p.x = Math.random() * width;
             }
             break;
             
          case SimulationMode.EXPLODE:
             // Explosions usually happen once, but for continuous mode, let's reset them to center
             if (p.x < 0 || p.x > width || p.y < 0 || p.y > height) {
                p.x = centerX;
                p.y = centerY;
                const angle = Math.random() * Math.PI * 2;
                const speed = Math.random() * config.speedMax * 5;
                p.vx = Math.cos(angle) * speed;
                p.vy = Math.sin(angle) * speed;
             }
             break;
             
          default: // NORMAL
             // Wrap around screen
             if (p.x < 0) p.x = width;
             if (p.x > width) p.x = 0;
             if (p.y < 0) p.y = height;
             if (p.y > height) p.y = 0;
             break;
        }

        // Rain specific wrap
        if (config.mode === SimulationMode.RAIN) {
             if (p.y > height) {
                p.y = 0;
                p.x = Math.random() * width;
                p.vy = config.speedMax * 2;
             }
        }

        // Position Update
        p.x += p.vx;
        p.y += p.vy;

        // --- DRAWING ---
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
      });

      animationFrameRef.current = requestAnimationFrame(render);
    };

    render();

    const handleMouseMove = (e: MouseEvent) => {
        mouseRef.current = { x: e.clientX, y: e.clientY };
    };

    window.addEventListener('mousemove', handleMouseMove);

    return () => {
      if (animationFrameRef.current) {
        cancelAnimationFrame(animationFrameRef.current);
      }
      window.removeEventListener('mousemove', handleMouseMove);
    };
  }, [config]);

  return (
    <canvas 
        ref={canvasRef} 
        className="absolute top-0 left-0 w-full h-full block z-0"
    />
  );
};

export default ParticleCanvas;
