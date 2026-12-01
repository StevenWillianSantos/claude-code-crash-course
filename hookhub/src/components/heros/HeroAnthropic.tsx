'use client';

import { useEffect, useState } from 'react';
import hooksData from '@/data/hooks.json';

type LifecycleStep = {
  event: string;
  description: string;
  hookResult: string;
  tone: 'clay' | 'sky' | 'olive';
};

type Stat = {
  value: string;
  label: string;
};

const LIFECYCLE_STEPS: LifecycleStep[] = [
  {
    event: 'UserPromptSubmit',
    description: 'You ask Claude to refactor the auth module',
    hookResult: 'Injected project conventions',
    tone: 'sky',
  },
  {
    event: 'PreToolUse',
    description: 'Claude wants to run rm -rf ./build',
    hookResult: 'Blocked: outside allowed paths',
    tone: 'clay',
  },
  {
    event: 'PostToolUse',
    description: 'Claude edits src/auth/session.ts',
    hookResult: 'Formatted and lint passed',
    tone: 'olive',
  },
  {
    event: 'Notification',
    description: 'Claude is waiting for your input',
    hookResult: 'Pinged your desktop',
    tone: 'sky',
  },
  {
    event: 'Stop',
    description: 'Claude finishes the task',
    hookResult: 'Tests green, summary posted',
    tone: 'olive',
  },
];

const STEP_DURATION_MS = 2200;

const TONE_CLASSES: Record<LifecycleStep['tone'], string> = {
  clay: 'bg-[#d97757]/12 text-[#b4583a] dark:text-[#e8956e] ring-[#d97757]/30',
  sky: 'bg-[#6a9bcc]/12 text-[#3f6f9e] dark:text-[#8fb6dd] ring-[#6a9bcc]/30',
  olive: 'bg-[#788c5d]/14 text-[#566a3c] dark:text-[#a3b787] ring-[#788c5d]/30',
};

const formatCompact = (value: number): string => {
  if (value < 1000) return `${value}`;
  return `${Math.floor(value / 1000)}k+`;
};

const buildStats = (): Stat[] => {
  const hooks = hooksData.hooks;
  const totalStars = hooks.reduce((sum, hook) => sum + (hook.stars ?? 0), 0);
  const uniqueEvents = new Set(hooks.flatMap((hook) => hook.hookTypes));

  return [
    { value: `${hooks.length}`, label: 'Curated hook projects' },
    { value: formatCompact(totalStars), label: 'GitHub stars combined' },
    { value: `${uniqueEvents.size}`, label: 'Lifecycle events covered' },
  ];
};

const STATS = buildStats();

const usePrefersReducedMotion = (): boolean => {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setPrefersReducedMotion(mediaQuery.matches);
    handleChange();
    mediaQuery.addEventListener('change', handleChange);
    return () => mediaQuery.removeEventListener('change', handleChange);
  }, []);

  return prefersReducedMotion;
};

const ArrowIcon = () => (
  <svg className="h-4 w-4 transition-transform duration-300 group-hover:translate-x-1" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 12h14m-6-6 6 6-6 6" />
  </svg>
);

const HookGlyph = () => (
  <svg viewBox="0 0 24 24" className="h-4 w-4" fill="none" stroke="currentColor" strokeWidth={2} aria-hidden="true">
    <circle cx="15" cy="4" r="1.6" />
    <path strokeLinecap="round" strokeLinejoin="round" d="M15 5.6V14a5 5 0 0 1-10 0v-1.5m0 0L3 14.5m2-2 2 2" />
  </svg>
);

/** Hand-drawn style underline that sketches itself in beneath the emphasised word. */
const Scribble = () => (
  <svg
    className="pointer-events-none absolute -bottom-2 left-0 h-3 w-full text-[#d97757] lg:-bottom-3 lg:h-4"
    viewBox="0 0 300 16"
    preserveAspectRatio="none"
    fill="none"
    aria-hidden="true"
  >
    <path
      d="M3 11 C 60 4, 120 3, 180 7 S 270 13, 297 5"
      stroke="currentColor"
      strokeWidth={4}
      strokeLinecap="round"
      className="hero-scribble"
    />
  </svg>
);

/** Soft, organic ink shape in the background. */
const InkBlob = ({ className }: { className: string }) => (
  <svg className={`pointer-events-none absolute ${className}`} viewBox="0 0 600 600" aria-hidden="true">
    <path
      fill="currentColor"
      d="M421 76c58 38 112 104 117 177 5 74-39 155-101 208-62 52-142 76-215 62-73-15-139-68-160-139-21-70 4-158 52-219 49-61 120-95 185-104 44-6 76-21 122 15z"
    />
  </svg>
);

