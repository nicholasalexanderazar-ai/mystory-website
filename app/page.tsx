"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
  type Variants,
  type MotionValue,
} from "motion/react";
import { Instagram, Facebook, Linkedin, X, Sun, Moon } from "lucide-react";

// ─── Design tokens ────────────────────────────────────────────────────────────
const CREAM      = "#F5F0E4";
const TERRACOTTA = "#B5614A";
const DARK       = "#0A0A0A";

// ─── Fonts ───────────────────────────────────────────────────────────────────
const MONTSERRAT = "var(--font-montserrat)";
const CAUDEX     = "var(--font-caudex)";
const SERIF      = "var(--font-instrument-serif)";

// ─── Theme ────────────────────────────────────────────────────────────────────
type Theme = "dark" | "light";

// Sky photo: blue sky with clouds (swap URL if needed)
const SKY_URL = "https://images.unsplash.com/photo-1601297183305-6df142704ea2?w=1920&q=80";

function heroBg(theme: Theme): React.CSSProperties {
  if (theme === "light") {
    return {
      backgroundImage: `url(${SKY_URL})`,
      backgroundSize: "cover",
      backgroundPosition: "center",
    };
  }
  return { backgroundColor: DARK };
}

// ─── Theme Toggle — fixed pill, bottom-left ───────────────────────────────────
function ThemeToggle({
  theme,
  onChange,
}: {
  theme: Theme;
  onChange: (t: Theme) => void;
}) {
  return (
    <div
      className="fixed z-50 flex items-center gap-0.5 rounded-full p-1 shadow-lg"
      style={{
        bottom: 24,
        left: 24,
        backgroundColor: "rgba(20,20,20,0.90)",
        backdropFilter: "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
      }}
    >
      <button
        onClick={() => onChange("light")}
        className="flex items-center justify-center w-8 h-8 rounded-full transition-colors"
        style={{ backgroundColor: theme === "light" ? "rgba(255,255,255,0.15)" : "transparent" }}
        aria-label="Light mode"
      >
        <Sun size={14} style={{ color: theme === "light" ? "#fff" : "rgba(255,255,255,0.40)" }} />
      </button>
      <button
        onClick={() => onChange("dark")}
        className="flex items-center justify-center w-8 h-8 rounded-full transition-colors"
        style={{ backgroundColor: theme === "dark" ? "rgba(255,255,255,0.15)" : "transparent" }}
        aria-label="Dark mode"
      >
        <Moon size={14} style={{ color: theme === "dark" ? "#fff" : "rgba(255,255,255,0.40)" }} />
      </button>
    </div>
  );
}

// ─── Word-blur animation ──────────────────────────────────────────────────────
const wordContainer: Variants = {
  hidden: {},
  visible: { transition: { staggerChildren: 0.13, delayChildren: 0.25 } },
};

const wordReveal: Variants = {
  hidden: { opacity: 0, filter: "blur(14px)", y: 10 },
  visible: {
    opacity: 1,
    filter: "blur(0px)",
    y: 0,
    transition: { duration: 0.75, ease: [0.0, 0.0, 0.58, 1.0] },
  },
};

