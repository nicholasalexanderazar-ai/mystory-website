"use client";

import React, { useState, useRef, useEffect, useCallback } from "react";
import Image from "next/image";
import {
  motion,
  AnimatePresence,
  useScroll,
  useTransform,
  useMotionValueEvent,
  useMotionValue,
  type MotionValue,
} from "motion/react";
import { Play, Plus, Minus } from "lucide-react";

// ─── Design tokens ────────────────────────────────────────────────────────────
const APPLE_BLUE = "#007AFF";
const DARK = "#0A0A0A";
const FOOTER_H = 140; // estimated footer height in px

// ─── Font vars ────────────────────────────────────────────────────────────────
const SERIF = "var(--font-instrument-serif)";
const POPPINS = "var(--font-poppins)";
const CAUDEX = "var(--font-caudex)";
void CAUDEX; // kept for potential future use

// ─── Section fade-in wrapper ──────────────────────────────────────────────────
function FadeUp({
  children,
  delay = 0,
}: {
  children: React.ReactNode;
  delay?: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.15 }}
      transition={{ duration: 0.6, delay }}
    >
      {children}
    </motion.div>
  );
}

// ─── Sticky DEV toggle (A/B) — right edge of its section ─────────────────────
// Place this inside a `position: relative` section.
// The inner sticky div tracks 50vh as user scrolls through the section.
function StickyDevToggle({
  value,
  onChange,
  options = ["A", "B"],
}: {
  value: string;
  onChange: (v: string) => void;
  options?: string[];
}) {
  return (
    <div
      style={{
        position: "absolute",
        top: 0,
        right: 16,
        bottom: 0,
        width: 36,
        pointerEvents: "none",
        zIndex: 20,
      }}
    >
      <div
        style={{
          position: "sticky",
          top: "calc(50vh - 36px)",
          display: "flex",
          flexDirection: "column",
          gap: 4,
          pointerEvents: "all",
        }}
      >
        {options.map((opt) => (
          <button
            key={opt}
            onClick={() => onChange(opt)}
            style={{
              width: 28,
              height: 28,
              borderRadius: 9999,
              background:
                opt === value ? "rgba(0,0,0,0.18)" : "rgba(0,0,0,0.07)",
              border: "none",
              color: opt === value ? DARK : "#aaa",
              fontFamily: POPPINS,
              fontWeight: opt === value ? 600 : 400,
              fontSize: 11,
              cursor: "pointer",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            {opt}
          </button>
        ))}
      </div>
    </div>
  );
}

// ─── Nav ──────────────────────────────────────────────────────────────────────
const NAV_LINKS = ["Mission", "How it works", "Pricing", "FAQ"] as const;

function Nav({
  visible,
  dark,
  compact,
  heroVariant,
  slideHidden = false,
}: {
  visible: boolean;
  dark: boolean;
  compact: boolean;
  heroVariant: string;
  slideHidden?: boolean;
}) {
  // ── Compact variant (hero B): pill centered, links only ──
  if (compact) {
    return (
      <motion.nav
        initial={{ opacity: 0 }}
        animate={{ opacity: visible ? 1 : 0, y: slideHidden ? -120 : 0 }}
        transition={{
          opacity: { duration: 0.3, ease: "easeOut" },
          y: { duration: 0.6, ease: [0.4, 0, 0.2, 1] },
        }}
        style={{
          position: "fixed",
          top: 40,
          left: "50%",
          transform: "translateX(-50%)",
          zIndex: 100,
          background: "rgba(255,255,255,0.15)",
          backdropFilter: "blur(10px)",
          WebkitBackdropFilter: "blur(10px)",
          borderRadius: 9999,
          height: 44,
          display: "flex",
          alignItems: "center",
          padding: "0 22px",
          gap: 22,
          pointerEvents: visible ? "all" : "none",
          whiteSpace: "nowrap",
        }}
      >
        {NAV_LINKS.map((label) => (
          <a
            key={label}
            href={label === "Mission" ? "/mission" : `#${label.toLowerCase().replace(/\s+/g, "-")}`}
            style={{
              color: "rgba(255,255,255,0.88)",
              textDecoration: "none",
              fontFamily: POPPINS,
              fontWeight: 400,
              fontSize: 14,
            }}
          >
            {label}
          </a>
        ))}
      </motion.nav>
    );
  }

  // ── Default variant (hero A): full nav with logo + actions ──
  const textColor = dark ? "rgba(255,255,255,0.9)" : "#1a1a1a";
  const logoColor = dark ? "#fff" : DARK;
  const navBg = dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.80)";

  return (
    <motion.nav
      initial={{ opacity: 0 }}
      animate={{ opacity: visible ? 1 : 0, y: slideHidden ? -120 : 0 }}
      transition={{
        opacity: { duration: 0.3, ease: "easeOut" },
        y: { duration: 0.6, ease: [0.4, 0, 0.2, 1] },
      }}
      style={{
        position: "fixed",
        top: 12,
        left: 20,
        right: 20,
        zIndex: 100,
        background: navBg,
        backdropFilter: (dark && heroVariant !== "C") ? "none" : "blur(20px)",
        WebkitBackdropFilter: (dark && heroVariant !== "C") ? "none" : "blur(20px)",
        borderRadius: 16,
        height: 56,
        display: "flex",
        alignItems: "center",
        padding: "0 24px",
        pointerEvents: visible ? "all" : "none",
        transition: "background 0.4s ease",
      }}
    >
      {/* Logo */}
      <span
        style={{
          fontFamily: POPPINS,
          fontWeight: 400,
          fontSize: 16,
          color: logoColor,
          flexShrink: 0,
          transition: "color 0.4s ease",
        }}
      >
        MyStory
      </span>

      {/* Center links — truly centered with absolute positioning */}
      <div
        className="hidden md:flex"
        style={{
          position: "absolute",
          left: "50%",
          transform: "translateX(-50%)",
          display: "flex",
          gap: 28,
        }}
      >
        {NAV_LINKS.map((label) => (
          <a
            key={label}
            href={label === "Mission" ? "/mission" : `#${label.toLowerCase().replace(/\s+/g, "-")}`}
            style={{
              color: textColor,
              textDecoration: "none",
              fontFamily: POPPINS,
              fontWeight: 400,
              fontSize: 16,
              whiteSpace: "nowrap",
              transition: "color 0.4s ease",
            }}
          >
            {label}
          </a>
        ))}
      </div>

      {/* Right actions */}
      <div
        style={{
          marginLeft: "auto",
          display: "flex",
          alignItems: "center",
          gap: 16,
          flexShrink: 0,
        }}
      >
        <a
          href="#"
          style={{
            fontFamily: POPPINS,
            fontWeight: 400,
            fontSize: 16,
            color: textColor,
            textDecoration: "none",
            transition: "color 0.4s ease",
          }}
        >
          Log In
        </a>
        <a
          href="#"
          style={{
            fontFamily: POPPINS,
            fontWeight: 400,
            fontSize: 16,
            color: dark ? "rgba(255,255,255,0.9)" : "#fff",
            background: dark ? "transparent" : APPLE_BLUE,
            border: dark ? "1px solid rgba(255,255,255,0.5)" : "none",
            transition: "color 0.3s ease, background 0.3s ease",
            borderRadius: 9999,
            padding: "9px 20px",
            textDecoration: "none",
          }}
        >
          Get Started
        </a>
      </div>
    </motion.nav>
  );
}

// ─── Hero ─────────────────────────────────────────────────────────────────────
const HERO_VARIANTS: Record<
  string,
  { line1: string; line2: string; line2Italic: boolean; imageBg?: boolean; fullBleed?: boolean }
> = {
  A: {
    line1: "Your life is a movie.",
    line2: "It's time to film it.",
    line2Italic: true,
  },
  B: {
    line1: "Your life is a movie.",
    line2: "It's time to film it.",
    line2Italic: true,
    imageBg: true,
  },
  C: {
    line1: "Your life is a movie.",
    line2: "It's time to film it.",
    line2Italic: true,
    imageBg: true,
    fullBleed: true,
  },
};

const WORD_STAGGER = 0.13;
const WORD_DURATION = 0.55;
const LINE2_GAP = 0.8;
const PHASE3_GAP = 0.5;

function calcLine1Duration(words: string[]): number {
  return (words.length - 1) * WORD_STAGGER + WORD_DURATION;
}
function calcPhase3Delay(line1: string, line2: string): number {
  const w1 = line1.split(" ");
  const w2 = line2.split(" ");
  const l1end = calcLine1Duration(w1);
  const l2end =
    l1end + LINE2_GAP + (w2.length - 1) * WORD_STAGGER + WORD_DURATION;
  return l2end + PHASE3_GAP;
}

function Hero({
  variant,
  onPhase3,
}: {
  variant: string;
  onPhase3: () => void;
}) {
  const { line1, line2, line2Italic, imageBg, fullBleed } =
    HERO_VARIANTS[variant] ?? HERO_VARIANTS.A;
  const line1Words = line1.split(" ");
  const line2Words = line2.split(" ");
  const line1Duration = calcLine1Duration(line1Words);
  const line2StartDelay = line1Duration + LINE2_GAP;
  // Variant B gets an extra 0.5 s pause after line 2 before phase-3 elements appear
  const phase3Delay = calcPhase3Delay(line1, line2) + (imageBg ? 0.5 : 0);

  const firedRef = useRef(false);
  const onPhase3Ref = useRef(onPhase3);
  onPhase3Ref.current = onPhase3;

  useEffect(() => {
    if (firedRef.current) return;
    const ms = Math.round(phase3Delay * 1000);
    const timer = setTimeout(() => {
      if (!firedRef.current) {
        firedRef.current = true;
        onPhase3Ref.current();
      }
    }, ms);
    return () => clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Variant B/C: Poppins Light; Variant A: Instrument Serif
  const headlineFont = imageBg ? POPPINS : SERIF;
  const headlineWeight = imageBg ? 300 : 400;
  // Variant B/C: slightly larger headline
  const headlineFontSize = imageBg
    ? "clamp(34px, 6vw, 66px)"
    : "clamp(30px, 5.5vw, 60px)";
  const line1Color = imageBg ? "#fff" : DARK;
  // Line 2: C = white Instrument Serif; B = APPLE_BLUE Poppins; A = APPLE_BLUE Serif
  const line2Font = fullBleed ? SERIF : headlineFont;
  const line2Color = fullBleed ? "#ffffff" : APPLE_BLUE;
  // C: white 60%; B: dark neutral; A: gray-500
  const subtextColor = fullBleed ? "rgba(255,255,255,0.6)" : imageBg ? "#525252" : "#9ca3af";

  return (
    <section
      style={{
        minHeight: fullBleed ? "calc(100vh + 450px)" : imageBg ? "calc(100vh - 100px)" : "100vh",
        background: fullBleed ? "#0A0A0A" : "#fff",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        paddingTop: imageBg ? "max(190px, 32vh)" : "max(150px, 26vh)",
        paddingBottom: fullBleed ? 200 : undefined,
        paddingLeft: 24,
        paddingRight: 24,
        textAlign: "center",
        position: "relative",
        overflow: fullBleed ? "visible" : imageBg ? "hidden" : "visible",
        // B: 20px inset card; C: full bleed (no margin, no radius)
        borderRadius: fullBleed ? 0 : imageBg ? 28 : 0,
        margin: fullBleed ? 0 : imageBg ? "20px 20px 0" : 0,
      }}
    >
      {/* Background image for variants B & C */}
      {imageBg && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "100vh",
            overflow: "hidden",
          }}
        >
          <Image
            src="/hero-bg.png"
            alt=""
            fill
            priority
            style={{ objectFit: "cover", objectPosition: "center 62%" }}
          />
        </div>
      )}

      {/* Variant C: gradient fades image to black */}
      {fullBleed && (
        <div
          style={{
            position: "absolute",
            top: 0,
            left: 0,
            right: 0,
            height: "100vh",
            background: "linear-gradient(to bottom, transparent 40%, #000000 100%)",
            zIndex: 1,
            pointerEvents: "none",
          }}
        />
      )}



      <div style={{ maxWidth: 900, position: "relative", zIndex: 1 }}>
        {/* Line 1 */}
        <div
          style={{
            fontFamily: headlineFont,
            fontWeight: headlineWeight,
            fontSize: headlineFontSize,
            color: line1Color,
            lineHeight: 1.15,
            letterSpacing: imageBg ? "-3px" : undefined,
          }}
        >
          {line1Words.map((word, i) => (
            <motion.span
              key={`l1-${variant}-${i}`}
              initial={{ opacity: 0, filter: "blur(12px)", y: 8 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{
                duration: WORD_DURATION,
                delay: i * WORD_STAGGER,
                ease: [0, 0, 0.58, 1],
              }}
              style={{ display: "inline-block", marginRight: "0.28em" }}
            >
              {word}
            </motion.span>
          ))}
        </div>

        {/* Line 2 — C: white Instrument Serif italic; B: APPLE_BLUE Poppins; A: APPLE_BLUE Serif italic */}
        <div
          style={{
            fontFamily: line2Font,
            fontWeight: headlineWeight,
            fontStyle: fullBleed ? "italic" : imageBg ? "normal" : line2Italic ? "italic" : "normal",
            fontSize: headlineFontSize,
            color: line2Color,
            lineHeight: 1.15,
            marginTop: 4,
            letterSpacing: imageBg ? "-3px" : undefined,
          }}
        >
          {line2Words.map((word, i) => (
            <motion.span
              key={`l2-${variant}-${i}`}
              initial={{ opacity: 0, filter: "blur(12px)", y: 8 }}
              animate={{ opacity: 1, filter: "blur(0px)", y: 0 }}
              transition={{
                duration: WORD_DURATION,
                delay: line2StartDelay + i * WORD_STAGGER,
                ease: [0, 0, 0.58, 1],
              }}
              style={{ display: "inline-block", marginRight: "0.28em" }}
            >
              {word}
            </motion.span>
          ))}
        </div>

        {/* Subtext — Phase 3 */}
        <motion.p
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: phase3Delay, ease: "easeOut" }}
          style={{
            fontFamily: POPPINS,
            fontWeight: 300,
            fontSize: 18,
            color: subtextColor,
            maxWidth: 680,
            margin: "24px auto 0",
            lineHeight: 1.6,
          }}
        >
          MyStory turns your guided conversations into a cinematic life story —
          easily shareable with the people you love and the generations
          you&apos;ll never meet.
        </motion.p>

        {/* CTAs — Phase 3 */}
        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{
            duration: 0.6,
            delay: phase3Delay + 0.1,
            ease: "easeOut",
          }}
          style={{
            display: "flex",
            gap: 14,
            justifyContent: "center",
            marginTop: 28,
            flexWrap: "wrap",
          }}
        >
          <motion.a
            href="#"
            whileHover={{ scale: 1.04 }}
            transition={{ type: "spring", stiffness: 340, damping: 22 }}
            style={{
              fontFamily: POPPINS,
              fontWeight: 500,
              fontSize: 16,
              color: "#fff",
              background: APPLE_BLUE,
              borderRadius: 18,
              padding: "12px 32px",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            Tell My Story
          </motion.a>
          <motion.a
            href="#"
            whileHover={{ scale: 1.04 }}
            transition={{ type: "spring", stiffness: 340, damping: 22 }}
            style={{
              fontFamily: POPPINS,
              fontWeight: 500,
              fontSize: 16,
              color: APPLE_BLUE,
              background: imageBg ? "#ffffff" : "transparent",
              border: imageBg ? "none" : `2px solid ${APPLE_BLUE}`,
              borderRadius: 18,
              padding: "12px 32px",
              textDecoration: "none",
              display: "inline-flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            Gift MyStory
          </motion.a>
        </motion.div>
      </div>

    </section>
  );
}

// ─── Story Cards ──────────────────────────────────────────────────────────────
const PORTRAIT_CARDS = [
  {
    name: "Anthony Callister",
    img: "/Anthony Callister.png",
    desc: "Retired naval officer, father of four",
  },
  {
    name: "Brad Richards",
    img: "/Brad Richards.png",
    desc: "Entrepreneur, wilderness guide",
  },
  {
    name: "Elizabeth Rogers",
    img: "/Elizabeth Rogers.png",
    desc: "Educator, community founder",
  },
  {
    name: "Fernando Montojo",
    img: "/Fernando Montojo.png",
    desc: "Architect, jazz musician",
  },
  {
    name: "Kate McKenna",
    img: "/Kate McKenna.png",
    desc: "Nurse, mother, traveler",
  },
  {
    name: "Linda Wang",
    img: "/Linda Wang.png",
    desc: "Chef, immigration story",
  },
  {
    name: "Richard Crain",
    img: "/Richard Crain.png",
    desc: "Veteran, storyteller",
  },
  {
    name: "Sylvia Johnson",
    img: "/Sylvia Johnson.png",
    desc: "Artist, grandmother of nine",
  },
];

// 2:3 ratio
const CARD_W = 290;
const CARD_H = 435;
const CARD_GAP = 20;

interface ModalProps {
  person: (typeof PORTRAIT_CARDS)[number] | null;
  onClose: () => void;
}

function VideoModal({ person, onClose }: ModalProps) {
  if (!person) return null;
  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        onClick={onClose}
        style={{
          position: "fixed",
          inset: 0,
          background: "rgba(0,0,0,0.7)",
          zIndex: 500,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
        }}
      >
        <motion.div
          initial={{ scale: 0.92, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          exit={{ scale: 0.92, opacity: 0 }}
          onClick={(e) => e.stopPropagation()}
          style={{
            background: "#1a1a1a",
            borderRadius: 24,
            padding: 32,
            width: "min(540px, 90vw)",
          }}
        >
          <div
            style={{
              background: "#2a2a2a",
              borderRadius: 16,
              aspectRatio: "16/9",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <div
              style={{
                width: 64,
                height: 64,
                background: "rgba(255,255,255,0.15)",
                borderRadius: "50%",
                display: "flex",
                alignItems: "center",
                justifyContent: "center",
              }}
            >
              <Play size={28} color="#fff" fill="#fff" />
            </div>
          </div>
          <p
            style={{
              fontFamily: SERIF,
              fontSize: 22,
              color: "#fff",
              marginTop: 20,
              textAlign: "center",
            }}
          >
            {person.name}
          </p>
          <p
            style={{
              fontFamily: POPPINS,
              fontWeight: 300,
              fontSize: 13,
              color: "rgba(255,255,255,0.5)",
              textAlign: "center",
              marginTop: 4,
            }}
          >
            {person.desc}
          </p>
          <button
            onClick={onClose}
            style={{
              display: "block",
              margin: "24px auto 0",
              fontFamily: POPPINS,
              fontWeight: 500,
              fontSize: 14,
              color: "#fff",
              background: APPLE_BLUE,
              border: "none",
              borderRadius: 9999,
              padding: "10px 28px",
              cursor: "pointer",
            }}
          >
            Close
          </button>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}

function StoryCards({
  visible,
  heroVariant,
}: {
  visible: boolean;
  heroVariant: string;
}) {
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [modalPerson, setModalPerson] = useState<
    (typeof PORTRAIT_CARDS)[number] | null
  >(null);
  const allCards = [...PORTRAIT_CARDS, ...PORTRAIT_CARDS];
  const loopDist = PORTRAIT_CARDS.length * (CARD_W + CARD_GAP);

  return (
    <motion.section
      initial={{ opacity: 0, y: 80 }}
      animate={visible ? { opacity: 1, y: 0 } : { opacity: 0, y: 80 }}
      transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
      style={{
        background: heroVariant === "B" ? "#fff" : "transparent",
        paddingBottom: heroVariant === "A" ? 80 : 0,
        overflow: "hidden",
        // B: 20px gap below hero; C: overlaps hero image; A: overlap
        marginTop: heroVariant === "B" ? 0 : heroVariant === "C" ? "calc(-30vh - 380px)" : -160,
        position: "relative",
        zIndex: 2,
      }}
    >
      <motion.div
        style={{ display: "flex", gap: CARD_GAP, width: "max-content" }}
        animate={{ x: [0, -loopDist] }}
        transition={{ duration: 50, ease: "linear", repeat: Infinity }}
      >
        {allCards.map((card, i) => {
          const isHovered = hoveredIdx === i;
          return (
            <div
              key={`${card.name}-${i}`}
              onClick={() => setModalPerson(card)}
              onMouseEnter={() => setHoveredIdx(i)}
              onMouseLeave={() => setHoveredIdx(null)}
              style={{
                position: "relative",
                width: CARD_W,
                height: CARD_H,
                borderRadius: 24,
                overflow: "hidden",
                cursor: "pointer",
                flexShrink: 0,
              }}
            >
              <Image
                src={card.img}
                alt={card.name}
                fill
                style={{
                  objectFit: "cover",
                  filter: isHovered ? "blur(4px)" : "none",
                  transition: "filter 0.3s ease",
                }}
                sizes={`${CARD_W}px`}
              />
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "linear-gradient(to top, rgba(0,0,0,0.75) 0%, rgba(0,0,0,0) 50%)",
                  borderRadius: 24,
                }}
              />
              {/* Default: name + desc */}
              <div
                style={{
                  position: "absolute",
                  bottom: 18,
                  left: 0,
                  right: 0,
                  textAlign: "center",
                  opacity: isHovered ? 0 : 1,
                  transition: "opacity 0.25s ease",
                }}
              >
                <p
                  style={{
                    fontFamily: SERIF,
                    color: "#fff",
                    fontSize: 16,
                    lineHeight: 1.2,
                  }}
                >
                  {card.name.split(" ")[0]}
                  <br />
                  {card.name.split(" ").slice(1).join(" ")}
                </p>
                <p
                  style={{
                    fontFamily: POPPINS,
                    fontWeight: 300,
                    color: "rgba(255,255,255,0.7)",
                    fontSize: 11,
                    marginTop: 4,
                  }}
                >
                  {card.desc}
                </p>
              </div>
              {/* Hover: member label */}
              <div
                style={{
                  position: "absolute",
                  inset: 0,
                  display: "flex",
                  flexDirection: "column",
                  alignItems: "center",
                  justifyContent: "center",
                  opacity: isHovered ? 1 : 0,
                  transition: "opacity 0.25s ease",
                }}
              >
                <p style={{ fontFamily: SERIF, color: "#fff", fontSize: 18 }}>
                  {card.name}
                </p>
                <p
                  style={{
                    fontFamily: POPPINS,
                    fontWeight: 300,
                    color: "rgba(255,255,255,0.7)",
                    fontSize: 12,
                    marginTop: 4,
                  }}
                >
                  MyStory Member
                </p>
              </div>
            </div>
          );
        })}
      </motion.div>

      <VideoModal person={modalPerson} onClose={() => setModalPerson(null)} />
    </motion.section>
  );
}

// ─── Value Pillars ────────────────────────────────────────────────────────────
const VALUE_CARDS: Array<{
  num: string;
  headline: React.ReactNode;
  body: string;
}> = [
  {
    num: "01",
    headline: (
      <>
        The only medium
        <br />
        that captures the <em>whole</em> person.
      </>
    ),
    body: "A book tells people what you did. Video shows them who you were. The way your eyes change when you talk about something you love. The pause before you say something true. The laugh that comes out before you can stop it. These things disappear in text. In video, they live forever.",
  },
  {
    num: "02",
    headline: (
      <>
        Imagine the world&apos;s best biographer&hellip;
        <br />
        who already knows you
      </>
    ),
    body: "Built on deep research into what makes a life story worth watching — and shaped around you before your first session ever begins. Your biographer already knows the people who matter to you, where you've lived, and the chapters that define you. No script, no preparation. All you do is press start. We do the rest.",
  },
  {
    num: "03",
    headline: (
      <>
        Your story has layers.
        <br />
        Now it can live that way.
      </>
    ),
    body: "Some memories are for everyone. Some are just for certain people. Some are just for you. MyStory lets you control who sees what — at the story level. Shareable by choice. Protected by default.",
  },
];

function ValuePillarsA() {
  return (
    <div
      style={{
        display: "grid",
        gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
        gap: 24,
      }}
    >
      {VALUE_CARDS.map((card, i) => (
        <FadeUp key={card.num} delay={i * 0.15}>
          <div
            style={{
              background: "#fff",
              borderRadius: 24,
              border: "1px solid #f3f4f6",
              boxShadow: "0 1px 4px rgba(0,0,0,0.04)",
              padding: 40,
            }}
          >
            <p
              style={{
                fontFamily: POPPINS,
                fontWeight: 300,
                fontSize: 13,
                color: "#d1d5db",
                marginBottom: 16,
              }}
            >
              {card.num}
            </p>
            <h3
              style={{
                fontFamily: SERIF,
                fontWeight: 400,
                fontSize: 22,
                color: DARK,
                lineHeight: 1.3,
                margin: 0,
              }}
            >
              {card.headline}
            </h3>
            <p
              style={{
                fontFamily: POPPINS,
                fontWeight: 300,
                fontSize: 15,
                color: "#6b7280",
                lineHeight: 1.7,
                marginTop: 16,
              }}
            >
              {card.body}
            </p>
          </div>
        </FadeUp>
      ))}
    </div>
  );
}

// Per-row layout config
const PILLAR_ROW_CFG = [
  { imageLeft: true,  imgAspect: "3 / 4", imgWidthPct: 44 },
  { imageLeft: false, imgAspect: "3 / 4", imgWidthPct: 44 },
  { imageLeft: true,  imgAspect: "3 / 4", imgWidthPct: 44 },
] as const;

// ── Easing helpers for scroll-driven chapter transitions ─────────────────────
function easeInOut(t: number): number {
  return t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2;
}
function linearEase(t: number): number {
  return t;
}

function ValuePillarsScrollB() {
  const containerRef = useRef<HTMLDivElement>(null);
  const [vp, setVp] = useState<{ w: number; h: number }>({ w: 1200, h: 800 });

  useEffect(() => {
    const update = () => setVp({ w: window.innerWidth, h: window.innerHeight });
    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, []);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start start", "end end"],
  });

  // ── Lerp-smoothed scroll progress ──────────────────────────────────────────
  const smoothProgress = useMotionValue(0);
  useEffect(() => {
    let rafId: number;
    const tick = () => {
      const raw = scrollYProgress.get();
      const cur = smoothProgress.get();
      smoothProgress.set(cur + (raw - cur) * 0.08);
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [scrollYProgress, smoothProgress]);

  // ── sp: delayed progress for images ────────────────────────────────────────
  const INTRO_DELAY = 0.07;
  const sp = useTransform(smoothProgress, [0, INTRO_DELAY, 1], [0, 0, 1]);

  // ── Layout ────────────────────────────────────────────────────────────────
  // mainH derived so top gap == bottom gap: mainH = 2*mainBottomY − vp.h
  const NAV_BOTTOM  = 80;
  const mainW       = Math.min(vp.w * 0.44, 600);
  const mainH_base  = mainW * 1.12;
  const mainBottomY = (vp.h + mainH_base + NAV_BOTTOM) / 2;
  const mainH       = 2 * mainBottomY - vp.h;
  const mainX       = (vp.w - mainW) / 2;
  const mainY       = mainBottomY - mainH;

  const seedW = 16;
  const seedH = 16;

  // Top-left thumbnail — matches center image aspect ratio, top aligns with center image
  const thumbW = 110;
  const thumbH = Math.round(thumbW * mainH / mainW);
  const thumbX = mainX - thumbW - 24;
  const thumbY = mainY;

  // Bottom-right thumbnail — same aspect, same bottom anchor as center image
  const nextW          = thumbW;
  const nextH          = thumbH;
  const nextX          = mainX + mainW + 24;
  const nextBottomEdge = mainBottomY;
  const nextY          = nextBottomEdge - nextH;
  const nextRightEdge  = nextX + nextW;
  const nextSeedX      = nextRightEdge - seedW;
  const nextSeedY      = nextBottomEdge - seedH;

  const descX    = mainX + mainW + 40;
  const descTopY = mainY + mainH / 2 - 120;
  const descW    = Math.min(340, Math.max(200, vp.w - descX - 50));

  // ── Headline: fontSize grows scroll-tied; retreats upward as ch1 approaches ─
  // Full font size computed from viewport (mirrors clamp(3rem, 6vw, 5rem) at 16px base)
  const fullFontSizePx = Math.min(Math.max(vp.w * 0.06, 48), 80);
  const hlFontSize = useTransform(
    smoothProgress,
    [0, INTRO_DELAY],
    [fullFontSizePx * 0.38, fullFontSizePx],
    { ease: easeInOut },
  );
  // Estimate headline bottom at full size: paddingTop + ~2.6 line-heights
  const hlBottomEst = 48 + fullFontSizePx * 1.15 * 2.6;
  const rawExitSp   = (mainBottomY - seedH - hlBottomEst) / (mainH - seedH) * 0.22;
  const exitSp      = Math.max(0.04, Math.min(0.20, rawExitSp));
  const exitSpEnd   = Math.min(exitSp + 0.08, 0.22);
  const hlY     = useTransform(sp, [exitSp, exitSpEnd], [0,   -72]);
  const hlScale = useTransform(sp, [exitSp, exitSpEnd], [1, 0.88]);
  const hlOp    = useTransform(sp, [exitSp, exitSpEnd], [1,     0]);

  // ── Ease arrays ─────────────────────────────────────────────────────────────
  const ease6: Array<(t: number) => number> =
    [easeInOut, linearEase, easeInOut, linearEase, easeInOut];
  const ease3: Array<(t: number) => number> =
    [easeInOut, linearEase, easeInOut];

  // ── Ch1 image ────────────────────────────────────────────────────────────────
  // A [0.00→0.22]: seed→center, hold [0.22→0.28]
  // B [0.28→0.47]: center→thumb (ch2 starts at 0.26; 2% gap), hold [0.47→0.59]
  // C [0.59→0.72]: thumb→zero
  const ch1X  = useTransform(sp,
    [0,                    0.22,  0.28,  0.47,   0.59,   0.72],
    [vp.w / 2 - seedW / 2, mainX, mainX, thumbX, thumbX, thumbX - 20],
    { ease: ease6 });
  const ch1Y  = useTransform(sp,
    [0,                   0.22,  0.28,  0.47,   0.59,   0.72],
    [mainBottomY - seedH, mainY, mainY, thumbY, thumbY, thumbY - 15],
    { ease: ease6 });
  const ch1W  = useTransform(sp,
    [0,     0.22,  0.28,  0.47,   0.59,  0.72],
    [seedW, mainW, mainW, thumbW, thumbW, 0],
    { ease: ease6 });
  const ch1H  = useTransform(sp,
    [0,     0.22,  0.28,  0.47,   0.59,  0.72],
    [seedH, mainH, mainH, thumbH, thumbH, 0],
    { ease: ease6 });
  const ch1R  = useTransform(sp,
    [0, 0.22, 0.28, 0.47, 0.59, 0.72],
    [4, 20,   20,   16,   16,   8],
    { ease: ease6 });
  const ch1Op = useTransform(sp, [0, 0.02], [0, 1]);

  // ── Ch2 image ────────────────────────────────────────────────────────────────
  // seed→thumb [0.13→0.22], hold [0.22→0.26]
  // thumb→center [0.26→0.52], hold [0.52→0.58]
  // center→thumb [0.58→0.77]  ← mirrors ch1→ch2: 2% after ch3 starts at 0.56, 19% range
  const ch2X  = useTransform(sp,
    [0.13,      0.22,  0.26,  0.52,  0.58,  0.77],
    [nextSeedX, nextX, nextX, mainX, mainX, thumbX],
    { ease: ease6 });
  const ch2Y  = useTransform(sp,
    [0.13,      0.22,  0.26,  0.52,  0.58,  0.77],
    [nextSeedY, nextY, nextY, mainY, mainY, thumbY],
    { ease: ease6 });
  const ch2W  = useTransform(sp,
    [0.13,  0.22,  0.26,  0.52,  0.58,  0.77],
    [seedW, nextW, nextW, mainW, mainW, thumbW],
    { ease: ease6 });
  const ch2H  = useTransform(sp,
    [0.13,  0.22,  0.26,  0.52,  0.58,  0.77],
    [seedH, nextH, nextH, mainH, mainH, thumbH],
    { ease: ease6 });
  const ch2R  = useTransform(sp,
    [0.13, 0.22, 0.26, 0.52, 0.58, 0.77],
    [4,    16,   16,   20,   20,   16],
    { ease: ease6 });
  const ch2Op = useTransform(sp, [0.11, 0.13], [0, 1]);

  // ── Ch3 image ────────────────────────────────────────────────────────────────
  // seed→thumb [0.42→0.52], hold [0.52→0.56], thumb→center [0.56→0.82]
  const ch3X  = useTransform(sp,
    [0.42,      0.52,  0.56,  0.82],
    [nextSeedX, nextX, nextX, mainX],
    { ease: ease3 });
  const ch3Y  = useTransform(sp,
    [0.42,      0.52,  0.56,  0.82],
    [nextSeedY, nextY, nextY, mainY],
    { ease: ease3 });
  const ch3W  = useTransform(sp,
    [0.42,  0.52,  0.56,  0.82],
    [seedW, nextW, nextW, mainW],
    { ease: ease3 });
  const ch3H  = useTransform(sp,
    [0.42,  0.52,  0.56,  0.82],
    [seedH, nextH, nextH, mainH],
    { ease: ease3 });
  const ch3R  = useTransform(sp, [0.42, 0.52, 0.56, 0.82], [4, 16, 16, 20],
    { ease: ease3 });
  const ch3Op = useTransform(sp, [0.40, 0.44], [0, 1]);

  // ── Inner parallax scale ─────────────────────────────────────────────────────
  const ch1Inner = useTransform(sp, [0,    0.28], [1.0, 1.08]);
  const ch2Inner = useTransform(sp, [0.26, 0.58], [1.0, 1.08]);
  const ch3Inner = useTransform(sp, [0.56, 1.0],  [1.0, 1.08]);

  // ── Descriptions ──────────────────────────────────────────────────────────────
  const ch1DescOp = useTransform(sp, [0.20, 0.22, 0.28, 0.31], [0, 1, 1, 0]);
  const ch2DescOp = useTransform(sp, [0.50, 0.52, 0.58, 0.61], [0, 1, 1, 0]);
  const ch3DescOp = useTransform(sp, [0.73, 0.77],              [0, 1]);

  // Staggered title/body entrance
  const ch1TitleY = useTransform(sp, [0.20, 0.22],  [14, 0]);
  const ch1BodyY  = useTransform(sp, [0.21, 0.235], [20, 0]);
  const ch2TitleY = useTransform(sp, [0.50, 0.52],  [14, 0]);
  const ch2BodyY  = useTransform(sp, [0.51, 0.535], [20, 0]);
  const ch3TitleY = useTransform(sp, [0.73, 0.77],  [14, 0]);
  const ch3BodyY  = useTransform(sp, [0.74, 0.785], [20, 0]);

  const cardHlStyle: React.CSSProperties = {
    fontFamily: SERIF,
    fontWeight: 400,
    fontSize: "clamp(18px, 1.8vw, 24px)",
    color: DARK,
    lineHeight: 1.25,
    margin: 0,
    marginBottom: 12,
  };
  const bodyStyle: React.CSSProperties = {
    fontFamily: POPPINS,
    fontWeight: 300,
    fontSize: "clamp(13px, 1.05vw, 15px)",
    color: "#6b7280",
    lineHeight: 1.65,
    margin: 0,
  };

  const renderDesc = (
    idx: number,
    containerOp: MotionValue<number>,
    titleY: MotionValue<number>,
    bodyY: MotionValue<number>,
  ) => (
    <motion.div
      style={{
        position: "absolute",
        left: descX,
        top: descTopY,
        width: descW,
        opacity: containerOp,
        pointerEvents: "none",
      }}
    >
      <motion.h3 style={{ ...cardHlStyle, y: titleY }}>{VALUE_CARDS[idx].headline}</motion.h3>
      <motion.p  style={{ ...bodyStyle,   y: bodyY  }}>{VALUE_CARDS[idx].body}</motion.p>
    </motion.div>
  );

  // ── Image renderer with inner parallax container ──────────────────────────
  const renderImage = (
    x: MotionValue<number>, y: MotionValue<number>,
    w: MotionValue<number>, h: MotionValue<number>,
    r: MotionValue<number>, op: MotionValue<number>,
    innerScale: MotionValue<number>,
    bg: string,
  ) => (
    <motion.div
      style={{
        position: "absolute",
        left: x, top: y, width: w, height: h,
        borderRadius: r, opacity: op,
        overflow: "hidden",
      }}
    >
      <motion.div
        style={{
          width: "100%",
          height: "100%",
          background: bg,
          scale: innerScale,
          transformOrigin: "center center",
        }}
      />
    </motion.div>
  );

  return (
    <div ref={containerRef} style={{ height: "400vh" }}>
      <div
        style={{
          position: "sticky",
          top: 0,
          height: "100vh",
          overflow: "hidden",
          background: "#FAF8F5",
        }}
      >
        {/* ── Headline: in normal flow, fontSize grows with scroll, retreats upward ── */}
        <motion.div
          style={{
            paddingTop: 48,
            textAlign: "center",
            transformOrigin: "center top",
            y: hlY,
            scale: hlScale,
            opacity: hlOp,
            pointerEvents: "none",
          }}
        >
          <motion.h2
            style={{
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: hlFontSize,
              color: DARK,
              margin: 0,
              lineHeight: 1.15,
              textAlign: "center",
              padding: "0 80px",
            }}
          >
            Every life deserves to be remembered this way.
          </motion.h2>
        </motion.div>

        {/* ── Images with inner parallax zoom ── */}
        {renderImage(
          ch1X, ch1Y, ch1W, ch1H, ch1R, ch1Op, ch1Inner,
          "radial-gradient(ellipse at 40% 35%, #ddd 0%, #aaa 100%)",
        )}
        {renderImage(
          ch2X, ch2Y, ch2W, ch2H, ch2R, ch2Op, ch2Inner,
          "radial-gradient(ellipse at 40% 35%, #d0d0d0 0%, #9e9e9e 100%)",
        )}
        {renderImage(
          ch3X, ch3Y, ch3W, ch3H, ch3R, ch3Op, ch3Inner,
          "radial-gradient(ellipse at 40% 35%, #c8c8c8 0%, #949494 100%)",
        )}

        {/* ── Descriptions ── */}
        {renderDesc(0, ch1DescOp, ch1TitleY, ch1BodyY)}
        {renderDesc(1, ch2DescOp, ch2TitleY, ch2BodyY)}
        {renderDesc(2, ch3DescOp, ch3TitleY, ch3BodyY)}
      </div>
    </div>
  );
}

function ValuePillarsC() {
  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 80, maxWidth: 860, margin: "0 auto" }}>
      {VALUE_CARDS.map((card, i) => {
        const { imageLeft, imgAspect, imgWidthPct } = PILLAR_ROW_CFG[i];
        const imgSlideX = imageLeft ? -48 : 48;
        return (
          <div
            key={String(i)}
            style={{
              display: "flex",
              alignItems: "center",
              gap: 60,
              flexDirection: imageLeft ? "row" : "row-reverse",
            }}
          >
            {/* Image — slides in from its side */}
            <motion.div
              initial={{ opacity: 0, x: imgSlideX }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.85, ease: [0.16, 1, 0.3, 1] }}
              style={{
                width: `${imgWidthPct}%`,
                aspectRatio: imgAspect,
                background: "#d5d5d5",
                borderRadius: 20,
                flexShrink: 0,
              }}
            />
            {/* Text — title then body, staggered */}
            <div style={{ flex: 1, minWidth: 0, maxWidth: 420 }}>
              <motion.h3
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: 0.18, ease: "easeOut" }}
                style={{
                  fontFamily: POPPINS,
                  fontWeight: 600,
                  fontSize: "clamp(22px, 2.4vw, 30px)",
                  color: "#1f2937",
                  lineHeight: 1.3,
                  margin: 0,
                }}
              >
                {card.headline}
              </motion.h3>
              <motion.p
                initial={{ opacity: 0, y: 14 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6, delay: 0.32, ease: "easeOut" }}
                style={{
                  fontFamily: POPPINS,
                  fontWeight: 300,
                  fontSize: "clamp(15px, 1.4vw, 18px)",
                  color: "#6b7280",
                  lineHeight: 1.65,
                  marginTop: 14,
                }}
              >
                {card.body}
              </motion.p>
            </div>
          </div>
        );
      })}
    </div>
  );
}

