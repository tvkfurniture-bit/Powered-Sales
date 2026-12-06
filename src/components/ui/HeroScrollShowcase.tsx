import React, { useEffect, useRef, useState } from 'react';
import {
  CalendarCheck,
  CheckCircle2,
  Compass,
  Pause,
  Play,
  Send,
  ShieldCheck,
  Sparkles,
  TrendingUp,
} from 'lucide-react';

interface HeroScrollShowcaseProps {
  mediaMode?: string; // 'SHOWCASE' | 'VIDEO' | 'IMAGE'
  mediaUrl?: string;
}

const WORKFLOW_STAGES = [
  {
    id: 0,
    badge: 'Stage 01',
    title: 'ICP & Market Research Brief',
    subtitle: 'Define products, pricing, geography & buyer personas',
    detail:
      'Your team submits product specifications and target market boundaries. Gemini synthesizes buyer personas, pain points, and qualification rules for your approval.',
    icon: Compass,
    accent: 'from-indigo-900 to-indigo-700',
    checks: ['Geographical & Industry Filters', 'AI Market Segmentation Brief', 'Drive Brochure Archive'],
  },
  {
    id: 1,
    badge: 'Stage 02',
    title: 'AI Buyer Discovery & Fit Scoring',
    subtitle: 'Identify decision-makers matching your exact criteria',
    detail:
      'Researched target accounts are deduplicated and scored (0–100) against your ICP. You review and approve every prospect before outreach begins.',
    icon: Sparkles,
    accent: 'from-teal-700 to-teal-600',
    checks: ['0–100 AI Fit Score & Rationale', 'Deduplicated Decision Makers', 'Client Approve / Reject Gate'],
  },
  {
    id: 2,
    badge: 'Stage 03',
    title: 'Dual-Approved Outreach Engine',
    subtitle: 'Multi-step email + LinkedIn, WhatsApp & call scripts',
    detail:
      'Personalized sequences require both Client and Admin approval before dispatch. Automated Gmail batching respects daily quotas and opt-out compliance.',
    icon: Send,
    accent: 'from-blue-800 to-indigo-800',
    checks: ['Mandatory Dual-Approval Gate', 'AI Reply Intent Triage', 'Quota-Safe Automated Follow-Ups'],
  },
  {
    id: 3,
    badge: 'Stage 04',
    title: 'Calendar Appointment Generation',
    subtitle: 'Qualified meetings synced straight to your calendar',
    detail:
      'Interested buyers are routed into Calendar-integrated scheduling with automated 24-hour reminders and pre-call prospect dossiers.',
    icon: CalendarCheck,
    accent: 'from-purple-800 to-indigo-800',
    checks: ['Google Calendar Invites', 'Automated Meeting Reminders', 'Outcome & Qualification Tracking'],
  },
  {
    id: 4,
    badge: 'Stage 05',
    title: 'Pipeline & Verified Revenue',
    subtitle: 'Track quotations, purchase orders & deterministic ROI',
    detail:
      'Log quotations and POs through the visual Kanban pipeline. Attributable revenue, commissions, and PDF performance reports are calculated deterministically.',
    icon: TrendingUp,
    accent: 'from-emerald-700 to-teal-700',
    checks: ['Visual Sales Pipeline Kanban', 'Quotation-to-PO Verification', 'Deterministic PDF Reports'],
  },
];

