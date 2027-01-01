import { useEffect, useState } from 'react';
import { useProgress } from '@react-three/drei';
import { useExperienceStore } from '../../store/experienceStore';

/**
 * Cinematic preloader tracking live 3D GLB asset progress via Drei `useProgress`
 * paired with a warm overhead studio light-bar flicker reveal.
 */
export function Preloader() {
  const { progress, active } = useProgress();
  const modelReady = useExperienceStore((s) => s.modelReady);
  const preloaderDone = useExperienceStore((s) => s.preloaderDone);
  const setPreloaderDone = useExperienceStore((s) => s.setPreloaderDone);

  const [displayPct, setDisplayPct] = useState(0);
  const [revealing, setRevealing] = useState(false);

  // Smooth monotonic progress counter so percentage never jumps backward
  useEffect(() => {
    const target = modelReady && !active ? 100 : Math.min(96, Math.round(progress));
    const timer = window.setInterval(() => {
      setDisplayPct((prev) => {
        if (prev >= target) return prev;
        const step = Math.max(1, Math.ceil((target - prev) * 0.22));
        return Math.min(target, prev + step);
      });
    }, 28);
    return () => window.clearInterval(timer);
  }, [progress, active, modelReady]);

  // Trigger warm overhead studio light-bar flare & curtain lift once 100% ready
  useEffect(() => {
    if (displayPct >= 100 && modelReady && !revealing) {
      const t1 = window.setTimeout(() => setRevealing(true), 240);
      const t2 = window.setTimeout(() => setPreloaderDone(true), 1080);
      return () => {
        window.clearTimeout(t1);
        window.clearTimeout(t2);
      };
    }
  }, [displayPct, modelReady, revealing, setPreloaderDone]);

  if (preloaderDone) return null;

  const formattedPct = String(displayPct).padStart(2, '0');

  return (
    <div
      className={`fixed inset-0 z-50 flex flex-col items-center justify-between bg-[#050505] px-6 py-10 transition-opacity duration-700 ease-out ${
        revealing ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
      aria-live="polite"
    >
      {/* Overhead Studio Tungsten Light-Bar */}
      <div className="w-full max-w-2xl flex flex-col items-center gap-3 pt-4">
        <div
          className={`h-[3px] w-full max-w-xl bg-gradient-to-r from-transparent via-[#F2EFE9] to-transparent transition-all duration-700 ${
            revealing
              ? 'scale-x-125 bg-gradient-to-r from-[#E59A38]/20 via-[#FFF2DC] to-[#E59A38]/20 shadow-[0_0_90px_24px_rgba(229,154,56,0.7)]'
              : 'animate-tungsten-flicker'
          }`}
        />
        <div className="flex items-center gap-3 font-mono text-[10px] tracking-[0.28em] uppercase text-[#8A8782]">
          <span className="inline-block w-1.5 h-1.5 rounded-full bg-[#E59A38] animate-pulse" />
          <span>ATELIER VANTA · STUDIO BAY 01</span>
        </div>
      </div>

      {/* Center Monolithic Progress Counter */}
      <div className="flex flex-col items-center">
        <div className="font-mono text-[clamp(4.2rem,12vw,9.5rem)] font-light leading-none tracking-[-0.06em] text-[#F2EFE9] tabular-nums">
          {formattedPct}
          <span className="text-[#E59A38] text-[0.38em] align-top ml-1.5">%</span>
        </div>

        <div className="mt-6 w-64 h-[1px] bg-[#F2EFE9]/10 overflow-hidden">
          <div
            className="h-full bg-gradient-to-r from-[#9A6324] via-[#E59A38] to-[#F2EFE9] transition-all duration-150"
            style={{ width: `${displayPct}%` }}
          />
        </div>

        <p className="mt-4 font-mono text-[10px] tracking-[0.24em] uppercase text-[#8A8782]">
          {displayPct < 55
            ? 'LOADING 3D VEHICLE GEOMETRY'
            : displayPct < 98
              ? 'CALIBRATING CLEARCOAT SHADERS & LIGHTFORMERS'
              : 'IGNITING OVERHEAD BAY LIGHTING'}
        </p>
      </div>

      {/* Footer Signature */}
      <div className="w-full max-w-6xl flex items-center justify-between font-mono text-[10px] tracking-[0.22em] uppercase text-[#8A8782]/75">
        <span>HANDWÄSCHE · POLITUR · FOLIERUNG · INNENRAUM</span>
        <span className="hidden sm:inline">REAL-TIME WEBGL STUDIO</span>
      </div>
    </div>
  );
}