// ─── Frame data ───────────────────────────────────────────────────────────────
// 14 primary cards distributed across all zones surrounding the hero text,
// plus 4 small background depth cards. Cards positioned as % of 100vh hero.
//
// rotX / rotY face viewport center (1440×900 reference):
//   cardCenterX_vw = left% + displayW/1440/2*100
//   cardCenterY_vh = top%  + displayH/900/2*100
//   rotY = -(deltaX / 100) * 40   rotX = -(deltaY / 100) * 30
//
// fadeStart: px of scroll where this card begins dissolving.
// Each card fades over 100px, translating up -50px over the same range.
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
  // ── TOP ROW (y: 5–10%) ────────────────────────────────────────────────────
  { id:  1, left:  "5%", top:  "8%", displayW: 192, displayH: 128, rotX:  11, rotY:  15, driftY: 14, driftX:  6, duration: 10, delay: 2.80, z: 10, mobileHidden: false, baseOpacity: 1.0, fadeStart:  10 },
  { id:  2, left: "25%", top:  "5%", displayW: 144, displayH:  96, rotX:  12, rotY:   8, driftY: 10, driftX: -5, duration: 13, delay: 3.10, z:  8, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  30 },
  { id:  3, left: "45%", top:  "6%", displayW: 208, displayH: 136, rotX:  11, rotY:  -1, driftY: 16, driftX:  4, duration: 11, delay: 3.40, z: 12, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  55 },
  { id:  4, left: "68%", top:  "7%", displayW: 160, displayH: 104, rotX:  11, rotY:  -9, driftY: 12, driftX:  5, duration: 14, delay: 3.00, z:  9, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  80 },
  { id:  5, left: "82%", top: "10%", displayW: 176, displayH: 112, rotX:  10, rotY: -15, driftY: 10, driftX: -4, duration: 12, delay: 3.70, z: 11, mobileHidden: false, baseOpacity: 1.0, fadeStart: 105 },
  // ── LEFT SIDE (x: 2–8%) ───────────────────────────────────────────────────
  { id:  6, left:  "2%", top: "35%", displayW: 224, displayH: 144, rotX:   2, rotY:  16, driftY: 13, driftX:  8, duration: 15, delay: 2.90, z: 13, mobileHidden: false, baseOpacity: 1.0, fadeStart:  20 },
  { id:  7, left:  "8%", top: "58%", displayW: 176, displayH: 112, rotX:  -4, rotY:  14, driftY: 15, driftX: -3, duration: 11, delay: 3.20, z:  8, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  45 },
  // ── RIGHT SIDE (x: 74–82%) ────────────────────────────────────────────────
  { id:  8, left: "74%", top: "32%", displayW: 208, displayH: 136, rotX:   3, rotY: -13, driftY: 13, driftX: -7, duration: 13, delay: 3.50, z: 10, mobileHidden: false, baseOpacity: 1.0, fadeStart:  65 },
  { id:  9, left: "82%", top: "55%", displayW: 192, displayH: 120, rotX:  -4, rotY: -16, driftY: 12, driftX:  5, duration: 16, delay: 4.00, z:  9, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  90 },
  // ── BOTTOM ROW (y: 70–78%) ────────────────────────────────────────────────
  { id: 10, left:  "8%", top: "72%", displayW: 192, displayH: 120, rotX:  -9, rotY:  14, driftY:  9, driftX:  6, duration: 10, delay: 3.30, z: 11, mobileHidden: false, baseOpacity: 1.0, fadeStart: 140 },
  { id: 11, left: "28%", top: "78%", displayW: 144, displayH:  96, rotX: -10, rotY:   7, driftY: 16, driftX: -6, duration: 12, delay: 4.20, z:  8, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  15 },
  { id: 12, left: "48%", top: "74%", displayW: 208, displayH: 128, rotX:  -9, rotY:  -2, driftY: 13, driftX:  4, duration: 14, delay: 2.85, z: 12, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  50 },
  { id: 13, left: "65%", top: "76%", displayW: 160, displayH: 104, rotX: -10, rotY:  -8, driftY: 14, driftX: -5, duration: 11, delay: 4.50, z:  9, mobileHidden: true,  baseOpacity: 1.0, fadeStart:  75 },
  { id: 14, left: "80%", top: "70%", displayW: 176, displayH: 112, rotX:  -8, rotY: -14, driftY: 15, driftX: -6, duration: 11, delay: 3.80, z:  9, mobileHidden: false, baseOpacity: 1.0, fadeStart: 100 },
  // ── BACKGROUND DEPTH (small, low opacity) ─────────────────────────────────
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

