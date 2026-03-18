"use client";

import { useState, useEffect, useRef } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValue,
  useMotionValueEvent,
  type Variants,
  type MotionValue,
} from "motion/react";
import { Instagram, Facebook, Linkedin, Sun, Moon, X } from "lucide-react";

// ─── Design tokens ────────────────────────────────────────────────────────────
const CREAM      = "#F5F0E4";
const APPLE_BLUE = "#007AFF";
const DARK       = "#0A0A0A";

// ─── Fonts ───────────────────────────────────────────────────────────────────
const MONTSERRAT = "var(--font-montserrat)";
const CAUDEX     = "var(--font-caudex)";
const SERIF      = "var(--font-instrument-serif)";

// ─── CTA border radius ────────────────────────────────────────────────────────
const CTA_RADIUS = 20;

// ─── Theme ────────────────────────────────────────────────────────────────────
type Theme = "dark" | "light";

function heroBg(theme: Theme): React.CSSProperties {
  return theme === "light" ? { backgroundColor: "#ffffff" } : { backgroundColor: DARK };
}

// ─── Phase state machine ──────────────────────────────────────────────────────
// Ellie stays visible while cards enter, THEN exits, THEN turn phrase
type Phase =
  | "ellie"
  | "cards"
  | "ellie-exit"
  | "turn"
  | "turn-exit"
  | "headline"
  | "ctas"
  | "nav"
  | "tertiary"
  | "done";

const PHASE_ORDER: Phase[] = [
  "ellie", "cards", "ellie-exit", "turn", "turn-exit",
  "headline", "ctas", "nav", "tertiary", "done",
];

function phaseGte(current: Phase, target: Phase): boolean {
  return PHASE_ORDER.indexOf(current) >= PHASE_ORDER.indexOf(target);
}

// ─── Transient phrase animations (Ellie / Turn) ───────────────────────────────
const phraseContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.12, delayChildren: 0.05 } },
  exit:   { transition: { staggerChildren: 0.07 } },
};
const phraseWord: Variants = {
  hidden:  { opacity: 0, filter: "blur(14px)", y: 10 },
  visible: { opacity: 1, filter: "blur(0px)",  y: 0,  transition: { duration: 0.75, ease: [0.0, 0.0, 0.58, 1.0] } },
  exit:    { opacity: 0, filter: "blur(12px)", y: -8, transition: { duration: 0.40, ease: [0.42, 0, 1.0, 1.0] } },
};

// ─── Hero headline word animations (permanent) ────────────────────────────────
const wordContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.13, delayChildren: 0.1 } },
};
const wordReveal: Variants = {
  hidden:  { opacity: 0, filter: "blur(14px)", y: 10 },
  visible: { opacity: 1, filter: "blur(0px)",  y: 0,  transition: { duration: 0.75, ease: [0.0, 0.0, 0.58, 1.0] } },
};

// ─── Proof section headline: whileInView ─────────────────────────────────────
const proofWordContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.10 } },
};
const proofWordReveal: Variants = {
  hidden:  { opacity: 0, filter: "blur(12px)", y: 8 },
  visible: { opacity: 1, filter: "blur(0px)",  y: 0, transition: { duration: 0.6, ease: [0.0, 0.0, 0.58, 1.0] } },
};

// ─── Frame data ───────────────────────────────────────────────────────────────
type Frame = {
  id: number;
  left: string;
  top: string;
  displayW: number;
  displayH: number;
  rotX: number;
  rotY: number;
  driftY: number;
  driftX: number;
  duration: number;
  delay: number;
  z: number;
  mobileHidden: boolean;
  baseOpacity: number;
  fadeStart: number;
};

