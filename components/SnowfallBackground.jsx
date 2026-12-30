'use client';

import { useEffect, useRef } from 'react';
import { useApp } from '@/components/AppProvider';

/**
 * Latar belakang animasi salju turun lembut bertema musim dingin/Natal
 * dengan efek embusan angin halus saat kursor mendekat.
 */
export default function SnowfallBackground({ subtle = false }) {
  const canvasRef = useRef(null);
  const { theme } = useApp();

  useEffect(() => {
    const canvas = canvasRef.current;
    const container = canvas?.parentElement;
    if (!canvas || !container) return undefined;

    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let width = container.clientWidth || 800;
    let height = container.clientHeight || 600;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = {
      x: -9999,
      y: -9999,
      active: false,
    };

    function isDarkMode() {
      return document.documentElement.classList.contains('dark');
    }

    function createFlake(w, h, randomY = true) {
      const depth = 0.35 + Math.random() * 0.65; // kedalaman 0.35 (jauh) - 1.0 (dekat)
      return {
        x: Math.random() * w,
        y: randomY ? Math.random() * h : -10 - Math.random() * 20,
        radius: 1.1 + depth * 2.1,
        vy: 0.38 + depth * 0.85,
        vx: 0,
        swayPhase: Math.random() * Math.PI * 2,
        swaySpeed: 0.012 + Math.random() * 0.018,
        swayAmp: 0.25 + depth * 0.45,
        alpha: 0.28 + depth * 0.55,
        depth,
      };
    }

    let dark = isDarkMode();
    const targetCount = () => {
      const area = width * height;
      return Math.max(36, Math.min(95, Math.round(area / 12000)));
    };

    let flakes = Array.from({ length: targetCount() }, () =>
      createFlake(width, height, true)
    );

    function resizeCanvas() {
      width = container.clientWidth || 1;
      height = container.clientHeight || 1;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(width * dpr);
      canvas.height = Math.round(height * dpr);

      const desired = targetCount();
      if (flakes.length < desired) {
        while (flakes.length < desired) {
          flakes.push(createFlake(width, height, true));
        }
      } else if (flakes.length > desired) {
        flakes = flakes.slice(0, desired);
      }

      for (const f of flakes) {
        if (f.x > width) f.x = Math.random() * width;
        if (f.y > height) f.y = Math.random() * height;
      }
    }

    resizeCanvas();

    function drawFrame(animate = true) {
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const windRadius = width < 640 ? 90 : 125;
      const opacityScale = subtle ? 0.35 : 1;
      const snowRgb = dark ? '248, 250, 255' : '148, 163, 184';

      for (const f of flakes) {
        if (animate) {
          f.swayPhase += f.swaySpeed;
          const swayVx = Math.sin(f.swayPhase) * f.swayAmp;

          // Embusan angin lembut saat kursor mendekat
          if (pointer.active) {
            const dx = f.x - pointer.x;
            const dy = f.y - pointer.y;
            const distSq = dx * dx + dy * dy;
            if (distSq < windRadius * windRadius) {
              const dist = Math.max(8, Math.sqrt(distSq));
              const falloff = (windRadius - dist) / windRadius;
              const push = falloff * falloff * 1.1;
              f.vx += (dx / dist) * push;
              f.y += (dy / dist) * push * 0.45;
            }
          }

          f.vx *= 0.94;
          f.x += swayVx + f.vx;
          f.y += f.vy;

          if (f.x < -10) f.x = width + 10;
          else if (f.x > width + 10) f.x = -10;

          if (f.y > height + 10) {
            f.y = -8;
            f.x = Math.random() * width;
            f.vx = 0;
          }
        }

        const a = Math.min(0.92, f.alpha * opacityScale);
        if (f.radius > 2.2) {
          const glow = ctx.createRadialGradient(
            f.x,
            f.y,
            0,
            f.x,
            f.y,
            f.radius * 2.1
          );
          glow.addColorStop(0, `rgba(${snowRgb}, ${a.toFixed(3)})`);
          glow.addColorStop(0.55, `rgba(${snowRgb}, ${(a * 0.45).toFixed(3)})`);
          glow.addColorStop(1, `rgba(${snowRgb}, 0)`);
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius * 2.1, 0, Math.PI * 2);
          ctx.fill();
        } else {
          ctx.fillStyle = `rgba(${snowRgb}, ${a.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(f.x, f.y, f.radius, 0, Math.PI * 2);
          ctx.fill();
        }
      }
    }

    function onPointerMove(e) {
      const rect = container.getBoundingClientRect();
      pointer.x = e.clientX - rect.left;
      pointer.y = e.clientY - rect.top;
      pointer.active = true;
    }

    function onPointerLeave() {
      pointer.active = false;
    }

    const resizeObserver = new ResizeObserver(() => resizeCanvas());
    resizeObserver.observe(container);

    const themeObserver = new MutationObserver(() => {
      dark = isDarkMode();
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class', 'data-theme'],
    });

    container.addEventListener('pointermove', onPointerMove, { passive: true });
    container.addEventListener('pointerleave', onPointerLeave, { passive: true });

    let rafId = 0;
    if (reducedMotion) {
      drawFrame(false);
    } else {
      const tick = () => {
        drawFrame(true);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      themeObserver.disconnect();
      container.removeEventListener('pointermove', onPointerMove);
      container.removeEventListener('pointerleave', onPointerLeave);
    };
  }, [subtle, theme]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="pointer-events-none absolute inset-0 z-0 h-full w-full"
    />
  );
}
