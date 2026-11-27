'use client';

import React, { useEffect, useRef } from 'react';

export default function ArenaGridCanvas() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const gridCanvas = canvasRef.current;
    if (!gridCanvas || !gridCanvas.getContext) return;
    const ctx = gridCanvas.getContext('2d');
    if (!ctx) return;

    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let mouseX = -9999;
    let mouseY = -9999;
    let hoveringCard = false;
    let gridRaf: number | null = null;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    let vw = 0;
    let vh = 0;
    const cols = [96, 224, 380, 560, 740, 960, 1140, 1340];
    const rows = [88, 210, 340, 490, 640, 800, 960];

    function drawGrid() {
      if (!ctx) return;
      ctx.clearRect(0, 0, vw, vh);
      const radius = 260;
      const activeColor = hoveringCard ? '255, 42, 60' : '56, 152, 255';

      for (let i = 0; i < cols.length; i++) {
        const x = (cols[i] / 1440) * vw;
        const distX = Math.abs(mouseX - x);
        const boostX = !prefersReduced && distX < radius ? 1 - distX / radius : 0;
        ctx.strokeStyle = `rgba(56, 152, 255, ${(0.028 + boostX * 0.22).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (i % 2 === 0) {
          ctx.moveTo(x, 0);
          ctx.lineTo(x, vh * 0.44);
          ctx.moveTo(x, vh * 0.56);
          ctx.lineTo(x, vh);
        } else {
          ctx.moveTo(x, vh * 0.08);
          ctx.lineTo(x, vh * 0.88);
        }
        ctx.stroke();
      }

      for (let j = 0; j < rows.length; j++) {
        const y = (rows[j] / 1000) * vh;
        const distY = Math.abs(mouseY - y);
        const boostY = !prefersReduced && distY < radius ? 1 - distY / radius : 0;
        ctx.strokeStyle = `rgba(56, 152, 255, ${(0.026 + boostY * 0.22).toFixed(3)})`;
        ctx.lineWidth = 1;
        ctx.beginPath();
        if (j % 2 === 0) {
          ctx.moveTo(0, y);
          ctx.lineTo(vw * 0.62, y);
          ctx.moveTo(vw * 0.72, y);
          ctx.lineTo(vw, y);
        } else {
          ctx.moveTo(vw * 0.06, y);
          ctx.lineTo(vw * 0.94, y);
        }
        ctx.stroke();
      }

      ctx.strokeStyle = 'rgba(56, 152, 255, 0.05)';
      ctx.beginPath();
      ctx.arc(vw * 0.5, vh * 0.25, 220, 0.2, Math.PI - 0.4);
      ctx.stroke();

      for (let ci = 0; ci < cols.length; ci++) {
        for (let rj = 0; rj < rows.length; rj++) {
          if ((ci + rj) % 2 !== 0) continue;
          const px = (cols[ci] / 1440) * vw;
          const py = (rows[rj] / 1000) * vh;
          const dx = mouseX - px;
          const dy = mouseY - py;
          const d = Math.hypot(dx, dy);
          const b = !prefersReduced && d < radius ? Math.pow(1 - d / radius, 1.45) : 0;
          const pull = b * 8;
          const drawX = d > 1 ? px + (dx / d) * pull : px;
          const drawY = d > 1 ? py + (dy / d) * pull : py;
          const alpha = 0.06 + b * 0.64;
          ctx.fillStyle = `rgba(${activeColor}, ${alpha.toFixed(3)})`;
          ctx.beginPath();
          ctx.arc(drawX, drawY, 1.3 + b * 1.6, 0, Math.PI * 2);
          ctx.fill();

          if (b > 0.05) {
            ctx.strokeStyle = `rgba(56, 152, 255, ${(b * 0.52).toFixed(3)})`;
            ctx.beginPath();
            ctx.moveTo(drawX - 6, drawY);
            ctx.lineTo(drawX + 6, drawY);
            ctx.moveTo(drawX, drawY - 6);
            ctx.lineTo(drawX, drawY + 6);
            ctx.stroke();
          }
        }
      }
    }

    function resizeGrid() {
      if (!gridCanvas || !ctx) return;
      vw = window.innerWidth;
      vh = window.innerHeight;
      gridCanvas.width = vw * dpr;
      gridCanvas.height = vh * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      drawGrid();
    }

    resizeGrid();
    window.addEventListener('resize', resizeGrid);

    const onMouseMove = (e: MouseEvent) => {
      mouseX = e.clientX;
      mouseY = e.clientY;
      const target = e.target as HTMLElement | null;
      hoveringCard = !!(target && target.closest && target.closest('[data-tilt-card]'));
      if (!gridRaf) {
        gridRaf = window.requestAnimationFrame(() => {
          drawGrid();
          gridRaf = null;
        });
      }
    };

    const onMouseLeave = () => {
      mouseX = -9999;
      mouseY = -9999;
      hoveringCard = false;
      drawGrid();
    };

    if (!prefersReduced) {
      document.addEventListener('mousemove', onMouseMove);
      document.addEventListener('mouseleave', onMouseLeave);
    }

    return () => {
      window.removeEventListener('resize', resizeGrid);
      document.removeEventListener('mousemove', onMouseMove);
      document.removeEventListener('mouseleave', onMouseLeave);
      if (gridRaf !== null) {
        window.cancelAnimationFrame(gridRaf);
      }
    };
  }, []);

  return (
    <>
      <canvas
        ref={canvasRef}
        id="arena-grid-canvas"
        className="pointer-events-none fixed inset-0 z-0 h-full w-full"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none fixed inset-0 z-0 arena-film-grain opacity-75"
        aria-hidden="true"
      />
    </>
  );
}
