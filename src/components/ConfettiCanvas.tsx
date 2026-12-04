import React, { useEffect, useRef } from 'react';
import { MapId } from '../types/game';

interface ConfettiCanvasProps {
  mapId?: MapId | string;
}

interface Particle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  rotation: number;
  vr: number;
  shape: 'rect' | 'star' | 'flake';
}

const PALETTES: Record<string, string[]> = {
  christmas: ['#DC2626', '#16A34A', '#FDE047', '#FFFFFF', '#38BDF8', '#F59E0B'],
  halloween: ['#F97316', '#A855F7', '#FDE047', '#EF4444', '#C084FC'],
  jungle: ['#16A34A', '#FACC15', '#22C55E', '#FB923C', '#FEF08A'],
  space: ['#38BDF8', '#EC4899', '#A855F7', '#FDE047', '#FFFFFF'],
  ocean: ['#22D3EE', '#38BDF8', '#FDE68A', '#FB7185', '#FFFFFF'],
  classic: ['#EF4444', '#2563EB', '#16A34A', '#FACC15', '#EC4899', '#F97316'],
};

function drawStar(ctx: CanvasRenderingContext2D, r: number) {
  ctx.beginPath();
  for (let i = 0; i < 5; i++) {
    const outerAngle = (i * 2 * Math.PI) / 5 - Math.PI / 2;
    const innerAngle = outerAngle + Math.PI / 5;
    if (i === 0) ctx.moveTo(Math.cos(outerAngle) * r, Math.sin(outerAngle) * r);
    else ctx.lineTo(Math.cos(outerAngle) * r, Math.sin(outerAngle) * r);
    ctx.lineTo(Math.cos(innerAngle) * (r * 0.45), Math.sin(innerAngle) * (r * 0.45));
  }
  ctx.closePath();
  ctx.fill();
}

function drawSnowflake(ctx: CanvasRenderingContext2D, r: number) {
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  for (let i = 0; i < 3; i++) {
    const angle = (i * Math.PI) / 3;
    const dx = Math.cos(angle) * r;
    const dy = Math.sin(angle) * r;
    ctx.moveTo(-dx, -dy);
    ctx.lineTo(dx, dy);
  }
  ctx.stroke();
}

export const ConfettiCanvas: React.FC<ConfettiCanvasProps> = ({ mapId = 'classic' }) => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    if (window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const palette = PALETTES[mapId] || PALETTES.classic;
    const isChristmas = mapId === 'christmas';

    const resize = () => {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    };
    resize();
    window.addEventListener('resize', resize);

    const particles: Particle[] = Array.from({ length: 110 }, (_, idx) => {
      const shape: Particle['shape'] = isChristmas
        ? idx % 3 === 0
          ? 'flake'
          : idx % 3 === 1
          ? 'star'
          : 'rect'
        : idx % 4 === 0
        ? 'star'
        : 'rect';
      return {
        x: Math.random() * canvas.width,
        y: Math.random() * -canvas.height,
        vx: (Math.random() - 0.5) * 3.2,
        vy: 2.4 + Math.random() * 4.2,
        size: 6 + Math.random() * 7,
        color: palette[Math.floor(Math.random() * palette.length)],
        rotation: Math.random() * 360,
        vr: (Math.random() - 0.5) * 7,
        shape,
      };
    });

    let animId = 0;
    const tick = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        p.rotation += p.vr;
        if (p.y > canvas.height + 20) {
          p.y = -20;
          p.x = Math.random() * canvas.width;
        }
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate((p.rotation * Math.PI) / 180);
        ctx.fillStyle = p.color;
        ctx.strokeStyle = p.color;
        if (p.shape === 'star') {
          drawStar(ctx, p.size * 0.65);
        } else if (p.shape === 'flake') {
          drawSnowflake(ctx, p.size * 0.6);
        } else {
          ctx.fillRect(-p.size / 2, -p.size / 3, p.size, p.size * 0.62);
        }
        ctx.restore();
      }
      animId = requestAnimationFrame(tick);
    };

    animId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [mapId]);

  return (
    <canvas
      ref={canvasRef}
      className="fixed inset-0 pointer-events-none z-20"
      aria-hidden="true"
    />
  );
};
