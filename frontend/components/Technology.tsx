"use client";

import React from "react";
import { Eye, Route, Zap, Gauge } from "lucide-react";

export const Technology: React.FC = () => {
  const techCards = [
    {
      icon: <Eye className="w-6 h-6 text-brand-700 stroke-[2.2]" />,
      title: "Shuttlecock Detection",
      subtitle: "Roboflow & CV Engine",
      description:
        "Isolates high-speed conical shuttlecocks across court backgrounds using deep learning paired with an autonomous 3-frame motion contrast fallback.",
    },
    {
      icon: <Route className="w-6 h-6 text-brand-700 stroke-[2.2]" />,
      title: "Object Tracking",
      subtitle: "Ballistic Trajectory",
      description:
        "Maintains continuous flight paths, bridging temporary motion blurs and occlusions while filtering out erratic false-positive jumps.",
    },
    {
      icon: <Zap className="w-6 h-6 text-brand-700 stroke-[2.2]" />,
      title: "Racket-Hit Estimation",
      subtitle: "Impulse & Angle Vectors",
      description:
        "Pinpoints string contact by identifying violent kinetic acceleration spikes (dv/dt > 1500 px/s²) and trajectory inflection right at swing apex.",
    },
    {
      icon: <Gauge className="w-6 h-6 text-brand-700 stroke-[2.2]" />,
      title: "Speed Calculation",
      subtitle: "Verified Physical Scale",
      description:
        "Computes peak launch speed in km/h using real-world court calibration standards. Zero guesswork and zero fabricated numbers.",
    },
  ];

  return (
    <section id="technology" className="relative z-30 pt-12 sm:pt-16 pb-6 sm:pb-8 bg-transparent scroll-mt-20">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col items-start max-w-2xl mb-8 sm:mb-10">
          <h2 className="text-4xl sm:text-5xl font-editorial font-bold text-slate-900 tracking-tight leading-[1.12]">
            Scientific precision. <br />
            <span className="text-brand-600 italic font-normal">Honest sports analytics.</span>
          </h2>
          <p className="text-base text-slate-600 font-sans mt-3.5 leading-relaxed">
            Smash Speed combines deep learning object detection with real-world ballistics
            so every kilometer per hour is backed by verifiable physics.
          </p>
        </div>

        {/* 4 Feature Grid Cards with Liquid Glass Styling & Emerald Tinted Icon Tiles */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-7">
          {techCards.map((card, idx) => (
            <div
              key={idx}
              className="group liquid-glass-card rounded-3xl p-8 hover:-translate-y-1 transition-all duration-300 shadow-card hover:shadow-elevation flex flex-col justify-between"
            >
              <div>
                {/* Light Green Tinted Glass Icon Tile */}
                <div className="liquid-glass-icon-tile w-14 h-14 rounded-2xl flex items-center justify-center mb-6 shadow-xs group-hover:scale-105 transition-transform">
                  {card.icon}
                </div>

                <div className="text-xs font-mono uppercase tracking-wider text-brand-700 font-bold mb-1.5">
                  {card.subtitle}
                </div>

                <h3 className="text-2xl font-editorial font-bold text-slate-900 mb-2.5">
                  {card.title}
                </h3>

                <p className="text-slate-600 text-sm leading-relaxed font-sans">
                  {card.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