const FRAMES: Frame[] = [
  // ── TOP ROW ───────────────────────────────────────────────────────────────
  { id:  1, left:  "5%", top:  "8%", displayW: 192, displayH: 128, rotX:  11, rotY:  15, driftY: 14, driftX:  6, duration: 10, delay: 2.80, z: 10, mobileHidden: false, baseOpacity: 1.0, fadeStart:  10 },
  { id:  2, left: "25%", top:  "5%", displayW: 144, displayH:  96, rotX:  12, rotY:   8, driftY: 10, driftX: -5, duration: 13, delay: 3.10, z:  8, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  30 },
  { id:  3, left: "45%", top:  "6%", displayW: 208, displayH: 136, rotX:  11, rotY:  -1, driftY: 16, driftX:  4, duration: 11, delay: 3.40, z: 12, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  55 },
  { id:  4, left: "68%", top:  "7%", displayW: 160, displayH: 104, rotX:  11, rotY:  -9, driftY: 12, driftX:  5, duration: 14, delay: 3.00, z:  9, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  80 },
  { id:  5, left: "82%", top: "10%", displayW: 176, displayH: 112, rotX:  10, rotY: -15, driftY: 10, driftX: -4, duration: 12, delay: 3.70, z: 11, mobileHidden: false, baseOpacity: 1.0, fadeStart: 105 },
  // ── LEFT SIDE ─────────────────────────────────────────────────────────────
  { id:  6, left:  "2%", top: "35%", displayW: 224, displayH: 144, rotX:   2, rotY:  16, driftY: 13, driftX:  8, duration: 15, delay: 2.90, z: 13, mobileHidden: false, baseOpacity: 1.0, fadeStart:  20 },
  { id:  7, left:  "8%", top: "58%", displayW: 176, displayH: 112, rotX:  -4, rotY:  14, driftY: 15, driftX: -3, duration: 11, delay: 3.20, z:  8, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  45 },
  // ── RIGHT SIDE ────────────────────────────────────────────────────────────
  { id:  8, left: "74%", top: "32%", displayW: 208, displayH: 136, rotX:   3, rotY: -13, driftY: 13, driftX: -7, duration: 13, delay: 3.50, z: 10, mobileHidden: false, baseOpacity: 1.0, fadeStart:  65 },
  { id:  9, left: "82%", top: "55%", displayW: 192, displayH: 120, rotX:  -4, rotY: -16, driftY: 12, driftX:  5, duration: 16, delay: 4.00, z:  9, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  90 },
  // ── BOTTOM ROW ────────────────────────────────────────────────────────────
  { id: 10, left:  "8%", top: "72%", displayW: 192, displayH: 120, rotX:  -9, rotY:  14, driftY:  9, driftX:  6, duration: 10, delay: 3.30, z: 11, mobileHidden: false, baseOpacity: 1.0, fadeStart: 140 },
  { id: 11, left: "28%", top: "78%", displayW: 144, displayH:  96, rotX: -10, rotY:   7, driftY: 16, driftX: -6, duration: 12, delay: 4.20, z:  8, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  15 },
  { id: 12, left: "48%", top: "74%", displayW: 208, displayH: 128, rotX:  -9, rotY:  -2, driftY: 13, driftX:  4, duration: 14, delay: 2.85, z: 12, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  50 },
  { id: 13, left: "65%", top: "76%", displayW: 160, displayH: 104, rotX: -10, rotY:  -8, driftY: 14, driftX: -5, duration: 11, delay: 4.50, z:  9, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  75 },
  { id: 14, left: "80%", top: "70%", displayW: 176, displayH: 112, rotX:  -8, rotY: -14, driftY: 15, driftX: -6, duration: 11, delay: 3.80, z:  9, mobileHidden: false, baseOpacity: 1.0, fadeStart: 100 },
  // ── BACKGROUND DEPTH ──────────────────────────────────────────────────────
  { id: 15, left: "18%", top: "22%", displayW: 112, displayH:  72, rotX:   7, rotY:  11, driftY:  7, driftX:  3, duration: 18, delay: 3.60, z:  4, mobileHidden: true,  baseOpacity: 0.4, fadeStart:  10 },
  { id: 16, left: "62%", top: "20%", displayW:  96, displayH:  64, rotX:   8, rotY:  -6, driftY:  9, driftX: -3, duration: 20, delay: 3.15, z:  3, mobileHidden: true,  baseOpacity: 0.4, fadeStart:  25 },
  { id: 17, left: "15%", top: "68%", displayW: 112, displayH:  72, rotX:  -7, rotY:  12, driftY:  7, driftX: -4, duration: 22, delay: 4.10, z:  4, mobileHidden: true,  baseOpacity: 0.4, fadeStart:  20 },
  { id: 18, left: "72%", top: "72%", displayW:  96, displayH:  64, rotX:  -8, rotY: -10, driftY:  8, driftX:  4, duration: 19, delay: 3.90, z:  3, mobileHidden: true,  baseOpacity: 0.4, fadeStart:  15 },
];

const FRAME_URLS: Record<number, string> = {
   1: "https://picsum.photos/seed/man1/400/260",
   2: "https://picsum.photos/seed/man2/400/260",
   3: "https://picsum.photos/seed/man3/400/260",
   4: "https://picsum.photos/seed/man4/400/260",
   5: "https://picsum.photos/seed/man5/400/260",
   6: "https://picsum.photos/seed/man6/400/260",
   7: "https://picsum.photos/seed/man7/400/260",
   8: "https://picsum.photos/seed/man8/400/260",
   9: "https://picsum.photos/seed/man9/400/260",
  10: "https://picsum.photos/seed/man10/400/260",
  11: "https://picsum.photos/seed/man11/400/260",
  12: "https://picsum.photos/seed/man12/400/260",
  13: "https://picsum.photos/seed/man13/400/260",
  14: "https://picsum.photos/seed/man14/400/260",
  15: "https://picsum.photos/seed/man15/400/260",
  16: "https://picsum.photos/seed/man16/400/260",
  17: "https://picsum.photos/seed/man17/400/260",
  18: "https://picsum.photos/seed/man18/400/260",
};

