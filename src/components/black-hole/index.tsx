"use client";

import { useEffect, useRef, useState } from "react";
import { createRenderer } from "./renderer";

/** Standalone host for the optimized black-hole renderer with a graceful fallback when WebGPU is unavailable. */
export function Example() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isReady, setIsReady] = useState(false);
  const [useFallback, setUseFallback] = useState(false);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    if (!canvas) return;

    if (typeof navigator === "undefined" || !("gpu" in navigator)) {
      setUseFallback(true);
      return;
    }

    const renderer = createRenderer({ canvas });
    renderer.ready
      .then(() => {
        if (!cancelled) setIsReady(true);
      })
      .catch(() => {
        if (!cancelled) setUseFallback(true);
      });

    return () => {
      cancelled = true;
      renderer.dispose();
    };
  }, []);

  return (
    <div className="relative h-full w-full overflow-hidden bg-[#050505]">
      {useFallback ? (
        <div
          className="absolute inset-0 flex items-center justify-center overflow-hidden"
          aria-hidden="true"
        >
          {/* Subtle CSS accretion ring fallback for browsers without WebGPU */}
          <div className="relative w-[135vw] max-w-[680px] aspect-square -translate-y-[8%] -rotate-12">
            <div className="absolute inset-[14%] rounded-full bg-[radial-gradient(circle,transparent_44%,rgba(255,244,230,0.32)_50%,rgba(255,214,170,0.16)_58%,transparent_72%)] blur-xl" />
            <div className="absolute inset-[22%] rounded-full border border-white/25 shadow-[0_0_60px_rgba(255,240,220,0.22),inset_0_0_40px_rgba(0,0,0,0.95)] bg-black" />
            <div className="absolute left-1/2 top-1/2 w-[115%] h-[18%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[radial-gradient(ellipse_at_center,rgba(255,245,232,0.55)_0%,rgba(255,210,165,0.2)_45%,transparent_75%)] blur-md" />
          </div>
        </div>
      ) : (
        <canvas
          ref={canvasRef}
          className={`block h-full w-full touch-none transition-opacity duration-500 ${
            isReady ? "opacity-100" : "opacity-0"
          }`}
        />
      )}
    </div>
  );
}

export default Example;
