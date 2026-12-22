"use client";

import React, { useState, useEffect } from "react";
import {
  Sparkles,
  Zap,
  Award,
  ArrowRight,
  Send,
  Loader2,
  Dumbbell,
  Crown,
  CheckCircle,
  HelpCircle,
} from "lucide-react";
import { AnalysisResponse } from "@/types/analysis";

interface AICoachPanelProps {
  analysis: AnalysisResponse;
}

export const AICoachPanel: React.FC<AICoachPanelProps> = ({ analysis }) => {
  const [coachData, setCoachData] = useState<any>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [userQuery, setUserQuery] = useState<string>("");
  const [chatAnswer, setChatAnswer] = useState<string | null>(null);
  const [askingQuestion, setAskingQuestion] = useState<boolean>(false);

  const apiUrl = (process.env.NEXT_PUBLIC_API_URL || "").replace(/\/+$/, "");

  const fetchAICoachInsights = async (queryText?: string) => {
    if (queryText) setAskingQuestion(true);
    else setLoading(true);

    try {
      const res = await fetch(`${apiUrl}/api/ai-coach`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          peak_speed_kmh: analysis.speed_analysis.peak_speed_kmh,
          avg_speed_kmh: analysis.speed_analysis.average_speed_kmh,
          peak_speed_px_s: analysis.speed_analysis.peak_speed_px_s,
          acceleration_px_s2: analysis.hit_estimation.acceleration_px_s2,
          hit_timestamp: analysis.hit_estimation.hit_timestamp,
          user_query: queryText || "",
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setCoachData(data);
        if (data.query_answer) {
          setChatAnswer(data.query_answer);
        }
      }
    } catch (e) {
      console.error("AI Coach query failed:", e);
    } finally {
      setLoading(false);
      setAskingQuestion(false);
    }
  };

  useEffect(() => {
    fetchAICoachInsights();
  }, [analysis]);

  const handleAsk = (e: React.FormEvent) => {
    e.preventDefault();
    if (!userQuery.trim() || askingQuestion) return;
    fetchAICoachInsights(userQuery);
  };

  if (loading) {
    return (
      <div className="p-12 text-center flex flex-col items-center justify-center space-y-3">
        <Loader2 className="w-8 h-8 text-brand-600 animate-spin" />
        <span className="text-sm font-editorial font-bold text-slate-900">
          SmashAI is evaluating your kinetic chain & velocity profile...
        </span>
      </div>
    );
  }

  return (
    <div className="space-y-8 animate-in fade-in duration-300">
      {/* Top AI Score & Pro Match Card in Liquid Glass */}
      <div className="grid grid-cols-1 md:grid-cols-12 gap-6 items-stretch">
        {/* Score Tile in Liquid Glass */}
        <div className="md:col-span-5 liquid-glass-card rounded-3xl p-8 flex flex-col justify-between shadow-elevation">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="liquid-glass-green-badge inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono font-bold">
                <Sparkles className="w-3.5 h-3.5 text-brand-600" />
                SmashAI Biomechanics
              </span>
              <span className="text-xs font-mono text-slate-500">Telemetry Evaluation</span>
            </div>

            <div className="my-3">
              <div className="text-6xl sm:text-7xl font-editorial font-bold text-slate-900 tracking-tight flex items-baseline gap-2">
                {coachData?.coach_rating || 88}
                <span className="text-xl font-sans font-normal text-slate-400">/ 100</span>
              </div>
              <div className="text-sm font-semibold text-brand-700 mt-1 font-mono">
                {coachData?.tier || "Advanced Competitive Tier"}
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-200/80 text-xs font-mono text-slate-600">
            {coachData?.biomechanics_summary}
          </div>
        </div>

        {/* Pro Player Comparison Card in Liquid Glass */}
        <div className="md:col-span-7 liquid-glass-card rounded-3xl p-8 flex flex-col justify-between shadow-elevation">
          <div>
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs font-mono uppercase tracking-wider text-brand-800 font-bold">
                Kinetic Profile Match
              </span>
              <Crown className="w-4 h-4 text-brand-600" />
            </div>

            <h3 className="text-2xl font-editorial font-bold text-slate-900 mb-2">
              Resembles: {coachData?.player_match}
            </h3>

            <p className="text-slate-600 text-sm leading-relaxed mb-6 font-sans">
              Your racket-contact impulse profile demonstrates high initial kinetic transfer.
              Maintaining full arm extension at contact will maximize steepness and overcome the high
              shuttlecock drag coefficient (Cd ≈ 0.68).
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4 pt-4 border-t border-slate-200/80 text-xs font-mono">
            <div className="p-3.5 rounded-2xl bg-brand-50/70 border border-brand-200/80">
              <span className="text-slate-500 block mb-0.5 text-[10px] uppercase font-semibold">
                Recommended String Tension
              </span>
              <strong className="text-brand-900 text-sm font-bold">
                {coachData?.equipment_recommendation?.recommended_tension || "28 – 30 lbs"}
              </strong>
            </div>
            <div className="p-3.5 rounded-2xl bg-brand-50/70 border border-brand-200/80">
              <span className="text-slate-500 block mb-0.5 text-[10px] uppercase font-semibold">
                Frame Specification
              </span>
              <strong className="text-brand-900 text-sm truncate block font-bold">
                {coachData?.equipment_recommendation?.frame_balance || "Head-Heavy 3U"}
              </strong>
            </div>
          </div>
        </div>
      </div>

      {/* 3 Actionable AI Drills in Liquid Glass */}
      <div className="liquid-glass-card rounded-3xl p-8 shadow-card">
        <div className="mb-6 flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold">
              Personalized Training Protocol
            </span>
            <h4 className="text-xl font-editorial font-bold text-slate-900 mt-0.5">
              3 AI-Recommended Drills to Boost Your Smash Speed
            </h4>
          </div>
          <Dumbbell className="w-5 h-5 text-brand-600" />
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
          {coachData?.drills?.map((drill: any, idx: number) => (
            <div
              key={idx}
              className="p-5 rounded-2xl bg-white/90 border border-slate-200/80 hover:border-brand-500 transition-all shadow-subtle flex flex-col justify-between group"
            >
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-mono font-bold text-brand-800 bg-brand-50/90 px-2.5 py-0.5 rounded-full border border-brand-200/80 shadow-xs">
                    DRILL 0{idx + 1}
                  </span>
                  <span className="text-[11px] font-mono text-slate-500">{drill.focus}</span>
                </div>
                <h5 className="font-editorial text-base font-bold text-slate-900 mb-2">
                  {drill.name}
                </h5>
                <p className="text-xs text-slate-600 leading-relaxed font-sans">
                  {drill.description}
                </p>
              </div>

              <div className="mt-4 pt-3 border-t border-slate-200/80 flex items-center gap-1.5 text-[11px] font-mono text-brand-700 font-semibold">
                <CheckCircle className="w-3.5 h-3.5 text-brand-600" />
                Target: +15 to +25 km/h
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Interactive "Ask SmashAI" Chat Console in Liquid Glass */}
      <div className="liquid-glass-card rounded-3xl p-8 space-y-5 shadow-card">
        <div className="flex items-center justify-between">
          <div>
            <span className="text-xs font-mono uppercase tracking-wider text-slate-500 font-semibold">
              Interactive Sports Science Advisor
            </span>
            <h4 className="text-xl font-editorial font-bold text-slate-900 mt-0.5">
              Ask SmashAI About Your Smash Mechanics
            </h4>
          </div>
          <span className="liquid-glass-green-badge px-3 py-1 rounded-full text-[10px] font-mono font-bold">
            AI COACH ACTIVE
          </span>
        </div>

        {/* AI Answer Bubble */}
        {chatAnswer && (
          <div className="p-5 rounded-2xl bg-brand-50/80 border border-brand-200 text-slate-900 text-xs sm:text-sm leading-relaxed space-y-2 animate-in fade-in shadow-xs">
            <div className="flex items-center gap-2 font-mono text-xs font-bold text-brand-800">
              <Sparkles className="w-4 h-4 text-brand-600" />
              SmashAI Coach Recommendation:
            </div>
            <p className="font-sans text-slate-700">{chatAnswer}</p>
          </div>
        )}

        {/* Query Input Bar with Vivid Green Action Button */}
        <form onSubmit={handleAsk} className="flex gap-3">
          <input
            type="text"
            value={userQuery}
            onChange={(e) => setUserQuery(e.target.value)}
            placeholder="Ask anything, e.g. 'How can I add 20 km/h to my jump smash?' or 'What string tension should I use?'"
            className="flex-1 px-4 py-3 rounded-2xl border border-slate-300 bg-white/80 text-slate-900 text-xs sm:text-sm focus:outline-none focus:border-brand-500 focus:ring-1 focus:ring-brand-500"
          />
          <button
            type="submit"
            disabled={askingQuestion || !userQuery.trim()}
            className="liquid-glass-btn-orange inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-white text-xs font-semibold disabled:opacity-50 shrink-0 shadow-button-pop"
          >
            {askingQuestion ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <>
                <span>Ask AI</span>
                <Send className="w-3.5 h-3.5 text-white" />
              </>
            )}
          </button>
        </form>

        {/* Suggested Queries */}
        <div className="flex flex-wrap items-center gap-2 pt-1 text-[11px] font-mono text-slate-500">
          <span className="font-semibold text-slate-900">Quick prompts:</span>
          <button
            type="button"
            onClick={() => {
              setUserQuery("How do I increase my smash speed by 30 km/h?");
              fetchAICoachInsights("How do I increase my smash speed by 30 km/h?");
            }}
            className="px-3 py-1 rounded-xl bg-brand-50/80 hover:bg-brand-100/90 text-brand-800 border border-brand-200/80 transition-colors shadow-xs"
          >
            &ldquo;Increase speed by 30 km/h&rdquo;
          </button>
          <button
            type="button"
            onClick={() => {
              setUserQuery("What is the optimal string tension for maximum power?");
              fetchAICoachInsights("What is the optimal string tension for maximum power?");
            }}
            className="px-3 py-1 rounded-xl bg-brand-50/80 hover:bg-brand-100/90 text-brand-800 border border-brand-200/80 transition-colors shadow-xs"
          >
            &ldquo;Optimal string tension&rdquo;
          </button>
          <button
            type="button"
            onClick={() => {
              setUserQuery("Why does the shuttlecock slow down so quickly?");
              fetchAICoachInsights("Why does the shuttlecock slow down so quickly?");
            }}
            className="px-3 py-1 rounded-xl bg-brand-50/80 hover:bg-brand-100/90 text-brand-800 border border-brand-200/80 transition-colors shadow-xs"
          >
            &ldquo;Why shuttlecocks decelerate&rdquo;
          </button>
        </div>
      </div>
    </div>
  );
};