// ─── Floating Frame ───────────────────────────────────────────────────────────
function FloatingFrame({
  frame,
  scrollY,
  cardsVisible,
}: {
  frame: Frame;
  scrollY: MotionValue<number>;
  cardsVisible: boolean;
}) {
  const fadeEnd     = frame.fadeStart + 100;
  const cardOpacity = useTransform(scrollY, [frame.fadeStart, fadeEnd], [frame.baseOpacity, 0]);
  const cardY       = useTransform(scrollY, [frame.fadeStart, fadeEnd], [0, -50]);
  // Entry delay relative to cardsVisible becoming true
  const entryDelay  = Math.max(0, frame.delay - 2.2);

  return (
    <div
      className={`absolute${frame.mobileHidden ? " hidden md:block" : ""}`}
      style={{ left: frame.left, top: frame.top, zIndex: frame.z }}
    >
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={cardsVisible ? { opacity: 1, y: 0 } : { opacity: 0, y: 50 }}
        transition={{
          delay: cardsVisible ? entryDelay : 0,
          duration: 1.2,
          ease: [0.0, 0.0, 0.58, 1.0],
        }}
      >
        <motion.div style={{ opacity: cardOpacity, y: cardY }}>
          <div style={{ perspective: "900px" }}>
            <motion.div
              animate={{ y: [0, frame.driftY], x: [0, frame.driftX] }}
              transition={{
                duration: frame.duration,
                repeat: Infinity,
                repeatType: "mirror",
                ease: [0.45, 0, 0.55, 1],
              }}
              style={{ rotateX: frame.rotX, rotateY: frame.rotY }}
            >
              <motion.div
                whileHover={{ scale: 1.22, y: -8, boxShadow: "0 20px 40px rgba(0,0,0,0.18)" }}
                transition={{ duration: 0.3, ease: "easeOut" }}
                className="rounded-lg overflow-hidden"
                style={{
                  border: "1px solid rgba(0,0,0,0.08)",
                  cursor: "default",
                  pointerEvents: "none",
                }}
              >
                <Image
                  src={FRAME_URLS[frame.id]}
                  alt=""
                  width={frame.displayW}
                  height={frame.displayH}
                  className="block object-cover"
                  draggable={false}
                />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

// ─── Nav center links ─────────────────────────────────────────────────────────
const CENTER_LINKS = [
  { label: "How it works", href: "/how-it-works" },
  { label: "Mission",      href: "/mission"      },
  { label: "Pricing",      href: "/pricing"      },
  { label: "FAQ",          href: "/faq"          },
];

// ─── Nav — expanding pill on scroll ──────────────────────────────────────────
function Nav({
  theme,
  onChange,
  visible,
  scrollY,
}: {
  theme: Theme;
  onChange: (t: Theme) => void;
  visible: boolean;
  scrollY: MotionValue<number>;
}) {
  const navRef    = useRef<HTMLDivElement>(null);
  const centerRef = useRef<HTMLDivElement>(null);
  const insetRef  = useRef({ left: 0, right: 0 });

  // Motion values for pill left/right inset (0 = full width)
  const pillLeftMV  = useMotionValue(0);
  const pillRightMV = useMotionValue(0);

  // Track whether nav has scrolled past threshold (for text color transition)
  const navScrolledRef = useRef(false);
  const [navScrolled, setNavScrolled] = useState(false);

  // Measure the center links' position relative to the nav container
  useEffect(() => {
    const measure = () => {
      if (!navRef.current || !centerRef.current) return;
      const navRect    = navRef.current.getBoundingClientRect();
      const centerRect = centerRef.current.getBoundingClientRect();
      if (centerRect.width < 10) {
        // Mobile: pill always full width
        insetRef.current = { left: 0, right: 0 };
      } else {
        const pad   = 18;
        const left  = Math.max(0, centerRect.left - navRect.left - pad);
        const right = Math.max(0, navRect.right - centerRect.right - pad);
        insetRef.current = { left, right };
      }
      // Sync pill position to current scroll immediately
      const v     = scrollY.get();
      const ratio = Math.min(1, Math.max(0, v / 80));
      pillLeftMV.set(insetRef.current.left  * (1 - ratio));
      pillRightMV.set(insetRef.current.right * (1 - ratio));
    };

    const t = setTimeout(measure, 120);
    window.addEventListener("resize", measure);
    return () => {
      clearTimeout(t);
      window.removeEventListener("resize", measure);
    };
  }, [scrollY, pillLeftMV, pillRightMV]);

  // Drive pill dimensions and text color from scroll (no React re-renders on every tick)
  useMotionValueEvent(scrollY, "change", (v) => {
    const ratio = Math.min(1, Math.max(0, v / 80));
    pillLeftMV.set(insetRef.current.left  * (1 - ratio));
    pillRightMV.set(insetRef.current.right * (1 - ratio));

    const scrolled = v > 40;
    if (scrolled !== navScrolledRef.current) {
      navScrolledRef.current = scrolled;
      setNavScrolled(scrolled);
    }
  });

  // Text colors
  const pillBg         = theme === "light" ? "rgba(255,255,255,0.35)" : "rgba(0,0,0,0.55)";
  const outerTextColor = theme === "dark" ? "#ffffff" : navScrolled ? "#ffffff" : "#1a1a1a";
  const innerTextColor = theme === "dark" ? "#ffffff" : "#1a1a1a";

  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: -8 }}
      transition={{ duration: 0.7, ease: [0.0, 0.0, 0.2, 1.0] }}
      className="fixed z-50"
      style={{ top: 16, left: 24, right: 24, pointerEvents: visible ? "auto" : "none" }}
    >
      <div className="relative flex items-center px-6 py-3" ref={navRef}>

        {/* ── Expanding pill background ─────────────────────────────────── */}
        <motion.div
          className="absolute top-0 bottom-0 rounded-xl"
          style={{
            left: pillLeftMV,
            right: pillRightMV,
            backgroundColor: pillBg,
            backdropFilter: "blur(12px)",
            WebkitBackdropFilter: "blur(12px)",
          }}
        />

        {/* ── Logo ─────────────────────────────────────────────────────── */}
        <div className="flex-1 relative z-10">
          <Link href="/">
            <span
              className="text-lg tracking-tight"
              style={{
                fontFamily: CAUDEX,
                fontWeight: 700,
                color: outerTextColor,
                transition: "color 0.3s ease",
              }}
            >
              MyStory
            </span>
          </Link>
        </div>

        {/* ── Center links ─────────────────────────────────────────────── */}
        <div
          className="hidden md:flex items-center gap-7 relative z-10"
          ref={centerRef}
        >
          {CENTER_LINKS.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium transition-opacity hover:opacity-80"
              style={{ fontFamily: MONTSERRAT, color: innerTextColor, transition: "color 0.3s ease, opacity 0.2s ease" }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        {/* ── Right: theme / Log In / Get Started ──────────────────────── */}
        <div className="flex-1 hidden md:flex items-center justify-end gap-4 relative z-10">
          <button
            onClick={() => onChange(theme === "light" ? "dark" : "light")}
            className="flex items-center justify-center"
            style={{ transition: "opacity 0.2s ease" }}
            aria-label={theme === "light" ? "Switch to dark mode" : "Switch to light mode"}
          >
            {theme === "light"
              ? <Moon size={20} color={outerTextColor} style={{ transition: "color 0.3s ease" } as React.CSSProperties} />
              : <Sun  size={20} color={outerTextColor} />
            }
          </button>
          <Link
            href="/login"
            className="text-sm font-medium hover:opacity-80"
            style={{
              fontFamily: MONTSERRAT,
              color: outerTextColor,
              transition: "color 0.3s ease, opacity 0.2s ease",
            }}
          >
            Log In
          </Link>
          <Link
            href="/onboarding"
            className="text-sm font-semibold px-5 py-2 transition-transform duration-300 ease-out hover:scale-105 active:scale-[0.98]"
            style={{
              fontFamily: MONTSERRAT,
              backgroundColor: APPLE_BLUE,
              color: CREAM,
              borderRadius: CTA_RADIUS,
            }}
          >
            Get Started
          </Link>
        </div>
      </div>
    </motion.header>
  );
}

// ─── Transient hero phrases ───────────────────────────────────────────────────
const ELLIE_WORDS = ["Ellie", "captured", "her", "life", "with", "MyStory."];
const TURN_WORDS  = ["Now", "it's", "your", "turn", "to", "capture", "yours."];

// ─── Video modal ──────────────────────────────────────────────────────────────
function VideoModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  return (
    <AnimatePresence>
      {open && (
        <motion.div
          key="video-modal-overlay"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.3 }}
          className="fixed inset-0 flex items-center justify-center"
          style={{ zIndex: 200, backgroundColor: "rgba(0,0,0,0.88)" }}
          onClick={onClose}
        >
          <motion.div
            initial={{ scale: 0.88, opacity: 0 }}
            animate={{ scale: 1,    opacity: 1 }}
            exit={{ scale: 0.88,    opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.0, 0.0, 0.2, 1.0] }}
            className="relative w-full mx-6 rounded-2xl overflow-hidden bg-black"
            style={{ maxWidth: "52rem", aspectRatio: "16/9" }}
            onClick={(e) => e.stopPropagation()}
          >
            <div className="absolute inset-0 flex items-center justify-center">
              <div
                className="flex items-center justify-center w-20 h-20 rounded-full"
                style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
              >
                <div
                  style={{
                    width: 0,
                    height: 0,
                    borderTop: "14px solid transparent",
                    borderBottom: "14px solid transparent",
                    borderLeft: "24px solid rgba(255,255,255,0.75)",
                    marginLeft: 6,
                  }}
                />
              </div>
            </div>
            <button
              onClick={onClose}
              className="absolute top-4 right-4 flex items-center justify-center w-8 h-8 rounded-full transition-colors"
              style={{ backgroundColor: "rgba(255,255,255,0.12)" }}
              onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(255,255,255,0.22)")}
              onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.backgroundColor = "rgba(255,255,255,0.12)")}
              aria-label="Close video"
            >
              <X size={16} color="white" />
            </button>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ─── Hero content — always in DOM, phase-driven visibility ────────────────────
