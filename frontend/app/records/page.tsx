"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import {
  Trophy,
  Zap,
  Gauge,
  Calendar,
  ArrowRight,
  TrendingUp,
  BarChart2,
  Award,
} from "lucide-react";

export default function RecordsPage() {
  const [activeCategory, setActiveCategory] = useState<"official" | "in_match">("official");
  const shouldReduceMotion = useReducedMotion();

  const officialRecords = [
    {
      athlete: "Satwiksairaj Rankireddy",
      country: "India",
      speedKmh: 565,
      speedMph: 351.07,
      status: "Guinness World Record (Male)",
      date: "April 14, 2023",
      racket: "Yonex Nanoflare 1000 Z",
      stringTension: "31 lbs (BG80 Power)",
      details:
        "Executed at the Yonex Tokyo Factory gymnasium under laboratory-calibrated high-speed photogrammetry. Surpassed the decade-long record of 493 km/h set by Tan Boon Heong.",
    },
    {
      athlete: "Pearley Tan",
      country: "Malaysia",
      speedKmh: 438,
      speedMph: 272.16,
      status: "Guinness World Record (Female)",
      date: "April 14, 2023",
      racket: "Yonex Nanoflare 1000 Game",
      stringTension: "29 lbs (Aerobite)",
      details:
        "The fastest smash ever recorded by a female athlete in any racket sport. Shattered previous women's records by over 60 km/h in verified testing conditions.",
    },
    {
      athlete: "Tan Boon Heong",
      country: "Malaysia",
      speedKmh: 493,
      speedMph: 306.33,
      status: "Historical Milestone (2013)",
      date: "May 2013",
      racket: "Yonex Nanospeed 9900 / Z-Force II",
      stringTension: "32 lbs",
      details:
        "The legendary testing session in Japan that stood as the benchmark for a full decade, proving badminton could launch projectiles at nearly half the speed of sound.",
    },
  ];

  const inMatchRecords = [
    {
      athlete: "Mads Pieler Kolding",
      country: "Denmark",
      speedKmh: 426,
      tournament: "Premier Badminton League 2017",
      context: "Recorded live during competitive match play with full defensive pressure.",
    },
    {
      athlete: "Lee Chong Wei",
      country: "Malaysia",
      speedKmh: 417,
      tournament: "Japan Open 2017",
      context: "One of the most lethal jump smashes in modern singles history by the 3-time Olympic finalist.",
    },
    {
      athlete: "Viktor Axelsen",
      country: "Denmark",
      speedKmh: 419,
      tournament: "BWF World Tour Finals",
      context: "Steep trajectory generated from Axelsen's 1.94m reach, landing directly on the baseline.",
    },
    {
      athlete: "P.V. Sindhu",
      country: "India",
      speedKmh: 374,
      tournament: "Denmark Open Super Series",
      context: "Fastest recorded in-match jump smash in women's singles tournament history.",
    },
  ];

  const crossSportComparisons = [
    { sport: "Badminton Smash", athlete: "Satwiksairaj Rankireddy", speed: 565, unit: "km/h", highlight: true },
    { sport: "Golf Drive", athlete: "Ryan Winther", speed: 349, unit: "km/h", highlight: false },
    { sport: "Jai Alai Throw", athlete: "Jose Ramon Areitio", speed: 302, unit: "km/h", highlight: false },
    { sport: "Tennis Serve", athlete: "Sam Groth", speed: 263, unit: "km/h", highlight: false },
    { sport: "Squash Drive", athlete: "Cameron Pilley", speed: 284, unit: "km/h", highlight: false },
    { sport: "Football (Soccer) Free Kick", athlete: "Ronny Heberson", speed: 211, unit: "km/h", highlight: false },
    { sport: "Baseball Fastball", athlete: "Aroldis Chapman", speed: 170, unit: "km/h", highlight: false },
    { sport: "Table Tennis Smash", athlete: "Kanak Jha", speed: 116, unit: "km/h", highlight: false },
  ];

  return (
    <div className="pt-20 sm:pt-24 pb-16 sm:pb-20 bg-transparent min-h-screen border-t border-white/90">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Header */}
        <div className="max-w-3xl mb-8 sm:mb-10">
          <div className="liquid-glass-badge inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-brand-800 text-xs font-mono uppercase tracking-wider font-bold mb-4 shadow-xs">
            <Trophy className="w-3.5 h-3.5 text-brand-600" />
            Official Record Book
          </div>
          <h1 className="text-4xl sm:text-6xl font-editorial font-bold text-slate-900 tracking-tight leading-[1.1] mb-5">
            The fastest numbers <br />
            <span className="italic font-normal text-brand-600">in sports history.</span>
          </h1>
          <p className="text-base text-slate-600 font-sans leading-relaxed max-w-xl">
            Certified Guinness World Records, in-match BWF tournament milestones, and
            the scientific velocity data proving badminton is the undisputed fastest sport in the world.
          </p>
        </div>

        {/* Guinness Hero Highlight Banner in Liquid Glass */}
        <div className="mb-20 rounded-3xl overflow-hidden liquid-glass-card p-8 sm:p-14 shadow-elevation border border-white/95 relative">
          <div className="relative z-10 max-w-3xl space-y-5">
            <div className="liquid-glass-badge inline-flex items-center justify-center px-4 py-1.5 rounded-full text-brand-800 text-xs font-mono font-bold shadow-xs">
              Guinness World Record &bull; Certified Benchmark
            </div>

            <div className="space-y-1">
              <span className="text-xs font-mono uppercase tracking-widest text-slate-500 font-semibold">
                Current World Record
              </span>
              <div className="text-6xl sm:text-8xl font-editorial font-bold tracking-tight text-slate-900 flex items-baseline gap-3">
                565
                <span className="text-2xl sm:text-3xl font-sans font-normal text-brand-600">
                  km/h
                </span>
                <span className="text-lg sm:text-xl font-mono text-slate-500 font-normal">
                  (351.07 mph)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 pt-4 border-t border-slate-200/80 text-xs font-mono">
              <div>
                <span className="text-slate-500 block mb-1">Athlete</span>
                <span className="font-semibold text-slate-900 text-sm">Satwiksairaj Rankireddy</span>
              </div>
              <div>
                <span className="text-slate-500 block mb-1">Equipment</span>
                <span className="font-semibold text-slate-900 text-sm">Yonex Nanoflare 1000 Z</span>
              </div>
              <div>
                <span className="text-slate-500 block mb-1">Date & Location</span>
                <span className="font-semibold text-slate-900 text-sm">April 14, 2023 &bull; Japan</span>
              </div>
            </div>
          </div>
        </div>

        {/* Section 1: The Records Leaderboard with Liquid Glass Controls */}
        <div className="mb-24">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <h2 className="text-3xl sm:text-4xl font-editorial font-bold text-slate-900 tracking-tight mt-1">
                Verified Speed Records
              </h2>
            </div>

            {/* Apple Liquid Glass Segmented Toggle */}
            <div className="liquid-glass-analyzer-header rounded-full p-1.5 flex items-center gap-1 text-xs font-mono font-medium shadow-subtle">
              <button
                onClick={() => setActiveCategory("official")}
                className={`relative px-5 py-2 rounded-full transition-colors z-10 ${
                  activeCategory === "official"
                    ? "text-brand-800 font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {activeCategory === "official" && (
                  <motion.div
                    layoutId="records-tab-glass-pill"
                    className="absolute inset-0 rounded-full bg-white border border-white/95 shadow-[0_2px_8px_rgba(5,150,105,0.12),inset_0_1px_0_rgba(255,255,255,1)] -z-10"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 480, damping: 34, mass: 0.7 }
                    }
                  />
                )}
                Guinness Laboratory Records
              </button>
              <button
                onClick={() => setActiveCategory("in_match")}
                className={`relative px-5 py-2 rounded-full transition-colors z-10 ${
                  activeCategory === "in_match"
                    ? "text-brand-800 font-bold"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {activeCategory === "in_match" && (
                  <motion.div
                    layoutId="records-tab-glass-pill"
                    className="absolute inset-0 rounded-full bg-white border border-white/95 shadow-[0_2px_8px_rgba(5,150,105,0.12),inset_0_1px_0_rgba(255,255,255,1)] -z-10"
                    transition={
                      shouldReduceMotion
                        ? { duration: 0 }
                        : { type: "spring", stiffness: 480, damping: 34, mass: 0.7 }
                    }
                  />
                )}
                In-Match Tournament Smashes
              </button>
            </div>
          </div>

          {activeCategory === "official" ? (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {officialRecords.map((rec, idx) => (
                <div
                  key={idx}
                  className="liquid-glass-card rounded-2xl p-6 sm:p-8 hover:border-brand-500 transition-all flex flex-col justify-between shadow-card"
                >
                  <div>
                    <div className="flex items-center justify-between mb-4">
                      <span className="text-xs font-mono uppercase tracking-wider text-brand-800 font-bold bg-brand-50/90 px-2.5 py-0.5 rounded-full border border-brand-200/80 shadow-xs">
                        {rec.status}
                      </span>
                      <span className="text-xs font-mono text-slate-500">{rec.date}</span>
                    </div>

                    <h3 className="text-xl font-editorial font-bold text-slate-900 mb-0.5">
                      {rec.athlete}
                    </h3>
                    <div className="text-xs font-mono text-slate-500 mb-4">{rec.country}</div>

                    <div className="text-4xl font-editorial font-bold text-slate-900 mb-0.5">
                      {rec.speedKmh}{" "}
                      <span className="text-sm font-sans font-normal text-brand-600 font-bold">km/h</span>
                    </div>
                    <div className="text-xs font-mono text-slate-500 mb-5">
                      ~ {rec.speedMph} mph
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-sans mb-6">
                      {rec.details}
                    </p>
                  </div>

                  <div className="pt-4 border-t border-slate-200/80 space-y-1 text-[11px] font-mono text-slate-500">
                    <div>Racket: <strong className="text-slate-900">{rec.racket}</strong></div>
                    <div>Tension: <strong className="text-slate-900">{rec.stringTension}</strong></div>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              {inMatchRecords.map((mRec, mIdx) => (
                <div
                  key={mIdx}
                  className="liquid-glass-card rounded-2xl p-6 hover:border-brand-500 transition-all flex flex-col justify-between shadow-card"
                >
                  <div>
                    <span className="text-xs font-mono text-brand-700 font-bold mb-2 block">
                      {mRec.tournament}
                    </span>
                    <h3 className="text-lg font-editorial font-bold text-slate-900">
                      {mRec.athlete}
                    </h3>
                    <div className="text-xs font-mono text-slate-500 mb-4">{mRec.country}</div>

                    <div className="text-3xl font-editorial font-bold text-slate-900 mb-2">
                      {mRec.speedKmh}{" "}
                      <span className="text-xs font-sans font-normal text-brand-600 font-bold">km/h</span>
                    </div>

                    <p className="text-xs text-slate-600 leading-relaxed font-sans">{mRec.context}</p>
                  </div>

                  <div className="mt-4 pt-3 border-t border-slate-200/80 text-[11px] font-mono text-slate-500">
                    Hawk-Eye Optical Tracking
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Section 2: Cross-Sport Velocity Comparison Chart in Liquid Glass */}
        <div className="mb-24 liquid-glass-card rounded-3xl p-8 sm:p-12 shadow-card">
          <div className="max-w-2xl mb-8">
            <h2 className="text-3xl font-editorial font-bold text-slate-900 tracking-tight mt-1">
              Badminton vs The World of Sports
            </h2>
          </div>

          <div className="space-y-4 font-mono text-xs">
            {crossSportComparisons.map((item, idx) => {
              const maxVal = 565;
              const pct = (item.speed / maxVal) * 100;
              return (
                <div key={idx} className="space-y-1.5">
                  <div className="flex justify-between items-baseline">
                    <span className={`font-semibold ${item.highlight ? "text-brand-800 text-sm font-bold" : "text-slate-700"}`}>
                      {item.sport} &bull;{" "}
                      <span className="font-normal text-slate-500">{item.athlete}</span>
                    </span>
                    <span className={`font-bold ${item.highlight ? "text-brand-700 text-base font-black" : "text-slate-500"}`}>
                      {item.speed} {item.unit}
                    </span>
                  </div>

                  <div className="w-full h-3.5 bg-slate-200/60 rounded-full overflow-hidden border border-white/80 shadow-inner">
                    <div
                      className={`h-full rounded-full transition-all duration-700 ${
                        item.highlight
                          ? "bg-gradient-to-r from-brand-500 to-brand-700 shadow-sm"
                          : "bg-slate-300/40"
                      }`}
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Bottom CTA with Polished Burnt Orange Action Button */}
        <div className="text-center liquid-glass-card rounded-3xl p-10 flex flex-col items-center shadow-card border border-white/95">
          <h2 className="text-2xl sm:text-3xl font-editorial font-bold text-slate-900 mb-3">
            What is your smash number?
          </h2>
          <p className="text-slate-600 text-sm max-w-lg mb-6 font-sans">
            Compare your personal velocity to Satwiksairaj Rankireddy, Lee Chong Wei, and Viktor Axelsen.
          </p>
          <Link
            href="/#analyzer"
            className="liquid-glass-btn-orange inline-flex items-center gap-2 text-white px-8 py-3.5 rounded-full text-xs font-semibold tracking-wide shadow-button-pop"
          >
            <Zap className="w-4 h-4 text-white fill-white" />
            Measure My Smash Speed
            <ArrowRight className="w-3.5 h-3.5 text-white" />
          </Link>
        </div>
      </div>
    </div>
  );
}