// ─── Photo Modal — grows from card using layout animation ─────────────────────
function PhotoModal({ frame, onClose }: { frame: Frame; onClose: () => void }) {
  return (
    <>
      <motion.div
        key="backdrop"
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0"
        style={{ zIndex: 99, backgroundColor: "rgba(0,0,0,0.82)" }}
        onClick={onClose}
      />
      <div
        className="fixed inset-0 flex items-center justify-center p-6 pointer-events-none"
        style={{ zIndex: 100 }}
      >
        <motion.div
          layoutId={`card-${frame.id}`}
          className="relative rounded-xl overflow-hidden"
          style={{ maxWidth: "48rem", width: "100%", pointerEvents: "auto" }}
          transition={{ duration: 0.45, ease: [0.0, 0.0, 0.2, 1.0] }}
        >
          <Image
            src={FRAME_URLS[frame.id]}
            alt=""
            width={1200}
            height={675}
            className="w-full h-auto block"
          />
          <button
            onClick={onClose}
            className="absolute top-3 right-3 z-10 flex items-center justify-center w-8 h-8 rounded-full transition-opacity hover:opacity-80"
            style={{ backgroundColor: "rgba(0,0,0,0.65)", color: "#fff" }}
            aria-label="Close"
          >
            <X size={16} />
          </button>
        </motion.div>
      </div>
    </>
  );
}

// ─── Floating Frame ────────────────────────────────────────────────────────────
// Each card fades and translates up over its own unique scroll range (fadeStart
// to fadeStart+100px). Earliest cards gone by ~110px, last by ~240px.
function FloatingFrame({
  frame,
  isActive,
  onOpen,
  scrollY,
}: {
  frame: Frame;
  isActive: boolean;
  onOpen: (frame: Frame) => void;
  scrollY: MotionValue<number>;
}) {
  const fadeEnd     = frame.fadeStart + 100;
  const cardOpacity = useTransform(scrollY, [frame.fadeStart, fadeEnd], [frame.baseOpacity, 0]);
  const cardY       = useTransform(scrollY, [frame.fadeStart, fadeEnd], [0, -50]);

  return (
    <div
      className={`absolute${frame.mobileHidden ? " hidden md:block" : ""}`}
      style={{ left: frame.left, top: frame.top, zIndex: frame.z }}
    >
      <motion.div
        initial={{ opacity: 0, y: 50 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: frame.delay, duration: 1.2, ease: [0.0, 0.0, 0.58, 1.0] }}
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
                layoutId={`card-${frame.id}`}
                whileHover={!isActive ? { scale: 1.22, y: -8, boxShadow: "0 20px 40px rgba(0,0,0,0.35)" } : {}}
                transition={{ duration: 0.25, ease: [0.0, 0.0, 0.2, 1.0] }}
                className="rounded-lg overflow-hidden"
                style={{
                  border: "1px solid rgba(255,255,255,0.12)",
                  cursor: "pointer",
                  opacity: isActive ? 0 : 1,
                }}
                onClick={!isActive ? () => onOpen(frame) : undefined}
              >
                <Image
                  src={FRAME_URLS[frame.id]}
                  alt=""
                  width={frame.displayW}
                  height={frame.displayH}
                  className="block object-cover"
                />
              </motion.div>
            </motion.div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}

// ─── Nav — floating pill, 16px from top, 24px side margins, fades in at t=4s ─
function Nav() {
  return (
    <motion.header
      initial={{ opacity: 0, y: -8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 4.0, duration: 0.7, ease: [0.0, 0.0, 0.2, 1.0] }}
      className="fixed z-50"
      style={{ top: 16, left: 24, right: 24 }}
    >
      <div
        className="flex items-center px-6 py-3 rounded-xl"
        style={{
          backgroundColor: "rgba(0,0,0,0.20)",
          backdropFilter: "blur(12px)",
          WebkitBackdropFilter: "blur(12px)",
        }}
      >
        <div className="flex-1">
          <Link href="/">
            <span className="text-lg tracking-tight" style={{ fontFamily: CAUDEX, fontWeight: 700, color: "#fff" }}>
              MyStory
            </span>
          </Link>
        </div>

        <div className="hidden md:flex items-center gap-7">
          {[
            { label: "How it works", href: "/how-it-works" },
            { label: "Mission",      href: "/mission"      },
            { label: "Pricing",      href: "/pricing"      },
            { label: "FAQ",          href: "/faq"          },
          ].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="text-sm font-medium transition-opacity hover:opacity-100"
              style={{ fontFamily: MONTSERRAT, color: "rgba(255,255,255,0.60)" }}
            >
              {link.label}
            </Link>
          ))}
        </div>

        <div className="flex-1 hidden md:flex items-center justify-end gap-4">
          <Link
            href="/login"
            className="text-sm font-medium transition-opacity hover:opacity-80"
            style={{ fontFamily: MONTSERRAT, color: "rgba(255,255,255,0.55)" }}
          >
            Log In
          </Link>
          <Link
            href="/onboarding"
            className="text-sm font-semibold px-5 py-2 transition-all hover:opacity-90 hover:scale-[1.02]"
            style={{ fontFamily: MONTSERRAT, backgroundColor: TERRACOTTA, color: CREAM, borderRadius: 8 }}
          >
            Get Started
          </Link>
        </div>
      </div>
    </motion.header>
  );
}

