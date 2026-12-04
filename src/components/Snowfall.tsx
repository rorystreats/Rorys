import React, { useEffect, useRef, useState } from 'react';

interface Flake {
  x: number;
  y: number;
  radius: number;
  depth: number;
  speedY: number;
  speedX: number;
  swayAmp: number;
  swayFreq: number;
  phase: number;
  opacity: number;
  isCrystal: boolean;
  rotation: number;
  rotationSpeed: number;
}

export default function Snowfall() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const stopAnimationRef = useRef<(() => void) | null>(null);
  const [hasScrolled, setHasScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => {
      if (window.scrollY > 8) {
        setHasScrolled(true);
      }
    };

    if (window.scrollY > 8) {
      setHasScrolled(true);
    }

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!hasScrolled) return;

    const timer = window.setTimeout(() => {
      stopAnimationRef.current?.();
    }, 750);

    return () => window.clearTimeout(timer);
  }, [hasScrolled]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      canvas.style.width = `${width}px`;
      canvas.style.height = `${height}px`;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();

    const flakeCount = width < 640 ? 42 : 72;

    const createFlake = (randomY: boolean): Flake => {
      const depth = 0.35 + Math.random() * 0.65;
      const isCrystal = depth > 0.78 && Math.random() > 0.35;
      return {
        x: Math.random() * width,
        y: randomY ? Math.random() * height : -15 - Math.random() * 30,
        radius: isCrystal ? 3.5 + depth * 3 : 1.6 + depth * 2.6,
        depth,
        speedY: 0.45 + depth * 0.95,
        speedX: (Math.random() - 0.5) * 0.25,
        swayAmp: 0.3 + Math.random() * 0.65,
        swayFreq: 0.008 + Math.random() * 0.012,
        phase: Math.random() * Math.PI * 2,
        opacity: 0.5 + depth * 0.42,
        isCrystal,
        rotation: Math.random() * Math.PI * 2,
        rotationSpeed: (Math.random() - 0.5) * 0.012,
      };
    };

    const flakes: Flake[] = Array.from({ length: flakeCount }, () => createFlake(true));

    const drawCrystal = (flake: Flake) => {
      const r = flake.radius;
      const alpha = flake.opacity;
      ctx.save();
      ctx.translate(flake.x, flake.y);
      ctx.rotate(flake.rotation);

      ctx.strokeStyle = `rgba(148, 174, 204, ${alpha * 0.65})`;
      ctx.lineWidth = 1.6;
      ctx.lineCap = 'round';
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        ctx.stroke();
        ctx.restore();
      }

      ctx.strokeStyle = `rgba(255, 255, 255, ${Math.min(1, alpha + 0.1)})`;
      ctx.lineWidth = 1;
      for (let i = 0; i < 3; i++) {
        ctx.save();
        ctx.rotate((i * Math.PI) / 3);
        ctx.beginPath();
        ctx.moveTo(-r, 0);
        ctx.lineTo(r, 0);
        if (r > 4.5) {
          const b = r * 0.55;
          const t = r * 0.28;
          ctx.moveTo(b, 0);
          ctx.lineTo(b + t, t);
          ctx.moveTo(b, 0);
          ctx.lineTo(b + t, -t);
          ctx.moveTo(-b, 0);
          ctx.lineTo(-b - t, t);
          ctx.moveTo(-b, 0);
          ctx.lineTo(-b - t, -t);
        }
        ctx.stroke();
        ctx.restore();
      }

      ctx.restore();
    };

    const drawDotFlake = (flake: Flake) => {
      const alpha = flake.opacity;

      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius + 1.1, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(164, 188, 214, ${alpha * 0.34})`;
      ctx.fill();

      ctx.beginPath();
      ctx.arc(flake.x, flake.y, flake.radius, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
      ctx.fill();
    };

    const renderFrame = (tick: number) => {
      ctx.clearRect(0, 0, width, height);

      for (let i = 0; i < flakes.length; i++) {
        const flake = flakes[i];

        if (!prefersReducedMotion) {
          const sway = Math.sin(tick * flake.swayFreq + flake.phase) * flake.swayAmp;

          flake.x += flake.speedX + sway;
          flake.y += flake.speedY;
          flake.rotation += flake.rotationSpeed;

          if (flake.y > height + 18) {
            flake.y = -14;
            flake.x = Math.random() * width;
          }

          if (flake.x > width + 18) {
            flake.x = -14;
          } else if (flake.x < -18) {
            flake.x = width + 14;
          }
        }

        if (flake.isCrystal) {
          drawCrystal(flake);
        } else {
          drawDotFlake(flake);
        }
      }
    };

    if (prefersReducedMotion) {
      renderFrame(0);
      window.addEventListener('resize', resize);
      return () => window.removeEventListener('resize', resize);
    }

    let tick = 0;
    let animationFrameId = 0;
    let stopped = false;

    const animate = () => {
      if (stopped) return;
      tick += 1;
      renderFrame(tick);
      animationFrameId = window.requestAnimationFrame(animate);
    };

    stopAnimationRef.current = () => {
      stopped = true;
      window.cancelAnimationFrame(animationFrameId);
      ctx.clearRect(0, 0, width, height);
    };

    window.addEventListener('resize', resize);
    animationFrameId = window.requestAnimationFrame(animate);

    return () => {
      stopped = true;
      stopAnimationRef.current = null;
      window.cancelAnimationFrame(animationFrameId);
      window.removeEventListener('resize', resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`fixed inset-0 pointer-events-none z-30 transition-opacity duration-700 ease-out ${
        hasScrolled ? 'opacity-0' : 'opacity-100'
      }`}
    />
  );
}