// Rendered at its final position; opacity:0 until phase unlocks each layer.
// This prevents any layout shift when headline/CTAs appear.
function HeroContent({
  phase,
  theme,
  onPreview,
}: {
  phase: Phase;
  theme: Theme;
  onPreview: () => void;
}) {
  const lineOneColor = theme === "light" ? "#171717" : "#fff";
  const lineTwoColor = APPLE_BLUE;
  const giftBorder   = theme === "light" ? "rgba(0,122,255,0.45)" : "rgba(255,255,255,0.35)";
  const giftColor    = theme === "light" ? APPLE_BLUE             : "#fff";
  const giftHoverBg  = theme === "light" ? "rgba(0,122,255,0.08)" : "rgba(255,255,255,0.10)";

  const showHeadline = phaseGte(phase, "headline");
  const showCTAs     = phaseGte(phase, "ctas");
  const showTertiary = phaseGte(phase, "tertiary");

  return (
    <div className="flex flex-col items-center text-center px-6">

      {/* ── Permanent headline — always in DOM, word-by-word fade in ─────── */}
      <motion.h1
        className="text-5xl md:text-6xl lg:text-7xl leading-[1.15] tracking-tight"
        style={{ fontFamily: SERIF, pointerEvents: showHeadline ? "auto" : "none" }}
        variants={wordContainer}
        initial="hidden"
        animate={showHeadline ? "visible" : "hidden"}
      >
        <motion.span variants={wordReveal} className="inline-block" style={{ color: lineOneColor, transition: "color 0.5s ease" }}>Relive</motion.span>
        {" "}
        <motion.span variants={wordReveal} className="inline-block" style={{ color: lineOneColor, transition: "color 0.5s ease" }}>every</motion.span>
        {" "}
        <motion.span variants={wordReveal} className="inline-block" style={{ color: lineOneColor, transition: "color 0.5s ease" }}>chapter</motion.span>
        <br />
        <motion.span variants={wordReveal} className="inline-block italic" style={{ color: lineTwoColor, transition: "color 0.5s ease" }}>of</motion.span>
        {" "}
        <motion.span variants={wordReveal} className="inline-block italic" style={{ color: lineTwoColor, transition: "color 0.5s ease" }}>your</motion.span>
        {" "}
        <motion.span variants={wordReveal} className="inline-block italic" style={{ color: lineTwoColor, transition: "color 0.5s ease" }}>life.</motion.span>
      </motion.h1>

      {/* ── CTAs — always in DOM, opacity controlled ─────────────────────── */}
      <motion.div
        className="mt-10 flex flex-col sm:flex-row items-center gap-4"
        animate={{ opacity: showCTAs ? 1 : 0, y: showCTAs ? 0 : 16 }}
        transition={{ duration: 0.7, ease: [0.0, 0.0, 0.2, 1.0] }}
        style={{ pointerEvents: showCTAs ? "auto" : "none" }}
      >
        <Link
          href="/onboarding"
          className="block px-8 py-4 text-sm font-semibold transition-transform duration-300 ease-out hover:scale-105 active:scale-[0.98]"
          style={{ fontFamily: MONTSERRAT, backgroundColor: APPLE_BLUE, color: CREAM, borderRadius: CTA_RADIUS }}
        >
          Tell My Story
        </Link>
        <Link
          href="/gift"
          className="block px-8 py-4 text-sm font-semibold border active:scale-[0.98]"
          style={{
            fontFamily: MONTSERRAT,
            borderColor: giftBorder,
            color: giftColor,
            borderRadius: CTA_RADIUS,
            transition: "color 0.5s ease, border-color 0.5s ease, background-color 0.2s ease, transform 0.3s ease",
          }}
          onMouseEnter={(e) => {
            const el = e.currentTarget as HTMLAnchorElement;
            el.style.backgroundColor = giftHoverBg;
            el.style.transform = "scale(1.05)";
          }}
          onMouseLeave={(e) => {
            const el = e.currentTarget as HTMLAnchorElement;
            el.style.backgroundColor = "transparent";
            el.style.transform = "scale(1)";
          }}
        >
          Gift MyStory
        </Link>
      </motion.div>

      {/* ── Tertiary CTA — always in DOM, opacity controlled ─────────────── */}
      <motion.button
        className="mt-5 hover:opacity-70"
        animate={{ opacity: showTertiary ? 1 : 0 }}
        transition={{ duration: 0.5 }}
        onClick={showTertiary ? onPreview : undefined}
        style={{
          fontFamily: MONTSERRAT,
          fontSize: 13,
          color: theme === "light" ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.45)",
          background: "none",
          border: "none",
          cursor: showTertiary ? "pointer" : "default",
          padding: 0,
          pointerEvents: showTertiary ? "auto" : "none",
          transition: "color 0.5s ease",
        }}
      >
        Preview Ellie's story →
      </motion.button>
    </div>
  );
}