const LifecycleCard = () => {
  const prefersReducedMotion = usePrefersReducedMotion();
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) {
      setActiveIndex(LIFECYCLE_STEPS.length - 1);
      return;
    }
    const interval = setInterval(() => {
      setActiveIndex((current) => (current + 1) % LIFECYCLE_STEPS.length);
    }, STEP_DURATION_MS);
    return () => clearInterval(interval);
  }, [prefersReducedMotion]);

  const progressPercent = (activeIndex / (LIFECYCLE_STEPS.length - 1)) * 100;

  return (
    <div className="relative">
      {/* Offset paper layer for depth */}
      <div className="absolute inset-0 translate-x-3 translate-y-3 rounded-[28px] border border-[var(--border)] bg-[var(--surface)]" aria-hidden="true" />

      <div
        className="relative overflow-hidden rounded-[28px] border border-[var(--border)] bg-[var(--background)] shadow-[0_30px_80px_-40px_rgba(20,20,19,0.35)]"
        role="img"
        aria-label="Animated diagram of a Claude Code session, showing hooks running at each lifecycle event"
      >
        {/* Header */}
        <div className="flex items-center justify-between border-b border-[var(--border)] px-6 py-4">
          <div className="flex items-center gap-2.5">
            <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#d97757] text-white">
              <HookGlyph />
            </span>
            <span className="text-sm font-medium text-[var(--foreground)]">Session lifecycle</span>
          </div>
          <span className="flex items-center gap-2 rounded-full bg-[var(--surface)] px-3 py-1 font-mono text-[11px] uppercase tracking-wider text-[var(--slate-light)]">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-[#788c5d] opacity-60 motion-reduce:hidden" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-[#788c5d]" />
            </span>
            Live
          </span>
        </div>

        {/* Timeline */}
        <ol className="relative px-6 py-6">
          {/* Rail */}
          <span className="absolute bottom-10 left-[35px] top-10 w-px bg-[var(--border)]" aria-hidden="true" />
          <span
            className="absolute left-[35px] top-10 w-px bg-gradient-to-b from-[#d97757] to-[#e8956e] transition-[height] duration-700 ease-out"
            style={{ height: `calc((100% - 5rem) * ${progressPercent / 100})` }}
            aria-hidden="true"
          />

          {LIFECYCLE_STEPS.map((step, index) => {
            const isActive = index === activeIndex;
            const isComplete = index < activeIndex;
            const isReached = isActive || isComplete;

            return (
              <li key={step.event} className="relative flex gap-5 py-2.5">
                {/* Node */}
                <span className="relative mt-1 flex h-6 w-6 shrink-0 items-center justify-center">
                  {isActive && (
                    <span className="absolute inset-0 animate-ping rounded-full bg-[#d97757]/30 motion-reduce:hidden" aria-hidden="true" />
                  )}
                  <span
                    className={`relative h-3 w-3 rounded-full border-2 transition-all duration-500 ${
                      isReached ? 'border-[#d97757] bg-[#d97757] scale-110' : 'border-[var(--mid-gray)] bg-[var(--background)]'
                    }`}
                  />
                </span>

                {/* Body */}
                <div
                  className={`min-w-0 flex-1 rounded-2xl px-4 py-3 transition-all duration-500 ${
                    isActive ? 'bg-[var(--surface)] shadow-sm' : 'bg-transparent'
                  }`}
                >
                  <div className="flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1">
                    <code
                      className={`font-mono text-[13px] font-medium transition-colors duration-500 ${
                        isReached ? 'text-[var(--foreground)]' : 'text-[var(--slate-light)]'
                      }`}
                    >
                      {step.event}
                    </code>
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium ring-1 ring-inset transition-all duration-500 ${
                        TONE_CLASSES[step.tone]
                      } ${isReached ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'}`}
                    >
                      <HookGlyph />
                      {step.hookResult}
                    </span>
                  </div>
                  <p
                    className={`mt-1 overflow-hidden font-serif text-sm text-[var(--slate-light)] transition-all duration-500 ${
                      isActive ? 'max-h-10 opacity-100' : 'max-h-0 opacity-0'
                    }`}
                  >
                    {step.description}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>

        {/* Footer */}
        <div className="flex items-center justify-between border-t border-[var(--border)] bg-[var(--surface)]/60 px-6 py-3 font-mono text-[11px] text-[var(--slate-light)]">
          <span>~/.claude/settings.json</span>
          <span>
            {activeIndex + 1} / {LIFECYCLE_STEPS.length} hooks fired
          </span>
        </div>
      </div>
    </div>
  );
};

export default function HeroAnthropic() {
  return (
    <section className="relative isolate w-full overflow-hidden bg-[var(--background)]">
      {/* Background: ink blobs, paper grain and a fine rule grid */}
      <InkBlob className="-right-40 -top-40 h-[560px] w-[560px] text-[#d97757]/[0.07] animate-float" />
      <InkBlob className="-bottom-56 -left-48 h-[520px] w-[520px] rotate-90 text-[#6a9bcc]/[0.06] animate-float-delayed" />
      <div className="hero-grain pointer-events-none absolute inset-0 opacity-[0.35] mix-blend-multiply dark:opacity-[0.12] dark:mix-blend-screen" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0 opacity-60 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px)] bg-[size:calc(100%/12)_100%] [mask-image:linear-gradient(to_bottom,transparent,black_20%,black_70%,transparent)]"
        aria-hidden="true"
      />

      <div className="relative mx-auto max-w-6xl px-6 pb-24 pt-20 lg:px-8 lg:pb-32 lg:pt-28">
        {/* Eyebrow */}
        <div className="mb-10 flex items-center gap-3 opacity-0 animate-fade-in">
          <span className="h-px w-10 bg-[#d97757]" />
          <span className="text-xs font-medium uppercase tracking-[0.22em] text-[var(--slate-light)]">
            HookHub · The Claude Code hook directory
          </span>
        </div>

        <div className="grid items-center gap-16 lg:grid-cols-[1.1fr_1fr] lg:gap-20">
          {/* Copy */}
          <div>
            <h1 className="font-serif! text-5xl font-normal leading-[1.02] tracking-[-0.025em] text-[var(--foreground)] opacity-0 animate-slide-up sm:text-6xl lg:text-[5.25rem]">
              Teach Claude
              <br />
              your{' '}
              <span className="relative inline-block italic text-[#d97757]">
                rituals
                <Scribble />
              </span>
              .
            </h1>

            <p className="mt-8 max-w-xl font-serif text-lg leading-relaxed text-[var(--slate-dark)] opacity-0 animate-slide-up animation-delay-200 dark:text-[#c2c0b6] sm:text-xl">
              Hooks are small, deterministic scripts that run at every step of a Claude Code session. They guard,
              format, test and notify, so the agent works the way your team already does. Find the ones worth
              keeping here.
            </p>

            <div className="mt-10 flex flex-col gap-3 opacity-0 animate-slide-up animation-delay-400 sm:flex-row sm:items-center">
              <a
                href="#hooks"
                className="group inline-flex items-center justify-center gap-2 rounded-full bg-[var(--foreground)] px-7 py-3.5 text-sm font-medium text-[var(--background)] transition-all duration-300 hover:bg-[#d97757] hover:text-white focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d97757] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
              >
                Browse hooks
                <ArrowIcon />
              </a>
              <a
                href="https://docs.claude.com/en/docs/claude-code/hooks"
                target="_blank"
                rel="noopener noreferrer"
                className="group inline-flex items-center justify-center gap-2 rounded-full border border-[var(--foreground)]/15 px-7 py-3.5 text-sm font-medium text-[var(--foreground)] transition-all duration-300 hover:border-[var(--foreground)]/40 hover:bg-[var(--surface)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#d97757] focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--background)]"
              >
                How hooks work
                <span className="text-[var(--slate-light)] transition-colors group-hover:text-[#d97757]">↗</span>
              </a>
            </div>

            {/* Stats */}
            <dl className="mt-14 grid max-w-xl grid-cols-3 divide-x divide-[var(--border)] border-t border-[var(--border)] pt-8 opacity-0 animate-slide-up animation-delay-600">
              {STATS.map((stat) => (
                <div key={stat.label} className="px-4 first:pl-0">
                  <dt className="sr-only">{stat.label}</dt>
                  <dd className="font-serif text-3xl text-[var(--foreground)] sm:text-4xl">{stat.value}</dd>
                  <dd className="mt-1.5 text-xs leading-snug text-[var(--slate-light)] sm:text-sm">{stat.label}</dd>
                </div>
              ))}
            </dl>
          </div>

          {/* Visual */}
          <div className="opacity-0 animate-slide-up animation-delay-400">
            <LifecycleCard />
          </div>
        </div>
      </div>
    </section>
  );
}