export const HeroScrollShowcase: React.FC<HeroScrollShowcaseProps> = ({
  mediaMode = 'SHOWCASE',
  mediaUrl = '',
}) => {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const [scrollProgress, setScrollProgress] = useState<number>(0);
  const [manualStage, setManualStage] = useState<number | null>(null);
  const [isVideoPlaying, setIsVideoPlaying] = useState<boolean>(true);
  const [mediaLoadError, setMediaLoadError] = useState<boolean>(false);

  const normalizedMode = String(mediaMode || 'SHOWCASE').toUpperCase();
  const hasCustomUrl = Boolean(mediaUrl && mediaUrl.trim());
  const effectiveMode =
    !mediaLoadError && hasCustomUrl && (normalizedMode === 'VIDEO' || normalizedMode === 'IMAGE')
      ? normalizedMode
      : 'SHOWCASE';

  useEffect(() => {
    setMediaLoadError(false);
  }, [mediaUrl, mediaMode]);

  useEffect(() => {
    let rafId = 0;

    const updateScroll = () => {
      const el = containerRef.current;
      if (!el) return;
      const rect = el.getBoundingClientRect();
      const viewportH = window.innerHeight || 800;
      // Progress from 0 (entering lower viewport) to 1 (scrolled past mid-viewport)
      const start = viewportH * 0.9;
      const end = viewportH * 0.15;
      const raw = (start - rect.top) / (start - end);
      const clamped = Math.max(0, Math.min(1, raw));
      setScrollProgress(clamped);
    };

    const onScroll = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(updateScroll);
    };

    updateScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) cancelAnimationFrame(rafId);
    };
  }, []);

  const derivedStage = Math.min(
    WORKFLOW_STAGES.length - 1,
    Math.floor(scrollProgress * WORKFLOW_STAGES.length)
  );
  const activeStageIndex = manualStage !== null ? manualStage : derivedStage;
  const activeStage = WORKFLOW_STAGES[activeStageIndex];

  // Smooth scroll-linked 3D perspective & scale transforms
  const tiltDeg = (1 - scrollProgress) * 7; // 7deg -> 0deg
  const scaleVal = 0.95 + scrollProgress * 0.05; // 0.95 -> 1.00
  const parallaxY = (0.5 - scrollProgress) * 16;

  const toggleVideo = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      void vid.play();
      setIsVideoPlaying(true);
    } else {
      vid.pause();
      setIsVideoPlaying(false);
    }
  };

  return (
    <div ref={containerRef} className="hero-perspective mx-auto mt-10 w-full max-w-6xl">
      <div
        style={{
          transform: `rotateX(${tiltDeg.toFixed(2)}deg) scale(${scaleVal.toFixed(4)})`,
          transition: 'transform 120ms ease-out',
        }}
        className="overflow-hidden rounded-2xl border border-slate-200/90 bg-slate-950 shadow-2xl shadow-indigo-950/15"
      >
        {/* Top Browser/Console Chrome Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800 bg-slate-900/95 px-4 py-3 text-xs text-slate-300">
          <div className="flex items-center gap-2">
            <span className="h-2.5 w-2.5 rounded-full bg-rose-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-amber-400/80" />
            <span className="h-2.5 w-2.5 rounded-full bg-emerald-400/80" />
            <span className="ml-2 font-medium text-slate-300">
              Sales as a Service — External Revenue Engine
            </span>
          </div>
          <div className="flex items-center gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-teal-500/15 px-2.5 py-0.5 text-[11px] font-medium text-teal-300">
              <ShieldCheck className="h-3.5 w-3.5" />
              Human-Approved Workflow
            </span>
          </div>
        </div>

        {/* Mode 1: Scrolled Video Showcase */}
        {effectiveMode === 'VIDEO' && (
          <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
            <video
              ref={videoRef}
              src={mediaUrl}
              autoPlay
              muted
              loop
              playsInline
              onError={() => setMediaLoadError(true)}
              style={{ transform: `translateY(${parallaxY * 0.4}px) scale(1.03)` }}
              className="h-full w-full object-cover transition-transform duration-150"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/75 via-transparent to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-end justify-between gap-3">
              <div className="rounded-xl bg-slate-950/75 px-4 py-2.5 text-left backdrop-blur-md">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                  Live Architecture Preview
                </p>
                <p className="text-sm font-medium text-white">
                  From ICP Intake to Verified B2B Revenue
                </p>
              </div>
              <button
                type="button"
                onClick={toggleVideo}
                className="inline-flex items-center gap-1.5 rounded-lg bg-white/90 px-3 py-1.5 text-xs font-semibold text-slate-900 shadow-sm hover:bg-white"
              >
                {isVideoPlaying ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {isVideoPlaying ? 'Pause' : 'Play'}
              </button>
            </div>
          </div>
        )}

        {/* Mode 2: Scrolled Parallax Image Showcase */}
        {effectiveMode === 'IMAGE' && (
          <div className="relative aspect-video w-full overflow-hidden bg-slate-900">
            <img
              src={mediaUrl}
              alt="Sales as a Service platform preview"
              onError={() => setMediaLoadError(true)}
              style={{ transform: `translateY(${parallaxY}px) scale(${1.04 + scrollProgress * 0.04})` }}
              className="h-full w-full object-cover transition-transform duration-150"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/20 to-transparent" />
            <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center justify-between gap-3">
              <div className="rounded-xl bg-slate-950/80 px-4 py-3 text-left backdrop-blur-md">
                <p className="text-xs font-semibold uppercase tracking-wider text-teal-300">
                  Integrated B2B Sales Infrastructure
                </p>
                <p className="text-sm font-medium text-white">
                  Buyer Discovery • Qualified Leads • Appointments • Revenue Attribution
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Mode 3 (Default): Scroll-Interactive 5-Stage Live Architectural Showcase */}
        {effectiveMode === 'SHOWCASE' && (
          <div className="bg-gradient-to-br from-slate-950 via-slate-900 to-indigo-950 p-5 sm:p-8">
            {/* Interactive Stage Pills */}
            <div className="mb-6 flex flex-wrap gap-2">
              {WORKFLOW_STAGES.map((stage, idx) => {
                const isActive = idx === activeStageIndex;
                return (
                  <button
                    key={stage.id}
                    type="button"
                    onClick={() => setManualStage(idx)}
                    className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition-all cursor-pointer ${
                      isActive
                        ? 'bg-teal-500 text-slate-950 shadow-sm'
                        : 'bg-slate-800/80 text-slate-300 hover:bg-slate-800 hover:text-white'
                    }`}
                  >
                    {stage.badge}: {stage.title.split(' ')[0]} {stage.title.split(' ')[1]}
                  </button>
                );
              })}
              {manualStage !== null && (
                <button
                  type="button"
                  onClick={() => setManualStage(null)}
                  className="ml-auto text-xs font-medium text-slate-400 underline hover:text-white"
                >
                  Sync with scroll
                </button>
              )}
            </div>

            {/* Main Interactive Split Panel */}
            <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
              {/* Left Narrative Card */}
              <div className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-900/90 p-6 text-left lg:col-span-7">
                <div>
                  <div className="flex items-center gap-3">
                    <div
                      className={`flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br ${activeStage.accent} text-white shadow-md`}
                    >
                      <activeStage.icon className="h-5 w-5" />
                    </div>
                    <div>
                      <span className="text-xs font-bold uppercase tracking-wider text-teal-400">
                        {activeStage.badge}
                      </span>
                      <h3 className="text-lg font-bold text-white sm:text-xl">
                        {activeStage.title}
                      </h3>
                    </div>
                  </div>
                  <p className="mt-2 text-sm font-medium text-indigo-200">
                    {activeStage.subtitle}
                  </p>
                  <p className="mt-4 text-sm leading-relaxed text-slate-300">
                    {activeStage.detail}
                  </p>
                </div>

                <div className="mt-6 grid grid-cols-1 gap-2.5 sm:grid-cols-3">
                  {activeStage.checks.map((item) => (
                    <div
                      key={item}
                      className="flex items-start gap-2 rounded-lg border border-slate-800 bg-slate-950/60 p-3 text-xs text-slate-200"
                    >
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-teal-400" />
                      <span>{item}</span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Right Scroll-Parallax Pipeline Blueprint */}
              <div
                style={{ transform: `translateY(${parallaxY * 0.35}px)` }}
                className="flex flex-col justify-between rounded-xl border border-slate-800 bg-slate-950/80 p-5 text-left transition-transform duration-150 lg:col-span-5"
              >
                <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-400">
                    End-to-End Execution Flow
                  </span>
                  <span className="text-xs font-medium text-teal-400 tabular-nums">
                    Step {activeStageIndex + 1} / {WORKFLOW_STAGES.length}
                  </span>
                </div>

                <div className="my-4 space-y-2.5">
                  {WORKFLOW_STAGES.map((st, idx) => {
                    const active = idx === activeStageIndex;
                    const done = idx < activeStageIndex;
                    return (
                      <div
                        key={st.id}
                        onClick={() => setManualStage(idx)}
                        className={`flex cursor-pointer items-center justify-between rounded-lg border px-3.5 py-2.5 transition-all ${
                          active
                            ? 'border-teal-500/70 bg-teal-500/10 text-white'
                            : done
                              ? 'border-slate-800 bg-slate-900/60 text-slate-300'
                              : 'border-slate-800/60 bg-slate-900/30 text-slate-500'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <st.icon
                            className={`h-4 w-4 ${
                              active ? 'text-teal-400' : done ? 'text-emerald-400' : 'text-slate-600'
                            }`}
                          />
                          <span className="text-xs font-semibold">{st.title}</span>
                        </div>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                            active
                              ? 'bg-teal-500/20 text-teal-300'
                              : done
                                ? 'bg-emerald-500/15 text-emerald-300'
                                : 'bg-slate-800 text-slate-500'
                          }`}
                        >
                          {active ? 'Active' : done ? 'Ready' : 'Next'}
                        </span>
                      </div>
                    );
                  })}
                </div>

                {/* Progress Indicator */}
                <div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-800">
                    <div
                      style={{
                        width: `${((activeStageIndex + 1) / WORKFLOW_STAGES.length) * 100}%`,
                      }}
                      className="h-full rounded-full bg-gradient-to-r from-indigo-500 to-teal-400 transition-all duration-300"
                    />
                  </div>
                  <p className="mt-2 text-[11px] text-slate-400">
                    Scroll page or click stages to inspect the platform workflow.
                  </p>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
