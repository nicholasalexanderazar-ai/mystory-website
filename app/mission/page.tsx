"use client";

import React, { useState, useRef, useEffect } from "react";
import {
  motion,
  useScroll,
  useTransform,
  useMotionValue,
  AnimatePresence,
  animate,
  type MotionValue,
} from "motion/react";

// ─── Design tokens ─────────────────────────────────────────────────────────────
const APPLE_BLUE = "#007AFF";
const DARK       = "#0A0A0A";
const POPPINS    = "var(--font-poppins)";
const FOOTER_H   = 140;
const LS_IMG     = "ms-mission-img-style";

// ─── Nav links ─────────────────────────────────────────────────────────────────
const NAV_LINKS = ["Mission", "How it works", "Pricing", "FAQ"] as const;
type NavLabel = (typeof NAV_LINKS)[number];
function navHref(label: NavLabel): string {
  if (label === "Mission") return "/mission";
  return `/#${label.toLowerCase().replace(/\s+/g, "-")}`;
}

// ─── Types ─────────────────────────────────────────────────────────────────────
interface Era {
  year:   string;
  desc:   string;
  isLast: boolean;
}

// ─── Data ──────────────────────────────────────────────────────────────────────
const ERAS: Era[] = [
  { year: "35,000 BC", desc: "Cave paintings. A hand pressed against stone.",           isLast: false },
  { year: "3,000 BC",  desc: "Clay tablets. The first written word.",                   isLast: false },
  { year: "1,500 BC",  desc: "Papyrus scrolls. Stories carried across civilizations.",  isLast: false },
  { year: "1440",      desc: "The printing press. Stories for the masses.",             isLast: false },
  { year: "1839",      desc: "Photography. A face frozen in time.",                     isLast: false },
  { year: "1888",      desc: "Film. A life in motion. Reserved for the few.",           isLast: false },
  { year: "Today",     desc: "MyStory. A life told in full. For everyone.",             isLast: true  },
];

const ACT1_PARAGRAPHS = [
  "Think about the people you have loved most. The ones whose voices you know by heart. The ones who shaped everything about who you are.",
  "When they are gone, here is what will remain.",
  "An obituary — printed on a small piece of paper, skimmed in church, and thrown into a wastebin on the way to the parking lot. A name on a gravestone — a fragment of a sentence attempting to encapsulate decades of experience, love, loss, and becoming. And a post on social media — heartfelt, genuine, and gone the next time someone scrolls past.",
  "These are not failures of love. They are simply the standard of today. The vessels we have always used to try to hold something that cannot fit inside them. We give the people we love gifts that serve them while they are alive. And when they are gone — all the memories, the lessons, the wisdom, the particular way they moved through the world — we let it become vapor.",
  "Not out of laziness. Not out of carelessness. This is just what we do.",
];

const ACT2_PARAGRAPHS = [
  "This is not a new problem.",
  "Nine thousand years ago, in a cave in Patagonia, someone pressed their hand against stone, blew pigment around it, and left a mark. We don't know their name. We don't know their language. But we know they were here — and that they desperately wanted us to know it.",
  "Every generation since has tried to solve the same problem. Around 3,000 BC, clay tablets. Around 1,500 BC, papyrus scrolls. In 1440, the printing press. In 1839, photography. In 1888, film. Each technology in its era became the medium through which people tried to make the internal external — to take what was locked inside one human mind and make it portable, shareable, permanent.",
  "None of them were enough.",
  "A painting captures a moment. A letter captures words. A photograph freezes a face, but cannot capture the voice. Even the most beautiful memoir tells you what someone did — but you are missing everything that made them them. The idiosyncrasies. The laugh that came out before they could stop it. The way their eyes changed when they talked about something they loved. The pause before they said something true.",
  "Until video.",
  "For the first time in human history, a medium existed that could actually capture a whole person. Not just their story. Them. And then — almost impossibly — it was locked behind wealth and fame. A documentary requires a director, a crew, months of editing, and tens of thousands of dollars. The medium that could finally do justice to an ordinary life was reserved exclusively for extraordinary ones.",
  "The grandmother who survived something unimaginable. The grandfather who built everything from nothing. The parent who sacrificed quietly and never asked for credit. Invisible to the only medium that could have held them.",
];

const ACT3_PARAGRAPHS = [
  "What did your great-grandmother want to be when she was young? What was she most afraid of? What would she want you to know about how she saw the world?",
  "Most of us don't know. Not because she didn't have answers. Because no one captured it — and if they did capture it in text, the text failed to capture her. The warmth in her voice. The way she paused. The thing that made her laugh when she thought of it. All of it is gone.",
  "What you record today — a few hours of conversation, your voice, your face, your actual stories told in your actual words — is something your great-grandchildren will one day watch. They will know what made you laugh. They will know what you were proud of. They will know the version of you that existed before any of the roles you played.",
  "You are not just capturing a life. You are building a bridge across time to people you will never get to meet. You are giving them the gift you wished your ancestors had given you.",
  "This is why we created MyStory.",
  "If you do nothing, you will be remembered — briefly — with an obituary, a line on a tombstone, and a post that people scroll past. And then, a generation later, you will be a name with a date range on a family tree that no one pays much attention to.",
  "Yet you lived. And you lived in a time when the only technology that could truly capture and preserve a life — not just its facts but its texture, its voice, its soul — not only existed, but was accessible to anyone willing to use it.",
  "The window is open. The technology exists. The only thing left is the decision.",
];

