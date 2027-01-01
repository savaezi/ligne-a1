/* Original flat SVG pictogram scenes for every vocabulary word.
   Each word maps to a semantic glyph (optionally + a badge glyph); the
   background shape, palette and accents vary deterministically by word,
   so no two cards repeat the same generic icon. Numbers, colours, days,
   months and flags have dedicated generators. */

import type { ReactNode } from "react";

const INK = "#17172B";
type G = (a: string, b: string) => ReactNode;

const person = (
  skin: string, hair: string, top: string, pants: string,
  opts: { long?: boolean; curly?: boolean; beard?: boolean; glasses?: boolean; hat?: string; skirt?: string; cap?: string } = {},
): G => () => (
  <g>
    {opts.long && <path d="M78 34 q-8 44 2 66 l10 0 q-6 -32 -4 -54z M122 34 q8 44 -2 66 l-10 0 q6 -32 4 -54z" fill={hair} />}
    {opts.curly && <g fill={hair}><circle cx="80" cy="36" r="13" /><circle cx="120" cy="36" r="13" /><circle cx="78" cy="54" r="10" /><circle cx="122" cy="54" r="10" /></g>}
    <rect x="86" y="98" width="12" height="30" rx="6" fill={pants} />
    <rect x="102" y="98" width="12" height="30" rx="6" fill={pants} />
    <ellipse cx="90" cy="131" rx="10" ry="5" fill={INK} />
    <ellipse cx="110" cy="131" rx="10" ry="5" fill={INK} />
    {opts.skirt
      ? <><rect x="80" y="66" width="40" height="24" rx="10" fill={top} stroke={INK} strokeWidth="2.5" />
          <path d="M80 88 h40 l9 24 q-29 7 -58 0z" fill={opts.skirt} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" /></>
      : <rect x="78" y="64" width="44" height="40" rx="13" fill={top} stroke={INK} strokeWidth="2.5" />}
    <path d="M82 74 L62 96 M118 74 L138 96" stroke={top} strokeWidth="12" strokeLinecap="round" />
    <circle cx="60" cy="98" r="6.5" fill={skin} stroke={INK} strokeWidth="2" />
    <circle cx="140" cy="98" r="6.5" fill={skin} stroke={INK} strokeWidth="2" />
    <circle cx="100" cy="44" r="23" fill={skin} />
    {opts.beard && <path d="M82 50 q1 20 18 20 q17 0 18 -20 q-8 8 -18 8 q-10 0 -18 -8z" fill={hair} opacity="0.92" />}
    {opts.curly
      ? <g fill={hair}><circle cx="86" cy="27" r="12" /><circle cx="100" cy="22" r="13" /><circle cx="114" cy="27" r="12" /></g>
      : <path d="M77 42 q2 -24 23 -24 q21 0 23 24 q-11 -11 -23 -11 q-12 0 -23 11z" fill={hair} />}
    {opts.hat && <g><rect x="80" y="6" width="40" height="20" rx="7" fill={opts.hat} stroke={INK} strokeWidth="2.5" /><rect x="70" y="24" width="60" height="7" rx="3.5" fill={opts.hat} stroke={INK} strokeWidth="2.5" /></g>}
    {opts.cap && <g><path d="M80 30 a21 15 0 0 1 40 0z" fill={opts.cap} stroke={INK} strokeWidth="2.5" /><path d="M118 30 q16 0 22 7 q-11 4 -22 1z" fill={opts.cap} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" /></g>}
    <circle cx="92" cy="44" r="3.2" fill={INK} /><circle cx="108" cy="44" r="3.2" fill={INK} />
    {opts.glasses && <g fill="none" stroke={INK} strokeWidth="2.6"><rect x="82" y="37" width="16" height="14" rx="5" /><rect x="102" y="37" width="16" height="14" rx="5" /><path d="M98 43 h4" /></g>}
    <path d="M92 54 q8 7 16 0" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    <circle cx="84" cy="52" r="4.4" fill="#FF9D8A" opacity="0.8" />
    <circle cx="116" cy="52" r="4.4" fill="#FF9D8A" opacity="0.8" />
  </g>
);

const face = (mood: "happy" | "sad" | "tired" | "sick" | "think" | "surprise" | "love" | "angry"): G => (a) => (
  <g>
    <circle cx="100" cy="72" r="46" fill="#FFDDBB" stroke={INK} strokeWidth="3" />
    <path d="M54 66 q4 -44 46 -44 q42 0 46 44 q-22 -20 -46 -20 q-24 0 -46 20z" fill={a} />
    {mood === "happy" && <><path d="M72 74 q8 -9 16 0 M112 74 q8 -9 16 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M80 90 q20 20 40 0 q-20 7 -40 0z" fill="#8A3B2E" /><circle cx="68" cy="90" r="7" fill="#FF9D8A" /><circle cx="132" cy="90" r="7" fill="#FF9D8A" /></>}
    {mood === "sad" && <><path d="M70 62 l16 7 M130 62 l-16 7" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <circle cx="80" cy="78" r="4" fill={INK} /><circle cx="120" cy="78" r="4" fill={INK} />
      <path d="M84 104 q16 -13 32 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M66 84 q7 10 0 15 q-7 -5 0 -15" fill="#0EA5E9" /></>}
    {mood === "tired" && <><path d="M70 76 q10 6 20 0 M110 76 q10 6 20 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <ellipse cx="100" cy="98" rx="9" ry="11" fill="#8A3B2E" />
      <text x="140" y="42" fontSize="30" fontWeight="800" fill={a} fontFamily="'Baloo 2',sans-serif">Z</text>
      <text x="158" y="26" fontSize="20" fontWeight="800" fill={a} fontFamily="'Baloo 2',sans-serif">z</text></>}
    {mood === "sick" && <><path d="M70 72 l16 10 M86 72 l-16 10 M114 72 l16 10 M130 72 l-16 10" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M84 102 q5 -5 10 0 q5 5 10 0 q5 -5 10 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <rect x="66" y="34" width="68" height="16" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
      <path d="M100 38 v8 M96 42 h8" stroke="#FF5A4E" strokeWidth="4" strokeLinecap="round" /></>}
    {mood === "think" && <><circle cx="84" cy="72" r="4" fill={INK} /><circle cx="122" cy="72" r="4" fill={INK} />
      <path d="M68 60 q9 -6 17 -2 M112 64 h18" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <path d="M92 100 q9 -4 17 1" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
      <circle cx="152" cy="34" r="17" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
      <text x="152" y="42" textAnchor="middle" fontSize="24" fontWeight="800" fill={INK} fontFamily="'Baloo 2',sans-serif">?</text></>}
    {mood === "surprise" && <><circle cx="80" cy="74" r="7" fill="#FFFFFF" stroke={INK} strokeWidth="3" /><circle cx="120" cy="74" r="7" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
      <circle cx="80" cy="74" r="3" fill={INK} /><circle cx="120" cy="74" r="3" fill={INK} />
      <ellipse cx="100" cy="100" rx="10" ry="13" fill="#8A3B2E" />
      <path d="M44 44 l-8 -12 M156 44 l8 -12" stroke={a} strokeWidth="5" strokeLinecap="round" /></>}
    {mood === "love" && <><path d="M80 66 c-8 -10 -24 -2 -18 10 c4 8 18 14 18 14 c0 0 14 -6 18 -14 c6 -12 -10 -20 -18 -10z" fill="#FF5A4E" />
      <path d="M120 66 c-8 -10 -24 -2 -18 10 c4 8 18 14 18 14 c0 0 14 -6 18 -14 c6 -12 -10 -20 -18 -10z" fill="#FF5A4E" />
      <path d="M82 98 q18 14 36 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" /></>}
    {mood === "angry" && <><path d="M68 60 l20 9 M132 60 l-20 9" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <circle cx="80" cy="80" r="4" fill={INK} /><circle cx="120" cy="80" r="4" fill={INK} />
      <path d="M84 104 h32" stroke={INK} strokeWidth="5" strokeLinecap="round" />
      <path d="M146 36 q10 2 8 12 q-2 8 -12 8" fill="none" stroke="#FF5A4E" strokeWidth="4" strokeLinecap="round" /></>}
  </g>
);

const GLYPHS: Record<string, G> = {
  woman: person("#F2C29B", "#3B2314", "#FF5A4E", "#3D5AFE", { long: true, skirt: "#FFB000" }),
  woman2: person("#C68642", "#17172B", "#8E5CF7", "#EC4899", { curly: true, skirt: "#EC4899" }),
  man: person("#E8B08A", "#241A12", "#00A676", "#17172B", { beard: true, glasses: true }),
  man2: person("#FFDDBB", "#E9B44C", "#3D5AFE", "#F97316", { cap: "#FFB000" }),
  girl: person("#F2C29B", "#7A3B14", "#EC4899", "#3D5AFE", { long: true, skirt: "#8E5CF7" }),
  boy: person("#E8B08A", "#241A12", "#F97316", "#00A676", { cap: "#FF5A4E" }),
  baby: (a) => (<g><circle cx="100" cy="66" r="34" fill="#FFDDBB" stroke={INK} strokeWidth="3" />
    <path d="M100 32 q4 -14 18 -12" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <circle cx="88" cy="64" r="3.6" fill={INK} /><circle cx="112" cy="64" r="3.6" fill={INK} />
    <ellipse cx="100" cy="80" rx="8" ry="6" fill="#8A3B2E" />
    <circle cx="76" cy="78" r="6" fill="#FF9D8A" /><circle cx="124" cy="78" r="6" fill="#FF9D8A" />
    <path d="M64 108 q36 -18 72 0 l-6 26 h-60z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>),
  grandma: person("#F2C29B", "#D8D8EA", "#7A5EA8", "#33414D", { glasses: true, skirt: "#33414D" }),
  grandpa: person("#E8B08A", "#D8D8EA", "#33414D", "#5A6672", { beard: true, glasses: true }),
  teacher: (a: string, b: string) => (<g>{person("#F2C29B", "#3B2314", a, "#17172B", { long: true })(a, b)}
    <rect x="128" y="30" width="58" height="44" rx="6" fill="#14532D" stroke="#8A5A2B" strokeWidth="5" />
    <text x="157" y="62" textAnchor="middle" fontSize="26" fontWeight="800" fill="#FFFFFF" fontFamily="'Baloo 2',sans-serif">Aa</text></g>),
  student: (a: string, b: string) => (<g>{person("#FFDDBB", "#241A12", a, "#3D5AFE", {})(a, b)}
    <rect x="52" y="70" width="26" height="38" rx="9" fill={b} stroke={INK} strokeWidth="2.5" />
    <rect x="58" y="80" width="14" height="16" rx="4" fill="#FFFFFF" opacity="0.85" /></g>),
  doctor: (a: string, b: string) => (<g>{person("#C68642", "#17172B", "#FFFFFF", "#0EA5E9", { curly: true })(a, b)}
    <path d="M84 66 v18 a16 16 0 0 0 32 0 v-18" fill="none" stroke={INK} strokeWidth="4" />
    <circle cx="116" cy="92" r="8" fill={b} stroke={INK} strokeWidth="2.5" />
    <path d="M100 74 v10 M95 79 h10" stroke="#FF5A4E" strokeWidth="4" strokeLinecap="round" /></g>),
  baker: (a: string, b: string) => (<g>{person("#F2C29B", "#3B2314", "#FFFFFF", "#8A5A2B", { hat: "#FFFFFF" })(a, b)}
    <ellipse cx="142" cy="104" rx="26" ry="15" fill="#E9B44C" stroke={INK} strokeWidth="2.5" transform="rotate(-18 142 104)" />
    <path d="M128 96 l8 8 M142 92 l8 8" stroke="#B7791F" strokeWidth="4" strokeLinecap="round" /></g>),
  cook: (a: string, b: string) => (<g>{person("#E8B08A", "#241A12", "#FFFFFF", "#17172B", { hat: "#FFFFFF", beard: true })(a, b)}
    <circle cx="146" cy="102" r="20" fill="#33414D" stroke={INK} strokeWidth="2.5" />
    <circle cx="146" cy="102" r="13" fill={b} /><path d="M160 92 l22 -14" stroke={INK} strokeWidth="6" strokeLinecap="round" /></g>),
  musician: (a: string, b: string) => (<g>{person("#C68642", "#17172B", a, "#17172B", { curly: true })(a, b)}
    <ellipse cx="140" cy="104" rx="24" ry="19" fill="#B7791F" stroke={INK} strokeWidth="2.5" transform="rotate(-24 140 104)" />
    <circle cx="140" cy="104" r="8" fill="#5A3A14" />
    <path d="M152 90 L184 58" stroke="#8A5A2B" strokeWidth="8" strokeLinecap="round" />
    <text x="44" y="52" fontSize="34" fontWeight="800" fill={b} fontFamily="'Baloo 2',sans-serif">♪</text></g>),
  artist: (a: string, b: string) => (<g>{person("#FFDDBB", "#7A3B14", a, "#17172B", { long: true, hat: "#17172B" })(a, b)}
    <path d="M126 84 q34 -8 40 16 q4 24 -24 28 q-26 4 -30 -16 q-3 -22 14 -28z" fill="#F3EAD8" stroke={INK} strokeWidth="2.5" />
    <circle cx="142" cy="96" r="6" fill="#FF5A4E" /><circle cx="156" cy="108" r="6" fill={b} /><circle cx="140" cy="114" r="6" fill="#FFB000" /></g>),
  worker: (a: string, b: string) => (<g>{person("#E8B08A", "#241A12", a, "#33414D", { hat: "#FFB000", beard: true })(a, b)}
    <path d="M136 116 l26 -26 M150 82 l14 14 l-8 8 l-14 -14z" fill={b} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" /></g>),
  engineer: (a: string, b: string) => (<g>{person("#F2C29B", "#3B2314", a, "#17172B", { glasses: true })(a, b)}
    <circle cx="146" cy="100" r="17" fill="none" stroke={b} strokeWidth="9" strokeDasharray="9 7" />
    <circle cx="146" cy="100" r="6" fill={INK} /></g>),
  journalist: (a: string, b: string) => (<g>{person("#C68642", "#17172B", a, "#17172B", { curly: true })(a, b)}
    <rect x="130" y="78" width="8" height="34" rx="4" fill={INK} transform="rotate(18 134 95)" />
    <circle cx="142" cy="70" r="15" fill={b} stroke={INK} strokeWidth="2.5" />
    <path d="M132 62 a14 14 0 0 1 20 0 M130 72 a16 16 0 0 0 24 0" fill="none" stroke="#FFFFFF" strokeWidth="3" /></g>),
  actor: (a: string, b: string) => (<g>{person("#FFDDBB", "#241A12", a, "#17172B", {})(a, b)}
    <path d="M146 44 l5 12 13 2 -9 9 2 13 -11 -6 -11 6 2 -13 -9 -9 13 -2z" fill="#FFB000" stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <path d="M40 110 q-6 -34 14 -52 M160 110 q6 -34 -14 -52" fill="none" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  seller: (a: string, b: string) => (<g>{person("#F2C29B", "#3B2314", a, "#17172B", { long: true })(a, b)}
    <path d="M124 92 h44 l-6 40 h-32z" fill={b} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M136 92 a10 12 0 0 1 20 0" fill="none" stroke={INK} strokeWidth="4" /></g>),
  family: (a: string, b: string) => (<g>
    <g transform="translate(-34 6) scale(0.86)">{person("#F2C29B", "#3B2314", a, "#3D5AFE", { long: true, skirt: "#FFB000" })(a, b)}</g>
    <g transform="translate(38 6) scale(0.86)">{person("#E8B08A", "#241A12", b, "#17172B", { beard: true })(a, b)}</g>
    <g transform="translate(2 44) scale(0.62)">{person("#FFDDBB", "#7A3B14", "#EC4899", "#3D5AFE", { cap: "#FF5A4E" })(a, b)}</g></g>),
  friends: (a: string, b: string) => (<g>
    <g transform="translate(-36 8) scale(0.88)">{person("#C68642", "#17172B", a, "#EC4899", { curly: true, skirt: "#EC4899" })(a, b)}</g>
    <g transform="translate(38 8) scale(0.88)">{person("#FFDDBB", "#E9B44C", b, "#F97316", { cap: "#FFB000" })(a, b)}</g>
    <path d="M100 34 c-6 -8 -19 -2 -15 8 c3 7 15 12 15 12 c0 0 12 -5 15 -12 c4 -10 -9 -16 -15 -8z" fill="#FF5A4E" /></g>),
  couple: (a: string, b: string) => (<g>
    <g transform="translate(-34 8) scale(0.88)">{person("#F2C29B", "#3B2314", a, "#3D5AFE", { long: true, skirt: "#FF5A4E" })(a, b)}</g>
    <g transform="translate(38 8) scale(0.88)">{person("#E8B08A", "#241A12", b, "#17172B", { beard: true, glasses: true })(a, b)}</g>
    <path d="M100 30 c-7 -9 -22 -2 -17 9 c4 8 17 13 17 13 c0 0 13 -5 17 -13 c5 -11 -10 -18 -17 -9z" fill="#EC4899" /></g>),
  faceHappy: face("happy"), faceSad: face("sad"), faceTired: face("tired"), faceSick: face("sick"),
  faceThink: face("think"), faceSurprise: face("surprise"), faceLove: face("love"), faceAngry: face("angry"),
};

Object.assign(GLYPHS, {
  book: (a: string, b: string) => (<g><path d="M100 34 q-34 -16 -62 -6 v84 q28 -10 62 6 q34 -16 62 -6 v-84 q-28 -10 -62 6z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M100 34 v84" stroke={INK} strokeWidth="3" />
    <path d="M50 48 q22 -7 40 2 M50 66 q22 -7 40 2 M50 84 q22 -7 40 2 M110 50 q18 -9 40 -2 M110 68 q18 -9 40 -2" fill="none" stroke={a} strokeWidth="5" strokeLinecap="round" />
    <path d="M132 28 v34 l-9 -8 l-9 8 v-34z" fill={b} /></g>),
  notebook: (a: string, b: string) => (<g><rect x="58" y="22" width="88" height="100" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <rect x="58" y="22" width="88" height="26" rx="10" fill={a} />
    {[38, 58, 78, 98].map((y) => <circle key={y} cx="58" cy={y + 6} r="6" fill="none" stroke={b} strokeWidth="4" />)}
    <path d="M78 66 h52 M78 84 h52 M78 102 h34" stroke="#B9B9CC" strokeWidth="5" strokeLinecap="round" /></g>),
  pen: (a: string, b: string) => (<g><path d="M52 118 L128 30 q10 -10 20 0 q10 10 0 20 L72 128 l-28 8z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M52 118 l20 10 M118 40 l20 20" stroke={INK} strokeWidth="3" />
    <path d="M36 136 q44 -14 92 -6" fill="none" stroke={b} strokeWidth="6" strokeLinecap="round" /></g>),
  pencil: (_a: string, b: string) => (<g><path d="M58 112 L132 26 l18 18 L76 130 l-30 8z" fill="#FFB000" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M58 112 l18 18 M132 26 l18 18" stroke={INK} strokeWidth="3" />
    <path d="M46 138 l12 -16 l10 10z" fill={INK} /><rect x="128" y="20" width="26" height="16" rx="5" fill={b} transform="rotate(45 141 28)" /></g>),
  eraser: (a: string, b: string) => (<g><path d="M44 96 L104 40 q10 -8 20 0 l24 22 q8 8 0 18 l-34 34 H62 q-12 0 -18 -8z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M44 96 h70 l-14 18 H62z" fill={b} />
    <path d="M36 128 h84" stroke={INK} strokeWidth="5" strokeLinecap="round" strokeDasharray="2 12" /></g>),
  bag: (a: string, b: string) => (<g><path d="M64 52 a36 30 0 0 1 72 0" fill="none" stroke={INK} strokeWidth="7" />
    <rect x="48" y="50" width="104" height="80" rx="18" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="72" y="78" width="56" height="36" rx="10" fill={b} stroke={INK} strokeWidth="2.5" />
    <path d="M48 74 h104" stroke={INK} strokeWidth="3" opacity="0.35" /></g>),
  suitcase: (a: string, b: string) => (<g><rect x="76" y="18" width="48" height="24" rx="11" fill="none" stroke={INK} strokeWidth="7" />
    <rect x="40" y="40" width="120" height="88" rx="18" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M40 84 h120" stroke={INK} strokeWidth="4" opacity="0.25" />
    <rect x="88" y="74" width="24" height="22" rx="6" fill={INK} />
    <circle cx="62" cy="60" r="9" fill={b} /><circle cx="140" cy="108" r="9" fill="#FF5A4E" />
    <path d="M126 54 l7 12 h-14z" fill="#FFFFFF" /></g>),
  table: (a: string, b: string) => (<g><rect x="30" y="58" width="140" height="14" rx="6" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M48 72 v56 M152 72 v56" stroke={INK} strokeWidth="9" strokeLinecap="round" />
    <ellipse cx="76" cy="50" rx="22" ry="8" fill="#FFFFFF" stroke={b} strokeWidth="4" />
    <rect x="118" y="34" width="18" height="24" rx="4" fill={b} /></g>),
  chair: (a: string, b: string) => (<g><rect x="66" y="20" width="68" height="56" rx="12" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="58" y="76" width="84" height="16" rx="8" fill={b} stroke={INK} strokeWidth="3" />
    <path d="M72 92 v38 M128 92 v38" stroke={INK} strokeWidth="9" strokeLinecap="round" /></g>),
  sofa: (a: string, b: string) => (<g><rect x="44" y="44" width="112" height="58" rx="18" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="28" y="72" width="34" height="44" rx="14" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="138" y="72" width="34" height="44" rx="14" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="62" y="78" width="34" height="30" rx="9" fill={b} /><rect x="104" y="78" width="34" height="30" rx="9" fill="#FFFFFF" opacity="0.85" />
    <path d="M52 118 v12 M148 118 v12" stroke={INK} strokeWidth="8" strokeLinecap="round" /></g>),
  bed: (a: string, b: string) => (<g><rect x="28" y="52" width="16" height="72" rx="7" fill="#8A5A2B" />
    <rect x="28" y="84" width="146" height="30" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M84 84 h90 v30 h-90z" fill={a} />
    <rect x="46" y="70" width="44" height="22" rx="10" fill="#FFFFFF" stroke={b} strokeWidth="4" />
    <text x="150" y="48" fontSize="30" fontWeight="800" fill={b} fontFamily="'Baloo 2',sans-serif">Z z</text></g>),
  door: (a: string, b: string) => (<g><rect x="62" y="14" width="76" height="118" rx="10" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="76" y="28" width="48" height="38" rx="7" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.8" />
    <rect x="76" y="78" width="48" height="38" rx="7" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.8" />
    <circle cx="126" cy="76" r="6" fill={b} stroke={INK} strokeWidth="2" />
    <path d="M40 132 h120" stroke={INK} strokeWidth="6" strokeLinecap="round" /></g>),
  window: (a: string, b: string) => (<g><rect x="48" y="18" width="104" height="104" rx="10" fill="#BFE3FF" stroke={INK} strokeWidth="4" />
    <path d="M100 18 v104 M48 70 h104" stroke={INK} strokeWidth="5" />
    <circle cx="128" cy="42" r="14" fill="#FFB000" />
    <path d="M48 122 l30 -34 l22 22 l20 -28 l32 40z" fill={a} opacity="0.85" />
    <path d="M38 132 h124" stroke={b} strokeWidth="8" strokeLinecap="round" /></g>),
  computer: (a: string, b: string) => (<g><rect x="36" y="30" width="128" height="84" rx="12" fill={INK} />
    <rect x="46" y="40" width="108" height="64" rx="7" fill={a} />
    <path d="M58 58 h60 M58 74 h84 M58 90 h44" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.9" />
    <circle cx="138" cy="58" r="9" fill={b} />
    <path d="M100 114 v12 M66 134 h68" stroke={INK} strokeWidth="9" strokeLinecap="round" /></g>),
  laptop: (a: string, b: string) => (<g><rect x="48" y="26" width="104" height="78" rx="10" fill={INK} />
    <rect x="57" y="35" width="86" height="60" rx="6" fill={a} />
    <circle cx="100" cy="65" r="17" fill="#FFFFFF" opacity="0.9" />
    <path d="M100 54 v11 l8 6" stroke={b} strokeWidth="5" fill="none" strokeLinecap="round" />
    <path d="M36 116 h128 l10 16 h-148z" fill="#B9B9CC" stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>),
  phone: (a: string, b: string) => (<g><rect x="70" y="14" width="60" height="116" rx="14" fill={INK} />
    <rect x="78" y="26" width="44" height="84" rx="7" fill={a} />
    <circle cx="100" cy="120" r="5" fill="#FFFFFF" />
    <path d="M88 52 q12 -12 24 0 M82 40 q18 -18 36 0" fill="none" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" />
    <circle cx="100" cy="66" r="7" fill={b} />
    <path d="M84 92 h32" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" /></g>),
  key: (a: string, b: string) => (<g><circle cx="66" cy="66" r="34" fill="none" stroke={a} strokeWidth="15" />
    <path d="M92 92 L156 128 M134 114 l16 -4 M148 122 l14 -2" stroke={a} strokeWidth="15" strokeLinecap="round" />
    <circle cx="66" cy="66" r="10" fill={b} /></g>),
  clock: (a: string, b: string) => (<g><circle cx="100" cy="72" r="54" fill="#FFFFFF" stroke={a} strokeWidth="11" />
    {[0, 90, 180, 270].map((deg) => <circle key={deg} cx={100 + 40 * Math.sin(deg * Math.PI / 180)} cy={72 - 40 * Math.cos(deg * Math.PI / 180)} r="5" fill={INK} />)}
    <path d="M100 72 V40 M100 72 l24 14" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    <circle cx="100" cy="72" r="8" fill={b} /></g>),
  calendar: (a: string, b: string) => (<g><rect x="44" y="30" width="112" height="100" rx="12" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M44 42 a12 12 0 0 1 12 -12 h88 a12 12 0 0 1 12 12 v22 h-112z" fill={a} />
    <path d="M70 18 v24 M130 18 v24" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    {[0, 1, 2].map((r) => [0, 1, 2, 3].map((c) => (
      <circle key={`${r}-${c}`} cx={68 + c * 22} cy={86 + r * 20} r="6" fill={r === 1 && c === 2 ? b : "#D8D8EA"} />)))}</g>),
  map: (a: string, b: string) => (<g><path d="M34 34 l44 -12 l44 12 l44 -12 v84 l-44 12 l-44 -12 l-44 12z" fill="#F3EAD8" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M78 22 v84 M122 34 v84" stroke={INK} strokeWidth="3" opacity="0.4" />
    <path d="M48 92 q30 -34 54 -20 q24 12 44 -22" fill="none" stroke={a} strokeWidth="6" strokeDasharray="2 11" strokeLinecap="round" />
    <path d="M146 34 c-12 0 -20 9 -20 19 c0 14 20 30 20 30 c0 0 20 -16 20 -30 c0 -10 -8 -19 -20 -19z" fill={b} stroke={INK} strokeWidth="2.5" />
    <circle cx="146" cy="53" r="7" fill="#FFFFFF" /></g>),
  ticket: (a: string, b: string) => (<g><path d="M30 48 h140 v18 a14 14 0 0 0 0 28 v18 h-140 v-18 a14 14 0 0 0 0 -28z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M128 48 v64" stroke="#FFFFFF" strokeWidth="4" strokeDasharray="3 9" />
    <path d="M46 66 h58 M46 84 h40" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" />
    <path d="M149 66 l4 9 10 1 -7 7 2 10 -9 -5 -9 5 2 -10 -7 -7 10 -1z" fill={b} /></g>),
  money: (a: string, b: string) => (<g><rect x="30" y="42" width="140" height="66" rx="10" fill={a} stroke={INK} strokeWidth="3" transform="rotate(-5 100 75)" />
    <circle cx="100" cy="75" r="24" fill="#FFFFFF" opacity="0.9" />
    <text x="100" y="88" textAnchor="middle" fontSize="36" fontWeight="800" fill={INK} fontFamily="'Baloo 2',sans-serif">€</text>
    <circle cx="52" cy="58" r="7" fill={b} /><circle cx="150" cy="94" r="7" fill={b} /></g>),
  coins: (a: string, b: string) => (<g>{[[66, 96, 30], [112, 104, 26], [92, 62, 28]].map(([x = 0, y = 0, r = 0], i) => (
    <g key={i}><circle cx={x} cy={y} r={r} fill={i === 2 ? a : b} stroke={INK} strokeWidth="3" />
    <text x={x} y={y + 11} textAnchor="middle" fontSize="30" fontWeight="800" fill={INK} fontFamily="'Baloo 2',sans-serif">€</text></g>))}</g>),
  card: (a: string, b: string) => (<g><rect x="32" y="40" width="136" height="72" rx="12" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="32" y="56" width="136" height="16" fill={INK} opacity="0.75" />
    <rect x="48" y="86" width="34" height="16" rx="4" fill="#FFE9A8" stroke={INK} strokeWidth="2" />
    <path d="M100 94 h44" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" />
    <circle cx="148" cy="50" r="7" fill={b} /></g>),
  envelope: (a: string, b: string) => (<g><rect x="30" y="40" width="140" height="78" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M32 46 L100 96 L168 46" fill="none" stroke={a} strokeWidth="7" strokeLinejoin="round" />
    <rect x="138" y="50" width="22" height="26" rx="3" fill={b} stroke={INK} strokeWidth="2" />
    <circle cx="100" cy="96" r="11" fill="#FF5A4E" stroke={INK} strokeWidth="2" /></g>),
  photo: (a: string, b: string) => (<g><rect x="40" y="24" width="120" height="100" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <rect x="52" y="36" width="96" height="64" fill="#BFE3FF" />
    <circle cx="128" cy="54" r="12" fill="#FFB000" />
    <path d="M52 100 l34 -36 l24 24 l16 -18 l22 30z" fill={a} />
    <circle cx="78" cy="112" r="5" fill={b} /><path d="M94 112 h36" stroke="#B9B9CC" strokeWidth="6" strokeLinecap="round" /></g>),
  gift: (a: string, b: string) => (<g><rect x="48" y="62" width="104" height="66" rx="8" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="40" y="42" width="120" height="24" rx="8" fill={b} stroke={INK} strokeWidth="3" />
    <rect x="92" y="42" width="16" height="86" fill="#FFFFFF" opacity="0.85" />
    <path d="M100 42 q-30 -30 -42 -12 q-10 16 42 12 M100 42 q30 -30 42 -12 q10 16 -42 12" fill="none" stroke={b} strokeWidth="8" /></g>),
  umbrella: (a: string, b: string) => (<g><path d="M28 76 a72 58 0 0 1 144 0 q-18 -14 -36 0 q-18 -14 -36 0 q-18 -14 -36 0 q-18 -14 -36 0z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M100 18 v84 a16 16 0 0 0 32 0" fill="none" stroke={INK} strokeWidth="7" strokeLinecap="round" />
    <path d="M64 34 q-8 20 -8 42 M136 34 q8 20 8 42" fill="none" stroke={b} strokeWidth="5" opacity="0.8" /></g>),
  glasses: (a: string, b: string) => (<g><rect x="30" y="54" width="58" height="42" rx="16" fill="#BFE3FF" opacity="0.75" stroke={a} strokeWidth="7" />
    <rect x="112" y="54" width="58" height="42" rx="16" fill="#BFE3FF" opacity="0.75" stroke={a} strokeWidth="7" />
    <path d="M88 66 q12 -9 24 0 M30 62 L14 48 M170 62 l16 -14" fill="none" stroke={a} strokeWidth="7" strokeLinecap="round" />
    <path d="M46 88 l22 -26 M128 88 l22 -26" stroke={b} strokeWidth="6" strokeLinecap="round" opacity="0.8" /></g>),
  hat: (a: string, b: string) => (<g><path d="M58 96 a42 40 0 0 1 84 0z" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="58" y="82" width="84" height="14" fill={b} />
    <ellipse cx="100" cy="104" rx="76" ry="13" fill={a} stroke={INK} strokeWidth="3" />
    <circle cx="132" cy="62" r="9" fill="#FF5A4E" /></g>),
  dress: (a: string, b: string) => (<g><path d="M84 22 q16 12 32 0 l10 34 l22 66 q-48 14 -96 0 l22 -66z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <rect x="72" y="56" width="56" height="11" rx="5" fill={b} />
    <circle cx="88" cy="92" r="6" fill="#FFFFFF" opacity="0.9" /><circle cx="116" cy="104" r="6" fill="#FFFFFF" opacity="0.9" /><circle cx="102" cy="80" r="5" fill="#FFFFFF" opacity="0.9" /></g>),
  shirt: (a: string, b: string) => (<g><path d="M76 26 q24 16 48 0 l34 26 l-22 24 l-8 -8 v60 h-56 v-60 l-8 8 l-22 -24z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M72 92 h56" stroke={b} strokeWidth="9" />
    <circle cx="100" cy="66" r="7" fill="#FFFFFF" opacity="0.9" /></g>),
  pants: (a: string, b: string) => (<g><path d="M68 20 h64 l8 108 h-30 l-10 -72 l-10 72 h-30z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <rect x="68" y="20" width="64" height="16" fill={b} />
    <path d="M76 52 q10 10 20 2 M124 52 q-10 10 -20 2" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.8" /></g>),
  skirt: (a: string, b: string) => (<g><rect x="70" y="26" width="60" height="18" rx="7" fill={b} stroke={INK} strokeWidth="3" />
    <path d="M70 44 h60 l24 80 q-54 16 -108 0z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M86 48 l-10 72 M100 48 v76 M114 48 l10 72" stroke="#FFFFFF" strokeWidth="5" opacity="0.65" /></g>),
  coat: (a: string, b: string) => (<g><path d="M76 20 h48 l14 26 l10 82 h-96 l10 -82z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M100 20 v108 M76 20 l24 26 l24 -26" fill="none" stroke={INK} strokeWidth="3" />
    {[62, 84, 106].map((y) => <circle key={y} cx="112" cy={y} r="5" fill={b} />)}
    <rect x="60" y="96" width="22" height="16" rx="4" fill={b} opacity="0.85" /></g>),
  shoes: (a: string, b: string) => (<g><path d="M24 104 q0 -34 30 -40 l34 22 q34 4 40 18z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M24 104 h104 v12 h-104z" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M62 74 l14 10 M76 66 l14 10" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
    <path d="M96 92 q40 -26 66 -10 q14 9 10 22z" fill={b} stroke={INK} strokeWidth="3" strokeLinejoin="round" opacity="0.95" /></g>),
  scarf: (a: string, b: string) => (<g><path d="M52 44 q48 -26 96 0 q6 26 -14 34 q-34 12 -68 0 q-20 -8 -14 -34z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M118 72 l8 54 h-30 l-4 -48z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M96 96 h28 M98 112 h28" stroke={b} strokeWidth="8" />
    <path d="M98 126 v10 M108 126 v10 M118 126 v10" stroke={INK} strokeWidth="4" strokeLinecap="round" /></g>),
  watch: (a: string, b: string) => (<g><rect x="84" y="8" width="32" height="124" rx="14" fill={b} />
    <circle cx="100" cy="70" r="40" fill="#FFFFFF" stroke={a} strokeWidth="10" />
    <path d="M100 70 V48 M100 70 l16 10" stroke={INK} strokeWidth="7" strokeLinecap="round" />
    <circle cx="100" cy="70" r="6" fill={INK} /></g>),
  lamp: (a: string, b: string) => (<g><path d="M64 62 L84 18 h32 l20 44z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M100 62 v52 M70 126 h60" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    <circle cx="100" cy="76" r="13" fill="#FFE9A8" />
    <path d="M44 44 l-12 -10 M156 44 l12 -10 M100 8 V-2" stroke={b} strokeWidth="6" strokeLinecap="round" /></g>),
  tv: (a: string, b: string) => (<g><rect x="30" y="34" width="140" height="84" rx="12" fill={INK} />
    <rect x="40" y="44" width="120" height="64" rx="8" fill={a} />
    <path d="M88 58 l36 18 l-36 18z" fill="#FFFFFF" />
    <path d="M70 34 L46 12 M130 34 l24 -22" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    <path d="M72 130 h56" stroke={b} strokeWidth="9" strokeLinecap="round" /></g>),
  fridge: (a: string, b: string) => (<g><rect x="62" y="12" width="76" height="122" rx="12" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M62 56 h76" stroke={INK} strokeWidth="3" />
    <path d="M126 28 v16 M126 68 v22" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    <circle cx="84" cy="34" r="8" fill={b} /><rect x="78" y="76" width="26" height="32" rx="4" fill="#FFFFFF" opacity="0.9" />
    <path d="M84 86 h14 M84 96 h14" stroke={b} strokeWidth="4" strokeLinecap="round" /></g>),
  shower: (a: string, b: string) => (<g><path d="M58 132 V44 q0 -24 26 -24 h18" fill="none" stroke={INK} strokeWidth="9" strokeLinecap="round" />
    <path d="M84 20 h52 l10 22 h-72z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    {[92, 110, 128].map((x) => <path key={x} d={`M${x} 56 v18 M${x} 86 v18 M${x} 116 v12`} stroke={b} strokeWidth="6" strokeLinecap="round" />)}</g>),
  stairs: (a: string, b: string) => (<g><path d="M28 128 h36 v-26 h36 v-26 h36 v-26 h36" fill="none" stroke={a} strokeWidth="13" strokeLinejoin="round" />
    <path d="M28 96 L172 30" stroke={b} strokeWidth="7" strokeLinecap="round" />
    <path d="M64 80 v22 M100 64 v12 M136 48 v2" stroke={b} strokeWidth="6" strokeLinecap="round" /></g>),
  mirror: (a: string, b: string) => (<g><ellipse cx="100" cy="64" rx="46" ry="52" fill="#BFE3FF" stroke={a} strokeWidth="9" />
    <path d="M76 92 L116 38 M94 102 L128 56" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" opacity="0.9" />
    <path d="M100 116 v12 M72 134 h56" stroke={b} strokeWidth="8" strokeLinecap="round" /></g>),
  plant: (a: string, b: string) => (<g><path d="M100 92 q0 -44 -30 -62 M100 92 q2 -52 34 -70 M100 92 q-34 -18 -54 -8 M100 92 q36 -22 56 -10" fill="none" stroke={a} strokeWidth="8" strokeLinecap="round" />
    <ellipse cx="64" cy="28" rx="17" ry="10" fill={a} transform="rotate(-38 64 28)" />
    <ellipse cx="138" cy="20" rx="18" ry="10" fill={a} transform="rotate(34 138 20)" />
    <ellipse cx="42" cy="80" rx="16" ry="9" fill={b} transform="rotate(-16 42 80)" />
    <ellipse cx="160" cy="78" rx="16" ry="9" fill={b} transform="rotate(16 160 78)" />
    <path d="M68 92 h64 l-9 42 h-46z" fill="#EC4899" stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>),
  flower: (a: string, b: string) => (<g><path d="M100 84 v48 M100 108 q-26 2 -34 -18 q24 -6 34 18 M100 118 q26 2 34 -18 q-24 -6 -34 18" fill="none" stroke="#00A676" strokeWidth="7" strokeLinecap="round" />
    {[0, 60, 120, 180, 240, 300].map((deg) => (
      <ellipse key={deg} cx={100 + 26 * Math.cos(deg * Math.PI / 180)} cy={54 + 26 * Math.sin(deg * Math.PI / 180)} rx="19" ry="13" fill={a}
        transform={`rotate(${deg} ${100 + 26 * Math.cos(deg * Math.PI / 180)} ${54 + 26 * Math.sin(deg * Math.PI / 180)})`} />))}
    <circle cx="100" cy="54" r="17" fill={b} stroke={INK} strokeWidth="2.5" /></g>),
  tree: (a: string, b: string) => (<g><path d="M94 134 v-44 h12 v44z" fill="#8A5A2B" />
    <circle cx="100" cy="52" r="40" fill={a} /><circle cx="64" cy="76" r="27" fill={a} /><circle cx="136" cy="76" r="27" fill={a} />
    <circle cx="82" cy="48" r="8" fill={b} /><circle cx="120" cy="66" r="8" fill={b} /><circle cx="98" cy="84" r="8" fill="#FF5A4E" />
    <path d="M36 134 h128" stroke={INK} strokeWidth="6" strokeLinecap="round" /></g>),
});

Object.assign(GLYPHS, {
  bread: (_a: string, b: string) => (<g><ellipse cx="100" cy="82" rx="66" ry="38" fill="#E9B44C" stroke={INK} strokeWidth="3" />
    <path d="M64 62 q12 12 24 4 M96 54 q12 12 24 4 M128 62 q10 10 20 4" fill="none" stroke="#B7791F" strokeWidth="7" strokeLinecap="round" />
    <path d="M44 128 h112" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  baguette: (_a: string, _b: string) => (<g><path d="M34 112 Q100 40 172 34 q10 16 -6 28 Q104 96 48 126 q-18 2 -14 -14z" fill="#E9B44C" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M70 88 l16 12 M104 66 l16 12 M138 48 l14 10" stroke="#B7791F" strokeWidth="7" strokeLinecap="round" /></g>),
  croissant: (_a: string, _b: string) => (<g><path d="M30 96 q-8 -34 30 -40 q14 -22 40 -22 q26 0 40 22 q38 6 30 40 q-22 12 -38 -6 q-16 12 -32 12 q-16 0 -32 -12 q-16 18 -38 6z" fill="#E9B44C" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M68 56 q6 22 0 40 M132 56 q-6 22 0 40 M100 40 v58" fill="none" stroke="#B7791F" strokeWidth="6" /></g>),
  cheese: (_a: string, b: string) => (<g><path d="M28 104 L150 44 q24 8 22 30 l-4 34 H40z" fill="#FFB000" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="84" cy="88" r="11" fill="#E9B44C" /><circle cx="126" cy="72" r="9" fill="#E9B44C" /><circle cx="58" cy="98" r="7" fill="#E9B44C" />
    <path d="M28 104 h140" stroke={b} strokeWidth="6" strokeLinecap="round" /></g>),
  apple: (a: string, b: string) => (<g><path d="M100 52 q-34 -26 -56 6 q-18 28 8 60 q16 20 32 10 q8 -5 16 -5 q8 0 16 5 q16 10 32 -10 q26 -32 8 -60 q-22 -32 -56 -6z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M100 52 q2 -22 18 -30" fill="none" stroke="#8A5A2B" strokeWidth="7" strokeLinecap="round" />
    <ellipse cx="128" cy="30" rx="19" ry="10" fill={b} transform="rotate(-24 128 30)" />
    <ellipse cx="70" cy="76" rx="10" ry="18" fill="#FFFFFF" opacity="0.45" transform="rotate(18 70 76)" /></g>),
  banana: (_a: string, _b: string) => (<g><path d="M44 34 q4 74 76 88 q30 5 44 -12 q-62 2 -92 -44 q-14 -22 -16 -40z" fill="#FFD23F" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M56 44 q10 58 66 74" fill="none" stroke="#E9B44C" strokeWidth="7" strokeLinecap="round" />
    <rect x="38" y="20" width="16" height="20" rx="6" fill="#8A5A2B" transform="rotate(18 46 30)" /></g>),
  orangeFruit: (_a: string, b: string) => (<g><circle cx="100" cy="84" r="50" fill="#F97316" stroke={INK} strokeWidth="3" />
    <path d="M100 36 q2 -16 14 -22" fill="none" stroke="#8A5A2B" strokeWidth="7" strokeLinecap="round" />
    <ellipse cx="126" cy="28" rx="20" ry="10" fill={b} transform="rotate(-20 126 28)" />
    <circle cx="80" cy="70" r="4" fill="#D95D0B" /><circle cx="112" cy="96" r="4" fill="#D95D0B" /><circle cx="92" cy="112" r="4" fill="#D95D0B" /></g>),
  lemon: (_a: string, b: string) => (<g><path d="M38 96 q-12 -34 26 -52 q44 -20 84 4 q26 16 14 42 q-14 30 -64 30 q-46 0 -60 -24z" fill="#FFD23F" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <ellipse cx="126" cy="36" rx="18" ry="9" fill={b} transform="rotate(-22 126 36)" />
    <path d="M62 76 q22 -18 52 -14" fill="none" stroke="#FFFFFF" strokeWidth="8" strokeLinecap="round" opacity="0.7" /></g>),
  strawberry: (_a: string, b: string) => (<g><path d="M100 130 q-52 -34 -50 -72 q2 -28 50 -28 q48 0 50 28 q2 38 -50 72z" fill="#FF5A4E" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M100 34 q-26 -22 -44 -8 q16 16 34 14 q-8 -18 10 -28 q18 10 10 28 q18 2 34 -14 q-18 -14 -44 8z" fill={b} />
    {[[76, 66], [100, 60], [124, 66], [86, 90], [114, 90], [100, 110]].map(([x = 0, y = 0], i) => <ellipse key={i} cx={x} cy={y} rx="4" ry="6" fill="#FFE9A8" />)}</g>),
  grapes: (a: string, b: string) => (<g><path d="M100 44 q4 -20 20 -28" fill="none" stroke="#8A5A2B" strokeWidth="7" strokeLinecap="round" />
    <ellipse cx="132" cy="28" rx="20" ry="10" fill={b} transform="rotate(-20 132 28)" />
    {[[76, 58], [100, 52], [124, 58], [64, 82], [88, 80], [112, 80], [136, 82], [76, 106], [100, 104], [124, 106], [100, 128]].map(([x = 0, y = 0], i) => (
      <circle key={i} cx={x} cy={y} r="16" fill={a} stroke={INK} strokeWidth="2.5" />))}</g>),
  tomato: (_a: string, b: string) => (<g><circle cx="100" cy="86" r="50" fill="#FF5A4E" stroke={INK} strokeWidth="3" />
    <path d="M100 40 q-24 -20 -40 -6 q14 14 32 12 q-6 -16 8 -24 q14 8 8 24 q18 2 32 -12 q-16 -14 -40 6z" fill={b} />
    <ellipse cx="76" cy="70" rx="11" ry="19" fill="#FFFFFF" opacity="0.45" transform="rotate(20 76 70)" /></g>),
  carrot: (_a: string, b: string) => (<g><path d="M72 52 q30 -8 44 10 L84 132 q-6 8 -12 0z" fill="#F97316" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M84 44 q-14 -26 -34 -30 M92 42 q-2 -30 12 -42 M100 46 q14 -24 34 -26" fill="none" stroke={b} strokeWidth="9" strokeLinecap="round" />
    <path d="M82 82 h20 M88 104 h14" stroke="#D95D0B" strokeWidth="6" strokeLinecap="round" /></g>),
  potato: (_a: string, b: string) => (<g><path d="M44 92 q-8 -40 38 -54 q52 -14 74 20 q16 28 -14 52 q-34 26 -70 8 q-24 -10 -28 -26z" fill="#D9A45B" stroke={INK} strokeWidth="3" />
    <circle cx="82" cy="72" r="5" fill="#B7791F" /><circle cx="118" cy="92" r="5" fill="#B7791F" /><circle cx="96" cy="106" r="4" fill="#B7791F" />
    <ellipse cx="136" cy="34" rx="17" ry="9" fill={b} transform="rotate(-24 136 34)" /></g>),
  salad: (a: string, _b: string) => (<g><path d="M36 74 h128 q-8 52 -64 52 q-56 0 -64 -52z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <ellipse cx="66" cy="62" rx="24" ry="15" fill="#22C55E" transform="rotate(-18 66 62)" />
    <ellipse cx="104" cy="54" rx="26" ry="16" fill="#00A676" />
    <ellipse cx="138" cy="64" rx="22" ry="14" fill="#22C55E" transform="rotate(18 138 64)" />
    <circle cx="84" cy="58" r="11" fill="#FF5A4E" /><circle cx="124" cy="56" r="10" fill="#FFB000" /></g>),
  soup: (a: string, b: string) => (<g><path d="M34 78 h132 q-6 48 -66 48 q-60 0 -66 -48z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <ellipse cx="100" cy="78" rx="66" ry="13" fill="#F97316" />
    <circle cx="76" cy="78" r="8" fill="#FFD23F" /><circle cx="112" cy="80" r="7" fill="#22C55E" />
    <path d="M72 52 q-8 -14 0 -26 M100 54 q-8 -14 0 -26 M128 52 q-8 -14 0 -26" fill="none" stroke={b} strokeWidth="6" strokeLinecap="round" opacity="0.75" /></g>),
  cake: (a: string, b: string) => (<g><rect x="44" y="78" width="112" height="50" rx="10" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M44 88 q14 16 28 0 q14 16 28 0 q14 16 28 0 q14 16 28 0 v-10 h-112z" fill="#FFFFFF" />
    <path d="M70 78 V50 M100 78 V44 M130 78 V50" stroke={b} strokeWidth="8" strokeLinecap="round" />
    <circle cx="70" cy="42" r="8" fill="#FFB000" /><circle cx="100" cy="36" r="9" fill="#FFB000" /><circle cx="130" cy="42" r="8" fill="#FFB000" />
    <circle cx="84" cy="108" r="7" fill="#FF5A4E" /><circle cx="118" cy="108" r="7" fill="#FF5A4E" /></g>),
  chocolate: (_a: string, b: string) => (<g><rect x="52" y="26" width="84" height="104" rx="10" fill="#5A3A14" stroke={INK} strokeWidth="3" transform="rotate(-8 94 78)" />
    {[0, 1, 2].map((r) => [0, 1].map((c) => (
      <rect key={`${r}-${c}`} x={62 + c * 38} y={38 + r * 32} width="30" height="24" rx="5" fill="#7A4A1E" transform="rotate(-8 94 78)" />)))}
    <path d="M128 96 l34 26 l-20 14 l-30 -24z" fill={b} stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>),
  coffee: (a: string, b: string) => (<g><path d="M52 56 h84 l-8 62 q-2 12 -16 12 h-36 q-14 0 -16 -12z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <ellipse cx="94" cy="56" rx="42" ry="10" fill="#5A3A14" />
    <path d="M136 66 q30 2 26 24 q-4 20 -32 16" fill="none" stroke={INK} strokeWidth="8" />
    <path d="M76 38 q-7 -12 0 -24 M104 38 q-7 -12 0 -24" fill="none" stroke={b} strokeWidth="6" strokeLinecap="round" opacity="0.8" />
    <ellipse cx="94" cy="136" rx="52" ry="7" fill={a} /></g>),
  tea: (a: string, b: string) => (<g><path d="M48 62 h88 l-8 54 q-2 12 -16 12 h-40 q-14 0 -16 -12z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <ellipse cx="92" cy="62" rx="44" ry="10" fill="#B7791F" />
    <path d="M136 72 q28 2 24 22 q-4 18 -30 14" fill="none" stroke={INK} strokeWidth="8" />
    <path d="M104 62 l16 -30" stroke={INK} strokeWidth="3" />
    <rect x="112" y="20" width="22" height="22" rx="4" fill={b} stroke={INK} strokeWidth="2.5" transform="rotate(14 123 31)" />
    <ellipse cx="70" cy="52" rx="14" ry="7" fill="#22C55E" transform="rotate(-24 70 52)" /></g>),
  milk: (a: string, b: string) => (<g><path d="M72 40 l28 -22 l28 22 v88 h-56z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M72 40 h56 M100 18 v22" stroke={INK} strokeWidth="3" />
    <rect x="72" y="78" width="56" height="34" fill={a} />
    <circle cx="100" cy="95" r="12" fill="#FFFFFF" />
    <path d="M92 92 q8 -8 16 0 M94 102 q6 5 12 0" fill="none" stroke={b} strokeWidth="4" strokeLinecap="round" /></g>),
  bottle: (a: string, b: string) => (<g><path d="M88 18 h24 v26 q20 12 20 36 v42 q0 12 -12 12 h-40 q-12 0 -12 -12 v-42 q0 -24 20 -36z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" opacity="0.92" />
    <rect x="84" y="8" width="32" height="14" rx="5" fill={b} stroke={INK} strokeWidth="2.5" />
    <rect x="68" y="84" width="64" height="30" fill="#FFFFFF" opacity="0.9" />
    <path d="M80 99 h40" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  juice: (_a: string, b: string) => (<g><path d="M62 44 h76 l-8 88 h-60z" fill="#FFE9A8" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M66 66 h68 l-6 66 h-56z" fill="#F97316" />
    <path d="M112 66 L138 18" stroke={b} strokeWidth="9" strokeLinecap="round" />
    <circle cx="138" cy="60" r="17" fill="#F97316" stroke={INK} strokeWidth="2.5" />
    <path d="M126 60 h24 M138 48 v24" stroke="#FFFFFF" strokeWidth="4" /></g>),
  egg: (_a: string, b: string) => (<g><ellipse cx="100" cy="80" rx="58" ry="44" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <circle cx="100" cy="80" r="24" fill="#FFB000" stroke={INK} strokeWidth="2.5" />
    <circle cx="92" cy="72" r="7" fill="#FFE9A8" />
    <path d="M40 128 h120" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  chicken: (a: string, _b: string) => (<g><ellipse cx="96" cy="88" rx="52" ry="38" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <circle cx="142" cy="56" r="24" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M128 36 q6 -16 18 -12 q2 10 -6 14 q10 -10 18 -4 q-2 12 -14 14" fill="#FF5A4E" />
    <path d="M164 56 l22 8 l-22 10z" fill="#FFB000" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <circle cx="146" cy="54" r="4" fill={INK} />
    <path d="M52 66 q-26 -20 -18 -42 q20 4 28 24 M58 78 q-30 -8 -34 -32 q20 0 34 16" fill={a} />
    <path d="M84 124 v12 M112 124 v12" stroke="#F97316" strokeWidth="6" strokeLinecap="round" /></g>),
  fish: (a: string, b: string) => (<g><path d="M28 76 q44 -42 96 -30 q34 8 48 30 q-14 22 -48 30 q-52 12 -96 -30z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M28 76 L6 48 q-4 28 0 56z" fill={b} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="140" cy="68" r="6" fill={INK} />
    <path d="M104 50 q14 26 0 52 M74 56 q12 20 0 40" fill="none" stroke="#FFFFFF" strokeWidth="6" opacity="0.75" />
    <circle cx="52" cy="34" r="7" fill="none" stroke={b} strokeWidth="4" /><circle cx="76" cy="22" r="5" fill="none" stroke={b} strokeWidth="4" /></g>),
  meat: (_a: string, _b: string) => (<g><path d="M52 108 q-26 -44 12 -72 q42 -30 84 -8 q34 18 22 52 q-12 38 -62 42 q-40 4 -56 -14z" fill="#E4572E" stroke={INK} strokeWidth="3" />
    <ellipse cx="104" cy="76" rx="42" ry="30" fill="#F28B6C" transform="rotate(-14 104 76)" />
    <ellipse cx="104" cy="76" rx="18" ry="12" fill="#FFFFFF" transform="rotate(-14 104 76)" />
    <path d="M150 110 l26 18 M168 118 a11 11 0 1 0 12 12 M178 128 a11 11 0 1 0 10 12" fill="none" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" /></g>),
  rice: (a: string, b: string) => (<g><path d="M34 80 h132 q-8 48 -66 48 q-58 0 -66 -48z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M48 80 q10 -34 52 -34 q42 0 52 34z" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    {[[76, 62], [100, 54], [124, 62], [88, 72], [112, 72]].map(([x = 0, y = 0], i) => (
      <ellipse key={i} cx={x} cy={y} rx="11" ry="5" fill="#F3EAD8" stroke="#D8C9A8" strokeWidth="2" transform={`rotate(${i * 36} ${x} ${y})`} />))}
    <path d="M128 44 L168 14 M140 52 L176 28" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  pasta: (a: string, b: string) => (<g><path d="M30 82 h140 q-8 46 -70 46 q-62 0 -70 -46z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M44 82 q8 -30 56 -30 q48 0 56 30" fill="#FFD23F" stroke={INK} strokeWidth="3" />
    <path d="M58 70 q14 -12 28 0 q14 12 28 0 q14 -12 28 0 M66 56 q12 -10 24 0 q12 10 24 0" fill="none" stroke="#E9B44C" strokeWidth="7" strokeLinecap="round" />
    <circle cx="78" cy="62" r="10" fill="#FF5A4E" /><circle cx="122" cy="58" r="10" fill="#FF5A4E" />
    <path d="M138 52 L172 16" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  pizza: (_a: string, b: string) => (<g><circle cx="100" cy="74" r="58" fill="#FFD23F" stroke="#B7791F" strokeWidth="13" />
    <circle cx="76" cy="54" r="14" fill="#E4572E" /><circle cx="124" cy="50" r="14" fill="#E4572E" />
    <circle cx="100" cy="92" r="14" fill="#E4572E" /><circle cx="66" cy="96" r="11" fill="#E4572E" /><circle cx="136" cy="92" r="11" fill="#E4572E" />
    <ellipse cx="100" cy="70" rx="12" ry="7" fill={b} transform="rotate(-24 100 70)" />
    <ellipse cx="82" cy="112" rx="11" ry="6" fill={b} transform="rotate(20 82 112)" /></g>),
  sandwich: (_a: string, _b: string) => (<g><path d="M36 62 q64 -34 128 0 l-8 20 h-112z" fill="#E9B44C" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M40 88 q16 14 32 0 q16 14 32 0 q16 14 32 0 q14 12 24 2 l-4 14 h-112z" fill="#22C55E" />
    <rect x="44" y="102" width="112" height="14" rx="6" fill="#FF5A4E" />
    <path d="M44 116 h112 l-8 18 h-96z" fill="#E9B44C" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="76" cy="52" r="4" fill="#FFFFFF" /><circle cx="108" cy="44" r="4" fill="#FFFFFF" /><circle cx="134" cy="54" r="4" fill="#FFFFFF" /></g>),
  icecream: (a: string, b: string) => (<g><path d="M72 76 h56 l-28 62z" fill="#E9B44C" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M80 92 l32 18 M120 92 l-32 18" stroke="#B7791F" strokeWidth="5" />
    <circle cx="78" cy="60" r="24" fill={a} /><circle cx="122" cy="60" r="24" fill={b} /><circle cx="100" cy="40" r="25" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
    <circle cx="100" cy="16" r="9" fill="#FF5A4E" /></g>),
  basket: (a: string, b: string) => (<g><path d="M56 62 a44 36 0 0 1 88 0" fill="none" stroke={INK} strokeWidth="7" />
    <path d="M40 62 h120 l-14 68 h-92z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M52 88 h96 M58 110 h84" stroke="#FFFFFF" strokeWidth="6" opacity="0.7" />
    <circle cx="76" cy="52" r="15" fill="#FF5A4E" /><circle cx="108" cy="46" r="16" fill="#F97316" />
    <ellipse cx="132" cy="54" rx="17" ry="10" fill={b} transform="rotate(-20 132 54)" /></g>),
  plate: (a: string, b: string) => (<g><ellipse cx="100" cy="82" rx="70" ry="42" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <ellipse cx="100" cy="82" rx="46" ry="26" fill="none" stroke={a} strokeWidth="6" />
    <path d="M24 44 v34 M16 44 v18 M32 44 v18 M16 62 h16" stroke={b} strokeWidth="6" strokeLinecap="round" fill="none" />
    <path d="M176 44 q12 20 0 34 v34" fill="none" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  cup: (a: string, b: string) => (<g><path d="M56 44 h80 l-8 82 h-64z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M60 70 h72" stroke="#FFFFFF" strokeWidth="8" opacity="0.8" />
    <circle cx="96" cy="98" r="13" fill={b} /></g>),
  glass: (a: string, b: string) => (<g><path d="M64 28 h72 l-8 100 h-56z" fill="#BFE3FF" opacity="0.65" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M68 62 h64 l-5 66 h-54z" fill={a} opacity="0.9" />
    <circle cx="88" cy="92" r="7" fill="#FFFFFF" opacity="0.8" /><circle cx="110" cy="108" r="5" fill="#FFFFFF" opacity="0.8" />
    <path d="M104 62 L128 16" stroke={b} strokeWidth="8" strokeLinecap="round" /></g>),
  fork: (a: string, b: string) => (<g><path d="M76 16 v44 M100 16 v44 M124 16 v44 M76 60 q24 16 48 0 M100 68 v62" fill="none" stroke={a} strokeWidth="10" strokeLinecap="round" />
    <circle cx="152" cy="52" r="20" fill={b} opacity="0.9" /></g>),
  spoon: (a: string, _b: string) => (<g><ellipse cx="100" cy="44" rx="30" ry="38" fill={a} stroke={INK} strokeWidth="3" />
    <ellipse cx="100" cy="44" rx="18" ry="26" fill="#FFFFFF" opacity="0.55" />
    <path d="M100 82 v52" stroke={a} strokeWidth="13" strokeLinecap="round" /></g>),
  knife: (_a: string, b: string) => (<g><path d="M56 124 Q44 44 118 18 q22 44 -12 78 l-30 30z" fill="#D8D8EA" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M76 110 l34 24" stroke={b} strokeWidth="15" strokeLinecap="round" /></g>),
});

Object.assign(GLYPHS, {
  house: (a: string, b: string) => (<g><path d="M100 22 L172 82 h-22 v52 h-100 v-52 h-22z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M100 22 L172 82 h-24 L100 40 L52 82 h-24z" fill={a} />
    <rect x="86" y="94" width="28" height="40" rx="5" fill={b} stroke={INK} strokeWidth="2.5" />
    <rect x="58" y="88" width="22" height="22" rx="4" fill="#BFE3FF" stroke={INK} strokeWidth="2.5" />
    <rect x="122" y="88" width="22" height="22" rx="4" fill="#BFE3FF" stroke={INK} strokeWidth="2.5" />
    <circle cx="160" cy="104" r="20" fill="#22C55E" /><rect x="156" y="116" width="8" height="20" fill="#8A5A2B" /></g>),
  building: (a: string, b: string) => (<g><rect x="58" y="14" width="84" height="122" rx="8" fill={a} stroke={INK} strokeWidth="3" />
    {[0, 1, 2, 3].map((r) => [0, 1, 2].map((c) => (
      <rect key={`${r}-${c}`} x={72 + c * 24} y={28 + r * 26} width="16" height="18" rx="3" fill={r === 1 && c === 1 ? b : "#FFE9A8"} />)))}
    <rect x="88" y="112" width="24" height="24" rx="4" fill={INK} />
    <rect x="24" y="66" width="34" height="70" rx="6" fill={b} opacity="0.75" />
    <rect x="144" y="52" width="34" height="84" rx="6" fill={INK} opacity="0.55" /></g>),
  school: (a: string, b: string) => (<g><path d="M100 30 L176 84 h-152z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <rect x="46" y="84" width="108" height="50" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <rect x="88" y="100" width="24" height="34" rx="4" fill={b} stroke={INK} strokeWidth="2.5" />
    <rect x="56" y="96" width="20" height="20" rx="4" fill="#BFE3FF" stroke={INK} strokeWidth="2.5" />
    <rect x="124" y="96" width="20" height="20" rx="4" fill="#BFE3FF" stroke={INK} strokeWidth="2.5" />
    <path d="M100 30 V10 M100 10 l30 8 l-30 9" fill={b} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="100" cy="62" r="14" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M100 62 V52 M100 62 l8 5" stroke={INK} strokeWidth="4" strokeLinecap="round" /></g>),
  shop: (a: string, b: string) => (<g><path d="M36 58 l10 -34 h108 l10 34 q-12 14 -26 2 q-12 12 -26 0 q-12 12 -24 0 q-14 12 -26 -2 q-14 12 -26 0z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <rect x="48" y="66" width="104" height="68" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <rect x="58" y="78" width="46" height="38" rx="5" fill="#BFE3FF" stroke={INK} strokeWidth="2.5" />
    <rect x="116" y="78" width="28" height="56" rx="5" fill={b} stroke={INK} strokeWidth="2.5" />
    <circle cx="81" cy="97" r="12" fill="#FFB000" /></g>),
  cafe: (a: string, b: string) => (<g><path d="M30 54 l10 -30 h120 l10 30 q-14 14 -28 2 q-14 12 -28 0 q-14 12 -28 0 q-14 12 -28 -2 q-14 12 -28 0z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <rect x="44" y="62" width="112" height="72" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <circle cx="100" cy="96" r="24" fill="none" stroke={b} strokeWidth="6" />
    <path d="M88 96 h20 l-3 14 h-14z" fill={b} />
    <path d="M92 86 q-5 -8 0 -16 M106 86 q-5 -8 0 -16" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" opacity="0.6" /></g>),
  restaurant: (a: string, b: string) => (<g><path d="M36 58 l10 -34 h108 l10 34 q-12 14 -26 2 q-12 12 -26 0 q-12 12 -24 0 q-14 12 -26 -2 q-14 12 -26 0z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <rect x="48" y="66" width="104" height="68" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <ellipse cx="86" cy="102" rx="26" ry="15" fill="#FFFFFF" stroke={b} strokeWidth="5" />
    <path d="M64 98 a22 16 0 0 1 44 0z" fill={b} />
    <path d="M128 80 v40 M120 80 v16 M136 80 v16 M120 96 h16" stroke={INK} strokeWidth="5" strokeLinecap="round" fill="none" /></g>),
  market: (a: string, b: string) => (<g><path d="M24 62 l14 -38 h124 l14 38 q-16 14 -32 2 q-16 12 -32 0 q-16 12 -32 0 q-16 12 -32 -2 q-14 12 -24 0z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M44 74 v60 M156 74 v60" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    <rect x="36" y="104" width="128" height="30" rx="7" fill="#8A5A2B" stroke={INK} strokeWidth="3" />
    <circle cx="64" cy="94" r="15" fill="#FF5A4E" /><circle cx="98" cy="90" r="16" fill="#F97316" /><circle cx="132" cy="94" r="15" fill="#22C55E" />
    <ellipse cx="98" cy="72" rx="15" ry="8" fill={b} transform="rotate(-18 98 72)" /></g>),
  park: (a: string, b: string) => (<g><circle cx="52" cy="58" r="32" fill={a} /><rect x="47" y="80" width="10" height="40" fill="#8A5A2B" />
    <circle cx="148" cy="46" r="25" fill={b} /><rect x="144" y="64" width="8" height="34" fill="#8A5A2B" />
    <path d="M20 134 q80 -22 160 0" fill="none" stroke="#22C55E" strokeWidth="12" strokeLinecap="round" />
    <rect x="76" y="104" width="56" height="9" rx="4" fill="#8A5A2B" />
    <path d="M84 113 v14 M124 113 v14 M76 92 h56" stroke="#8A5A2B" strokeWidth="7" strokeLinecap="round" />
    <circle cx="170" cy="22" r="15" fill="#FFB000" /></g>),
  street: (a: string, b: string) => (<g><rect x="16" y="36" width="44" height="80" fill={a} opacity="0.85" />
    <rect x="140" y="26" width="44" height="90" fill={b} opacity="0.85" />
    {[0, 1, 2].map((r) => <rect key={r} x="28" y={50 + r * 22} width="18" height="15" fill="#FFE9A8" />)}
    {[0, 1, 2].map((r) => <rect key={r} x="152" y={42 + r * 22} width="18" height="15" fill="#FFE9A8" />)}
    <path d="M62 140 L92 66 h16 l30 74z" fill="#33414D" />
    <path d="M100 132 v-14 M100 108 v-14 M100 84 v-12" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
    <circle cx="100" cy="34" r="16" fill="#FFB000" /></g>),
  car: (a: string, b: string) => (<g><path d="M28 96 q4 -26 34 -30 l18 -24 q6 -8 18 -8 h34 q12 0 20 10 l14 22 q26 6 28 30z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M84 66 l14 -22 h28 l14 22z" fill="#BFE3FF" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <path d="M112 44 v22" stroke={INK} strokeWidth="3" />
    <circle cx="62" cy="102" r="17" fill={INK} /><circle cx="62" cy="102" r="8" fill="#FFFFFF" />
    <circle cx="146" cy="102" r="17" fill={INK} /><circle cx="146" cy="102" r="8" fill="#FFFFFF" />
    <circle cx="182" cy="86" r="7" fill="#FFE9A8" /><rect x="28" y="82" width="12" height="10" rx="4" fill={b} /></g>),
  bus: (a: string, b: string) => (<g><rect x="34" y="26" width="132" height="88" rx="18" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="46" y="40" width="108" height="34" rx="8" fill="#BFE3FF" stroke={INK} strokeWidth="2.5" />
    <path d="M82 40 v34 M118 40 v34" stroke={INK} strokeWidth="3" />
    <circle cx="64" cy="96" r="9" fill="#FFE9A8" /><circle cx="136" cy="96" r="9" fill="#FFE9A8" />
    <rect x="86" y="88" width="28" height="14" rx="5" fill={b} />
    <circle cx="66" cy="120" r="15" fill={INK} /><circle cx="66" cy="120" r="7" fill="#FFFFFF" />
    <circle cx="134" cy="120" r="15" fill={INK} /><circle cx="134" cy="120" r="7" fill="#FFFFFF" /></g>),
  train: (a: string, b: string) => (<g><path d="M52 22 h96 a14 14 0 0 1 14 14 v62 q0 18 -18 18 h-88 q-18 0 -18 -18 v-62 a14 14 0 0 1 14 -14z" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="54" y="38" width="92" height="36" rx="9" fill="#BFE3FF" stroke={INK} strokeWidth="2.5" />
    <path d="M100 38 v36" stroke={INK} strokeWidth="3" />
    <circle cx="66" cy="96" r="9" fill="#FFE9A8" /><circle cx="134" cy="96" r="9" fill="#FFE9A8" />
    <path d="M62 116 l-14 22 M138 116 l14 22 M40 138 h120" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  metro: (a: string, b: string) => (<g><rect x="30" y="30" width="140" height="76" rx="20" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="44" y="44" width="112" height="30" rx="9" fill="#BFE3FF" stroke={INK} strokeWidth="2.5" />
    <path d="M72 44 v30 M100 44 v30 M128 44 v30" stroke={INK} strokeWidth="3" />
    <circle cx="100" cy="92" r="12" fill={b} stroke="#FFFFFF" strokeWidth="4" />
    <text x="100" y="98" textAnchor="middle" fontSize="15" fontWeight="800" fill="#FFFFFF" fontFamily="'Baloo 2',sans-serif">M</text>
    <path d="M36 124 h128 M52 116 v14 M148 116 v14" stroke={INK} strokeWidth="7" strokeLinecap="round" /></g>),
  bike: (a: string, b: string) => (<g><circle cx="56" cy="102" r="30" fill="none" stroke={INK} strokeWidth="7" />
    <circle cx="146" cy="102" r="30" fill="none" stroke={INK} strokeWidth="7" />
    <path d="M56 102 L92 58 h38 M92 58 L112 102 h-56 M130 58 l16 44 M84 48 h22 M138 48 h18" fill="none" stroke={a} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="112" cy="102" r="9" fill={b} /></g>),
  plane: (a: string, b: string) => (<g><path d="M14 92 Q90 66 160 40 q22 -8 26 6 q3 16 -24 26 L96 96 l10 34 l-18 4 l-16 -28 l-30 10 l-6 16 l-14 2 l4 -26z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={104 + i * 16} cy={66 - i * 6} r="5" fill="#FFFFFF" />)}
    <path d="M24 126 q40 -12 76 -4" fill="none" stroke={b} strokeWidth="6" strokeDasharray="2 12" strokeLinecap="round" /></g>),
  boat: (a: string, b: string) => (<g><path d="M100 16 v70 M100 22 l44 52 h-44z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M94 34 L58 74 h36z" fill={b} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M28 92 h144 l-20 34 h-104z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M16 138 q18 -12 36 0 q18 12 36 0 q18 -12 36 0 q18 12 36 0" fill="none" stroke="#0EA5E9" strokeWidth="7" strokeLinecap="round" /></g>),
  station: (a: string, b: string) => (<g><path d="M24 52 L100 18 l76 34z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <rect x="38" y="52" width="124" height="82" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M74 134 v-40 a26 26 0 0 1 52 0 v40z" fill={b} stroke={INK} strokeWidth="2.5" />
    <circle cx="100" cy="40" r="13" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M100 40 V32 M100 40 l7 4" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <rect x="48" y="66" width="20" height="26" rx="4" fill="#BFE3FF" stroke={INK} strokeWidth="2.5" />
    <rect x="132" y="66" width="20" height="26" rx="4" fill="#BFE3FF" stroke={INK} strokeWidth="2.5" /></g>),
  hotel: (a: string, b: string) => (<g><rect x="56" y="34" width="88" height="102" rx="8" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <rect x="46" y="16" width="108" height="26" rx="9" fill={a} stroke={INK} strokeWidth="3" />
    <text x="100" y="35" textAnchor="middle" fontSize="19" fontWeight="800" fill="#FFFFFF" fontFamily="'Baloo 2',sans-serif">HÔTEL</text>
    {[0, 1, 2].map((r) => [0, 1, 2].map((c) => (
      <rect key={`${r}-${c}`} x={68 + c * 26} y={54 + r * 24} width="17" height="16" rx="3" fill={r === 0 && c === 1 ? b : "#FFE9A8"} />)))}
    <rect x="88" y="112" width="24" height="24" rx="4" fill={b} stroke={INK} strokeWidth="2.5" /></g>),
  hospital: (a: string, b: string) => (<g><rect x="44" y="36" width="112" height="100" rx="9" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <rect x="78" y="12" width="44" height="44" rx="10" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M100 22 v24 M88 34 h24" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" />
    {[0, 1].map((r) => [0, 1, 2].map((c) => (
      <rect key={`${r}-${c}`} x={58 + c * 32} y={70 + r * 26} width="20" height="17" rx="3" fill="#BFE3FF" stroke={INK} strokeWidth="2" />)))}
    <rect x="88" y="112" width="24" height="24" rx="4" fill={b} stroke={INK} strokeWidth="2.5" /></g>),
  pharmacy: (a: string, b: string) => (<g><rect x="48" y="44" width="104" height="90" rx="9" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M40 44 h120 l-12 -26 h-96z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="100" cy="86" r="27" fill="#E2F6EC" stroke={a} strokeWidth="5" />
    <path d="M100 68 v36 M82 86 h36" stroke={a} strokeWidth="11" strokeLinecap="round" />
    <rect x="84" y="116" width="32" height="18" rx="4" fill={b} /></g>),
  bank: (a: string, b: string) => (<g><path d="M100 16 L176 56 h-152z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="100" cy="42" r="11" fill="#FFFFFF" />
    <text x="100" y="50" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK} fontFamily="'Baloo 2',sans-serif">€</text>
    {[52, 84, 116, 148].map((x) => <rect key={x} x={x - 9} y="66" width="18" height="56" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />)}
    <rect x="34" y="124" width="132" height="12" rx="5" fill={b} stroke={INK} strokeWidth="2.5" /></g>),
  cinema: (a: string, b: string) => (<g><rect x="30" y="36" width="140" height="92" rx="12" fill={INK} />
    <rect x="40" y="46" width="120" height="62" rx="8" fill={a} />
    <path d="M88 60 l36 17 l-36 17z" fill="#FFFFFF" />
    {[48, 76, 104, 132].map((x) => <circle key={x} cx={x} cy="120" r="5" fill="#FFE9A8" />)}
    <path d="M56 36 L40 14 h120 l-16 22z" fill={b} stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>),
  museum: (a: string, b: string) => (<g><path d="M100 14 L178 52 h-156z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    {[52, 84, 116, 148].map((x) => <rect key={x} x={x - 9} y="62" width="18" height="60" rx="5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />)}
    <rect x="32" y="124" width="136" height="12" rx="5" fill={b} stroke={INK} strokeWidth="2.5" />
    <circle cx="100" cy="40" r="9" fill="#FFFFFF" /></g>),
  library: (_a: string, b: string) => (<g>{[0, 1, 2].map((r) => (
    <g key={r}><rect x="36" y={34 + r * 36} width="128" height="9" rx="4" fill="#8A5A2B" />
    {[0, 1, 2, 3, 4, 5].map((c) => (
      <rect key={c} x={44 + c * 20} y={10 + r * 36} width="14" height="26" rx="3"
        fill={["#FF5A4E", "#3D5AFE", "#FFB000", "#00A676", "#EC4899", "#8E5CF7"][(c + r * 2) % 6]} />))}</g>))}
    <rect x="36" y="136" width="128" height="8" rx="4" fill={b} /></g>),
  beach: (a: string, b: string) => (<g><circle cx="158" cy="32" r="22" fill="#FFB000" />
    <path d="M0 92 q50 -18 100 0 q50 18 100 0 v48 h-200z" fill="#0EA5E9" />
    <path d="M0 118 q60 -16 120 0 q44 12 80 2 v20 h-200z" fill="#FFE9A8" />
    <path d="M52 108 L84 44 M84 44 q-40 -8 -56 22 q28 10 56 -2 q28 12 56 2 q-16 -30 -56 -22z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M120 84 q14 -12 28 0 M140 70 q12 -10 24 0" fill="none" stroke={b} strokeWidth="5" strokeLinecap="round" /></g>),
  sea: (a: string, b: string) => (<g><circle cx="162" cy="30" r="20" fill="#FFB000" />
    <path d="M0 66 q34 -20 68 0 q34 20 68 0 q34 -20 64 0 v74 h-200z" fill={a} />
    <path d="M0 96 q34 -20 68 0 q34 20 68 0 q34 -20 64 0" fill="none" stroke="#FFFFFF" strokeWidth="7" opacity="0.8" />
    <path d="M0 124 q34 -20 68 0 q34 20 68 0 q34 -20 64 0" fill="none" stroke={b} strokeWidth="7" opacity="0.8" />
    <path d="M52 44 q12 -11 24 0 M92 34 q12 -11 24 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" /></g>),
  mountain: (a: string, b: string) => (<g><circle cx="162" cy="30" r="19" fill="#FFB000" />
    <path d="M8 132 L78 36 l34 46 l26 -34 l54 84z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M78 36 l16 22 l-16 8 l-14 -10z M138 48 l13 17 l-13 7 l-11 -9z" fill="#FFFFFF" />
    <path d="M30 132 q70 -16 140 0" fill="none" stroke={b} strokeWidth="9" strokeLinecap="round" /></g>),
  river: (a: string, b: string) => (<g><path d="M70 0 q40 40 10 72 q-26 28 6 68 h-52 q-30 -44 -4 -76 q24 -30 -8 -64z" fill={a} opacity="0.9" />
    <circle cx="150" cy="52" r="30" fill={b} /><rect x="145" y="74" width="10" height="34" fill="#8A5A2B" />
    <circle cx="44" cy="112" r="22" fill="#22C55E" /><rect x="40" y="128" width="8" height="18" fill="#8A5A2B" />
    <path d="M96 44 q14 10 8 26 M84 96 q12 10 6 24" fill="none" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" opacity="0.85" /></g>),
  bridge: (a: string, b: string) => (<g><path d="M8 96 q92 -64 184 0" fill="none" stroke={a} strokeWidth="13" />
    <path d="M8 96 h184" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    {[44, 76, 100, 124, 156].map((x) => <path key={x} d={`M${x} 96 V${96 - Math.round(52 * Math.sin((x - 8) / 184 * Math.PI))}`} stroke={b} strokeWidth="6" />)}
    <path d="M0 122 q34 -16 68 0 q34 16 68 0 q34 -16 64 0" fill="none" stroke="#0EA5E9" strokeWidth="8" strokeLinecap="round" /></g>),
  sun: (_a: string, _b: string) => (<g>{[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
    <path key={deg} d={`M${100 + 52 * Math.cos(deg * Math.PI / 180)} ${72 + 52 * Math.sin(deg * Math.PI / 180)} L${100 + 70 * Math.cos(deg * Math.PI / 180)} ${72 + 70 * Math.sin(deg * Math.PI / 180)}`}
      stroke="#F97316" strokeWidth="9" strokeLinecap="round" />))}
    <circle cx="100" cy="72" r="42" fill="#FFB000" stroke={INK} strokeWidth="3" />
    <circle cx="86" cy="68" r="4.4" fill={INK} /><circle cx="114" cy="68" r="4.4" fill={INK} />
    <path d="M84 84 q16 13 32 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <circle cx="74" cy="82" r="7" fill="#FF9D8A" /><circle cx="126" cy="82" r="7" fill="#FF9D8A" /></g>),
  moon: (a: string, b: string) => (<g><path d="M128 18 a56 56 0 1 0 34 92 a44 44 0 0 1 -34 -92z" fill="#FFD23F" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="66" cy="66" r="4" fill={INK} />
    <path d="M52 84 q10 8 22 3" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <path d="M156 34 l4 10 10 1 -8 7 2 11 -9 -6 -9 6 2 -11 -8 -7 10 -1z" fill={b} />
    <path d="M44 118 l3 8 8 1 -6 5 2 8 -7 -4 -7 4 2 -8 -6 -5 8 -1z" fill={a} /></g>),
  star: (a: string, b: string) => (<g><path d="M100 14 l20 44 48 6 -35 33 9 47 -42 -24 -42 24 9 -47 -35 -33 48 -6z" fill="#FFB000" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="86" cy="76" r="4.4" fill={INK} /><circle cx="114" cy="76" r="4.4" fill={INK} />
    <path d="M86 92 q14 11 28 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" />
    <circle cx="164" cy="30" r="6" fill={b} /><circle cx="34" cy="44" r="5" fill={a} /></g>),
  cloud: (_a: string, _b: string) => (<g><path d="M52 108 a30 28 0 0 1 -4 -56 a38 34 0 0 1 70 -12 a30 28 0 0 1 34 24 a26 24 0 0 1 -14 44z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="86" cy="78" r="4" fill={INK} /><circle cx="114" cy="78" r="4" fill={INK} />
    <path d="M88 92 q12 9 24 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <circle cx="160" cy="34" r="17" fill="#FFB000" /></g>),
  rain: (a: string, _b: string) => (<g><path d="M56 78 a28 26 0 0 1 -4 -52 a36 32 0 0 1 66 -11 a28 26 0 0 1 32 22 a24 22 0 0 1 -13 41z" fill="#B9C6D6" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    {[58, 86, 114, 142].map((x) => <path key={x} d={`M${x} 92 l-8 22 M${x - 6} 122 l-6 16`} stroke={a} strokeWidth="7" strokeLinecap="round" />)}</g>),
  snow: (a: string, _b: string) => (<g><path d="M56 70 a28 26 0 0 1 -4 -52 a36 32 0 0 1 66 -11 a28 26 0 0 1 32 22 a24 22 0 0 1 -13 41z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    {[[62, 102], [100, 112], [138, 102]].map(([x = 0, y = 0], i) => (
      <g key={i} stroke={a} strokeWidth="5" strokeLinecap="round">
        <path d={`M${x - 11} ${y} h22 M${x} ${y - 11} v22 M${x - 8} ${y - 8} l16 16 M${x + 8} ${y - 8} l-16 16`} /></g>))}</g>),
  wind: (a: string, b: string) => (<g><path d="M24 52 h84 a20 20 0 1 0 -20 -20 M16 84 h118 a20 20 0 1 1 -20 20 M30 114 h62" fill="none" stroke={a} strokeWidth="10" strokeLinecap="round" />
    <ellipse cx="158" cy="44" rx="16" ry="9" fill={b} transform="rotate(-24 158 44)" />
    <ellipse cx="44" cy="128" rx="14" ry="8" fill="#22C55E" transform="rotate(18 44 128)" /></g>),
  storm: (_a: string, _b: string) => (<g><path d="M56 72 a28 26 0 0 1 -4 -52 a36 32 0 0 1 66 -11 a28 26 0 0 1 32 22 a24 22 0 0 1 -13 41z" fill="#5A6672" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M104 66 L78 108 h22 l-14 34 l44 -50 h-24 l16 -26z" fill="#FFD23F" stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>),
});

Object.assign(GLYPHS, {
  heart: (a: string, b: string) => (<g><path d="M100 128 q-70 -44 -70 -84 q0 -30 34 -30 q24 0 36 20 q12 -20 36 -20 q34 0 34 30 q0 40 -70 84z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <ellipse cx="66" cy="52" rx="13" ry="20" fill="#FFFFFF" opacity="0.5" transform="rotate(24 66 52)" />
    <path d="M146 108 q22 6 30 -14" fill="none" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  speech: (a: string, b: string) => (<g><path d="M36 30 h128 a14 14 0 0 1 14 14 v52 a14 14 0 0 1 -14 14 h-84 l-30 26 v-26 h-14 a14 14 0 0 1 -14 -14 v-52 a14 14 0 0 1 14 -14z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M48 58 h84 M48 80 h56" stroke={a} strokeWidth="9" strokeLinecap="round" />
    <circle cx="146" cy="80" r="8" fill={b} /></g>),
  question: (a: string, b: string) => (<g><circle cx="100" cy="72" r="54" fill={a} stroke={INK} strokeWidth="3" />
    <text x="100" y="98" textAnchor="middle" fontSize="76" fontWeight="800" fill="#FFFFFF" fontFamily="'Baloo 2',sans-serif">?</text>
    <circle cx="158" cy="30" r="10" fill={b} /></g>),
  check: (a: string, _b: string) => (<g><circle cx="100" cy="72" r="54" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M66 74 l24 24 l46 -52" fill="none" stroke="#FFFFFF" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" /></g>),
  xmark: (a: string, _b: string) => (<g><circle cx="100" cy="72" r="54" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M72 44 l56 56 M128 44 l-56 56" stroke="#FFFFFF" strokeWidth="15" strokeLinecap="round" /></g>),
  arrowR: (a: string, b: string) => (<g><path d="M28 58 h96 V34 l52 38 l-52 38 v-24 h-96z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="44" cy="118" r="9" fill={b} /></g>),
  arrowL: (a: string, b: string) => (<g><path d="M172 58 h-96 V34 L24 72 l52 38 v-24 h96z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="156" cy="118" r="9" fill={b} /></g>),
  arrowUp: (a: string, _b: string) => (<g><path d="M84 132 V58 H58 l42 -44 l42 44 h-26 v74z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>),
  arrowDown: (a: string, _b: string) => (<g><path d="M84 14 v74 H58 l42 44 l42 -44 h-26 V14z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" /></g>),
  repeat: (a: string, b: string) => (<g><path d="M48 58 a42 40 0 0 1 74 -22 l14 14" fill="none" stroke={a} strokeWidth="11" strokeLinecap="round" />
    <path d="M136 24 v30 h-30" fill="none" stroke={a} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M152 88 a42 40 0 0 1 -74 22 l-14 -14" fill="none" stroke={b} strokeWidth="11" strokeLinecap="round" />
    <path d="M64 122 v-30 h30" fill="none" stroke={b} strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" /></g>),
  music: (a: string, b: string) => (<g><path d="M84 108 V34 l62 -14 v72" fill="none" stroke={INK} strokeWidth="8" strokeLinejoin="round" />
    <path d="M84 34 l62 -14 v22 l-62 14z" fill={a} />
    <ellipse cx="68" cy="110" rx="19" ry="14" fill={b} stroke={INK} strokeWidth="3" transform="rotate(-16 68 110)" />
    <ellipse cx="130" cy="94" rx="19" ry="14" fill={a} stroke={INK} strokeWidth="3" transform="rotate(-16 130 94)" /></g>),
  mic: (a: string, b: string) => (<g><rect x="82" y="14" width="36" height="64" rx="18" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M82 40 h36 M82 56 h36" stroke="#FFFFFF" strokeWidth="5" opacity="0.8" />
    <path d="M58 62 a42 42 0 0 0 84 0 M100 104 v24 M68 134 h64" fill="none" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    <path d="M142 34 q14 12 0 28 M156 24 q22 22 0 44" fill="none" stroke={b} strokeWidth="6" strokeLinecap="round" /></g>),
  headphones: (a: string, b: string) => (<g><path d="M48 104 V76 a52 52 0 0 1 104 0 v28" fill="none" stroke={INK} strokeWidth="11" strokeLinecap="round" />
    <rect x="32" y="88" width="34" height="48" rx="15" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="134" y="88" width="34" height="48" rx="15" fill={a} stroke={INK} strokeWidth="3" />
    <circle cx="49" cy="112" r="9" fill={b} /><circle cx="151" cy="112" r="9" fill={b} />
    <text x="100" y="92" textAnchor="middle" fontSize="40" fontWeight="800" fill={b} fontFamily="'Baloo 2',sans-serif">♪</text></g>),
  eye: (a: string, b: string) => (<g><path d="M16 72 q42 -48 84 -48 q42 0 84 48 q-42 48 -84 48 q-42 0 -84 -48z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="100" cy="72" r="30" fill={a} /><circle cx="100" cy="72" r="14" fill={INK} />
    <circle cx="110" cy="62" r="6" fill="#FFFFFF" />
    <path d="M52 36 l-10 -14 M100 26 V8 M148 36 l10 -14" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  ear: (a: string, _b: string) => (<g><path d="M74 22 q54 -8 60 44 q4 36 -26 52 q-24 13 -40 -4 q-14 -15 -4 -34 q8 -16 26 -14 q16 2 16 18" fill="#F2C29B" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M140 44 q20 10 16 30 M156 30 q30 20 22 54" fill="none" stroke={a} strokeWidth="7" strokeLinecap="round" /></g>),
  hand: (a: string, _b: string) => (<g><path d="M72 132 V66 q0 -10 10 -10 q8 0 10 8 V34 q0 -11 10 -11 q10 0 10 11 v22 V28 q0 -11 10 -11 q10 0 10 11 v30 V36 q0 -10 10 -10 q9 0 9 10 v52 q0 44 -38 44z" fill="#F2C29B" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M44 52 q-12 14 -8 32 M164 44 q14 16 8 36" fill="none" stroke={a} strokeWidth="7" strokeLinecap="round" /></g>),
  foot: (_a: string, b: string) => (<g><path d="M66 18 q22 30 20 62 q44 8 62 30 q8 14 -8 20 h-84 q-16 0 -14 -18 l6 -62 q2 -26 18 -32z" fill="#F2C29B" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    {[0, 1, 2, 3].map((i) => <circle key={i} cx={118 + i * 15} cy={104 - i * 3} r={9 - i} fill="#F2C29B" stroke={INK} strokeWidth="2.5" />)}
    <path d="M40 138 h128" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  head: (a: string, b: string) => (<g><circle cx="100" cy="66" r="46" fill="#F2C29B" stroke={INK} strokeWidth="3" />
    <path d="M54 62 q4 -42 46 -42 q42 0 46 42 q-22 -19 -46 -19 q-24 0 -46 19z" fill={a} />
    <circle cx="84" cy="68" r="4" fill={INK} /><circle cx="116" cy="68" r="4" fill={INK} />
    <path d="M100 72 q4 8 0 12 M86 96 q14 10 28 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" />
    <path d="M78 112 h44 l8 24 h-60z" fill={b} /></g>),
  tooth: (_a: string, b: string) => (<g><path d="M58 30 q20 -14 42 0 q22 -14 42 0 q14 22 -2 48 q-10 16 -14 40 q-3 16 -14 14 q-12 -2 -12 -22 q-12 -6 -24 0 q0 20 -12 22 q-11 2 -14 -14 q-4 -24 -14 -40 q-16 -26 2 -48z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M148 22 l4 12 12 2 -9 8 2 12 -11 -6 -10 6 2 -12 -9 -8 12 -2z" fill={b} /></g>),
  pill: (a: string, b: string) => (<g><rect x="36" y="52" width="128" height="48" rx="24" fill="#FFFFFF" stroke={INK} strokeWidth="3" transform="rotate(-24 100 76)" />
    <path d="M100 40 v72" stroke={INK} strokeWidth="3" transform="rotate(-24 100 76)" />
    <path d="M104 34 a24 24 0 0 1 52 24 a24 24 0 0 1 -24 24 h-28z" fill={a} transform="rotate(-24 100 76)" />
    <circle cx="52" cy="118" r="16" fill={b} stroke={INK} strokeWidth="2.5" />
    <path d="M44 118 h16" stroke="#FFFFFF" strokeWidth="5" strokeLinecap="round" /></g>),
  bandage: (_a: string, _b: string) => (<g><rect x="26" y="56" width="148" height="42" rx="21" fill="#F2C29B" stroke={INK} strokeWidth="3" transform="rotate(-18 100 77)" />
    <rect x="78" y="60" width="44" height="34" rx="8" fill="#FFFFFF" transform="rotate(-18 100 77)" />
    <path d="M100 66 v22 M89 77 h22" stroke="#FF5A4E" strokeWidth="7" strokeLinecap="round" transform="rotate(-18 100 77)" />
    {[48, 62, 138, 152].map((x) => <circle key={x} cx={x} cy={x < 100 ? 88 : 66} r="4" fill="#D99A6C" />)}</g>),
  thermometer: (a: string, b: string) => (<g><rect x="88" y="12" width="24" height="96" rx="12" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <rect x="96" y="44" width="8" height="62" fill={a} />
    <circle cx="100" cy="118" r="20" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M118 34 h18 M118 54 h18 M118 74 h18" stroke={b} strokeWidth="6" strokeLinecap="round" /></g>),
  ball: (_a: string, b: string) => (<g><circle cx="100" cy="74" r="54" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M100 48 l24 18 l-9 28 h-30 l-9 -28z" fill={INK} />
    <path d="M100 48 V22 M124 66 l28 -10 M115 94 l18 24 M85 94 l-18 24 M76 66 L48 56" stroke={INK} strokeWidth="4" />
    <path d="M30 134 h140" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  run: (a: string, b: string) => (<g><circle cx="128" cy="30" r="17" fill="#F2C29B" stroke={INK} strokeWidth="2.5" />
    <path d="M112 26 q14 -14 30 -6" fill="none" stroke="#3B2314" strokeWidth="8" strokeLinecap="round" />
    <path d="M120 48 L92 84 M104 62 L74 52 M108 66 L140 84 M92 84 L64 112 l-24 4 M92 84 l30 20 l4 28" fill="none" stroke={a} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M20 60 h36 M12 84 h44 M24 108 h30" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  swim: (a: string, b: string) => (<g><circle cx="66" cy="52" r="18" fill="#F2C29B" stroke={INK} strokeWidth="2.5" />
    <path d="M50 46 a18 18 0 0 1 32 -8" fill={b} />
    <path d="M82 62 q44 -26 84 -6" fill="none" stroke={a} strokeWidth="14" strokeLinecap="round" />
    <path d="M8 104 q26 -16 52 0 q26 16 52 0 q26 -16 52 0 q18 11 36 4" fill="none" stroke="#0EA5E9" strokeWidth="9" strokeLinecap="round" />
    <path d="M20 128 q26 -16 52 0 q26 16 52 0 q26 -16 52 0" fill="none" stroke="#0EA5E9" strokeWidth="9" strokeLinecap="round" opacity="0.7" /></g>),
  dance: (a: string, b: string) => (<g><circle cx="100" cy="30" r="17" fill="#C68642" stroke={INK} strokeWidth="2.5" />
    <g fill="#17172B"><circle cx="86" cy="20" r="10" /><circle cx="100" cy="14" r="11" /><circle cx="114" cy="20" r="10" /></g>
    <path d="M100 48 v34 M100 58 L66 34 M100 58 L136 40 M100 82 L72 122 M100 82 l34 28 l-4 24" fill="none" stroke={a} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M84 82 h32 l14 30 h-60z" fill={b} />
    <text x="36" y="52" fontSize="36" fontWeight="800" fill={b} fontFamily="'Baloo 2',sans-serif">♪</text>
    <text x="152" y="96" fontSize="30" fontWeight="800" fill={a} fontFamily="'Baloo 2',sans-serif">♪</text></g>),
  yoga: (a: string, b: string) => (<g><circle cx="100" cy="34" r="17" fill="#F2C29B" stroke={INK} strokeWidth="2.5" />
    <path d="M84 30 a17 17 0 0 1 32 -4" fill="#3B2314" />
    <path d="M100 52 v36 M100 64 L72 88 M100 64 l28 24" fill="none" stroke={a} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M44 122 q56 -30 112 0 q-56 18 -112 0z" fill={b} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M100 88 l-30 26 M100 88 l30 26" stroke={a} strokeWidth="13" strokeLinecap="round" /></g>),
  bikeRide: (a: string, b: string) => (<g><circle cx="52" cy="108" r="26" fill="none" stroke={INK} strokeWidth="7" />
    <circle cx="150" cy="108" r="26" fill="none" stroke={INK} strokeWidth="7" />
    <path d="M52 108 L88 70 h34 M88 70 l18 38 h-54 M122 70 l28 38" fill="none" stroke={b} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" />
    <circle cx="104" cy="30" r="15" fill="#FFDDBB" stroke={INK} strokeWidth="2.5" />
    <path d="M98 46 L88 70 M96 54 L124 66 M88 70 l18 38" fill="none" stroke={a} strokeWidth="12" strokeLinecap="round" strokeLinejoin="round" /></g>),
  ski: (a: string, b: string) => (<g><circle cx="104" cy="28" r="16" fill="#F2C29B" stroke={INK} strokeWidth="2.5" />
    <path d="M88 24 a17 15 0 0 1 32 -2" fill={b} />
    <path d="M100 44 L86 78 M94 56 L62 70 M96 58 l34 10 M86 78 L64 108 M86 78 l34 22" fill="none" stroke={a} strokeWidth="14" strokeLinecap="round" strokeLinejoin="round" />
    <path d="M30 132 L132 108 M58 140 L160 116" stroke={b} strokeWidth="8" strokeLinecap="round" />
    <path d="M62 70 L48 116 M130 68 l14 44" stroke={INK} strokeWidth="5" strokeLinecap="round" /></g>),
  briefcase: (a: string, b: string) => (<g><rect x="76" y="24" width="48" height="26" rx="11" fill="none" stroke={INK} strokeWidth="8" />
    <rect x="30" y="48" width="140" height="82" rx="16" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M30 88 h140" stroke={INK} strokeWidth="4" opacity="0.3" />
    <rect x="84" y="78" width="32" height="24" rx="6" fill={b} stroke={INK} strokeWidth="2.5" /></g>),
  desk: (a: string, b: string) => (<g><rect x="26" y="78" width="148" height="13" rx="6" fill="#8A5A2B" stroke={INK} strokeWidth="2.5" />
    <path d="M42 91 v42 M158 91 v42" stroke={INK} strokeWidth="9" strokeLinecap="round" />
    <rect x="66" y="34" width="68" height="44" rx="8" fill={INK} />
    <rect x="73" y="41" width="54" height="30" rx="5" fill={a} />
    <path d="M100 78 v6 M80 84 h40" stroke={INK} strokeWidth="6" strokeLinecap="round" />
    <rect x="140" y="56" width="20" height="22" rx="4" fill={b} /></g>),
  diploma: (a: string, b: string) => (<g><rect x="36" y="30" width="128" height="86" rx="9" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M54 56 h92 M54 74 h64" stroke={a} strokeWidth="8" strokeLinecap="round" />
    <circle cx="132" cy="94" r="17" fill="#FFB000" stroke={INK} strokeWidth="2.5" />
    <path d="M124 108 l-8 24 l16 -9 l16 9 l-8 -24" fill={b} stroke={INK} strokeWidth="2" strokeLinejoin="round" />
    <path d="M54 94 q14 -12 28 0" fill="none" stroke={INK} strokeWidth="4" strokeLinecap="round" /></g>),
  target: (a: string, b: string) => (<g><circle cx="92" cy="74" r="56" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <circle cx="92" cy="74" r="40" fill={a} /><circle cx="92" cy="74" r="24" fill="#FFFFFF" /><circle cx="92" cy="74" r="10" fill={a} />
    <path d="M92 74 L158 20 M158 20 l-22 2 M158 20 l-2 22" stroke={b} strokeWidth="8" strokeLinecap="round" strokeLinejoin="round" /></g>),
  trophy: (_a: string, _b: string) => (<g><path d="M64 22 h72 v34 q0 36 -36 36 q-36 0 -36 -36z" fill="#FFB000" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M64 32 q-34 -4 -30 22 q3 22 34 20 M136 32 q34 -4 30 22 q-3 22 -34 20" fill="none" stroke="#FFB000" strokeWidth="11" />
    <path d="M100 92 v22 M72 128 h56 M84 114 h32" stroke={INK} strokeWidth="9" strokeLinecap="round" />
    <path d="M100 38 l6 13 14 2 -10 10 2 14 -12 -7 -12 7 2 -14 -10 -10 14 -2z" fill="#FFFFFF" /></g>),
  lightbulb: (a: string, b: string) => (<g><circle cx="100" cy="62" r="42" fill="#FFE9A8" stroke={INK} strokeWidth="3" />
    <path d="M84 96 h32 M86 110 h28 M90 124 h20" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    <path d="M88 62 q12 -20 24 0 q-12 10 -24 0z" fill={a} />
    <path d="M36 30 l-12 -12 M164 30 l12 -12 M100 12 V0" stroke={b} strokeWidth="7" strokeLinecap="round" /></g>),
  magnifier: (a: string, b: string) => (<g><circle cx="84" cy="64" r="44" fill="#BFE3FF" opacity="0.7" stroke={a} strokeWidth="11" />
    <path d="M116 96 L162 134" stroke={b} strokeWidth="17" strokeLinecap="round" />
    <path d="M58 84 L96 40" stroke="#FFFFFF" strokeWidth="9" strokeLinecap="round" opacity="0.9" /></g>),
  pin: (a: string, b: string) => (<g><path d="M100 12 c-34 0 -56 24 -56 54 c0 40 56 76 56 76 c0 0 56 -36 56 -76 c0 -30 -22 -54 -56 -54z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="100" cy="66" r="22" fill="#FFFFFF" />
    <circle cx="100" cy="66" r="10" fill={b} /></g>),
  globe: (a: string, _b: string) => (<g><circle cx="100" cy="72" r="56" fill="#7FD4F2" stroke={INK} strokeWidth="3" />
    <path d="M58 46 q22 -14 40 2 q-8 18 -30 16 q-18 -2 -10 -18z M112 84 q26 -10 38 8 q-6 22 -30 18 q-20 -4 -8 -26z M66 104 q16 14 34 6 q-4 16 -24 12 q-16 -4 -10 -18z" fill={a} />
    <ellipse cx="100" cy="72" rx="26" ry="56" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.8" />
    <path d="M46 60 h108 M46 88 h108" stroke="#FFFFFF" strokeWidth="4" opacity="0.8" /></g>),
  flag: (a: string, b: string) => (<g><path d="M52 138 V14" stroke={INK} strokeWidth="8" strokeLinecap="round" />
    <path d="M52 18 q36 -14 72 0 q24 9 34 2 v44 q-12 8 -34 0 q-36 -14 -72 0z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="104" cy="40" r="13" fill={b} /></g>),
  ruler: (a: string, b: string) => (<g><rect x="22" y="56" width="156" height="40" rx="8" fill={a} stroke={INK} strokeWidth="3" transform="rotate(-8 100 76)" />
    {[0, 1, 2, 3, 4, 5, 6].map((i) => (
      <path key={i} d={`M${44 + i * 20} ${66 - i * 3} v${i % 2 ? 12 : 20}`} stroke={INK} strokeWidth="4" strokeLinecap="round" />))}
    <path d="M40 116 h120" stroke={b} strokeWidth="7" strokeLinecap="round" strokeDasharray="2 12" /></g>),
  scale: (a: string, b: string) => (<g><rect x="52" y="34" width="96" height="92" rx="18" fill={a} stroke={INK} strokeWidth="3" />
    <rect x="70" y="50" width="60" height="26" rx="8" fill="#FFFFFF" />
    <text x="100" y="71" textAnchor="middle" fontSize="21" fontWeight="800" fill={INK} fontFamily="'Baloo 2',sans-serif">kg</text>
    <ellipse cx="76" cy="104" rx="15" ry="9" fill={b} /><ellipse cx="124" cy="104" rx="15" ry="9" fill={b} /></g>),
  tag: (a: string, _b: string) => (<g><path d="M34 44 a14 14 0 0 1 14 -14 h62 l58 58 a14 14 0 0 1 0 20 l-42 42 a14 14 0 0 1 -20 0 l-58 -58 a14 14 0 0 1 -14 -14z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="62" cy="58" r="11" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <text x="112" y="112" textAnchor="middle" fontSize="34" fontWeight="800" fill="#FFFFFF" fontFamily="'Baloo 2',sans-serif">€</text></g>),
  percent: (a: string, b: string) => (<g><circle cx="62" cy="44" r="26" fill="none" stroke={a} strokeWidth="13" />
    <circle cx="138" cy="102" r="26" fill="none" stroke={b} strokeWidth="13" />
    <path d="M146 22 L54 124" stroke={INK} strokeWidth="13" strokeLinecap="round" /></g>),
  plus: (a: string, _b: string) => (<g><circle cx="100" cy="72" r="54" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M100 40 v64 M68 72 h64" stroke="#FFFFFF" strokeWidth="16" strokeLinecap="round" /></g>),
  minus: (a: string, _b: string) => (<g><circle cx="100" cy="72" r="54" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M64 72 h72" stroke="#FFFFFF" strokeWidth="16" strokeLinecap="round" /></g>),
  equal: (a: string, _b: string) => (<g><circle cx="100" cy="72" r="54" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M66 58 h68 M66 88 h68" stroke="#FFFFFF" strokeWidth="14" strokeLinecap="round" /></g>),
  sunrise: (a: string, _b: string) => (<g><path d="M44 104 a56 56 0 0 1 112 0z" fill="#FFB000" stroke={INK} strokeWidth="3" />
    <path d="M100 22 v-14 M44 44 L32 32 M156 44 l12 -12" stroke="#F97316" strokeWidth="8" strokeLinecap="round" />
    <path d="M16 122 h168 M40 138 h120" stroke={a} strokeWidth="9" strokeLinecap="round" />
    <path d="M84 88 q16 -12 32 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" /></g>),
  sunset: (a: string, _b: string) => (<g><path d="M44 108 a56 56 0 0 1 112 0z" fill="#F97316" stroke={INK} strokeWidth="3" />
    <path d="M16 122 h168" stroke={a} strokeWidth="9" strokeLinecap="round" />
    <path d="M0 138 q34 -14 68 0 q34 14 68 0 q34 -14 64 0" fill="none" stroke="#0EA5E9" strokeWidth="8" strokeLinecap="round" />
    <path d="M56 52 q12 -11 24 0 M118 40 q12 -11 24 0" fill="none" stroke={INK} strokeWidth="5" strokeLinecap="round" /></g>),
  seasons: (_a: string, _b: string) => (<g><circle cx="100" cy="74" r="56" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <path d="M100 18 a56 56 0 0 1 56 56 h-56z" fill="#FFB000" />
    <path d="M156 74 a56 56 0 0 1 -56 56 v-56z" fill="#F97316" />
    <path d="M100 130 a56 56 0 0 1 -56 -56 h56z" fill="#BFE3FF" />
    <path d="M44 74 a56 56 0 0 1 56 -56 v56z" fill="#22C55E" />
    <circle cx="100" cy="74" r="15" fill="#FFFFFF" stroke={INK} strokeWidth="3" /></g>),
  birthday: (a: string, b: string) => (<g><path d="M100 34 q-8 -16 8 -24 q10 12 2 24z" fill="#FFB000" />
    <rect x="90" y="36" width="20" height="34" rx="6" fill={b} stroke={INK} strokeWidth="2.5" />
    <rect x="44" y="86" width="112" height="44" rx="10" fill={a} stroke={INK} strokeWidth="3" />
    <path d="M44 96 q14 15 28 0 q14 15 28 0 q14 15 28 0 q14 15 28 0 v-10 h-112z" fill="#FFFFFF" />
    <circle cx="76" cy="114" r="6" fill="#FF5A4E" /><circle cx="124" cy="114" r="6" fill="#FF5A4E" /></g>),
  party: (a: string, b: string) => (<g><path d="M100 18 L142 104 h-84z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M78 66 h44 M68 88 h64" stroke="#FFFFFF" strokeWidth="9" />
    <circle cx="100" cy="16" r="12" fill={b} stroke={INK} strokeWidth="2.5" />
    <path d="M36 44 q10 14 0 28 M164 44 q-10 14 0 28" fill="none" stroke={b} strokeWidth="7" strokeLinecap="round" />
    <circle cx="40" cy="112" r="7" fill="#FF5A4E" /><circle cx="162" cy="112" r="7" fill="#3D5AFE" /></g>),
  invitation: (a: string, b: string) => (<g><rect x="36" y="30" width="128" height="92" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="3" transform="rotate(-4 100 76)" />
    <path d="M56 56 h88 M56 76 h64" stroke={a} strokeWidth="8" strokeLinecap="round" />
    <path d="M132 92 c-6 -8 -19 -2 -15 8 c3 7 15 12 15 12 c0 0 12 -5 15 -12 c4 -10 -9 -16 -15 -8z" fill={b} />
    <circle cx="56" cy="100" r="10" fill="#FFB000" /></g>),
});

/* exact scenes approved in the 0.1 sample */
const EXACT: Record<string, ReactNode> = (() => {
  const ink = INK;
  const baloo = "'Baloo 2','Vazirmatn',sans-serif";
  return {
      "la lettre": (<>
        <g transform="rotate(-10 58 74)"><rect x="30" y="38" width="56" height="72" rx="12" fill="#FFB000" /><text x="58" y="94" textAnchor="middle" fontSize="46" fontWeight="800" fill="#FFFFFF" fontFamily={baloo}>B</text></g>
        <g transform="rotate(9 146 74)"><rect x="118" y="38" width="56" height="72" rx="12" fill="#00A676" /><text x="146" y="94" textAnchor="middle" fontSize="46" fontWeight="800" fill="#FFFFFF" fontFamily={baloo}>C</text></g>
        <rect x="66" y="24" width="68" height="92" rx="14" fill="#FFFFFF" stroke={ink} strokeWidth="3.5" />
        <text x="100" y="96" textAnchor="middle" fontSize="68" fontWeight="800" fill="#3D5AFE" fontFamily={baloo}>A</text>
        <path d="M140 118 l34 -14 l6 12 l-30 16 l-12 3 z" fill="#FF5A4E" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      </>),
      "l'alphabet": (<>
        {(["A", "B", "C", "D", "E", "F", "G", "H"] as const).map((ch, i) => {
          const cols = ["#3D5AFE", "#FF5A4E", "#FFB000", "#00A676", "#8E5CF7", "#EC4899", "#0EA5E9", "#F97316"];
          const x = 22 + (i % 4) * 42; const y = 24 + Math.floor(i / 4) * 52;
          return (
            <g key={ch} transform={`rotate(${i % 2 ? 3 : -3} ${x + 18} ${y + 22})`}>
              <rect x={x} y={y} width="36" height="44" rx="9" fill={cols[i]} />
              <text x={x + 18} y={y + 33} textAnchor="middle" fontSize="28" fontWeight="800" fill="#FFFFFF" fontFamily={baloo}>{ch}</text>
            </g>
          );
        })}
      </>),
      "le prénom": (<>
        <path d="M100 8 v18" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <rect x="86" y="24" width="28" height="14" rx="6" fill="#FFB000" stroke={ink} strokeWidth="3" />
        <rect x="38" y="38" width="124" height="86" rx="16" fill="#FFFFFF" stroke={ink} strokeWidth="3.5" />
        <path d="M38 54 a16 16 0 0 1 16 -16 h92 a16 16 0 0 1 16 16 v10 h-124 z" fill="#FF5A4E" />
        <text x="100" y="60" textAnchor="middle" fontSize="17" fontWeight="800" fill="#FFFFFF" fontFamily={baloo} letterSpacing="3">BONJOUR</text>
        <path d="M58 86 h84 M58 104 h56" stroke="#3D5AFE" strokeWidth="6" strokeLinecap="round" opacity="0.55" />
        <path d="M138 108 c-6 -8 -20 -3 -20 6 c0 8 12 13 20 19 c8 -6 20 -11 20 -19 c0 -9 -14 -14 -20 -6z" fill="#EC4899" transform="translate(-8 -14) scale(0.82)" />
      </>),
      "le livre": (<>
        <path d="M100 34 c-16 -10 -38 -12 -58 -6 v84 c20 -6 42 -4 58 6 c16 -10 38 -12 58 -6 v-84 c-20 -6 -42 -4 -58 6z" fill="#3D5AFE" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
        <path d="M100 42 c-14 -9 -34 -11 -50 -6 v68 c16 -5 36 -3 50 6 c14 -9 34 -11 50 -6 v-68 c-16 -5 -36 -3 -50 6z" fill="#FFFFFF" />
        <path d="M100 42 v68" stroke="#D8DCF5" strokeWidth="3" />
        <path d="M60 56 h30 M60 70 h30 M60 84 h22 M110 56 h30 M110 70 h30 M110 84 h22" stroke="#9AA3C7" strokeWidth="5" strokeLinecap="round" />
        <path d="M132 34 v34 l8 -7 l8 7 v-34z" fill="#FF5A4E" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        <path d="M34 24 l3 8 l8 3 l-8 3 l-3 8 l-3 -8 l-8 -3 l8 -3z" fill="#FFB000" />
      </>),
      "le cahier": (<>
        <rect x="52" y="16" width="96" height="110" rx="12" fill="#00A676" stroke={ink} strokeWidth="3.5" />
        <rect x="66" y="28" width="70" height="86" rx="8" fill="#FFFFFF" />
        <path d="M80 28 v86" stroke="#FF5A4E" strokeWidth="3" />
        <path d="M88 48 h40 M88 64 h40 M88 80 h40 M88 96 h26" stroke="#7FB3E8" strokeWidth="4.5" strokeLinecap="round" />
        {[34, 56, 78, 100].map((y) => (
          <g key={y}><circle cx="52" cy={y} r="7" fill="none" stroke={ink} strokeWidth="3.5" /><circle cx="52" cy={y} r="2.4" fill={ink} /></g>
        ))}
        <path d="M146 104 l26 -34 l10 8 l-24 36 l-13 4z" fill="#FFB000" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
      </>),
      "le stylo": (<>
        <path d="M28 122 c30 -16 62 -18 96 -8" fill="none" stroke="#3D5AFE" strokeWidth="6" strokeLinecap="round" />
        <circle cx="140" cy="112" r="5" fill="#3D5AFE" />
        <g transform="rotate(38 104 66)">
          <rect x="90" y="8" width="28" height="78" rx="12" fill="#3D5AFE" stroke={ink} strokeWidth="3.5" />
          <rect x="90" y="30" width="28" height="10" fill="#FFB000" />
          <path d="M90 86 h28 l-6 30 h-16z" fill="#F2C29B" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
          <path d="M98 116 h12 l-6 14z" fill={ink} />
          <rect x="114" y="16" width="7" height="34" rx="3.5" fill="#FF5A4E" stroke={ink} strokeWidth="2.5" />
        </g>
        <path d="M40 34 l3 9 l9 3 l-9 3 l-3 9 l-3 -9 l-9 -3 l9 -3z" fill="#FFB000" />
      </>),
      "le tableau": (<>
        <path d="M52 108 l-12 24 M148 108 l12 24 M100 108 v24" stroke="#8A5A2B" strokeWidth="7" strokeLinecap="round" />
        <rect x="26" y="14" width="148" height="96" rx="10" fill="#14532D" stroke="#8A5A2B" strokeWidth="7" />
        <text x="56" y="62" fontSize="40" fontWeight="800" fill="#FFFFFF" fontFamily={baloo}>A</text>
        <text x="92" y="62" fontSize="40" fontWeight="800" fill="#FFE9A8" fontFamily={baloo}>B</text>
        <text x="128" y="62" fontSize="40" fontWeight="800" fill="#FFFFFF" fontFamily={baloo}>é</text>
        <path d="M44 82 c24 -6 48 4 72 -2 M44 96 h64" fill="none" stroke="#FFFFFF" strokeWidth="4" strokeLinecap="round" opacity="0.75" />
        <rect x="128" y="100" width="30" height="9" rx="4" fill="#FF5A4E" />
        <rect x="44" y="100" width="18" height="7" rx="3.5" fill="#FFFFFF" />
      </>),
      "la classe": (<>
        <circle cx="168" cy="30" r="16" fill="#FFB000" stroke={ink} strokeWidth="3" />
        <path d="M100 6 v22" stroke={ink} strokeWidth="4" strokeLinecap="round" />
        <path d="M100 7 l26 7 l-26 7z" fill="#FF5A4E" stroke={ink} strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M34 52 L100 26 L166 52z" fill="#8E5CF7" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
        <rect x="44" y="52" width="112" height="76" fill="#FFF3D6" stroke={ink} strokeWidth="3.5" />
        <rect x="88" y="84" width="24" height="44" rx="10" fill="#3D5AFE" stroke={ink} strokeWidth="3" />
        <circle cx="106" cy="107" r="3" fill="#FFFFFF" />
        {[56, 122].map((x) => (
          <g key={x}><rect x={x} y="64" width="22" height="26" rx="4" fill="#BFE3FF" stroke={ink} strokeWidth="3" /><path d={`M${x + 11} 64 v26 M${x} 77 h22`} stroke={ink} strokeWidth="2.5" /></g>
        ))}
        <path d="M26 128 h148" stroke="#00A676" strokeWidth="8" strokeLinecap="round" />
        <circle cx="30" cy="104" r="16" fill="#00A676" stroke={ink} strokeWidth="3" /><path d="M30 116 v12" stroke="#8A5A2B" strokeWidth="5" strokeLinecap="round" />
      </>),
      "le professeur": (<>
        <rect x="112" y="18" width="66" height="58" rx="8" fill="#14532D" stroke="#8A5A2B" strokeWidth="5" />
        <text x="145" y="60" textAnchor="middle" fontSize="36" fontWeight="800" fill="#FFFFFF" fontFamily={baloo}>A</text>
        <path d="M78 84 L116 52" stroke="#8E5CF7" strokeWidth="14" strokeLinecap="round" />
        <circle cx="118" cy="50" r="7" fill="#F2C29B" />
        <path d="M44 132 v-34 a22 22 0 0 1 44 0 v34z" fill="#8E5CF7" stroke={ink} strokeWidth="3.5" />
        <path d="M46 96 L26 118" stroke="#8E5CF7" strokeWidth="14" strokeLinecap="round" />
        <rect x="8" y="106" width="30" height="24" rx="4" fill="#FF5A4E" stroke={ink} strokeWidth="3" transform="rotate(-12 23 118)" />
        <circle cx="66" cy="52" r="25" fill="#F2C29B" stroke={ink} strokeWidth="3" />
        <circle cx="66" cy="26" r="11" fill="#3B2314" />
        <path d="M42 50 a25 25 0 0 1 48 0 l0 -6 a25 20 0 0 0 -48 0z" fill="#3B2314" />
        <g fill="none" stroke={ink} strokeWidth="3"><circle cx="56" cy="54" r="8" /><circle cx="76" cy="54" r="8" /><path d="M64 54 h4" /></g>
        <path d="M58 68 q8 7 16 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="48" cy="64" r="4.5" fill="#FF9D8A" opacity="0.85" /><circle cx="84" cy="64" r="4.5" fill="#FF9D8A" opacity="0.85" />
      </>),
      "l'élève": (<>
        <rect x="104" y="70" width="42" height="56" rx="16" fill="#FF5A4E" stroke={ink} strokeWidth="3.5" />
        <rect x="116" y="92" width="20" height="22" rx="7" fill="#FFB000" stroke={ink} strokeWidth="3" />
        <path d="M92 80 L128 34" stroke="#FFB000" strokeWidth="15" strokeLinecap="round" />
        <circle cx="131" cy="30" r="8" fill="#C68642" />
        <path d="M126 16 v-6 M136 18 l5 -5 M118 20 l-5 -5" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        <path d="M48 132 v-32 a24 24 0 0 1 48 0 v32z" fill="#FFB000" stroke={ink} strokeWidth="3.5" />
        <path d="M50 98 L30 116" stroke="#FFB000" strokeWidth="15" strokeLinecap="round" />
        <rect x="6" y="104" width="34" height="27" rx="4" fill="#3D5AFE" stroke={ink} strokeWidth="3" transform="rotate(10 23 117)" />
        <path d="M14 112 h20 M14 120 h20" stroke="#FFFFFF" strokeWidth="3.5" strokeLinecap="round" transform="rotate(10 23 117)" />
        <circle cx="72" cy="54" r="25" fill="#C68642" stroke={ink} strokeWidth="3" />
        <path d="M47 52 a25 25 0 0 1 50 0 l0 -8 a25 20 0 0 0 -50 0z" fill="#17172B" />
        <circle cx="62" cy="56" r="3.4" fill={ink} /><circle cx="82" cy="56" r="3.4" fill={ink} />
        <path d="M62 68 q10 9 20 0" fill="none" stroke={ink} strokeWidth="3.5" strokeLinecap="round" />
        <circle cx="54" cy="66" r="4.5" fill="#FF9D8A" opacity="0.8" /><circle cx="90" cy="66" r="4.5" fill="#FF9D8A" opacity="0.8" />
      </>),
      "muet / muette": (<>
        <path d="M36 22 h104 a18 18 0 0 1 18 18 v44 a18 18 0 0 1 -18 18 h-58 l-26 24 v-24 h-20 a18 18 0 0 1 -18 -18 v-44 a18 18 0 0 1 18 -18z" fill="#FFFFFF" stroke={ink} strokeWidth="3.5" strokeLinejoin="round" />
        <text x="88" y="88" textAnchor="middle" fontSize="66" fontWeight="800" fill="#9AA3C7" opacity="0.45" fontFamily={baloo}>h</text>
        <text x="122" y="52" fontSize="26" fontWeight="800" fill="#9AA3C7" fontFamily={baloo}>∅</text>
        <circle cx="152" cy="104" r="24" fill="#FF5A4E" stroke={ink} strokeWidth="3.5" />
        <path d="M140 96 l24 16 M164 96 l-24 16" stroke="#FFFFFF" strokeWidth="6" strokeLinecap="round" />
        <path d="M30 116 q10 -8 20 0" fill="none" stroke="#9AA3C7" strokeWidth="4" strokeLinecap="round" strokeDasharray="1 9" />
      </>),
      "l'accent": (<>
        <circle cx="92" cy="62" r="50" fill="#FFE9A8" />
        <text x="92" y="102" textAnchor="middle" fontSize="92" fontWeight="800" fill={ink} fontFamily={baloo}>e</text>
        <path d="M104 6 l26 20 l-12 12 l-24 -22z" fill="#FF5A4E" stroke={ink} strokeWidth="3" strokeLinejoin="round" />
        <path d="M138 14 l4 10 l10 4 l-10 4 l-4 10 l-4 -10 l-10 -4 l10 -4z" fill="#FFB000" />
        {(["è", "ê", "ç"] as const).map((ch, i) => (
          <g key={ch}>
            <rect x={36 + i * 46} y="104" width="38" height="32" rx="9" fill={["#3D5AFE", "#00A676", "#8E5CF7"][i]} />
            <text x={55 + i * 46} y="130" textAnchor="middle" fontSize="26" fontWeight="800" fill="#FFFFFF" fontFamily={baloo}>{ch}</text>
          </g>
        ))}
      </>),
  };
})();

/* ---------------- generators ---------------- */

const NUMBERS: Record<string, number> = {
  "zéro": 0, "un / une": 1, "un": 1, "une": 1, "deux": 2, "trois": 3, "quatre": 4, "cinq": 5,
  "six": 6, "sept": 7, "huit": 8, "neuf": 9, "dix": 10, "onze": 11, "douze": 12, "treize": 13,
  "quatorze": 14, "quinze": 15, "seize": 16, "dix-sept": 17, "dix-huit": 18, "dix-neuf": 19,
  "vingt": 20, "vingt et un": 21, "trente": 30, "quarante": 40, "cinquante": 50, "soixante": 60,
  "soixante-dix": 70, "quatre-vingts": 80, "quatre-vingt-dix": 90, "cent": 100,
};
const COLOURS: Record<string, string> = {
  "rouge": "#FF5A4E", "bleu / bleue": "#3D5AFE", "vert / verte": "#00A676", "jaune": "#FFD23F",
  "noir / noire": "#17172B", "blanc / blanche": "#FFFFFF", "rose": "#EC4899", "orange": "#F97316",
  "gris / grise": "#8A93A6", "marron": "#8A5A2B", "violet / violette": "#8E5CF7",
};
const DAYS: Record<string, [string, string]> = {
  "lundi": ["L", "#3D5AFE"], "mardi": ["Ma", "#FF5A4E"], "mercredi": ["Me", "#00A676"],
  "jeudi": ["J", "#F97316"], "vendredi": ["V", "#8E5CF7"], "samedi": ["S", "#EC4899"], "dimanche": ["D", "#FFB000"],
};
const MONTHS: Record<string, [string, string, string]> = {
  "janvier": ["janv.", "#BFE3FF", "❄"], "février": ["févr.", "#F7C8DC", "♥"], "mars": ["mars", "#BDE8C8", "✿"],
  "avril": ["avril", "#FFE9A8", "☂"], "mai": ["mai", "#CDEBC0", "✿"], "juin": ["juin", "#FFE3A3", "☀"],
  "juillet": ["juil.", "#FFD9A8", "☀"], "août": ["août", "#FFC9A3", "☀"], "septembre": ["sept.", "#F2D5A8", "✎"],
  "octobre": ["oct.", "#F7C8A8", "✿"], "novembre": ["nov.", "#D8D8EA", "☂"], "décembre": ["déc.", "#C9DCF7", "❄"],
};
const FLAGS: Record<string, string[]> = {
  "l'Iran": ["#239F40", "#FFFFFF", "#DA0000"],
  "la France": ["#0055A4", "#FFFFFF", "#EF4135"],
  "le Sénégal": ["#00853F", "#FDEF42", "#E31B23"],
  "le Japon": ["#FFFFFF", "#BC002D", "#FFFFFF"],
  "le Canada": ["#FF0000", "#FFFFFF", "#FF0000"],
  "la Belgique": ["#000000", "#FDDA24", "#EF3340"],
  "l'Italie": ["#009246", "#FFFFFF", "#CE2B37"],
  "l'Espagne": ["#AA151B", "#F1BF00", "#AA151B"],
  "l'Allemagne": ["#000000", "#DD0000", "#FFCE00"],
  "le Maroc": ["#C1272D", "#006233", "#C1272D"],
  "l'Algérie": ["#006233", "#FFFFFF", "#D21034"],
  "la Tunisie": ["#E70013", "#FFFFFF", "#E70013"],
  "le Portugal": ["#046A38", "#DA291C", "#DA291C"],
  "la Suisse": ["#DA291C", "#FFFFFF", "#DA291C"],
  "le Brésil": ["#009C3B", "#FFDF00", "#002776"],
  "la Chine": ["#DE2910", "#FFDE00", "#DE2910"],
  "la Turquie": ["#E30A17", "#FFFFFF", "#E30A17"],
  "l'Angleterre": ["#FFFFFF", "#CE1124", "#FFFFFF"],
  "les États-Unis": ["#B22234", "#FFFFFF", "#3C3B6E"],
};

const PALETTES: [string, string][] = [
  ["#3D5AFE", "#FFB000"], ["#FF5A4E", "#3D5AFE"], ["#00A676", "#FFB000"], ["#F97316", "#8E5CF7"],
  ["#EC4899", "#0EA5E9"], ["#8E5CF7", "#FFB000"], ["#0EA5E9", "#FF5A4E"], ["#22C55E", "#EC4899"],
  ["#06B6D4", "#F97316"], ["#6366F1", "#FFB000"], ["#E4572E", "#00A676"], ["#B7791F", "#3D5AFE"],
];
const hash = (s: string) => { let h = 0; for (let i = 0; i < s.length; i++) h = (h * 31 + s.charCodeAt(i)) >>> 0; return h; };

function generated(word: string): ReactNode | null {
  const baloo = "'Baloo 2','Vazirmatn',sans-serif";
  const [a, b] = PALETTES[hash(word) % PALETTES.length]!;
  if (word in NUMBERS) {
    const n = NUMBERS[word]!;
    const dots = Math.min(n, 20);
    return (<>
      <circle cx="100" cy="58" r="42" fill={a} />
      <text x="100" y="76" textAnchor="middle" fontSize={n >= 100 ? 44 : 54} fontWeight="800" fill="#FFFFFF" fontFamily={baloo}>{n}</text>
      {Array.from({ length: dots }).map((_, i) => (
        <circle key={i} cx={34 + (i % 10) * 15} cy={116 + Math.floor(i / 10) * 16} r="5.5" fill={i % 2 ? b : a} />
      ))}
      {n > 20 && <text x="100" y="132" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK} fontFamily={baloo}>… {n} !</text>}
    </>);
  }
  if (word in COLOURS) {
    const c = COLOURS[word]!;
    return (<>
      <path d="M100 14 q44 52 44 82 a44 40 0 1 1 -88 0 q0 -30 44 -82z" fill={c} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <ellipse cx="80" cy="88" rx="12" ry="20" fill="#FFFFFF" opacity={c === "#FFFFFF" ? 0.25 : 0.5} transform="rotate(18 80 88)" />
      <circle cx="152" cy="112" r="17" fill={c} stroke={INK} strokeWidth="2.5" />
      <circle cx="48" cy="120" r="11" fill={c} stroke={INK} strokeWidth="2.5" />
      <path d="M146 30 l4 11 11 4 -11 4 -4 11 -4 -11 -11 -4 11 -4z" fill={b} />
    </>);
  }
  if (word in DAYS) {
    const [label, c] = DAYS[word]!;
    return (<>
      <rect x="48" y="26" width="104" height="100" rx="14" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
      <path d="M48 40 a14 14 0 0 1 14 -14 h76 a14 14 0 0 1 14 14 v18 h-104z" fill={c} />
      <path d="M74 14 v22 M126 14 v22" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <text x="100" y="108" textAnchor="middle" fontSize="52" fontWeight="800" fill={INK} fontFamily={baloo}>{label}</text>
      <circle cx="100" cy="44" r="6" fill="#FFFFFF" />
    </>);
  }
  if (word in MONTHS) {
    const [label, bg, sym] = MONTHS[word]!;
    return (<>
      <rect x="42" y="22" width="116" height="106" rx="14" fill={bg} stroke={INK} strokeWidth="3" />
      <path d="M42 36 a14 14 0 0 1 14 -14 h88 a14 14 0 0 1 14 14 v16 h-116z" fill={a} />
      <path d="M70 10 v22 M130 10 v22" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <text x="100" y="92" textAnchor="middle" fontSize="40" fill={INK} fontFamily={baloo}>{sym}</text>
      <text x="100" y="120" textAnchor="middle" fontSize="24" fontWeight="800" fill={INK} fontFamily={baloo}>{label}</text>
    </>);
  }
  if (word in FLAGS) {
    const cols = FLAGS[word]!;
    return (<>
      <path d="M52 136 V12" stroke={INK} strokeWidth="8" strokeLinecap="round" />
      <path d="M52 16 q38 -14 76 0 q22 8 32 2 v62 q-12 8 -32 0 q-38 -14 -76 0z" fill="#FFFFFF" stroke={INK} strokeWidth="3" strokeLinejoin="round" />
      <clipPath id={`flag-${hash(word)}`}><path d="M52 16 q38 -14 76 0 q22 8 32 2 v62 q-12 8 -32 0 q-38 -14 -76 0z" /></clipPath>
      <g clipPath={`url(#flag-${hash(word)})`}>
        <rect x="52" y="0" width="37" height="92" fill={cols[0]} />
        <rect x="89" y="0" width="37" height="92" fill={cols[1]} />
        <rect x="126" y="0" width="38" height="92" fill={cols[2]} />
        {word === "le Japon" && <circle cx="108" cy="46" r="15" fill="#BC002D" />}
        {word === "le Canada" && <path d="M108 30 l5 12 12 -4 -7 11 10 5 -13 4 3 12 -10 -8 -10 8 3 -12 -13 -4 10 -5 -7 -11 12 4z" fill="#FF0000" />}
      </g>
      <circle cx="52" cy="10" r="7" fill="#FFB000" stroke={INK} strokeWidth="2.5" />
    </>);
  }
  return null;
}

/* ---------------- per-word mapping (filled unit by unit) ---------------- */

export const ART_MAP: Record<string, string> = {};
export const ART_WORDS = new Set<string>([
  ...Object.keys(EXACT), ...Object.keys(NUMBERS), ...Object.keys(COLOURS),
  ...Object.keys(DAYS), ...Object.keys(MONTHS), ...Object.keys(FLAGS),
]);
export function registerArt(map: Record<string, string>) {
  for (const [w, g] of Object.entries(map)) { ART_MAP[w] = g; ART_WORDS.add(w); }
}

export function WordArt({ word, color }: { word: string; color: string }) {
  const h = hash(word);
  const [a, b] = PALETTES[h % PALETTES.length]!;
  const exact = EXACT[word];
  const gen = exact ? null : generated(word);
  const spec = ART_MAP[word];
  let scene: ReactNode = exact ?? gen;
  if (!scene && spec) {
    const [main, badge] = spec.split("+");
    const glyph = GLYPHS[main ?? ""];
    const badgeGlyph = badge ? GLYPHS[badge] : undefined;
    if (glyph) {
      scene = (<>
        {glyph(a, b)}
        {badgeGlyph && (
          <g transform="translate(128 82) scale(0.42)">
            <circle cx="100" cy="72" r="66" fill="#FFFFFF" stroke={INK} strokeWidth="7" />
            {badgeGlyph(b, a)}
          </g>
        )}
      </>);
    }
  }
  if (!scene) {
    const initial = word.replace(/^(le |la |les |l')/, "").charAt(0).toUpperCase();
    scene = (<>
      <rect x="58" y="24" width="84" height="92" rx="16" fill={a} transform={`rotate(${h % 2 ? 4 : -4} 100 70)`} />
      <text x="100" y="96" textAnchor="middle" fontSize="64" fontWeight="800" fill="#FFFFFF"
        fontFamily="'Baloo 2','Vazirmatn',sans-serif">{initial}</text>
    </>);
  }
  const bgShape = h % 3;
  return (
    <span className="relative block h-full w-full overflow-hidden rounded-[18px]" style={{ background: `${color}26` }} aria-hidden="true">
      <svg viewBox="0 0 200 140" preserveAspectRatio="xMidYMid slice" className="block h-full w-full" role="presentation">
        {bgShape === 0 && <circle cx={h % 2 ? 168 : 32} cy="24" r="34" fill={a} opacity="0.16" />}
        {bgShape === 1 && <path d="M0 140 L200 140 L200 104 Q100 76 0 108z" fill={a} opacity="0.15" />}
        {bgShape === 2 && <path d="M0 0 h200 v34 Q100 58 0 30z" fill={a} opacity="0.14" />}
        <circle cx={h % 2 ? 24 : 176} cy="120" r="13" fill={b} opacity="0.2" />
        {scene}
      </svg>
    </span>
  );
}

Object.assign(GLYPHS, {
  digits: (a: string, b: string) => (<g>
    <rect x="34" y="34" width="40" height="52" rx="10" fill={a} stroke={INK} strokeWidth="3" transform="rotate(-8 54 60)" />
    <rect x="82" y="28" width="40" height="52" rx="10" fill="#FFFFFF" stroke={INK} strokeWidth="3" />
    <rect x="128" y="34" width="40" height="52" rx="10" fill={b} stroke={INK} strokeWidth="3" transform="rotate(8 148 60)" />
    <text x="54" y="72" textAnchor="middle" fontSize="34" fontWeight="800" fill="#FFFFFF" fontFamily="'Baloo 2',sans-serif" transform="rotate(-8 54 60)">1</text>
    <text x="102" y="66" textAnchor="middle" fontSize="34" fontWeight="800" fill={INK} fontFamily="'Baloo 2',sans-serif">2</text>
    <text x="148" y="72" textAnchor="middle" fontSize="34" fontWeight="800" fill="#FFFFFF" fontFamily="'Baloo 2',sans-serif" transform="rotate(8 148 60)">3</text>
    <circle cx="62" cy="112" r="7" fill={b} /><circle cx="100" cy="118" r="7" fill={a} /><circle cx="138" cy="112" r="7" fill={b} /></g>),
});

Object.assign(GLYPHS, {
  guitar: (a: string, b: string) => (<g transform="rotate(24 100 70)">
    <path d="M70 96 q-26 4 -24 24 q2 18 24 18 q10 0 16 -6 q14 8 26 -2 q14 -12 4 -30 q-8 -14 -26 -12 q-8 -2 -20 8z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <circle cx="88" cy="112" r="13" fill={INK} />
    <rect x="104" y="30" width="13" height="72" rx="5" fill="#8A5A33" stroke={INK} strokeWidth="2.5" transform="rotate(18 110 66)" />
    <rect x="122" y="14" width="17" height="24" rx="5" fill={b} stroke={INK} strokeWidth="2.5" transform="rotate(18 130 26)" />
    <path d="M84 104 L128 30 M94 110 L136 36" stroke="#FFFFFF" strokeWidth="2" opacity="0.8" /></g>),
});

Object.assign(GLYPHS, {
  onion: (a: string, b: string) => (<g>
    <path d="M100 30 q6 -14 18 -18 M100 30 q-4 -14 -14 -20" fill="none" stroke="#00A676" strokeWidth="6" strokeLinecap="round" />
    <path d="M100 34 q34 22 30 54 q-4 34 -30 34 q-26 0 -30 -34 q-4 -32 30 -54z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M86 52 q-12 30 2 58 M114 52 q12 30 -2 58 M100 44 v68" fill="none" stroke={b} strokeWidth="4" strokeLinecap="round" opacity="0.75" /></g>),
  drop: (a: string, _b: string) => (<g>
    <path d="M100 22 q34 44 34 70 a34 34 0 1 1 -68 0 q0 -26 34 -70z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M84 88 q-6 14 4 24" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" /></g>),
});

Object.assign(GLYPHS, {
  traffic: (_a: string, _b: string) => (<g>
    <rect x="78" y="14" width="44" height="96" rx="14" fill={INK} />
    <circle cx="100" cy="36" r="13" fill="#FF5A4E" stroke="#FFFFFF" strokeWidth="3" />
    <circle cx="100" cy="64" r="13" fill="#FFB000" opacity="0.45" />
    <circle cx="100" cy="92" r="13" fill="#00A676" opacity="0.45" />
    <rect x="94" y="110" width="12" height="24" fill={INK} />
    <path d="M62 134 h76" stroke={INK} strokeWidth="6" strokeLinecap="round" /></g>),
});

Object.assign(GLYPHS, {
  hair: (a: string, b: string) => (<g>
    <circle cx="100" cy="74" r="34" fill="#F2C29B" />
    <path d="M62 78 q-6 -52 38 -52 q44 0 38 52 q-2 26 -12 40 q4 -34 -6 -48 q-20 -14 -40 0 q-10 14 -6 48 q-10 -14 -12 -40z" fill={a} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    <circle cx="88" cy="78" r="4" fill={INK} /><circle cx="112" cy="78" r="4" fill={INK} />
    <path d="M90 94 q10 8 20 0" fill="none" stroke={INK} strokeWidth="3.5" strokeLinecap="round" />
    <circle cx="140" cy="40" r="9" fill={b} stroke={INK} strokeWidth="2.5" /></g>),
});

Object.assign(GLYPHS, {
  broom: (a: string, b: string) => (<g transform="rotate(18 100 70)">
    <rect x="94" y="10" width="11" height="74" rx="5" fill="#8A5A33" stroke={INK} strokeWidth="2.5" />
    <path d="M78 84 h44 l10 44 q-32 10 -64 0z" fill={a} stroke={INK} strokeWidth="3" strokeLinejoin="round" />
    <path d="M86 92 l-4 32 M100 92 v34 M114 92 l4 32" stroke={b} strokeWidth="4" strokeLinecap="round" />
    <rect x="76" y="80" width="48" height="12" rx="5" fill={b} stroke={INK} strokeWidth="2.5" /></g>),
});

Object.assign(GLYPHS, {
  wifi: (a: string, b: string) => (<g fill="none" strokeLinecap="round">
    <path d="M40 62 q60 -48 120 0" stroke={a} strokeWidth="11" />
    <path d="M58 84 q42 -34 84 0" stroke={b} strokeWidth="11" />
    <path d="M76 104 q24 -20 48 0" stroke={a} strokeWidth="11" />
    <circle cx="100" cy="122" r="9" fill={INK} stroke="none" /></g>),
});

/* Unit 0 — Bienvenue */
registerArt({
  "écouter": "headphones", "répéter": "repeat+speech", "lire": "book+eye", "écrire": "pen+notebook",
  "regarder": "eye", "comprendre": "lightbulb+check", "la phrase": "speech", "le mot": "speech+star",
  "la question": "question", "la réponse": "check+speech", "lentement": "clock+arrowDown",
  "encore une fois": "repeat+plus", "c'est": "pin+check", "il y a": "pin+plus",
  "le / la / les": "tag+book", "un / une / des": "tag+plus", "ici": "pin", "là": "pin+arrowR",
  "quoi": "question+speech", "beaucoup de": "plus+star", "nouveau / nouvelle": "star+gift",
  "le jour": "sun", "aujourd'hui": "calendar+sun", "demain": "calendar+arrowR",
  "le crayon": "pencil", "la gomme": "eraser", "le sac": "bag", "la table": "table",
  "la chaise": "chair", "la porte": "door", "la fenêtre": "window", "l'ordinateur": "computer",
  "je ne comprends pas": "faceThink+question", "répétez, s'il vous plaît": "repeat+mic",
  "comment dit-on… ?": "speech+question", "plus lentement": "clock+minus",
  "c'est correct ?": "check+question", "à demain": "calendar+moon",
});

/* Unit 1 — Rencontres */
registerArt({
  "bonjour": "sun+speech", "bonsoir": "sunset+speech", "salut": "hand+speech",
  "au revoir": "hand+arrowR", "merci": "heart+hand", "s'il vous plaît": "speech+heart",
  "madame": "woman", "monsieur": "man", "le matin": "sunrise", "le soir": "sunset",
  "la journée": "sun+clock", "la nuit": "moon+star", "à demain": "calendar+sunrise",
  "ça va ?": "faceHappy+question", "s'appeler": "speech+tag", "le nom": "tag",
  "enchanté(e)": "faceHappy+heart", "bienvenue": "door+heart", "le cours": "school+book",
  "l'étudiant": "student", "l'étudiante": "student+flower", "nouveau / nouvelle": "star+gift",
  "timide": "faceThink+heart", "gentil / gentille": "heart+faceHappy",
  "premier / première": "trophy", "tout le monde": "family", "le pays": "globe+flag",
  "la ville": "building", "iranien / iranienne": "globe+heart",
  "français / française": "globe+star", "sénégalais / sénégalaise": "globe+sun",
  "habiter": "house+pin", "venir de": "arrowR+globe", "le médecin": "doctor",
  "l'architecte": "building+ruler", "le musicien / la musicienne": "musician",
  "le travail": "briefcase", "adorer": "heart+star", "mais": "arrowL+arrowR",
  "faire": "hand+check", "l'âge": "birthday", "ans": "calendar+birthday",
  "quel / quelle": "question+magnifier", "le numéro": "digits+phone",
  "le téléphone": "phone", "l'adresse": "pin+envelope", "échanger": "repeat+arrowR",
  "avec plaisir": "faceHappy+check", "noter": "notebook+check",
  "envoyer": "envelope+arrowR", "le message": "speech+phone", "ce soir": "moon+clock",
  "d'accord": "check+hand", "vingt / trente / quarante": "digits",
  "bonne nuit": "moon+bed", "à bientôt": "clock+hand", "de rien": "hand+heart",
  "pardon": "faceSad+hand", "excusez-moi": "hand+question",
  "l'ami / l'amie": "friends", "le voisin / la voisine": "house+friends",
  "content / contente": "faceHappy", "la langue": "speech+globe",
  "l'étudiant / l'étudiante": "couple+book", "le boulanger / la boulangère": "baker",
  "le vendeur / la vendeuse": "seller", "l'ingénieur": "engineer",
  "le journaliste": "journalist", "l'acteur / l'actrice": "actor",
  "le numéro de téléphone": "phone+speech", "l'adresse e-mail": "envelope+computer",
  "arobase / point": "envelope+pin",
  "je": "girl+speech", "tu": "boy+speech", "il / elle": "couple+speech",
  "nous": "friends+speech", "vous": "family+hand", "ils / elles": "family+speech",
  "être": "check+star", "prêt / prête": "flag+check",
  "masculin / féminin": "boy+girl", "la nationalité": "globe+tag",
  "la profession": "briefcase+tag", "avoir": "hand+heart", "la question": "question",
});

/* Unit 2 — Près de moi */
registerArt({
  "la famille": "family", "le père": "man+heart", "la mère": "woman+heart",
  "le frère": "boy+heart", "la sœur": "girl+heart", "les parents": "couple+heart",
  "le fils unique": "boy+star", "le cousin / la cousine": "boy+girl",
  "la photo": "photo", "jeune": "faceHappy+sun", "génial / géniale": "star+faceHappy",
  "rencontrer": "friends+hand", "aimer": "heart", "détester": "faceAngry+heart",
  "préférer": "heart+check", "jouer": "ball+faceHappy", "chanter": "mic",
  "danser": "dance", "courir": "run", "le loisir": "ball+music",
  "le quartier": "street+house", "le marché": "market", "la place": "pin+tree",
  "la boulangerie": "bread+shop", "le parc": "park", "l'école": "school",
  "calme": "faceHappy+moon", "tranquille": "tree+sun", "beau / belle": "flower+star",
  "grand / grande": "arrowUp+building", "petit / petite": "house+arrowDown",
  "à côté de": "house+pin", "sortir": "door+arrowR", "le week-end": "calendar+sun",
  "le concert": "mic+music", "bonne idée": "lightbulb+star",
  "je ne peux pas": "xmark+hand", "toujours": "repeat+clock",
  "souvent": "clock+plus", "parfois": "clock+question", "jamais": "xmark+clock",
  "dormir": "bed+moon", "alors": "arrowR+lightbulb",
  "le fils": "boy", "la fille": "girl", "le grand-père": "grandpa",
  "la grand-mère": "grandma", "le mari": "man+star", "la femme": "woman+flower",
  "le bébé": "baby", "la musique": "music", "le cinéma": "cinema",
  "le sport": "ball+trophy", "la lecture": "book+heart", "le vélo": "bike",
  "la natation": "swim", "le football": "ball", "la guitare": "guitar",
  "le voyage": "plane+suitcase", "la cuisine": "soup+spoon",
  "le jardin": "tree+flower", "le jeu": "target+ball", "la rue": "street",
  "la pharmacie": "pharmacy", "le café": "cafe", "la librairie": "book+shop",
  "la poste": "envelope+building", "la banque": "bank", "le magasin": "shop",
  "ensemble": "friends+heart", "chez moi": "house+heart", "libre": "sun+arrowUp",
});

/* Unit 3 — À table */
registerArt({
  "la tomate": "tomato", "la pomme": "apple", "le fromage": "cheese",
  "le lait": "milk", "la salade": "salad", "le pain": "bread", "le poisson": "fish",
  "acheter": "basket+money", "frais / fraîche": "salad+star", "un kilo de": "scale",
  "c'est tout": "check+basket", "le thé": "tea", "le croissant": "croissant",
  "le sucre": "cup+plus", "l'addition": "ticket+money", "je voudrais": "hand+heart",
  "vouloir": "heart+arrowR", "pouvoir": "hand+star", "bien sûr": "check+star",
  "chaud / chaude": "cup+sun", "un peu de": "spoon+arrowDown",
  "désirer": "speech+star", "le restaurant": "restaurant", "le menu": "notebook+fork",
  "l'entrée": "salad+arrowR", "le plat du jour": "plate+sun",
  "le dessert": "cake+icecream", "le poulet": "chicken", "le riz": "rice",
  "les légumes": "carrot+tomato", "la glace": "icecream",
  "conseiller": "speech+lightbulb", "délicieux / délicieuse": "faceLove+plate",
  "pour moi": "hand+pin", "le prix": "tag+money", "combien ?": "question+money",
  "coûter": "money+tag", "cher / chère": "money+arrowUp",
  "bon marché": "tag+arrowDown", "le supermarché": "market+building",
  "la caisse": "card+money", "un paquet de": "gift+tag", "il faut": "target+check",
  "mille": "digits+star", "la liste de courses": "notebook+basket",
  "la banane": "banana", "l'orange": "orangeFruit", "le citron": "lemon",
  "la carotte": "carrot", "la pomme de terre": "potato", "l'oignon": "onion",
  "la viande": "meat", "l'œuf": "egg", "le jus d'orange": "juice+orangeFruit",
  "l'eau": "drop", "le pain au chocolat": "croissant+chocolate",
  "le sandwich": "sandwich", "le plat": "plate", "la soupe": "soup",
  "les pâtes": "pasta", "le gâteau": "cake", "le serveur / la serveuse": "seller+plate",
  "un litre de": "bottle+scale", "une bouteille de": "bottle",
  "une tranche de": "bread+knife", "un morceau de": "cheese+knife",
  "l'euro": "money", "la monnaie": "coins",
});

/* Unit 4 — En ville */
registerArt({
  "où": "question+pin", "aller": "foot+arrowR", "la gare": "station",
  "près de": "magnifier+pin", "loin de": "globe+pin", "en face de": "house+arrowL",
  "d'abord": "digits+arrowR", "puis": "arrowR+clock", "le passant": "man+street",
  "bonne journée": "sun+faceHappy", "tout droit": "arrowUp", "à gauche": "arrowL",
  "à droite": "arrowR", "tourner": "arrowR+repeat", "traverser": "street+foot",
  "continuer": "arrowR+plus", "le pont": "bridge", "le coin": "street+pin",
  "jusqu'à": "arrowR+target", "ensuite": "clock+arrowR", "à pied": "foot",
  "facile": "check+faceHappy", "le train": "train", "le bus": "bus",
  "le métro": "metro", "la voiture": "car", "le billet": "ticket",
  "la voie": "station+digits", "partir": "arrowR+train", "arriver": "house+check",
  "rapide": "run+arrowR", "l'horaire": "clock+calendar",
  "bon voyage": "suitcase+heart", "le rendez-vous": "calendar+friends",
  "se retrouver": "friends+pin", "devant": "arrowUp+house",
  "chez": "friends+house", "tôt": "sunrise+clock", "tard": "clock+moon",
  "confirmer": "check+calendar", "annuler": "xmark+calendar",
  "en retard": "clock+faceSad", "promis": "heart+check",
  "à quelle heure ?": "question+clock", "un peu": "drop+arrowDown",
  "l'avenue": "street+tree", "la rivière": "river", "le musée": "museum",
  "l'hôpital": "hospital", "l'hôtel": "hotel", "le centre-ville": "building+pin",
  "le carrefour": "pin+street", "le feu rouge": "traffic", "le taxi": "car+tag",
  "la station": "metro+pin", "l'arrêt de bus": "bus+pin",
  "derrière": "arrowDown+house", "entre": "arrowL+pin", "au coin de": "pin+building",
  "se perdre": "map+question", "retrouver": "magnifier+friends",
  "à l'heure": "clock+check", "attendre": "clock+faceThink", "le plan": "map",
  "le chemin": "street+arrowR", "perdu / perdue": "faceSad+map",
});

/* Unit 5 — Au magasin */
registerArt({
  "la robe": "dress", "le pantalon": "pants", "la chemise": "shirt",
  "le pull": "shirt+flower", "les chaussures": "shoes", "l'écharpe": "scarf",
  "le manteau": "coat", "porter": "woman+dress", "magnifique": "star+heart",
  "élégant / élégante": "dress+star", "confortable": "sofa+faceHappy",
  "préféré / préférée": "heart+trophy", "souriant / souriante": "faceHappy+flower",
  "les cheveux": "hair", "long / longue": "arrowUp+hair",
  "court / courte": "arrowDown+hair", "les yeux": "eye+star",
  "les lunettes": "glasses", "drôle": "faceHappy+star", "blond / blonde": "hair+sun",
  "brun / brune": "hair+moon", "chercher": "magnifier", "la taille": "ruler+shirt",
  "essayer": "dress+mirror", "la cabine d'essayage": "door+mirror",
  "trop": "arrowUp+plus", "en laine": "scarf+heart", "en coton": "flower+shirt",
  "en cuir": "shoes+star", "parfait / parfaite": "check+trophy",
  "prendre": "hand+bag", "aider": "hand+friends", "si possible": "question+check",
  "les soldes": "percent+tag", "plus… que": "arrowUp+scale",
  "moins… que": "arrowDown+scale", "aussi… que": "equal+scale",
  "la veste": "coat+shirt", "une bonne affaire": "bag+check",
  "seulement": "target+pin", "la réduction": "percent+arrowDown",
  "comparer": "scale+magnifier", "meilleur / meilleure": "trophy+star",
  "payer": "money+card", "le tee-shirt": "shirt+sun", "la jupe": "skirt",
  "le chapeau": "hat", "le sac": "bag", "vieux / vieille": "grandpa+clock",
  "trop grand": "shirt+arrowUp", "trop petit": "shirt+arrowDown",
  "la carte bancaire": "card", "en espèces": "coins+hand",
  "le ticket de caisse": "ticket+check", "en soie": "dress+flower",
  "clair / claire": "sun+drop", "foncé / foncée": "moon+drop",
  "à rayures": "repeat+shirt", "à fleurs": "flower+dress", "uni / unie": "shirt+check",
  "vieux / vieille (vêtement)": "coat+clock",
});

/* Unit 6 — Ma journée */
registerArt({
  "l'heure": "clock", "commencer": "arrowR+sunrise", "finir": "check+flag",
  "midi": "sun+clock", "minuit": "moon+clock", "l'emploi du temps": "calendar+clock",
  "les vacances": "beach", "l'hiver": "snow", "le printemps": "flower+sun",
  "l'été": "sun+beach", "l'automne": "tree+wind", "maintenant": "clock+pin",
  "se lever": "bed+sunrise", "se laver": "shower", "s'habiller": "shirt+woman",
  "se coucher": "bed+star", "se reposer": "sofa+moon",
  "le petit déjeuner": "croissant+coffee", "rentrer": "house+arrowL",
  "le visage": "head", "vite": "run+clock", "après": "arrowR+calendar",
  "la routine": "repeat+calendar", "faire du sport": "ball+run",
  "faire de la natation": "swim+ball", "faire du vélo": "bikeRide",
  "faire la cuisine": "cook", "faire les courses": "basket+shop",
  "prendre un café": "coffee+hand", "prendre le bus": "bus+ticket",
  "prendre des cours": "book+school", "deux fois par semaine": "calendar+repeat",
  "tous les matins": "sunrise+repeat", "pratiquer": "target+repeat",
  "prendre le temps": "clock+heart", "demain": "sunrise+calendar",
  "le week-end prochain": "calendar+arrowR", "visiter": "museum+eye",
  "le pique-nique": "basket+tree", "préparer": "plate+clock",
  "apporter": "bag+arrowR", "il fait beau": "sun+flower", "il pleut": "rain",
  "il fait froid": "snow+faceSad", "il fait chaud": "sun+drop",
  "le projet": "target+notebook", "si": "question+arrowR",
  "l'après-midi": "sun+arrowDown", "aujourd'hui": "calendar+pin",
  "hier": "calendar+arrowL", "la semaine": "calendar+digits",
  "le mois": "calendar+moon", "prendre le petit déjeuner": "croissant+sun",
  "aller au travail": "briefcase+arrowR", "dîner": "plate+moon",
  "se promener": "park+foot", "travailler": "worker", "étudier": "student+book",
  "prendre une douche": "shower+drop", "jouer au football": "ball+foot",
  "jouer de la guitare": "guitar+music", "regarder un film": "cinema+eye",
  "écouter de la musique": "headphones+music", "lire un livre": "book+glasses",
  "demain matin": "sunrise+arrowR", "il neige": "snow+cloud", "le soleil": "sun",
  "le nuage": "cloud", "le vent": "wind", "la saison": "seasons",
});

/* Unit 7 — Chez moi */
registerArt({
  "l'appartement": "building+house", "le salon": "sofa+tv", "la chambre": "bed+lamp",
  "la salle de bains": "shower+mirror", "le canapé": "sofa", "le lit": "bed",
  "lumineux / lumineuse": "sun+window", "sur": "table+arrowUp",
  "sous": "table+arrowDown", "le logement": "house+key", "le studio": "bed+sofa",
  "le loyer": "money+house", "les charges": "money+plus",
  "le mètre carré": "ruler+house", "meublé / meublée": "sofa+bed",
  "l'étage": "building+arrowUp", "l'ascenseur": "door+arrowUp",
  "le propriétaire": "man+key", "par mois": "calendar+money",
  "équipé / équipée": "fridge+check", "signer": "pen+ticket",
  "la colocation": "couple+house", "faire le ménage": "broom",
  "faire la vaisselle": "plate+drop", "ranger": "chair+check",
  "nettoyer": "drop+star", "propre": "shirt+star", "sale": "shirt+xmark",
  "devoir": "target+clock", "ne…plus": "xmark+plus", "ne…jamais": "xmark+repeat",
  "trop de monde": "family+plus", "entrer": "arrowR+door",
  "s'asseoir": "chair+woman", "servir": "plate+hand", "le balcon": "building+plant",
  "la plante": "plant", "le dîner": "plate+moon", "prêt / prête": "star+check",
  "avoir faim": "faceSad+plate", "à table !": "table+plate", "inviter": "invitation",
  "les toilettes": "door+drop", "le bureau": "desk", "le couloir": "stairs+door",
  "l'escalier": "stairs", "le garage": "car+house", "la table": "table",
  "la chaise": "chair", "l'armoire": "door+shirt", "la lampe": "lamp",
  "la télévision": "tv", "le réfrigérateur": "fridge",
  "la machine à laver": "shirt+drop", "le tapis": "sofa+flower",
  "les rideaux": "window+flower", "l'étagère": "book+table", "la maison": "house",
  "l'annonce": "tag+speech", "la clé": "key", "ouvrir": "door+check",
  "fermer": "door+xmark", "allumer": "lamp+sun", "éteindre": "lamp+moon",
  "bruyant / bruyante": "mic+xmark",
});

/* Unit 8 — En forme */
registerArt({
  "la tête": "head+hair", "le dos": "arrowDown+man", "la jambe": "pants+foot",
  "le pied": "foot+shoes", "le bras": "hand+arrowUp", "la main": "hand",
  "le ventre": "plate+shirt", "la gorge": "head+drop", "la dent": "tooth",
  "avoir mal à": "faceSick+pin", "fatigué / fatiguée": "faceTired",
  "aïe !": "faceSurprise+xmark", "être malade": "faceSick", "la fièvre": "thermometer",
  "tousser": "faceSick+speech", "le rhume": "faceSick+drop", "le médicament": "pill",
  "depuis": "clock+arrowL", "trois fois par jour": "digits+sun",
  "l'ordonnance": "notebook+pill", "guérir": "pill+heart",
  "régulièrement": "repeat+check", "jouer au tennis": "ball+sun",
  "faire du yoga": "yoga", "en forme": "run+heart", "beaucoup de": "plus+star",
  "peu de": "arrowDown+drop", "faire attention": "eye+check",
  "avoir raison": "check+speech", "se sentir": "heart+faceHappy",
  "ça va mieux": "faceHappy+arrowUp", "moins fatigué": "faceTired+arrowDown",
  "encore": "repeat", "plus de": "plus+xmark", "courage !": "trophy+heart",
  "en pleine forme": "run+star", "un vrai ami": "friends+star",
  "rendre visite": "door+friends", "triste": "faceSad",
  "stressé / stressée": "faceThink+xmark", "l'œil / les yeux": "eye",
  "l'oreille": "ear", "le cœur": "heart+plus",
  "prendre rendez-vous": "calendar+phone", "nager": "swim",
  "faire de la danse": "dance+music", "la piscine": "swim+sun",
  "le stade": "ball+building", "gagner": "trophy", "perdre": "faceSad+trophy",
  "l'équipe": "family+ball", "heureux / heureuse": "faceLove",
  "énervé / énervée": "faceAngry", "avoir peur": "faceSurprise+moon",
  "avoir soif": "drop+faceSad", "avoir chaud": "sun+faceSad",
  "avoir froid": "faceSad+snow",
});

/* Unit 9 — En voyage */
registerArt({
  "partir en voyage": "suitcase+plane", "réserver": "ticket+calendar",
  "l'avion": "plane", "en Italie": "plane+globe", "au Canada": "globe+tree",
  "aux États-Unis": "star+globe", "cet été": "sun+calendar",
  "la réservation": "calendar+ticket", "au nom de": "tag+ticket",
  "du… au…": "digits+calendar", "la vue": "window+mountain",
  "compris / comprise": "check+ticket", "gratuit / gratuite": "gift+check",
  "le séjour": "hotel+moon", "la réception": "desk+key",
  "le réceptionniste": "seller+key", "quel temps fait-il ?": "question+cloud",
  "le degré": "thermometer+digits", "doux / douce": "drop+flower",
  "les gants": "hand+scarf", "les bottes": "shoes+snow",
  "raconter": "speech+book", "enfin": "flag+check",
  "prendre des photos": "photo+hand", "pendant": "clock+repeat",
  "la semaine dernière": "arrowL+calendar", "inoubliable": "star+photo",
  "la valise": "suitcase", "le passeport": "book+globe",
  "l'aéroport": "plane+building", "le wifi": "wifi", "complet / complète": "hotel+xmark",
  "la facture": "money+ticket", "la pluie": "rain+drop",
  "la carte postale": "envelope+photo", "le souvenir": "gift+photo",
});

/* Unit 10 — Au travail */
registerArt({
  "travailler comme": "worker+tag", "le collègue": "friends+briefcase",
  "l'université": "school+diploma", "le diplôme": "diploma",
  "occupé / occupée": "clock+briefcase", "l'entreprise": "building+briefcase",
  "le salaire": "money+briefcase", "la réunion": "friends+desk",
  "l'expérience": "worker+star", "savoir": "lightbulb+book",
  "la compétence": "target+star", "utiliser": "hand+computer",
  "dessiner": "pencil+flower", "le CV": "notebook+tag",
  "l'entretien": "friends+speech", "réussir": "trophy+check",
  "sérieux / sérieuse": "faceThink+glasses", "créatif / créative": "star+lightbulb",
  "Madame, Monsieur,": "envelope+woman", "je vous écris": "pen+envelope",
  "le poste": "briefcase+pin", "parce que": "speech+arrowL",
  "merci d'avance": "heart+arrowR", "cordialement": "envelope+heart",
  "se présenter": "woman+speech", "formel / formelle": "shirt+envelope",
  "l'épreuve": "notebook+clock", "parler": "speech", "le point": "star+digits",
  "le formulaire": "notebook+pen", "s'entraîner": "target+book",
  "au moins": "arrowUp+check", "le patron / la patronne": "man+briefcase",
  "l'ordinateur": "computer", "apprendre": "book+lightbulb",
  "enseigner": "teacher+book", "l'examen": "notebook+question",
  "le devoir": "clock+notebook", "le niveau": "arrowUp+digits",
  "parler couramment": "speech+repeat", "organiser": "calendar+target",
});