// ─── Proof section ────────────────────────────────────────────────────────────
const PROOF_WORDS = ["John", "made", "this", "with", "MyStory."];

function ProofSection({ theme }: { theme: Theme }) {
  const sectionBg     = theme === "light" ? "#ffffff"            : DARK;
  const videoBg       = theme === "light" ? "#f0f0f0"            : "#1a1a1a";
  const videoBorder   = theme === "light" ? "rgba(0,0,0,0.06)"   : "rgba(255,255,255,0.08)";
  const playRing      = theme === "light" ? "rgba(0,0,0,0.06)"   : "rgba(255,255,255,0.08)";
  const headlineColor = theme === "light" ? "#171717"            : "#fff";

  return (
    <section
      className="flex flex-col items-center justify-center rounded-b-3xl"
      style={{
        backgroundColor: sectionBg,
        transition: "background-color 0.7s ease",
        minHeight: "100vh",
      }}
    >
      <div className="py-16 px-8 max-w-4xl mx-auto w-full flex flex-col items-center gap-4">

        <motion.div
          className="w-full"
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.9, ease: [0.0, 0.0, 0.58, 1.0] }}
        >
          <div
            className="relative w-full aspect-video rounded-2xl overflow-hidden"
            style={{
              backgroundColor: videoBg,
              border: `1px solid ${videoBorder}`,
              transition: "background-color 0.7s ease, border-color 0.7s ease",
            }}
          >
            <motion.div
              className="absolute inset-0 flex items-center justify-center cursor-pointer"
              whileHover={{ scale: 1.1 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
            >
              <div
                className="flex items-center justify-center w-16 h-16 rounded-full bg-white"
                style={{ boxShadow: `0 0 0 8px ${playRing}` }}
              >
                <div
                  style={{
                    width: 0,
                    height: 0,
                    borderTop: "10px solid transparent",
                    borderBottom: "10px solid transparent",
                    borderLeft: `18px solid ${APPLE_BLUE}`,
                    marginLeft: 4,
                  }}
                />
              </div>
            </motion.div>
          </div>
        </motion.div>

        <motion.h2
          className="text-3xl md:text-4xl text-center"
          style={{ fontFamily: SERIF, color: headlineColor, transition: "color 0.5s ease" }}
          variants={proofWordContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.3 }}
        >
          {PROOF_WORDS.map((word, i) => (
            <motion.span key={i} variants={proofWordReveal} className="inline-block">
              {word}{i < PROOF_WORDS.length - 1 ? "\u00A0" : ""}
            </motion.span>
          ))}
        </motion.h2>

        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.75, delay: 0.55, ease: [0.0, 0.0, 0.58, 1.0] }}
        >
          <Link
            href="/onboarding"
            className="block px-8 py-4 text-sm font-semibold transition-transform duration-300 ease-out hover:scale-105 active:scale-[0.98]"
            style={{ fontFamily: MONTSERRAT, backgroundColor: APPLE_BLUE, color: CREAM, borderRadius: CTA_RADIUS }}
          >
            Tell My Story Today
          </Link>
        </motion.div>

      </div>
    </section>
  );
}