const FOUNDERS_PARAGRAPHS = [
  "We built MyStory because we kept witnessing the same tragedy. People living rich, extraordinary lives — and leaving behind almost nothing. Not because they didn't want to. Because no one had made it easy enough, accessible enough, or worthy enough for them to try.",
  "We spend hours every week on things we'll forget next month. Telling your story takes a few hours total. And it will likely be one of the only things that truly outlasts you.",
  "The disparity between that investment and that return is one of the most important things we've ever seen. We built this to close it.",
];

// ─── Hero timing ───────────────────────────────────────────────────────────────
const HERO_WORDS    = ["By", "2126,", "no", "one", "will", "remember", "who", "you", "were."];
const WORD_STAGGER  = 0.12;
const WORD_DUR      = 0.55;
const LAST_WORD_END = (HERO_WORDS.length - 1) * WORD_STAGGER + WORD_DUR; // ~1.51s
const HOLD_END      = LAST_WORD_END + 2.5;                               // ~4.01s
const EXIT_DUR      = 3.0;

// ─── Biographer timestamps ────────────────────────────────────────────────────
const BIO_TIMESTAMPS: Record<string, number> = {
  hero: 0, act1: 45, act2: 120, act3: 210,
};

// ─── Shared styles ─────────────────────────────────────────────────────────────
const bodyTextStyle: React.CSSProperties = {
  fontFamily: POPPINS,
  fontWeight: 300,
  fontSize:   "clamp(1rem, 1.12vw, 1.06rem)",
  color:      "rgba(255,255,255,0.60)",
  lineHeight: 1.82,
  margin:     0,
};

const labelStyle: React.CSSProperties = {
  fontFamily:    POPPINS,
  fontWeight:    300,
  fontSize:      11,
  color:         "rgba(255,255,255,0.30)",
  letterSpacing: "0.18em",
  textTransform: "uppercase",
  margin:        "0 0 28px",
};

const h2Style: React.CSSProperties = {
  fontFamily: POPPINS,
  fontWeight: 400,
  color:      "#fff",
  lineHeight: 1.12,
  margin:     "0 0 48px",
};

// ─── FadeUp ────────────────────────────────────────────────────────────────────
function FadeUp({
  children,
  delay = 0,
  disabled = false,
}: {
  children:  React.ReactNode;
  delay?:    number;
  disabled?: boolean;
}) {
  if (disabled) return <div>{children}</div>;
  return (
    <motion.div
      initial={{ opacity: 0, y: 40 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, amount: 0.2 }}
      transition={{ duration: 0.8, delay, ease: [0.16, 1, 0.3, 1] }}
    >
      {children}
    </motion.div>
  );
}

// ─── Style toggle (fixed right-center) ────────────────────────────────────────
function StyleToggle({
  value,
  onChange,
}: {
  value:    string;
  onChange: (v: string) => void;
}) {
  return (
    <div
      style={{
        position:      "fixed",
        right:         16,
        top:           "50%",
        transform:     "translateY(-50%)",
        zIndex:        80,
        display:       "flex",
        flexDirection: "column",
        gap:           4,
      }}
    >
      {(["A", "B", "C", "D"] as const).map((opt) => (
        <button
          key={opt}
          onClick={() => onChange(opt)}
          style={{
            width:          28,
            height:         28,
            borderRadius:   9999,
            background:     opt === value ? "rgba(255,255,255,0.14)" : "rgba(255,255,255,0.04)",
            border:         opt === value ? "1px solid rgba(255,255,255,0.25)" : "1px solid rgba(255,255,255,0.08)",
            color:          opt === value ? "#fff" : "rgba(255,255,255,0.30)",
            fontFamily:     POPPINS,
            fontWeight:     opt === value ? 500 : 300,
            fontSize:       11,
            cursor:         "pointer",
            display:        "flex",
            alignItems:     "center",
            justifyContent: "center",
          }}
        >
          {opt}
        </button>
      ))}
    </div>
  );
}

// ─── Nav ───────────────────────────────────────────────────────────────────────
function MissionNav() {
  return (
    <motion.nav
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.5, delay: 0.3 }}
      style={{
        position:             "fixed",
        top:                  12,
        left:                 20,
        right:                20,
        zIndex:               100,
        background:           "rgba(255,255,255,0.06)",
        backdropFilter:       "blur(20px)",
        WebkitBackdropFilter: "blur(20px)",
        borderRadius:         16,
        height:               56,
        display:              "flex",
        alignItems:           "center",
        padding:              "0 24px",
      }}
    >
      <a
        href="/"
        style={{
          fontFamily:     POPPINS,
          fontWeight:     400,
          fontSize:       16,
          color:          "#fff",
          textDecoration: "none",
          flexShrink:     0,
        }}
      >
        MyStory
      </a>

      <div
        className="hidden md:flex"
        style={{
          position:  "absolute",
          left:      "50%",
          transform: "translateX(-50%)",
          display:   "flex",
          gap:       28,
        }}
      >
        {NAV_LINKS.map((label) => {
          const active = label === "Mission";
          return (
            <a
              key={label}
              href={navHref(label)}
              style={{
                color:          active ? "#fff" : "rgba(255,255,255,0.45)",
                textDecoration: "none",
                fontFamily:     POPPINS,
                fontWeight:     active ? 500 : 400,
                fontSize:       16,
                whiteSpace:     "nowrap",
              }}
            >
              {label}
            </a>
          );
        })}
      </div>

      <div style={{ marginLeft: "auto", display: "flex", alignItems: "center", gap: 16, flexShrink: 0 }}>
        <a href="#" style={{ fontFamily: POPPINS, fontWeight: 400, fontSize: 16, color: "rgba(255,255,255,0.75)", textDecoration: "none" }}>
          Log In
        </a>
        <a
          href="#"
          style={{
            fontFamily:     POPPINS,
            fontWeight:     400,
            fontSize:       16,
            color:          "rgba(255,255,255,0.90)",
            border:         "1px solid rgba(255,255,255,0.35)",
            borderRadius:   9999,
            padding:        "9px 20px",
            textDecoration: "none",
          }}
        >
          Get Started
        </a>
      </div>
    </motion.nav>
  );
}