function ValuePillars({
  variant,
  onVariantChange,
}: {
  variant: string;
  onVariantChange: (v: string) => void;
}) {
  if (variant === "B") {
    return (
      <section id="mission" style={{ position: "relative" }}>
        <StickyDevToggle value={variant} onChange={onVariantChange} options={["A", "B", "C"]} />
        <ValuePillarsScrollB />
      </section>
    );
  }
  return (
    <section
      id="mission"
      style={{ background: "#fff", padding: "224px 32px 128px", position: "relative" }}
    >
      <StickyDevToggle value={variant} onChange={onVariantChange} options={["A", "B", "C"]} />
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        {variant === "C" ? <ValuePillarsC /> : <ValuePillarsA />}
      </div>
    </section>
  );
}

// ─── How It Works ─────────────────────────────────────────────────────────────
const HOW_TELL = [
  {
    step: "01",
    title: "Map your life",
    body: "Answer a few questions and watch your life take shape — the places, the people, the chapters that defined you. We build a portrait of you before we ask you a single question.",
  },
  {
    step: "02",
    title: "Choose your biographer",
    body: "Select an interviewer whose style fits yours. Warm and unhurried, or sharp and focused. They've studied your life. They're ready to go deep.",
  },
  {
    step: "03",
    title: "Just talk",
    body: "No notes. No preparation. Guided video sessions that feel like the best conversation you've ever had. Your interviewer knows where to go — and when to follow.",
  },
  {
    step: "04",
    title: "Watch it come together",
    body: "After every session, your archive grows. Story clips are extracted. Your personal life map deepens. Share moments with family in real time — long before the final story is told.",
  },
  {
    step: "05",
    title: "A story that outlasts you",
    body: "When you're ready, your sessions become a cinematic life movie — permanently preserved, easily shareable, and waiting for every person who will ever want to know you.",
  },
];

