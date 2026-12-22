"use client";

import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Menu, X, Zap } from "lucide-react";

export const Navbar: React.FC = () => {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const pathname = usePathname();
  const shouldReduceMotion = useReducedMotion();

  // Active key state strictly controlled by user clicks, direct URL, or browser back/forward
  // (Scrolling does NOT move or change this selection; initialized safely for SSR/hydration)
  const [activeKey, setActiveKey] = useState<string>(pathname === "/" ? "/" : pathname);
  const headerRef = useRef<HTMLElement>(null);

  // The hero dispatches one lightweight event while its focus blur changes.
  // Update the header filter directly, without a React render.
  useEffect(() => {
    const handleFocusBlur = (event: Event) => {
      const px = Number((event as CustomEvent<number>).detail) || 0;
      if (!headerRef.current) return;
      headerRef.current.style.filter = px <= 0.02 ? "none" : `blur(${px.toFixed(2)}px)`;
    };
    window.addEventListener("smash:focus-blur", handleFocusBlur);
    return () => {
      window.removeEventListener("smash:focus-blur", handleFocusBlur);
      if (headerRef.current) headerRef.current.style.filter = "none";
    };
  }, []);

  const tabRefs = useRef<{ [key: string]: HTMLAnchorElement | null }>({});
  const [pillCoords, setPillCoords] = useState<{ x: number; width: number; ready: boolean }>({
    x: 0,
    width: 0,
    ready: false,
  });

  const navLinks = [
    { label: "Home", href: "/" },
    { label: "History of Badminton", href: "/history" },
    { label: "World Records", href: "/records" },
    { label: "Analyzer", href: "/#analyzer" },
  ];

  // Update pill position strictly on X axis based on the active tab DOM element
  const updatePillPosition = () => {
    const el = tabRefs.current[activeKey];
    if (el) {
      setPillCoords({
        x: el.offsetLeft,
        width: el.offsetWidth,
        ready: true,
      });
    }
  };

  useEffect(() => {
    updatePillPosition();
    const timer = setTimeout(updatePillPosition, 50);
    window.addEventListener("resize", updatePillPosition);
    return () => {
      clearTimeout(timer);
      window.removeEventListener("resize", updatePillPosition);
    };
  }, [activeKey]);

  // Keep activeKey in sync with URL changes: route links, hash links, and
  // browser back/forward (NOT scrolling).
  useEffect(() => {
    const syncActiveKey = () => {
      const path = window.location.pathname;
      if (path === "/") {
        setActiveKey(window.location.hash === "#analyzer" ? "/#analyzer" : "/");
      } else {
        setActiveKey(path);
      }
    };
    syncActiveKey();
    window.addEventListener("popstate", syncActiveKey);
    window.addEventListener("hashchange", syncActiveKey);
    return () => {
      window.removeEventListener("popstate", syncActiveKey);
      window.removeEventListener("hashchange", syncActiveKey);
    };
  }, [pathname]);

  // Lightweight scroll listener for navbar background style only (does NOT change selection).
  // Only triggers a React update when the 15px threshold is crossed.
  useEffect(() => {
    let lastScrolled = window.scrollY > 15;
    const handleScroll = () => {
      const isScrolled = window.scrollY > 15;
      if (isScrolled !== lastScrolled) {
        lastScrolled = isScrolled;
        setScrolled(isScrolled);
      }
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Immediate, snappy navigation click handler
  const handleNavClick = (e: React.MouseEvent<HTMLAnchorElement>, href: string) => {
    // Selection only changes when the user intentionally clicks or navigates
    setActiveKey(href);

    if (href === "/#analyzer") {
      if (pathname === "/") {
        e.preventDefault();
        const lenis = (window as any).lenis;
        const el = document.getElementById("analyzer");
        if (lenis && el) {
          lenis.scrollTo(el, { offset: -85, duration: 0.6 });
        } else if (el) {
          const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          el.scrollIntoView({ behavior: reduceMotion ? "auto" : "smooth" });
        }
        window.history.pushState(null, "", "/#analyzer");
      }
      return;
    }

    if (href === "/") {
      if (pathname === "/") {
        e.preventDefault();
        const lenis = (window as any).lenis;
        if (lenis) {
          lenis.scrollTo(0, { duration: 0.6 });
        } else {
          const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
          window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
        }
        window.history.pushState(null, "", "/");
      }
      return;
    }
  };

  return (
    <header
      ref={headerRef}
      style={{ willChange: "filter" }}
      className="fixed top-0 left-0 right-0 z-40 flex justify-center px-4 sm:px-6 pt-3 sm:pt-3.5 pointer-events-none"
    >
      {/* Horizontally Compact Frosted Liquid Glass Navigation Dock with Preserved Height */}
      <div
        className={`pointer-events-auto inline-flex items-center justify-between gap-4 sm:gap-6 px-4 sm:px-5 py-2 sm:py-2.5 transition-all duration-300 ${
          scrolled ? "liquid-glass-nav-dock-scrolled shadow-lg" : "liquid-glass-nav-dock"
        }`}
      >
        {/* Brand Logo */}
        <Link
          href="/"
          onClick={(e) => handleNavClick(e, "/")}
          className="group flex items-center gap-1.5 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 rounded-full shrink-0"
        >
          <span className="font-editorial text-lg sm:text-xl font-bold tracking-tight text-slate-900">
            smashspeed
          </span>
        </Link>

        {/* Clean Center Navigation with Sleek Horizontal Gliding Glass Pill */}
        <nav className="relative hidden md:flex items-center gap-0.5 p-1 rounded-full bg-slate-100/40 border border-white/80 shadow-[inset_0_1px_1px_rgba(255,255,255,0.9),0_2px_6px_rgba(15,23,42,0.02)] shrink-0">
          {/* Single Persistent Glass Pill: strictly constrained on X axis */}
          <motion.div
            className="absolute top-1 bottom-1 rounded-full bg-white border border-white/95 shadow-[0_2px_6px_rgba(194,65,12,0.10),inset_0_1px_0_rgba(255,255,255,1)] pointer-events-none"
            initial={false}
            animate={{
              x: pillCoords.x,
              width: pillCoords.width,
              opacity: pillCoords.ready ? 1 : 0,
            }}
            transition={
              shouldReduceMotion
                ? { duration: 0 }
                : { type: "spring", stiffness: 480, damping: 35, mass: 0.55 }
            }
          />

          {navLinks.map((link) => {
            const active = activeKey === link.href;
            return (
              <Link
                key={link.href}
                ref={(el) => {
                  tabRefs.current[link.href] = el;
                }}
                href={link.href}
                onClick={(e) => handleNavClick(e, link.href)}
                className={`relative px-3 sm:px-3.5 py-1.5 rounded-full text-xs sm:text-[13px] font-semibold transition-colors duration-150 z-10 focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500 select-none whitespace-nowrap ${
                  active ? "text-brand-700 font-bold" : "text-slate-600 hover:text-slate-900"
                }`}
              >
                <span>{link.label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Mobile Hamburger Button */}
        <button
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className="md:hidden p-1.5 rounded-full text-slate-800 hover:bg-slate-100/80 transition-colors focus:outline-none focus-visible:ring-2 focus-visible:ring-brand-500"
          aria-label="Toggle Menu"
        >
          {mobileMenuOpen ? <X className="w-4 h-4" /> : <Menu className="w-4 h-4" />}
        </button>
      </div>

      {/* Mobile Drawer Menu in Liquid Glass */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed top-16 inset-x-4 max-w-sm mx-auto bg-white/95 backdrop-blur-2xl border border-white/95 rounded-2xl p-4 shadow-elevation animate-in fade-in slide-in-from-top-2 duration-200 pointer-events-auto">
          <div className="flex flex-col gap-1.5 font-medium text-xs">
            {navLinks.map((link) => {
              const active = activeKey === link.href;
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={(e) => {
                    handleNavClick(e, link.href);
                    setMobileMenuOpen(false);
                  }}
                  className={`py-2 px-3.5 rounded-xl transition-colors flex items-center justify-between ${
                    active
                      ? "bg-brand-50 text-brand-700 font-bold border border-brand-200"
                      : "text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  <span>{link.label}</span>
                  {active && <span className="w-1.5 h-1.5 rounded-full bg-brand-600" />}
                </Link>
              );
            })}
          </div>
        </div>
      )}
    </header>
  );
};
