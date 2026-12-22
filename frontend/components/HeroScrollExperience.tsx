"use client";

import React, { useEffect, useRef, useState } from "react";
import Image from "next/image";
import dynamic from "next/dynamic";
import { motion, useMotionValueEvent, useReducedMotion, useScroll, useTransform } from "framer-motion";
import { ArrowDown, ChevronRight, Crosshair, Zap } from "lucide-react";

// Dynamically import ThreeShuttlecock with ssr: false to prevent WebGL/Canvas crashes during Next.js prerendering
const ThreeShuttlecock = dynamic(
  () => import("./ThreeShuttlecock").then((mod) => mod.ThreeShuttlecock),
  { ssr: false }
);

interface HeroScrollExperienceProps {
  onAnalyzeClick: () => void;
  onExploreClick: () => void;
}

// ─────────────────────────────────────────────────────────────────────────
// SCROLL-LINKED TIMELINE (one shared progress for trajectory, turn, blur)
// The path and the turn location are unchanged. The scroll track is 1500vh:
// at a 900px-high viewport the scroll range is 12,600px (was 7,200px).
// Stage allocation on that range:
//   hold     0.00 -> 0.03   378px
//   approach 0.03 -> 0.18   1,890px  (was 1,440px)
//   turn     0.18 -> 0.50   4,032px  (was 2,160px)
//   return   0.50 -> 1.00   6,300px  (was 2,880px)
// The return ends exactly where the sticky hero unpins, so the next section
// starts entering with the very next scroll after the shuttle leaves.
// ─────────────────────────────────────────────────────────────────────────
const HERO_TRACK_VH = 1500;
const FIRST_PASS_START = 0.03;
const TURN_START = 0.18;
const TURN_END = 0.5;
const RETURN_END = 1.0;
const TURN_X_VW = 4.3;
// Fallback exit point (vw). The real exit point is measured from the card so the
// shuttle ends just past the left screen edge, with no dead scroll after exit.
const FALLBACK_EXIT_X_VW = -100;
const SHUTTLE_HALF_PX = 84; // half of the 145px shuttle plus a small margin

// Zero speed and zero acceleration at both ends (C2 continuous)
const smootherstep = (t: number) => t * t * t * (t * (t * 6 - 15) + 10);

// Trapezoid speed curve for the return flight: soft ease out of the turn,
// steady cruise across the screen, soft ease off at the exit.
const easeReturn = (u: number, ease = 0.15) => {
  const t = Math.min(1, Math.max(0, u));
  const denom = 1 - ease;
  let area: number;
  if (t < ease) {
    area = (0.5 * t * t) / ease;
  } else if (t > 1 - ease) {
    const r = 1 - t;
    area = denom - (0.5 * r * r) / ease;
  } else {
    area = 0.5 * ease + (t - ease);
  }
  return area / denom;
};