// ─── Hero — cold open (hybrid auto-play + scroll-driven) ──────────────────────
function HeroSection({
  act1Ref,
  sectionRef,
}: {
  act1Ref:    React.RefObject<HTMLElement | null>;
  sectionRef: React.RefObject<HTMLElement | null>;
}) {
  const heroScale         = useMotionValue(1);
  const heroOpacity       = useMotionValue(1);
  const autoPlayActiveRef = useRef(true);
  const aniRef            = useRef<{ stop: () => void } | null>(null);
  const exitTimerRef      = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Phase 1-3: auto-play sequence
  useEffect(() => {
    const phaseTimer = setTimeout(() => {
      if (!autoPlayActiveRef.current) return;

      const c1 = animate(heroScale,   0.75, { duration: EXIT_DUR, ease: "easeInOut" });
      const c2 = animate(heroOpacity, 0,    { duration: EXIT_DUR, ease: "easeInOut" });
      aniRef.current = { stop: () => { c1.stop(); c2.stop(); } };

      // Phase 4: after exit, scroll to Act I
      exitTimerRef.current = setTimeout(() => {
        if (autoPlayActiveRef.current) {
          autoPlayActiveRef.current = false;
          act1Ref.current?.scrollIntoView({ behavior: "smooth" });
        }
      }, EXIT_DUR * 1000 + 100);
    }, HOLD_END * 1000);

    return () => {
      clearTimeout(phaseTimer);
      if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
      aniRef.current?.stop();
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  // Scroll override: cancel auto-play, switch to scroll-driven
  useEffect(() => {
    const handleScroll = () => {
      const sy = window.scrollY;

      if (autoPlayActiveRef.current && sy > 20) {
        autoPlayActiveRef.current = false;
        if (exitTimerRef.current) clearTimeout(exitTimerRef.current);
        aniRef.current?.stop();
      }

      if (!autoPlayActiveRef.current) {
        const progress = Math.min(1, sy / window.innerHeight);
        heroScale.set(1 - progress * 0.25);
        heroOpacity.set(Math.max(0, 1 - progress));
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <section
      ref={sectionRef as React.Ref<HTMLElement>}
      style={{
        height:         "100vh",
        display:        "flex",
        alignItems:     "center",
        justifyContent: "center",
        textAlign:      "center",
        padding:        "0 48px",
        overflow:       "hidden",
      }}
    >
      <motion.div style={{ scale: heroScale, opacity: heroOpacity }}>
        <h1
          style={{
            fontFamily:     POPPINS,
            fontWeight:     400,
            fontSize:       "clamp(2.2rem, 5.5vw, 4.5rem)",
            color:          "#fff",
            margin:         0,
            lineHeight:     1.12,
            display:        "flex",
            flexWrap:       "wrap",
            justifyContent: "center",
            gap:            "0 0.26em",
          }}
        >
          {HERO_WORDS.map((word, i) => (
            <motion.span
              key={i}
              initial={{ opacity: 0, y: 16, filter: "blur(10px)" }}
              animate={{ opacity: 1,  y: 0,  filter: "blur(0px)"  }}
              transition={{
                duration: WORD_DUR,
                delay:    i * WORD_STAGGER,
                ease:     [0.16, 1, 0.3, 1],
              }}
              style={{ display: "inline-block" }}
            >
              {word}
            </motion.span>
          ))}
        </h1>
      </motion.div>
    </section>
  );
}

// ─── Image placeholder ─────────────────────────────────────────────────────────
function ImagePlaceholder({
  imgStyle,
  caption,
}: {
  imgStyle: string;
  caption:  string;
}) {
  const isPortrait = imgStyle === "B";

  return (
    <div>
      <div
        style={{
          width:        "100%",
          aspectRatio:  isPortrait ? "3/4" : "16/7",
          background:   "#262626",
          borderRadius: 24,
          overflow:     "hidden",
          position:     "relative",
        }}
      >
        {imgStyle === "A" && (
          <div
            style={{
              position:   "absolute",
              bottom:     0,
              left:       0,
              right:      0,
              height:     "42%",
              background: `linear-gradient(to bottom, transparent, ${DARK})`,
            }}
          />
        )}
      </div>
      {imgStyle !== "C" && (
        <p
          style={{
            fontFamily:   POPPINS,
            fontWeight:   300,
            fontSize:     12,
            color:        "rgba(255,255,255,0.20)",
            marginTop:    10,
            marginBottom: 0,
          }}
        >
          {caption}
        </p>
      )}
    </div>
  );
}

// ─── Section layout wrapper — handles A/B/C image positioning ─────────────────
function SectionLayout({
  imgStyle,
  imgCaption,
  imgFlip = false,
  isWide,
  children,
}: {
  imgStyle:   string;
  imgCaption: string;
  imgFlip?:   boolean;
  isWide:     boolean;
  children:   React.ReactNode;
}) {
  const imgBlock = <ImagePlaceholder imgStyle={imgStyle} caption={imgCaption} />;

  if (imgStyle === "A") {
    return (
      <div>
        <FadeUp>
          <div style={{ marginBottom: 48 }}>{imgBlock}</div>
        </FadeUp>
        {children}
      </div>
    );
  }

  if (imgStyle === "B") {
    if (!isWide) {
      return (
        <div>
          <FadeUp>
            <div style={{ marginBottom: 48 }}>{imgBlock}</div>
          </FadeUp>
          {children}
        </div>
      );
    }
    return (
      <div
        style={{
          display:       "flex",
          flexDirection: imgFlip ? "row-reverse" : "row",
          gap:           64,
          alignItems:    "center",
          maxWidth:      1100,
          margin:        "0 auto",
          padding:       "0 48px",
        }}
      >
        <FadeUp>
          <div style={{ flex: "0 0 55%" }}>{imgBlock}</div>
        </FadeUp>
        <div style={{ flex: 1, minWidth: 0 }}>{children}</div>
      </div>
    );
  }

  if (imgStyle === "C") {
    return (
      <div style={{ position: "relative" }}>
        <div
          style={{
            position: "absolute",
            inset:    0,
            overflow: "hidden",
            opacity:  0.22,
            filter:   "blur(6px)",
          }}
        >
          <div style={{ width: "100%", height: "100%", background: "#262626" }} />
        </div>
        <div style={{ position: "relative", zIndex: 1 }}>{children}</div>
      </div>
    );
  }

  return <div>{children}</div>;
}

// ─── Act I ─────────────────────────────────────────────────────────────────────
function ActISection({
  imgStyle,
  isWide,
  sectionRef,
  isActive,
}: {
  imgStyle:   string;
  isWide:     boolean;
  sectionRef: React.RefObject<HTMLElement | null>;
  isActive:   boolean;
}) {
  const isD = imgStyle === "D";

  const textContent = (
    <div
      style={{
        maxWidth:   isD ? 512 : 540,
        margin:     "0 auto",
        padding:    imgStyle === "B" && isWide ? 0 : "0 48px",
        opacity:    isD ? (isActive ? 1 : 0.6) : 1,
        transition: "opacity 300ms",
      }}
    >
      <FadeUp disabled={isD}>
        <p style={labelStyle}>I.</p>
      </FadeUp>
      <FadeUp delay={0.08} disabled={isD}>
        <h2
          style={{
            ...h2Style,
            fontSize: isD ? "clamp(2.5rem, 5vw, 3.2rem)" : "clamp(2rem, 4vw, 3rem)",
          }}
        >
          Three fragments to contain a lifetime.
        </h2>
      </FadeUp>
      <div style={{ display: "flex", flexDirection: "column", gap: isD ? 32 : 24 }}>
        {ACT1_PARAGRAPHS.map((text, i) => (
          <FadeUp key={i} delay={0.1 + i * 0.08} disabled={isD}>
            <p
              style={{
                ...bodyTextStyle,
                fontSize: isD ? "clamp(1.1rem, 1.4vw, 1.2rem)" : bodyTextStyle.fontSize,
              }}
            >
              {text}
            </p>
          </FadeUp>
        ))}
      </div>
    </div>
  );

  if (isD) {
    return (
      <section
        ref={sectionRef as React.Ref<HTMLElement>}
        style={{ padding: "160px 0" }}
      >
        {textContent}
      </section>
    );
  }

  return (
    <section
      ref={sectionRef as React.Ref<HTMLElement>}
      style={{ padding: imgStyle === "B" && isWide ? "128px 0" : "128px 0 96px" }}
    >
      <SectionLayout
        imgStyle={imgStyle}
        imgCaption="[ Image: Old family photographs — unnamed faces ]"
        imgFlip={false}
        isWide={isWide}
      >
        {textContent}
      </SectionLayout>
    </section>
  );
}

// ─── Act II ────────────────────────────────────────────────────────────────────
function ActIISection({
  imgStyle,
  isWide,
  sectionRef,
  isActive,
}: {
  imgStyle:   string;
  isWide:     boolean;
  sectionRef: React.RefObject<HTMLElement | null>;
  isActive:   boolean;
}) {
  const isD = imgStyle === "D";

  const textContent = (
    <div
      style={{
        maxWidth:   isD ? 512 : 540,
        margin:     "0 auto",
        padding:    imgStyle === "B" && isWide ? 0 : "0 48px",
        opacity:    isD ? (isActive ? 1 : 0.6) : 1,
        transition: "opacity 300ms",
      }}
    >
      <FadeUp disabled={isD}>
        <p style={labelStyle}>II.</p>
      </FadeUp>
      <FadeUp delay={0.08} disabled={isD}>
        <h2
          style={{
            ...h2Style,
            fontSize: isD ? "clamp(2.5rem, 5vw, 3.2rem)" : "clamp(2rem, 4vw, 3rem)",
          }}
        >
          The oldest human project.
        </h2>
      </FadeUp>
      <div style={{ display: "flex", flexDirection: "column", gap: isD ? 32 : 24 }}>
        {ACT2_PARAGRAPHS.map((text, i) => (
          <FadeUp key={i} delay={0.1 + i * 0.07} disabled={isD}>
            <p
              style={{
                ...bodyTextStyle,
                fontSize: isD ? "clamp(1.1rem, 1.4vw, 1.2rem)" : bodyTextStyle.fontSize,
              }}
            >
              {text}
            </p>
          </FadeUp>
        ))}
      </div>
    </div>
  );

  if (isD) {
    return (
      <section
        ref={sectionRef as React.Ref<HTMLElement>}
        style={{ padding: "160px 0" }}
      >
        {textContent}
      </section>
    );
  }

  return (
    <section
      ref={sectionRef as React.Ref<HTMLElement>}
      style={{ padding: imgStyle === "B" && isWide ? "128px 0" : "128px 0 0" }}
    >
      <SectionLayout
        imgStyle={imgStyle}
        imgCaption="[ Image: Ancient cave paintings, Patagonia ]"
        imgFlip={true}
        isWide={isWide}
      >
        {textContent}
      </SectionLayout>
    </section>
  );
}

// ─── Timeline card ─────────────────────────────────────────────────────────────
function TimelineCard({
  era,
  index,
  total,
  scrollYProgress,
}: {
  era:             Era;
  index:           number;
  total:           number;
  scrollYProgress: MotionValue<number>;
}) {
  const span   = 0.88 / total;
  const start  = index * span;
  const end    = Math.min(start + 0.10, 1);
  const opacity = useTransform(scrollYProgress, [start, end], [0, 1]);
  const y       = useTransform(scrollYProgress, [start, end], [32, 0]);
  const x       = useTransform(scrollYProgress, [start, end], [40, 0]);

  return (
    <motion.div
      style={{
        opacity,
        y,
        x,
        flexShrink:    0,
        width:         248,
        display:       "flex",
        flexDirection: "column",
        gap:           16,
        border:        era.isLast
          ? `1.5px solid ${APPLE_BLUE}`
          : "1px solid rgba(255,255,255,0.09)",
        borderRadius:  20,
        padding:       "20px 20px 24px",
        background:    era.isLast
          ? "rgba(0,122,255,0.07)"
          : "rgba(255,255,255,0.02)",
      }}
    >
      <div style={{ width: "100%", aspectRatio: "4/3", background: "#262626", borderRadius: 12 }} />
      <p
        style={{
          fontFamily:    POPPINS,
          fontWeight:    300,
          fontSize:      11,
          color:         era.isLast ? APPLE_BLUE : "rgba(255,255,255,0.40)",
          margin:        0,
          letterSpacing: "0.08em",
          textTransform: "uppercase",
        }}
      >
        {era.year}
      </p>
      <p
        style={{
          fontFamily: POPPINS,
          fontWeight: 300,
          fontSize:   14,
          color:      "rgba(255,255,255,0.70)",
          margin:     0,
          lineHeight: 1.6,
        }}
      >
        {era.desc}
      </p>
    </motion.div>
  );
}

// ─── History timeline (sticky scroll-driven horizontal reveal) ─────────────────
function HistoryTimeline() {
  const containerRef   = useRef<HTMLDivElement>(null);
  const rowRef         = useRef<HTMLDivElement>(null);
  const maxTranslateMV = useMotionValue(0);
  const rowX           = useMotionValue(80);

  const { scrollYProgress } = useScroll({
    target:  containerRef,
    offset:  ["start start", "end end"],
  });

  useEffect(() => {
    const measure = () => {
      const rowWidth = rowRef.current?.scrollWidth ?? 0;
      const leftPad  = Math.max(window.innerWidth * 0.07, 40);
      maxTranslateMV.set(Math.max(0, rowWidth - window.innerWidth + leftPad * 2 + 40));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [maxTranslateMV]);

  useEffect(() => {
    const update = () => {
      const leftPad = Math.max(window.innerWidth * 0.07, 40);
      rowX.set(leftPad - scrollYProgress.get() * maxTranslateMV.get());
    };
    const u1 = scrollYProgress.on("change", update);
    const u2 = maxTranslateMV.on("change", update);
    update();
    return () => { u1(); u2(); };
  }, [scrollYProgress, maxTranslateMV, rowX]);

  return (
    <div ref={containerRef} style={{ height: "650vh" }}>
      <div
        style={{
          position:   "sticky",
          top:        0,
          height:     "100vh",
          overflow:   "hidden",
          display:    "flex",
          alignItems: "center",
        }}
      >
        <p
          style={{
            ...labelStyle,
            position:  "absolute",
            top:       80,
            left:      "50%",
            transform: "translateX(-50%)",
            margin:    0,
            whiteSpace: "nowrap",
          }}
        >
          The evolution of memory
        </p>

        <motion.div
          ref={rowRef}
          style={{ display: "flex", gap: 20, x: rowX }}
        >
          {ERAS.map((era, i) => (
            <TimelineCard
              key={era.year}
              era={era}
              index={i}
              total={ERAS.length}
              scrollYProgress={scrollYProgress}
            />
          ))}
        </motion.div>
      </div>
    </div>
  );
}

// ─── Act III ───────────────────────────────────────────────────────────────────
function ActIIISection({
  imgStyle,
  isWide,
  sectionRef,
  isActive,
}: {
  imgStyle:   string;
  isWide:     boolean;
  sectionRef: React.RefObject<HTMLElement | null>;
  isActive:   boolean;
}) {
  const isD = imgStyle === "D";

  const textContent = (
    <div
      style={{
        maxWidth:   isD ? 512 : 540,
        margin:     "0 auto",
        padding:    imgStyle === "B" && isWide ? 0 : "0 48px",
        opacity:    isD ? (isActive ? 1 : 0.6) : 1,
        transition: "opacity 300ms",
      }}
    >
      <FadeUp disabled={isD}>
        <p style={labelStyle}>III.</p>
      </FadeUp>
      <FadeUp delay={0.08} disabled={isD}>
        <h2
          style={{
            ...h2Style,
            fontSize: isD ? "clamp(2.5rem, 5vw, 3.2rem)" : "clamp(2rem, 4vw, 3rem)",
          }}
        >
          The only gift that outlasts you.
        </h2>
      </FadeUp>
      <div style={{ display: "flex", flexDirection: "column", gap: isD ? 32 : 24 }}>
        {ACT3_PARAGRAPHS.map((text, i) => (
          <FadeUp key={i} delay={0.1 + i * 0.07} disabled={isD}>
            <p
              style={{
                ...bodyTextStyle,
                fontSize: isD ? "clamp(1.1rem, 1.4vw, 1.2rem)" : bodyTextStyle.fontSize,
              }}
            >
              {text}
            </p>
          </FadeUp>
        ))}
      </div>
    </div>
  );

  if (isD) {
    return (
      <section
        ref={sectionRef as React.Ref<HTMLElement>}
        style={{ padding: "160px 0" }}
      >
        {textContent}
      </section>
    );
  }

  return (
    <section
      ref={sectionRef as React.Ref<HTMLElement>}
      style={{ padding: imgStyle === "B" && isWide ? "128px 0" : "128px 0 96px" }}
    >
      <SectionLayout
        imgStyle={imgStyle}
        imgCaption="[ Image: Multi-generational family moment ]"
        imgFlip={false}
        isWide={isWide}
      >
        {textContent}
      </SectionLayout>
    </section>
  );
}

// ─── Founder's note ────────────────────────────────────────────────────────────
function FoundersNote({ noAnim = false }: { noAnim?: boolean }) {
  return (
    <section style={{ padding: "0 48px" }}>
      <div
        style={{
          maxWidth:  540,
          margin:    "0 auto",
          borderTop: "1px solid rgba(255,255,255,0.10)",
          padding:   "96px 0",
          textAlign: "center",
        }}
      >
        <FadeUp disabled={noAnim}>
          <div style={{ display: "flex", flexDirection: "column", gap: 28 }}>
            {FOUNDERS_PARAGRAPHS.map((para, i) => (
              <p
                key={i}
                style={{
                  fontFamily: POPPINS,
                  fontWeight: 400,
                  fontStyle:  "italic",
                  fontSize:   "clamp(1.1rem, 1.55vw, 1.28rem)",
                  color:      "rgba(255,255,255,0.80)",
                  lineHeight: 1.78,
                  margin:     0,
                }}
              >
                {para}
              </p>
            ))}
          </div>
        </FadeUp>
        <FadeUp delay={0.2} disabled={noAnim}>
          <p
            style={{
              fontFamily:   POPPINS,
              fontWeight:   300,
              fontSize:     14,
              color:        "rgba(255,255,255,0.40)",
              marginTop:    40,
              marginBottom: 0,
            }}
          >
            — Nicholas & Andres, Co-founders of MyStory
          </p>
        </FadeUp>
      </div>
    </section>
  );
}

// ─── Final CTA ─────────────────────────────────────────────────────────────────
function FinalCTA({ noAnim = false }: { noAnim?: boolean }) {
  return (
    <section style={{ padding: "128px 48px", textAlign: "center" }}>
      <FadeUp disabled={noAnim}>
        <h2
          style={{
            fontFamily: POPPINS,
            fontWeight: 400,
            fontSize:   "clamp(2.4rem, 5vw, 4rem)",
            color:      "#fff",
            margin:     0,
            lineHeight: 1.1,
          }}
        >
          Your story is waiting to be told.
        </h2>
        <p
          style={{
            fontFamily:   POPPINS,
            fontWeight:   300,
            fontSize:     "clamp(1rem, 1.3vw, 1.08rem)",
            color:        "rgba(255,255,255,0.50)",
            marginTop:    20,
            marginBottom: 0,
            lineHeight:   1.7,
          }}
        >
          Start today. Or give someone you love the greatest gift they&apos;ll ever receive.
        </p>
      </FadeUp>
      <FadeUp delay={0.15} disabled={noAnim}>
        <div
          style={{
            display:        "flex",
            justifyContent: "center",
            flexWrap:       "wrap",
            gap:            16,
            marginTop:      40,
          }}
        >
          <a
            href="#"
            style={{
              fontFamily:     POPPINS,
              fontWeight:     400,
              fontSize:       16,
              color:          "#fff",
              background:     APPLE_BLUE,
              borderRadius:   9999,
              padding:        "14px 32px",
              textDecoration: "none",
              display:        "inline-block",
            }}
          >
            Tell My Story
          </a>
          <a
            href="#"
            style={{
              fontFamily:     POPPINS,
              fontWeight:     400,
              fontSize:       16,
              color:          "#fff",
              background:     "transparent",
              border:         "1px solid rgba(255,255,255,0.35)",
              borderRadius:   9999,
              padding:        "14px 32px",
              textDecoration: "none",
              display:        "inline-block",
            }}
          >
            Gift MyStory
          </a>
        </div>
      </FadeUp>
    </section>
  );
}

// ─── Footer ────────────────────────────────────────────────────────────────────
const FOOTER_LINKS = [
  "Connect", "Instagram", "Careers",
  "Privacy Policy", "Terms of Service", "Support",
] as const;

function MissionFooter() {
  return (
    <footer
      style={{
        position:       "fixed",
        bottom:         0,
        left:           0,
        right:          0,
        zIndex:         0,
        background:     DARK,
        padding:        "28px 40px",
        height:         FOOTER_H,
        display:        "flex",
        alignItems:     "center",
        justifyContent: "space-between",
      }}
    >
      <div style={{ display: "flex", flexDirection: "column", gap: 6 }}>
        <span style={{ fontFamily: POPPINS, fontWeight: 400, fontSize: 16, color: "#fff" }}>
          MyStory
        </span>
        <p style={{ fontFamily: POPPINS, fontWeight: 300, fontSize: 14, color: "rgba(255,255,255,0.60)", margin: 0 }}>
          © 2026 MyStory Digital Archive, LLC. All Rights Reserved.
        </p>
      </div>
      <nav style={{ display: "flex", gap: 20, flexWrap: "wrap", justifyContent: "flex-end", alignItems: "center" }}>
        {FOOTER_LINKS.map((label) => (
          <a
            key={label}
            href="#"
            style={{
              fontFamily:     POPPINS,
              fontWeight:     300,
              fontSize:       15,
              color:          "rgba(255,255,255,0.80)",
              textDecoration: "none",
              whiteSpace:     "nowrap",
            }}
          >
            {label}
          </a>
        ))}
      </nav>
    </footer>
  );
}

// ─── Biographer bar (Version D) ────────────────────────────────────────────────
function BiographerBar({
  playing,
  progress,
  onTogglePlay,
  onTurnOff,
}: {
  playing:      boolean;
  progress:     number;
  onTogglePlay: () => void;
  onTurnOff:    () => void;
}) {
  return (
    <motion.div
      initial={{ y: 80, opacity: 0 }}
      animate={{ y: 0,  opacity: 1 }}
      exit={{ y: 80, opacity: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      style={{
        position:             "fixed",
        bottom:               0,
        left:                 0,
        right:                0,
        zIndex:               50,
        height:               80,
        background:           "rgba(0,0,0,0.80)",
        backdropFilter:       "blur(24px)",
        WebkitBackdropFilter: "blur(24px)",
        display:              "flex",
        alignItems:           "center",
        padding:              "0 24px",
        gap:                  20,
      }}
    >
      {/* Left: avatar + name */}
      <div style={{ display: "flex", alignItems: "center", gap: 12, flexShrink: 0 }}>
        <div
          style={{
            width:        40,
            height:       40,
            borderRadius: 9999,
            background:   "#404040",
            flexShrink:   0,
          }}
        />
        <div className="hidden sm:block">
          <p style={{ fontFamily: POPPINS, fontWeight: 400, fontSize: 14, color: "#fff", margin: 0 }}>
            Edmund
          </p>
          <p style={{ fontFamily: POPPINS, fontWeight: 300, fontSize: 12, color: "rgba(255,255,255,0.50)", margin: 0 }}>
            Your MyStory Biographer
          </p>
        </div>
      </div>

      {/* Center: play/pause + progress bar */}
      <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 16 }}>
        <button
          onClick={onTogglePlay}
          style={{
            width:          48,
            height:         48,
            borderRadius:   9999,
            background:     "rgba(255,255,255,0.10)",
            border:         "none",
            cursor:         "pointer",
            display:        "flex",
            alignItems:     "center",
            justifyContent: "center",
            flexShrink:     0,
          }}
        >
          {playing ? (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
              <rect x="3" y="2" width="4" height="12" rx="1" />
              <rect x="9" y="2" width="4" height="12" rx="1" />
            </svg>
          ) : (
            <svg width="16" height="16" viewBox="0 0 16 16" fill="white">
              <path d="M4 2.5l10 5.5-10 5.5V2.5z" />
            </svg>
          )}
        </button>

        <div
          style={{
            flex:         1,
            height:       2,
            background:   "rgba(255,255,255,0.10)",
            borderRadius: 9999,
            overflow:     "hidden",
          }}
        >
          <div
            style={{
              width:        `${progress * 100}%`,
              height:       "100%",
              background:   APPLE_BLUE,
              borderRadius: 9999,
              transition:   "width 100ms linear",
            }}
          />
        </div>
      </div>

      {/* Right: turn off */}
      <button
        onClick={onTurnOff}
        style={{
          background: "none",
          border:     "none",
          cursor:     "pointer",
          fontFamily: POPPINS,
          fontWeight: 300,
          fontSize:   12,
          color:      "rgba(255,255,255,0.40)",
          flexShrink: 0,
          whiteSpace: "nowrap",
        }}
      >
        Turn off biographer
      </button>
    </motion.div>
  );
}

// ─── Resume pill (Version D, biographer off) ──────────────────────────────────
function ResumePill({ onResume }: { onResume: () => void }) {
  return (
    <motion.button
      initial={{ opacity: 0, scale: 0.9 }}
      animate={{ opacity: 1, scale: 1 }}
      exit={{ opacity: 0, scale: 0.9 }}
      transition={{ duration: 0.3 }}
      onClick={onResume}
      style={{
        position:             "fixed",
        bottom:               24,
        right:                24,
        zIndex:               50,
        background:           "rgba(255,255,255,0.10)",
        backdropFilter:       "blur(12px)",
        WebkitBackdropFilter: "blur(12px)",
        border:               "1px solid rgba(255,255,255,0.15)",
        borderRadius:         9999,
        padding:              "10px 20px",
        cursor:               "pointer",
        fontFamily:           POPPINS,
        fontWeight:           300,
        fontSize:             14,
        color:                "#fff",
      }}
    >
      Resume biographer
    </motion.button>
  );
}

// ─── Page ──────────────────────────────────────────────────────────────────────
export default function MissionPage() {
  const [imgStyle, setImgStyleRaw] = useState("A");
  const [isWide,   setIsWide]      = useState(true);

  // Version D — biographer state
  const [bioActive,     setBioActive]     = useState(false);
  const [bioPlaying,    setBioPlaying]    = useState(false);
  const [bioProgress,   setBioProgress]   = useState(0);
  const [activeSection, setActiveSection] = useState("hero");

  const audioRef         = useRef<HTMLAudioElement | null>(null);
  const progressTimerRef = useRef<ReturnType<typeof setInterval> | null>(null);

  // Section refs
  const heroSectionRef = useRef<HTMLElement | null>(null);
  const act1Ref        = useRef<HTMLElement | null>(null);
  const act2Ref        = useRef<HTMLElement | null>(null);
  const act3Ref        = useRef<HTMLElement | null>(null);

  // Restore persisted image style
  useEffect(() => {
    const saved = localStorage.getItem(LS_IMG);
    if (saved === "A" || saved === "B" || saved === "C" || saved === "D") {
      setImgStyleRaw(saved);
    }
  }, []);

  // Track viewport width
  useEffect(() => {
    const check = () => setIsWide(window.innerWidth >= 768);
    check();
    window.addEventListener("resize", check);
    return () => window.removeEventListener("resize", check);
  }, []);

  const setImgStyle = (v: string) => {
    setImgStyleRaw(v);
    localStorage.setItem(LS_IMG, v);
  };

  // Version D: init/teardown audio
  useEffect(() => {
    if (imgStyle !== "D") {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current = null;
      }
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
      setBioActive(false);
      setBioPlaying(false);
      setBioProgress(0);
      return;
    }

    const audio = new Audio("/biographer-mission.mp3");
    audioRef.current = audio;
    setBioActive(true);

    audio.play().then(() => {
      setBioPlaying(true);
    }).catch(() => {
      setBioPlaying(false);
    });

    progressTimerRef.current = setInterval(() => {
      if (audio.duration) {
        setBioProgress(audio.currentTime / audio.duration);
      }
    }, 100);

    return () => {
      audio.pause();
      audioRef.current = null;
      if (progressTimerRef.current) {
        clearInterval(progressTimerRef.current);
        progressTimerRef.current = null;
      }
    };
  }, [imgStyle]);

  // Version D: IntersectionObserver for section-aware resume
  useEffect(() => {
    if (imgStyle !== "D") return;

    const timeoutId = setTimeout(() => {
      const sections = [
        { ref: heroSectionRef, key: "hero" },
        { ref: act1Ref,        key: "act1" },
        { ref: act2Ref,        key: "act2" },
        { ref: act3Ref,        key: "act3" },
      ];

      const observer = new IntersectionObserver(
        (entries) => {
          for (const entry of entries) {
            if (entry.isIntersecting) {
              const found = sections.find((s) => s.ref.current === entry.target);
              if (found) setActiveSection(found.key);
            }
          }
        },
        { threshold: 0.3 }
      );

      sections.forEach(({ ref }) => {
        if (ref.current) observer.observe(ref.current);
      });

      return () => observer.disconnect();
    }, 200);

    return () => clearTimeout(timeoutId);
  }, [imgStyle]);

  const handleTogglePlay = () => {
    const audio = audioRef.current;
    if (!audio) return;
    if (bioPlaying) {
      audio.pause();
      setBioPlaying(false);
    } else {
      audio.play().catch(() => {});
      setBioPlaying(true);
    }
  };

  const handleTurnOffBio = () => {
    audioRef.current?.pause();
    setBioPlaying(false);
    setBioActive(false);
  };

  const handleResumeBio = () => {
    const audio = audioRef.current;
    if (!audio) return;
    const ts = BIO_TIMESTAMPS[activeSection] ?? 0;
    audio.currentTime = ts;
    audio.play().catch(() => {});
    setBioPlaying(true);
    setBioActive(true);
  };

  return (
    <div style={{ background: DARK, minHeight: "100vh", position: "relative", zIndex: 1 }}>
      {/* Main content — sits above fixed footer */}
      <div style={{ position: "relative", zIndex: 10 }}>
        <MissionNav />
        <StyleToggle value={imgStyle} onChange={setImgStyle} />

        <HeroSection
          act1Ref={act1Ref}
          sectionRef={heroSectionRef}
        />

        <ActISection
          imgStyle={imgStyle}
          isWide={isWide}
          sectionRef={act1Ref}
          isActive={activeSection === "act1"}
        />
        <ActIISection
          imgStyle={imgStyle}
          isWide={isWide}
          sectionRef={act2Ref}
          isActive={activeSection === "act2"}
        />
        {imgStyle !== "D" && <HistoryTimeline />}
        <ActIIISection
          imgStyle={imgStyle}
          isWide={isWide}
          sectionRef={act3Ref}
          isActive={activeSection === "act3"}
        />

        <div
          style={{
            background:              DARK,
            borderBottomLeftRadius:  24,
            borderBottomRightRadius: 24,
            overflow:                "hidden",
          }}
        >
          <FoundersNote noAnim={imgStyle === "D"} />
          <FinalCTA    noAnim={imgStyle === "D"} />
        </div>

        {/* Spacer — reveals footer on scroll (extra space for biographer bar in D) */}
        <div style={{ height: FOOTER_H + (imgStyle === "D" ? 80 : 0) }} />
      </div>

      {/* Footer — fixed, revealed as content scrolls off */}
      <MissionFooter />

      {/* Version D: biographer bar */}
      <AnimatePresence>
        {imgStyle === "D" && bioActive && (
          <BiographerBar
            key="bio-bar"
            playing={bioPlaying}
            progress={bioProgress}
            onTogglePlay={handleTogglePlay}
            onTurnOff={handleTurnOffBio}
          />
        )}
      </AnimatePresence>

      {/* Version D: resume pill */}
      <AnimatePresence>
        {imgStyle === "D" && !bioActive && (
          <ResumePill key="resume-pill" onResume={handleResumeBio} />
        )}
      </AnimatePresence>
    </div>
  );
}
