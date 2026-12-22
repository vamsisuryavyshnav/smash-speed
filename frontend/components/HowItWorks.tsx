"use client";

import React from "react";
import { UploadCloud, Scan, LineChart, Gauge, Award } from "lucide-react";

export const HowItWorks: React.FC = () => {
  const steps = [
    {
      num: "01",
      icon: <UploadCloud className="w-5 h-5 text-brand-700 stroke-[2.2]" />,
      title: "Upload Video",
      description: "Drop your badminton smash video in MP4, MOV, or M4V at 30 to 240+ FPS.",
    },
    {
      num: "02",
      icon: <Scan className="w-5 h-5 text-brand-700 stroke-[2.2]" />,
      title: "Detect Shuttlecock",
      description: "Computer vision isolates the shuttlecock on every frame against court lines.",
    },
    {
      num: "03",
      icon: <LineChart className="w-5 h-5 text-brand-700 stroke-[2.2]" />,
      title: "Track Movement",
      description: "Coordinates are linked into a smooth aerodynamic ballistic trajectory.",
    },
    {
      num: "04",
      icon: <Gauge className="w-5 h-5 text-brand-700 stroke-[2.2]" />,
      title: "Analyse Speed",
      description: "Pinpoints the string-hit impulse and converts pixel scale into verified speed.",
    },
    {
      num: "05",
      icon: <Award className="w-5 h-5 text-brand-700 stroke-[2.2]" />,
      title: "View Results",
      description: "Inspect interactive slow-motion replay, peak speed, and deceleration curves.",
    },
  ];

  return (
    <section id="how-it-works" className="relative z-20 pt-6 sm:pt-8 pb-12 sm:pb-16 bg-transparent scroll-mt-28">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Section Header */}
        <div className="flex flex-col items-center text-center max-w-2xl mx-auto mb-8 sm:mb-10">
          <h2 className="text-3xl sm:text-5xl font-editorial font-bold text-slate-900 tracking-tight">
            From video file to verified speed in seconds.
          </h2>
          <p className="text-sm sm:text-base text-slate-600 font-sans mt-3 max-w-lg leading-relaxed">
            Follow the automated computer vision pipeline from frame decoding to real-world velocity.
          </p>
        </div>

        {/* 5-Step Process Cards with Liquid Glass Styling & Emerald Tinted Icon Tiles */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-5">
          {steps.map((step, idx) => (
            <div
              key={idx}
              className="relative flex flex-col justify-between p-6 rounded-3xl liquid-glass-card hover:-translate-y-1 transition-all duration-300 group shadow-card hover:shadow-elevation"
            >
              <div>
                <div className="flex items-center justify-between mb-5">
                  <span className="font-mono text-xs font-bold text-brand-800 bg-brand-50/90 px-2.5 py-0.5 rounded-full border border-brand-200/80 shadow-xs">
                    0{idx + 1}
                  </span>
                  <div className="liquid-glass-icon-tile w-10 h-10 rounded-2xl flex items-center justify-center shadow-xs group-hover:scale-110 transition-transform">
                    {step.icon}
                  </div>
                </div>

                <h3 className="text-base font-editorial font-bold text-slate-900 mb-2">
                  {step.title}
                </h3>

                <p className="text-slate-600 text-xs leading-relaxed font-sans">
                  {step.description}
                </p>
              </div>

              <div className="mt-5 pt-3 border-t border-slate-200/80 flex items-center justify-between text-[10px] font-mono text-slate-500">
                <span>Phase {step.num}/05</span>
                <span className="text-brand-700 font-bold">Auto</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
};
