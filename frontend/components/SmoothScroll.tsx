"use client";

import React, { useEffect } from "react";
import Lenis from "lenis";

export const SmoothScroll: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  useEffect(() => {
    const reduceMotionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");

    let lenis: Lenis | null = null;
    let animationFrameId = 0;
    let hashTimer: ReturnType<typeof setTimeout> | undefined;

    // Global in-page anchor click handler (smooth scroll to target with proper offset)
    const handleAnchorClick = (e: MouseEvent) => {
      if (!lenis) return;
      const target = e.target as HTMLElement;
      const anchor = target.closest("a");
      if (!anchor) return;
      const href = anchor.getAttribute("href");
      if (href && (href.startsWith("#") || href.startsWith("/#"))) {
        const hash = href.includes("#") ? href.substring(href.indexOf("#")) : "";
        if (hash) {
          const el = document.querySelector(hash);
          if (el && window.location.pathname === "/") {
            e.preventDefault();
            lenis.scrollTo(el, { offset: -85, duration: 0.6 });
            window.history.pushState(null, "", href);
          }
        }
      }
    };

    const stop = () => {
      if (hashTimer) {
        clearTimeout(hashTimer);
        hashTimer = undefined;
      }
      document.removeEventListener("click", handleAnchorClick);
      cancelAnimationFrame(animationFrameId);
      if (lenis) {
        if ((window as any).lenis === lenis) {
          delete (window as any).lenis;
        }
        lenis.destroy();
        lenis = null;
      }
    };

    const start = () => {
      if (lenis) return;

      // Short lerp keeps wheel scrolling fluid but responsive; touch stays native.
      lenis = new Lenis({
        lerp: 0.12,
        orientation: "vertical",
        gestureOrientation: "vertical",
        smoothWheel: true,
        syncTouch: false,
        wheelMultiplier: 1.0,
        touchMultiplier: 1.0,
      });

      (window as any).lenis = lenis;

      const raf = (time: number) => {
        lenis?.raf(time);
        animationFrameId = requestAnimationFrame(raf);
      };
      animationFrameId = requestAnimationFrame(raf);

      // Handle initial URL hash on direct entry or page refresh
      if (window.location.hash) {
        const initialTarget = document.querySelector(window.location.hash);
        if (initialTarget) {
          hashTimer = setTimeout(() => {
            lenis?.scrollTo(initialTarget as HTMLElement, { offset: -85, duration: 0.6 });
          }, 150);
        }
      }

      document.addEventListener("click", handleAnchorClick);
    };

    if (!reduceMotionQuery.matches) {
      start();
    }

    // Respect changes to the reduced-motion preference while the site is open
    const handlePreferenceChange = (event: MediaQueryListEvent) => {
      if (event.matches) {
        stop();
      } else {
        start();
      }
    };
    reduceMotionQuery.addEventListener("change", handlePreferenceChange);

    return () => {
      reduceMotionQuery.removeEventListener("change", handlePreferenceChange);
      stop();
    };
  }, []);

  return <>{children}</>;
};
