"use client";

import React from "react";
import { HeroScrollExperience } from "@/components/HeroScrollExperience";
import { Technology } from "@/components/Technology";
import { HowItWorks } from "@/components/HowItWorks";
import { Analyzer } from "@/components/Analyzer";

export default function Home() {
  const scrollToAnalyzer = () => {
    const lenis = (window as any).lenis;
    const el = document.getElementById("analyzer");
    if (lenis && el) {
      lenis.scrollTo(el, { offset: -85, duration: 0.6 });
    } else if (el) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
  };

  const scrollToTechnology = () => {
    const lenis = (window as any).lenis;
    const el = document.getElementById("technology");
    if (lenis && el) {
      lenis.scrollTo(el, { offset: -85, duration: 0.6 });
    } else if (el) {
      const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
    }
  };

  return (
    <main className="relative z-10 min-h-screen bg-transparent">
      {/* Unified Hero & 3D Smash Experience */}
      <HeroScrollExperience
        onAnalyzeClick={scrollToAnalyzer}
        onExploreClick={scrollToTechnology}
      />

      {/* Core Technology & Physics Section */}
      <Technology />

      {/* 5-Step Process Pipeline */}
      <HowItWorks />

      {/* Functional Video Analyzer Section */}
      <Analyzer />
    </main>
  );
}
