import React, { useEffect, useRef } from 'react';

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  radius: number;
  baseOpacity: number;
}

interface PulsePacket {
  fromNode: number;
  toNode: number;
  progress: number;
  speed: number;
}

export const AuthCanvasBackground: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    let animationFrameId: number;
    let lastFrameTime = performance.now();
    const targetFps = 60;
    const frameInterval = 1000 / targetFps;

    // Check reduced motion
    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    // Responsive dimensions
    let width = (canvas.width = window.innerWidth);
    let height = (canvas.height = window.innerHeight);

    const handleResize = () => {
      if (!canvas) return;
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
      initParticles();
    };

    window.addEventListener('resize', handleResize);

    // Mouse interactivity
    const mouse = {
      x: -1000,
      y: -1000,
      radius: 120,
    };

    const handleMouseMove = (e: MouseEvent) => {
      mouse.x = e.clientX;
      mouse.y = e.clientY;
    };

    const handleMouseLeave = () => {
      mouse.x = -1000;
      mouse.y = -1000;
    };

    window.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseleave', handleMouseLeave);

    // Particle nodes & pulse packets
    let particles: Particle[] = [];
    let pulses: PulsePacket[] = [];
    const MAX_PULSES = 6;

    const initParticles = () => {
      const cap = width < 768 ? 34 : 68;
      const count = Math.min(Math.floor((width * height) / 16000), cap);
      particles = [];
      for (let i = 0; i < count; i++) {
        particles.push({
          x: Math.random() * width,
          y: Math.random() * height,
          vx: (Math.random() - 0.5) * 0.4,
          vy: (Math.random() - 0.5) * 0.4,
          radius: 1.4,
          baseOpacity: 0.22 + Math.random() * 0.18,
        });
      }
      pulses = [];
    };

    initParticles();

    const spawnPulse = () => {
      if (document.hidden || prefersReducedMotion || pulses.length >= MAX_PULSES || particles.length < 2) return;
      const i = Math.floor(Math.random() * particles.length);
      for (let j = 0; j < particles.length; j++) {
        if (i === j) continue;
        const dx = particles[i].x - particles[j].x;
        const dy = particles[i].y - particles[j].y;
        const dist = Math.hypot(dx, dy);
        if (dist > 30 && dist < 140) {
          pulses.push({
            fromNode: i,
            toNode: j,
            progress: 0,
            speed: 0.015 + Math.random() * 0.015,
          });
          break;
        }
      }
    };

    const pulseInterval = setInterval(spawnPulse, 1300);

    const render = (currentTime: number) => {
      if (document.hidden) {
        animationFrameId = requestAnimationFrame(render);
        return;
      }
      const elapsed = currentTime - lastFrameTime;

      if (elapsed >= frameInterval) {
        lastFrameTime = currentTime - (elapsed % frameInterval);

        // Deep Obsidian / Midnight Navy canvas void (#080D13)
        ctx.fillStyle = '#080D13';
        ctx.fillRect(0, 0, width, height);

        // Soft ambient radial glows (Mint primary top-right, Azure secondary bottom-left, Violet subtle depth)
        const mintGlow = ctx.createRadialGradient(
          width * 0.78,
          height * 0.22,
          10,
          width * 0.78,
          height * 0.22,
          width * 0.52
        );
        mintGlow.addColorStop(0, 'rgba(155, 232, 192, 0.14)');
        mintGlow.addColorStop(1, 'rgba(8, 13, 19, 0)');
        ctx.fillStyle = mintGlow;
        ctx.fillRect(0, 0, width, height);

        const blueGlow = ctx.createRadialGradient(
          width * 0.18,
          height * 0.84,
          10,
          width * 0.18,
          height * 0.84,
          width * 0.48
        );
        blueGlow.addColorStop(0, 'rgba(112, 183, 255, 0.12)');
        blueGlow.addColorStop(1, 'rgba(8, 13, 19, 0)');
        ctx.fillStyle = blueGlow;
        ctx.fillRect(0, 0, width, height);

        const violetGlow = ctx.createRadialGradient(
          width * 0.52,
          height * 0.65,
          10,
          width * 0.52,
          height * 0.65,
          width * 0.36
        );
        violetGlow.addColorStop(0, 'rgba(182, 156, 255, 0.08)');
        violetGlow.addColorStop(1, 'rgba(8, 13, 19, 0)');
        ctx.fillStyle = violetGlow;
        ctx.fillRect(0, 0, width, height);

        for (let i = 0; i < particles.length; i++) {
          const p = particles[i];

          if (!prefersReducedMotion) {
            p.x += p.vx;
            p.y += p.vy;

            if (p.x < 0 || p.x > width) p.vx *= -1;
            if (p.y < 0 || p.y > height) p.vy *= -1;

            const mdx = p.x - mouse.x;
            const mdy = p.y - mouse.y;
            const mDist = Math.hypot(mdx, mdy);
            if (mDist < mouse.radius && mDist > 0) {
              const force = (mouse.radius - mDist) / mouse.radius;
              p.x += (mdx / mDist) * force * 1.6;
              p.y += (mdy / mDist) * force * 1.6;
            }
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
          ctx.fillStyle = `rgba(244, 247, 250, ${p.baseOpacity * 0.75})`;
          ctx.fill();

          for (let j = i + 1; j < particles.length; j++) {
            const p2 = particles[j];
            const dx = p.x - p2.x;
            const dy = p.y - p2.y;
            const dist = Math.hypot(dx, dy);

            if (dist < 130) {
              const linkOpacity = (1 - dist / 130) * 0.22;
              ctx.beginPath();
              ctx.moveTo(p.x, p.y);
              ctx.lineTo(p2.x, p2.y);
              ctx.strokeStyle = `rgba(155, 232, 192, ${linkOpacity})`;
              ctx.lineWidth = 0.8;
              ctx.stroke();
            }
          }
        }

        if (!prefersReducedMotion) {
          for (let k = pulses.length - 1; k >= 0; k--) {
            const pulse = pulses[k];
            pulse.progress += pulse.speed;

            if (pulse.progress >= 1) {
              pulses.splice(k, 1);
              continue;
            }

            const from = particles[pulse.fromNode];
            const to = particles[pulse.toNode];
            if (!from || !to) {
              pulses.splice(k, 1);
              continue;
            }

            const currentX = from.x + (to.x - from.x) * pulse.progress;
            const currentY = from.y + (to.y - from.y) * pulse.progress;

            ctx.beginPath();
            ctx.moveTo(
              from.x + (to.x - from.x) * Math.max(0, pulse.progress - 0.2),
              from.y + (to.y - from.y) * Math.max(0, pulse.progress - 0.2)
            );
            ctx.lineTo(currentX, currentY);
            ctx.strokeStyle = 'rgba(155, 232, 192, 0.58)';
            ctx.lineWidth = 1.2;
            ctx.stroke();

            ctx.beginPath();
            ctx.arc(currentX, currentY, 2.3, 0, Math.PI * 2);
            ctx.fillStyle = '#9BE8C0';
            ctx.shadowColor = '#9BE8C0';
            ctx.shadowBlur = 6;
            ctx.fill();
            ctx.shadowBlur = 0;
          }
        }
      }

      animationFrameId = requestAnimationFrame(render);
    };

    animationFrameId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animationFrameId);
      clearInterval(pulseInterval);
      window.removeEventListener('resize', handleResize);
      window.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseleave', handleMouseLeave);
    };
  }, []);

  return (
    <div className="fixed inset-0 pointer-events-none z-0 overflow-hidden bg-[#080D13]">
      <canvas ref={canvasRef} className="w-full h-full block" />
    </div>
  );
};
