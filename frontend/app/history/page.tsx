"use client";

import React from "react";
import Image from "next/image";
import Link from "next/link";
import {
  Globe2,
  Calendar,
  Sparkles,
  ArrowRight,
  Shield,
  Layers,
  Flame,
  Award,
  Zap,
} from "lucide-react";

export default function HistoryPage() {
  const timelineEvents = [
    {
      year: "1873",
      era: "Origins at Badminton House",
      title: "The Lawn Fete that Christened the Sport",
      location: "Gloucestershire, England",
      description:
        "The 8th Duke of Beaufort introduced 'The Badminton Game' to his guests at his estate, Badminton House. Returning British army officers brought the game of 'Poona' from India, where a net and shuttlecock replaced earlier outdoor battledore games.",
    },
    {
      year: "1893",
      era: "First Standardized Rules",
      title: "Founding of the Badminton Association of England",
      location: "Dunbar, Portsmouth, England",
      description:
        "Fourteen English clubs gathered to unify erratic house rules into a single codified sport. The standard court dimensions (44 ft × 20 ft for doubles) established here remain virtually unchanged today.",
    },
    {
      year: "1899",
      era: "Championship Heritage",
      title: "Inaugural All England Championships",
      location: "London, England",
      description:
        "The world's oldest open badminton championship began as an invitation-only affair. For over a century, winning an All England title was considered the unofficial world championship before the BWF inaugurated official global crowns.",
    },
    {
      year: "1934",
      era: "Global Governance",
      title: "Formation of the International Badminton Federation (IBF)",
      location: "London, United Kingdom",
      description:
        "Nine founding nations (Canada, Denmark, England, France, Ireland, Netherlands, New Zealand, Scotland, Wales) united to establish international governance. Today, the Badminton World Federation (BWF) governs over 190 member nations.",
    },
    {
      year: "1992",
      era: "Olympic Era",
      title: "Badminton Debuts as a Full Olympic Medal Sport",
      location: "Barcelona Olympic Games, Spain",
      description:
        "Over 1.1 billion television viewers witnessed badminton's Olympic debut. Asian powerhouses Indonesia and South Korea swept the inaugural gold medals, ushering in the modern era of high-speed athletic dominance.",
    },
    {
      year: "2023",
      era: "The 500+ km/h Barrier",
      title: "Guinness World Record Smash: 565 km/h",
      location: "Saitama, Japan",
      description:
        "India's Satwiksairaj Rankireddy shattered the official world speed record for any racket sport, clocking an astonishing 565 km/h (351 mph) smash in controlled laboratory conditions using high-speed photogrammetry.",
    },
  ];

  const shuttleFacts = [
    {
      icon: <Layers className="w-5 h-5 text-brand-700 stroke-[2.2]" />,
      label: "16 Goose Feathers",
      detail: "Exactly 16 feathers from the left wing of a goose or duck are chosen for aerodynamic counter-clockwise gyroscopic spin.",
    },
    {
      icon: <Shield className="w-5 h-5 text-brand-700 stroke-[2.2]" />,
      label: "Solid Natural Cork",
      detail: "Portuguese natural cork wrapped in ultra-thin kid leather dome provides the elastic coefficient needed for explosive rebound.",
    },
    {
      icon: <Flame className="w-5 h-5 text-brand-700 stroke-[2.2]" />,
      label: "4.74 – 5.50 Grams",
      detail: "Ultra-lightweight projectile that absorbs instantaneous racket accelerations exceeding 40,000 m/s².",
    },
  ];

  return (
    <div className="pt-20 sm:pt-24 pb-16 sm:pb-20 bg-transparent min-h-screen border-t border-white/90">
      <div className="max-w-7xl mx-auto px-6 md:px-12">
        {/* Header with Liquid Glass Capsule & Typography */}
        <div className="max-w-3xl mb-8 sm:mb-10">
          <h1 className="text-4xl sm:text-6xl font-editorial font-bold text-slate-900 tracking-tight leading-[1.1] mb-5">
            The evolution of the <br />
            <span className="italic font-normal text-brand-600">fastest sport on Earth.</span>
          </h1>
          <p className="text-base text-slate-600 font-sans leading-relaxed max-w-xl">
            From 17th-century European garden estates and British Indian outposts to high-modulus
            carbon graphite and Olympic arenas, explore badminton&apos;s journey into a 500 km/h athletic marvel.
          </p>
        </div>

        {/* Feature Banner Card in Liquid Glass */}
        <div className="mb-20 rounded-3xl overflow-hidden liquid-glass-card grid grid-cols-1 lg:grid-cols-12 gap-8 items-center p-8 sm:p-12 shadow-card">
          <div className="lg:col-span-7 space-y-4">
            <h2 className="text-2xl sm:text-4xl font-editorial font-bold text-slate-900 leading-snug">
              Why is it called &ldquo;Badminton&rdquo;?
            </h2>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              When British officers returned from the garrison town of Pune in the 1870s,
              they brought the game of &ldquo;Poona&rdquo; with them. In 1873, the 8th Duke
              of Beaufort hosted a lawn fete at his Gloucestershire ancestral estate,{" "}
              <strong>Badminton House</strong>.
            </p>
            <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
              Guests were enchanted by the sport&apos;s dynamic rhythm and began referring to it as
              &ldquo;the Badminton game&rdquo;—giving the sport its permanent international name.
            </p>
            <div className="pt-2 flex items-center gap-6 text-xs font-mono text-slate-500">
              <div>&bull; Original: <strong className="text-slate-900">Poona</strong></div>
              <div>&bull; BWF Founded: <strong className="text-slate-900">1934</strong></div>
              <div>&bull; Olympic: <strong className="text-slate-900">1992</strong></div>
            </div>
          </div>

          <div className="lg:col-span-5 relative aspect-[4/3] rounded-2xl overflow-hidden bg-white/40 backdrop-blur-sm border border-white/90 shadow-elevation">
            <Image
              src="/badminton-player.jpg"
              alt="Badminton Heritage"
              fill
              className="object-cover object-top opacity-90 contrast-105"
            />
            <div className="absolute inset-0 bg-gradient-to-t from-slate-900/40 via-transparent to-transparent flex items-end p-6">
              <div className="text-white text-xs font-mono">
                Centuries of athletic elegance leading to modern precision.
              </div>
            </div>
          </div>
        </div>

        {/* Timeline Track with Liquid Glass Cards */}
        <div className="mb-24">
          <div className="flex flex-col items-start max-w-2xl mb-12">
            <h2 className="text-3xl sm:text-4xl font-editorial font-bold text-slate-900 tracking-tight">
              From Courtyard Pastime to Olympic Speed
            </h2>
          </div>

          <div className="relative border-l-2 border-brand-200 ml-4 sm:ml-8 pl-6 sm:pl-12 space-y-9">
            {timelineEvents.map((event, idx) => (
              <div key={idx} className="relative group">
                {/* Burnt Orange Dot with Liquid Glow */}
                <div className="absolute -left-[31px] sm:-left-[55px] top-1.5 w-4 h-4 rounded-full bg-brand-600 ring-4 ring-brand-100 group-hover:scale-125 transition-transform" />

                <div className="liquid-glass-card rounded-2xl p-6 hover:border-brand-500 transition-all shadow-card">
                  <div className="flex flex-wrap items-center justify-between gap-2 mb-2">
                    <span className="font-mono text-xs font-bold text-brand-800 bg-brand-50/90 px-2.5 py-0.5 rounded-full border border-brand-200/80 shadow-xs">
                      {event.era}
                    </span>
                    <span className="text-xs font-mono text-slate-500 flex items-center gap-1">
                      <Calendar className="w-3.5 h-3.5 text-slate-400" />
                      {event.location}
                    </span>
                  </div>

                  <h3 className="text-xl font-editorial font-bold text-slate-900 mb-1.5">
                    {event.title}
                  </h3>

                  <p className="text-slate-600 text-sm leading-relaxed font-sans">
                    {event.description}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Shuttlecock Anatomy with Liquid Glass Tiles */}
        <div className="liquid-glass-card rounded-3xl p-8 sm:p-12 mb-20 shadow-card">
          <div className="max-w-2xl mb-8">
            <h2 className="text-3xl font-editorial font-bold text-slate-900 mt-1">
              The Physics & Craftsmanship of the Shuttlecock
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {shuttleFacts.map((fact, fIdx) => (
              <div
                key={fIdx}
                className="liquid-glass-card p-6 rounded-2xl border border-brand-200/80 shadow-xs space-y-3"
              >
                <div className="liquid-glass-icon-tile w-12 h-12 rounded-2xl flex items-center justify-center shadow-xs">
                  {fact.icon}
                </div>
                <h4 className="font-editorial text-lg font-bold text-slate-900">
                  {fact.label}
                </h4>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  {fact.detail}
                </p>
              </div>
            ))}
          </div>
        </div>

        {/* Bottom CTA with Polished Burnt Orange Action Button */}
        <div className="text-center liquid-glass-card rounded-3xl p-10 sm:p-14 shadow-elevation flex flex-col items-center border border-white/95">
          <div className="liquid-glass-badge inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-mono mb-4 font-bold shadow-xs">
            <Zap className="w-3.5 h-3.5 text-brand-600" />
            Computer Vision Analysis
          </div>
          <h2 className="text-3xl sm:text-4xl font-editorial font-bold mb-4 tracking-tight text-slate-900">
            Ready to test your smash against badminton history?
          </h2>
          <p className="text-slate-600 text-sm max-w-lg mb-8 leading-relaxed font-sans">
            Record your smash, calibrate your court scale, and discover your verified launch velocity
            using our sub-pixel computer vision tracking engine.
          </p>
          <Link
            href="/#analyzer"
            className="liquid-glass-btn-orange inline-flex items-center gap-2.5 text-white px-8 py-3.5 rounded-full text-sm font-semibold tracking-wide shadow-button-pop"
          >
            Launch Smash Analyzer
            <ArrowRight className="w-4 h-4 text-white" />
          </Link>
        </div>
      </div>
    </div>
  );
}
