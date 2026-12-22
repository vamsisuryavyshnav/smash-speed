"use client";

import React from "react";
import Link from "next/link";
import { ArrowUp, ChevronRight } from "lucide-react";

export const Footer: React.FC = () => {
  const scrollToTop = () => {
    const lenis = (window as any).lenis;
    if (lenis) {
      lenis.scrollTo(0, { duration: 0.6 });
    } else {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    }
  };

  return (
    <footer className="relative z-20 liquid-glass-card bg-white/70 border-t border-white/90 pt-16 pb-12 text-slate-600 font-sans shadow-[0_-4px_24px_-4px_rgba(15,23,42,0.04)]">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        <div className="grid grid-cols-1 md:grid-cols-12 gap-10 pb-12 border-b border-white/90">
          {/* Brand Info */}
          <div className="md:col-span-5 flex flex-col items-start gap-3">
            <div className="flex items-center gap-2">
              <span className="font-editorial text-2xl font-bold tracking-tight text-slate-900">
                smashspeed<span className="text-brand-600 font-black">.</span>
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-500 max-w-sm leading-relaxed">
              Autonomous badminton smash-speed analysis web application powered by computer vision,
              sub-pixel trajectory tracking, and verifiable court calibration.
            </p>
          </div>

          {/* Site Navigation Links */}
          <div className="md:col-span-4 flex flex-col gap-2.5">
            <div className="text-xs font-mono uppercase tracking-wider text-brand-800 font-bold mb-1">
              Explore Application
            </div>
            <Link
              href="/"
              className="text-xs sm:text-sm text-slate-500 hover:text-brand-700 transition-colors flex items-center gap-1.5"
            >
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              Home / Live Velocity Analyzer
            </Link>
            <Link
              href="/history"
              className="text-xs sm:text-sm text-slate-500 hover:text-brand-700 transition-colors flex items-center gap-1.5"
            >
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              History of Badminton (Origins to Olympics)
            </Link>
            <Link
              href="/records"
              className="text-xs sm:text-sm text-slate-500 hover:text-brand-700 transition-colors flex items-center gap-1.5"
            >
              <ChevronRight className="w-3.5 h-3.5 text-slate-400" />
              Record Book (565 km/h World Records)
            </Link>
          </div>

          {/* Attribution & Back to Top */}
          <div className="md:col-span-3 flex flex-col items-start md:items-end justify-between">
            <div className="flex flex-col items-start md:items-end text-left md:text-right">
              <span className="font-editorial text-lg font-bold text-slate-900 mt-0.5">
                Created by <span className="text-brand-700 font-bold">Vyshnav</span>
              </span>
            </div>

            <button
              onClick={scrollToTop}
              className="mt-6 md:mt-0 inline-flex items-center gap-2 px-4 py-2 rounded-full border border-white/90 bg-white/80 backdrop-blur-sm hover:bg-white text-slate-900 text-xs font-mono transition-all shadow-subtle hover:-translate-y-0.5 group"
              title="Scroll to Top"
            >
              <span>Back to Top</span>
              <ArrowUp className="w-3.5 h-3.5 group-hover:-translate-y-0.5 transition-transform text-slate-900" />
            </button>
          </div>
        </div>
      </div>
    </footer>
  );
};