// ─── Hero content — headline + CTAs ───────────────────────────────────────────
function HeroContent({ theme }: { theme: Theme }) {
  // Light: blue-800 for first line, blue-950 italic for second line
  const lineOneColor = theme === "light" ? "#1e40af" : "#fff";
  const lineTwoColor = theme === "light" ? "#172554" : TERRACOTTA;
  const giftBorder   = theme === "light" ? "rgba(30,58,138,0.45)"  : "rgba(255,255,255,0.35)";
  const giftColor    = theme === "light" ? "#1e3a8a"               : "#fff";
  const giftHoverBg  = theme === "light" ? "rgba(30,58,138,0.08)"  : "rgba(255,255,255,0.10)";

  return (
    <div className="flex flex-col items-center text-center px-6">
      <motion.h1
        className="text-5xl md:text-6xl lg:text-7xl leading-[1.15] tracking-tight"
        style={{ fontFamily: SERIF }}
        variants={wordContainer}
        initial="hidden"
        animate="visible"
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

      <div className="mt-10 flex flex-col sm:flex-row items-center gap-4">
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3.5, duration: 0.7, ease: [0.0, 0.0, 0.2, 1.0] }}
        >
          <Link
            href="/onboarding"
            className="block px-8 py-4 text-sm font-semibold transition-all hover:opacity-90 hover:scale-[1.02] active:scale-[0.98]"
            style={{ fontFamily: MONTSERRAT, backgroundColor: TERRACOTTA, color: CREAM, borderRadius: 8 }}
          >
            Tell My Story
          </Link>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 3.8, duration: 0.7, ease: [0.0, 0.0, 0.2, 1.0] }}
        >
          <Link
            href="/gift"
            className="block px-8 py-4 text-sm font-semibold border transition-all hover:scale-[1.02] active:scale-[0.98]"
            style={{ fontFamily: MONTSERRAT, borderColor: giftBorder, color: giftColor, borderRadius: 8, transition: "color 0.5s ease, border-color 0.5s ease, background-color 0.2s ease" }}
            onMouseEnter={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = giftHoverBg; }}
            onMouseLeave={(e) => { (e.currentTarget as HTMLAnchorElement).style.backgroundColor = "transparent"; }}
          >
            Gift MyStory
          </Link>
        </motion.div>
      </div>
    </div>
  );
}