// ─── Footer links ─────────────────────────────────────────────────────────────
const FOOTER_LINKS = [
  { label: "FAQ",              href: "/faq"     },
  { label: "Careers",          href: "/careers" },
  { label: "Privacy Policy",   href: "/privacy" },
  { label: "Terms of Service", href: "/terms"   },
  { label: "Support",          href: "/support" },
];

// ─── Page root ────────────────────────────────────────────────────────────────
export default function Home() {
  const [phase, setPhase]       = useState<Phase>("ellie");
  const [theme, setTheme]       = useState<Theme>("light");
  const [heroActive, setHeroActive] = useState(true);
  const [videoOpen, setVideoOpen]   = useState(false);
  const skippedRef = useRef(false);

  const { scrollY } = useScroll();
  const heroOpacity = useTransform(scrollY, [20, 120], [1, 0]);
  const heroY       = useTransform(scrollY, [20, 120], [0, -30]);

  useMotionValueEvent(scrollY, "change", (v) => setHeroActive(v < 100));

  // ── Phase progression ──────────────────────────────────────────────────────
  // Ellie stays visible while cards enter, then exits, then turn phrase,
  // then permanent headline locks in — no layout shift since headline is
  // always in DOM at its final position (just invisible until its phase).
  useEffect(() => {
    const timers: ReturnType<typeof setTimeout>[] = [];
    const advance = (ms: number, p: Phase) => {
      timers.push(setTimeout(() => {
        if (!skippedRef.current) setPhase(p);
      }, ms));
    };

    advance(2200,  "cards");       // cards begin entering while Ellie is still shown
    advance(3900,  "ellie-exit");  // cards settled; Ellie starts blurring out
    advance(4900,  "turn");        // "Now it's your turn to capture yours."
    advance(7100,  "turn-exit");   // turn text exits (~1.5s appear + 0.7s stay)
    advance(8000,  "headline");    // permanent headline fades in
    advance(9100,  "ctas");        // CTAs appear (headline words take ~1s)
    advance(9500,  "nav");         // nav slides down
    advance(9900,  "tertiary");    // preview link
    advance(10400, "done");        // sequence complete

    return () => timers.forEach(clearTimeout);
  }, []);

  const handleSkip = () => {
    skippedRef.current = true;
    setPhase("done");
  };

  // ── Transient phrase visibility ────────────────────────────────────────────
  const showEllie = phase === "ellie" || phase === "cards" || phase === "ellie-exit";
  const showTurn  = phase === "turn"  || phase === "turn-exit";
  const ellieAnimate = phase === "ellie-exit" ? "exit" : "visible";
  const turnAnimate  = phase === "turn-exit"  ? "exit" : "visible";

  // ── Footer palette ─────────────────────────────────────────────────────────
  const footerBg        = theme === "light" ? "#f5f5f5"           : DARK;
  const footerWordmark  = theme === "light" ? "#171717"           : "#fff";
  const footerLinkColor = theme === "light" ? "rgba(0,0,0,0.60)" : "rgba(255,255,255,0.50)";
  const footerSepColor  = theme === "light" ? "rgba(0,0,0,0.18)" : "rgba(255,255,255,0.20)";
  const footerCopyright = theme === "light" ? "rgba(0,0,0,0.40)" : "rgba(255,255,255,0.30)";
  const footerIconColor = theme === "light" ? "rgba(0,0,0,0.45)" : "rgba(255,255,255,0.40)";

  // Cards become visible at 'cards' phase (while Ellie is still shown)
  const cardsVisible = phaseGte(phase, "cards");

  return (
    <div style={{ backgroundColor: "#ffffff" }}>

      {/* ── Video modal ───────────────────────────────────────────────────── */}
      <VideoModal open={videoOpen} onClose={() => setVideoOpen(false)} />

      {/* ── Fixed: nav with expanding pill ───────────────────────────────── */}
      <Nav
        theme={theme}
        onChange={setTheme}
        visible={phaseGte(phase, "nav")}
        scrollY={scrollY}
      />

      {/* ── Fixed: transient phrases — centered on screen ─────────────────
           These live in a separate layer from the permanent headline so they
           don't cause any layout shifts. ──────────────────────────────── */}
      <div
        className="fixed inset-0 flex items-center justify-center pointer-events-none"
        style={{ zIndex: 31 }}
      >
        {showEllie && (
          <motion.p
            className="text-2xl md:text-3xl text-center px-8"
            style={{ fontFamily: SERIF, color: theme === "light" ? "#171717" : "#ffffff", fontStyle: "italic" }}
            variants={phraseContainer}
            initial="hidden"
            animate={ellieAnimate}
          >
            {ELLIE_WORDS.map((word, i) => (
              <motion.span key={i} variants={phraseWord} className="inline-block">
                {word}{i < ELLIE_WORDS.length - 1 ? "\u00A0" : ""}
              </motion.span>
            ))}
          </motion.p>
        )}
        {showTurn && (
          <motion.p
            className="text-2xl md:text-3xl text-center px-8"
            style={{ fontFamily: SERIF, color: theme === "light" ? "#171717" : "#ffffff" }}
            variants={phraseContainer}
            initial="hidden"
            animate={turnAnimate}
          >
            {TURN_WORDS.map((word, i) => (
              <motion.span key={i} variants={phraseWord} className="inline-block">
                {word}{i < TURN_WORDS.length - 1 ? "\u00A0" : ""}
              </motion.span>
            ))}
          </motion.p>
        )}
      </div>

      {/* ── Fixed: headline + CTAs + tertiary — always pre-positioned ────── */}
      <div
        className="fixed"
        style={{
          zIndex: 30,
          top: "52%",
          left: "50%",
          transform: "translateX(-50%) translateY(-50%)",
          pointerEvents: "none",
          width: "100%",
          maxWidth: "52rem",
        }}
      >
        <div style={{ pointerEvents: heroActive ? "auto" : "none" }}>
          <motion.div style={{ opacity: heroOpacity, y: heroY }}>
            <HeroContent
              phase={phase}
              theme={theme}
              onPreview={() => setVideoOpen(true)}
            />
          </motion.div>
        </div>
      </div>

      {/* ── Skip button ───────────────────────────────────────────────────── */}
      <AnimatePresence>
        {phase !== "done" && (
          <motion.button
            key="skip"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.3 }}
            onClick={handleSkip}
            className="fixed z-40"
            style={{
              bottom: 24,
              right: 24,
              fontFamily: MONTSERRAT,
              fontSize: 12,
              color: "rgba(255,255,255,0.40)",
              background: "none",
              border: "none",
              cursor: "pointer",
              padding: "6px 10px",
            }}
            onMouseEnter={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.80)")}
            onMouseLeave={(e) => ((e.currentTarget as HTMLButtonElement).style.color = "rgba(255,255,255,0.40)")}
          >
            Skip intro
          </motion.button>
        )}
      </AnimatePresence>

      {/* ── Scrollable content ────────────────────────────────────────────── */}
      <div>
        {/* Hero section: 100vh */}
        <div
          style={{
            height: "100vh",
            position: "relative",
            zIndex: 10,
            overflow: "hidden",
            transition: "background 0.7s ease-in-out, background-color 0.7s ease-in-out",
            ...heroBg(theme),
          }}
        >
          {FRAMES.map((frame) => (
            <FloatingFrame
              key={frame.id}
              frame={frame}
              scrollY={scrollY}
              cardsVisible={cardsVisible}
            />
          ))}
        </div>

        {/* Proof section wrapper */}
        <div
          style={{
            position: "relative",
            zIndex: 10,
            backgroundColor: theme === "light" ? "#ffffff" : DARK,
          }}
        >
          <ProofSection theme={theme} />
        </div>
      </div>

      {/* ── Footer — normal document flow ─────────────────────────────────── */}
      <footer
        className="px-10 py-8"
        style={{ backgroundColor: footerBg, transition: "background-color 0.7s ease" }}
      >
        {/* Row 1 */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-5">
          <span className="text-base tracking-tight" style={{ fontFamily: CAUDEX, fontWeight: 700, color: footerWordmark, transition: "color 0.5s ease" }}>
            MyStory
          </span>
          <div className="flex items-center flex-wrap gap-2">
            {FOOTER_LINKS.map((link, i) => (
              <span key={link.href} className="flex items-center gap-2">
                {i > 0 && (
                  <span aria-hidden className="text-xs select-none" style={{ color: footerSepColor, transition: "color 0.5s ease" }}>·</span>
                )}
                <Link
                  href={link.href}
                  className="text-xs hover:opacity-90"
                  style={{ fontFamily: MONTSERRAT, color: footerLinkColor, transition: "color 0.5s ease" }}
                >
                  {link.label}
                </Link>
              </span>
            ))}
          </div>
        </div>

        {/* Row 2 */}
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
          <span className="text-xs" style={{ fontFamily: MONTSERRAT, color: footerCopyright, transition: "color 0.5s ease" }}>
            © 2025 MyStory. All rights reserved.
          </span>
          <div className="flex items-center gap-4">
            {[
              { icon: <Instagram size={16} />, href: "https://instagram.com", label: "Instagram" },
              { icon: <Facebook  size={16} />, href: "https://facebook.com",  label: "Facebook"  },
              { icon: <Linkedin  size={16} />, href: "https://linkedin.com",  label: "LinkedIn"  },
            ].map((s) => (
              <a
                key={s.label}
                href={s.href}
                aria-label={s.label}
                target="_blank"
                rel="noopener noreferrer"
                className="hover:opacity-80"
                style={{ color: footerIconColor, transition: "color 0.5s ease" }}
              >
                {s.icon}
              </a>
            ))}
          </div>
        </div>
      </footer>
    </div>
  );
}
