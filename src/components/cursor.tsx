'use client';
import { useEffect, useRef, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'framer-motion';

/** Custom cursor: trailing dot + ring that expands over interactive elements. Disabled on touch / reduced-motion. */
export default function Cursor() {
  const [enabled, setEnabled] = useState(false);
  const [hover, setHover] = useState(false);
  const [pressed, setPressed] = useState(false);
  const [label, setLabel] = useState('');
  const x = useMotionValue(-100); const y = useMotionValue(-100);
  const rx = useSpring(x, { stiffness: 350, damping: 32, mass: 0.6 });
  const ry = useSpring(y, { stiffness: 350, damping: 32, mass: 0.6 });
  const rafRef = useRef(0);

  useEffect(() => {
    const fine = window.matchMedia('(hover: hover) and (pointer: fine)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduced) return;
    setEnabled(true);
    document.body.classList.add('cursor-on');
    const move = (e: MouseEvent) => {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = requestAnimationFrame(() => { x.set(e.clientX); y.set(e.clientY); });
      const t = e.target as HTMLElement;
      setHover(!!t.closest('a,button,input,textarea,select,[data-magnetic]'));
      setLabel(t.closest('[data-cursor]')?.getAttribute('data-cursor') || '');
    };
    const down = () => setPressed(true); const up = () => setPressed(false);
    window.addEventListener('mousemove', move, { passive: true });
    window.addEventListener('mousedown', down); window.addEventListener('mouseup', up);
    return () => {
      document.body.classList.remove('cursor-on');
      window.removeEventListener('mousemove', move);
      window.removeEventListener('mousedown', down); window.removeEventListener('mouseup', up);
    };
  }, [x, y]);

  if (!enabled) return null;
  return (
    <>
      <motion.div aria-hidden className="fixed top-0 left-0 z-[100] pointer-events-none h-1.5 w-1.5 rounded-full bg-accent" style={{ x, y, translateX: '-50%', translateY: '-50%' }} />
      <motion.div aria-hidden
        className="fixed top-0 left-0 z-[100] pointer-events-none rounded-full border border-accent/70 flex items-center justify-center"
        style={{ x: rx, y: ry, translateX: '-50%', translateY: '-50%' }}
        animate={{ width: label ? 84 : hover ? 56 : 34, height: label ? 84 : hover ? 56 : 34, scale: pressed ? 0.8 : 1, opacity: 0.95, backgroundColor: label ? 'rgb(var(--accent) / 0.85)' : hover ? 'rgb(var(--accent) / 0.12)' : 'rgb(var(--accent) / 0)' }}
        transition={{ type: 'spring', stiffness: 400, damping: 28 }}>
        {label && <span className="font-mono text-[9px] font-bold tracking-[0.2em] text-white">{label}</span>}
      </motion.div>
    </>
  );
}