// ─── Proof of concept section ─────────────────────────────────────────────────
// Video placeholder with play button, caption, and CTA.
// Fades up into view on scroll.
function ProofSection({ theme }: { theme: Theme }) {
  // Light: warm off-white (#faf8f5 ~ stone-50/warm); dark: neutral-900 (#171717)
  const sectionBg     = theme === "light" ? "#faf8f5"              : "#171717";
  const labelColor    = theme === "light" ? "rgba(0,0,0,0.40)"    : "rgba(255,255,255,0.40)";
  const videoBg       = theme === "light" ? "#e8e3da"              : "#1a1a1a";
  const videoBorder   = theme === "light" ? "rgba(0,0,0,0.08)"    : "rgba(255,255,255,0.08)";
  const playRing      = theme === "light" ? "rgba(0,0,0,0.06)"    : "rgba(255,255,255,0.08)";
  const headlineColor = theme === "light" ? "#171717"              : "#fff";

  return (
    <section
      className="rounded-b-3xl"
      style={{ backgroundColor: sectionBg, transition: "background-color 0.7s ease" }}
    >
      <div className="py-12 px-8 max-w-4xl mx-auto h-full flex flex-col justify-center">
        <motion.div
          initial={{ opacity: 0, y: 50 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.9, ease: [0.0, 0.0, 0.58, 1.0] }}
          className="flex flex-col items-center gap-2"
        >
          {/* Top label */}
          <p
            className="text-xs font-semibold uppercase text-center"
            style={{ fontFamily: MONTSERRAT, color: labelColor, letterSpacing: "0.18em", transition: "color 0.5s ease" }}
          >
            MADE WITH MYSTORY
          </p>

          {/* Video placeholder */}
          <div className="w-full">
            <div
              className="relative w-full aspect-video rounded-2xl overflow-hidden"
              style={{
                backgroundColor: videoBg,
                border: `1px solid ${videoBorder}`,
                transition: "background-color 0.7s ease, border-color 0.7s ease",
              }}
            >
              {/* Centered play button */}
              <motion.div
                className="absolute inset-0 flex items-center justify-center cursor-pointer"
                whileHover={{ scale: 1.1 }}
                transition={{ duration: 0.2, ease: [0.0, 0.0, 0.2, 1.0] }}
              >
                <div
                  className="flex items-center justify-center w-16 h-16 rounded-full bg-white"
                  style={{ boxShadow: `0 0 0 8px ${playRing}` }}
                >
                  {/* Play triangle */}
                  <div
                    style={{
                      width: 0,
                      height: 0,
                      borderTop: "10px solid transparent",
                      borderBottom: "10px solid transparent",
                      borderLeft: `18px solid ${TERRACOTTA}`,
                      marginLeft: 4,
                    }}
                  />
                </div>
              </motion.div>
            </div>
          </div>

          {/* Caption */}
          <h2
            className="text-3xl md:text-4xl text-center mt-4"
            style={{ fontFamily: SERIF, color: headlineColor, transition: "color 0.5s ease" }}
          >
            John made this with MyStory.
          </h2>

          {/* CTA — terracotta stays consistent across themes */}
          <Link
            href="/onboarding"
            className="mt-4 block px-8 py-4 text-sm font-semibold transition-all hover:opacity-90 hover:scale-[1.02] active:scale-[0.98]"
            style={{ fontFamily: MONTSERRAT, backgroundColor: TERRACOTTA, color: CREAM, borderRadius: 8 }}
          >
            Tell My Story
          </Link>
        </motion.div>
      </div>
    </section>
  );
}

// ─── Footer links ─────────────────────────────────────────────────────────────
const FOOTER_LINKS = [
  { label: "FAQ",               href: "/faq"     },
  { label: "Privacy Policy",   href: "/privacy" },
  { label: "Terms of Service", href: "/terms"   },
  { label: "Support",          href: "/support" },
];

