import React, { useEffect, useRef } from 'react';
import { useTheme } from '../hooks/useTheme';

export default function PullCord({ hide = false }) {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const hitRef = useRef(null);
  const { toggleTheme, theme } = useTheme();
  const toggleRef = useRef(toggleTheme);
  toggleRef.current = toggleTheme;

  useEffect(() => {
    const wrap = wrapRef.current;
    const cv = canvasRef.current;
    const hit = hitRef.current;
    if (!wrap || !cv || !hit) return;

    const ctx = cv.getContext('2d');
    const N = 24;
    const G = 4400;
    const STEP = 1 / 120;
    const ITER = 14;

    let dpr = 1;
    let W = 220;
    let H = 380;
    let L = 160;
    let EXT_MAX = 52;
    let HIDDEN = 55;
    let seg = 9;
    let ax = 170;
    let thick = 3.2;
    let knobS = 1.1;

    let pts = [];
    let ext = 0;
    let extV = 0;
    let armed = true;
    let grab = -1;
    let grabOff = { x: 0, y: 0 };
    let target = null;
    let ptr = null;
    let ptrPrev = null;
    let downAt = 0;
    let downPos = null;
    let moved = 0;
    let acc = 0;
    let lastT = 0;
    let t = 0;
    let sleeping = false;
    let still = 0;
    let rafId;

    function layout() {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      W = Math.min(vw, 240);
      L = vw >= 1024 ? Math.min(220, vh * 0.28) : Math.min(170, vh * 0.22);
      EXT_MAX = vw >= 1024 ? 60 : 48;
      thick = vw >= 1024 ? 3.5 : 3.0;
      knobS = vw >= 1024 ? 1.2 : 1.0;
      HIDDEN = EXT_MAX + 15;
      H = Math.round(L + EXT_MAX + 130);

      wrap.style.height = `${H}px`;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      cv.width = Math.round(W * dpr);
      cv.height = Math.round(H * dpr);

      const offset = vw >= 1024 ? 80 : 44;
      const newAx = W - offset;
      const total = L + HIDDEN;
      seg = total / N;

      if (!pts.length) {
        for (let i = 0; i <= N; i++) {
          const x = newAx;
          const y = -HIDDEN + i * seg;
          pts.push({ x, y, px: x, py: y, w: i === 0 ? 0 : i === N ? 0.3 : 1 });
        }
      } else {
        const dx = newAx - ax;
        for (const p of pts) {
          p.x += dx;
          p.px += dx;
        }
      }
      ax = newAx;
    }

    function wake() {
      still = 0;
      if (!sleeping) return;
      sleeping = false;
      lastT = 0;
      acc = 0;
      rafId = requestAnimationFrame(loop);
    }

    function step(dt) {
      t += dt;
      if (grab < 0) {
        const K = 740;
        const C = 20;
        extV += (-K * ext - C * extV) * dt;
        ext += extV * dt;
      }

      if (ext > EXT_MAX * 0.78 && armed) {
        armed = false;
        toggleRef.current();
        try {
          navigator.vibrate?.(15);
        } catch {}
      }
      if (ext < EXT_MAX * 0.22) {
        armed = true;
      }

      const a = pts[0];
      a.x = a.px = ax;
      a.y = a.py = -HIDDEN + ext;

      const damp = grab >= 0 ? 0.99 : 0.985;
      for (let i = 1; i <= N; i++) {
        if (i === grab) continue;
        const p = pts[i];
        const vx = (p.x - p.px) * damp;
        const vy = (p.y - p.py) * damp;
        p.px = p.x;
        p.py = p.y;
        p.x += vx;
        p.y += vy + G * dt * dt;
      }

      if (grab >= 0 && target) {
        const g = pts[grab];
        g.px = g.x;
        g.py = g.y;
        g.x = target.x;
        g.y = target.y;
      }

      for (let k = 0; k < ITER; k++) {
        for (let i = 0; i < N; i++) {
          const p1 = pts[i];
          const p2 = pts[i + 1];
          const w1 = i === grab ? 0 : p1.w;
          const w2 = i + 1 === grab ? 0 : p2.w;
          const sw = w1 + w2;
          if (!sw) continue;
          const dx = p2.x - p1.x;
          const dy = p2.y - p1.y;
          const d = Math.hypot(dx, dy) || 1e-6;
          const diff = (d - seg) / d / sw;
          p1.x += dx * diff * w1;
          p1.y += dy * diff * w1;
          p2.x -= dx * diff * w2;
          p2.y -= dy * diff * w2;
        }
      }
    }

    function updateDrag() {
      if (grab < 0 || !ptr) return;
      let tx = ptr.x - grabOff.x;
      let ty = ptr.y - grabOff.y;
      const bx = ax;
      const by = -HIDDEN;
      const reach = grab * seg;
      let dx = tx - bx;
      let dy = ty - by;
      let d = Math.hypot(dx, dy) || 1e-6;
      let need = d - reach;
      if (need > EXT_MAX) {
        const over = need - EXT_MAX;
        const allowed = reach + EXT_MAX + (over * 0.15) / (1 + over / 150);
        tx = bx + (dx / d) * allowed;
        ty = by + (dy / d) * allowed;
        need = EXT_MAX;
      }
      const targetExt = Math.max(0, need);
      const prevExt = ext;
      ext += (targetExt - ext) * 0.55;
      extV = (ext - prevExt) * 60;
      target = { x: Math.max(10, Math.min(W - 10, tx)), y: Math.min(H - 30, ty) };
    }

    function pathThrough(c, ps) {
      c.beginPath();
      c.moveTo(ps[0].x, ps[0].y);
      for (let i = 1; i < ps.length - 1; i++) {
        const mx = (ps[i].x + ps[i + 1].x) / 2;
        const my = (ps[i].y + ps[i + 1].y) / 2;
        c.quadraticCurveTo(ps[i].x, ps[i].y, mx, my);
      }
      const l = ps[ps.length - 1];
      c.lineTo(l.x, l.y);
    }

    function knobPath(c) {
      c.beginPath();
      c.moveTo(-3, 6);
      c.bezierCurveTo(-3.5, 10, -9, 13, -9, 22);
      c.bezierCurveTo(-9, 30, -5, 34, 0, 34);
      c.bezierCurveTo(5, 34, 9, 30, 9, 22);
      c.bezierCurveTo(9, 13, 3.5, 10, 3, 6);
      c.closePath();
    }

    function drawKnob(c, x, y, ang) {
      c.save();
      c.translate(x, y);
      c.rotate(ang - Math.PI / 2);
      c.scale(knobS, knobS);

      // brass ferrule
      c.fillStyle = '#b0924f';
      c.fillRect(-3.5, 0, 7, 7);

      // walnut body
      knobPath(c);
      const bg = c.createLinearGradient(-9, 0, 9, 0);
      bg.addColorStop(0, '#2b1a11');
      bg.addColorStop(0.35, '#8c532e');
      bg.addColorStop(0.65, '#6a3c1f');
      bg.addColorStop(1, '#20120a');
      c.fillStyle = bg;
      c.fill();

      // soft specular
      c.fillStyle = 'rgba(255, 235, 210, 0.4)';
      c.beginPath();
      c.ellipse(-3.5, 19, 1.2, 4.8, -0.1, 0, Math.PI * 2);
      c.fill();

      c.restore();
    }

    function draw() {
      const c = ctx;
      c.setTransform(dpr, 0, 0, dpr, 0, 0);
      c.clearRect(0, 0, W, H);

      const ps = pts;
      const last = ps[N];
      const prev = ps[N - 1];
      const ang = Math.atan2(last.y - prev.y, last.x - prev.x);

      // shadow
      c.save();
      c.translate(4, 7);
      c.strokeStyle = 'rgba(0, 0, 0, 0.18)';
      c.lineWidth = thick;
      c.lineCap = 'round';
      pathThrough(c, ps);
      c.stroke();
      c.restore();

      // cord line
      c.lineCap = 'round';
      c.lineJoin = 'round';
      pathThrough(c, ps);
      c.strokeStyle = '#5a4f41';
      c.lineWidth = thick + 1.2;
      c.stroke();
      c.strokeStyle = '#d8cfbe';
      c.lineWidth = thick;
      c.stroke();

      // knob
      drawKnob(c, last.x, last.y, ang);

      // hit box positioning
      const kx = last.x + Math.cos(ang) * 18 * knobS;
      const ky = last.y + Math.sin(ang) * 18 * knobS;
      hit.style.transform = `translate(${kx}px, ${ky}px)`;
    }

    function loop(now) {
      if (!lastT) lastT = now;
      let dt = Math.min((now - lastT) / 1000, 1 / 20);
      lastT = now;
      updateDrag();
      acc += dt;
      while (acc >= STEP) {
        step(STEP);
        acc -= STEP;
      }
      draw();

      let motion = Math.abs(extV) + Math.abs(ext);
      for (const q of pts) {
        motion = Math.max(motion, Math.abs(q.x - q.px) + Math.abs(q.y - q.py));
      }
      if (grab < 0 && motion < 0.05) {
        if (++still > 25) {
          sleeping = true;
          return;
        }
      } else {
        still = 0;
      }
      rafId = requestAnimationFrame(loop);
    }

    function local(e) {
      const r = wrap.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    }

    function startDrag(e) {
      wake();
      grab = N;
      const p = local(e);
      const g = pts[N];
      grabOff = { x: p.x - g.x, y: p.y - g.y };
      ptr = ptrPrev = p;
      target = { x: g.x, y: g.y };
      downAt = performance.now();
      downPos = p;
      moved = 0;
      wrap.classList.add('dragging');

      window.addEventListener('pointermove', onMove, { passive: false });
      window.addEventListener('pointerup', endDrag);
      window.addEventListener('pointercancel', endDrag);
    }

    function onMove(e) {
      if (grab < 0) return;
      e.preventDefault();
      ptrPrev = ptr;
      ptr = local(e);
      moved = Math.max(moved, Math.hypot(ptr.x - downPos.x, ptr.y - downPos.y));
    }

    function endDrag() {
      if (grab < 0) return;
      const tap = moved < 6 && performance.now() - downAt < 300;
      grab = -1;
      target = null;
      ptr = ptrPrev = null;
      wrap.classList.remove('dragging');
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', endDrag);
      window.removeEventListener('pointercancel', endDrag);
      if (tap) {
        wake();
        extV = EXT_MAX * 38;
      }
    }

    hit.addEventListener('pointerdown', (e) => {
      e.preventDefault();
      try {
        hit.setPointerCapture(e.pointerId);
      } catch {}
      startDrag(e);
    });

    hit.addEventListener('keydown', (e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        wake();
        extV = EXT_MAX * 40;
      }
    });

    layout();
    rafId = requestAnimationFrame(loop);

    const onResize = () => {
      wake();
      layout();
    };
    window.addEventListener('resize', onResize);

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', onResize);
    };
  }, []);

  return (
    <div
      ref={wrapRef}
      className={`cord ${hide ? 'away' : ''}`}
      aria-hidden="true"
    >
      <canvas ref={canvasRef} />
      <button
        ref={hitRef}
        type="button"
        className="cord-hit"
        role="switch"
        aria-checked={theme === 'dark'}
        aria-label="Toggle dark mode (pull the cord)"
        tabIndex={hide ? -1 : 0}
      />
    </div>
  );
}