const HOW_GIFT = [
  {
    step: "01",
    title: "Set up their story",
    body: "Enter their name, add a personal message, and optionally upload a photo. Takes two minutes. Means everything.",
  },
  {
    step: "02",
    title: "Choose how involved you want to be",
    body: "Want to sit with them for their first session? Manage their account if they need support? Or simply send the gift and let them begin on their own. The choice is yours.",
  },
  {
    step: "03",
    title: "They receive something beautiful",
    body: "A personalized gift invitation with everything they need to begin. No confusion. No setup. Just the feeling of being seen, celebrated, and worth remembering.",
  },
  {
    step: "04",
    title: "Their story unfolds. You get a front-row seat.",
    body: "As they complete sessions, their archive grows. Watch their stories appear, react to moments, and share clips with the rest of the family — in real time.",
  },
  {
    step: "05",
    title: "A gift that compounds over time",
    body: "Most gifts are forgotten within a year. This one grows. Every session they complete adds to something your whole family will return to for the rest of their lives — and beyond.",
  },
];

function HowItWorksListA({ mode }: { mode: "tell" | "gift" }) {
  const steps = mode === "tell" ? HOW_TELL : HOW_GIFT;
  const n = steps.length;

  // Refs point directly to each node dot for precise measurement
  const nodeRefs = useRef<(HTMLDivElement | null)[]>([]);
  // Wrapper containing ALL steps — line spans first-to-last node
  const lineWrapRef = useRef<HTMLDivElement>(null);
  // Step 5 — scroll-tied image growth
  const step5Ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress: step5Progress } = useScroll({
    target: step5Ref,
    offset: ["start end", "end center"],
  });
  // Track viewport width for proportional pixel-based animation (no vw string interpolation issues)
  const [vpWidth, setVpWidth] = useState<number>(1200);
  useEffect(() => {
    setVpWidth(window.innerWidth);
    const onResize = () => setVpWidth(window.innerWidth);
    window.addEventListener("resize", onResize);
    return () => window.removeEventListener("resize", onResize);
  }, []);
  const imgMaxW = vpWidth * 0.9;
  const imgMaxH = imgMaxW * (9 / 16);
  const imgStartW = imgMaxW * 0.3;
  const imgStartH = imgMaxH * 0.3;
  const step5Width = useTransform(step5Progress, [0, 0.55], [imgStartW, imgMaxW]);
  const step5Height = useTransform(step5Progress, [0, 0.55], [imgStartH, imgMaxH]);
  const step5Opacity = useTransform(step5Progress, [0, 0.2], [0.35, 1]);

  const [nodeActive, setNodeActive] = useState<boolean[]>([true, ...new Array(n - 1).fill(false)]);
  const [lineTop, setLineTop] = useState(0);
  const [lineBottom, setLineBottom] = useState(0);
  const [lineMeasured, setLineMeasured] = useState(false);

  const currentNode = nodeActive.reduce((acc, active, i) => (active ? i : acc), 0);
  const lineProgress = n > 1 ? currentNode / (n - 1) : 1;

  const DOT = 12;
  const ACTIVE_DOT = 16;
  const LINE_W = 4;
  const IMG_BORDER_RADIUS = 16;

  // Measure from first dot center → last dot center
  const measureLine = useCallback(() => {
    const wrap = lineWrapRef.current;
    const first = nodeRefs.current[0];
    const last = nodeRefs.current[n - 1];
    if (!wrap || !first || !last) return;
    const wr = wrap.getBoundingClientRect();
    const fr = first.getBoundingClientRect();
    const lr = last.getBoundingClientRect();
    setLineTop(fr.top + fr.height / 2 - wr.top);
    setLineBottom(wr.bottom - (lr.top + lr.height / 2));
    setLineMeasured(true);
  }, [n]);

  useEffect(() => {
    // Small delay to allow layout to settle
    const id = setTimeout(measureLine, 100);
    window.addEventListener("resize", measureLine);
    return () => {
      clearTimeout(id);
      window.removeEventListener("resize", measureLine);
    };
  }, [mode, measureLine]);

  // Per-node IntersectionObserver — fires when dot crosses 55% from top of viewport
  useEffect(() => {
    setNodeActive([true, ...new Array(n - 1).fill(false)]);
    setLineMeasured(false);
    const observers: IntersectionObserver[] = [];

    steps.forEach((_, i) => {
      const el = nodeRefs.current[i];
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setNodeActive(prev => {
              const next = [...prev];
              next[i] = true;
              next[0] = true;
              return next;
            });
          } else if (i > 0 && entry.boundingClientRect.top > 0) {
            setNodeActive(prev => {
              const next = [...prev];
              next[i] = false;
              return next;
            });
          }
        },
        { rootMargin: "0px 0px -25% 0px", threshold: 0 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    // Re-measure after observers are set and a frame has painted
    const id = setTimeout(measureLine, 200);
    return () => {
      observers.forEach(o => o.disconnect());
      clearTimeout(id);
    };
  }, [mode, n, steps, measureLine]);

  return (
    <div style={{ maxWidth: 960, margin: "0 auto" }}>
      <AnimatePresence mode="wait">
        <motion.div key={mode} exit={{ opacity: 0 }}>
          {/* ALL steps inside lineWrapRef — line spans node 0 → node n-1 */}
          <div ref={lineWrapRef} style={{ position: "relative" }}>
            {/* Gray track line */}
            {lineMeasured && (
              <div
                style={{
                  position: "absolute",
                  left: "50%",
                  top: lineTop,
                  bottom: lineBottom,
                  width: LINE_W,
                  transform: "translateX(-50%)",
                  background: "#e5e7eb",
                  borderRadius: 9999,
                  zIndex: 0,
                  pointerEvents: "none",
                }}
              >
                {/* Blue progress fill */}
                <motion.div
                  style={{
                    position: "absolute",
                    top: 0,
                    left: 0,
                    right: 0,
                    background: APPLE_BLUE,
                    borderRadius: 9999,
                  }}
                  animate={{ height: `${lineProgress * 100}%` }}
                  transition={{ duration: 0.45, ease: "easeOut" }}
                />
              </div>
            )}

            {steps.map((s, i) => {
              const isTextLeft = i % 2 === 0;
              const isLast = i === n - 1;
              const active = nodeActive[i];
              const isCurrent = currentNode === i;
              // Image side: even steps have image on right, odd on left
              const imgOnRight = isTextLeft; // true → transformOrigin "left center"; false → "right center"
              void imgOnRight;

              return (
                <div
                  key={s.step}
                  style={{ paddingBottom: isLast ? 0 : 96 }}
                >
                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "1fr auto 1fr",
                      gap: "0 48px",
                      alignItems: "flex-start",
                    }}
                  >
                    {/* LEFT column */}
                    <div style={{ display: "flex", justifyContent: "flex-end" }}>
                      {isLast ? (
                        <div />
                      ) : isTextLeft ? (
                        <div style={{ maxWidth: 340, textAlign: "right" }}>
                          <motion.h4
                            animate={{ opacity: active ? 1 : 0.35 }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            style={{ fontFamily: POPPINS, fontWeight: 500, fontSize: "clamp(22px, 2.8vw, 34px)", color: DARK, margin: 0, lineHeight: 1.2 }}
                          >
                            {s.title}
                          </motion.h4>
                          <motion.p
                            animate={{ opacity: active ? 1 : 0.35 }}
                            transition={{ duration: 0.5, delay: active ? 0.2 : 0, ease: "easeOut" }}
                            style={{ fontFamily: POPPINS, fontWeight: 300, fontSize: "clamp(14px, 1.2vw, 17px)", color: "#6b7280", lineHeight: 1.7, marginTop: 12 }}
                          >
                            {s.body}
                          </motion.p>
                        </div>
                      ) : (
                        // Left-side image — grows leftward from timeline
                        <motion.div
                          animate={{ scaleX: active ? 1 : 0.45, opacity: active ? 1 : 0.35 }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                          style={{
                            width: "min(440px, 100%)",
                            aspectRatio: "4 / 3",
                            background: "#f3f4f6",
                            borderRadius: IMG_BORDER_RADIUS,
                            flexShrink: 0,
                            transformOrigin: "right center",
                          }}
                        />
                      )}
                    </div>

                    {/* CENTER — node dot; ref directly on dot for precise line measurement */}
                    <div style={{ display: "flex", justifyContent: "center", position: "relative", zIndex: 1, paddingTop: 10 }}>
                      <motion.div
                        ref={(el: HTMLDivElement | null) => { nodeRefs.current[i] = el; }}
                        animate={{
                          width: isCurrent ? ACTIVE_DOT : DOT,
                          height: isCurrent ? ACTIVE_DOT : DOT,
                          background: active ? APPLE_BLUE : "#d1d5db",
                          boxShadow: isCurrent
                            ? `0 0 10px ${APPLE_BLUE}, 0 0 24px ${APPLE_BLUE}60`
                            : "none",
                        }}
                        transition={{ duration: 0.3 }}
                        style={{ borderRadius: "50%", flexShrink: 0 }}
                      />
                    </div>

                    {/* RIGHT column */}
                    <div>
                      {isLast ? (
                        <div />
                      ) : !isTextLeft ? (
                        <div style={{ maxWidth: 340 }}>
                          <motion.h4
                            animate={{ opacity: active ? 1 : 0.35 }}
                            transition={{ duration: 0.5, ease: "easeOut" }}
                            style={{ fontFamily: POPPINS, fontWeight: 500, fontSize: "clamp(22px, 2.8vw, 34px)", color: DARK, margin: 0, lineHeight: 1.2 }}
                          >
                            {s.title}
                          </motion.h4>
                          <motion.p
                            animate={{ opacity: active ? 1 : 0.35 }}
                            transition={{ duration: 0.5, delay: active ? 0.2 : 0, ease: "easeOut" }}
                            style={{ fontFamily: POPPINS, fontWeight: 300, fontSize: "clamp(14px, 1.2vw, 17px)", color: "#6b7280", lineHeight: 1.7, marginTop: 12 }}
                          >
                            {s.body}
                          </motion.p>
                        </div>
                      ) : (
                        // Right-side image — grows rightward from timeline
                        <motion.div
                          animate={{ scaleX: active ? 1 : 0.45, opacity: active ? 1 : 0.35 }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                          style={{
                            width: "min(440px, 100%)",
                            aspectRatio: "4 / 3",
                            background: "#f3f4f6",
                            borderRadius: IMG_BORDER_RADIUS,
                            transformOrigin: "left center",
                          }}
                        />
                      )}
                    </div>
                  </div>

                  {/* Last step: centered title + body + scroll-tied wide image */}
                  {isLast && (
                    <div ref={step5Ref} style={{ minHeight: "120vh" }}>
                      <div style={{ textAlign: "center", maxWidth: 600, margin: "0 auto", paddingTop: 24 }}>
                        <motion.h4
                          animate={{ opacity: active ? 1 : 0.35 }}
                          transition={{ duration: 0.5, ease: "easeOut" }}
                          style={{ fontFamily: POPPINS, fontWeight: 500, fontSize: "clamp(22px, 2.8vw, 34px)", color: DARK, margin: 0, lineHeight: 1.2 }}
                        >
                          {s.title}
                        </motion.h4>
                        <motion.p
                          animate={{ opacity: active ? 1 : 0.35 }}
                          transition={{ duration: 0.5, delay: active ? 0.15 : 0, ease: "easeOut" }}
                          style={{ fontFamily: POPPINS, fontWeight: 300, fontSize: "clamp(14px, 1.2vw, 17px)", color: "#6b7280", lineHeight: 1.7, marginTop: 12 }}
                        >
                          {s.body}
                        </motion.p>
                      </div>
                      {/* Wide reveal image — scroll-tied layout growth, flex-centered for symmetry */}
                      <div style={{ display: "flex", justifyContent: "center", marginTop: 32 }}>
                        <motion.div
                          style={{
                            width: step5Width,
                            height: step5Height,
                            opacity: step5Opacity,
                            background: "#f3f4f6",
                            borderRadius: IMG_BORDER_RADIUS,
                            flexShrink: 0,
                          }}
                        />
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </motion.div>
      </AnimatePresence>
    </div>
  );
}

function HowItWorksCardsB({ mode }: { mode: "tell" | "gift" }) {
  const steps = mode === "tell" ? HOW_TELL : HOW_GIFT;
  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={mode}
        exit={{ opacity: 0 }}
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(5, 1fr)",
          gap: 16,
          overflowX: "auto",
          paddingBottom: 8,
        }}
      >
        {steps.map((s, i) => (
          <motion.div
            key={s.step}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35, delay: i * 0.13, ease: "easeOut" }}
            style={{
              background: "#fff",
              border: "1px solid #f3f4f6",
              borderRadius: 20,
              overflow: "hidden",
              minWidth: 220,
              display: "flex",
              flexDirection: "column",
            }}
          >
            {/* Image fills top portion */}
            <div
              style={{
                background: "#e5e7eb",
                aspectRatio: "4 / 3",
                width: "100%",
                flexShrink: 0,
              }}
            />
            {/* Text content */}
            <div style={{ padding: "20px 20px 24px" }}>
              <h4
                style={{
                  fontFamily: SERIF,
                  fontWeight: 400,
                  fontSize: 17,
                  color: DARK,
                  margin: 0,
                  lineHeight: 1.3,
                }}
              >
                {s.title}
              </h4>
              <p
                style={{
                  fontFamily: POPPINS,
                  fontWeight: 300,
                  fontSize: 13,
                  color: "#6b7280",
                  lineHeight: 1.65,
                  marginTop: 8,
                }}
              >
                {s.body}
              </p>
            </div>
          </motion.div>
        ))}
      </motion.div>
    </AnimatePresence>
  );
}

function HowItWorks({
  variant,
  onVariantChange,
}: {
  variant: string;
  onVariantChange: (v: string) => void;
}) {
  const [mode, setMode] = useState<"tell" | "gift">("tell");

  return (
    <section
      id="how-it-works"
      style={{ background: "#fff", padding: "128px 32px", position: "relative" }}
    >
      <StickyDevToggle value={variant} onChange={onVariantChange} />
      <div style={{ maxWidth: 1200, margin: "0 auto" }}>
        <FadeUp>
          <h2
            style={{
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: "clamp(36px, 5vw, 52px)",
              color: DARK,
              textAlign: "center",
              marginBottom: 80,
            }}
          >
            How it works
          </h2>
        </FadeUp>

        <FadeUp delay={0.1}>
          <div
            style={{
              display: "flex",
              justifyContent: "center",
              gap: 12,
              marginBottom: 48,
            }}
          >
            {(["tell", "gift"] as const).map((m) => (
              <button
                key={m}
                onClick={() => setMode(m)}
                style={{
                  fontFamily: POPPINS,
                  fontWeight: 400,
                  fontSize: 15,
                  border: `1.5px solid ${mode === m ? APPLE_BLUE : "#ddd"}`,
                  borderRadius: 9999,
                  padding: "10px 24px",
                  background: mode === m ? APPLE_BLUE : "transparent",
                  color: mode === m ? "#fff" : "#6b7280",
                  cursor: "pointer",
                }}
              >
                {m === "tell" ? "Tell My Story" : "Gift MyStory"}
              </button>
            ))}
          </div>
        </FadeUp>

        {variant === "A" ? (
          <HowItWorksListA mode={mode} />
        ) : (
          <HowItWorksCardsB mode={mode} />
        )}
      </div>
    </section>
  );
}

// ─── Pricing ──────────────────────────────────────────────────────────────────
const FEATURES = [
  "Unlimited guided video sessions",
  "Your personal life archive",
  "Story clips, shareable with family",
  "Your cinematic life movie",
  "Private, story-level visibility controls",
  "Accessible forever",
];

function Pricing() {
  return (
    <section id="pricing" style={{ background: "#fff", padding: "128px 32px" }}>
      <div style={{ maxWidth: 512, margin: "0 auto", textAlign: "center" }}>
        <FadeUp>
          <h2
            style={{
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: "clamp(28px, 5vw, 40px)",
              color: DARK,
              margin: 0,
            }}
          >
            One price. A lifetime of stories.
          </h2>
          <p
            style={{
              fontFamily: POPPINS,
              fontWeight: 300,
              fontSize: 16,
              color: "#9ca3af",
              marginTop: 16,
            }}
          >
            For less than the price of a flight, give yourself and others something that lasts an eternity.
          </p>
        </FadeUp>

        <FadeUp delay={0.15}>
          <div style={{ position: "relative", marginTop: 48 }}>
            {/* Animated glow — two cross-fading radial gradients */}
            <div
              style={{
                position: "absolute",
                inset: -4,
                borderRadius: 28,
                zIndex: 0,
                overflow: "hidden",
                pointerEvents: "none",
              }}
            >
              <motion.div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(ellipse at 50% 50%, rgba(0,122,255,0.55) 0%, transparent 70%)",
                  filter: "blur(24px)",
                }}
                animate={{ opacity: [0.5, 1, 0.5] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
              <motion.div
                style={{
                  position: "absolute",
                  inset: 0,
                  background:
                    "radial-gradient(ellipse at 50% 50%, rgba(139,92,246,0.55) 0%, transparent 70%)",
                  filter: "blur(24px)",
                }}
                animate={{ opacity: [1, 0.4, 1] }}
                transition={{ duration: 4, repeat: Infinity, ease: "easeInOut" }}
              />
            </div>
            {/* Card */}
            <div
              style={{
                position: "relative",
                zIndex: 1,
                background: "#fff",
                borderRadius: 24,
                border: "1px solid rgba(0,122,255,0.18)",
                padding: 48,
              }}
            >
              <p
                style={{
                  fontFamily: SERIF,
                  fontWeight: 400,
                  fontSize: 72,
                  color: DARK,
                  margin: 0,
                  lineHeight: 1,
                }}
              >
                $199
              </p>
              <p
                style={{
                  fontFamily: POPPINS,
                  fontWeight: 300,
                  fontSize: 14,
                  color: "#9ca3af",
                  marginTop: 8,
                }}
              >
                One profile. Everything you need. Yours forever.
              </p>

              <ul style={{ listStyle: "none", padding: 0, margin: "32px 0 0", textAlign: "left" }}>
                {FEATURES.map((f) => (
                  <li
                    key={f}
                    style={{
                      display: "flex",
                      alignItems: "center",
                      gap: 12,
                      marginBottom: 12,
                      fontFamily: POPPINS,
                      fontWeight: 300,
                      fontSize: 15,
                      color: "#4b5563",
                    }}
                  >
                    <span style={{ color: APPLE_BLUE, fontSize: 16, flexShrink: 0 }}>
                      ✓
                    </span>
                    {f}
                  </li>
                ))}
              </ul>

              <div
                style={{
                  display: "flex",
                  gap: 12,
                  justifyContent: "center",
                  marginTop: 40,
                  flexWrap: "wrap",
                }}
              >
                <a
                  href="#"
                  style={{
                    fontFamily: POPPINS,
                    fontWeight: 500,
                    fontSize: 15,
                    color: "#fff",
                    background: APPLE_BLUE,
                    borderRadius: 18,
                    padding: "12px 28px",
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                >
                  Tell My Story · $199
                </a>
                <a
                  href="#"
                  style={{
                    fontFamily: POPPINS,
                    fontWeight: 500,
                    fontSize: 15,
                    color: APPLE_BLUE,
                    border: `2px solid ${APPLE_BLUE}`,
                    borderRadius: 18,
                    padding: "12px 28px",
                    textDecoration: "none",
                    whiteSpace: "nowrap",
                    display: "inline-flex",
                    alignItems: "center",
                  }}
                >
                  Gift MyStory · $199
                </a>
              </div>

              <p
                style={{
                  fontFamily: POPPINS,
                  fontWeight: 300,
                  fontSize: 12,
                  color: "#9ca3af",
                  marginTop: 24,
                  lineHeight: 1.6,
                }}
              >
                $25/year after your first year — keeps your archive accessible and
                your story alive. Cancel anytime. Your stories are always yours.
              </p>
            </div>
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Objection Cards (flip-card, click-driven) ───────────────────────────────

type ObjSize = "large" | "medium" | "small" | "extra-small";

interface ObjCardData {
  size: ObjSize;
  front: string;
  back: string;
}

const OBJECTION_CARDS: ObjCardData[] = [
  // Large (5) — left column
  { size: "large", front: "I don't think my life's that interesting.", back: "The most interesting stories are never the ones people think they have." },
  { size: "large", front: "I'll do it later when I've got more time.", back: "Later is the only thing less reliable than now." },
  { size: "large", front: "I wish I had done this for my parents.", back: "Your children will say the same thing about you." },
  { size: "large", front: "I don't know where to start.", back: "You don't have to know. MyStory guides you through everything — no preparation, no homework. Just show up and talk." },
  { size: "large", front: "I don't like being on camera.", back: "The people who love you would rather see your face than read your words. They always will." },
  // Medium (5) — right column
  { size: "medium", front: "I wouldn't know what to say.", back: "You won't have to think of anything. Your biographer asks, adapts, and follows — it knows where to go so you don't have to." },
  { size: "medium", front: "It feels a little self-indulgent.", back: "It's not for you. It's for everyone who will ever want to know you." },
  { size: "medium", front: "I keep meaning to do it.", back: "Most stories never get told. Not because people didn't want to — because they kept meaning to." },
  { size: "medium", front: "I don't think my family would be interested.", back: "They will be. Especially the ones who aren't born yet." },
  { size: "medium", front: "My life is pretty ordinary.", back: "Ordinary is exactly what the people who love you most want to preserve." },
  // Small (4) — top strip
  { size: "small", front: "I'm not sure I'd remember it all correctly.", back: "Your version is the only one that matters." },
  { size: "small", front: "I don't think I have that many stories.", back: "You have more than you think. We find them together." },
  { size: "small", front: "I'm probably not that articulate.", back: "You don't need to be. You just need to be honest." },
  { size: "small", front: "I'd rather just write something down.", back: "A voice is worth a thousand words. Your face is worth a thousand more." },
  // Extra-small (4) — bottom strip
  { size: "extra-small", front: "No one would want to watch it.", back: "The people who already love you will watch it more times than you can imagine." },
  { size: "extra-small", front: "I'm too old to start something like this.", back: "The older the story, the more it's worth telling." },
  { size: "extra-small", front: "I wouldn't even know where to begin.", back: "The beginning finds itself. It always does." },
  { size: "extra-small", front: "My kids probably wouldn't watch it anyway.", back: "They'll want to. More than you think. And their kids will need to." },
];

// Cards are 200px wide; sticky panel is full viewport width with overflow:hidden.
// Beat text maxWidth 480 centered → safe card zone: left < 12% OR left > 74% in mid vertical band.
// Top/bottom zones (top < 22%, top > 72%) allow any horizontal position.
// Right-side cards: at 1200px+, push to 78–82% to fill the rightmost 20%.
const OBJ_CARD_POS: { left: string; top: string }[] = [
  // TOP ZONE — any x (cards above text vertical zone)
  { left: "2%",  top: "4%"  },  //  0 — far left
  { left: "20%", top: "8%"  },  //  1 — center-left
  { left: "44%", top: "3%"  },  //  2 — center
  { left: "64%", top: "8%"  },  //  3 — center-right
  { left: "80%", top: "4%"  },  //  4 — far right (80%×1200+200=1160<1200 ✓)
  // LEFT COLUMN — left edge ≤ 8%, middle vertical
  { left: "4%",  top: "22%" },  //  5 — left, upper
  { left: "2%",  top: "36%" },  //  6 — left, mid-upper
  { left: "4%",  top: "50%" },  //  7 — left, mid
  { left: "2%",  top: "64%" },  //  8 — left, lower
  // RIGHT COLUMN — varying left 74–80%, middle vertical (no column stacking)
  { left: "78%", top: "18%" },  //  9 — right, upper  (78%×1200+200=1136<1200 ✓)
  { left: "74%", top: "34%" },  // 10 — right, mid-upper
  { left: "79%", top: "50%" },  // 11 — right, mid
  { left: "75%", top: "65%" },  // 12 — right, lower
  // BOTTOM ZONE — any x (cards below text vertical zone)
  { left: "6%",  top: "74%" },  // 13 — left
  { left: "22%", top: "80%" },  // 14 — center-left
  { left: "44%", top: "72%" },  // 15 — center
  { left: "64%", top: "78%" },  // 16 — center-right
  { left: "80%", top: "84%" },  // 17 — far right
];

// 150ms-staggered fade-in delay per card (pseudo-shuffled, deterministic)
const OBJ_FADE_DELAY = [0.30, 1.05, 2.10, 0.00, 1.65, 0.75, 2.40, 1.35, 0.45, 1.95, 0.90, 0.15, 1.80, 1.20, 2.55, 0.60, 1.50, 2.25];

// Per-card randomized flip duration (400–900ms) and delay (0–300ms), deterministic
const OBJ_FLIP_DURATION = OBJECTION_CARDS.map((_, i) => 400 + ((i * 137 + 41) % 501));
const OBJ_FLIP_DELAY_MS = OBJECTION_CARDS.map((_, i) => ((i * 83 + 29) % 301));

// Per-size card config — uniform 200px width and 14px font size across all categories
interface ObjSizeCfg { px: number; py: number; fs: number; width: number }
const OBJ_SIZE_CFG: Record<ObjSize, ObjSizeCfg> = {
  "large":       { px: 20, py: 14, fs: 14, width: 200 },
  "medium":      { px: 20, py: 14, fs: 14, width: 200 },
  "small":       { px: 20, py: 14, fs: 14, width: 200 },
  "extra-small": { px: 20, py: 14, fs: 14, width: 200 },
};

// Word arrays for word-by-word blur animations
const BEAT1_WORDS = "You'll always have reasons to not do it.".split(" ");
const BEAT2_WORDS = "You won't always have the time.".split(" ");
const BEAT3_WORDS =
  "Telling your story is one of the most valuable things you'll ever do for yourself, for the people who love you, and for the generations you'll never get to meet."
    .split(" ");

function ObjectionCards() {
  const outerRef = useRef<HTMLDivElement>(null);

  const { scrollYProgress } = useScroll({
    target: outerRef,
    offset: ["start start", "end end"],
  });

  const bgColor = useTransform(scrollYProgress, [0.35, 0.60], [DARK, "#ffffff"]);

  // Per-card flip — scroll-driven, reversible
  const [flipped, setFlipped] = useState<boolean[]>(
    new Array(OBJECTION_CARDS.length).fill(false)
  );

  // beat3 drives word-by-word animation (needs React state for staggered children)
  const [beat3Active, setBeat3Active] = useState(false);
  // Beats 1 & 2 appear on a timer after cards settle, hide when scrolling to beat 3
  const [beat1Visible, setBeat1Visible] = useState(false);
  const [beat2Visible, setBeat2Visible] = useState(false);

  useMotionValueEvent(scrollYProgress, "change", (v) => {
    setFlipped(OBJECTION_CARDS.map(() => v >= 0.55));
    setBeat3Active(v >= 0.55);
    // Hide beats 1 & 2 when approaching beat 3 zone
    if (v >= 0.52) {
      setBeat1Visible(false);
      setBeat2Visible(false);
    }
  });

  // Cards appear when the sticky viewport div is mostly in view (threshold: 0.7 on 100vh div)
  const stickyRef = useRef<HTMLDivElement>(null);
  const [cardsShown, setCardsShown] = useState(false);

  useEffect(() => {
    const el = stickyRef.current;
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => { if (entry.isIntersecting) { setCardsShown(true); obs.disconnect(); } },
      { threshold: 0.7 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // After cards settle, auto-sequence Beat 1 then Beat 2 on a timer (not scroll-driven)
  useEffect(() => {
    if (!cardsShown) return;
    const lastCardSettlesMs = (Math.max(...OBJ_FADE_DELAY) + 0.60) * 1000; // ~3150ms
    const beat1Delay = lastCardSettlesMs + 500;
    // Beat 1 finishes after last-word stagger + duration: (words-1)*120 + 900ms
    const beat1AnimMs = (BEAT1_WORDS.length - 1) * 120 + 900;
    const t1 = setTimeout(() => setBeat1Visible(true), beat1Delay);
    const t2 = setTimeout(() => setBeat2Visible(true), beat1Delay + beat1AnimMs + 1000);
    return () => { clearTimeout(t1); clearTimeout(t2); };
  }, [cardsShown]);

  const toggleCard = (i: number) => {
    setFlipped((prev) => {
      const next = [...prev];
      next[i] = !next[i];
      return next;
    });
  };

  return (
    <div ref={outerRef} id="objection-section" style={{ height: "250vh", position: "relative" }}>
      <motion.div
        ref={stickyRef}
        style={{
          position: "sticky",
          top: 0,
          width: "100vw",
          height: "100vh",
          overflow: "hidden",
          backgroundColor: bgColor,
        }}
      >
        {/* ── Scattered flip cards ── */}
        {OBJECTION_CARDS.map((card, i) => {
          const pos = OBJ_CARD_POS[i];
          const cfg = OBJ_SIZE_CFG[card.size];
          const isFlipped = flipped[i];

          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: pos.left,
                top: pos.top,
                zIndex: 2,
                // Isolate 3D stacking context so preserve-3d cards don't bleed z-order
                isolation: "isolate",
              }}
            >
              {/* Entrance: scale + fade in */}
              <motion.div
                initial={{ opacity: 0, scale: 0.85 }}
                animate={cardsShown ? { opacity: 1, scale: 1 } : {}}
                transition={{ duration: 0.60, delay: cardsShown ? OBJ_FADE_DELAY[i] : 0, ease: "easeOut" }}
              >
                {/* Slow float */}
                <motion.div
                  animate={{ y: [0, -(4 + (i % 5) * 2), 0] }}
                  transition={{
                    duration: 3.5 + (i % 4) * 0.7,
                    repeat: Infinity,
                    repeatType: "loop" as const,
                    delay: i * 0.4,
                    ease: "easeInOut",
                  }}
                >
                  {/* Perspective wrapper */}
                  <div
                    style={{ perspective: "1000px", display: "inline-block", cursor: "pointer" }}
                    onClick={() => toggleCard(i)}
                  >
                    {/* Flip container — display:grid stacks faces, auto-sizes to content */}
                    <div
                      style={{
                        display: "grid",
                        transformStyle: "preserve-3d",
                        transform: isFlipped ? "rotateY(180deg)" : "rotateY(0deg)",
                        transition: `transform ${OBJ_FLIP_DURATION[i]}ms ${OBJ_FLIP_DELAY_MS[i]}ms cubic-bezier(0.4,0,0.2,1)`,
                      }}
                    >
                      {/* Front face — Poppins Regular, centered */}
                      <div
                        style={{
                          gridArea: "1/1",
                          backfaceVisibility: "hidden",
                          WebkitBackfaceVisibility: "hidden",
                          background: "#262626",
                          borderRadius: 16,
                          padding: `${cfg.py}px ${cfg.px}px`,
                          width: cfg.width,
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <p
                          style={{
                            fontFamily: POPPINS,
                            fontWeight: 400,
                            fontSize: cfg.fs,
                            color: "#ffffff",
                            margin: 0,
                            lineHeight: 1.4,
                            textAlign: "center",
                          }}
                        >
                          {card.front}
                        </p>
                      </div>
                      {/* Back face — Instrument Serif, centered */}
                      <div
                        style={{
                          gridArea: "1/1",
                          backfaceVisibility: "hidden",
                          WebkitBackfaceVisibility: "hidden",
                          transform: "rotateY(180deg)",
                          background: "#ffffff",
                          boxShadow: "0 4px 16px rgba(0,0,0,0.12)",
                          borderRadius: 16,
                          padding: `${cfg.py}px ${cfg.px}px`,
                          width: cfg.width,
                          whiteSpace: "normal",
                          display: "flex",
                          alignItems: "center",
                          justifyContent: "center",
                        }}
                      >
                        <p
                          style={{
                            fontFamily: SERIF,
                            fontSize: cfg.fs,
                            color: "#374151",
                            margin: 0,
                            lineHeight: 1.45,
                            textAlign: "center",
                          }}
                        >
                          {card.back}
                        </p>
                      </div>
                    </div>
                  </div>
                </motion.div>
              </motion.div>
            </div>
          );
        })}

        {/* ── Beats 1 & 2 — fixed center zone ~480×200px, Poppins Medium ── */}
        <div
          style={{
            position: "absolute",
            left: "50%",
            top: "50%",
            transform: "translate(-50%, -50%)",
            width: 480,
            minHeight: 200,
            display: "flex",
            flexDirection: "column",
            alignItems: "center",
            justifyContent: "center",
            gap: 24,
            textAlign: "center",
            zIndex: 10,
            pointerEvents: "none",
          }}
        >
          <p
            style={{
              fontFamily: POPPINS,
              fontWeight: 500,
              fontSize: "clamp(16px, 2vw, 22px)",
              color: "#ffffff",
              lineHeight: 1.35,
              margin: 0,
              maxWidth: 480,
            }}
          >
            {BEAT1_WORDS.map((word, j) => (
              <motion.span
                key={j}
                initial={{ opacity: 0, filter: "blur(12px)", y: 8 }}
                animate={
                  beat1Visible
                    ? { opacity: 1, filter: "blur(0px)", y: 0 }
                    : { opacity: 0, filter: "blur(12px)", y: 8 }
                }
                transition={{
                  duration: 0.9,
                  delay: beat1Visible ? j * 0.12 : 0,
                  ease: [0, 0, 0.58, 1],
                }}
                style={{ display: "inline-block", marginRight: "0.28em" }}
              >
                {word}
              </motion.span>
            ))}
          </p>
          <p
            style={{
              fontFamily: POPPINS,
              fontWeight: 500,
              fontSize: "clamp(16px, 2vw, 22px)",
              color: "#ffffff",
              lineHeight: 1.35,
              margin: 0,
              maxWidth: 600,
            }}
          >
            {BEAT2_WORDS.map((word, j) => (
              <motion.span
                key={j}
                initial={{ opacity: 0, filter: "blur(12px)", y: 8 }}
                animate={
                  beat2Visible
                    ? { opacity: 1, filter: "blur(0px)", y: 0 }
                    : { opacity: 0, filter: "blur(12px)", y: 8 }
                }
                transition={{
                  duration: 0.9,
                  delay: beat2Visible ? j * 0.12 : 0,
                  ease: [0, 0, 0.58, 1],
                }}
                style={{ display: "inline-block", marginRight: "0.28em" }}
              >
                {word}
              </motion.span>
            ))}
          </p>
        </div>

        {/* ── Beat 3 — Instrument Serif, word-by-word blur, scroll-triggered ── */}
        <div
          style={{
            position: "absolute",
            inset: 0,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "0 40px",
            textAlign: "center",
            zIndex: 5,
            pointerEvents: "none",
          }}
        >
          <p
            style={{
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: "clamp(18px, 2.4vw, 28px)",
              color: "#1f2937",
              maxWidth: 480,
              lineHeight: 1.6,
              margin: 0,
            }}
          >
            {BEAT3_WORDS.map((word, j) => (
              <motion.span
                key={j}
                initial={{ opacity: 0, filter: "blur(12px)", y: 8 }}
                animate={
                  beat3Active
                    ? { opacity: 1, filter: "blur(0px)", y: 0 }
                    : { opacity: 0, filter: "blur(12px)", y: 8 }
                }
                transition={{
                  duration: 0.75,
                  delay: beat3Active ? j * 0.09 : 0,
                  ease: [0, 0, 0.58, 1],
                }}
                style={{ display: "inline-block", marginRight: "0.28em" }}
              >
                {word}
              </motion.span>
            ))}
          </p>
        </div>
      </motion.div>
    </div>
  );
}

// ─── Testimonials ─────────────────────────────────────────────────────────────
const TEST_W = 320;
const TEST_H = 480;
const TEST_GAP = CARD_GAP;

const TESTIMONIALS = [
  {
    pill: "Gifted to Mom",
    quote: "I didn't know my mother had a whole life before us. Now I do.",
    name: "Sarah K.",
    city: "Chicago, IL",
    img: "https://picsum.photos/seed/test1/400/600",
  },
  {
    pill: "Did it for myself",
    quote: "I thought my stories weren't worth telling. I was completely wrong.",
    name: "James R.",
    city: "Portland, OR",
    img: "https://picsum.photos/seed/test2/400/600",
  },
  {
    pill: "Gifted to Dad",
    quote: "He watched it three times before he'd let us see it. We cried together.",
    name: "Maria L.",
    city: "Miami, FL",
    img: "https://picsum.photos/seed/test3/400/600",
  },
  {
    pill: "Did it for myself",
    quote: "It felt less like an interview and more like finally being heard.",
    name: "David M.",
    city: "Austin, TX",
    img: "https://picsum.photos/seed/test4/400/600",
  },
  {
    pill: "Gifted to Grandma",
    quote: "She's 84. We almost waited too long. We're so glad we didn't.",
    name: "The Chen family",
    city: "San Francisco, CA",
    img: "https://picsum.photos/seed/test5/400/600",
  },
];

function Testimonials() {
  const allCards = [...TESTIMONIALS, ...TESTIMONIALS];
  const loopDist = TESTIMONIALS.length * (TEST_W + TEST_GAP);

  return (
    <section
      style={{ background: "#fff", padding: "128px 0", overflow: "hidden" }}
    >
      <motion.div
        style={{
          display: "flex",
          gap: TEST_GAP,
          width: "max-content",
          alignItems: "flex-start",
        }}
        animate={{ x: [0, -loopDist] }}
        transition={{ duration: 55, ease: "linear", repeat: Infinity }}
      >
        {allCards.map((t, i) => (
          <div
            key={i}
            style={{
              position: "relative",
              width: TEST_W,
              height: TEST_H,
              borderRadius: 24,
              overflow: "hidden",
              flexShrink: 0,
            }}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={t.img}
              alt={t.name}
              style={{
                width: "100%",
                height: "100%",
                objectFit: "cover",
                position: "absolute",
                inset: 0,
              }}
            />
            {/* Bottom gradient */}
            <div
              style={{
                position: "absolute",
                inset: 0,
                background:
                  "linear-gradient(to top, rgba(0,0,0,0.85) 0%, rgba(0,0,0,0) 55%)",
              }}
            />
            {/* Progressive blur — lower portion */}
            <div
              style={{
                position: "absolute",
                bottom: 0,
                left: 0,
                right: 0,
                height: "55%",
                backdropFilter: "blur(14px)",
                WebkitBackdropFilter: "blur(14px)",
                maskImage:
                  "linear-gradient(to top, black 40%, transparent 100%)",
                WebkitMaskImage:
                  "linear-gradient(to top, black 40%, transparent 100%)",
              }}
            />
            {/* Pill — top left */}
            <div
              style={{
                position: "absolute",
                top: 16,
                left: 16,
              }}
            >
              <span
                style={{
                  fontFamily: POPPINS,
                  fontWeight: 500,
                  fontSize: 14,
                  background: "rgba(255,255,255,0.30)",
                  borderRadius: 9999,
                  padding: "8px 16px",
                  color: "#fff",
                  display: "inline-block",
                  backdropFilter: "blur(4px)",
                }}
              >
                {t.pill}
              </span>
            </div>
            {/* Quote + name — bottom */}
            <div
              style={{
                position: "absolute",
                bottom: 20,
                left: 16,
                right: 16,
              }}
            >
              <p
                style={{
                  fontFamily: POPPINS,
                  fontWeight: 300,
                  fontSize: 15,
                  color: "#fff",
                  lineHeight: 1.55,
                  marginBottom: 10,
                }}
              >
                &ldquo;{t.quote}&rdquo;
              </p>
              <p
                style={{
                  fontFamily: POPPINS,
                  fontWeight: 300,
                  fontSize: 12,
                  color: "rgba(255,255,255,0.6)",
                }}
              >
                {t.name} · {t.city}
              </p>
            </div>
          </div>
        ))}
      </motion.div>
    </section>
  );
}

// ─── FAQ ──────────────────────────────────────────────────────────────────────
const FAQ_ITEMS = [
  {
    q: "What if I don't know what to say or feel uncomfortable on camera?",
    a: "[Placeholder answer — to be filled in by the team.]",
  },
  {
    q: "Do I need to prepare anything before my first session?",
    a: "[Placeholder answer — to be filled in by the team.]",
  },
  {
    q: "Can I do sessions at my own pace or is there a schedule?",
    a: "[Placeholder answer — to be filled in by the team.]",
  },
  {
    q: "Can I add photos and videos to my movie?",
    a: "[Placeholder answer — to be filled in by the team.]",
  },
  {
    q: "Who can see my movie?",
    a: "[Placeholder answer — to be filled in by the team.]",
  },
  {
    q: "How are my videos stored and kept secure?",
    a: "[Placeholder answer — to be filled in by the team.]",
  },
  {
    q: "Can I share stories with family before my movie is finished?",
    a: "[Placeholder answer — to be filled in by the team.]",
  },
  {
    q: "What is the $25/year fee for and what happens if I cancel?",
    a: "[Placeholder answer — to be filled in by the team.]",
  },
];

function FAQItem({
  item,
  defaultOpen = false,
}: {
  item: { q: string; a: string };
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);

  return (
    <div
      onClick={() => setOpen(!open)}
      style={{
        background: "#f9fafb",
        borderRadius: 16,
        padding: "20px 24px",
        cursor: "pointer",
      }}
    >
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          gap: 16,
        }}
      >
        <span
          style={{
            fontFamily: POPPINS,
            fontWeight: 500,
            fontSize: 16,
            color: "#374151",
            lineHeight: 1.4,
          }}
        >
          {item.q}
        </span>
        {open ? (
          <Minus
            size={18}
            color="#9ca3af"
            style={{ flexShrink: 0 }}
          />
        ) : (
          <Plus
            size={18}
            color="#9ca3af"
            style={{ flexShrink: 0 }}
          />
        )}
      </div>
      <AnimatePresence>
        {open && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            transition={{ duration: 0.3 }}
            style={{ overflow: "hidden" }}
          >
            <p
              style={{
                fontFamily: POPPINS,
                fontWeight: 300,
                fontSize: 15,
                color: "#9ca3af",
                lineHeight: 1.7,
                paddingTop: 12,
                margin: 0,
              }}
            >
              {item.a}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function FAQ() {
  return (
    <section id="faq" style={{ background: "#fff", padding: "128px 32px" }}>
      <div style={{ maxWidth: 672, margin: "0 auto" }}>
        <FadeUp>
          <h2
            style={{
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: "clamp(28px, 5vw, 40px)",
              color: DARK,
              textAlign: "center",
              marginBottom: 48,
            }}
          >
            Questions? We have answers.
          </h2>
        </FadeUp>
        <FadeUp delay={0.1}>
          <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
            {FAQ_ITEMS.map((item, idx) => (
              <FAQItem key={item.q} item={item} defaultOpen={false} />
            ))}
          </div>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Final CTA ────────────────────────────────────────────────────────────────
function FinalCTA() {
  return (
    <section
      style={{
        minHeight: "100vh",
        background: "#fff",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        textAlign: "center",
        padding: "80px 32px",
        position: "relative",
        zIndex: 1,
      }}
    >
      <FadeUp>
        <div>
          <h2
            style={{
              fontFamily: SERIF,
              fontWeight: 400,
              fontSize: "clamp(32px, 5vw, 52px)",
              color: DARK,
              margin: 0,
              lineHeight: 1.2,
            }}
          >
            Your story is waiting to be told.
          </h2>
          <p
            style={{
              fontFamily: POPPINS,
              fontWeight: 300,
              fontSize: 17,
              color: "#9ca3af",
              marginTop: 16,
            }}
          >
            Start today. Or give someone the greatest gift they&apos;ll ever
            receive.
          </p>
          <div
            style={{
              display: "flex",
              gap: 16,
              justifyContent: "center",
              marginTop: 32,
              flexWrap: "wrap",
            }}
          >
            <a
              href="#"
              style={{
                fontFamily: POPPINS,
                fontWeight: 500,
                fontSize: 16,
                color: "#fff",
                background: APPLE_BLUE,
                borderRadius: 18,
                padding: "14px 32px",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              Tell My Story — $199
            </a>
            <a
              href="#"
              style={{
                fontFamily: POPPINS,
                fontWeight: 500,
                fontSize: 16,
                color: APPLE_BLUE,
                border: `2px solid ${APPLE_BLUE}`,
                borderRadius: 18,
                padding: "14px 32px",
                textDecoration: "none",
                display: "inline-flex",
                alignItems: "center",
              }}
            >
              Gift MyStory — $199
            </a>
          </div>
        </div>
      </FadeUp>
    </section>
  );
}

// ─── Footer ───────────────────────────────────────────────────────────────────
function Footer() {
  return (
    <footer
      style={{
        position: "fixed",
        bottom: 0,
        left: 0,
        right: 0,
        zIndex: 0,
        background: "#0A0A0A",
        padding: "28px 40px",
        height: 140,
        display: "flex",
        alignItems: "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span
          style={{
            fontFamily: POPPINS,
            fontWeight: 400,
            fontSize: 16,
            color: "#fff",
          }}
        >
          MyStory
        </span>
        <p
          style={{
            fontFamily: POPPINS,
            fontWeight: 300,
            fontSize: 14,
            color: "rgba(255,255,255,0.6)",
            margin: 0,
          }}
        >
          © 2026 MyStory Digital Archive, LLC. All Rights Reserved.
        </p>
      </div>
      <nav
        style={{
          display: "flex",
          gap: 20,
          flexWrap: "wrap",
          justifyContent: "flex-end",
          alignItems: "center",
        }}
      >
        {[
          "Connect",
          "Instagram",
          "Careers",
          "Privacy Policy",
          "Terms of Service",
          "Support",
        ].map((l) => (
          <a
            key={l}
            href="#"
            style={{
              fontFamily: POPPINS,
              fontWeight: 300,
              fontSize: 15,
              color: "rgba(255,255,255,0.8)",
              textDecoration: "none",
              whiteSpace: "nowrap",
            }}
          >
            {l}
          </a>
        ))}
      </nav>
    </footer>
  );
}

// ─── Root Page ─────────────────────────────────────────────────────────────────
const LS = {
  hero: "ms-hero-variant",
  pillars: "ms-pillars-variant",
  how: "ms-how-variant",
} as const;

export default function Page() {
  const [navVisible, setNavVisible] = useState(false);
  const [cardsVisible, setCardsVisible] = useState(false);
  const [navDark, setNavDark] = useState(false);
  const [navHiddenByObjSection, setNavHiddenByObjSection] = useState(false);
  const [navHiddenInPillarsB, setNavHiddenInPillarsB] = useState(false);
  const pillarsScrollRef = useRef<number>(0);
  const [heroVariant, setHeroVariantRaw] = useState("A");
  const [pillarsVariant, setPillarsVariantRaw] = useState("A");
  const [howVariant, setHowVariantRaw] = useState("A");

  // Restore persisted variants on mount (client only)
  useEffect(() => {
    const h = localStorage.getItem(LS.hero);
    const p = localStorage.getItem(LS.pillars);
    const w = localStorage.getItem(LS.how);
    if (h) setHeroVariantRaw(h);
    if (p) setPillarsVariantRaw(p);
    if (w) setHowVariantRaw(w);
  }, []);

  const setHeroVariant = useCallback((v: string) => {
    setHeroVariantRaw(v);
    localStorage.setItem(LS.hero, v);
  }, []);
  const setPillarsVariant = useCallback((v: string) => {
    setPillarsVariantRaw(v);
    localStorage.setItem(LS.pillars, v);
  }, []);
  const setHowVariant = useCallback((v: string) => {
    setHowVariantRaw(v);
    localStorage.setItem(LS.how, v);
  }, []);

  const handlePhase3 = useCallback(() => {
    setNavVisible(true);
    setCardsVisible(true);
  }, []);

  useEffect(() => {
    const onScroll = () => {
      const el = document.getElementById("objection-section");
      let dark = false;
      if (el) {
        const rect = el.getBoundingClientRect();
        dark = rect.top < 68 && rect.bottom > 0;
      }
      // Also dark when image-background hero (B or C) is visible
      if ((heroVariant === "B" || heroVariant === "C") && window.scrollY < window.innerHeight * 0.85) {
        dark = true;
      }
      setNavDark(dark);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll(); // run on mount
    return () => window.removeEventListener("scroll", onScroll);
  }, [heroVariant]);

  // Hide nav while objection section is in view
  useEffect(() => {
    const el = document.getElementById("objection-section");
    if (!el) return;
    const obs = new IntersectionObserver(
      ([entry]) => setNavHiddenByObjSection(entry.isIntersecting),
      { threshold: 0 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, []);

  // Hide nav on scroll-down / show on scroll-up within Value Pillars variant B
  useEffect(() => {
    if (pillarsVariant !== "B") {
      setNavHiddenInPillarsB(false);
      return;
    }
    const missionEl = document.getElementById("mission");
    if (!missionEl) return;
    let inView = false;
    const handleScroll = () => {
      const currentY = window.scrollY;
      if (inView) {
        setNavHiddenInPillarsB(currentY > pillarsScrollRef.current);
      }
      pillarsScrollRef.current = currentY;
    };
    const obs = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (!inView) setNavHiddenInPillarsB(false);
      },
      { threshold: 0 }
    );
    obs.observe(missionEl);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      obs.disconnect();
      window.removeEventListener("scroll", handleScroll);
    };
  }, [pillarsVariant]);

  const isImageHero = heroVariant === "B";

  return (
    <div style={{ background: DARK }}>
      {/* Main content — sits above fixed footer */}
      <div style={{ position: "relative", zIndex: 10 }}>
        <Nav visible={navVisible && !navHiddenByObjSection} dark={navDark} compact={isImageHero} heroVariant={heroVariant} slideHidden={navHiddenInPillarsB} />
        <div style={{
          position: "relative",
          background: heroVariant === "C" ? "#0A0A0A" : heroVariant === "B" ? "#fff" : undefined,
          zIndex: heroVariant === "C" ? 2 : undefined,
          paddingBottom: heroVariant === "B" ? 20 : 0,
        }}>
          <StickyDevToggle value={heroVariant} onChange={setHeroVariant} options={["A", "B", "C"]} />
          <Hero variant={heroVariant} onPhase3={handlePhase3} />
        </div>
        <StoryCards visible={cardsVisible} heroVariant={heroVariant} />
        <ValuePillars variant={pillarsVariant} onVariantChange={setPillarsVariant} />
        <HowItWorks variant={howVariant} onVariantChange={setHowVariant} />
        <Pricing />
        <ObjectionCards />
        <Testimonials />
        <FAQ />
        {/* CTA with rounded bottom corners — lifts away from footer */}
        <div
          style={{
            background: "#fff",
            borderBottomLeftRadius: 24,
            borderBottomRightRadius: 24,
            overflow: "hidden",
          }}
        >
          <FinalCTA />
        </div>
      </div>

      {/* Spacer — scroll distance to reveal footer */}
      <div style={{ height: 140 }} />

      {/* Footer — position fixed, revealed as main content scrolls off */}
      <Footer />
    </div>
  );
}