export const HeroScrollExperience: React.FC<HeroScrollExperienceProps> = ({
  onAnalyzeClick,
  onExploreClick,
}) => {
  const containerRef = useRef<HTMLDivElement>(null);
  const stickyRef = useRef<HTMLDivElement>(null);
  const cardRef = useRef<HTMLDivElement>(null);
  const shuttleAnchorRef = useRef<HTMLDivElement>(null);
  const bgLayerRef = useRef<HTMLDivElement>(null);
  const heroContentRef = useRef<HTMLDivElement>(null);
  const exitXVwRef = useRef(FALLBACK_EXIT_X_VW);
  const shouldReduceMotion = useReducedMotion();

  // Position of the shuttle's start point in the viewport (measured from the card).
  // The shuttle itself renders in a fixed foreground layer so it stays sharp while
  // the rest of the page is blurred behind it.
  const [shuttleAnchor, setShuttleAnchor] = useState<{ x: number; y: number } | null>(null);

  // 1500vh scroll track: long, calm scroll distance makes every stage easy to follow
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // ─────────────────────────────────────────────────────────────────────────
  // SMOOTH, DELIBERATE HORIZONTAL SHUTTLECOCK TRAJECTORY (UNIFIED PACE)
  // Strictly level throughout (shuttleY remains "0vh")
  // HORIZONTAL SIDE TRAJECTORY WITH FRONT-TURNING TURNAROUND
  // - Hold (0.00 -> 0.03): Shuttlecock stays poised above the racket (0vw)
  // - First pass (0.03 -> 0.18): Eased drift along the side to 4.3vw (beyond player card)
  // - Edge turnaround (0.18 -> 0.50): Centered at 4.3vw; rotates from right to left through front side
  // - Return flight (0.50 -> 1.00): Eases out of the turn, cruises left, eases off at the measured exit point
  //   (just past the left edge), which is the same scroll position where the sticky hero unpins
  // ─────────────────────────────────────────────────────────────────────────
  const shuttleX = useTransform(scrollYProgress, (progress) => {
    const p = Math.min(1, Math.max(0, progress));
    const exitX = exitXVwRef.current;
    let x = 0;
    if (p <= FIRST_PASS_START) {
      x = 0;
    } else if (p < TURN_START) {
      const u = (p - FIRST_PASS_START) / (TURN_START - FIRST_PASS_START);
      x = TURN_X_VW * smootherstep(u);
    } else if (p <= TURN_END) {
      x = TURN_X_VW;
    } else if (p < RETURN_END) {
      const u = (p - TURN_END) / (RETURN_END - TURN_END);
      x = TURN_X_VW + (exitX - TURN_X_VW) * easeReturn(u);
    } else {
      x = exitX;
    }
    return `${x.toFixed(3)}vw`;
  });

  const shuttleY = useTransform(
    scrollYProgress,
    [0.0, 1.0],
    ["0vh", "0vh"]
  );

  // Turn Progress: 0.0 (facing straight right) -> 1.0 (facing straight left)
  // Begins strictly upon reaching the 4.3vw mark and completes at TURN_END
  const turnProgress = useTransform(
    scrollYProgress,
    [0.0, TURN_START, TURN_END, 1.0],
    [0.0, 0.0, 1.0, 1.0]
  );

  // Flight Progress: slow, dignified axial gyroscopic spin
  const flightProgress = useTransform(
    scrollYProgress,
    [0.0, 1.0],
    [0.0, 2.5]
  );

  // Shuttlecock Opacity: visible throughout flight, fades out right at the screen edge
  const shuttleOpacity = useTransform(
    scrollYProgress,
    [0.0, 0.01, 0.95, 0.99, 1.0],
    [1.0, 1.0, 1.0, 0.0, 0.0]
  );

  // ─────────────────────────────────────────────────────────────────────────
  // FOCUS EFFECT ON SECOND PASS (BLURS ALL PAGE CONTENT BEHIND SHUTTLE)
  // - 0px (100% crisp) during initial view, first pass, and turnaround (0.0 -> 0.54)
  // - Gradually blurs background, text, buttons, cards, player photo & navbar (0.54 -> 0.66)
  // - Holds while the shuttle returns, then smoothly returns to 0px as it exits (0.86 -> 1.00)
  // - Shuttlecock lives on a separate fixed foreground layer (z-50) so it stays 100% sharp
  // - The same scroll progress drives the blur, the shuttle and the section handoff
  // ─────────────────────────────────────────────────────────────────────────
  const focusBlurPx = useTransform(
    scrollYProgress,
    [0.0, 0.54, 0.66, 0.86, 1.0],
    [0, 0, 10, 10, 0]
  );

  // Apply blur directly to the two large layers (no global CSS variable invalidation).
  // The navbar listens for the same lightweight event and updates its own element.
  useMotionValueEvent(focusBlurPx, "change", (latest) => {
    if (typeof window === "undefined") return;
    const value = latest <= 0.02 ? "none" : `blur(${latest.toFixed(2)}px)`;
    if (bgLayerRef.current) bgLayerRef.current.style.filter = value;
    if (heroContentRef.current) heroContentRef.current.style.filter = value;
    window.dispatchEvent(new CustomEvent("smash:focus-blur", { detail: latest }));
  });

  useEffect(() => {
    return () => {
      if (bgLayerRef.current) bgLayerRef.current.style.filter = "none";
      if (heroContentRef.current) heroContentRef.current.style.filter = "none";
      if (typeof window !== "undefined") {
        window.dispatchEvent(new CustomEvent("smash:focus-blur", { detail: 0 }));
      }
    };
  }, []);

  // Hide the fixed shuttle layer once the hero track has ended so the WebGL
  // canvas stops rendering while the user reads the rest of the page.
  const [shuttleLayerVisible, setShuttleLayerVisible] = useState(true);
  useMotionValueEvent(scrollYProgress, "change", (latest) => {
    const visible = latest < 0.985;
    setShuttleLayerVisible((prev) => (prev === visible ? prev : visible));
  });

  // Measure the shuttle start point relative to the sticky hero shell. That offset
  // stays constant while the hero is pinned, even when the page loads mid-scroll,
  // so the fixed foreground shuttle always lines up with the card marker.
  useEffect(() => {
    if (shouldReduceMotion) return;

    const measure = () => {
      const marker = shuttleAnchorRef.current;
      if (!marker) return;
      const rect = marker.getBoundingClientRect();
      const shellRect = stickyRef.current?.getBoundingClientRect();
      setShuttleAnchor({
        x: rect.left - (shellRect?.left ?? 0),
        y: rect.top - (shellRect?.top ?? 0),
      });
      // Exit point: the shuttle center just past the left edge, so the return
      // ends exactly when the shuttle is out of view (no invisible travel).
      const viewportW = window.innerWidth || 1;
      exitXVwRef.current = (-(rect.left + SHUTTLE_HALF_PX) / viewportW) * 100;
    };

    measure();

    let resizeObserver: ResizeObserver | undefined;
    if (typeof ResizeObserver !== "undefined" && cardRef.current) {
      resizeObserver = new ResizeObserver(measure);
      resizeObserver.observe(cardRef.current);
    }
    window.addEventListener("resize", measure);
    if (typeof document !== "undefined" && document.fonts?.ready) {
      document.fonts.ready.then(measure).catch(() => {});
    }

    return () => {
      resizeObserver?.disconnect();
      window.removeEventListener("resize", measure);
    };
  }, [shouldReduceMotion]);

  // Hero content stays visible for the whole track. The return flight ends at
  // progress 1.0, which is exactly where the sticky hero unpins, so Technology
  // starts entering the viewport with the very next scroll. There is no held or
  // empty scroll interval after the shuttle leaves.

  // Reduced motion fallback
  if (shouldReduceMotion) {
    return (
      <section className="relative min-h-screen pt-20 sm:pt-24 pb-8 sm:pb-12 flex flex-col justify-between overflow-hidden bg-[#FAFAF7]">
        <div className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center flex-1">
          <div className="lg:col-span-7 flex flex-col items-start z-10">
            <h1 className="text-4xl sm:text-7xl font-editorial font-bold tracking-tight text-slate-900 leading-[1.08] mb-4 sm:mb-6">
              Every smash <br />has a <span className="italic font-normal text-brand-600">number.</span>
            </h1>
            <p className="text-sm sm:text-lg text-slate-600 mb-6 sm:mb-8 max-w-lg leading-relaxed">
              Computer vision engineered to detect, track, and measure badminton shuttlecock velocity with sub-pixel precision and honest court calibration.
            </p>
            <div className="flex flex-wrap items-center gap-4">
              <button
                onClick={onAnalyzeClick}
                className="liquid-glass-btn-orange text-white px-7 sm:px-8 py-3 sm:py-3.5 rounded-full font-bold text-sm shadow-button-pop"
              >
                Analyze Your Video
              </button>
              <button
                onClick={onExploreClick}
                className="liquid-glass-btn-secondary px-6 sm:px-7 py-3 sm:py-3.5 rounded-full font-semibold text-sm"
              >
                How It Works
              </button>
            </div>
          </div>
          <div className="lg:col-span-5 flex justify-center relative">
            <div className="relative w-full max-w-[280px] sm:max-w-[380px] aspect-[9/14] sm:aspect-[9/15.5] rounded-3xl overflow-hidden shadow-xl border border-white/90 bg-white p-2">
              <div className="liquid-glass-card bg-white/60 backdrop-blur-md relative w-full h-full rounded-2xl overflow-hidden">
                <Image src="/badminton-player-noshuttle.jpg" alt="Badminton Player in Jump Smash" fill priority className="object-cover" />
                <div
                  style={{
                    position: "absolute",
                    top: "19%",
                    left: "87%",
                    transform: "translate(-50%, -50%)",
                  }}
                  className="w-[130px] h-[130px] sm:w-[145px] sm:h-[145px] pointer-events-none drop-shadow-lg"
                >
                  <ThreeShuttlecock scale={0.52} turnProgress={0} flightProgress={0} />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <div
      ref={containerRef}
      className="relative w-full"
      style={{ height: `${HERO_TRACK_VH}vh`, minHeight: `${HERO_TRACK_VH}vh` }}
    >
      {/* ───────────────────────────────────────────────────────────────── */}
      {/* 1. SEPARATE FULL-PAGE BACKGROUND LAYER                            */}
      {/* - Fixed behind all content across entire visible page (-z-20)     */}
      {/* - Clean, warm off-white foundation; receives the same focus blur  */}
      {/*   as the hero content and navbar during the second pass           */}
      {/* ───────────────────────────────────────────────────────────────── */}
      <div
        ref={bgLayerRef}
        className="fixed inset-0 pointer-events-none -z-20 overflow-hidden select-none"
        aria-hidden="true"
      >
        <div className="absolute inset-0 bg-[#FAF9F6]">
          <div
            className="absolute inset-0"
            style={{
              background:
                "radial-gradient(ellipse 95% 85% at 50% 35%, rgba(255, 255, 255, 0.70) 0%, rgba(250, 249, 246, 0.70) 55%, rgba(245, 242, 235, 0.95) 100%)",
            }}
          />
        </div>
      </div>

      {/* Sticky Hero Viewport (Transparent shell; all page content blurs together) */}
      <div
        ref={stickyRef}
        className="sticky top-0 h-screen w-full overflow-hidden flex flex-col justify-between pt-20 sm:pt-24 pb-4 sm:pb-8 z-20"
      >

        {/* Blurred Hero Layer: heading, description, buttons, stats, player image,
            status panel and scroll prompt share the same scroll-linked blur */}
        <div
          ref={heroContentRef}
          className="flex flex-col justify-between flex-1 min-h-0"
        >
          {/* Hero Content Grid */}
          <div className="max-w-7xl mx-auto px-6 md:px-12 w-full grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-12 items-center flex-1 relative z-10">
            {/* Left Column: Headline & Action Buttons */}
            <div className="lg:col-span-7 flex flex-col items-start relative z-40 pt-1 lg:pt-0">
              <h1 className="text-4xl sm:text-6xl lg:text-7xl font-editorial font-bold tracking-tight text-slate-900 leading-[1.08] mb-3 sm:mb-5">
                Every smash <br />
                has a <span className="italic font-normal text-brand-600">number.</span>
              </h1>

              <p className="text-sm sm:text-base lg:text-lg text-slate-600 font-sans font-normal max-w-lg leading-relaxed mb-4 sm:mb-8">
                Computer vision engineered to detect, track, and measure
                badminton shuttlecock velocity with sub-pixel precision and honest court calibration.
              </p>

              <div className="flex flex-wrap items-center gap-3 sm:gap-4 mb-5 sm:mb-10">
                {/* Burnt Orange Action Button with Polished Specular Highlight */}
                <button
                  onClick={onAnalyzeClick}
                  className="liquid-glass-btn-orange inline-flex items-center gap-2 sm:gap-2.5 text-white px-6 sm:px-8 py-2.5 sm:py-3.5 rounded-full text-xs sm:text-sm font-bold tracking-wide shadow-button-pop"
                >
                  <Zap className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white fill-white" />
                  Analyze Your Video
                  <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-white" />
                </button>
                {/* Secondary Button in Liquid Glass */}
                <button
                  onClick={onExploreClick}
                  className="liquid-glass-btn-secondary inline-flex items-center gap-2 px-5 sm:px-7 py-2.5 sm:py-3.5 rounded-full text-xs sm:text-sm font-semibold"
                >
                  How It Works
                </button>
              </div>

              <div className="liquid-glass-subtle rounded-2xl p-4 sm:p-5 grid grid-cols-3 gap-4 sm:gap-6 mt-6 w-full max-w-lg">
                <div>
                  <div className="text-xl sm:text-3xl font-editorial font-bold text-slate-900">±3<span className="text-xs font-sans font-normal text-slate-500">ms</span></div>
                  <div className="text-[10px] sm:text-xs text-slate-500 font-medium mt-0.5">Hit window</div>
                </div>
                <div>
                  <div className="text-xl sm:text-3xl font-editorial font-bold text-slate-900">100<span className="text-xs font-sans font-normal text-slate-500">%</span></div>
                  <div className="text-[10px] sm:text-xs text-slate-500 font-medium mt-0.5">Calibrated ethics</div>
                </div>
                <div>
                  <div className="text-xl sm:text-3xl font-editorial font-bold text-slate-900">500<span className="text-xs font-sans font-normal text-slate-500">+ km/h</span></div>
                  <div className="text-[10px] sm:text-xs text-slate-500 font-medium mt-0.5">Tracking range</div>
                </div>
              </div>
            </div>

            {/* Right Column: Player Photo Card Container */}
            <div className="lg:col-span-5 relative flex items-center justify-center lg:justify-end">
              <div
                ref={cardRef}
                className="relative w-full max-w-[280px] sm:max-w-[340px] md:max-w-[380px] aspect-[9/13.5] sm:aspect-[9/15.5]"
              >
                {/* Visual Card Shell in Clean Liquid Glass */}
                <div className="absolute inset-0 rounded-3xl liquid-glass-card p-2">
                  <div className="relative w-full h-full rounded-2xl overflow-hidden">
                    <Image
                      src="/badminton-player-noshuttle.jpg"
                      alt="Badminton Player in Jump Smash"
                      fill
                      priority
                      className="object-cover object-center select-none pointer-events-none"
                    />

                    {/* Telemetry HUD Badge in Liquid Glass */}
                    <div className="absolute bottom-3 left-3 right-3 sm:bottom-4 sm:left-4 sm:right-4 liquid-glass-subtle rounded-2xl p-2.5 sm:p-3 flex items-center justify-between z-10">
                      <div className="flex items-center gap-2 sm:gap-2.5">
                        <div className="w-7 h-7 sm:w-8 sm:h-8 rounded-xl bg-brand-50 border border-brand-200 flex items-center justify-center text-brand-700 shadow-xs">
                          <Crosshair className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                        </div>
                        <div>
                          <div className="text-[9px] sm:text-[10px] font-mono uppercase tracking-wider text-slate-500 font-semibold">Live Tracking Engine</div>
                          <div className="text-[11px] sm:text-xs font-bold text-slate-900">Ready for Smash Launch</div>
                        </div>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full text-[9px] sm:text-[10px] font-mono font-bold bg-brand-50 text-brand-700 border border-brand-200 shadow-xs">
                        CALIBRATED
                      </span>
                    </div>
                  </div>
                </div>

                {/* Invisible marker where the shuttle rests above the racket string bed.
                    Its position is measured to place the sharp foreground shuttle. */}
                <div
                  ref={shuttleAnchorRef}
                  aria-hidden="true"
                  className="absolute top-[19%] left-[87%] w-0 h-0 pointer-events-none"
                />
              </div>
            </div>
          </div>

          {/* Scroll Prompt */}
          <div className="max-w-7xl mx-auto px-6 w-full flex justify-center mt-2 sm:mt-4 z-10">
            <button
              onClick={onExploreClick}
              className="group flex flex-col items-center gap-1 sm:gap-1.5 text-slate-500 hover:text-brand-700 transition-colors"
            >
              <span className="text-[9px] sm:text-[10px] uppercase tracking-widest font-mono font-semibold">
                Scroll down to launch smash
              </span>
              <ArrowDown className="w-3 h-3 sm:w-3.5 sm:h-3.5 animate-bounce motion-reduce:animate-none text-brand-600" />
            </button>
          </div>
        </div>
      </div>

      {/* ───────────────────────────────────────────────────────────────── */}
      {/* FOREGROUND SHUTTLE LAYER (outside the blurred content, z-50)      */}
      {/* - Fixed full-viewport layer so the shuttle stays 100% sharp       */}
      {/* - Positioned from the measured card anchor; scroll-linked X keeps */}
      {/*   the exact same flight path, turn and timing as before           */}
      {/* ───────────────────────────────────────────────────────────────── */}
      <div
        className={`fixed inset-0 z-50 pointer-events-none overflow-hidden select-none ${
          shuttleLayerVisible ? "" : "hidden"
        }`}
        aria-hidden="true"
      >
        {shuttleAnchor && (
          <div
            className="absolute left-0 top-0"
            style={{
              transform: `translate3d(${shuttleAnchor.x}px, ${shuttleAnchor.y}px, 0)`,
              willChange: "transform",
            }}
          >
            <div className="-translate-x-1/2 -translate-y-1/2">
              <motion.div
                style={{
                  x: shuttleX,
                  y: shuttleY,
                  opacity: shuttleOpacity,
                  willChange: "transform, opacity",
                }}
                className="relative flex items-center justify-center pointer-events-none"
              >
                {/* REAL 3D WEBGL SHUTTLECOCK WITH DIRECT ZERO-RENDER UPDATES */}
                <div className="relative w-[130px] h-[130px] sm:w-[145px] sm:h-[145px] flex items-center justify-center shrink-0 drop-shadow-lg">
                  <ThreeShuttlecock
                    scale={0.52}
                    turnProgress={turnProgress}
                    flightProgress={flightProgress}
                  />
                </div>
              </motion.div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