// ─── Page root ────────────────────────────────────────────────────────────────
// Hero: 100vh with cards surrounding the fixed headline.
// Headline: fixed at 42% from top, centered.
// Hero fades fast at 20–120px scroll. Cards stagger-dissolve 10–240px.
// ProofSection + Footer follow immediately after.
export default function Home() {
  const [activeFrame, setActiveFrame] = useState<Frame | null>(null);
  const [heroActive, setHeroActive]   = useState(true);
  const [theme, setTheme]             = useState<Theme>("dark");

  const { scrollY } = useScroll();
  // Hero headline + CTAs: fade out at scroll 20→120px, drift up -30px
  const heroOpacity = useTransform(scrollY, [20, 120], [1, 0]);
  const heroY       = useTransform(scrollY, [20, 120], [0, -30]);

  useMotionValueEvent(scrollY, "change", (v) => setHeroActive(v < 100));

  // ── Theme-dependent palette for footer ────────────────────────────────────
  // Light footer: slightly darker warm off-white (#ede8e0 ~ stone-200)
  const footerBg        = theme === "light" ? "#ede8e0"             : DARK;
  const footerWordmark  = theme === "light" ? "#171717"             : "#fff";
  const footerLinkColor = theme === "light" ? "rgba(0,0,0,0.60)"   : "rgba(255,255,255,0.50)";
  const footerSepColor  = theme === "light" ? "rgba(0,0,0,0.18)"   : "rgba(255,255,255,0.20)";
  const footerCopyright = theme === "light" ? "rgba(0,0,0,0.40)"   : "rgba(255,255,255,0.30)";
  const footerIconColor = theme === "light" ? "rgba(0,0,0,0.45)"   : "rgba(255,255,255,0.40)";

  return (
    <div style={{ backgroundColor: DARK }}>

      {/* ── Fixed: nav (never fades) ──────────────────────────────────────── */}
      <Nav />

      {/* ── Fixed: theme toggle ───────────────────────────────────────────── */}
      <ThemeToggle theme={theme} onChange={setTheme} />

      {/* ── Fixed: radial vignette (dark mode only) ───────────────────────── */}
      {theme === "dark" && (
        <div
          className="fixed inset-0 pointer-events-none"
          style={{
            zIndex: 20,
            background: "radial-gradient(ellipse 72% 72% at 50% 50%, transparent 35%, rgba(10,10,10,0.55) 100%)",
          }}
        />
      )}

      {/* ── Fixed: headline + CTAs at 52% from top ────────────────────────── */}
      {/* position: fixed, centered via left:50% + translateX(-50%) translateY(-50%) */}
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
            <HeroContent theme={theme} />
          </motion.div>
        </div>
      </div>

      {/* ── Scrollable content ────────────────────────────────────────────── */}
      <div>
        {/* Hero section: 100vh, cards distributed around all zones */}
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
              isActive={activeFrame?.id === frame.id}
              onOpen={(f) => setActiveFrame(f)}
              scrollY={scrollY}
            />
          ))}
        </div>

        {/* Proof section + Footer — z-40 covers fixed hero (z-30) when scrolled */}
        <div style={{ position: "relative", zIndex: 40 }}>
          <ProofSection theme={theme} />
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
                      <span aria-hidden className="text-xs select-none" style={{ color: footerSepColor, transition: "color 0.5s ease" }}>
                        ·
                      </span>
                    )}
                    <Link
                      href={link.href}
                      className="text-xs transition-opacity hover:opacity-90"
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
                    className="transition-opacity hover:opacity-80"
                    style={{ color: footerIconColor, transition: "color 0.5s ease" }}
                  >
                    {s.icon}
                  </a>
                ))}
              </div>
            </div>
          </footer>
        </div>
      </div>

      {/* ── Modal — card grows to center overlay ─────────────────────────── */}
      <AnimatePresence>
        {activeFrame !== null && (
          <PhotoModal
            key={activeFrame.id}
            frame={activeFrame}
            onClose={() => setActiveFrame(null)}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
