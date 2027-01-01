import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api } from "./api";
import { WordArt } from "./word-art";
/* Pre-generated dialogue MP3s (binary). A text-only snapshot of this repo
   cannot carry them; they must be committed with a binary-capable push.
   If a file fails to load at runtime, playback falls back to browser TTS. */
import audio01L1Teacher from "./assets/audio/0-1-line1-teacher.mp3";
import audio01L2Teacher from "./assets/audio/0-1-line2-teacher.mp3";
import audio01L3Sara from "./assets/audio/0-1-line3-sara.mp3";
import audio01L3Lina from "./assets/audio/0-1-line3-lina.mp3";
import audio01L3Nima from "./assets/audio/0-1-line3-nima.mp3";
import audio01L3Hugo from "./assets/audio/0-1-line3-hugo.mp3";
import audio01L4Teacher from "./assets/audio/0-1-line4-teacher.mp3";
import audio01L5Sara from "./assets/audio/0-1-line5-sara.mp3";
import audio01L5Lina from "./assets/audio/0-1-line5-lina.mp3";
import audio01L5Hugo from "./assets/audio/0-1-line5-hugo.mp3";
import audio01L5Nima from "./assets/audio/0-1-line5-nima.mp3";
import audio01L6Teacher from "./assets/audio/0-1-line6-teacher.mp3";
import audio01L7Sara from "./assets/audio/0-1-line7-sara.mp3";
import audio01L7Lina from "./assets/audio/0-1-line7-lina.mp3";
import audio01L7Nima from "./assets/audio/0-1-line7-nima.mp3";
import audio01L7Hugo from "./assets/audio/0-1-line7-hugo.mp3";
import audio01L8Teacher from "./assets/audio/0-1-line8-teacher.mp3";
import {
  UNITS, UNIT1,
  type Lesson, type Vocab, type Exercise, type Media, type FrFa, type Unit, type UnitContent,
} from "./data";
import { UNIT0, UNIT2, UNIT3 } from "./units-a";
import { UNIT4, UNIT5, UNIT6 } from "./units-b";
import { UNIT7, UNIT8 } from "./units-c";
import { UNIT9, UNIT10 } from "./units-d";
import {
  TERRITORIES, LESSON_MAP_POINT, IRREGULAR, PRONOUNS, SPELLING_CHANGES,
  findMapPoint, regularForms, upgradedPoints,
  type GExercise, type SegRole, type Segment, type VerbForm, type UpgradedGrammar,
} from "./grammar-data";

/* ---------------- course registry ---------------- */

const COURSE: UnitContent[] = [UNIT0, UNIT1, UNIT2, UNIT3, UNIT4, UNIT5, UNIT6, UNIT7, UNIT8, UNIT9, UNIT10];
const ALL_LESSONS: { content: UnitContent; unit: Unit; lesson: Lesson }[] = COURSE.flatMap((content) => {
  const unit = UNITS.find((u) => u.n === content.n) ?? UNITS[0]!;
  return content.lessons.map((lesson) => ({ content, unit, lesson }));
});
const TOTAL_DECK_WORDS = COURSE.reduce((sum, c) => sum + c.deck.length, 0);

/* ---------------- learner state ---------------- */

type Learner = {
  done: string[];
  strength: Record<string, number>;
  projet: Record<string, boolean>;
  unitBilan: Record<string, number>;
  character?: string;
};
const EMPTY: Learner = { done: [], strength: {}, projet: {}, unitBilan: {} };


/* traveller identity + mood, shared so exercise feedback can move the character */
type CharId = "sara" | "lina" | "nima" | "hugo";
type Mood = "hello" | "thinking" | "happy" | "oops";
const MoodCtx = createContext<{ character: CharId; report: (m: Mood) => void } | null>(null);

/* ---------------- audio (Web Speech, fr-FR) ---------------- */

function frVoice(): SpeechSynthesisVoice | undefined {
  return window.speechSynthesis.getVoices().find((v) => v.lang.toLowerCase().startsWith("fr"));
}
function speak(text: string, slow = false, onend?: () => void) {
  if (!("speechSynthesis" in window)) { onend?.(); return; }
  window.speechSynthesis.cancel();
  const u = new SpeechSynthesisUtterance(text);
  u.lang = "fr-FR";
  u.rate = slow ? 0.55 : 0.92;
  const voice = frVoice();
  if (voice) u.voice = voice;
  if (onend) { u.onend = onend; u.onerror = onend; }
  window.speechSynthesis.speak(u);
}
function speakSeq(lines: string[], slow: boolean, onLine: (i: number) => void, onDone: () => void) {
  if (!("speechSynthesis" in window)) { onDone(); return; }
  window.speechSynthesis.cancel();
  let i = 0;
  const next = () => {
    if (i >= lines.length) { onDone(); return; }
    onLine(i);
    const u = new SpeechSynthesisUtterance(lines[i] ?? "");
    u.lang = "fr-FR";
    u.rate = slow ? 0.55 : 0.92;
    const voice = frVoice();
    if (voice) u.voice = voice;
    u.onend = () => { i += 1; next(); };
    u.onerror = () => { i += 1; next(); };
    window.speechSynthesis.speak(u);
  };
  next();
}
let currentAudio: HTMLAudioElement | null = null;
function stopSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
  if (currentAudio) { currentAudio.pause(); currentAudio = null; }
}
/* Lesson 0.1 dialogue sample: pre-generated neural MP3s, one fixed voice per
   character (Sara/Lina/Nima/Hugo + Mme Leroy). Browser TTS is only a fallback. */
/* Traveller lines (3, 5, 7) always play in the SELECTED traveller's fixed
   voice; Mme Leroy lines keep her voice. */
const AUDIO_01_TRAVELLER: Record<number, Record<CharId, string>> = {
  2: { sara: audio01L3Sara, lina: audio01L3Lina, nima: audio01L3Nima, hugo: audio01L3Hugo },
  4: { sara: audio01L5Sara, lina: audio01L5Lina, nima: audio01L5Nima, hugo: audio01L5Hugo },
  6: { sara: audio01L7Sara, lina: audio01L7Lina, nima: audio01L7Nima, hugo: audio01L7Hugo },
};
function dialogueAudio01(lineIndex: number, character: CharId): string | undefined {
  switch (lineIndex) {
    case 0: return audio01L1Teacher;
    case 1: return audio01L2Teacher;
    case 3: return audio01L4Teacher;
    case 5: return audio01L6Teacher;
    case 7: return audio01L8Teacher;
    default: return AUDIO_01_TRAVELLER[lineIndex]?.[character];
  }
}
function playMp3(src: string, slow: boolean, onDone: (() => void) | undefined, onFail: () => void) {
  stopSpeech();
  const audio = new Audio(src);
  currentAudio = audio;
  audio.playbackRate = slow ? 0.75 : 1;
  audio.onended = () => { if (currentAudio === audio) currentAudio = null; onDone?.(); };
  audio.onerror = () => { if (currentAudio === audio) currentAudio = null; onFail(); };
  audio.play().catch(() => { if (currentAudio === audio) currentAudio = null; onFail(); });
}

/* ---------------- icons (original pictograms) ---------------- */

const PATHS: Record<string, string> = {
  volume: "M11 5 6 9H3v6h3l5 4z M15.5 8.5a5 5 0 0 1 0 7 M18.5 5.5a9 9 0 0 1 0 13",
  play: "M7 4.5v15l13-7.5z",
  stop: "M6 6h12v12H6z",
  check: "M4 12.5 9.5 18 20 6.5",
  x: "M6 6l12 12M18 6L6 18",
  back: "M15 6l-6 6 6 6",
  next: "M15 6l-6 6 6 6",
  moon: "M20 13.5A8.5 8.5 0 1 1 10.5 4a7 7 0 0 0 9.5 9.5z",
  sun: "M12 17a5 5 0 1 0 0-10 5 5 0 0 0 0 10z M12 2v2 M12 20v2 M2 12h2 M20 12h2 M4.5 4.5l1.5 1.5 M18 18l1.5 1.5 M19.5 4.5 18 6 M6 18l-1.5 1.5",
  sunrise: "M6 18a6 6 0 0 1 12 0 M12 6V3 M4.9 8.9 3 7 M19.1 8.9 21 7 M3 21h18 M3 18h2 M19 18h2",
  sunset: "M6 18a6 6 0 0 1 12 0 M12 3v3 M4.9 7 3 8.9 M19.1 7 21 8.9 M3 21h18 M3 18h2 M19 18h2",
  day: "M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z M12 3v2 M12 19v2 M3 12h2 M19 12h2 M5.6 5.6l1.4 1.4 M17 17l1.4 1.4 M18.4 5.6 17 7 M7 17l-1.4 1.4",
  night: "M19 14.5A8 8 0 1 1 9.5 5a6.5 6.5 0 0 0 9.5 9.5z M18 4l.6 1.6L20 6l-1.4.5L18 8l-.6-1.5L16 6l1.4-.4z",
  hand: "M8 21v-8.5M8 12.5V6a1.5 1.5 0 0 1 3 0v5M11 11V4.5a1.5 1.5 0 0 1 3 0V11M14 11V5.5a1.5 1.5 0 0 1 3 0V13M17 12l2.2-2.6a1.6 1.6 0 0 1 2.4 2L18 16c-.8 3-2.6 5-6 5-3.6 0-5.5-1.8-6.6-5L4 12.6c-.4-1.2 1.2-2.2 2.2-1.3L8 13",
  wave: "M3 17c3-2 6-2 9 0s6 2 9 0 M3 21c3-2 6-2 9 0s6 2 9 0 M12 3v6 M8.5 6 12 9.5 15.5 6",
  heart: "M12 20.5S4 15.5 4 9.8A4.6 4.6 0 0 1 12 6a4.6 4.6 0 0 1 8 3.8c0 5.7-8 10.7-8 10.7z",
  please: "M7 11.5V7a5 5 0 0 1 10 0v4.5 M5 21v-6a2 2 0 0 1 4 0 M15 15a2 2 0 0 1 4 0v6 M5 21h14",
  woman: "M12 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M8 21l1.2-6h5.6L16 21 M9.2 15 6.5 12 M14.8 15l2.7-3",
  man: "M12 10a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M7 21v-5a5 5 0 0 1 10 0v5 M9.5 21v-4 M14.5 21v-4",
  calendar: "M5 5h14a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V6a1 1 0 0 1 1-1z M4 10h16 M8 3v4 M16 3v4",
  smile: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8.5 10h.01 M15.5 10h.01 M8 14.5c1 1.6 2.4 2.4 4 2.4s3-.8 4-2.4",
  shy: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M8.5 10.5h.01 M15.5 10.5h.01 M9.5 16c.8-.7 4.2-.7 5 0 M5.5 13.5h3 M15.5 13.5h3",
  tag: "M3.5 12.5 12 4h8.5v8.5L12 21z M16.5 8h.01",
  card: "M3 6h18v12H3z M3 10h18 M7 15h4",
  door: "M6 21V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v17 M3 21h18 M14.5 12h.01",
  book: "M5 4a1 1 0 0 1 1-1h13v16H6a1 1 0 0 0-1 1z M5 19a1 1 0 0 1 1-1h13",
  student: "M2.5 9.5 12 5l9.5 4.5L12 14z M6.5 11.5V16c0 1.7 2.5 3 5.5 3s5.5-1.3 5.5-3v-4.5 M21.5 9.5V15",
  teacher: "M3 4h18v11H3z M12 15v3 M8 21l4-3 4 3 M8 11l2.5-3 2 2L16 6.5",
  spark: "M12 3l1.8 5.2L19 10l-5.2 1.8L12 17l-1.8-5.2L5 10l5.2-1.8z M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z",
  flag: "M5 21V4 M5 4h12l-2.5 4L17 12H5",
  people: "M9 11a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M3 20c.6-3.2 3-5 6-5s5.4 1.8 6 5 M16 4.6a3.5 3.5 0 0 1 0 6.3 M18.5 15.4c1.5.8 2.4 2.3 2.7 4.6",
  globe: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M3 12h18 M12 3c2.5 2.6 3.8 5.7 3.8 9S14.5 18.4 12 21c-2.5-2.6-3.8-5.7-3.8-9S9.5 5.6 12 3z",
  city: "M4 21V8h7v13 M11 21V4h9v17 M3 21h18 M7 12h.01 M7 16h.01 M15 8h.01 M15 12h.01 M15 16h.01",
  house: "M4 11 12 4l8 7 M6 9.5V20h12V9.5 M10 20v-5h4v5",
  pin: "M12 21s-6.5-5.4-6.5-10.5a6.5 6.5 0 0 1 13 0C18.5 15.6 12 21 12 21z M12 13a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z",
  doctor: "M12 4v16 M4 12h16 M5 5a9.5 9.5 0 1 0 14 0",
  building: "M5 21V5a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v16 M15 10h4v11 M3 21h18 M8.5 8h.01 M11.5 8h.01 M8.5 12h.01 M11.5 12h.01 M8.5 16h.01 M11.5 16h.01",
  music: "M9 18V6l10-2v11 M9 18a3 3 0 1 1-6 0 3 3 0 0 1 6 0z M19 15a3 3 0 1 1-6 0 3 3 0 0 1 6 0z",
  briefcase: "M3 8h18v11H3z M9 8V6a3 3 0 0 1 6 0v2 M3 13h18",
  swap: "M7 4 3.5 7.5 7 11 M3.5 7.5H17 M17 13l3.5 3.5L17 20 M20.5 16.5H7",
  tools: "M14.5 6.5a4 4 0 0 1 5.2-3.8l-2.9 2.9 1 2.4 2.4 1 2.9-2.9a4 4 0 0 1-5.3 3.4L8 19.4a2.1 2.1 0 0 1-3-3z",
  cake: "M4 21h16 M5 21v-6h14v6 M5 15c2 1.6 4-1.6 7 0s5-1.6 7 0 M12 11V8 M12 5.5h.01 M8 11V9 M16 11V9",
  question: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M9.5 9.2A2.6 2.6 0 1 1 12 12v1.5 M12 17h.01",
  hash: "M9 3 7 21 M17 3l-2 18 M4 8.5h17 M3 15.5h17",
  phone: "M7 3h4l1.5 5L10 10a13 13 0 0 0 4 4l2-2.5 5 1.5v4a2 2 0 0 1-2.2 2A17.5 17.5 0 0 1 5 5.2 2 2 0 0 1 7 3z",
  mail: "M3 6h18v12H3z M3.5 7 12 13l8.5-6",
  pen: "M4 20l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L8 19z M14.5 6.5l3 3",
  send: "M21 3 10.5 13.5 M21 3l-6.8 18-3.7-7.5L3 9.8z",
  chat: "M4 5h16v11H9l-5 4z M8 9.5h8 M8 12.5h5",
  numbers: "M6 20V9l-2.5 2 M12 20v-8 M10 12h4 M17.5 20a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  bread: "M4 10a5 4.5 0 0 1 3-4.2A6 5 0 0 1 12 4a6 5 0 0 1 5 1.8A5 4.5 0 0 1 20 10c0 2-1 3-2 3.6V19H6v-5.4C5 13 4 12 4 10z M9 9l1.5 2 M13.5 9l1.5 2",
  shop: "M4 10v10h16V10 M3.5 6.5 5 3h14l1.5 3.5a3.2 3.2 0 0 1-6.4 0 3.2 3.2 0 0 1-6.4 0 3.2 3.2 0 0 1-4.2-.5z M9.5 20v-5h5v5",
  star: "M12 3.5l2.6 5.3 5.9.9-4.3 4.1 1 5.8-5.2-2.7-5.2 2.7 1-5.8L3.5 9.7l5.9-.9z",
  film: "M4 4h16v16H4z M4 9h16 M4 15h16 M9 4v16 M15 4v16",
  mic: "M12 3a3 3 0 0 1 3 3v5a3 3 0 0 1-6 0V6a3 3 0 0 1 3-3z M5 11a7 7 0 0 0 14 0 M12 18v3",
  cards: "M7 4h11v15H7z M4 7v13h11",
  pinIcon: "M9 4h6l-1 6 3.5 3.5H6.5L10 10z M12 13.5V21",
  notebook: "M7 3h12a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H7z M7 3v18 M4 7h3 M4 12h3 M4 17h3 M11 8h5 M11 12h5",
  pencil: "M5 19l1-4L16.5 4.5a2.1 2.1 0 0 1 3 3L9 18z M14.5 6.5l3 3 M4 21h16",
  eraser: "M5 15.5 14.5 6a2 2 0 0 1 2.8 0l1.7 1.7a2 2 0 0 1 0 2.8L12 18H7z M7 18l-2.5 2.5A1.4 1.4 0 0 0 5.5 21H20",
  bag: "M6 8h12l1 13H5z M9 8V6a3 3 0 0 1 6 0v2",
  table: "M3 8h18 M5 8v12 M19 8v12 M5 13h14",
  chair: "M7 3v9h10 M7 12v9 M17 12v9 M7 16h10",
  board: "M3 4h18v11H3z M12 15v3 M8 21l4-3 4 3 M7 8h6 M7 11h9",
  window: "M5 3h14v18H5z M12 3v18 M5 12h14",
  computer: "M4 5h16v11H4z M9 20h6 M12 16v4",
  palette: "M12 21a9 9 0 1 1 9-9c0 2-1.6 3-3.5 3H15a2.5 2.5 0 0 0-2 4c.4.7-.2 2-1 2z M7.5 10h.01 M11 7h.01 M15.5 8.5h.01",
  flower: "M12 12a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5z M12 12a2.5 2.5 0 1 0 5 0 2.5 2.5 0 0 0-5 0z M12 12a2.5 2.5 0 1 0 0 5 2.5 2.5 0 0 0 0-5z M12 12a2.5 2.5 0 1 0-5 0 2.5 2.5 0 0 0 5 0z M12 17v4",
  cloud: "M7 18h10a4.5 4.5 0 0 0 .8-8.9A6 6 0 0 0 6.2 10 4 4 0 0 0 7 18z",
  snow: "M12 3v18 M5 7l14 10 M19 7L5 17 M12 3l-2 2.5M12 3l2 2.5M12 21l-2-2.5M12 21l2-2.5",
  letter: "M4 6h16v12H4z M4 7l8 6 8-6 M9 3.5 12 6l3-2.5",
  school: "M3 21V10l9-6 9 6v11 M3 21h18 M10 21v-6h4v6 M12 4V2.5h4",
  ear: "M7 10a5 5 0 0 1 10 0c0 3-2 4-3.5 5.5S12 18 12 19a2.5 2.5 0 0 1-5 0 M10.5 10a2 2 0 0 1 4 .5c0 1.6-1.5 2-2.5 3",
  eye: "M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z",
  family: "M8.5 10.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M16.5 10.5a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M12.5 14.5a2.2 2.2 0 1 0 0-4.4 2.2 2.2 0 0 0 0 4.4z M3.5 20c.5-2.8 2.5-4.4 5-4.4 1 0 1.9.3 2.6.8 M20.5 20c-.5-2.8-2.5-4.4-5-4.4-1 0-1.9.3-2.6.8 M9.5 20c.3-1.7 1.5-2.7 3-2.7s2.7 1 3 2.7",
  baby: "M12 21a7.5 7.5 0 1 0 0-15 7.5 7.5 0 0 0 0 15z M12 6c0-1.8 1.8-2.5 3-1.5 M9.5 12h.01 M14.5 12h.01 M9.5 15.5c.8.8 4.2.8 5 0",
  ball: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 8l3.5 2.5-1.3 4h-4.4l-1.3-4z M12 3v5 M20.5 9.5 15.5 10.5 M18 18.5l-3.8-4 M6 18.5l3.8-4 M3.5 9.5l5 1",
  swim: "M2 18c2.5-1.8 5-1.8 7.5 0s5 1.8 7.5 0 3.8-1.4 5-.6 M2 21.5c2.5-1.8 5-1.8 7.5 0s5 1.8 7.5 0 3.8-1.4 5-.6 M15 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M4 15l4.5-4L13 9l3.5 3",
  guitar: "M9.5 14.5a4.5 4.5 0 1 0 5 5.6c2.8-.5 4-2.6 3.4-5l4.6-4.6a2.3 2.3 0 0 0-3.2-3.2l-4.6 4.6c-2.4-.6-4.5.6-5.2 2.6z M10 17h.01",
  plane: "M3 12 21 4l-5.5 17-3.5-7z M12 14 21 4",
  fork: "M7 3v7 M4.5 3v4a2.5 2.5 0 0 0 5 0V3 M7 10v11 M17 3c-1.8 1.5-2.5 4-2.5 6.5 0 2 1 3 2.5 3V21 M17 3v9.5",
  market: "M4 10v10h16V10 M3.5 6.5 5 3h14l1.5 3.5a3.2 3.2 0 0 1-6.4 0 3.2 3.2 0 0 1-6.4 0 3.2 3.2 0 0 1-4.2-.5z M9 20v-4h6v4 M7 13.5h.01 M12 13.5h.01 M17 13.5h.01",
  pill: "M10.5 3.5a5 5 0 0 1 7 7l-7 7a5 5 0 0 1-7-7z M7 7l7 7",
  coffee: "M5 9h11v6a5 5 0 0 1-5 5h-1a5 5 0 0 1-5-5z M16 10.5h2a2.8 2.8 0 0 1 0 5.6h-2 M8 3.5c0 1.2-1 1.6-1 2.8 M12 3.5c0 1.2-1 1.6-1 2.8",
  camera: "M4 8h3l2-3h6l2 3h3v11H4z M12 16.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z",
  run: "M14 4.5a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z M6 20l3-4-1.5-3.5L11 9l3 2 3.5.5 M11 9l-3.5 1.5L5 9 M10.5 12.5 13 16l-1 4.5",
  apple: "M12 8c-1-2.5.5-5 3.5-5.5.3 2.8-1.2 5-3.5 5.5z M12 8c1.5-1.2 5.5-1 6.5 2.2 1 3.4-2.6 9.3-4.8 9.3-1 0-1.4-.5-2.2-.5s-1.2.5-2.2.5C7.1 19.5 3.5 13.6 4.5 10.2 5.5 7 10.5 6.8 12 8z",
  banana: "M5 4c.5 8 5.5 13.5 14 14.5C14.5 21 6 18.5 3.8 9.5 3.3 7 4 5 5 4z M5 4l1.5-1.5",
  carrot: "M14 10c2.8 2.8 1 7.5-3.5 11.5C9.8 18 8 12.8 10.5 10.2 11.6 9 13 8.8 14 10z M12 9.5C11 6.5 12 4 14.5 2.5 M12.5 9C14 6.5 16.5 5.5 19 6 M11.5 10C9.5 8 7 7.5 5 8.5",
  egg: "M12 3c3.5 0 6.5 6.2 6.5 11a6.5 6.5 0 0 1-13 0C5.5 9.2 8.5 3 12 3z M12 16.5a2.8 2.8 0 1 0 0-5.6 2.8 2.8 0 0 0 0 5.6z",
  fish: "M3 12c3-4.5 7-7 11-7 3.5 0 6 2 7 7-1 5-3.5 7-7 7-4 0-8-2.5-11-7z M17.5 10h.01 M8 8.5c1.5 2 1.5 5 0 7",
  milk: "M9 3h6v3l1.5 3v11a1 1 0 0 1-1 1h-7a1 1 0 0 1-1-1V9L9 6z M7.5 13h9",
  drop: "M12 3.5S6 10 6 14.5a6 6 0 0 0 12 0C18 10 12 3.5 12 3.5z M9.5 14.5a2.5 2.5 0 0 0 2.5 2.5",
  croissant: "M4 15c-1.5-4 1.5-8.5 6-9.5C9 8 9.5 10 11 11.5 9.5 13 7 15.5 4 15z M20 15c1.5-4-1.5-8.5-6-9.5 1 2.5.5 4.5-1 6 1.5 1.5 4 4 7 3.5z M10 5.5c1.3-.3 2.7-.3 4 0 M9 18.5c2 .8 4 .8 6 0",
  cheese: "M3 16 20 7.5V17a1 1 0 0 1-1 1H4a1 1 0 0 1-1-1z M8 14.5h.01 M13 13a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z M16.5 15.5h.01",
  euro: "M18.5 6.5A7.5 7.5 0 1 0 18.5 17.5 M4 10h8 M4 14h8",
  money: "M3 7h18v10H3z M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M6 10h.01 M18 14h.01",
  bridge: "M3 18h18 M5 18V9 M19 18V9 M5 9c4.5-3.5 9.5-3.5 14 0 M9 18v-5.5 M15 18v-5.5 M3 21h18",
  train: "M6 4h12a1 1 0 0 1 1 1v9a4 4 0 0 1-4 4H9a4 4 0 0 1-4-4V5a1 1 0 0 1 1-1z M5 11h14 M9 15h.01 M15 15h.01 M8 18l-2.5 3.5 M16 18l2.5 3.5",
  bus: "M5 4h14a1 1 0 0 1 1 1v12H4V5a1 1 0 0 1 1-1z M4 11h16 M7.5 20a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z M16.5 20a1.8 1.8 0 1 0 0-3.6 1.8 1.8 0 0 0 0 3.6z M8 14h.01 M16 14h.01",
  car: "M5 16l1.5-6A2 2 0 0 1 8.4 8.5h7.2a2 2 0 0 1 1.9 1.5L19 16 M4 16h16v4h-2.5 M4 20h2.5 M7.5 17.5h.01 M16.5 17.5h.01 M9 20h6",
  bike: "M6 17.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M18 17.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M6 14 9.5 7H14 M9.5 7 12 14h6 M14 7l4 7 M13 5h2.5",
  compass: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M15.5 8.5 13.5 13.5 8.5 15.5 10.5 10.5z M12 12h.01",
  map: "M9 4 3.5 6v14L9 18l6 2 5.5-2V4L15 6z M9 4v14 M15 6v14",
  dress: "M9 3.5c0 1.7 1.3 3 3 3s3-1.3 3-3 M9.5 4 7 10l-2.5 10h15L17 10 14.5 4 M7 10h10",
  shoe: "M3 17V8.5c3 0 4.5 1 6 2.5l3 2.5c2.5 1.2 5.5 1.6 9 1.8V17z M3 20.5h18",
  hat: "M4 17.5h16 M7 17.5c0-5 2-8.5 5-8.5s5 3.5 5 8.5 M7 14.5h10",
  glasses: "M3 10h18 M5.5 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M18.5 17a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7z M9 12.5c1-1 5-1 6 0",
  beach: "M12 3a9 9 0 0 1 9 9H3a9 9 0 0 1 9-9z M12 12v6.5a2 2 0 0 0 4 0 M3 21c3-1.8 6-1.8 9 0s6 1.8 9 0",
  bed: "M3 18V7 M3 13h18v5 M3 16h18 M6.5 13v-1.8A1.7 1.7 0 0 1 8.2 9.5h3.6a1.7 1.7 0 0 1 1.7 1.7V13",
  sofa: "M6 11V8a3 3 0 0 1 3-3h6a3 3 0 0 1 3 3v3 M4 13.5A2.5 2.5 0 0 1 9 12v3h6v-3a2.5 2.5 0 0 1 5 1.5V18H4z M6 18v2 M18 18v2",
  wind: "M3 8h9.5a2.5 2.5 0 1 0-2.4-3.2 M2.5 12.5H17a2.5 2.5 0 1 1-2.4 3.2 M3 17h6",
  rain: "M7 15h10a4.5 4.5 0 0 0 .8-8.9A6 6 0 0 0 6.2 7 4 4 0 0 0 7 15z M8 18l-1 3 M12.5 18l-1 3 M17 18l-1 3",
  bath: "M4 12h16v2a5 5 0 0 1-5 5H9a5 5 0 0 1-5-5z M6 12V6a2 2 0 0 1 4 0 M7 19l-1 2 M17 19l1 2",
  stairs: "M3 20h5v-4h5v-4h5V8h3 M3 20v-3 M21 8V5",
  lamp: "M9 3h6l2.5 7h-11z M12 10v8 M8.5 21h7 M12 18v3",
  tv: "M4 6h16v11H4z M9 21h6 M12 17v4",
  fridge: "M7 3h10v18H7z M7 10h10 M10 6.5v1.5 M10 13v2.5",
  key: "M14.5 10.5a4.5 4.5 0 1 1-6.3 5.2L3 21v-4h4v-4h4.2A4.5 4.5 0 0 1 14.5 10.5z M16.5 7.5h.01",
  shirt: "M8.5 4 3.5 8l2.5 3L8 9.5V20h8V9.5l2 1.5 2.5-3-5-4a3.5 3.5 0 0 1-7 0z",
  thermometer: "M10 4a2 2 0 0 1 4 0v9.3a4.5 4.5 0 1 1-4 0z M12 9v7 M12 19.5h.01",
  ruler: "M3 17 17 3l4 4L7 21z M8 16l1.8 1.8 M11.5 12.5l1.8 1.8 M15 9l1.8 1.8",
  ticket: "M4 8a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v2.5a2.5 2.5 0 0 0 0 5V18a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2v-2.5a2.5 2.5 0 0 0 0-5z M13.5 6v2 M13.5 11v2 M13.5 16v2",
  tooth: "M7.5 4C5 4 3.5 6 3.8 8.8c.3 2.7 1.7 4.2 2.2 6.7.4 2 .8 4.5 2 4.5 1.5 0 1.2-4.5 4-4.5s2.5 4.5 4 4.5c1.2 0 1.6-2.5 2-4.5.5-2.5 1.9-4 2.2-6.7C20.5 6 19 4 16.5 4c-1.8 0-2.7.8-4.5.8S9.3 4 7.5 4z",
  tree: "M12 3 7 10h3l-4 6h5v5h2v-5h5l-4-6h3z",
  wifi: "M3 10a13 13 0 0 1 18 0 M6 13.5a8.5 8.5 0 0 1 12 0 M9 17a4.5 4.5 0 0 1 6 0 M12 20h.01",
  yoga: "M12 6.5a2 2 0 1 0 0-4 2 2 0 0 0 0 4z M12 9v4 M5 11l7 2 7-2 M7 20l5-7 5 7 M4.5 20.5h15",
  game: "M7 8h10a5 5 0 0 1 5 5c0 2.4-1.8 4-3.8 4-1.4 0-2.3-.7-3.2-1.8H9c-.9 1.1-1.8 1.8-3.2 1.8C3.8 17 2 15.4 2 13a5 5 0 0 1 5-5z M8 11v4 M6 13h4 M16 11.5h.01 M18.5 14h.01",
  clock: "M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z M12 7v5l3.5 2",
  menu: "M4 7h16 M4 12h16 M4 17h16",
  restart: "M4.5 9a8 8 0 1 1-.6 5 M4 4v5h5",
  exit: "M14 4h5a1 1 0 0 1 1 1v14a1 1 0 0 1-1 1h-5 M10 8l-4 4 4 4 M6 12h11",
};

function Icon({ name, size = 20, strokeWidth = 1.9 }: { name: string; size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d={PATHS[name] ?? PATHS.star} />
    </svg>
  );
}


function GenderMark({ a }: { a?: "le" | "la" | "l'" }) {
  if (!a) return null;
  if (a === "le") return (
    <span className="inline-flex items-center gap-1" aria-label="le, masculin" title="le — masculin" data-fa="مذکر">
      <span className="inline-block h-3 w-3 rounded-[2px]" style={{ background: "var(--gender-le)" }} aria-hidden="true" />
      <span className="font-fr text-sm font-semibold" style={{ color: "var(--gender-le)" }}>le</span>
    </span>
  );
  if (a === "la") return (
    <span className="inline-flex items-center gap-1" aria-label="la, féminin" title="la — féminin" data-fa="مؤنث">
      <span className="inline-block h-3 w-3 rounded-full" style={{ background: "var(--gender-la)" }} aria-hidden="true" />
      <span className="font-fr text-sm font-semibold" style={{ color: "var(--gender-la)" }}>la</span>
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1" aria-label="l', avant une voyelle" title="l' — avant une voyelle" data-fa="قبل از حرف صدادار">
      <span className="inline-block h-3 w-3 rotate-45" style={{ background: "var(--gender-l)" }} aria-hidden="true" />
      <span className="font-fr text-sm font-semibold" style={{ color: "var(--gender-l)" }}>l'</span>
    </span>
  );
}

/* ---------------- hold-to-translate ----------------
   French is the only visible language. Persian appears only while the
   learner holds (press ~350ms, hover on desktop, or focus + hold Enter /
   Space). Holding a button shows its Persian and must NOT trigger it: the
   click after a hold is suppressed; a normal tap/click still works.
   Elements carry their Persian in data-fa; common UI labels fall back to
   the dictionary below. */

const UI_FA: Record<string, string> = {
  "Continuer": "ادامه بده",
  "Retour": "برگشت",
  "Vérifier": "بررسی کن",
  "Recommencer": "از اول",
  "Écouter le dialogue": "گفت‌وگو را گوش کن",
  "Arrêter": "توقف",
  "Tout montrer": "همه را نشان بده",
  "Lent": "آهسته",
  "Normal": "سرعت عادی",
  "Je sais": "بلدم",
  "Pas encore": "هنوز نه",
  "Encore un tour": "یک دور دیگر",
  "Carte de grammaire": "نقشهٔ گرامر",
  "Mode nuit": "حالت شب",
  "Changer de voyageur": "تغییر مسافر",
  "Retour au voyage": "برگشت به مسیر سفر",
  "Menu": "منو",
  "Fermer le menu": "بستن منو",
  "On": "روشن",
  "Off": "خاموش",
  "S'entraîner plus": "تمرین بیشتر",
  "Voix lente": "صدای آهسته",
  "Recommencer la leçon": "شروع دوبارهٔ درس",
  "Cette leçon sur la carte": "جای این درس روی نقشهٔ گرامر",
  "Voir sur la carte": "روی نقشه ببین",
  "La bonne réponse": "پاسخ درست",
  "Je l'ai dit": "گفتم",
  "Écoute et choisis": "گوش کن و انتخاب کن",
  "Répète à voix haute": "با صدای بلند تکرار کن",
  "Voir le texte": "دیدن متن",
  "Cacher le texte": "پنهان‌کردن متن",
  "Voir le modèle": "دیدن پاسخ نمونه",
  "Cacher le modèle": "پنهان‌کردن نمونه",
  "Écris d'abord, puis regarde le modèle": "اول خودت بنویس، بعد نمونه را ببین",
  "Ouvrir la source": "بازکردن در منبع رسمی",
  "Les cartes": "فلش‌کارت‌ها",
  "Pratiquer les cartes": "تمرین فلش‌کارت",
  "Je l'ai fait": "انجامش دادم",
  "Projet fait": "پروژه انجام شده است",
  "Enregistrer le résultat": "ثبت نتیجه",
  "Leçon terminée": "درس تمام شده است",
  "J'ai fini la leçon": "درس را تمام کردم",
  "Tamponner la carte postale": "مهر کارت‌پستال را بزن",
  "Réponds d'abord aux trois questions": "اول به هر سه سؤال جواب بده",
  "Exercice suivant": "تمرین بعدی",
  "Retour à la leçon": "برگشت به درس",
  "Prendre la carte postale": "گرفتن کارت‌پستال",
  "Fin du voyage A1 — retour au chemin": "پایان سفر A1 — برگشت به مسیر",
  "Choisis": "انتخاب کن",
  "Associe": "جفت کن",
  "Complète": "کامل کن",
  "Remets en ordre": "مرتب کن",
  "Transforme": "تبدیل کن",
  "Écoute et écris": "گوش کن و بنویس",
  "À toi d'écrire": "نوبت توست بنویسی",
  "Touche la lettre muette": "حرف ساکت را بزن",
  "Bravo !": "آفرین!",
  "Bravo, c'est correct !": "آفرین، درست است!",
  "Pas encore.": "هنوز نه.",
  "Presque ! Vérifie l'accent.": "نزدیک شدی! نشانهٔ روی حرف را چک کن.",
  "Appuie longtemps pour voir le persan.": "برای دیدن معنی فارسی، نگه دار.",
  "Le voyage": "مسیر سفر",
  "Tous les groupes": "همهٔ گروه‌ها",
  "Tous les mots": "همهٔ واژه‌ها",
  "Déjà su": "قبلاً بلد بودی",
};

function holdFaFor(el: Element | null): { fa: string; anchor: Element } | null {
  if (!el) return null;
  const tagged = el.closest("[data-fa]");
  if (tagged) return { fa: tagged.getAttribute("data-fa") ?? "", anchor: tagged };
  const interactive = el.closest("button, a, summary, [role='button'], h1, h2, h3, h4");
  if (!interactive) return null;
  const label = (interactive.getAttribute("aria-label") ?? "").trim();
  if (label && UI_FA[label]) return { fa: UI_FA[label], anchor: interactive };
  const text = (interactive.textContent ?? "").replace(/\s+/g, " ").trim();
  if (UI_FA[text]) return { fa: UI_FA[text], anchor: interactive };
  for (const [fr, fa] of Object.entries(UI_FA)) {
    if (text.startsWith(fr)) return { fa, anchor: interactive };
  }
  if (interactive.matches("button, a, summary, [role='button']")) {
    return { fa: "برای دیدن معنی فارسی، نگه دار.", anchor: interactive };
  }
  return null;
}

function HoldLayer() {
  const [tip, setTip] = useState<{ fa: string; x: number; y: number } | null>(null);
  const timer = useRef<number | null>(null);
  const held = useRef(false);
  const pressTarget = useRef<Element | null>(null);
  const hoverTarget = useRef<Element | null>(null);
  const startXY = useRef<{ x: number; y: number } | null>(null);
  const keyHeld = useRef(false);

  useEffect(() => {
    const clearTimer = () => { if (timer.current) { window.clearTimeout(timer.current); timer.current = null; } };
    const show = (fa: string, anchor: Element) => {
      const r = anchor.getBoundingClientRect();
      setTip({
        fa,
        x: Math.min(Math.max(r.left + r.width / 2, 96), window.innerWidth - 96),
        y: Math.max(r.top - 10, 12),
      });
    };
    const hide = () => setTip(null);

    const onPointerDown = (e: PointerEvent) => {
      const found = holdFaFor(e.target as Element);
      if (!found || !found.fa) return;
      pressTarget.current = found.anchor;
      startXY.current = { x: e.clientX, y: e.clientY };
      held.current = false;
      clearTimer();
      timer.current = window.setTimeout(() => { held.current = true; show(found.fa, found.anchor); }, 350);
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!startXY.current) return;
      if (Math.abs(e.clientX - startXY.current.x) + Math.abs(e.clientY - startXY.current.y) > 14) {
        clearTimer(); hide(); startXY.current = null;
      }
    };
    const onPointerUp = () => {
      clearTimer(); hide(); startXY.current = null;
      if (held.current) window.setTimeout(() => { held.current = false; }, 450);
    };
    const onClick = (e: MouseEvent) => {
      if (held.current) {
        e.preventDefault(); e.stopPropagation(); e.stopImmediatePropagation();
        held.current = false; hide();
      }
    };
    const onContextMenu = (e: Event) => {
      if (holdFaFor(e.target as Element)) e.preventDefault();
    };
    const onMouseOver = (e: MouseEvent) => {
      if (!window.matchMedia?.("(hover: hover) and (pointer: fine)").matches) return;
      if (e.buttons !== 0) return;
      const found = holdFaFor(e.target as Element);
      if (!found || found.anchor === hoverTarget.current) return;
      hoverTarget.current = found.anchor;
      clearTimer();
      timer.current = window.setTimeout(() => { if (!held.current) show(found.fa, found.anchor); }, 550);
    };
    const onMouseOut = (e: MouseEvent) => {
      if (hoverTarget.current && !hoverTarget.current.contains(e.relatedTarget as Node)) {
        hoverTarget.current = null; clearTimer(); if (!held.current) hide();
      }
    };
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key !== "Enter" && e.key !== " ") return;
      const target = e.target as Element;
      if (target.closest("input, textarea, select")) return;
      const found = holdFaFor(target);
      if (!found) return;
      e.preventDefault();
      if (e.repeat || keyHeld.current) return;
      keyHeld.current = true;
      pressTarget.current = found.anchor;
      held.current = false;
      clearTimer();
      timer.current = window.setTimeout(() => { held.current = true; show(found.fa, found.anchor); }, 350);
    };
    const onKeyUp = (e: KeyboardEvent) => {
      if ((e.key !== "Enter" && e.key !== " ") || !keyHeld.current) return;
      e.preventDefault();
      keyHeld.current = false;
      clearTimer(); hide();
      if (held.current) { held.current = false; return; }
      const clickable = (e.target as Element).closest("button, a, summary, [role='button']") as HTMLElement | null;
      clickable?.click();
    };
    const onScroll = () => hide();

    document.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("pointermove", onPointerMove, true);
    document.addEventListener("pointerup", onPointerUp, true);
    document.addEventListener("pointercancel", onPointerUp, true);
    document.addEventListener("click", onClick, true);
    document.addEventListener("contextmenu", onContextMenu, true);
    document.addEventListener("mouseover", onMouseOver, true);
    document.addEventListener("mouseout", onMouseOut, true);
    document.addEventListener("keydown", onKeyDown, true);
    document.addEventListener("keyup", onKeyUp, true);
    window.addEventListener("scroll", onScroll, true);
    return () => {
      document.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("pointermove", onPointerMove, true);
      document.removeEventListener("pointerup", onPointerUp, true);
      document.removeEventListener("pointercancel", onPointerUp, true);
      document.removeEventListener("click", onClick, true);
      document.removeEventListener("contextmenu", onContextMenu, true);
      document.removeEventListener("mouseover", onMouseOver, true);
      document.removeEventListener("mouseout", onMouseOut, true);
      document.removeEventListener("keydown", onKeyDown, true);
      document.removeEventListener("keyup", onKeyUp, true);
      window.removeEventListener("scroll", onScroll, true);
      clearTimer();
    };
  }, []);

  if (!tip) return null;
  return (
    <span dir="rtl" role="tooltip" className="hold-tip hold-tip-fixed"
      style={{ left: tip.x, top: tip.y }}>
      {tip.fa}
    </span>
  );
}

/* French text with Persian on hold. */
function H({ fa, children, className = "", block = false }: {
  fa: string; children: ReactNode; className?: string; block?: boolean;
}) {
  return (
    <span data-fa={fa} tabIndex={0}
      className={`${block ? "block" : "inline-block"} ${className}`}>
      {children}
    </span>
  );
}

/* Wrapper giving a button/heading its own Persian on hold. */
function Fr({ fr, fa, className = "", block = false, tabbable = true }: {
  fr: string; fa: string; className?: string; block?: boolean; tabbable?: boolean;
}) {
  return (
    <span dir="ltr" data-fa={fa} tabIndex={tabbable ? 0 : undefined}
      aria-label={`${fr} — appuie longtemps pour le persan`}
      className={`holdable font-fr text-left ${block ? "block" : ""} ${className}`}>
      {fr}
    </span>
  );
}

function FrFaText({ t, className = "", block = false }: { t: FrFa; className?: string; block?: boolean }) {
  return <Fr fr={t.fr} fa={t.fa} className={className} block={block} />;
}

function AudioBtn({ text, slow = false, label, small = false, onPlay }: {
  text: string; slow?: boolean; label?: string; small?: boolean; onPlay?: (done: () => void) => void;
}) {
  return (
    <button type="button" data-fa={`پخش صدا: ${text}`}
      aria-label={label ?? `Écoute : ${text}`}
      onClick={(e) => { e.stopPropagation(); if (onPlay) onPlay(() => {}); else speak(text, slow); }}
      className={`grid shrink-0 place-items-center rounded-full text-white ${small ? "h-9 w-9" : "h-11 w-11"}`}
      style={{ background: slow ? "var(--dim)" : "var(--teal-bg)" }}>
      <Icon name="volume" size={small ? 17 : 20} />
    </button>
  );
}

/* Legacy feedback whose explanation exists only in Persian: short French
   verdict visible, the Persian explanation on hold. */
function WhyFeedback({ ok, whyFa, correctFr }: { ok: boolean; whyFa: string; correctFr?: string }) {
  const moodCtx = useContext(MoodCtx);
  useEffect(() => { moodCtx?.report(ok ? "happy" : "oops"); }, [moodCtx, ok]);
  return (
    <div role="status" className="mt-3 rounded-xl px-3 py-2"
      style={{ background: ok ? "var(--ok-bg)" : "var(--bad-bg)", color: ok ? "var(--ok-fg)" : "var(--bad-fg)" }}>
      <H fa={whyFa} block className="font-fr text-left text-[16px] font-bold">
        {ok ? "Bravo, c'est correct !" : correctFr ? `Pas encore. La bonne réponse : ${correctFr}` : "Pas encore. Regarde bien."}
      </H>
    </div>
  );
}

function Section({ id, kicker, title, fa, children, tint }: {
  id: string; kicker: string; title: string; fa: string; children: ReactNode; tint?: string;
}) {
  return (
    <section id={id} aria-label={title} data-fa={fa} className="scroll-mt-36 rounded-2xl border p-4 sm:p-6"
      style={{ borderColor: "var(--border)", background: tint ?? "var(--surface)", color: "var(--ink)" }}>
      <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: "var(--coral)" }}>{kicker}</p>
      <h3 dir="ltr" className="font-display mt-1 text-left text-2xl font-bold sm:text-3xl">{title}</h3>
      <div className="mt-4">{children}</div>
    </section>
  );
}

const SPEAKER_COLORS = ["#0F766E", "#E4572E", "#7A5EA8", "#2E6E9E"];
function speakerColor(name: string, names: string[]) {
  return SPEAKER_COLORS[Math.max(0, names.indexOf(name)) % SPEAKER_COLORS.length];
}

function DialogueBlock({ lesson }: { lesson: Lesson }) {
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
  const [current, setCurrent] = useState(-1);
  const names = useMemo(() => [...new Set(lesson.dialogue.map((l) => l.who))], [lesson]);
  useEffect(() => stopSpeech, []);

  const playAll = () => {
    if (playing) { stopSpeech(); setPlaying(false); setCurrent(-1); return; }
    setPlaying(true);
    speakSeq(lesson.dialogue.map((l) => l.fr), slow, setCurrent, () => { setPlaying(false); setCurrent(-1); });
  };

  return (
    <div>
      <FrFaText t={lesson.scene} block className="text-[17px] italic leading-relaxed" />
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={playAll} aria-label={playing ? "Arrêter" : "Écouter le dialogue"} data-fa={playing ? "توقف" : "پخش کل گفت‌وگو"}
          className="flex items-center gap-2 rounded-full px-5 py-2.5 font-extrabold text-white" style={{ background: "var(--coral-bg)" }}>
          <Icon name={playing ? "stop" : "play"} size={18} /> {playing ? "Arrêter" : "Écouter le dialogue"}
        </button>
        <button type="button" onClick={() => setSlow((s) => !s)} aria-pressed={slow} data-fa="صدای آهسته"
          className="rounded-full border-2 px-4 py-2 font-bold"
          style={{ borderColor: slow ? "var(--ok-border)" : "var(--border)", color: slow ? "var(--teal)" : "var(--dim)", background: "var(--surface)" }}>
          Lent : {slow ? "On" : "Off"}
        </button>
        <H fa="روی هر جمله نگه دار تا معنی فارسی‌اش بالای آن بیاید." className="text-sm font-bold">
          <span style={{ color: "var(--dim)" }}>Appuie longtemps pour voir le persan.</span>
        </H>
      </div>
      <ol className="mt-5 space-y-2.5" dir="ltr">
        {lesson.dialogue.map((line, i) => {
          const color = speakerColor(line.who, names);
          const mine = names.indexOf(line.who) % 2 === 1;
          return (
            <li key={i} className={`line-in flex items-start gap-2.5 ${mine ? "flex-row-reverse" : ""}`} style={{ animationDelay: `${i * 40}ms` }}>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full font-display text-base font-bold text-white"
                style={{ background: color }} aria-hidden="true">
                {line.who.replace("Mme ", "").charAt(0)}
              </span>
              <div className={`max-w-[86%] rounded-2xl px-4 py-3 ${current === i ? "speaking-now" : ""}`}
                style={{ background: "var(--bg)", border: "1px solid var(--border)", borderTopLeftRadius: mine ? 16 : 4, borderTopRightRadius: mine ? 4 : 16 }}>
                <p className="font-code text-[11px] font-bold uppercase tracking-widest" style={{ color }}>{line.who}</p>
                <div className="mt-0.5 flex items-start gap-2">
                  <Fr fr={line.fr} fa={line.fa} className="text-[19px] font-medium leading-snug" />
                  <AudioBtn text={line.fr} slow={slow} small label={`Écoute la phrase ${i + 1}`} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function VocabCard({ item, character = "sara", tall = false }: { item: Vocab; character?: CharId; tall?: boolean }) {
  const [flipped, setFlipped] = useState(false);
  return (
    <div className="flip-scene" style={{ height: tall ? 262 : 218 }} data-fa={item.fa}>
      <div className={`flip-inner h-full ${flipped ? "flipped" : ""}`}>
        <div role="button" tabIndex={0} aria-label={`${item.w} — touche pour retourner la carte`}
          onClick={() => setFlipped(true)}
          className="flip-face flex w-full cursor-pointer flex-col items-center rounded-[24px] border-[3px] bg-white p-3"
          style={{ borderColor: "var(--line)", color: "var(--ink)" }}>
          <span className="block h-[104px] w-full"><WordArt word={item.w} color={item.c} /></span>
          <p className="font-fr mt-2 text-center text-[19px] font-semibold leading-tight">
            <GenderMark a={item.a} /> {item.a ? item.w.replace(/^(le |la |l')/, "") : item.w}
          </p>
          <span className="mt-auto pb-1">
            <AudioBtn text={item.w.replace(" / ", ", ")} small label={`Écoute : ${item.w}`} />
          </span>
        </div>
        <div role="button" tabIndex={0} aria-label={`${item.w} — touche pour retourner la carte`}
          onClick={() => setFlipped(false)}
          className="flip-face flip-back flex w-full cursor-pointer flex-col items-center justify-center rounded-[24px] border-[3px] p-3 text-center"
          style={{ borderColor: "var(--sel-border)", background: "var(--sel-bg)", color: "var(--sel-fg)" }}>
          <p className="font-fr text-xl font-bold">
            <GenderMark a={item.a} /> {item.a ? item.w.replace(/^(le |la |l')/, "") : item.w}
          </p>
          <Fr fr={adaptName(item.ex, character)} fa={adaptName(item.exFa, character)} tabbable={false}
            className="mt-2 text-[16px] leading-snug" />
          <span className="mt-3">
            <AudioBtn text={adaptName(item.ex, character)} small label={`Écoute la phrase : ${item.w}`} />
          </span>
        </div>
      </div>
    </div>
  );
}

function VocabGrid({ vocab, character = "sara" }: { vocab: Vocab[]; character?: CharId }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" dir="ltr">
      {vocab.map((item) => (
        <li key={item.w}><VocabCard item={item} character={character} /></li>
      ))}
    </ul>
  );
}

/* flashcards with spaced review: weak words first, weak return in-session.
   Tap the card to flip it, tap again to flip it back. */
function Flashcards({ items, strength, onRate, title, titleFa, character = "sara" }: {
  items: { id: string; v: Vocab }[];
  strength: Record<string, number>;
  onRate: (id: string, known: boolean) => void;
  title: string;
  titleFa: string;
  bigArt?: boolean;
  character?: CharId;
}) {
  const [queue, setQueue] = useState<string[]>(() =>
    [...items].sort((x, y) => (strength[x.id] ?? 0) - (strength[y.id] ?? 0)).map((i) => i.id));
  const [flipped, setFlipped] = useState(false);
  const [doneCount, setDoneCount] = useState(0);
  const byId = useMemo(() => new Map(items.map((i) => [i.id, i.v])), [items]);
  const currentId = queue[0];
  const current = currentId ? byId.get(currentId) : undefined;
  const total = items.length;

  const rate = (known: boolean) => {
    if (!currentId) return;
    onRate(currentId, known);
    setFlipped(false);
    setQueue((q) => {
      const [, ...rest] = q;
      return known ? rest : [...rest, currentId];
    });
    if (known) setDoneCount((c) => c + 1);
  };
  const restart = () => {
    setQueue([...items].sort((x, y) => (strength[x.id] ?? 0) - (strength[y.id] ?? 0)).map((i) => i.id));
    setDoneCount(0);
    setFlipped(false);
  };

  if (!current) {
    return (
      <div className="rounded-2xl border-2 border-dashed p-6 text-center" style={{ borderColor: "var(--ok-border)", color: "var(--ink)" }} role="status">
        <p dir="ltr" className="font-display text-2xl font-bold">Bravo !</p>
        <H fa={`هر ${total} کارت این دور را بلد بودی. کلمه‌های ضعیف‌تر دفعهٔ بعد اول می‌آیند.`} block className="mt-1 font-bold">
          Tu sais les {total} cartes. Les mots difficiles reviennent d'abord la prochaine fois.
        </H>
        <button type="button" onClick={restart} data-fa="یک دور دیگر"
          className="mt-4 rounded-full px-5 py-2.5 font-extrabold text-white" style={{ background: "var(--teal-bg)" }}>
          Encore un tour
        </button>
      </div>
    );
  }
  const knownBefore = (strength[currentId ?? ""] ?? 0) > 0;
  return (
    <div style={{ color: "var(--ink)" }}>
      <div className="flex items-center justify-between gap-3">
        <H fa={titleFa} className="font-bold">{title}</H>
        <p className="font-code text-sm font-bold" style={{ color: "var(--dim)" }} dir="ltr">{doneCount} / {total}</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: "var(--line)" }} role="progressbar"
        aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={total} aria-label="Progression des cartes">
        <div className="h-full rounded-full transition-all" style={{ width: `${(doneCount / Math.max(1, total)) * 100}%`, background: "var(--teal-bg)" }} />
      </div>
      <div className="flip-scene mx-auto mt-4 max-w-md" style={{ height: 250 }} data-fa={current.fa}>
        <div className={`flip-inner h-full ${flipped ? "flipped" : ""}`}>
          <div role="button" tabIndex={0} aria-label={`${current.w} — touche pour retourner la carte`}
            onClick={() => setFlipped(true)}
            className="flip-face flex w-full cursor-pointer flex-col items-center justify-center gap-3 rounded-3xl border-2 p-5"
            style={{ borderColor: "var(--border)", background: "var(--bg)", color: "var(--ink)" }}>
            <span className="block h-[118px] w-full max-w-[240px]"><WordArt word={current.w} color={current.c} /></span>
            <span dir="ltr" className="font-fr text-center text-3xl font-semibold">
              <GenderMark a={current.a} /> {current.a ? current.w.replace(/^(le |la |l')/, "") : current.w}
            </span>
            {knownBefore && (
              <span data-fa="قبلاً بلد بودی" className="rounded-full px-3 py-0.5 text-xs font-bold"
                style={{ background: "var(--ok-bg)", color: "var(--ok-fg)" }}>Déjà su</span>
            )}
          </div>
          <div role="button" tabIndex={0} aria-label={`${current.w} — touche pour retourner la carte`}
            onClick={() => setFlipped(false)}
            className="flip-face flip-back flex w-full cursor-pointer flex-col items-center justify-center gap-2.5 rounded-3xl border-2 p-5 text-center"
            style={{ borderColor: "var(--ok-border)", background: "var(--ok-bg)", color: "var(--ok-fg)" }}>
            <p dir="ltr" className="font-fr text-3xl font-bold">
              <GenderMark a={current.a} /> {current.a ? current.w.replace(/^(le |la |l')/, "") : current.w}
            </p>
            <div dir="ltr" className="flex items-center gap-2">
              <Fr fr={adaptName(current.ex, character)} fa={adaptName(current.exFa, character)} tabbable={false} className="text-lg" />
              <AudioBtn text={adaptName(current.ex, character)} small label="Écoute la phrase" />
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-4 flex max-w-md items-center justify-center gap-3">
        <AudioBtn text={current.w.replace(" / ", ", ")} label={`Écoute : ${current.w}`} />
        {flipped && (
          <>
            <button type="button" onClick={() => rate(false)} data-fa="هنوز نه"
              className="flex items-center gap-1.5 rounded-full border-2 px-5 py-2.5 font-extrabold"
              style={{ borderColor: "var(--bad-border)", color: "var(--bad-fg)", background: "var(--bad-bg)" }}>
              <Icon name="x" size={17} /> Pas encore
            </button>
            <button type="button" onClick={() => rate(true)} data-fa="بلدم"
              className="flex items-center gap-1.5 rounded-full px-5 py-2.5 font-extrabold text-white" style={{ background: "var(--teal-bg)" }}>
              <Icon name="check" size={17} /> Je sais
            </button>
          </>
        )}
      </div>
    </div>
  );
}

/* ---------------- exercises ---------------- */

function ChoiceExercise({ q, options, answer, why, onAnswered }: { q: FrFa; options: string[]; answer: number; why: string; onAnswered?: () => void }) {
  const moodCtx = useContext(MoodCtx);
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <fieldset className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
      <legend className="sr-only">{q.fr}</legend>
      <FrFaText t={q} block className="text-[17px] font-medium" />
      <div className="mt-3 grid gap-2" dir="ltr">
        {options.map((opt, i) => {
          const state = picked === null ? "idle" : i === answer ? "right" : i === picked ? "wrong" : "idle";
          return (
            <button key={opt} type="button" aria-pressed={picked === i}
              onClick={() => { setPicked(i); moodCtx?.report(i === answer ? "happy" : "oops"); onAnswered?.(); }}
              className="font-fr rounded-xl border-2 px-4 py-2.5 text-left text-[17px] font-medium"
              style={{
                borderColor: state === "right" ? "var(--teal)" : state === "wrong" ? "var(--coral)" : "var(--border)",
                background: state === "right" ? "var(--ok-bg)" : state === "wrong" ? "var(--bad-bg)" : "var(--surface)",
                color: state === "right" ? "var(--ok-fg)" : state === "wrong" ? "var(--bad-fg)" : "var(--text)",
              }}>
              {opt}
              {state === "right" && <span className="float-right" style={{ color: "var(--teal)" }}><Icon name="check" size={19} /></span>}
              {state === "wrong" && <span className="float-right" style={{ color: "var(--coral)" }}><Icon name="x" size={19} /></span>}
            </button>
          );
        })}
      </div>
      {picked !== null && <WhyFeedback ok={picked === answer} whyFa={why} />}
    </fieldset>
  );
}

const norm = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’]/g, "'");

function FillExercise({ ex }: { ex: Extract<Exercise, { kind: "fill" }> }) {
  const moodCtx = useContext(MoodCtx);
  const [value, setValue] = useState("");
  const [state, setState] = useState<null | boolean>(null);
  const check = () => {
    const ok = ex.answer.some((a) => norm(a) === norm(value));
    setState(ok);
    moodCtx?.report(ok ? "happy" : "oops");
  };
  return (
    <div className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <div dir="ltr" className="font-fr mt-3 flex flex-wrap items-center gap-2 text-left text-[19px]">
        <span>{ex.before}</span>
        <input value={value} onChange={(e) => { setValue(e.target.value); setState(null); }}
          onKeyDown={(e) => { if (e.key === "Enter") check(); }}
          aria-label="Complète le mot" data-fa="جای خالی را پر کن" autoComplete="off" autoCapitalize="none"
          className="w-36 rounded-lg border-2 px-3 py-1.5 text-center font-semibold"
          style={{ borderColor: state === true ? "var(--teal)" : state === false ? "var(--coral)" : "var(--border)", background: "var(--surface)", color: "var(--text)" }} />
        <span>{ex.after}</span>
        <button type="button" onClick={check} data-fa="بررسی کن" className="rounded-full px-4 py-1.5 text-base font-extrabold text-white" style={{ background: "var(--teal-bg)" }}>
          Vérifier
        </button>
      </div>
      {state !== null && <WhyFeedback ok={state} whyFa={ex.why} correctFr={state ? undefined : `« ${ex.answer[0]} »`} />}
    </div>
  );
}

function BuildExercise({ ex }: { ex: Extract<Exercise, { kind: "build" }> }) {
  const moodCtx = useContext(MoodCtx);
  const shuffled = useMemo(() => [...ex.words].sort((a, b) => (a.length * 7 + a.charCodeAt(0)) - (b.length * 7 + b.charCodeAt(0))), [ex]);
  const [picked, setPicked] = useState<string[]>([]);
  const [state, setState] = useState<null | boolean>(null);
  const remaining = shuffled.filter((w, i) => shuffled.indexOf(w) === i ? picked.filter((p) => p === w).length < shuffled.filter((s) => s === w).length : true);
  const sentence = picked.length
    ? picked.join(" ").replace(/^./, (c) => c.toUpperCase()) + (ex.answer.endsWith("?") ? " ?" : ".")
    : "";
  const check = () => {
    const ok = norm(sentence) === norm(ex.answer);
    setState(ok);
    moodCtx?.report(ok ? "happy" : "oops");
  };
  const add = (w: string) => { setPicked((p) => [...p, w]); setState(null); };
  return (
    <div className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <H fa="بلوک‌های رنگی را بکش یا بزن تا جمله ساخته شود؛ برای برگرداندن یک بلوک رویش بزن." block className="mt-1 text-sm font-bold"><span style={{ color: "var(--dim)" }}>Touche les blocs pour faire la phrase. Touche un bloc pour le remettre.</span></H>
      <div dir="ltr" className="mt-3 flex min-h-[58px] flex-wrap items-center gap-2 rounded-xl border-2 border-dashed px-3 py-2"
        style={{ borderColor: "var(--border)" }} aria-label="Ta phrase"
        onDragOver={(e) => e.preventDefault()}
        onDrop={(e) => { e.preventDefault(); const w = e.dataTransfer.getData("text/plain"); if (w && remaining.includes(w)) add(w); }}>
        {picked.length === 0 && <span style={{ color: "var(--dim)" }}>…</span>}
        {picked.map((w, i) => {
          const st = BLOCK_STYLE(w);
          return (
            <button key={`${w}-${i}`} type="button" onClick={() => { setPicked((p) => p.filter((_, k) => k !== i)); setState(null); }}
              aria-label={`Remettre le mot ${w}`} data-fa={`برگرداندن کلمهٔ ${w}`}
              className="block-snap font-fr rounded-xl px-3.5 py-2 text-[18px] font-bold shadow-sm"
              style={{ background: st.bg, color: st.fg }}>
              {w}
            </button>
          );
        })}
      </div>
      {sentence && <p dir="ltr" className="font-fr mt-2 text-left text-[18px] font-medium" aria-live="polite">{sentence}</p>}
      <div dir="ltr" className="mt-3 flex flex-wrap gap-2">
        {remaining.map((w, i) => {
          const st = BLOCK_STYLE(w);
          return (
            <button key={`${w}-${i}`} type="button" draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", w)}
              onClick={() => add(w)}
              aria-label={`Ajouter le mot ${w}`} data-fa={`افزودن کلمهٔ ${w}`}
              className="font-fr cursor-grab rounded-xl border-[3px] px-3.5 py-2 text-[18px] font-bold active:cursor-grabbing"
              style={{ borderColor: st.fg, background: st.bg, color: st.fg }}>
              {w}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={check} disabled={picked.length !== ex.words.length} data-fa="بررسی کن"
          className="rounded-full px-4 py-1.5 font-extrabold text-white disabled:opacity-40" style={{ background: "var(--teal-bg)" }}>
          Vérifier
        </button>
        <button type="button" onClick={() => { setPicked([]); setState(null); }} data-fa="از اول"
          className="rounded-full border-2 px-4 py-1.5 font-bold" style={{ borderColor: "var(--border)", color: "var(--ink)", background: "var(--surface)" }}>
          Recommencer
        </button>
      </div>
      {state !== null && <WhyFeedback ok={state} whyFa={ex.why} correctFr={state ? undefined : ex.answer} />}
    </div>
  );
}

function ExerciseView({ ex }: { ex: Exercise }) {
  if (ex.kind === "choice") return <ChoiceExercise q={ex.q} options={ex.options} answer={ex.answer} why={ex.why} />;
  if (ex.kind === "fill") return <FillExercise ex={ex} />;
  return <BuildExercise ex={ex} />;
}

/* Grammar-example highlights. Marks are written in dictionary form, so when
   the mark does not appear verbatim — a sentence-initial capital ("Tu es"
   for mark "tu es") or a shorthand mark ("à / au", "ne…pas") — fall back to
   highlighting the real words in the sentence, keeping their own casing.
   Verbatim marks keep the original exact-split behaviour unchanged. */
function markedSegments(fr: string, mark: string): { text: string; marked: boolean }[] {
  if (!mark) return [{ text: fr, marked: false }];
  if (fr.includes(mark)) {
    const segments: { text: string; marked: boolean }[] = [];
    fr.split(mark).forEach((part, i) => {
      if (i > 0) segments.push({ text: mark, marked: true });
      if (part) segments.push({ text: part, marked: false });
    });
    return segments;
  }
  const targets = mark === "ne…pas"
    ? ["n'", "pas"]
    : mark.split(/\s*\/\s*|\s*…\s*/).filter(Boolean);
  const isLetter = (ch: string | undefined) => ch !== undefined && /\p{L}/u.test(ch);
  const lower = fr.toLowerCase();
  const ranges: [number, number][] = [];
  for (const target of targets) {
    const needle = target.toLowerCase();
    let from = 0;
    for (;;) {
      const i = lower.indexOf(needle, from);
      if (i === -1) break;
      const end = i + needle.length;
      // Word boundaries, so "tu" matches "Tu vas" but not inside "Salut".
      // An edge that is not a letter (the apostrophe in "n'") needs no boundary.
      const beforeOk = !isLetter(target[0]) || !isLetter(fr[i - 1]);
      const afterOk = !isLetter(target[target.length - 1]) || !isLetter(fr[end]);
      if (beforeOk && afterOk) ranges.push([i, end]);
      from = i + 1;
    }
  }
  if (ranges.length === 0) return [{ text: fr, marked: false }];
  ranges.sort((a, b) => a[0] - b[0]);
  const segments: { text: string; marked: boolean }[] = [];
  let pos = 0;
  for (const [start, end] of ranges) {
    if (start < pos) continue;
    if (start > pos) segments.push({ text: fr.slice(pos, start), marked: false });
    segments.push({ text: fr.slice(start, end), marked: true });
    pos = end;
  }
  if (pos < fr.length) segments.push({ text: fr.slice(pos), marked: false });
  return segments;
}

function MarkedText({ fr, mark }: { fr: string; mark: string }) {
  return (
    <>
      {markedSegments(fr, mark).map((seg, i) =>
        seg.marked ? (
          <mark key={i} className="rounded px-1 font-bold" style={{ background: "#FFD54D", color: "#17172B" }}>{seg.text}</mark>
        ) : (
          <span key={i}>{seg.text}</span>
        ),
      )}
    </>
  );
}

function GrammarBlock({ lesson }: { lesson: Lesson }) {
  const g = lesson.grammar;
  const [ruleOpen, setRuleOpen] = useState(false);
  return (
    <div className="space-y-5">
      <div>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>1 · Observe</p>
        <ul className="mt-2 space-y-2" dir="ltr">
          {g.examples.map((e) => (
            <li key={e.fr} className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: "var(--sand)" }}>
              <p className="font-fr flex-1 text-left text-[19px]">
                <MarkedText fr={e.fr} mark={e.mark} />
              </p>
              <AudioBtn text={e.fr} small label={`Écoute : ${e.fr}`} />
            </li>
          ))}
        </ul>
        <H fa="این جمله‌ها از خود گفت‌وگو آمده‌اند؛ بخش زرد را نگاه کن." block className="mt-2 text-sm font-bold"><span style={{ color: "var(--dim)" }}>Ces phrases viennent du dialogue. Regarde la partie jaune.</span></H>
      </div>

      <div>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>2 · Réfléchis</p>
        <div className="mt-2"><ChoiceExercise q={g.notice.q} options={g.notice.options} answer={g.notice.answer} why={g.notice.why} /></div>
      </div>

      <div>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>3 · La règle</p>
        {!ruleOpen ? (
          <button type="button" onClick={() => setRuleOpen(true)} aria-expanded={false}
            className="mt-2 w-full rounded-2xl border-2 border-dashed p-4 font-extrabold" style={{ borderColor: "var(--mustard)" }}>
            <H fa="اول خودت حدس بزن، بعد قاعده را باز کن">Devine d'abord, puis ouvre la règle.</H>
          </button>
        ) : (
          <div className="mt-2 rounded-2xl p-4" style={{ background: "var(--sky)" }}>
            <FrFaText t={g.rule} block className="text-[18px] font-medium leading-relaxed" />
            <div className="mt-4 overflow-x-auto" dir="ltr">
              <table className="font-fr w-full table-fixed text-left text-[15px]">
                <thead>
                  <tr>{g.table.head.map((h) => (
                    <th key={h} className="border-b-2 px-3 py-2 font-bold" style={{ borderColor: "var(--ok-border)" }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {g.table.rows.map((row) => (
                    <tr key={row.join("-")}>
                      {row.map((cell, i) => (
                        <td key={i} className={`border-b px-3 py-2 ${i === 0 ? "font-bold" : ""}`} style={{ borderColor: "var(--border)" }}>{cell}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {g.note && <div className="mt-3"><FrFaText t={g.note} block className="text-[16px] italic" /></div>}
          </div>
        )}
      </div>

      <div>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>4 · À toi !</p>
        <div className="mt-2 space-y-3">
          {g.exercises.map((ex, i) => <ExerciseView key={i} ex={ex} />)}
        </div>
      </div>
    </div>
  );
}


/* ---------------- upgraded grammar template + grammar map ---------------- */

const SEG_STYLE: Record<SegRole, { bg: string; fg: string; labelFr: string; labelFa: string }> = {
  subject: { bg: "var(--sel-bg)", fg: "var(--sel-fg)", labelFr: "sujet", labelFa: "فاعل" },
  stem: { bg: "var(--ok-bg)", fg: "var(--ok-fg)", labelFr: "radical", labelFa: "ریشه" },
  ending: { bg: "var(--bad-bg)", fg: "var(--bad-fg)", labelFr: "terminaison", labelFa: "پایان" },
  silent: { bg: "transparent", fg: "var(--dim)", labelFr: "muet ∅", labelFa: "ساکت ∅" },
  complement: { bg: "var(--warn-bg)", fg: "var(--warn-fg)", labelFr: "complément", labelFa: "متمم" },
  article: { bg: "var(--art-bg)", fg: "var(--art-fg)", labelFr: "article", labelFa: "حرف تعریف" },
  negation: { bg: "var(--bad-bg)", fg: "var(--bad-fg)", labelFr: "négation", labelFa: "نفی" },
  question: { bg: "var(--warn-bg)", fg: "var(--warn-fg)", labelFr: "question", labelFa: "پرسش" },
  word: { bg: "var(--surface)", fg: "var(--text)", labelFr: "mot", labelFa: "کلمه" },
  accent: { bg: "var(--bad-bg)", fg: "var(--bad-fg)", labelFr: "accent / son", labelFa: "نشانه / صدا" },
};

function SegmentChips({ segments }: { segments: Segment[] }) {
  const roles = [...new Set(segments.map((s) => s.role))];
  return (
    <div dir="ltr" className="text-left">
      <p className="font-fr flex flex-wrap items-center gap-1.5 text-[20px] font-semibold">
        {segments.map((s, i) => {
          const st = SEG_STYLE[s.role];
          return (
            <span key={i} className="rounded-lg px-2 py-0.5"
              style={{ background: st.bg, color: st.fg, opacity: s.role === "silent" ? 0.65 : 1 }}>
              {s.text}{s.role === "silent" && <sup aria-label="lettre muette">∅</sup>}
            </span>
          );
        })}
      </p>
      <p className="mt-1.5 flex flex-wrap gap-x-3 gap-y-0.5 text-[12px] font-bold" style={{ color: "var(--dim)" }}>
        {roles.map((r) => (
          <span key={r} className="flex items-center gap-1">
            <span className="inline-block h-2.5 w-2.5 rounded-[3px] border" style={{ background: SEG_STYLE[r].bg, borderColor: SEG_STYLE[r].fg }} aria-hidden="true" />
            <span className="font-fr" data-fa={SEG_STYLE[r].labelFa}>{SEG_STYLE[r].labelFr}</span>
          </span>
        ))}
      </p>
    </div>
  );
}

function VerbFormView({ f, audio = true }: { f: VerbForm; audio?: boolean }) {
  return (
    <span dir="ltr" className="font-fr inline-flex items-center gap-2 text-left text-[18px]">
      <span className="font-medium" style={{ color: "var(--gender-le)" }}>{f.full.startsWith("j'") ? "j'" : f.pronoun.split(" ")[0]}</span>
      <span>
        <span className="font-bold" style={{ color: "var(--teal-dark)" }}>{f.stem}</span>
        {f.ending && (
          <span className="font-bold" style={{ color: "var(--coral)", opacity: f.silent ? 0.55 : 1 }}>
            {f.ending}{f.silent && <sup aria-label="terminaison muette">∅</sup>}
          </span>
        )}
      </span>
      {audio && <AudioBtn text={f.full} small label={`Écoute : ${f.full}`} />}
    </span>
  );
}

function HoldSentence({ fr, fa, mark }: { fr: string; fa: string; mark: string }) {
  return (
    <span dir="ltr" data-fa={fa} tabIndex={0}
      aria-label={`${fr} — appuie longtemps pour le persan`}
      className="holdable font-fr block text-left">
      <MarkedText fr={fr} mark={mark} />
    </span>
  );
}

const ACCENT_WHY: FrFa = {
  fr: "Presque ! Vérifie l'accent : en français, l'accent fait partie du mot. Écris-le avec l'accent, puis réessaie.",
  fa: "نزدیک شدی! نشانهٔ روی حرف را چک کن؛ در فرانسه نشانه بخشی از کلمه است. با نشانه بنویس و دوباره امتحان کن.",
};

function Feedback({ ok, why, almost }: { ok: boolean; why: FrFa; almost?: boolean }) {
  const moodCtx = useContext(MoodCtx);
  const mood: Mood = ok ? "happy" : "oops";
  useEffect(() => { moodCtx?.report(mood); }, [moodCtx, mood]);
  return (
    <div role="status" className="mt-3 flex items-start gap-3 rounded-xl px-3 py-2"
      style={{ background: ok ? "var(--ok-bg)" : almost ? "var(--warn-bg)" : "var(--bad-bg)" }}>
      {moodCtx && (
        <span key={mood} className="mood-pop shrink-0" aria-hidden="true">
          <Traveller id={moodCtx.character} mood={mood} size={42} />
        </span>
      )}
      <div className="min-w-0 flex-1">
        <p dir="ltr" className="font-fr text-left text-[16px] font-bold"
          style={{ color: ok ? "var(--ok-fg)" : almost ? "var(--warn-fg)" : "var(--bad-fg)" }}>
          {ok ? "Bravo, c'est correct !" : almost ? "Presque ! Vérifie l'accent." : "Pas encore."}
        </p>
        <FrFaText t={why} block className="text-[16px] font-medium" />
      </div>
    </div>
  );
}

type TypedState = null | "right" | "accent" | "wrong";
const exactNorm = (s: string) => s.trim().toLowerCase().normalize("NFC").replace(/[’]/g, "'").replace(/\s+/g, " ");
function checkTyped(value: string, answers: string[]): Exclude<TypedState, null> {
  if (answers.some((a) => exactNorm(a) === exactNorm(value))) return "right";
  if (answers.some((a) => norm(a) === norm(value))) return "accent";
  return "wrong";
}

const KIND_LABEL: Record<GExercise["kind"], [string, string]> = {
  choose: ["Choisis", "انتخاب کن"],
  match: ["Associe", "جفت کن"],
  fill: ["Complète", "کامل کن"],
  reorder: ["Remets en ordre", "مرتب کن"],
  transform: ["Transforme", "تبدیل کن"],
  listen: ["Écoute et écris", "گوش کن و بنویس"],
  free: ["À toi d'écrire", "نوبت توست بنویسی"],
  tap: ["Touche la lettre muette", "حرف ساکت را بزن"],
};

function GChoice({ ex, onAnswered }: { ex: Extract<GExercise, { kind: "choose" }>; onAnswered?: () => void }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <div>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <div className="mt-3 grid gap-2" dir="ltr">
        {ex.options.map((opt, i) => {
          const state = picked === null ? "idle" : i === ex.answer ? "right" : i === picked ? "wrong" : "idle";
          return (
            <button key={opt} type="button" aria-pressed={picked === i}
              onClick={() => { setPicked(i); onAnswered?.(); }}
              className="font-fr rounded-xl border-2 px-4 py-2.5 text-left text-[17px] font-medium"
              style={{
                borderColor: state === "right" ? "var(--teal)" : state === "wrong" ? "var(--coral)" : "var(--border)",
                background: state === "right" ? "var(--ok-bg)" : state === "wrong" ? "var(--bad-bg)" : "var(--surface)",
                color: state === "right" ? "var(--ok-fg)" : state === "wrong" ? "var(--bad-fg)" : "var(--text)",
              }}>
              {opt}
              {state === "right" && <span className="float-right" style={{ color: "var(--teal)" }}><Icon name="check" size={19} /></span>}
              {state === "wrong" && <span className="float-right" style={{ color: "var(--coral)" }}><Icon name="x" size={19} /></span>}
            </button>
          );
        })}
      </div>
      {picked !== null && <Feedback ok={picked === ex.answer} why={ex.why} />}
    </div>
  );
}

function GMatch({ ex }: { ex: Extract<GExercise, { kind: "match" }> }) {
  const rights = useMemo(() => {
    const r = ex.pairs.map((p) => p[1]);
    return [...r.slice(1), r[0] ?? ""];
  }, [ex]);
  const [sel, setSel] = useState<string[]>(ex.pairs.map(() => ""));
  const [checked, setChecked] = useState<null | boolean>(null);
  const check = () => setChecked(ex.pairs.every((p, i) => sel[i] === p[1]));
  return (
    <div>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <div dir="ltr" className="mt-3 space-y-2 text-left">
        {ex.pairs.map(([left, right], i) => (
          <div key={left} className="flex flex-wrap items-center gap-2">
            <span className="font-fr w-28 text-[18px] font-bold">{left}</span>
            <span aria-hidden="true" style={{ color: "var(--dim)" }}>→</span>
            <select value={sel[i]} aria-label={`Réponse pour ${left}`} data-fa={`پاسخ ${left}`}
              onChange={(e) => { setSel((s) => s.map((v, k) => (k === i ? e.target.value : v))); setChecked(null); }}
              className="font-fr min-h-11 rounded-lg border-2 px-3 text-[17px] font-semibold"
              style={{
                borderColor: checked === null ? "var(--border)" : sel[i] === right ? "var(--teal)" : "var(--coral)",
                background: "var(--surface)", color: "var(--text)",
              }}>
              <option value="">…</option>
              {rights.map((r) => <option key={r} value={r}>{r}</option>)}
            </select>
            {checked !== null && (
              <span style={{ color: sel[i] === right ? "var(--teal)" : "var(--coral)" }}>
                <Icon name={sel[i] === right ? "check" : "x"} size={18} />
              </span>
            )}
          </div>
        ))}
      </div>
      <button type="button" onClick={check} disabled={sel.some((s) => !s)} data-fa="بررسی کن"
        className="mt-3 rounded-full px-4 py-1.5 font-extrabold text-white disabled:opacity-40" style={{ background: "var(--teal-bg)" }}>
        Vérifier
      </button>
      {checked !== null && <Feedback ok={checked} why={ex.why} />}
    </div>
  );
}

function GFill({ ex }: { ex: Extract<GExercise, { kind: "fill" | "transform" }> }) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<TypedState>(null);
  const check = () => setState(checkTyped(value, ex.answer));
  return (
    <div>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <div dir="ltr" className="font-fr mt-3 flex flex-wrap items-center gap-2 text-left text-[19px]">
        <span>{ex.before}</span>
        <input value={value} onChange={(e) => { setValue(e.target.value); setState(null); }}
          onKeyDown={(e) => { if (e.key === "Enter") check(); }}
          aria-label="Complète le mot" data-fa="جای خالی را پر کن" autoComplete="off" autoCapitalize="none"
          className="w-40 rounded-lg border-2 px-3 py-1.5 text-center font-semibold"
          style={{ borderColor: state === "right" ? "var(--teal)" : state === "accent" ? "var(--mustard)" : state === "wrong" ? "var(--coral)" : "var(--border)", background: "var(--surface)", color: "var(--text)" }} />
        <span>{ex.after}</span>
        <button type="button" onClick={check} data-fa="بررسی کن" className="rounded-full px-4 py-1.5 text-base font-extrabold text-white" style={{ background: "var(--teal-bg)" }}>
          Vérifier
        </button>
      </div>
      {state !== null && (
        <>
          {state === "wrong" && (
            <p dir="ltr" className="font-fr mt-2 text-left text-[16px] font-bold" style={{ color: "var(--coral)" }}>
              La bonne réponse : « {ex.answer[0]} »
            </p>
          )}
          <Feedback ok={state === "right"} almost={state === "accent"}
            why={state === "accent" ? ACCENT_WHY : ex.why} />
        </>
      )}
    </div>
  );
}

const BLOCK_STYLE = (w: string): { bg: string; fg: string; roleFa: string } => {
  const lw = w.toLowerCase().replace(/[.,!?]/g, "");
  if (["le", "la", "les", "un", "une", "des", "l'"].includes(lw)) return { bg: "var(--art-bg)", fg: "var(--art-fg)", roleFa: "حرف تعریف" };
  if (["je", "tu", "il", "elle", "nous", "vous", "ils", "elles", "on"].includes(lw)) return { bg: "var(--sel-bg)", fg: "var(--sel-fg)", roleFa: "فاعل" };
  if (["est", "sont", "suis", "es", "sommes", "êtes", "a", "ai", "as", "avons", "avez", "ont"].includes(lw)) return { bg: "var(--ok-bg)", fg: "var(--ok-fg)", roleFa: "فعل" };
  return { bg: "var(--warn-bg)", fg: "var(--warn-fg)", roleFa: "متمم" };
};

function GReorder({ ex }: { ex: Extract<GExercise, { kind: "reorder" }> }) {
  const shuffled = useMemo(() => [...ex.words].sort((a, b) => (a.length * 7 + a.charCodeAt(0)) - (b.length * 7 + b.charCodeAt(0))), [ex]);
  const [picked, setPicked] = useState<string[]>([]);
  const [state, setState] = useState<null | boolean>(null);
  const [dragOver, setDragOver] = useState(false);
  const remaining = shuffled.filter((w, i) => shuffled.indexOf(w) === i ? picked.filter((p) => p === w).length < shuffled.filter((s) => s === w).length : true);
  const sentence = picked.length
    ? picked.join(" ").replace(/^./, (c) => c.toUpperCase()) + (ex.answer.endsWith("?") ? " ?" : ".")
    : "";
  const check = () => setState(norm(sentence) === norm(ex.answer));
  const place = (w: string) => { setPicked((p) => [...p, w]); setState(null); };
  return (
    <div>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <H fa="بلوک‌ها را بکش و در جمله بینداز، یا رویشان بزن تا سر جایشان بنشینند. رنگ هر بلوک نقشش را نشان می‌دهد." block className="mt-1 text-sm font-bold">
        <span style={{ color: "var(--dim)" }}>Touche les blocs, ou glisse-les dans la phrase. La couleur montre le rôle du mot.</span>
      </H>
      <div dir="ltr"
        onDragOver={(e) => { e.preventDefault(); setDragOver(true); }}
        onDragLeave={() => setDragOver(false)}
        onDrop={(e) => {
          e.preventDefault(); setDragOver(false);
          const w = e.dataTransfer.getData("text/plain");
          if (w && remaining.includes(w)) place(w);
        }}
        className="mt-3 flex min-h-[60px] flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed px-3 py-2.5"
        style={{ borderColor: dragOver ? "#3D5AFE" : "var(--border)", background: dragOver ? "var(--soft)" : "transparent" }}
        aria-label="Ta phrase">
        {picked.length === 0 && <span className="font-fr text-[19px]" style={{ color: "var(--dim)" }}>…</span>}
        {picked.map((w, i) => {
          const st = BLOCK_STYLE(w);
          return (
            <button key={`${w}-${i}`} type="button" onClick={() => { setPicked((p) => p.filter((_, k) => k !== i)); setState(null); }}
              aria-label={`Enlever le mot ${w}`} data-fa={`برداشتن کلمهٔ ${w} از جمله`}
              className="font-fr block-snap rounded-xl px-3.5 py-1.5 text-[18px] font-bold shadow-sm"
              style={{ background: st.bg, color: st.fg }}>
              {i === 0 ? w.replace(/^./, (c) => c.toUpperCase()) : w}
            </button>
          );
        })}
      </div>
      <div dir="ltr" className="mt-3 flex flex-wrap gap-2">
        {remaining.map((w, i) => {
          const st = BLOCK_STYLE(w);
          return (
            <button key={`${w}-${i}`} type="button" draggable
              onDragStart={(e) => e.dataTransfer.setData("text/plain", w)}
              onClick={() => place(w)}
              aria-label={`Ajouter le mot ${w}`} data-fa={`افزودن کلمهٔ ${w} (${st.roleFa})`}
              className="font-fr cursor-grab rounded-xl border-2 px-4 py-1.5 text-[17px] font-bold active:cursor-grabbing"
              style={{ borderColor: st.fg, color: st.fg, background: st.bg }}>
              {w}
            </button>
          );
        })}
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={check} disabled={picked.length !== ex.words.length} data-fa="بررسی کن"
          className="rounded-full px-4 py-1.5 font-extrabold text-white disabled:opacity-40" style={{ background: "var(--teal-bg)" }}>
          Vérifier
        </button>
        <button type="button" onClick={() => { setPicked([]); setState(null); }} data-fa="از اول"
          className="rounded-full border-2 px-4 py-1.5 font-bold" style={{ borderColor: "var(--border)", color: "var(--ink)", background: "var(--surface)" }}>
          Recommencer
        </button>
      </div>
      {state !== null && (
        <>
          {state === false && (
            <p dir="ltr" className="font-fr mt-2 text-left text-[16px] font-bold" style={{ color: "var(--coral)" }}>
              La bonne phrase : {ex.answer}
            </p>
          )}
          <Feedback ok={state} why={ex.why} />
        </>
      )}
    </div>
  );
}

function GListen({ ex }: { ex: Extract<GExercise, { kind: "listen" }> }) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<TypedState>(null);
  const clean = (s: string) => s.replace(/[.,!?;:«»"]/g, "");
  const check = () => setState(checkTyped(clean(value), ex.answer.map(clean)));
  return (
    <div>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <span className="flex items-center gap-2">
          <AudioBtn text={ex.hear} label="Écoute" />
          <span data-fa="سرعت عادی" className="text-sm font-bold" style={{ color: "var(--dim)" }}>Normal</span>
        </span>
        <span className="flex items-center gap-2">
          <AudioBtn text={ex.hear} slow label="Écoute lentement" />
          <span data-fa="آهسته" className="text-sm font-bold" style={{ color: "var(--dim)" }}>Lent</span>
        </span>
      </div>
      <div dir="ltr" className="mt-3 flex flex-wrap items-center gap-2 text-left">
        <input value={value} onChange={(e) => { setValue(e.target.value); setState(null); }}
          onKeyDown={(e) => { if (e.key === "Enter") check(); }}
          aria-label="Écris ce que tu entends" data-fa="آنچه شنیدی بنویس" autoComplete="off" autoCapitalize="none"
          placeholder="Écris ici…"
          className="font-fr w-full max-w-sm rounded-lg border-2 px-3 py-2 text-[18px] font-semibold"
          style={{ borderColor: state === "right" ? "var(--teal)" : state === "accent" ? "var(--mustard)" : state === "wrong" ? "var(--coral)" : "var(--border)", background: "var(--surface)", color: "var(--text)" }} />
        <button type="button" onClick={check} disabled={!value.trim()}
          className="rounded-full px-4 py-1.5 font-extrabold text-white disabled:opacity-40" style={{ background: "var(--teal-bg)" }}>
          Vérifier
        </button>
      </div>
      <H fa="نشانه‌های روی حرف‌ها (é، è، ç…) بخشی از پاسخ‌اند؛ بزرگی و کوچکی حروف سخت گرفته نمی‌شود." block className="mt-2 text-sm font-bold">
        <span style={{ color: "var(--dim)" }}>Les accents (é, è, ç…) font partie de la réponse.</span>
      </H>
      {state !== null && (
        <>
          {state !== "accent" && (
            <p dir="ltr" className="font-fr mt-2 flex items-center gap-2 text-left text-[17px] font-bold">
              « {ex.hear} » <AudioBtn text={ex.hear} small label={`Écoute encore : ${ex.hear}`} />
            </p>
          )}
          <Feedback ok={state === "right"} almost={state === "accent"}
            why={state === "accent" ? ACCENT_WHY : ex.why} />
        </>
      )}
    </div>
  );
}

function GFree({ ex }: { ex: Extract<GExercise, { kind: "free" }> }) {
  const [text, setText] = useState("");
  const [checks, setChecks] = useState<boolean[]>(ex.checklist.map(() => false));
  const [modelOpen, setModelOpen] = useState(false);
  return (
    <div>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <textarea value={text} onChange={(e) => setText(e.target.value)} rows={3} dir="ltr"
        aria-label="Écris ta phrase en français" data-fa="جملهٔ خودت را به فرانسه بنویس" placeholder="Écris tes phrases ici…"
        className="font-fr mt-3 w-full rounded-xl border-2 px-3 py-2 text-left text-[18px]"
        style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text)" }} />
      <ul className="mt-3 space-y-2">
        {ex.checklist.map((c, i) => (
          <li key={c.fr}>
            <label className="flex cursor-pointer items-start gap-2.5 font-bold">
              <input type="checkbox" checked={checks[i]}
                onChange={() => setChecks((s) => s.map((v, k) => (k === i ? !v : v)))}
                className="mt-1.5 h-5 w-5 shrink-0" style={{ accentColor: "var(--teal)" }} />
              <FrFaText t={c} className="text-[16px]" />
            </label>
          </li>
        ))}
      </ul>
      {!modelOpen ? (
        <button type="button" disabled={text.trim().length < 3} onClick={() => setModelOpen(true)}
          className="mt-3 rounded-full border-2 border-dashed px-4 py-2 font-extrabold disabled:opacity-40"
          style={{ borderColor: "var(--mustard)" }}>
          <H fa="اول خودت بنویس، بعد پاسخ نمونه را ببین">Écris d'abord, puis regarde le modèle</H>
        </button>
      ) : (
        <div className="mt-3 rounded-xl p-3" style={{ background: "var(--sky)" }}>
          <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>Modèle</p>
          <p dir="ltr" className="font-fr mt-1 flex items-start gap-2 text-left text-[18px] font-medium">
            <span className="flex-1">{ex.model}</span>
            <AudioBtn text={ex.model} small label="Écoute le modèle" />
          </p>
          <Feedback ok={checks.every(Boolean)} why={ex.why} />
        </div>
      )}
    </div>
  );
}

function GTap({ ex }: { ex: Extract<GExercise, { kind: "tap" }> }) {
  const [tapped, setTapped] = useState<(number | null)[]>(ex.words.map(() => null));
  const allTapped = tapped.every((t) => t !== null);
  const allRight = ex.words.every((w, i) => tapped[i] === w.silent);
  return (
    <div>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <div dir="ltr" className="mt-3 flex flex-wrap gap-x-6 gap-y-3 text-left">
        {ex.words.map((w, wi) => (
          <span key={w.word} className="flex items-center gap-1">
            <span className="flex" role="group" aria-label={`${w.word} : touche la lettre muette`}>
              {[...w.word].map((letter, li) => {
                const isTapped = tapped[wi] === li;
                const isSilent = li === w.silent;
                const revealed = tapped[wi] !== null;
                return (
                  <button key={li} type="button" disabled={revealed}
                    aria-label={`Lettre ${letter} dans ${w.word}`} data-fa={`حرف ${letter} در ${w.word}`}
                    aria-pressed={isTapped}
                    onClick={() => setTapped((t) => t.map((v, k) => (k === wi ? li : v)))}
                    className="font-fr grid h-11 w-9 place-items-center rounded-lg border-2 text-[22px] font-bold"
                    style={{
                      borderColor: revealed && isSilent ? "var(--teal)" : isTapped ? "var(--coral)" : "var(--border)",
                      background: revealed && isSilent ? "var(--ok-bg)" : isTapped ? "var(--bad-bg)" : "var(--surface)",
                      color: revealed && isSilent ? "var(--ok-fg)" : isTapped ? "var(--bad-fg)" : "var(--text)",
                      opacity: revealed && isSilent ? 0.75 : 1,
                    }}>
                    {letter}{revealed && isSilent && <sup aria-hidden="true" className="text-[13px]">∅</sup>}
                  </button>
                );
              })}
            </span>
            <AudioBtn text={w.word} small label={`Écoute : ${w.word}`} />
            {tapped[wi] !== null && (
              <span style={{ color: tapped[wi] === w.silent ? "var(--teal)" : "var(--coral)" }}>
                <Icon name={tapped[wi] === w.silent ? "check" : "x"} size={18} />
              </span>
            )}
          </span>
        ))}
      </div>
      {allTapped && <Feedback ok={allRight} why={ex.why} />}
    </div>
  );
}

function GExerciseView({ ex, index, total }: { ex: GExercise; index?: number; total?: number }) {
  const [fr, fa] = KIND_LABEL[ex.kind];
  return (
    <fieldset className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
      <legend className="sr-only">{ex.q.fr}</legend>
      <p className="mb-2 flex items-center gap-2 text-sm font-extrabold" style={{ color: "var(--dim)" }}>
        {index !== undefined && <span className="font-code" dir="ltr">{index + 1}/{total ?? 10}</span>}
        <span dir="ltr" className="font-fr" data-fa={fa}>{fr}</span>
      </p>
      {ex.kind === "choose" && <GChoice ex={ex} />}
      {ex.kind === "match" && <GMatch ex={ex} />}
      {(ex.kind === "fill" || ex.kind === "transform") && <GFill ex={ex} />}
      {ex.kind === "reorder" && <GReorder ex={ex} />}
      {ex.kind === "listen" && <GListen ex={ex} />}
      {ex.kind === "free" && <GFree ex={ex} />}
      {ex.kind === "tap" && <GTap ex={ex} />}
    </fieldset>
  );
}

function MapLinkBanner({ lessonId, onOpenMap }: { lessonId: string; onOpenMap: (pointId: string) => void }) {
  const pointId = LESSON_MAP_POINT[lessonId];
  const found = pointId ? findMapPoint(pointId) : undefined;
  if (!found) return null;
  return (
    <div className="mb-5 flex flex-wrap items-center justify-between gap-3 rounded-2xl border-2 border-dashed p-4"
      style={{ borderColor: found.territory.color, background: found.territory.tint }}>
      <p className="font-bold" data-fa={`جای این درس روی نقشهٔ گرامر: ${found.territory.fa}، ${found.point.fa}`}>
        <span dir="ltr" className="font-fr">Carte de grammaire : {found.territory.fr} → {found.point.fr}</span>
      </p>
      <button type="button" onClick={() => onOpenMap(found.point.id)}
        aria-label={`Voir sur la carte : ${found.point.fr}`} data-fa="روی نقشه ببین"
        className="rounded-full px-4 py-2 font-extrabold text-white" style={{ background: found.territory.color }}>
        Voir sur la carte
      </button>
    </div>
  );
}

function UpgradedGrammarBlock({ lesson, onOpenMap }: { lesson: Lesson; onOpenMap: (pointId: string) => void }) {
  const points = upgradedPoints(lesson.id);
  return (
    <div className="space-y-10">
      <MapLinkBanner lessonId={lesson.id} onOpenMap={onOpenMap} />
      {points.map((g) => <GrammarPointBlock key={g.mapPointId} g={g} />)}
    </div>
  );
}

function GrammarPointBlock({ g }: { g: UpgradedGrammar }) {
  const [discovered, setDiscovered] = useState(false);
  return (
    <div className="space-y-6">
      {g.title && <FrFaText t={g.title} block className="font-baloo text-2xl font-extrabold" />}

      <div>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>1 · Découvre</p>
        <ul className="mt-2 space-y-2" dir="ltr">
          {g.discover.sentences.map((s) => (
            <li key={s.fr} className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: "var(--sand)" }}>
              <div className="flex-1 text-[18px]"><HoldSentence fr={s.fr} fa={s.fa} mark={s.mark} /></div>
              <AudioBtn text={s.fr} small label={`Écoute : ${s.fr}`} />
            </li>
          ))}
        </ul>
        <H fa="این چهار جمله از گفت‌وگوی همین درس‌اند؛ بخش زرد را نگاه کن و الگو را حدس بزن. روی جمله نگه دار تا فارسی‌اش بیاید." block className="mt-2 text-sm font-bold">
          <span style={{ color: "var(--dim)" }}>Ces quatre phrases viennent du dialogue. Regarde la partie jaune et devine.</span>
        </H>
        <div className="mt-3 rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
          <GChoice ex={{ kind: "choose", q: g.discover.spot.q, options: g.discover.spot.options, answer: g.discover.spot.answer, why: g.discover.spot.why }}
            onAnswered={() => setDiscovered(true)} />
        </div>
      </div>

      {!discovered ? (
        <p className="rounded-2xl border-2 border-dashed p-4 text-center font-extrabold" style={{ borderColor: "var(--mustard)" }} role="status">
          <H fa="اول الگو را در بخش «کشف کن» حدس بزن؛ بعد توضیح قدم‌به‌قدم باز می‌شود.">Devine d'abord. Après, l'explication s'ouvre.</H>
        </p>
      ) : (
        <>
          <div>
            <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>2 · Explique, pas à pas</p>
            <div className="mt-2 grid gap-3 sm:grid-cols-2">
              {g.explain.map((card) => (
                <article key={card.title.fr} className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
                  <FrFaText t={card.title} block className="text-[18px] font-bold" />
                  <div className="mt-3"><SegmentChips segments={card.diagram} /></div>
                  <div className="mt-2"><FrFaText t={card.text} block className="text-[16px] leading-relaxed" /></div>
                </article>
              ))}
            </div>
          </div>

          <div>
            <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>3 · Les tableaux</p>
            <div className="mt-2 space-y-4">
              {g.tables.map((table) => (
                <div key={table.title.fr}>
                  <FrFaText t={table.title} block className="text-[18px] font-bold" />
                  <div className="mt-2 overflow-x-auto rounded-2xl p-3" dir="ltr" style={{ background: "var(--sky)" }}>
              <table className="font-fr w-full min-w-[340px] text-left text-[16px]">
                <thead>
                  <tr>{table.head.map((h) => (
                    <th key={h} className="border-b-2 px-2 py-2 font-bold" style={{ borderColor: "var(--ok-border)" }}>{h}</th>
                  ))}</tr>
                </thead>
                <tbody>
                  {table.rows.map((row, ri) => (
                    <tr key={ri}>
                      {row.map((cell, ci) => {
                        const text = typeof cell === "string" ? cell : cell.stem + cell.ending;
                        return (
                          <td key={ci} className="border-b px-1.5 py-2 align-top" style={{ borderColor: "var(--border)" }}>
                            <span className="flex flex-wrap items-center gap-1 break-words">
                              {typeof cell === "string" ? (
                                <span className={ci === 0 ? "font-bold" : ""}>{cell}</span>
                              ) : (
                                <span>
                                  <span className="font-bold" style={{ color: "var(--teal-dark)" }}>{cell.stem}</span>
                                  <span className="font-bold" style={{ color: "var(--coral)", opacity: cell.silent ? 0.55 : 1 }}>
                                    {cell.ending}{cell.silent && <sup aria-label="terminaison muette">∅</sup>}
                                  </span>
                                </span>
                              )}
                              <AudioBtn text={text} small label={`Écoute : ${text}`} />
                            </span>
                          </td>
                        );
                      })}
                    </tr>
                  ))}
                </tbody>
              </table>
              
            </div>
                </div>
              ))}
              <p className="mt-2 text-[13px] font-bold" style={{ color: "var(--dim)" }}>
                <H fa="ریشه سبز، پایان قرمز؛ پایان کم‌رنگ با ∅ ساکت است. کنار هر شکل دکمهٔ صدا هست.">Le radical est vert, la terminaison est rouge. ∅ = muet.</H>
              </p>
            </div>
          </div>

          <div>
            <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>4 · Erreurs fréquentes</p>
            <H fa="اشتباه‌های رایج فارسی‌زبان‌ها" block className="mt-1 font-bold"><span style={{ color: "var(--dim)" }}>Les erreurs fréquentes</span></H>
            <ul className="mt-2 space-y-3">
              {g.mistakes.map((m) => (
                <li key={m.wrong} className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
                  <p dir="ltr" className="font-fr flex flex-wrap items-center gap-x-3 gap-y-1 text-left text-[18px]">
                    <span className="font-medium line-through" style={{ color: "var(--coral)" }}>
                      <span aria-hidden="true">✗ </span>{m.wrong}
                    </span>
                    <span aria-hidden="true" style={{ color: "var(--dim)" }}>→</span>
                    <span className="font-bold" style={{ color: "var(--teal-dark)" }}>
                      <span aria-hidden="true">✓ </span>{m.right}
                    </span>
                    <AudioBtn text={m.right} small label={`Écoute la bonne forme : ${m.right}`} />
                  </p>
                  <div className="mt-2"><FrFaText t={m.why} block className="text-[16px] font-medium" /></div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>5 · À toi ! {g.exercises.length} exercices</p>
            <H fa="ده تمرین از آسان تا سخت؛ هر جواب غلط توضیح خودش را دارد." block className="mt-1 font-bold"><span style={{ color: "var(--dim)" }}>{g.exercises.length} exercices, du facile au difficile.</span></H>
            <div className="mt-3 space-y-3">
              {g.exercises.map((ex, i) => <GExerciseView key={i} ex={ex} index={i} total={g.exercises.length} />)}
            </div>
          </div>

          <div>
            <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>6 · Révision</p>
            <H fa="مرور سه نکته از درس‌های قبل" block className="mt-1 font-bold"><span style={{ color: "var(--dim)" }}>Révision : trois points des leçons d'avant.</span></H>
            <div className="mt-3 space-y-3">
              {g.review.map((r) => (
                <div key={r.from}>
                  <p dir="ltr" className="font-code mb-1 text-left text-[11px] font-bold uppercase tracking-[0.18em]" style={{ color: "var(--coral)" }}>
                    Révision · {r.from}
                  </p>
                  <GExerciseView ex={r.ex} />
                </div>
              ))}
            </div>
          </div>
        </>
      )}
    </div>
  );
}

/* ---------------- verb conjugator ---------------- */

const PRESET_VERBS = ["parler", "manger", "commencer", "acheter", "appeler", "finir", "choisir"];

function commonPrefix(a: string, b: string): string {
  let i = 0;
  while (i < a.length && i < b.length && a[i] === b[i]) i++;
  return a.slice(0, i);
}

function VerbConjugator() {
  const [inf, setInf] = useState("parler");
  const [pronounIdx, setPronounIdx] = useState(0);
  const [typed, setTyped] = useState("");
  const [revealed, setRevealed] = useState(false);
  const clean = inf.trim().toLowerCase().replace(/[’]/g, "'");
  const irregular = IRREGULAR[clean];
  const regular = irregular ? null : regularForms(clean);
  const form = regular?.forms[pronounIdx];
  const baseStem = clean.length > 2 ? clean.slice(0, -2) : clean;
  const verbWord = form ? form.stem + form.ending : "";
  const displayStem = form ? commonPrefix(baseStem, verbWord) : baseStem;
  const expected = form ? verbWord.slice(displayStem.length) : "";
  const typedNorm = typed.trim().toLowerCase().replace(/[’]/g, "'");
  const isCorrect = !!form && typedNorm === expected;
  const isPrefix = !!form && typedNorm.length > 0 && expected.startsWith(typedNorm) && !isCorrect;
  const reset = (nextInf: string) => { setInf(nextInf); setTyped(""); setRevealed(false); };

  return (
    <div className="rounded-2xl border p-4 sm:p-5" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
      <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--coral)" }}>
        Atelier des verbes
      </p>
      <h4 dir="ltr" className="font-display mt-1 text-left text-2xl font-bold">Conjugue toi-même</h4>
      <H fa="یک فعل باقاعده انتخاب کن یا بنویس، ضمیر را برگزین و پایان فعل را خودت تایپ کن؛ همان لحظه بازخورد می‌گیری." block className="mt-1 font-bold">
        <span style={{ color: "var(--dim)" }}>Choisis un verbe et un pronom. Écris la terminaison.</span>
      </H>

      <div dir="ltr" className="mt-4 flex flex-wrap gap-2 text-left">
        {PRESET_VERBS.map((v) => (
          <button key={v} type="button" onClick={() => reset(v)} aria-pressed={clean === v}
            className="font-fr rounded-full border-2 px-3.5 py-1.5 text-[16px] font-bold"
            style={clean === v
              ? { background: "var(--teal-bg)", borderColor: "var(--ok-border)", color: "#fff" }
              : { borderColor: "var(--border)", background: "var(--surface)" }}>
            {v}
          </button>
        ))}
      </div>

      <div dir="ltr" className="mt-4 flex flex-wrap items-end gap-3 text-left">
        <label className="block">
          <span className="font-fr block text-sm font-bold" style={{ color: "var(--dim)" }}>Infinitif</span>
          <input value={inf} onChange={(e) => reset(e.target.value)}
            aria-label="Écris l'infinitif" data-fa="مصدر فعل را بنویس" autoComplete="off" autoCapitalize="none"
            className="font-fr mt-1 w-44 rounded-lg border-2 px-3 py-2 text-[18px] font-bold"
            style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text)" }} />
        </label>
        <label className="block">
          <span className="font-fr block text-sm font-bold" style={{ color: "var(--dim)" }}>Pronom</span>
          <select value={pronounIdx} aria-label="Choisis le pronom" data-fa="ضمیر را انتخاب کن"
            onChange={(e) => { setPronounIdx(Number(e.target.value)); setTyped(""); setRevealed(false); }}
            className="font-fr mt-1 min-h-11 rounded-lg border-2 px-3 text-[18px] font-bold"
            style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text)" }}>
            {PRONOUNS.map((p, i) => <option key={p} value={i}>{p}</option>)}
          </select>
        </label>
      </div>

      {irregular ? (
        <div className="mt-4 rounded-xl p-4" style={{ background: "var(--rose)" }} role="status">
          <p dir="ltr" className="font-fr text-left text-[18px] font-bold" style={{ color: "var(--coral)" }}>
            « {clean} » : groupe 3, verbe irrégulier.
          </p>
          <div className="mt-1"><FrFaText t={irregular.note} block className="text-[16px] font-medium" /></div>
          <H fa="این فعل اشتباه تو نیست؛ بی‌قاعده است و شکل‌هایش را اینجا ببین:" block className="mt-2 font-bold"><span style={{ color: "var(--dim)" }}>Ce n'est pas ta faute : ce verbe est irrégulier. Regarde ses formes :</span></H>
          <ul dir="ltr" className="mt-2 grid gap-1.5 text-left sm:grid-cols-2">
            {irregular.forms.map((f) => <li key={f.pronoun}><VerbFormView f={f} /></li>)}
          </ul>
        </div>
      ) : regular && form ? (
        <div className="mt-4">
          <p dir="ltr" className="font-fr text-left text-[15px] font-bold" style={{ color: "var(--dim)" }}>
            {regular.group === 1 ? "Groupe 1 : verbe en -er" : "Groupe 2 : verbe en -ir comme finir"}
          </p>
          <div dir="ltr" className="font-fr mt-2 flex flex-wrap items-center gap-2 text-left text-[26px]">
            <span className="font-bold" style={{ color: "var(--gender-le)" }}>
              {form.full.startsWith("j'") ? "j'" : PRONOUNS[pronounIdx]?.split(" ")[0]}
            </span>
            <span className="font-bold" style={{ color: "var(--teal-dark)" }}>{displayStem}</span>
            <input value={typed} onChange={(e) => setTyped(e.target.value)}
              aria-label="Écris la terminaison" data-fa="پایان فعل را تایپ کن" autoComplete="off" autoCapitalize="none"
              placeholder="…"
              className="w-32 rounded-lg border-2 px-3 py-1 text-center text-[24px] font-bold"
              style={{
                borderColor: isCorrect ? "var(--teal)" : typedNorm && !isPrefix ? "var(--coral)" : "var(--border)",
                background: isCorrect ? "var(--sage)" : "var(--surface)", color: "var(--coral)",
              }} />
            {(isCorrect || revealed) && <AudioBtn text={form.full} label={`Écoute : ${form.full}`} />}
          </div>

          <div role="status" aria-live="polite">
            {isCorrect && (
              <div className="mt-3 rounded-xl px-3 py-2" style={{ background: "var(--sage)" }}>
                <p dir="ltr" className="font-fr text-left text-[17px] font-bold" style={{ color: "var(--teal-dark)" }}>
                  Bravo ! <VerbFormView f={form} audio={false} />
                  {form.silent && <span className="text-[15px]"> — la terminaison est muette ∅, on ne l'entend pas.</span>}
                </p>
                {regular.spellingNote && <FrFaText t={regular.spellingNote} block className="text-[16px] font-medium" />}
              </div>
            )}
            {!isCorrect && isPrefix && (
              <p dir="ltr" className="font-fr mt-3 text-left text-[16px] font-bold" style={{ color: "var(--dim)" }}>
                Continue… tu es sur la bonne voie.
              </p>
            )}
            {!isCorrect && typedNorm && !isPrefix && (
              <p dir="ltr" className="font-fr mt-3 text-left text-[16px] font-bold" style={{ color: "var(--coral)" }}>
                Pas encore. Regarde la fin du verbe pour « {PRONOUNS[pronounIdx]} ».
              </p>
            )}
          </div>

          {!isCorrect && !revealed && (
            <button type="button" onClick={() => setRevealed(true)}
              className="mt-3 rounded-full border-2 border-dashed px-4 py-1.5 font-extrabold" style={{ borderColor: "var(--mustard)" }}>
              <H fa="جواب را نشان بده">Voir la réponse</H>
            </button>
          )}
          {revealed && !isCorrect && (
            <div className="mt-3 rounded-xl px-3 py-2" style={{ background: "var(--sky)" }}>
              <p dir="ltr" className="font-fr text-left text-[17px] font-bold">
                <VerbFormView f={form} />
                {form.silent && <span className="text-[15px]" style={{ color: "var(--dim)" }}> — terminaison muette ∅</span>}
              </p>
              {regular.spellingNote && <FrFaText t={regular.spellingNote} block className="text-[16px] font-medium" />}
            </div>
          )}

          <details className="mt-4">
            <summary className="cursor-pointer font-extrabold" style={{ color: "var(--teal-dark)" }}>
              <H fa={`هر شش شکل ${clean} را ببین`}>Voir les six formes de {clean}</H>
            </summary>
            <ul dir="ltr" className="mt-2 grid gap-1.5 text-left sm:grid-cols-2">
              {regular.forms.map((f) => <li key={f.pronoun}><VerbFormView f={f} /></li>)}
            </ul>
          </details>
        </div>
      ) : (
        <p className="mt-4 rounded-xl p-4 font-bold" style={{ background: "var(--sand)" }} role="status">
          <span dir="ltr" className="font-fr block text-left">
            Écris un infinitif en -er ou en -ir : parler, finir, regarder, choisir…
          </span>
          <H fa="یک مصدر با پایان -er یا -ir بنویس؛ مثلاً parler یا finir. فعل‌های بی‌قاعدهٔ معروف مثل aller و partir و venir را هم می‌شناسم و شکل‌هایشان را نشان می‌دهم." block>Écris un verbe en -er ou en -ir. Je connais aussi aller, partir et venir.</H>
        </p>
      )}
    </div>
  );
}

/* ---------------- grammar map page ---------------- */

function VerbSystemPreview({ onOpenLesson }: { onOpenLesson: (id: string) => void }) {
  const parler = regularForms("parler")!;
  const finir = regularForms("finir")!;
  return (
    <div className="mt-4 space-y-4">
      <H fa="تصویر کلی فعل‌ها از همین حالا: سه گروه. معرفی کامل سه گروه اول واحد ۲ است (درس ۲.۲)؛ être و avoir از واحد ۱ جدا یاد گرفته می‌شوند." block className="font-bold leading-relaxed">
        <span style={{ color: "var(--dim)" }}>Les verbes : trois groupes. On les voit en détail dans l'unité 2 (leçon 2.2). Être et avoir sont à part, dès l'unité 1.</span>
      </H>
      <div className="grid gap-3 lg:grid-cols-3">
        <article className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
          <h5 dir="ltr" className="font-display text-left text-xl font-bold">Groupe 1 · -er</h5>
          <H fa="همهٔ فعل‌های -er، به‌جز aller" block className="text-sm font-bold"><span style={{ color: "var(--dim)" }}>Tous les verbes en -er, sauf aller</span></H>
          <p dir="ltr" className="font-fr mt-2 text-left text-[16px] font-medium">
            radical + <b style={{ color: "var(--coral)" }}>e, es, e, ons, ez, ent</b>
          </p>
          <ul dir="ltr" className="mt-2 space-y-1.5 text-left">
            {parler.forms.map((f) => <li key={f.pronoun}><VerbFormView f={f} /></li>)}
          </ul>
        </article>
        <article className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
          <h5 dir="ltr" className="font-display text-left text-xl font-bold">Groupe 2 · -ir</h5>
          <H fa="مثل finir و choisir" block className="text-sm font-bold"><span style={{ color: "var(--dim)" }}>Comme finir et choisir</span></H>
          <p dir="ltr" className="font-fr mt-2 text-left text-[16px] font-medium">
            radical + <b style={{ color: "var(--coral)" }}>is, is, it, issons, issez, issent</b>
          </p>
          <ul dir="ltr" className="mt-2 space-y-1.5 text-left">
            {finir.forms.map((f) => <li key={f.pronoun}><VerbFormView f={f} /></li>)}
          </ul>
        </article>
        <article className="rounded-2xl border p-4" style={{ borderColor: "var(--bad-border)", background: "var(--rose)" }}>
          <h5 dir="ltr" className="font-display text-left text-xl font-bold">Groupe 3 · irréguliers</h5>
          <H fa="فعل‌های بی‌قاعده؛ هرکدام شکل خودش را دارد" block className="text-sm font-bold"><span style={{ color: "var(--dim)" }}>Verbes irréguliers : chacun a ses formes</span></H>
          <div className="mt-2">
            <FrFaText block className="text-[16px] font-bold" t={{
              fr: "Attention : tous les verbes en -ir ne sont pas du groupe 2 ! Partir et venir sont du groupe 3.",
              fa: "توجه: همهٔ فعل‌های -ir گروه ۲ نیستند! partir و venir گروه ۳‌اند.",
            }} />
          </div>
          <ul dir="ltr" className="font-fr mt-3 space-y-1.5 text-left text-[17px] font-medium">
            <li>aller : je vais, nous allons</li>
            <li>partir : je pars, nous partons</li>
            <li>venir : je viens, nous venons</li>
          </ul>
          <button type="button" onClick={() => onOpenLesson("2-2")}
            className="mt-3 rounded-full px-4 py-1.5 font-extrabold text-white" style={{ background: "var(--teal-bg)" }}>
            <H fa="معرفی سه گروه در درس ۲.۲">Les trois groupes : leçon 2.2</H>
          </button>
        </article>
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        {(["être", "avoir"] as const).map((v) => (
          <article key={v} className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
            <h5 dir="ltr" className="font-display text-left text-xl font-bold">{v} <span className="text-base" style={{ color: "var(--dim)" }}>· à part, Unité 1</span></h5>
            <ul dir="ltr" className="mt-2 grid gap-1.5 text-left sm:grid-cols-2">
              {IRREGULAR[v]!.forms.map((f) => <li key={f.pronoun}><VerbFormView f={f} /></li>)}
            </ul>
          </article>
        ))}
      </div>

      <article className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
        <h5 dir="ltr" className="font-display text-left text-xl font-bold">Petits changements d'orthographe</h5>
        <H fa="تغییرهای کوچک املایی در گروه ۱، بعد از قاعدهٔ اصلی" block className="text-sm font-bold"><span style={{ color: "var(--dim)" }}>Petits changements dans le groupe 1</span></H>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {SPELLING_CHANGES.map((s) => (
            <li key={s.inf} className="rounded-xl p-3" style={{ background: "var(--sand)" }}>
              <p dir="ltr" className="font-fr flex items-center gap-2 text-left text-[18px]">
                <span style={{ color: "var(--dim)" }}>{s.inf}</span>
                <span aria-hidden="true">→</span>
                <b>{s.form}</b>
                <AudioBtn text={s.form} small label={`Écoute : ${s.form}`} />
              </p>
              <div className="mt-1"><FrFaText t={s.why} block className="text-[15px] font-medium" /></div>
            </li>
          ))}
        </ul>
        <H fa="ریشه سبز و پایان قرمز است؛ پایان کم‌رنگ با نشانهٔ ∅ ساکت است و خوانده نمی‌شود." block className="mt-3 text-sm font-bold">
          <span style={{ color: "var(--dim)" }}>Radical vert, terminaison rouge. ∅ = on ne l'entend pas.</span>
        </H>
      </article>

      <VerbConjugator />
    </div>
  );
}

type SlimProps = {
  character: CharId; streak: number;
  night: boolean; onToggleNight: () => void; onHome: () => void;
  onOpenMap?: () => void; onChangeCharacter: () => void;
};

/* slim bar shared by unit / deck / grammar-map pages */
function SlimBar({ color, on, titleFr, titleFa, onBack, backLabel, slim }: {
  color: string; on: string; titleFr: string; titleFa: string;
  onBack: () => void; backLabel: string; slim: SlimProps;
}) {
  const c = charOf(slim.character);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const firstMenuRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (menuOpen) firstMenuRef.current?.focus(); }, [menuOpen]);
  const closeMenu = () => { setMenuOpen(false); menuBtnRef.current?.focus(); };
  return (
    <div className="sticky top-2 z-30 mt-2">
      <div className="relative flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-1.5 shadow-lg"
        style={{ background: color, color: on }}>
        <button type="button" onClick={onBack} aria-label={backLabel}
          className="flex shrink-0 items-center gap-0.5 rounded-full bg-white/20 px-3 py-2 font-extrabold">
          <Icon name="back" size={18} /> <span className="hidden min-[420px]:inline" data-fa="برگشت">Retour</span>
        </button>
        <p className="flex min-w-0 flex-1 items-baseline justify-center gap-1.5 whitespace-nowrap leading-tight" role="status" data-fa={titleFa}>
          <span dir="ltr" className="font-baloo whitespace-nowrap text-[15px] font-extrabold min-[480px]:text-[19px]">{titleFr}</span>
        </p>
        <span className="block shrink-0" aria-hidden="true"><Traveller id={slim.character} mood="hello" size={30} /></span>
        <button ref={menuBtnRef} type="button" onClick={() => setMenuOpen((o) => !o)}
          aria-haspopup="menu" aria-expanded={menuOpen} aria-label="Menu" data-fa="منوی صفحه"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white font-extrabold shadow" style={{ color: "var(--ink)" }}>
          <Icon name={menuOpen ? "x" : "menu"} size={22} strokeWidth={2.4} />
        </button>
        {menuOpen && (
          <>
            <button type="button" aria-label="Fermer le menu" onClick={closeMenu} className="fixed inset-0 z-[-1] cursor-default" tabIndex={-1} />
            <div role="menu" aria-label="Menu"
              onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); closeMenu(); } }}
              className="menu-in absolute left-0 top-[calc(100%+10px)] z-40 w-[min(320px,88vw)] overflow-hidden rounded-[26px] border-[3px] bg-white shadow-2xl"
              style={{ borderColor: "var(--line)", color: "var(--ink)" }}>
              <p className="flex items-center justify-between px-5 pb-1 pt-4 font-extrabold" style={{ color: "var(--dim)" }}>
                <span data-fa={titleFa}>{titleFr}</span><span data-fa={`${slim.streak} روز پیاپی`}>{slim.streak} jours</span>
              </p>
              <div className="p-2">
                {slim.onOpenMap && (
                  <button ref={firstMenuRef} type="button" role="menuitem"
                    onClick={() => { setMenuOpen(false); slim.onOpenMap?.(); }}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                    <Icon name="pinIcon" size={20} /> <span data-fa="نقشهٔ گرامر">Carte de grammaire</span>
                  </button>
                )}
                <button type="button" role="menuitemcheckbox" aria-checked={slim.night} onClick={slim.onToggleNight}
                  className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                  <Icon name={slim.night ? "sun" : "moon"} size={20} />
                  <span className="flex-1" data-fa="حالت شب">Mode nuit</span>
                  <span className="rounded-full px-2.5 py-0.5 text-sm font-extrabold" style={{ background: slim.night ? "#00A676" : "var(--line)", color: slim.night ? "#FFFFFF" : "var(--ink)" }}>{slim.night ? "On" : "Off"}</span>
                </button>
                <button type="button" role="menuitem"
                  onClick={() => { setMenuOpen(false); slim.onChangeCharacter(); }}
                  className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                  <Icon name="swap" size={20} /> <span data-fa={`تغییر مسافر (${c.fa})`}>Changer de voyageur ({c.name})</span>
                </button>
                <button type="button" role="menuitem"
                  onClick={() => { setMenuOpen(false); slim.onHome(); }}
                  className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                  <Icon name="house" size={20} /> <span data-fa="برگشت به مسیر سفر">Retour au voyage</span>
                </button>
              </div>
              <p className="border-t-2 border-dashed px-5 py-3.5 text-sm font-bold leading-relaxed" style={{ borderColor: "var(--line)", color: "var(--dim)" }}>
                <H fa="راهنما: روی هر جملهٔ فرانسوی نگه دار تا معنی فارسی‌اش بالای آن بیاید.">Appuie longtemps pour voir le persan.</H>
              </p>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

function GrammarMapPage({ learner, focusPointId, onOpenLesson, onBack, ...slim }: {
  learner: Learner;
  focusPointId?: string;
  onOpenLesson: (id: string) => void;
  onBack: () => void;
} & SlimProps) {
  const nextEntry = ALL_LESSONS.find(({ lesson }) => !learner.done.includes(lesson.id));
  useEffect(() => {
    if (focusPointId) {
      const t = window.setTimeout(() => {
        document.getElementById(`map-point-${focusPointId}`)?.scrollIntoView({ behavior: "smooth", block: "center" });
      }, 80);
      return () => window.clearTimeout(t);
    }
  }, [focusPointId]);

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-20 sm:px-6" style={{ color: "var(--ink)" }}>
      <SlimBar color="#17172B" on="#FFFFFF" titleFr="Carte de grammaire" titleFa="نقشهٔ گرامر"
        onBack={onBack} backLabel="Retour au voyage" slim={slim} />

      <header className="mt-4 rounded-[32px] p-5 shadow-lg sm:p-8" style={{ background: "#17172B", color: "#FFFFFF" }}>
        <p dir="ltr" className="font-baloo text-left text-lg font-bold" style={{ color: "#FFB000" }}>
          D'abord la vue d'ensemble, ensuite les détails
        </p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-3" dir="ltr">
          <h2 className="font-baloo text-left text-5xl font-extrabold leading-tight sm:text-6xl">
            Carte de<br /><span style={{ color: "#FFB000" }}>grammaire</span>
          </h2>
          <p className="max-w-sm text-lg font-bold leading-relaxed" style={{ color: "#D8D8EA" }}>
            <H fa="نقشهٔ گرامر: اول تصویر کلی کل A1 را ببین، بعد در هر درس وارد جزئیات شو. هر نکته به درس خودش وصل است.">
              D'abord tout le A1. Après, les détails dans chaque leçon.
            </H>
          </p>
        </div>
        <div className="mt-4">
          <FrFaText block className="text-[18px] font-medium" t={{
            fr: "Huit territoires : l'alphabet et les sons d'abord, puis les verbes, les articles, les adjectifs, la négation, les questions, les pronoms et les temps. Clique sur un point pour aller à la leçon.",
            fa: "هشت سرزمین: اول الفبا و صداها، بعد فعل‌ها، حرف‌های تعریف، صفت‌ها، نفی، سؤال‌ها، ضمیرها و زمان‌ها. روی هر نکته بزن تا به درسش بروی.",
          }} />
        </div>

        <nav aria-label="Les unités du cours" className="mt-6">
          <ol className="flex flex-wrap items-center gap-1.5">
            {COURSE.map((content) => {
              const doneN = content.lessons.filter((l) => learner.done.includes(l.id)).length;
              const isCurrent = nextEntry?.content.n === content.n;
              return (
                <li key={content.n} className="flex items-center gap-1.5">
                  <span className="rounded-full border-2 px-3 py-1 text-sm font-extrabold"
                    style={isCurrent
                      ? { borderColor: "var(--bad-border)", background: "var(--rose)" }
                      : doneN === content.lessons.length
                        ? { borderColor: "var(--ok-border)", background: "var(--sage)" }
                        : { borderColor: "var(--border)", background: "var(--surface)", color: "var(--dim)" }}>
                    <span data-fa={`واحد ${content.n}`}>Unité {content.n}</span>
                    {doneN > 0 && <span> · {doneN}/{content.lessons.length}</span>}
                    {isCurrent && <span data-fa="اینجایی"> · tu es ici</span>}
                  </span>
                  {content.n < 10 && <span aria-hidden="true" style={{ color: "var(--dim)" }}>←</span>}
                </li>
              );
            })}
          </ol>
          {nextEntry && (
            <p className="mt-3 font-extrabold" role="status" data-fa={`الان اینجایی: درس ${nextEntry.lesson.num} (${nextEntry.lesson.fa})`}>
              Tu es ici : leçon <span dir="ltr" className="font-fr">{nextEntry.lesson.num} {nextEntry.lesson.title}</span>
            </p>
          )}
        </nav>
      </header>

            <div className="mt-5 space-y-5">
        {TERRITORIES.map((territory) => (
          <section key={territory.id} id={`map-territory-${territory.id}`} aria-label={territory.fr}
            className="scroll-mt-24 rounded-3xl border p-5 sm:p-6"
            style={{ borderColor: "var(--border)", background: territory.tint }}>
            <div className="flex flex-wrap items-baseline gap-x-3" dir="ltr">
              <h3 className="font-display text-left text-3xl font-black" style={{ color: territory.color }} data-fa={territory.fa}>{territory.fr}</h3>
            </div>
            <div className="mt-2"><FrFaText t={territory.what} block className="text-[17px] font-medium" /></div>

            {territory.id === "verbes" && <VerbSystemPreview onOpenLesson={onOpenLesson} />}

            <ul className="mt-4 grid gap-2 sm:grid-cols-2">
              {territory.points.map((point) => {
                const done = learner.done.includes(point.lessonId);
                const isNext = nextEntry?.lesson.id === point.lessonId;
                const focused = focusPointId === point.id;
                return (
                  <li key={point.id} id={`map-point-${point.id}`} className="scroll-mt-32">
                    <button type="button" onClick={() => onOpenLesson(point.lessonId)}
                      aria-label={`${point.fr}, leçon ${point.lessonNum}${done ? ", terminée" : ""}${point.planned ? ", unité " + point.unit : ""}`} data-fa={point.fa}
                      className="flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-left"
                      style={{
                        borderColor: focused ? "var(--coral)" : done ? "var(--teal)" : "var(--border)",
                        background: "var(--surface)",
                        boxShadow: focused ? "0 0 0 3px var(--rose)" : undefined,
                      }}>
                      <span className="grid h-10 w-12 shrink-0 place-items-center rounded-xl font-code text-sm font-bold text-white"
                        style={{ background: done ? "var(--teal)" : territory.color }} dir="ltr">
                        {point.lessonNum}
                      </span>
                      <span className="min-w-0 flex-1">
                        <span dir="ltr" className="font-fr block text-left text-[17px] font-bold leading-snug">{point.fr}</span>
                        <span className="mt-1 flex flex-wrap gap-1.5">
                          {focused && <span data-fa="اینجایی" className="rounded-full px-2 py-0.5 text-xs font-extrabold text-white" style={{ background: "var(--coral-bg)" }}>Tu es ici</span>}
                          {done && <span data-fa="تمام‌شده" className="rounded-full px-2 py-0.5 text-xs font-extrabold text-white" style={{ background: "var(--teal-bg)" }}>Terminé ✓</span>}
                          {!done && isNext && <span data-fa="درس بعدی تو" className="rounded-full px-2 py-0.5 text-xs font-extrabold" style={{ background: "var(--bad-bg)", color: "var(--bad-fg)" }}>Ta prochaine leçon</span>}
                          {point.planned && (
                            <span data-fa={`در واحد ${point.unit} کامل می‌شود`} className="rounded-full px-2 py-0.5 text-xs font-extrabold" style={{ background: "var(--warn-bg)", color: "var(--warn-fg)" }}>
                              Unité {point.unit}
                            </span>
                          )}
                        </span>
                      </span>
                      <Icon name="next" size={20} />
                    </button>
                  </li>
                );
              })}
            </ul>
          </section>
        ))}
      </div>
    </main>
  );
}


function PhonetiqueBlock({ lesson }: { lesson: Lesson }) {
  const moodCtx = useContext(MoodCtx);
  const p = lesson.phonetique;
  const [answers, setAnswers] = useState<(number | null)[]>(p.pairs.map(() => null));
  const [said, setSaid] = useState<boolean[]>(p.repeat.map(() => false));
  return (
    <div className="space-y-5">
      <FrFaText t={p.explain} block className="text-[17px] leading-relaxed" />
      <div>
        <h4 className="font-extrabold"><H fa="گوش کن و انتخاب کن">Écoute et choisis</H></h4>
        <div className="mt-3 space-y-3">
          {p.pairs.map((pair, i) => (
            <div key={pair.hear} className="flex flex-wrap items-center gap-2 rounded-2xl border p-3" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
              <AudioBtn text={pair.hear} label={`Écoute l'exemple ${i + 1}`} />
              <div className="flex flex-wrap gap-2" dir="ltr">
                {pair.options.map((opt, j) => {
                  const picked = answers[i] === j;
                  const right = j === pair.answer;
                  return (
                    <button key={opt} type="button" aria-pressed={picked}
                      onClick={() => { setAnswers((a) => a.map((v, k) => (k === i ? j : v))); moodCtx?.report(j === pair.answer ? "happy" : "oops"); }}
                      className="font-fr rounded-full border-2 px-4 py-2 text-[16px] font-medium"
                      style={{
                        borderColor: answers[i] !== null && right ? "var(--teal)" : picked ? "var(--coral)" : "var(--border)",
                        background: answers[i] !== null && right ? "var(--ok-bg)" : picked ? "var(--bad-bg)" : "var(--surface)",
                        color: answers[i] !== null && right ? "var(--ok-fg)" : picked ? "var(--bad-fg)" : "var(--text)",
                      }}>
                      {opt}
                    </button>
                  );
                })}
              </div>
              {answers[i] !== null && (
                <span role="status" className="font-bold" style={{ color: answers[i] === pair.answer ? "var(--teal)" : "var(--coral)" }}>
                  {answers[i] === pair.answer ? "Bravo, tu as bien entendu !" : "Écoute encore une fois."}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-extrabold"><H fa="با صدای بلند تکرار کن">Répète à voix haute</H></h4>
        <ul className="mt-3 space-y-2" dir="ltr">
          {p.repeat.map((line, i) => (
            <li key={line} className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>
              <AudioBtn text={line} small label={`Écoute : ${line}`} />
              <AudioBtn text={line} slow small label={`Écoute lentement : ${line}`} />
              <p className="font-fr flex-1 text-left text-[18px] font-medium">{line}</p>
              <button type="button" aria-pressed={said[i]} aria-label={`Je l'ai dit : ${line}`} data-fa={`گفتم: ${line}`}
                onClick={() => setSaid((s) => s.map((v, k) => (k === i ? !v : v)))}
                className="flex items-center gap-1 rounded-full border-2 px-3 py-1.5 text-sm font-bold"
                style={{ borderColor: said[i] ? "var(--teal)" : "var(--border)", color: said[i] ? "var(--teal)" : "var(--dim)" }}>
                <Icon name="mic" size={15} /> Je l'ai dit
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ListeningBlock({ lesson, slow: slowProp, character = "sara" }: { lesson: Lesson; slow?: boolean; character?: CharId }) {
  const moodCtx = useContext(MoodCtx);
  const l = { ...lesson.listening, lines: lesson.listening.lines.map((x) => adaptLine(x, character)) };
  const [playing, setPlaying] = useState(false);
  const [slowLocal, setSlowLocal] = useState(false);
  const slow = slowProp ?? slowLocal;
  const [current, setCurrent] = useState(-1);
  const [answers, setAnswers] = useState<(number | null)[]>(l.questions.map(() => null));
  const [showTranscript, setShowTranscript] = useState(false);
  const allAnswered = answers.every((a) => a !== null);
  useEffect(() => stopSpeech, []);
  const play = () => {
    if (playing) { stopSpeech(); setPlaying(false); setCurrent(-1); return; }
    setPlaying(true);
    speakSeq(l.lines.map((x) => x.fr), slow, setCurrent, () => { setPlaying(false); setCurrent(-1); });
  };
  return (
    <div className="space-y-5">
      <FrFaText t={l.title} block className="text-[18px] font-semibold" />
      <H fa="اول بدون متن گوش کن و به سؤال‌ها جواب بده؛ متن بعد از جواب‌ها باز می‌شود." block className="font-bold"><span style={{ color: "var(--dim)" }}>Écoute sans le texte. Réponds aux questions. Après, tu vois le texte.</span></H>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={play} aria-label={playing ? "Arrêter" : "Écouter"} data-fa={playing ? "توقف" : "پخش شنیدار"}
          className="flex items-center gap-2 rounded-full px-5 py-2.5 font-extrabold text-white" style={{ background: "var(--teal-bg)" }}>
          <Icon name={playing ? "stop" : "play"} size={18} /> {playing ? "Arrêter" : "Écouter"}
        </button>
        {slowProp === undefined && (
          <button type="button" onClick={() => setSlowLocal((s) => !s)} aria-pressed={slow}
            className="rounded-full border-2 px-4 py-2 font-bold"
            style={{ borderColor: slow ? "var(--teal)" : "var(--border)", color: slow ? "var(--teal)" : "var(--dim)" }}>
            <span data-fa="صدای آهسته">Lent : {slow ? "On" : "Off"}</span>
          </button>
        )}
        {playing && <span className="font-code text-sm font-bold" style={{ color: "var(--dim)" }} dir="ltr">{current + 1} / {l.lines.length}</span>}
      </div>
      <div className="space-y-3">
        {l.questions.map((q, i) => (
          <fieldset key={q.q.fr} className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
            <legend className="sr-only">{q.q.fr}</legend>
            <FrFaText t={q.q} block className="text-[17px] font-medium" />
            <div className="mt-3 grid gap-2" dir="ltr">
              {q.options.map((opt, j) => {
                const picked = answers[i] === j;
                const right = j === q.answer;
                return (
                  <button key={opt} type="button" aria-pressed={picked}
                    onClick={() => { setAnswers((a) => a.map((v, k) => (k === i ? j : v))); moodCtx?.report(j === q.answer ? "happy" : "oops"); }}
                    className="font-fr rounded-xl border-2 px-4 py-2.5 text-left text-[17px] font-medium"
                    style={{
                      borderColor: answers[i] !== null && right ? "var(--teal)" : picked ? "var(--coral)" : "var(--border)",
                      background: answers[i] !== null && right ? "var(--ok-bg)" : picked ? "var(--bad-bg)" : "var(--surface)",
                        color: answers[i] !== null && right ? "var(--ok-fg)" : picked ? "var(--bad-fg)" : "var(--text)",
                    }}>
                    {opt}
                  </button>
                );
              })}
            </div>
            {answers[i] !== null && (
              <WhyFeedback ok={answers[i] === q.answer} whyFa={q.why} />
            )}
          </fieldset>
        ))}
      </div>
      <button type="button" disabled={!allAnswered} onClick={() => setShowTranscript((s) => !s)} aria-expanded={showTranscript}
        className="rounded-full border-2 px-5 py-2.5 font-extrabold disabled:opacity-40" style={{ borderColor: "var(--ink)" }}>
        {showTranscript ? "Cacher le texte" : allAnswered ? "Voir le texte" : "Réponds aux trois questions, puis vois le texte"}
      </button>
      {showTranscript && (
        <ol className="space-y-2" dir="ltr">
          {l.lines.map((line, i) => (
            <li key={i} className={`flex items-start gap-2 rounded-xl px-3 py-2 ${current === i ? "speaking-now" : ""}`}
              style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>
              <span className="font-code pt-1 text-[11px] font-bold uppercase tracking-widest" style={{ color: "var(--dim)" }}>{line.who}</span>
              <Fr fr={line.fr} fa={line.fa} className="flex-1 text-[18px]" />
              <AudioBtn text={line.fr} slow={slow} small label={`Écoute la ligne ${i + 1}`} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function ProductionBlock({ lesson, character = "sara" }: { lesson: Lesson; character?: CharId }) {
  const raw = lesson.production;
  const p = {
    speak: adaptFrFa(raw.speak, character), variant: adaptFrFa(raw.variant, character),
    write: adaptFrFa(raw.write, character), checklist: raw.checklist.map((c) => adaptFrFa(c, character)),
    model: adaptSelf(raw.model, character),
  };
  const [text, setText] = useState("");
  const [checks, setChecks] = useState<boolean[]>(p.checklist.map(() => false));
  const [modelOpen, setModelOpen] = useState(false);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-4" style={{ background: "var(--rose)" }}>
        <h4 className="flex items-center gap-2 font-extrabold"><Icon name="mic" size={19} /> <H fa="گفتن">Parler</H></h4>
        <div className="mt-2"><FrFaText t={p.speak} block className="text-[17px] leading-relaxed" /></div>
        <div className="mt-3 rounded-xl px-3 py-2" style={{ background: "var(--surface)" }}>
          <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--coral)" }}>Variante</p>
          <FrFaText t={p.variant} block className="text-[16px]" />
        </div>
      </div>
      <div>
        <h4 className="flex items-center gap-2 font-extrabold"><Icon name="pen" size={19} /> <H fa="نوشتن">Écrire</H></h4>
        <div className="mt-2"><FrFaText t={p.write} block className="text-[17px] leading-relaxed" /></div>
        <label className="mt-3 block">
          <span className="sr-only">Ton texte en français</span>
          <textarea dir="ltr" value={text} onChange={(e) => setText(e.target.value)} rows={4}
            placeholder="Écris ici en français…"
            className="font-fr w-full rounded-2xl border-2 p-4 text-left text-[18px] leading-relaxed"
            style={{ borderColor: "var(--border)", background: "var(--bg)", color: "var(--text)" }} />
        </label>
        <p data-fa={`${words} کلمه`} className="mt-1 text-sm font-bold" style={{ color: "var(--dim)" }}>{words} mots</p>
        <ul className="mt-3 space-y-2">
          {p.checklist.map((c, i) => (
            <li key={c.fr}>
              <label className="flex cursor-pointer items-start gap-2.5 font-bold">
                <input type="checkbox" checked={checks[i]} onChange={() => setChecks((s) => s.map((v, k) => (k === i ? !v : v)))}
                  className="mt-1.5 h-5 w-5 shrink-0" style={{ accentColor: "var(--teal)" }} />
                <FrFaText t={c} className="text-[16px]" />
              </label>
            </li>
          ))}
        </ul>
        <button type="button" disabled={words < 5} onClick={() => setModelOpen((o) => !o)} aria-expanded={modelOpen}
          className="mt-4 rounded-full border-2 px-5 py-2.5 font-extrabold disabled:opacity-40" style={{ borderColor: "var(--ink)" }}>
          {modelOpen ? "Cacher le modèle" : words < 5 ? "Écris d'abord, puis regarde le modèle" : "Voir le modèle"}
        </button>
        {modelOpen && (
          <div dir="ltr" className="mt-3 rounded-2xl p-4" style={{ background: "var(--sage)" }}>
            <p className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--teal-dark)" }}>Modèle</p>
            <p className="font-fr mt-1 text-left text-[18px] leading-relaxed">{p.model}</p>
            <div className="mt-2"><AudioBtn text={p.model} small label="Écoute le modèle" /></div>
          </div>
        )}
      </div>
    </div>
  );
}

const MEDIA_ICON: Record<Media["kind"], string> = { chanson: "music", "série": "film", podcast: "mic", histoire: "book" };

function MediaCard({ media, compact = false }: { media: Media; compact?: boolean }) {
  const [done, setDone] = useState<boolean[]>(media.task.map(() => false));
  return (
    <article className="flex h-full flex-col rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
      <div className="flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-extrabold text-white" style={{ background: "var(--coral-bg)" }}>
          <Icon name={MEDIA_ICON[media.kind]} size={15} /> <span data-fa={media.kindFa}>{media.kind}</span>
        </span>
        <span className="font-code text-xs font-bold" style={{ color: "var(--dim)" }} dir="ltr">{media.minutes}</span>
      </div>
      <h4 dir="ltr" className="font-display mt-3 text-left text-xl font-bold leading-snug">{media.title}</h4>
      <p dir="ltr" className="font-fr text-left text-sm font-medium" style={{ color: "var(--dim)" }}>{media.author}</p>
      <div className="mt-2"><FrFaText t={media.why} block className="text-[16px] leading-relaxed" /></div>
      <div className="mt-3">
        <H fa="دنبال این‌ها بگرد:" block className="text-sm font-extrabold"><span style={{ color: "var(--dim)" }}>Cherche ces mots :</span></H>
        <ul className="mt-1.5 flex flex-wrap gap-1.5" dir="ltr">
          {media.targets.map((t) => (
            <li key={t} className="font-fr rounded-full px-3 py-1 text-[15px] font-semibold" style={{ background: "var(--sand)" }}>{t}</li>
          ))}
        </ul>
      </div>
      {!compact && (
        <ul className="mt-3 space-y-2">
          {media.task.map((t, i) => (
            <li key={t.fr}>
              <label className="flex cursor-pointer items-start gap-2.5 font-bold">
                <input type="checkbox" checked={done[i]} onChange={() => setDone((s) => s.map((v, k) => (k === i ? !v : v)))}
                  className="mt-1.5 h-5 w-5 shrink-0" style={{ accentColor: "var(--coral)" }} />
                <FrFaText t={t} className="text-[15px]" />
              </label>
            </li>
          ))}
        </ul>
      )}
      <a href={media.url} target="_blank" rel="noreferrer"
        className="mt-4 inline-flex items-center justify-center gap-2 rounded-full px-5 py-2.5 font-extrabold text-white"
        style={{ background: "var(--ink)", color: "var(--bg)" }}>
        <span data-fa="بازکردن در منبع رسمی">Ouvrir la source</span> <Icon name="next" size={16} />
      </a>
    </article>
  );
}

/* ---------------- lesson page ---------------- */

const STEPS = [
  { id: "objectifs", fr: "Objectifs", fa: "هدف‌ها" },
  { id: "dialogue", fr: "Dialogue", fa: "گفت‌وگو" },
  { id: "vocabulaire", fr: "Vocabulaire", fa: "واژگان" },
  { id: "grammaire", fr: "Grammaire", fa: "گرامر" },
  { id: "phonetique", fr: "Phonétique", fa: "آواشناسی" },
  { id: "ecoute", fr: "Écoute", fa: "شنیدار" },
  { id: "production", fr: "Production", fa: "گفتن و نوشتن" },
  { id: "mini", fr: "Mini-station", fa: "مینی‌ایستگاه" },
  { id: "bilan", fr: "Bilan", fa: "جمع‌بندی" },
];

function LessonView({ content, unit, lesson, next, learner, onRate, onComplete, onBack, onNextLesson, onOpenMap, anchorGrammar }: {
  content: UnitContent;
  unit: Unit;
  lesson: Lesson;
  next: { content: UnitContent; lesson: Lesson } | null;
  learner: Learner;
  onRate: (id: string, known: boolean) => void;
  onComplete: (id: string) => void;
  onBack: () => void;
  onNextLesson: (id: string) => void;
  onOpenMap: (pointId: string) => void;
  anchorGrammar?: boolean;
}) {
  const [bilanAnswers, setBilanAnswers] = useState<(number | null)[]>(lesson.bilan.map(() => null));
  const [canDo, setCanDo] = useState<boolean[]>(lesson.canDo.map(() => false));
  const [activeStep, setActiveStep] = useState("objectifs");
  const done = learner.done.includes(lesson.id);
  const bilanScore = lesson.bilan.filter((q, i) => bilanAnswers[i] === q.answer).length;
  const bilanDone = bilanAnswers.every((a) => a !== null);
  const nextLesson = next?.lesson;
  const nextInSameUnit = next !== null && next.content.n === content.n;
  const media = content.media[lesson.mediaIndex] ?? content.media[0]!;

  useEffect(() => {
    setBilanAnswers(lesson.bilan.map(() => null));
    setCanDo(lesson.canDo.map(() => false));
    if (anchorGrammar) {
      setActiveStep("grammaire");
      const t = window.setTimeout(() => {
        document.getElementById("step-grammaire")?.scrollIntoView({ block: "start" });
      }, 60);
      return () => window.clearTimeout(t);
    }
    window.scrollTo({ top: 0 });
  }, [lesson.id, lesson.bilan, lesson.canDo, anchorGrammar]);

  const goStep = (id: string) => {
    setActiveStep(id);
    document.getElementById(`step-${id}`)?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-20 sm:px-6">
      <button type="button" onClick={onBack} className="mt-4 flex items-center gap-1 font-extrabold" style={{ color: "var(--teal-dark)" }}>
        <Icon name="back" size={18} /> <span data-fa={`برگشت به واحد ${content.n}`}>Retour à l'unité {content.n}</span>
      </button>

      <header className="ruled mt-3 rounded-3xl border p-5 sm:p-8" style={{ borderColor: "var(--border)", background: unit.tint }}>
        <div className="flex items-start justify-between gap-4" dir="ltr">
          <div className="text-left">
            <p className="font-code text-[11px] font-bold uppercase tracking-[0.24em]" style={{ color: "var(--teal-dark)" }}>
              Unité {content.n} · {unit.title} · Leçon {lesson.num}
            </p>
            <h2 className="font-display mt-1 text-4xl font-black leading-tight sm:text-5xl">{lesson.title}</h2>
          </div>
          <span className="font-display text-7xl font-black leading-none sm:text-8xl" style={{ color: unit.color, opacity: 0.35 }} aria-hidden="true">
            {lesson.num.split(".")[1]}
          </span>
        </div>
        <p className="mt-3 flex flex-wrap gap-2 text-sm font-bold" style={{ color: "var(--dim)" }}>
          <span data-fa={`حدود ${lesson.minutes} دقیقه`} className="rounded-full px-3 py-1" style={{ background: "var(--surface)" }}>{lesson.minutes} minutes</span>
          <span data-fa="متن درس فرانسوی است؛ نگه دار تا فارسی‌اش بیاید" className="rounded-full px-3 py-1" style={{ background: "var(--surface)" }}>Appuie longtemps pour voir le persan.</span>
          {done && <span data-fa="تمام‌شده" className="rounded-full px-3 py-1 text-white" style={{ background: "var(--teal-bg)" }}>Terminé</span>}
        </p>
      </header>

      <nav aria-label="Les étapes de la leçon" className="sticky top-2 z-30 mt-4 overflow-x-auto rounded-2xl border px-2 py-2 shadow-sm"
        style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
        <ol className="flex min-w-max items-center gap-1">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex items-center">
              <button type="button" onClick={() => goStep(s.id)} aria-current={activeStep === s.id ? "step" : undefined}
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold"
                style={activeStep === s.id
                  ? { background: "var(--teal-bg)", color: "#fff" }
                  : { color: "var(--dim)" }}>
                <span className="font-code text-xs" dir="ltr">{i + 1}</span> <span data-fa={s.fa}>{s.fr}</span>
              </button>
              {i < STEPS.length - 1 && <span className="mx-0.5 h-px w-3" style={{ background: "var(--border)" }} aria-hidden="true" />}
            </li>
          ))}
        </ol>
      </nav>

      <div className="mt-5 space-y-5">
        <Section id="step-objectifs" kicker="Objectifs" title="À la fin de la leçon, je peux…" fa="هدف‌های درس" tint="var(--sand)">
          <ol className="space-y-3">
            {lesson.objectifs.map((o, i) => (
              <li key={o.fr} className="flex items-start gap-3">
                <span className="font-display grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg font-black text-white"
                  style={{ background: "#FFD54D", color: "#17172B" }} aria-hidden="true">{i + 1}</span>
                <FrFaText t={o} className="pt-1 text-[19px] font-medium" />
              </li>
            ))}
          </ol>
        </Section>

        <Section id="step-dialogue" kicker="Dialogue d'ouverture" title="Écoute et lis" fa="گفت‌وگوی آغازین">
          <DialogueBlock lesson={lesson} />
        </Section>

        <Section id="step-vocabulaire" kicker="Vocabulaire en images" title="Les mots de la leçon" fa="واژگان تصویری و فلش‌کارت">
          <VocabGrid vocab={lesson.vocab} />
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold" style={{ color: "var(--dim)" }}>
            <span className="flex items-center gap-1.5"><GenderMark a="le" /> <span data-fa="مذکر">masculin</span></span>
            <span className="flex items-center gap-1.5"><GenderMark a="la" /> <span data-fa="مؤنث">féminin</span></span>
            <span className="flex items-center gap-1.5"><GenderMark a="l'" /> <span data-fa="قبل از حرف صدادار">avant une voyelle</span></span>
            <H fa="روی جملهٔ نمونه نگه دار تا معنی‌اش بیاید.">Appuie longtemps pour voir le persan.</H>
          </p>
          <div className="mt-6 border-t-2 border-dashed pt-5" style={{ borderColor: "var(--border)" }}>
            <Flashcards
              items={lesson.vocab.map((item) => ({ id: `core-${lesson.id}-${item.w}`, v: item }))}
              strength={learner.strength} onRate={onRate} title="Les cartes de la leçon" titleFa="تمرین فلش‌کارت همین درس" />
          </div>
        </Section>

        <Section id="step-grammaire" kicker="Grammaire" title={lesson.grammar.title.fr} fa={`گرامر: ${lesson.grammar.title.fa}`}>
          {upgradedPoints(lesson.id).length > 0
            ? <UpgradedGrammarBlock lesson={lesson} onOpenMap={onOpenMap} />
            : (<>
                <MapLinkBanner lessonId={lesson.id} onOpenMap={onOpenMap} />
                <GrammarBlock lesson={lesson} />
              </>)}
        </Section>

        <Section id="step-phonetique" kicker="Phonétique" title={lesson.phonetique.title.fr} fa={`آواشناسی: ${lesson.phonetique.title.fa}`} tint="var(--sky)">
          <PhonetiqueBlock lesson={lesson} />
        </Section>

        <Section id="step-ecoute" kicker="Compréhension orale" title="Écoute et réponds" fa="شنیدار تازه با تمرین و پاسخ">
          <ListeningBlock lesson={lesson} />
        </Section>

        <Section id="step-production" kicker="Production" title="À toi de parler et d'écrire" fa="تولید: گفتن و نوشتن">
          <ProductionBlock lesson={lesson} />
        </Section>

        <Section id="step-mini" kicker="Mini-station" title="Une pause en français" fa="مینی‌ایستگاه سرگرمی این درس" tint="var(--rose)">
          <MediaCard media={media} />
        </Section>

        <Section id="step-bilan" kicker="Bilan" title="Je vérifie" fa="جمع‌بندی و آزمون خروج" tint="var(--sage)">
          <H fa="بدون کمک جواب بده؛ این آزمون خروج درس است." block className="font-bold"><span style={{ color: "var(--dim)" }}>Réponds sans aide.</span></H>
          <div className="mt-4 space-y-3">
            {lesson.bilan.map((q, i) => (
              <fieldset key={q.q.fr} className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
                <legend className="sr-only">{q.q.fr}</legend>
                <FrFaText t={q.q} block className="text-[17px] font-medium" />
                <div className="mt-3 grid gap-2" dir="ltr">
                  {q.options.map((opt, j) => {
                    const picked = bilanAnswers[i] === j;
                    const right = j === q.answer;
                    return (
                      <button key={opt} type="button" aria-pressed={picked}
                        onClick={() => setBilanAnswers((a) => a.map((v, k) => (k === i ? j : v)))}
                        className="font-fr rounded-xl border-2 px-4 py-2.5 text-left text-[17px] font-medium"
                        style={{
                          borderColor: bilanAnswers[i] !== null && right ? "var(--teal)" : picked ? "var(--coral)" : "var(--border)",
                          background: bilanAnswers[i] !== null && right ? "var(--ok-bg)" : picked ? "var(--bad-bg)" : "var(--surface)",
                          color: bilanAnswers[i] !== null && right ? "var(--ok-fg)" : picked ? "var(--bad-fg)" : "var(--text)",
                        }}>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
          {bilanDone && (
            <p role="status" className="mt-4 text-lg font-extrabold" style={{ color: bilanScore === lesson.bilan.length ? "var(--teal)" : "var(--coral)" }}>
              <H fa={bilanScore === lesson.bilan.length ? "هر سه درست! آمادهٔ درس بعدی هستی." : `${bilanScore} از ${lesson.bilan.length} درست شد؛ بخش‌های اشتباه را یک بار دیگر ببین.`}>
                {bilanScore === lesson.bilan.length
                  ? "Trois sur trois ! Tu es prêt pour la prochaine leçon."
                  : `${bilanScore}/${lesson.bilan.length} — regarde encore les erreurs.`}
              </H>
            </p>
          )}
          <ul className="mt-5 space-y-2">
            {lesson.canDo.map((c, i) => (
              <li key={c.fr}>
                <label className="flex cursor-pointer items-start gap-2.5 font-bold">
                  <input type="checkbox" checked={canDo[i]} onChange={() => setCanDo((s) => s.map((v, k) => (k === i ? !v : v)))}
                    className="mt-1.5 h-5 w-5 shrink-0" style={{ accentColor: "var(--teal)" }} />
                  <FrFaText t={c} className="text-[16px]" />
                </label>
              </li>
            ))}
          </ul>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" disabled={!bilanDone} onClick={() => onComplete(lesson.id)}
              className="rounded-full px-6 py-3 text-lg font-extrabold text-white disabled:opacity-40" style={{ background: "var(--teal-bg)" }}>
              {done ? "Leçon terminée" : "J'ai fini la leçon"}
            </button>
            {nextLesson && nextInSameUnit && (
              <button type="button" onClick={() => onNextLesson(nextLesson.id)}
                className="rounded-full border-2 px-6 py-3 text-lg font-extrabold" style={{ borderColor: "var(--ink)" }}>
                <span data-fa="درس بعدی">Leçon suivante :</span> <span dir="ltr" className="font-fr">{nextLesson.num} {nextLesson.title}</span>
              </button>
            )}
            {nextLesson && !nextInSameUnit && (
              <>
                <button type="button" onClick={onBack}
                  className="rounded-full border-2 px-6 py-3 text-lg font-extrabold" style={{ borderColor: "var(--ink)" }}>
                  <span data-fa={`برگشت به واحد ${content.n}: پروژه و bilan`}>Retour à l'unité {content.n} : projet et bilan</span>
                </button>
                <button type="button" onClick={() => onNextLesson(nextLesson.id)}
                  className="rounded-full border-2 px-6 py-3 text-lg font-extrabold" style={{ borderColor: "var(--ink)" }}>
                  <span data-fa="واحد بعدی">Unité suivante, leçon</span> <span dir="ltr" className="font-fr">{nextLesson.num} {nextLesson.title}</span>
                </button>
              </>
            )}
            {!nextLesson && (
              <button type="button" onClick={onBack}
                className="rounded-full border-2 px-6 py-3 text-lg font-extrabold" style={{ borderColor: "var(--ink)" }}>
                <span data-fa={`برگشت به واحد ${content.n}: پروژه و bilan نهایی`}>Retour à l'unité {content.n} : projet et bilan final</span>
              </button>
            )}
          </div>
        </Section>
      </div>
    </main>
  );
}

/* ---------------- deck page ---------------- */

function DeckView({ content, unit, learner, onRate, onBack, ...slim }: {
  content: UnitContent;
  unit: Unit;
  learner: Learner;
  onRate: (id: string, known: boolean) => void;
  onBack: () => void;
} & SlimProps) {
  const col = CITY[content.n]!;
  const [group, setGroup] = useState<string>("__all__");
  const items = content.deck.filter((w) => group === "__all__" || w.group === group)
    .map((w) => ({ id: w.id, v: w as Vocab }));
  const known = content.deck.filter((w) => (learner.strength[w.id] ?? 0) > 0).length;
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-20 sm:px-6" style={{ color: "var(--ink)" }}>
      <SlimBar color={col.color} on={col.on} titleFr="Les mots" titleFa="واژه‌های واحد"
        onBack={onBack} backLabel={`Retour à l'unité ${content.n}`} slim={slim} />
      <header className="mt-4 rounded-[32px] p-5 shadow-lg sm:p-8" style={{ background: col.color, color: col.on }}>
        <p dir="ltr" className="font-baloo text-left text-lg font-bold">Unité {content.n} · {unit.title} · Cartes de vocabulaire</p>
        <h2 dir="ltr" className="font-baloo mt-1 text-left text-4xl font-extrabold sm:text-5xl">Les mots de l'unité</h2>
        <p className="mt-2 font-bold">
          <H fa={`${content.deck.length} واژهٔ گستردهٔ واحد ${content.n} (${content.deckFa})، گروه‌بندی‌شده. کلمه‌های ضعیف اول می‌آیند و همان‌ها در مرور برمی‌گردند. تا حالا ${known} واژه را بلد بوده‌ای.`}>
            {content.deck.length} mots pour l'unité {content.n}. Les mots difficiles viennent d'abord. Tu sais déjà {known} mots.
          </H>
        </p>
      </header>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="Groupes de mots">
        {["__all__", ...content.deckGroups].map((g) => (
          <button key={g} type="button" onClick={() => setGroup(g)} aria-pressed={group === g}
            className="rounded-full border-2 px-4 py-2 font-extrabold"
            style={group === g
              ? { background: col.color, borderColor: col.color, color: col.on }
              : { borderColor: "var(--line)", color: "var(--dim)", background: "var(--card)" }}>
            {g === "__all__" ? <span data-fa="همهٔ گروه‌ها">Tous les groupes</span> : <span dir="ltr" className="font-fr">{g}</span>}
          </button>
        ))}
      </div>
      <section className="mt-5 rounded-[28px] border-[3px] bg-white p-4 sm:p-6" style={{ borderColor: "var(--line)" }} aria-label="Les cartes de l'unité">
        <Flashcards key={group} items={items} strength={learner.strength} onRate={onRate} character={slim.character}
          title={group === "__all__" ? "Tous les mots de l'unité" : group}
          titleFa={group === "__all__" ? "همهٔ واژه‌های واحد" : `گروه ${group}`} />
      </section>
      <section className="mt-5" aria-label="Tous les mots">
        <h3 className="text-xl font-extrabold"><H fa="همهٔ واژه‌ها در یک نگاه">Tous les mots</H></h3>
        <div className="mt-3"><VocabGrid vocab={content.deck} /></div>
      </section>
    </main>
  );
}

/* ---------------- unit page ---------------- */

function UnitView({ content, unit, learner, onOpenLesson, onOpenDeck, onBack, onProjet, onUnitBilan, ...slim }: {
  content: UnitContent;
  unit: Unit;
  learner: Learner;
  onOpenLesson: (id: string) => void;
  onOpenDeck: () => void;
  onBack: () => void;
  onProjet: (done: boolean) => void;
  onUnitBilan: (score: number) => void;
} & SlimProps) {
  const col = CITY[content.n]!;
  const [answers, setAnswers] = useState<(number | null)[]>(content.bilan.map(() => null));
  const [projetSteps, setProjetSteps] = useState<boolean[]>(content.projet.steps.map(() => false));
  const score = content.bilan.filter((q, i) => answers[i] === q.answer).length;
  const allAnswered = answers.every((a) => a !== null);
  const doneCount = content.lessons.filter((l) => learner.done.includes(l.id)).length;
  const known = content.deck.filter((w) => (learner.strength[w.id] ?? 0) > 0).length;
  const projetDone = learner.projet[String(content.n)] === true;
  const savedBilan = learner.unitBilan[String(content.n)];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-20 sm:px-6" style={{ color: "var(--ink)" }}>
      <SlimBar color={col.color} on={col.on} titleFr={`Unité ${content.n} · ${unit.title}`} titleFa={unit.fa}
        onBack={onBack} backLabel="Retour au voyage" slim={slim} />
      <header className="mt-4 overflow-hidden rounded-[32px] shadow-lg" style={{ background: col.color, color: col.on }}>
        <div className="flex items-start justify-between gap-4 p-5 sm:p-8" dir="ltr">
          <div className="text-left">
            <p className="font-baloo text-lg font-bold">Unité {content.n}</p>
            <h2 className="font-baloo mt-1 text-4xl font-extrabold leading-none sm:text-6xl">{unit.title}</h2>
            <div className="mt-3 max-w-xl">
              <FrFaText t={unit.goal} className="text-[19px] font-medium" />
            </div>
          </div>
          <span className="font-baloo text-[110px] font-extrabold leading-none sm:text-[150px]" style={{ color: col.on, opacity: 0.28 }} aria-hidden="true">{content.n}</span>
        </div>
        <div className="flex flex-wrap gap-2 px-5 pb-5 sm:px-8">
          <span data-fa={`${doneCount} از ${content.lessons.length} درس تمام شده`} className="rounded-full px-3 py-1 text-sm font-extrabold" style={{ background: "var(--card)", color: "var(--ink)" }}>{doneCount}/{content.lessons.length} leçons</span>
          <span data-fa={`${known} از ${content.deck.length} واژه بلدی`} className="rounded-full px-3 py-1 text-sm font-extrabold" style={{ background: "var(--card)", color: "var(--ink)" }}>{known}/{content.deck.length} mots</span>
          {projetDone && (
            <span data-fa="پروژه انجام شده" className="rounded-full px-3 py-1 text-sm font-extrabold text-white" style={{ background: "var(--coral-bg)" }}>Projet fait</span>
          )}
          {savedBilan !== undefined && (
            <span data-fa={`bilan واحد: ${savedBilan} از ${content.bilan.length}`} className="rounded-full px-3 py-1 text-sm font-extrabold text-white" style={{ background: "var(--teal-bg)" }}>
              Bilan : {savedBilan}/{content.bilan.length}
            </span>
          )}
        </div>
      </header>

      <section aria-label="Les leçons de l'unité" className="mt-6">
        <h3 className="text-2xl font-extrabold"><H fa="چهار درس واحد">4 leçons + projet + bilan</H></h3>
        <ol className="mt-4 space-y-3">
          {content.lessons.map((lesson) => {
            const done = learner.done.includes(lesson.id);
            return (
              <li key={lesson.id}>
                <button type="button" onClick={() => onOpenLesson(lesson.id)}
                  aria-label={`Leçon ${lesson.num} : ${lesson.title}${done ? ", terminée" : ""}`} data-fa={lesson.fa}
                  className="flex w-full items-center gap-4 rounded-2xl border p-4 text-left sm:p-5"
                  style={{ borderColor: done ? "#00A676" : "var(--line)", background: "var(--card)" }}>
                  <span className="font-baloo grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl font-extrabold"
                    style={{ background: done ? "#00A676" : col.color, color: done ? "#FFFFFF" : col.on }} aria-hidden="true">
                    {done ? <Icon name="check" size={26} /> : lesson.num.split(".")[1]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span dir="ltr" className="font-baloo block text-left text-2xl font-bold leading-tight">
                      <span className="font-code text-sm font-bold" style={{ color: "var(--dim)" }}>{lesson.num}</span> {lesson.title}
                    </span>
                    <span data-fa={`${lesson.fa} · حدود ${lesson.minutes} دقیقه`} className="mt-0.5 block font-bold" style={{ color: "var(--dim)" }}>
                      {lesson.minutes} minutes · dialogue, mots, grammaire, écoute
                    </span>
                  </span>
                  <Icon name="next" size={22} />
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-label="Les cartes de l'unité" className="mt-6 rounded-[28px] border-[3px] bg-white p-5 sm:p-6" style={{ borderColor: col.color }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <h3 dir="ltr" className="font-baloo text-left text-3xl font-bold">Les mots de l'unité</h3>
            <H fa={`${content.deck.length} فلش‌کارت گسترده‌تر از درس‌ها: ${content.deckFa}. مرور بر اساس ضعف توست.`} block className="mt-1 font-bold">
              <span style={{ color: "var(--dim)" }}>{content.deck.length} cartes. Les mots difficiles reviennent d'abord.</span>
            </H>
          </div>
          <button type="button" onClick={onOpenDeck}
            className="flex items-center gap-2 rounded-full px-6 py-3 text-lg font-extrabold" style={{ background: col.color, color: col.on }}>
            <Icon name="cards" size={20} /> <span data-fa="تمرین فلش‌کارت">Pratiquer les cartes</span>
          </button>
        </div>
      </section>

      <section aria-label="Mini-stations" className="mt-8">
        <h3 className="text-2xl font-extrabold"><H fa="مینی‌ایستگاه‌ها">Mini-stations</H> <span dir="ltr" className="font-fr text-base font-semibold" style={{ color: "var(--dim)" }}>musique · série · podcast · histoire</span></h3>
        <H fa="سرگرمی، ولی وصل به همین درس‌ها؛ هر کدام مأموریت کوچک خودش را دارد." block className="mt-1 font-bold"><span style={{ color: "var(--dim)" }}>Du plaisir, avec une petite mission pour chaque leçon.</span></H>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {content.media.map((m) => <MediaCard key={m.title} media={m} />)}
        </div>
      </section>

      <section aria-label="Culture" className="mt-8 rounded-[28px] border-[3px] bg-white p-5 sm:p-6" style={{ borderColor: "var(--line)" }}>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: "var(--coral)" }}>Culture</p>
        <h3 dir="ltr" className="font-baloo mt-1 text-left text-3xl font-bold">{content.culture.title.fr}</h3>
        <H fa={`${content.culture.title.fa} — روی هر پاراگراف نگه دار تا فارسی‌اش بیاید.`} block className="font-bold"><span style={{ color: "var(--dim)" }}>Appuie longtemps pour voir le persan.</span></H>
        <div className="mt-4 space-y-3">
          {content.culture.body.map((p) => <FrFaText key={p.fr} t={p} block className="text-[18px] leading-relaxed" />)}
        </div>
      </section>

      <section aria-label="Projet de l'unité" className="mt-6 rounded-[28px] border-[3px] bg-white p-5 sm:p-6" style={{ borderColor: "var(--line)" }}>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: "var(--coral)" }}>Projet</p>
        <h3 dir="ltr" className="font-baloo mt-1 text-left text-3xl font-bold">{content.projet.title.fr}</h3>
        <ol className="mt-4 space-y-3">
          {content.projet.steps.map((s, i) => (
            <li key={s.fr}>
              <label className="flex cursor-pointer items-start gap-3 font-bold">
                <input type="checkbox" checked={projetSteps[i]} onChange={() => setProjetSteps((v) => v.map((x, k) => (k === i ? !x : x)))}
                  className="mt-1.5 h-5 w-5 shrink-0" style={{ accentColor: "var(--coral)" }} />
                <FrFaText t={s} className="text-[17px]" />
              </label>
            </li>
          ))}
        </ol>
        <button type="button" onClick={() => onProjet(!projetDone)} aria-pressed={projetDone}
          className="mt-5 rounded-full px-6 py-3 font-extrabold text-white" style={{ background: projetDone ? "var(--teal)" : "var(--coral)" }}>
          {projetDone ? "Projet fait" : "Je l'ai fait"}
        </button>
      </section>

      <section aria-label="Bilan de l'unité" className="mt-6 rounded-[28px] border-[3px] bg-white p-5 sm:p-6" style={{ borderColor: col.color }}>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: "var(--teal-dark)" }}>Bilan · DELF A1 style</p>
        <h3 dir="ltr" className="font-baloo mt-1 text-left text-3xl font-bold">Bilan de l'unité {content.n}</h3>
        <H fa="شش سؤال از هر چهار درس، بدون کمک." block className="font-bold"><span style={{ color: "var(--dim)" }}>Six questions, sans aide.</span></H>
        <div className="mt-4 space-y-3">
          {content.bilan.map((q, i) => (
            <fieldset key={q.q.fr} className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
              <legend className="sr-only">{q.q.fr}</legend>
              <FrFaText t={q.q} block className="text-[17px] font-medium" />
              <div className="mt-3 grid gap-2 sm:grid-cols-3" dir="ltr">
                {q.options.map((opt, j) => {
                  const picked = answers[i] === j;
                  const right = j === q.answer;
                  return (
                    <button key={opt} type="button" aria-pressed={picked}
                      onClick={() => setAnswers((a) => a.map((v, k) => (k === i ? j : v)))}
                      className="font-fr rounded-xl border-2 px-4 py-2.5 text-left text-[16px] font-medium"
                      style={{
                        borderColor: answers[i] !== null && right ? "var(--teal)" : picked ? "var(--coral)" : "var(--border)",
                        background: answers[i] !== null && right ? "var(--ok-bg)" : picked ? "var(--bad-bg)" : "var(--surface)",
                        color: answers[i] !== null && right ? "var(--ok-fg)" : picked ? "var(--bad-fg)" : "var(--text)",
                      }}>
                      {opt}
                    </button>
                  );
                })}
              </div>
              {answers[i] !== null && (
                <WhyFeedback ok={answers[i] === q.answer} whyFa={q.why} />
              )}
            </fieldset>
          ))}
        </div>
        {allAnswered && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <p role="status" className="text-lg font-extrabold">
              <H fa={`نتیجه: ${score} از ${content.bilan.length}`}>
                Résultat : {score}/{content.bilan.length}
                {score === content.bilan.length ? (content.n === 10 ? " — parfait ! Tu es prêt pour le DELF A1." : ` — parfait ! L'unité ${content.n + 1} t'attend.`) : score >= 4 ? " — très bien ; regarde tes erreurs." : " — regarde encore les leçons."}
              </H>
            </p>
            <button type="button" onClick={() => onUnitBilan(score)}
              className="rounded-full px-5 py-2.5 font-extrabold text-white" style={{ background: "var(--teal-bg)" }}>
              <span data-fa="ثبت نتیجه">Enregistrer le résultat</span>
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

/* ---------------- home / sommaire ---------------- */

/* ---------------- redesign sample: characters, cities, lesson 0.1 ---------------- */

const CITY: { color: string; on: string; icon: string }[] = [
  { color: "#3D5AFE", on: "#FFFFFF", icon: "letter" },
  { color: "#FF5A4E", on: "#17172B", icon: "hand" },
  { color: "#00A676", on: "#17172B", icon: "family" },
  { color: "#FFB000", on: "#17172B", icon: "croissant" },
  { color: "#8E5CF7", on: "#17172B", icon: "city" },
  { color: "#EC4899", on: "#17172B", icon: "dress" },
  { color: "#0EA5E9", on: "#17172B", icon: "sun" },
  { color: "#F97316", on: "#17172B", icon: "house" },
  { color: "#22C55E", on: "#17172B", icon: "heart" },
  { color: "#06B6D4", on: "#17172B", icon: "plane" },
  { color: "#6366F1", on: "#FFFFFF", icon: "briefcase" },
];
const INK = "#17172B";

const CHARACTERS: {
  id: CharId; name: string; fa: string; gender: "f" | "m";
  skin: string; hair: string; hairStyle: "long" | "curly" | "short" | "blond";
  top: string; pants: string; beard?: boolean;
}[] = [
  { id: "sara", name: "Sara", fa: "سارا", gender: "f", skin: "#F2C29B", hair: "#3B2314", hairStyle: "long", top: "#FF5A4E", pants: "#3D5AFE" },
  { id: "lina", name: "Lina", fa: "لینا", gender: "f", skin: "#C68642", hair: "#17172B", hairStyle: "curly", top: "#8E5CF7", pants: "#EC4899" },
  { id: "nima", name: "Nima", fa: "نیما", gender: "m", skin: "#E8B08A", hair: "#241A12", hairStyle: "short", top: "#00A676", pants: "#17172B", beard: true },
  { id: "hugo", name: "Hugo", fa: "هوگو", gender: "m", skin: "#FFDDBB", hair: "#E9B44C", hairStyle: "blond", top: "#3D5AFE", pants: "#F97316" },
];
const charOf = (id?: string) => CHARACTERS.find((c) => c.id === id) ?? CHARACTERS[0]!;

/* Original flat SVG travellers, one consistent style. Each character keeps a
   distinct face, hair, outfit and accessories; each mood is a true pose change
   (wave / hand-to-chin / jump with arms up / shrug), not a mouth swap. */
function Traveller({ id, mood = "hello", size = 120 }: { id: CharId; mood?: Mood; size?: number }) {
  const c = charOf(id);
  const sleeve = (d: string) => (
    <path d={d} fill="none" stroke={c.top} strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
  );
  const hand = (x: number, y: number) => <circle cx={x} cy={y} r="7" fill={c.skin} stroke={INK} strokeWidth="2" />;
  const arms =
    mood === "hello" ? <>{sleeve("M43 88 L25 110")}{hand(23, 112)}{sleeve("M77 88 L97 54")}{hand(99, 50)}
      <path d="M92 38 q8 -6 14 -2 M90 30 q12 -8 22 -2" fill="none" stroke={INK} strokeWidth="2.6" strokeLinecap="round" opacity="0.55" /></>
    : mood === "happy" ? <>{sleeve("M43 88 L20 58")}{hand(18, 54)}{sleeve("M77 88 L100 58")}{hand(102, 54)}
      <path d="M12 34 l2.4 6 6 2.4 -6 2.4 -2.4 6 -2.4 -6 -6 -2.4 6 -2.4z M106 26 l2 5 5 2 -5 2 -2 5 -2 -5 -5 -2 5 -2z" fill="#FFB000" /></>
    : mood === "thinking" ? <>{sleeve("M43 90 L68 104")}{hand(70, 104)}{sleeve("M77 88 L86 106 L69 72")}{hand(67, 69)}</>
    : <>{sleeve("M43 90 L19 98")}{hand(16, 97)}{sleeve("M77 90 L101 98")}{hand(104, 97)}</>;
  const legs = mood === "happy" ? (<>
      <path d="M52 110 L38 128" stroke={c.pants} strokeWidth="13" strokeLinecap="round" />
      <path d="M68 110 L82 128" stroke={c.pants} strokeWidth="13" strokeLinecap="round" />
      <ellipse cx="34" cy="132" rx="10" ry="5.5" fill={INK} transform="rotate(-24 34 132)" />
      <ellipse cx="86" cy="132" rx="10" ry="5.5" fill={INK} transform="rotate(24 86 132)" />
    </>) : (<>
      <rect x="44" y="108" width="13" height="30" rx="6" fill={c.pants} />
      <rect x="63" y="108" width="13" height="30" rx="6" fill={c.pants} />
      <ellipse cx="48" cy="141" rx="10.5" ry="5.5" fill={INK} transform={mood === "oops" ? "rotate(14 48 141)" : undefined} />
      <ellipse cx="72" cy="141" rx="10.5" ry="5.5" fill={INK} transform={mood === "oops" ? "rotate(-14 72 141)" : undefined} />
    </>);
  const torso =
    c.id === "sara" ? (<>
      <path d="M43 78 h34 l9 38 q-26 8 -52 0z" fill={c.top} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M52 78 l8 10 l8 -10z" fill="#FFFFFF" />
      <rect x="39" y="97" width="42" height="7" rx="3.5" fill="#FFB000" />
      <circle cx="50" cy="112" r="2.6" fill="#FFFFFF" opacity="0.9" /><circle cx="66" cy="114" r="2.6" fill="#FFFFFF" opacity="0.9" />
    </>)
    : c.id === "lina" ? (<>
      <rect x="40" y="76" width="40" height="30" rx="12" fill={c.top} stroke={INK} strokeWidth="2.5" />
      <path d="M60 84 l2.6 5.4 5.9.8 -4.3 4.1 1 5.8 -5.2 -2.8 -5.2 2.8 1 -5.8 -4.3 -4.1 5.9 -.8z" fill="#FFFFFF" />
      <path d="M41 104 h38 l8 19 q-27 7 -54 0z" fill={c.pants} stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
    </>)
    : c.id === "nima" ? (<>
      <rect x="38" y="76" width="44" height="40" rx="14" fill={c.top} stroke={INK} strokeWidth="2.5" />
      <path d="M38 90 h44 M38 100 h44" stroke="#FFFFFF" strokeWidth="4.5" opacity="0.85" />
      <path d="M52 76 l8 9 l8 -9z" fill="#0B5A54" />
    </>)
    : (<>
      <path d="M40 80 a20 14 0 0 1 40 0 l0 6 h-40z" fill="#2E4BDB" />
      <rect x="38" y="76" width="44" height="40" rx="14" fill={c.top} stroke={INK} strokeWidth="2.5" />
      <path d="M54 82 v10 M66 82 v10" stroke="#FFFFFF" strokeWidth="3.4" strokeLinecap="round" />
      <circle cx="54" cy="94" r="2.6" fill="#FFB000" /><circle cx="66" cy="94" r="2.6" fill="#FFB000" />
      <rect x="47" y="101" width="26" height="13" rx="5" fill="#2E4BDB" stroke={INK} strokeWidth="2" />
    </>);
  const hairBack =
    c.hairStyle === "long" ? (<>
      <path d="M35 42 q-6 46 4 66 l13 0 q-7 -34 -5 -58z M85 42 q6 46 -4 66 l-13 0 q7 -34 5 -58z" fill={c.hair} />
      <g fill={c.hair}><circle cx="88" cy="66" r="7" /><circle cx="91" cy="80" r="6.4" /><circle cx="93" cy="93" r="5.8" /></g>
      <circle cx="94" cy="103" r="4" fill="#FFB000" />
    </>)
    : c.hairStyle === "curly" ? (
      <g fill={c.hair}>
        <circle cx="36" cy="40" r="14" /><circle cx="84" cy="40" r="14" />
        <circle cx="33" cy="58" r="11" /><circle cx="87" cy="58" r="11" />
        <circle cx="40" cy="72" r="8" /><circle cx="80" cy="72" r="8" />
      </g>
    ) : null;
  const hairTop =
    c.hairStyle === "curly" ? (
      <g fill={c.hair}>
        <circle cx="43" cy="29" r="13" /><circle cx="60" cy="23" r="14.5" /><circle cx="77" cy="29" r="13" />
        <circle cx="51" cy="34" r="10" /><circle cx="69" cy="34" r="10" />
      </g>
    )
    : c.hairStyle === "long" ? (<>
      <path d="M35 47 q1 -27 25 -27 q24 0 25 27 q-13 -14 -25 -14 q-12 0 -25 14z" fill={c.hair} />
      <g transform="translate(42 29)"><circle cx="0" cy="-5" r="4.4" fill="#EC4899" /><circle cx="5" cy="0" r="4.4" fill="#EC4899" /><circle cx="0" cy="5" r="4.4" fill="#EC4899" /><circle cx="-5" cy="0" r="4.4" fill="#EC4899" /><circle cx="0" cy="0" r="3.4" fill="#FFB000" /></g>
    </>)
    : c.id === "hugo" ? (<>
      <path d="M36 46 q2 -25 24 -25 q22 0 24 25 q-12 -12 -24 -12 q-12 0 -24 12z" fill={c.hair} />
      <path d="M40 34 a21 15 0 0 1 40 0z" fill="#FFB000" stroke={INK} strokeWidth="2.5" />
      <path d="M40 34 q-14 1 -19 8 q10 4 20 1z" fill="#F97316" stroke={INK} strokeWidth="2.5" strokeLinejoin="round" />
      <circle cx="60" cy="19" r="3.6" fill="#FF5A4E" stroke={INK} strokeWidth="2" />
    </>)
    : <path d="M36 45 q2 -25 24 -25 q22 0 24 25 q-12 -12 -24 -12 q-12 0 -24 12z" fill={c.hair} />;
  const brows =
    mood === "hello" ? <path d="M43 41 q7 -5 14 -2 M63 39 q7 -3 14 2" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    : mood === "thinking" ? <path d="M43 38 q7 -5 14 -2 M64 43 h13" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    : mood === "oops" ? <path d="M43 40 l13 5 M77 40 l-13 5" fill="none" stroke={INK} strokeWidth="3" strokeLinecap="round" />
    : null;
  const eyes =
    mood === "happy" ? <path d="M44 51 q6 -7 12 0 M64 51 q6 -7 12 0" fill="none" stroke={INK} strokeWidth="3.4" strokeLinecap="round" />
    : mood === "thinking" ? <><circle cx="54" cy="48" r="3.4" fill={INK} /><circle cx="72" cy="48" r="3.4" fill={INK} /></>
    : <><circle cx="50" cy="50" r="3.6" fill={INK} /><circle cx="70" cy="50" r="3.6" fill={INK} />
        <circle cx="51.4" cy="48.6" r="1.2" fill="#FFFFFF" /><circle cx="71.4" cy="48.6" r="1.2" fill="#FFFFFF" /></>;
  const mouth =
    mood === "happy" ? (<>
      <path d="M48 59 q12 15 24 0 q-12 5 -24 0z" fill="#8A3B2E" />
      <path d="M54 67 q6 4 12 0 q-2 5 -6 5 q-4 0 -6 -5z" fill="#FF8FA3" />
    </>)
    : mood === "hello" ? <path d="M49 59 q11 11 22 0 q-11 4 -22 0z" fill="#8A3B2E" />
    : mood === "thinking" ? <path d="M54 65 q6 -3 11 1" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />
    : <path d="M50 66 q4 -4 8 0 q4 4 8 0 q3 -3 5 -1" fill="none" stroke={INK} strokeWidth="3.2" strokeLinecap="round" />;
  const bodyTilt = mood === "happy" ? "translate(0 -7)" : mood === "oops" ? "translate(0 3)" : mood === "thinking" ? "rotate(2 60 100)" : "rotate(-2 60 100)";
  const headTilt = mood === "thinking" ? "rotate(6 60 52)" : mood === "oops" ? "rotate(-5 60 52)" : mood === "happy" ? "rotate(-3 60 52)" : "rotate(3 60 52)";
  return (
    <svg width={size} height={size * 1.25} viewBox="0 0 120 150" role="img"
      aria-label={`${c.name} — ${mood}`} className="shrink-0">
      <ellipse cx="60" cy="145" rx={mood === "happy" ? 22 : 30} ry="5" fill={INK} opacity="0.13" />
      <g transform={bodyTilt}>
        {hairBack}
        {legs}
        {torso}
        {arms}
        <g transform={headTilt}>
          <circle cx="36" cy="52" r="6" fill={c.skin} />
          <circle cx="84" cy="52" r="6" fill={c.skin} />
          {c.id === "sara" && <><circle cx="35" cy="61" r="3.4" fill="#FFB000" stroke={INK} strokeWidth="1.6" /><circle cx="85" cy="61" r="3.4" fill="#FFB000" stroke={INK} strokeWidth="1.6" /></>}
          {c.id === "lina" && <g fill="none" stroke="#FFB000" strokeWidth="2.6"><circle cx="34" cy="63" r="5" /><circle cx="86" cy="63" r="5" /></g>}
          <circle cx="60" cy="50" r="24" fill={c.skin} />
          {c.beard && <path d="M41 54 q1 22 19 22 q18 0 19 -22 q-9 9 -19 9 q-10 0 -19 -9z" fill={c.hair} opacity="0.92" />}
          {hairTop}
          {brows}
          {eyes}
          {c.id === "nima" && (
            <g fill="none" stroke={INK} strokeWidth="2.8">
              <rect x="40" y="42" width="17" height="15" rx="6" /><rect x="63" y="42" width="17" height="15" rx="6" />
              <path d="M57 48 h6 M40 47 l-5 -2 M80 47 l5 -2" />
            </g>
          )}
          <path d="M60 54 q3 4 0 7" fill="none" stroke={INK} strokeWidth="2.2" strokeLinecap="round" opacity="0.55" />
          {(c.id === "lina" || c.id === "hugo") && (
            <g fill={INK} opacity="0.45">
              <circle cx="45" cy="58" r="1.3" /><circle cx="50" cy="60" r="1.3" /><circle cx="70" cy="60" r="1.3" /><circle cx="75" cy="58" r="1.3" />
            </g>
          )}
          {mouth}
          {(mood === "happy" || mood === "hello") && <>
            <circle cx="42" cy="59" r="5" fill="#FF9D8A" opacity="0.85" />
            <circle cx="78" cy="59" r="5" fill="#FF9D8A" opacity="0.85" />
          </>}
        </g>
        {mood === "oops" && <path d="M94 30 q8 11 0 17 q-8 -6 0 -17" fill="#0EA5E9" stroke={INK} strokeWidth="2" />}
        {mood === "thinking" && (
          <g>
            <circle cx="98" cy="22" r="12.5" fill="#FFFFFF" stroke={INK} strokeWidth="2.5" />
            <circle cx="86" cy="36" r="3.4" fill="#FFFFFF" stroke={INK} strokeWidth="2" />
            <text x="98" y="29" textAnchor="middle" fontSize="17" fontWeight="800" fill={INK} fontFamily="'Baloo 2',sans-serif">?</text>
          </g>
        )}
      </g>
    </svg>
  );
}

/* Reusable full-width lesson-intro scene: classroom or city background in the
   unit colour world, traveller in front, title on a readable white panel.
   Later lessons reuse this with their own variant/colour. */
function IntroScene({ color, variant, character, mood, kicker, title, subtitle, quote, quoteFa }: {
  color: string;
  variant: SceneVariant;
  character: CharId;
  mood: Mood;
  kicker: string;
  title: string;
  subtitle: string;
  quote: string;
  quoteFa: string;
}) {
  const baloo = "'Baloo 2','Vazirmatn',sans-serif";
  return (
    <div className="overflow-hidden rounded-[32px] shadow-lg" style={{ background: color }}>
      <div className="relative">
        <svg viewBox="0 0 800 400" preserveAspectRatio="xMidYMid slice" className="block h-[248px] w-full sm:h-[340px]"
          role="img" aria-label={variant === "classroom" ? "La classe" : "La ville de cette unité"}>
          {variant === "classroom" ? (<>
            <rect width="800" height="400" fill={color} />
            <rect y="318" width="800" height="82" fill="#17172B" opacity="0.22" />
            <path d="M0 26 Q200 66 400 30 Q600 -4 800 34" fill="none" stroke="#FFFFFF" strokeWidth="4" opacity="0.8" />
            {["#FF5A4E", "#FFB000", "#00A676", "#EC4899", "#8E5CF7", "#0EA5E9", "#F97316", "#FF5A4E", "#FFB000", "#00A676"].map((f, i) => (
              <path key={i} d={`M${36 + i * 78} ${34 + Math.sin(i * 1.4) * 10} l34 4 l-15 34z`} fill={f} />
            ))}
            <rect x="196" y="86" width="360" height="196" rx="16" fill="#14532D" stroke="#8A5A2B" strokeWidth="12" />
            <text x="248" y="172" fontSize="76" fontWeight="800" fill="#FFFFFF" fontFamily={baloo}>A</text>
            <text x="330" y="172" fontSize="76" fontWeight="800" fill="#FFE9A8" fontFamily={baloo}>B</text>
            <text x="412" y="172" fontSize="76" fontWeight="800" fill="#FFFFFF" fontFamily={baloo}>é</text>
            <path d="M232 214 c60 -12 120 8 180 -4 M232 244 h170" fill="none" stroke="#FFFFFF" strokeWidth="7" strokeLinecap="round" opacity="0.7" />
            <rect x="596" y="84" width="150" height="196" rx="14" fill="#BFE3FF" stroke="#FFFFFF" strokeWidth="10" />
            <path d="M671 84 v196 M596 182 h150" stroke="#FFFFFF" strokeWidth="8" />
            <circle cx="716" cy="122" r="24" fill="#FFB000" />
            <path d="M596 280 l40 -52 l34 34 l30 -44 l46 62z" fill="#2E4BDB" opacity="0.75" />
            <circle cx="116" cy="130" r="42" fill="#FFFFFF" stroke="#17172B" strokeWidth="7" />
            <path d="M116 130 v-26 M116 130 l18 12" stroke="#17172B" strokeWidth="7" strokeLinecap="round" />
            <rect x="52" y="216" width="86" height="118" rx="10" fill="#F97316" stroke="#17172B" strokeWidth="5" />
            <circle cx="122" cy="278" r="6" fill="#FFFFFF" />
            <g fill="#17172B" opacity="0.38">
              <path d="M250 400 v-44 h110 v44z M470 400 v-44 h110 v44z" />
            </g>
            <g><rect x="286" y="330" width="52" height="12" rx="5" fill="#FFB000" /><rect x="506" y="330" width="52" height="12" rx="5" fill="#FF5A4E" /></g>
            <path d="M700 400 q-6 -52 22 -78 M722 322 q26 -6 34 16 q-24 10 -34 -16 M722 322 q-28 -12 -40 8 q22 14 40 -8" fill="none" stroke="#00A676" strokeWidth="9" strokeLinecap="round" />
            <path d="M684 400 h76 l-10 -44 h-56z" fill="#EC4899" />
          </>) : (<>
            <rect width="800" height="400" fill={color} />
            <circle cx="690" cy="78" r="44" fill="#FFB000" />
            <g fill="#FFFFFF" opacity="0.92">
              <ellipse cx="150" cy="72" rx="72" ry="26" /><ellipse cx="420" cy="52" rx="58" ry="20" />
            </g>
            {([[30, 150, 120, "#2E4BDB"], [160, 104, 104, "#17172B"], [276, 176, 92, "#8E5CF7"], [380, 122, 118, "#14532D"], [512, 164, 96, "#B23A2E"], [622, 116, 108, "#0B5A54"]] as const).map(([x, y, w, f], i) => (
              <g key={i}>
                <rect x={x} y={y} width={w} height={400 - y} fill={f} opacity="0.88" />
                {[0, 1, 2].map((r) => [0, 1].map((colI) => (
                  <rect key={`${r}-${colI}`} x={x + 16 + colI * (w / 2)} y={y + 24 + r * 52} width="24" height="30" rx="4" fill="#FFE9A8" opacity="0.95" />
                )))}
              </g>
            ))}
            <rect y="338" width="800" height="62" fill="#17172B" opacity="0.35" />
            <path d="M0 368 h800" stroke="#FFFFFF" strokeWidth="6" strokeDasharray="36 28" opacity="0.8" />
            <circle cx="96" cy="286" r="40" fill="#00A676" /><rect x="90" y="314" width="12" height="42" fill="#8A5A2B" />
            <path d="M560 318 h150 l-14 -34 h-122z" fill="#FF5A4E" />
            <path d="M574 284 l12 34 M612 284 l6 34 M650 284 v34 M688 284 l-8 34" stroke="#FFFFFF" strokeWidth="7" />
          </>)}
        </svg>
        <p dir="ltr" className="font-baloo absolute left-4 top-4 rounded-full bg-white px-4 py-1.5 text-[15px] font-extrabold shadow" style={{ color: "var(--ink)" }}>
          {kicker}
        </p>
        <div className="absolute bottom-0 left-3 sm:left-8" aria-hidden="true">
          <span key={mood} className="mood-pop block">
            <Traveller id={character} mood={mood} size={128} />
          </span>
        </div>
      </div>
      <div className="relative mx-4 -mt-8 mb-5 rounded-[26px] bg-white p-5 shadow-lg sm:mx-6" style={{ color: "var(--ink)" }}>
        <h2 dir="ltr" className="font-baloo text-left text-4xl font-extrabold leading-tight sm:text-5xl">{title}</h2>
        <p className="mt-1 text-lg font-extrabold" style={{ color: "var(--dim)" }} data-fa={quoteFa}>{subtitle}</p>
        <p dir="ltr" className="font-baloo mt-3 text-left text-2xl font-bold" style={{ color }} data-fa={quoteFa}>« {quote} »</p>
      </div>
    </div>
  );
}

/* character-aware name + agreement substitution: a female traveller takes
   Sara's lines, a male traveller takes Hugo's; the other protagonist stays
   as partner. Self-description models adapt gender agreement too. */
const FEM_TO_MASC: [string, string][] = [
  ["étudiante", "étudiant"], ["contente", "content"], ["Enchantée", "Enchanté"], ["enchantée", "enchanté"],
  ["iranienne", "iranien"], ["française", "français"], ["sénégalaise", "sénégalais"], ["prête", "prêt"],
  ["arrivée", "arrivé"], ["fatiguée", "fatigué"], ["heureuse", "heureux"], ["seule", "seul"], ["sûre", "sûr"], ["désolée", "désolé"], ["mariée", "marié"],
  ["invitée", "invité"], ["occupée", "occupé"], ["intéressée", "intéressé"], ["allée", "allé"],
  ["venue", "venu"], ["partie", "parti"], ["restée", "resté"], ["née", "né"], ["professeure", "professeur"],
  ["actrice", "acteur"], ["musicienne", "musicien"], ["boulangère", "boulanger"], ["vendeuse", "vendeur"],
  ["voisine", "voisin"], ["amie", "ami"], ["gentille", "gentil"], ["sportive", "sportif"],
  ["créative", "créatif"], ["sérieuse", "sérieux"], ["travailleuse", "travailleur"], ["chanteuse", "chanteur"],
  ["danseuse", "danseur"], ["cuisinière", "cuisinier"], ["infirmière", "infirmier"], ["ingénieure", "ingénieur"],
  ["préférée", "préféré"], ["préparée", "préparé"], ["terminée", "terminé"], ["commencée", "commencé"],
  ];
function swapWord(text: string, from: string, to: string): string {
  if (from === to) return text;
  return text.replace(new RegExp(`(?<![A-Za-zÀ-ÿ])${from}(?![A-Za-zÀ-ÿ])`, "g"), to);
}
function adaptName(text: string, id: CharId): string {
  const c = charOf(id);
  let t = text;
  if (c.gender === "f") t = t.replaceAll("Sara", c.name).replaceAll("سارا", c.fa);
  else t = t.replaceAll("Hugo", c.name).replaceAll("هوگو", c.fa)
    .replaceAll("H-U-G-O", [...c.name.toUpperCase()].join("-"));
  return t;
}
/** For texts the learner says about themselves (production model, checklist). */
function adaptSelf(text: string, id: CharId): string {
  const c = charOf(id);
  let t = text.replaceAll("Sara", c.name).replaceAll("Hugo", c.name)
    .replaceAll("سارا", c.fa).replaceAll("هوگو", c.fa)
    .replaceAll("S-A-R-A", [...c.name.toUpperCase()].join("-"))
    .replaceAll("H-U-G-O", [...c.name.toUpperCase()].join("-"));
  if (c.gender === "m") for (const [f, m] of FEM_TO_MASC) t = swapWord(t, f, m);
  else for (const [f, m] of FEM_TO_MASC) if (f !== m) t = swapWord(t, m, f);
  return t;
}
const adaptFrFa = (t: FrFa, id: CharId): FrFa => ({ fr: adaptSelf(t.fr, id), fa: adaptSelf(t.fa, id) });
function adaptLine(line: { who: string; fr: string; fa: string }, id: CharId) {
  const c = charOf(id);
  let who = line.who;
  if (c.gender === "f" && who === "Sara") who = c.name;
  if (c.gender === "m" && who === "Hugo") who = c.name;
  return { who, fr: adaptName(line.fr, id), fa: adaptName(line.fa, id) };
}
const readyFr = (id: CharId) => (charOf(id).gender === "f" ? "prête" : "prêt");
const spelled = (id: CharId) => [...charOf(id).name.toUpperCase()].join("-");

function ChooseScreen({ current, onPick, onCancel }: {
  current?: string;
  onPick: (id: CharId) => void;
  onCancel?: () => void;
}) {
  const [sel, setSel] = useState<CharId>((current as CharId) ?? "sara");
  const c = charOf(sel);
  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-36 pt-6 sm:px-6" style={{ color: "var(--ink)" }}>
      <p dir="ltr" className="font-baloo text-left text-lg font-bold" style={{ color: "#3D5AFE" }}>Ligne A1 · le voyage</p>
      <h2 dir="ltr" className="font-baloo mt-1 text-left text-5xl font-extrabold leading-tight">
        Choisis ton voyageur&nbsp;!
      </h2>
      <H fa="مسافرت را انتخاب کن؛ در همهٔ شهرهای فرانسه با تو سفر می‌کند. بعداً هم می‌توانی عوضش کنی." block className="mt-2 text-lg font-bold">
        <span style={{ color: "var(--dim)" }}>Il voyage avec toi dans toutes les villes. Tu peux changer après.</span>
      </H>
      <p className="mt-3 inline-block rounded-full px-4 py-2 font-extrabold" style={{ background: "var(--soft)", color: "var(--ink)" }}>
        <H fa="برای دیدن معنی فارسی، روی هر متن یا دکمه نگه دار.">Appuie longtemps pour voir le persan.</H>
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4" role="radiogroup" aria-label="Choisis ton voyageur">
        {CHARACTERS.map((ch) => {
          const active = sel === ch.id;
          return (
            <button key={ch.id} type="button" role="radio" aria-checked={active}
              aria-label={`${ch.name}, ${ch.gender === "f" ? "voyageuse" : "voyageur"}`} data-fa={`${ch.fa}، ${ch.gender === "f" ? "مسافر دختر" : "مسافر پسر"}`}
              onClick={() => setSel(ch.id)}
              className="rounded-[28px] border-4 bg-white p-4 text-center transition-transform"
              style={{
                borderColor: active ? ch.top : "var(--line)",
                boxShadow: active ? `0 14px 30px ${ch.top}44` : "0 4px 14px rgba(23,23,43,0.07)",
                transform: active ? "scale(1.02)" : undefined,
              }}>
              <span className="flex justify-center rounded-[20px] py-2" style={{ background: `${ch.top}1F` }}>
                <Traveller id={ch.id} mood="hello" size={92} />
              </span>
              <span dir="ltr" className="font-baloo mt-2 block text-3xl font-extrabold">{ch.name}</span>
              <span data-fa={`${ch.fa} · ${ch.gender === "f" ? "مسافر دختر" : "مسافر پسر"}`} className="block font-extrabold" style={{ color: "var(--dim)" }}>
                {ch.gender === "f" ? "Voyageuse" : "Voyageur"}
              </span>
              <span className="mt-2 flex items-end justify-center gap-1" aria-hidden="true">
                {(["hello", "thinking", "happy", "oops"] as Mood[]).map((m) => (
                  <Traveller key={m} id={ch.id} mood={m} size={30} />
                ))}
              </span>
            </button>
          );
        })}
      </div>
      <p dir="ltr" className="font-baloo mt-6 text-center text-2xl font-bold">
        « Bonjour ! Je suis {c.name}. Je suis {readyFr(sel)} ! »
      </p>
      <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-safe pt-3"
        style={{ background: "linear-gradient(to top, var(--page) 78%, transparent)" }}>
        <div className="mx-auto flex w-full max-w-3xl gap-3">
          {onCancel && (
            <button type="button" onClick={onCancel}
              className="rounded-full border-[3px] px-6 py-4 text-lg font-extrabold"
              style={{ borderColor: "var(--ink)", color: "var(--ink)", background: "var(--card)" }}>
              <span data-fa="برگشت">Retour</span>
            </button>
          )}
          <button type="button" onClick={() => onPick(sel)}
            className="font-baloo flex-1 rounded-full px-6 py-4 text-2xl font-extrabold shadow-lg"
            style={{ background: c.top, color: c.id === "sara" || c.id === "lina" ? INK : "#FFFFFF" }}>
            <span data-fa={`با ${c.fa} شروع کن`}>On y va, {c.name} !</span>
          </button>
        </div>
      </div>
    </main>
  );
}


function HomePath({ learner, character, streak, night, onToggleNight, onOpenUnit, onOpenLesson, onOpenMap, onOpenDeck, onChangeCharacter }: {
  learner: Learner;
  character: CharId;
  streak: number;
  night: boolean;
  onToggleNight: () => void;
  onOpenUnit: (n: number) => void;
  onOpenLesson: (id: string) => void;
  onOpenMap: () => void;
  onOpenDeck: (n: number) => void;
  onChangeCharacter: () => void;
}) {
  const [menuOpen, setMenuOpen] = useState(false);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const firstMenuRef = useRef<HTMLButtonElement>(null);
  useEffect(() => { if (menuOpen) firstMenuRef.current?.focus(); }, [menuOpen]);
  const closeMenu = () => { setMenuOpen(false); menuBtnRef.current?.focus(); };
  const c = charOf(character);
  const doneCount = ALL_LESSONS.filter(({ lesson }) => learner.done.includes(lesson.id)).length;
  const nextEntry = ALL_LESSONS.find(({ lesson }) => !learner.done.includes(lesson.id)) ?? ALL_LESSONS[ALL_LESSONS.length - 1]!;
  const currentUnit = nextEntry.content.n;
  const city = CITY[currentUnit] ?? CITY[0]!;
  const pathRef = useRef<HTMLDivElement>(null);
  const rowRefs = useRef<(HTMLLIElement | null)[]>([]);
  const [pos, setPos] = useState<{ top: number; left: number } | null>(null);

  useEffect(() => {
    const measure = () => {
      const row = rowRefs.current[currentUnit];
      const wrap = pathRef.current;
      if (!row || !wrap) return;
      const r = row.getBoundingClientRect();
      const w = wrap.getBoundingClientRect();
      // traveller stands in the empty side of the path, never over the city card text
      const cardOnRight = currentUnit % 2 === 0;
      setPos({
        top: r.top - w.top + r.height / 2 - 46,
        left: cardOnRight ? 2 : w.width - 74,
      });
    };
    measure();
    const t = window.setTimeout(measure, 120);
    window.addEventListener("resize", measure);
    return () => { window.clearTimeout(t); window.removeEventListener("resize", measure); };
  }, [currentUnit]);

  return (
    <main className="mx-auto w-full max-w-3xl px-4 pb-20 sm:px-6" style={{ color: "var(--ink)" }}>
      {/* slim home bar: mark · progress · menu (same pattern as lessons) */}
      <div className="sticky top-2 z-30 mt-2">
        <div className="relative flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-1.5 shadow-lg"
          style={{ background: city.color, color: city.on }}>
          <button type="button" onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
            aria-label="Ligne A1" data-fa="بالای صفحهٔ خانه"
            className="flex shrink-0 items-center rounded-full bg-white/20 px-3.5 py-2">
            <span dir="ltr" className="font-baloo text-lg font-extrabold">Ligne A1</span>
          </button>
          <div className="min-w-0 flex-1 text-center">
            <p className="leading-tight" role="status" data-fa={`${doneCount} درس از ${ALL_LESSONS.length} درس تمام شده است`}
              aria-label={`${doneCount} leçons sur ${ALL_LESSONS.length}`}>
              <span dir="ltr" className="font-baloo whitespace-nowrap text-[15px] font-extrabold min-[480px]:text-[19px]">
                {doneCount}/{ALL_LESSONS.length} leçons
              </span>
            </p>
            <span className="mx-auto mt-1 block h-2 w-32 overflow-hidden rounded-full bg-white/35" aria-hidden="true">
              <span className="block h-full rounded-full bg-white transition-all"
                style={{ width: `${Math.round((doneCount / ALL_LESSONS.length) * 100)}%` }} />
            </span>
          </div>
          <span className="block shrink-0" aria-hidden="true">
            <Traveller id={character} mood="hello" size={30} />
          </span>
          <button ref={menuBtnRef} type="button" onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu" aria-expanded={menuOpen} aria-label="Menu" data-fa="منوی خانه"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white font-extrabold shadow"
            style={{ color: "var(--ink)" }}>
            <Icon name={menuOpen ? "x" : "menu"} size={22} strokeWidth={2.4} />
          </button>
          {menuOpen && (
            <>
              <button type="button" aria-label="Fermer le menu" onClick={closeMenu}
                className="fixed inset-0 z-[-1] cursor-default" tabIndex={-1} />
              <div role="menu" aria-label="Menu"
                onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); closeMenu(); } }}
                className="menu-in absolute left-0 top-[calc(100%+10px)] z-40 w-[min(320px,88vw)] overflow-hidden rounded-[26px] border-[3px] bg-white shadow-2xl"
                style={{ borderColor: "var(--line)", color: "var(--ink)" }}>
                <p className="flex items-center justify-between px-5 pb-1 pt-4 font-extrabold" style={{ color: "var(--dim)" }}>
                  <span data-fa={`${doneCount} درس از ${ALL_LESSONS.length} درس تمام شده است`}>{doneCount}/{ALL_LESSONS.length} leçons</span>
                  <span data-fa={`${streak} روز پیاپی`}>{streak} jours</span>
                </p>
                <div className="p-2">
                  <button ref={firstMenuRef} type="button" role="menuitem"
                    onClick={() => { setMenuOpen(false); onOpenMap(); }}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                    <Icon name="pinIcon" size={20} /> <span data-fa="نقشهٔ گرامر">Carte de grammaire</span>
                  </button>
                  <button type="button" role="menuitemcheckbox" aria-checked={night} onClick={onToggleNight}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                    <Icon name={night ? "sun" : "moon"} size={20} />
                    <span className="flex-1" data-fa="حالت شب">Mode nuit</span>
                    <span className="rounded-full px-2.5 py-0.5 text-sm font-extrabold" style={{ background: night ? "#00A676" : "var(--line)", color: night ? "#FFFFFF" : "var(--ink)" }}>
                      {night ? "On" : "Off"}
                    </span>
                  </button>
                  <button type="button" role="menuitem"
                    onClick={() => { setMenuOpen(false); onChangeCharacter(); }}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                    <Icon name="swap" size={20} /> <span data-fa={`تغییر مسافر (${c.fa})`}>Changer de voyageur ({c.name})</span>
                  </button>
                </div>
                <p className="border-t-2 border-dashed px-5 py-3.5 text-sm font-bold leading-relaxed" style={{ borderColor: "var(--line)", color: "var(--dim)" }}>
                  <H fa="راهنما: روی هر جملهٔ فرانسوی نگه دار تا معنی فارسی‌اش بالای آن بیاید.">Appuie longtemps pour voir le persan.</H>
                </p>
              </div>
            </>
          )}
        </div>
      </div>
      <header className="mt-4 overflow-hidden rounded-[32px] p-5 sm:p-7" style={{ background: city.color, color: city.on }}>
        <div className="flex items-end justify-between gap-3">
          <div className="min-w-0">
            <p dir="ltr" className="font-baloo text-left text-base font-bold opacity-90">
              Unité {currentUnit} · {nextEntry.unit.title}
            </p>
            <h2 dir="ltr" className="font-baloo mt-1 text-left text-4xl font-extrabold leading-tight sm:text-5xl">
              Bonjour, {c.name}&nbsp;!
            </h2>
            <p className="mt-1.5 font-extrabold" data-fa={`${c.fa} آمادهٔ ادامهٔ سفر است.`}>{c.name} est {c.gender === "f" ? "prête" : "prêt"} !</p>
            <p className="font-bold opacity-95" data-fa={`تا حالا ${doneCount} درس از ${ALL_LESSONS.length} درس تمام شده است${streak > 0 ? ` · ${streak} روز پیاپی` : ""}.`}>
              {doneCount}/{ALL_LESSONS.length} leçons{streak > 0 ? ` · ${streak} jours` : ""}
            </p>
          </div>
          <div className="traveller-bob shrink-0 rounded-[24px] bg-white/90 px-2 pt-2">
            <Traveller id={character} mood="hello" size={86} />
          </div>
        </div>
        <button type="button" onClick={() => onOpenLesson(nextEntry.lesson.id)}
          className="font-baloo mt-5 w-full rounded-full bg-white px-6 py-4 text-2xl font-extrabold shadow-md"
          style={{ color: "var(--ink)" }}>
          <span data-fa={doneCount === 0 ? `شروع سفر: درس ${nextEntry.lesson.num}` : doneCount >= ALL_LESSONS.length ? "سفر تمام شد؛ مرور کن" : `ادامه: درس ${nextEntry.lesson.num} — ${nextEntry.lesson.fa}`}>
            {doneCount === 0
              ? `On y va, ${c.name} ! Leçon ${nextEntry.lesson.num}`
              : doneCount >= ALL_LESSONS.length
                ? "Voyage terminé ! Révise encore."
                : `Continuer : leçon ${nextEntry.lesson.num} — ${nextEntry.lesson.title}`}
          </span>
        </button>
      </header>

      <div className="mt-4 flex flex-wrap gap-2.5">
        <button type="button" onClick={onOpenMap}
          className="flex flex-1 items-center justify-center gap-2 rounded-full border-[3px] bg-white px-5 py-3 text-lg font-extrabold"
          style={{ borderColor: "var(--ink)", color: "var(--ink)" }}>
          <Icon name="map" size={20} /> <span data-fa="نقشهٔ گرامر">Carte de grammaire</span>
        </button>
        <button type="button" onClick={onChangeCharacter}
          aria-label={`Changer de voyageur (${c.name})`} data-fa={`تغییر مسافر؛ مسافر فعلی ${c.fa}`}
          className="flex items-center justify-center gap-2 rounded-full border-[3px] bg-white px-5 py-3 text-lg font-extrabold"
          style={{ borderColor: "var(--ink)", color: "var(--ink)" }}>
          <Traveller id={character} mood="happy" size={26} /> <span data-fa="تغییر مسافر">Changer</span>
        </button>
      </div>

      <h3 className="mt-8 text-2xl font-extrabold">
        <H fa="مسیر سفر">Le voyage</H> <span dir="ltr" className="font-baloo text-xl" style={{ color: "var(--dim)" }}>11 villes, 44 leçons</span>
      </h3>
      <H fa={`هر واحد یک شهر با رنگ خودش است. روی شهر بزن تا درس‌هایش باز شود؛ ${c.fa} روی شهر فعلی ایستاده است.`} block className="mt-1 font-bold">
        <span style={{ color: "var(--dim)" }}>Chaque unité est une ville. Touche une ville pour voir ses leçons. {c.name} est dans la ville actuelle.</span>
      </H>
      <p className="mt-3 inline-block rounded-full px-4 py-2 font-extrabold" style={{ background: "var(--soft)", color: "var(--ink)" }}>
        <H fa="برای دیدن معنی فارسی، روی هر متن یا دکمه نگه دار.">Appuie longtemps pour voir le persan.</H>
      </p>

      <div ref={pathRef} className="relative mt-6">
        <svg className="absolute inset-0 h-full w-full" aria-hidden="true" preserveAspectRatio="none" viewBox="0 0 100 100">
          <path d="M50 0 C 85 8, 15 16, 50 25 C 85 33, 15 41, 50 50 C 85 58, 15 66, 50 75 C 85 83, 15 91, 50 100"
            fill="none" stroke="var(--border)" strokeWidth="1.6" strokeDasharray="3 2.4" vectorEffect="non-scaling-stroke" />
        </svg>
        {pos && (
          <div className="path-traveller pointer-events-none absolute z-20" style={{ top: pos.top, left: pos.left }} aria-hidden="true">
            <div className="traveller-bob rounded-[20px] bg-white/95 px-1.5 pt-1.5 shadow-lg">
              <Traveller id={character} mood="hello" size={56} />
            </div>
          </div>
        )}
        <ol className="relative space-y-5">
          {UNITS.map((unit) => {
            const content = COURSE.find((x) => x.n === unit.n) ?? COURSE[0]!;
            const col = CITY[unit.n] ?? CITY[0]!;
            const unitDone = content.lessons.filter((l) => learner.done.includes(l.id)).length;
            const complete = unitDone === content.lessons.length;
            const isCurrent = unit.n === currentUnit;
            const onLeft = unit.n % 2 === 0;
            return (
              <li key={unit.n} ref={(el) => { rowRefs.current[unit.n] = el; }}
                className={`flex ${onLeft ? "justify-start" : "justify-end"}`}>
                <div className="w-[78%] max-w-md sm:w-[64%]">
                  <button type="button" onClick={() => onOpenUnit(unit.n)}
                    aria-label={`Unité ${unit.n} : ${unit.title}, ${unitDone}/${content.lessons.length} leçons${isCurrent ? ", ville actuelle" : ""}`} data-fa={unit.fa}
                    className="block w-full rounded-[28px] p-4 text-left shadow-md transition-transform hover:scale-[1.015] sm:p-5"
                    style={{ background: col.color, color: col.on }}>
                    <span className="flex items-center gap-3">
                      <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-white shadow-inner" style={{ color: col.color }} aria-hidden="true">
                        <Icon name={col.icon} size={30} strokeWidth={2.1} />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span dir="ltr" className="font-baloo block text-left text-[26px] font-extrabold leading-tight">
                          {unit.n}. {unit.title}
                        </span>
                      </span>
                      {complete && (
                        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-white" style={{ color: "#00A676" }} aria-hidden="true">
                          <Icon name="check" size={20} strokeWidth={3} />
                        </span>
                      )}
                    </span>
                    <span className="mt-3 flex flex-wrap items-center gap-2">
                      <span className="flex gap-1.5" aria-hidden="true">
                        {content.lessons.map((l) => (
                          <span key={l.id} className="h-3 w-7 rounded-full"
                            style={{ background: learner.done.includes(l.id) ? "#FFFFFF" : "rgba(255,255,255,0.4)", border: "1.5px solid rgba(23,23,43,0.25)" }} />
                        ))}
                      </span>
                      <span className="rounded-full bg-white px-2.5 py-0.5 text-[13px] font-extrabold" style={{ color: "var(--ink)" }}>
                        {complete ? "Terminé" : isCurrent ? "Ville actuelle" : unitDone > 0 ? `${unitDone}/${content.lessons.length} leçons` : "En route"}
                      </span>
                    </span>
                  </button>
                  <button type="button" onClick={() => onOpenDeck(unit.n)}
                    aria-label={`Les cartes de l'unité ${unit.n}`} data-fa={`فلش‌کارت‌های واحد ${unit.n}`}
                    className="mt-1.5 flex items-center gap-1.5 rounded-full bg-white px-3.5 py-1.5 text-sm font-extrabold shadow-sm"
                    style={{ color: "var(--ink)", border: "2px solid var(--line)" }}>
                    <Icon name="cards" size={16} /> <span data-fa="فلش‌کارت‌ها">Les cartes</span> · {content.deck.length} mots
                  </button>
                </div>
              </li>
            );
          })}
        </ol>
      </div>
      <H fa={`جمعاً ${TOTAL_DECK_WORDS} فلش‌کارت در کل سفر · متن درس‌ها فرانسوی است؛ نگه دار تا فارسی‌اش بیاید.`} block className="mt-8 text-center font-bold">
        <span style={{ color: "var(--dim)" }}>{TOTAL_DECK_WORDS} cartes dans tout le voyage.</span>
      </H>
    </main>
  );
}


const CITY_STEPS = [
  { id: "arrive", fr: "Arriver", fa: "رسیدن" },
  { id: "talk", fr: "Dialogue", fa: "گفت‌وگو" },
  { id: "market", fr: "Les mots", fa: "واژه‌ها" },
  { id: "workshop", fr: "Grammaire", fa: "گرامر" },
  { id: "listen", fr: "Écouter", fa: "شنیدن" },
  { id: "speak", fr: "Parler, écrire", fa: "گفتن و نوشتن" },
  { id: "postcard", fr: "Carte postale", fa: "کارت‌پستال" },
] as const;
type CityStep = (typeof CITY_STEPS)[number]["id"];

type SceneVariant = "classroom" | "cafe" | "park" | "market" | "city" | "shop" | "home" | "apartment" | "health" | "station" | "office";
const UNIT_SCENE: SceneVariant[] = ["classroom", "cafe", "park", "market", "city", "shop", "home", "apartment", "health", "station", "office"];
const CITY_UNITS = new Set<number>([0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10]);

function CityLesson({ lesson, unitN, unitTitle, nextLesson, learner, character, media, streak, night, onToggleNight,
  onRate, onComplete, onBack, onHome, onNextLesson, onOpenMap, onChangeCharacter }: {
  lesson: Lesson;
  unitN: number;
  unitTitle: string;
  nextLesson: { id: string; num: string; title: string; fa: string } | null;
  learner: Learner;
  character: CharId;
  media: Media;
  streak: number;
  night: boolean;
  onToggleNight: () => void;
  onRate: (id: string, known: boolean) => void;
  onComplete: (id: string) => void;
  onBack: () => void;
  onHome: () => void;
  onNextLesson: (id: string) => void;
  onOpenMap: (pointId: string) => void;
  onChangeCharacter: () => void;
}) {
  const c = charOf(character);
  const col = CITY[unitN]!;
  const points = upgradedPoints(lesson.id);
  const og = lesson.grammar;
  const mapPointId = points[0]?.mapPointId ?? LESSON_MAP_POINT[lesson.id];
  /* workshop screens: per grammar point discover/explain/tables/mistakes,
     then its exercises; rounds of at most 5 screens within each point */
  const pointScreens = points.map((pt) => 4 + pt.exercises.length);
  const workshopTotal = pointScreens.reduce((a, b) => a + b, 0);
  const locate = (s: number) => {
    let rest = s;
    for (let i = 0; i < points.length; i++) {
      if (rest < pointScreens[i]!) return { pointIdx: i, local: rest };
      rest -= pointScreens[i]!;
    }
    return { pointIdx: Math.max(0, points.length - 1), local: 0 };
  };
  const [step, setStep] = useState<CityStep>("arrive");
  const [sub, setSub] = useState(0);
  const [discoveredPts, setDiscoveredPts] = useState<Set<number>>(new Set());
  const [bilanAnswers, setBilanAnswers] = useState<(number | null)[]>(lesson.bilan.map(() => null));
  const [canDo, setCanDo] = useState<boolean[]>(lesson.canDo.map(() => false));
  const [stamped, setStamped] = useState(learner.done.includes(lesson.id));
  const [menuOpen, setMenuOpen] = useState(false);
  const [more, setMore] = useState(false);
  const [moreSub, setMoreSub] = useState(0);
  const [slow, setSlow] = useState(false);
  const [answerMood, setAnswerMood] = useState<Mood | null>(null);
  const [moodTick, setMoodTick] = useState(0);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const firstMenuRef = useRef<HTMLButtonElement>(null);
  const reportMood = useCallback((m: Mood) => {
    setAnswerMood(m);
    setMoodTick((t) => t + 1);
  }, []);
  const moodCtx = useMemo(() => ({ character, report: reportMood }), [character, reportMood]);
  useEffect(() => { if (menuOpen) firstMenuRef.current?.focus(); }, [menuOpen]);
  const done = learner.done.includes(lesson.id);
  const bilanDone = bilanAnswers.every((a) => a !== null);
  const bilanScore = lesson.bilan.filter((q, i) => bilanAnswers[i] === q.answer).length;

  const subCount: Record<CityStep, number> = {
    arrive: 1,
    talk: 1,
    market: 2,
    workshop: points.length ? workshopTotal : 3 + og.exercises.length,
    listen: 2,
    speak: 1,
    postcard: 2,
  };
  const reviews = points.flatMap((pt) => pt.review);
  const reviewCount = reviews.length;
  const stepIndex = CITY_STEPS.findIndex((s) => s.id === step);
  const go = (nextStep: CityStep, nextSub = 0) => {
    stopSpeech();
    setMore(false);
    setMoreSub(0);
    setAnswerMood(null);
    setStep(nextStep);
    setSub(nextSub);
    window.scrollTo({ top: 0 });
  };
  const next = () => {
    if (more) {
      setAnswerMood(null);
      if (moreSub + 1 < reviewCount) setMoreSub(moreSub + 1);
      else { setMore(false); setMoreSub(0); }
      window.scrollTo({ top: 0 });
      return;
    }
    if (sub + 1 < subCount[step]) { setAnswerMood(null); setSub(sub + 1); window.scrollTo({ top: 0 }); return; }
    const n = CITY_STEPS[stepIndex + 1];
    if (n) go(n.id);
  };
  const back = () => {
    if (more) {
      setAnswerMood(null);
      if (moreSub > 0) setMoreSub(moreSub - 1);
      else setMore(false);
      window.scrollTo({ top: 0 });
      return;
    }
    if (sub > 0) { setAnswerMood(null); setSub(sub - 1); window.scrollTo({ top: 0 }); return; }
    const p = CITY_STEPS[stepIndex - 1];
    if (p) go(p.id, subCount[p.id] - 1);
    else onBack();
  };
  const restart = () => {
    stopSpeech();
    setMenuOpen(false);
    setDiscoveredPts(new Set());
    setBilanAnswers(lesson.bilan.map(() => null));
    setCanDo(lesson.canDo.map(() => false));
    setStamped(learner.done.includes(lesson.id));
    go("arrive");
  };
  const closeMenu = (refocus = true) => {
    setMenuOpen(false);
    if (refocus) menuBtnRef.current?.focus();
  };
  const baseMood: Mood =
    step === "arrive" || step === "talk" ? "hello"
    : step === "market" ? "happy"
    : step === "postcard" ? (sub === 0 && bilanDone && bilanScore < lesson.bilan.length ? "oops" : "happy")
    : "thinking";
  const mood: Mood = answerMood ?? baseMood;

  const adaptPointExercises = (pt: UpgradedGrammar) => pt.exercises.map((ex) =>
    ex.kind === "free" && lesson.id === "0-1" ? { ...ex, model: `${spelled(character)}. Café, élève.` } : ex);
  const oldExercises = og.exercises.map((ex) => {
    if (ex.kind === "choice") return { ...ex, q: adaptFrFa(ex.q, character), options: ex.options.map((o) => adaptName(o, character)) };
    if (ex.kind === "fill") return { ...ex, q: adaptFrFa(ex.q, character), before: adaptName(ex.before, character), after: adaptName(ex.after, character) };
    return { ...ex, q: adaptFrFa(ex.q, character) };
  });

  const { pointIdx, local: localSub } = points.length ? locate(sub) : { pointIdx: 0, local: sub };
  const round = points.length ? (localSub < 4 ? 1 : localSub < 9 ? 2 : 3) : (sub < 2 ? 1 : sub < 3 ? 2 : 3);
  const roundStart = points.length ? (round === 1 ? 0 : round === 2 ? 4 : 9) : (round === 1 ? 0 : round === 2 ? 2 : 3);
  const pointTotal = points.length ? pointScreens[pointIdx]! : 0;
  const roundCount = points.length
    ? Math.min(round === 1 ? 4 : 5, pointTotal - roundStart)
    : (round === 3 ? og.exercises.length : round === 1 ? 2 : 1);
  const roundPos = (points.length ? localSub : sub) - roundStart;
  const openMore = () => { setMenuOpen(false); setStep("workshop"); setMore(true); setMoreSub(0); setAnswerMood(null); window.scrollTo({ top: 0 }); };
  const oldWorkshopScreen = () => {
    if (sub === 0) {
      return (
        <div>
          <p dir="ltr" className="font-baloo text-left text-xl font-bold" style={{ color: col.color }}>1 · Observe</p>
          <H fa="این جمله‌ها از گفت‌وگوی همین درس‌اند؛ بخش زرد را نگاه کن و الگو را حدس بزن." block className="mt-1 font-bold">
            <span style={{ color: "var(--dim)" }}>Ces phrases viennent du dialogue. Regarde la partie jaune et devine.</span>
          </H>
          <ul className="mt-4 space-y-2.5" dir="ltr">
            {og.examples.map((e) => (
              <li key={e.fr} className="flex items-center gap-2 rounded-2xl px-4 py-3" style={{ background: `${col.color}1F` }}>
                <div className="flex-1 text-[18px]"><HoldSentence fr={adaptName(e.fr, character)} fa={adaptName(e.fa, character)} mark={e.mark} /></div>
                <AudioBtn text={adaptName(e.fr, character)} small label={`Écoute : ${e.fr}`} />
              </li>
            ))}
          </ul>
        </div>
      );
    }
    if (sub === 1) {
      return (
        <div>
          <p dir="ltr" className="font-baloo text-left text-xl font-bold" style={{ color: col.color }}>2 · Réfléchis</p>
          <div className="mt-4 rounded-[24px] border-[3px] bg-white p-4" style={{ borderColor: "var(--line)" }}>
            <ChoiceExercise q={adaptFrFa(og.notice.q, character)}
              options={og.notice.options.map((o) => adaptName(o, character))}
              answer={og.notice.answer} why={og.notice.why}
              onAnswered={() => setDiscoveredPts((s) => new Set(s).add(0))} />
          </div>
          {!discoveredPts.has(0) && (
            <p className="mt-3 text-center font-extrabold" style={{ color: "var(--dim)" }} role="status">
              <H fa="اول الگو را حدس بزن؛ بعد قاعده باز می‌شود.">Devine d'abord. Après, la règle s'ouvre.</H>
            </p>
          )}
        </div>
      );
    }
    if (sub === 2) {
      return (
        <div>
          <p dir="ltr" className="font-baloo text-left text-xl font-bold" style={{ color: col.color }}>3 · La règle</p>
          <div className="mt-4 rounded-[24px] p-4" style={{ background: `${col.color}1F` }}>
            <FrFaText t={adaptFrFa(og.rule, character)} block className="text-[18px] font-medium leading-relaxed" />
          </div>
          <div className="mt-4 overflow-x-auto rounded-[24px] p-3" dir="ltr" style={{ background: `${col.color}14` }}>
            <table className="font-fr w-full min-w-[320px] text-left text-[16px]">
              <thead>
                <tr>{og.table.head.map((h) => (
                  <th key={h} className="border-b-[3px] px-2 py-2 font-bold" style={{ borderColor: col.color }}>{h}</th>
                ))}</tr>
              </thead>
              <tbody>
                {og.table.rows.map((row, ri) => (
                  <tr key={ri}>
                    {row.map((cell, ci) => (
                      <td key={ci} className="border-b px-1.5 py-2 align-top" style={{ borderColor: "var(--line)" }}>
                        <span className="flex flex-wrap items-center gap-1 break-words">
                          <span className={ci === 0 ? "font-bold" : ""}>{adaptName(cell, character)}</span>
                          <AudioBtn text={adaptName(cell, character)} small label={`Écoute : ${cell}`} />
                        </span>
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {og.note && (
            <div className="mt-4 rounded-[24px] border-[3px] bg-white p-4" style={{ borderColor: "var(--line)" }}>
              <FrFaText t={adaptFrFa(og.note, character)} block className="text-[16px] italic leading-relaxed" />
            </div>
          )}
        </div>
      );
    }
    const exIndex = sub - 3;
    const ex = oldExercises[exIndex]!;
    return (
      <div>
        <p dir="ltr" className="font-baloo text-left text-xl font-bold" style={{ color: col.color }}>
          À toi ! {exIndex + 1}/{oldExercises.length}
        </p>
        <div className="mt-4"><ExerciseView key={exIndex} ex={ex} /></div>
      </div>
    );
  };
  const workshopScreen = () => {
    if (!points.length) return oldWorkshopScreen();
    const g = points[pointIdx]!;
    if (more) {
      const review = reviews[moreSub]!;
      return (
        <div>
          <p dir="ltr" className="font-baloo text-left text-xl font-bold" style={{ color: col.color }}>
            S'entraîner plus · {moreSub + 1}/{reviewCount}
          </p>
          <H fa="تمرین بیشتر (اختیاری): مرور از درس‌های قبلی" block className="mt-1 font-bold">
            <span style={{ color: "var(--dim)" }}>Révision · {review.from}</span>
          </H>
          <div className="mt-4"><GExerciseView key={moreSub} ex={review.ex} /></div>
        </div>
      );
    }
    if (localSub === 0) {
      return (
        <div>
          {g.title && <FrFaText t={g.title} block className="font-baloo mb-1 text-2xl font-extrabold" />}
          <p dir="ltr" className="font-baloo text-left text-xl font-bold" style={{ color: col.color }}>1 · Découvre</p>
          <H fa="این چهار جمله از گفت‌وگوی همین درس‌اند؛ بخش زرد را نگاه کن و الگو را حدس بزن." block className="mt-1 font-bold">
            <span style={{ color: "var(--dim)" }}>Ces quatre phrases viennent du dialogue. Regarde la partie jaune et devine.</span>
          </H>
          <ul className="mt-4 space-y-2.5" dir="ltr">
            {g.discover.sentences.map((s) => (
              <li key={s.fr} className="flex items-center gap-2 rounded-2xl px-4 py-3" style={{ background: "var(--soft)" }}>
                <div className="flex-1 text-[18px]"><HoldSentence fr={s.fr} fa={s.fa} mark={s.mark} /></div>
                <AudioBtn text={s.fr} small label={`Écoute : ${s.fr}`} />
              </li>
            ))}
          </ul>
          <div className="mt-4 rounded-[24px] border-[3px] bg-white p-4" style={{ borderColor: "var(--line)" }}>
            <GChoice ex={{ kind: "choose", q: g.discover.spot.q, options: g.discover.spot.options, answer: g.discover.spot.answer, why: g.discover.spot.why }}
              onAnswered={() => setDiscoveredPts((s) => new Set(s).add(pointIdx))} />
          </div>
          {!discoveredPts.has(pointIdx) && (
            <p className="mt-3 text-center font-extrabold" style={{ color: "var(--dim)" }} role="status">
              <H fa="اول الگو را حدس بزن؛ بعد توضیح قدم‌به‌قدم باز می‌شود.">Devine d'abord. Après, l'explication s'ouvre.</H>
            </p>
          )}
        </div>
      );
    }
    if (localSub === 1) {
      return (
        <div>
          <p dir="ltr" className="font-baloo text-left text-xl font-bold" style={{ color: col.color }}>2 · Explique, pas à pas</p>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {g.explain.map((card) => (
              <article key={card.title.fr} className="rounded-[24px] border-[3px] bg-white p-4" style={{ borderColor: "var(--line)" }}>
                <FrFaText t={card.title} block className="text-[18px] font-bold" />
                <div className="mt-3"><SegmentChips segments={card.diagram} /></div>
                <div className="mt-2"><FrFaText t={card.text} block className="text-[16px] leading-relaxed" /></div>
              </article>
            ))}
          </div>
        </div>
      );
    }
    if (localSub === 2) {
      return (
        <div>
          <p dir="ltr" className="font-baloo text-left text-xl font-bold" style={{ color: col.color }}>3 · Les tableaux</p>
          <div className="mt-4 space-y-4">
            {g.tables.map((table) => (
              <div key={table.title.fr}>
                <FrFaText t={table.title} block className="text-[18px] font-bold" />
                <div className="mt-2 overflow-x-auto rounded-[24px] p-3" dir="ltr" style={{ background: "var(--soft)" }}>
                  <table className="font-fr w-full min-w-[340px] text-left text-[16px]">
                    <thead>
                      <tr>{table.head.map((h) => (
                        <th key={h} className="border-b-[3px] px-2 py-2 font-bold" style={{ borderColor: col.color }}>{h}</th>
                      ))}</tr>
                    </thead>
                    <tbody>
                      {table.rows.map((row, ri) => (
                        <tr key={ri}>
                          {row.map((cell, ci) => {
                            const text = typeof cell === "string" ? cell : cell.stem + cell.ending;
                            return (
                              <td key={ci} className="border-b px-1.5 py-2 align-top" style={{ borderColor: "var(--line)" }}>
                                <span className="flex flex-wrap items-center gap-1 break-words">
                                  {typeof cell === "string" ? (
                                    <span className={ci === 0 ? "font-bold" : ""}>{cell}</span>
                                  ) : (
                                    <span>
                                      <span className="font-bold" style={{ color: "var(--teal-dark)" }}>{cell.stem}</span>
                                      <span className="font-bold" style={{ color: "var(--coral)", opacity: cell.silent ? 0.55 : 1 }}>
                                        {cell.ending}{cell.silent && <sup aria-label="terminaison muette">∅</sup>}
                                      </span>
                                    </span>
                                  )}
                                  <AudioBtn text={text} small label={`Écoute : ${text}`} />
                                </span>
                              </td>
                            );
                          })}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
            <H fa="ریشه سبز، پایان قرمز؛ پایان کم‌رنگ با ∅ ساکت است. کنار هر شکل دکمهٔ صدا هست." block className="text-[13px] font-bold">
              <span style={{ color: "var(--dim)" }}>Le radical est vert, la terminaison est rouge. ∅ = muet.</span>
            </H>
          </div>
        </div>
      );
    }
    if (localSub === 3) {
      return (
        <div>
          <p dir="ltr" className="font-baloo text-left text-xl font-bold" style={{ color: col.color }}>4 · Erreurs fréquentes</p>
          <H fa="اشتباه‌های رایج فارسی‌زبان‌ها" block className="mt-1 font-bold"><span style={{ color: "var(--dim)" }}>Les erreurs fréquentes</span></H>
          <ul className="mt-4 space-y-3">
            {g.mistakes.map((m) => (
              <li key={m.wrong} className="rounded-[24px] border-[3px] bg-white p-4" style={{ borderColor: "var(--line)" }}>
                <p dir="ltr" className="font-fr flex flex-wrap items-center gap-x-3 gap-y-1 text-left text-[18px]">
                  <span className="font-medium line-through" style={{ color: "var(--coral)" }}>
                    <span aria-hidden="true">✗ </span>{m.wrong}
                  </span>
                  <span aria-hidden="true" style={{ color: "var(--dim)" }}>→</span>
                  <span className="font-bold" style={{ color: "var(--teal-dark)" }}>
                    <span aria-hidden="true">✓ </span>{m.right}
                  </span>
                  <AudioBtn text={m.right} small label={`Écoute la bonne forme : ${m.right}`} />
                </p>
                <div className="mt-2"><FrFaText t={m.why} block className="text-[16px] font-medium" /></div>
              </li>
            ))}
          </ul>
        </div>
      );
    }
    const exIndex = localSub - 4;
    const ex = adaptPointExercises(g)[exIndex]!;
    return (
      <div>
        <p dir="ltr" className="font-baloo text-left text-xl font-bold" style={{ color: col.color }}>
          À toi ! {exIndex + 1}/{g.exercises.length}
        </p>
        <div className="mt-4">
          <GExerciseView key={`${pointIdx}-${exIndex}`} ex={ex} index={exIndex} total={g.exercises.length} />
        </div>
        {sub === subCount.workshop - 1 && (
          <button type="button" onClick={openMore}
            className="mt-5 w-full rounded-[24px] border-[3px] border-dashed bg-white p-4 text-left"
            style={{ borderColor: col.color }}>
            <span dir="ltr" className="font-baloo block text-left text-xl font-extrabold" style={{ color: col.color }}>
              S'entraîner plus
            </span>
            <H fa={`تمرین بیشتر (اختیاری): ${reviewCount} تمرین مرور؛ بدون آن هم درس تمام می‌شود و بعداً از منو می‌توانی برگردی.`} block className="font-bold">
              <span style={{ color: "var(--dim)" }}>{reviewCount} exercices de révision, si tu veux.</span>
            </H>
          </button>
        )}
      </div>
    );
  };

  const talkLines = lesson.dialogue.map((l) => adaptLine(l, character));
  const stepInfo = CITY_STEPS[stepIndex]!;

  return (
    <MoodCtx.Provider value={moodCtx}>
    <main className="mx-auto w-full max-w-3xl px-4 pb-40 sm:px-6" style={{ color: "var(--ink)" }}>
      {/* slim lesson bar: back · progress with step name · menu (all other actions) */}
      <div className="sticky top-2 z-30 mt-2">
        <div className="relative flex items-center gap-2 rounded-full py-1.5 pl-1.5 pr-1.5 shadow-lg"
          style={{ background: col.color, color: col.on }}>
          <button type="button" onClick={back} aria-label="Retour" data-fa="برگشت به مرحلهٔ قبل"
            className="flex shrink-0 items-center gap-0.5 rounded-full bg-white/20 px-3 py-2 font-extrabold">
            <Icon name="back" size={18} /> <span className="hidden min-[420px]:inline" data-fa="برگشت">Retour</span>
          </button>
          <div className="min-w-0 flex-1 text-center">
            <p className="flex items-baseline justify-center gap-1.5 whitespace-nowrap leading-tight" role="status" data-fa={stepInfo.fa}
              aria-label={`Étape ${stepIndex + 1} sur ${CITY_STEPS.length} : ${stepInfo.fr}${subCount[step] > 1 ? `, partie ${sub + 1}/${subCount[step]}` : ""}`}>
              <span dir="ltr" className="font-baloo whitespace-nowrap text-[15px] font-extrabold min-[480px]:text-[19px]">{stepInfo.fr}</span>
              {subCount[step] > 1 && (
                <span className="text-[11px] font-bold opacity-90 min-[480px]:text-[13px]">{sub + 1}/{subCount[step]}</span>
              )}
            </p>
            <ol className="mt-1 flex items-center justify-center gap-1" aria-label="Les étapes de la leçon">
              {CITY_STEPS.map((s, i) => (
                <li key={s.id}>
                  <button type="button" onClick={() => go(s.id)}
                    aria-current={step === s.id ? "step" : undefined}
                    aria-label={`Aller à : ${s.fr}`} data-fa={s.fa}
                    className="grid h-5 place-items-center px-0.5">
                    <span className="block rounded-full transition-all"
                      style={{
                        width: step === s.id ? 26 : 10, height: 10,
                        background: i < stepIndex ? "#00A676" : step === s.id ? "#FFFFFF" : "rgba(255,255,255,0.45)",
                        boxShadow: i < stepIndex ? "inset 0 0 0 2px rgba(255,255,255,0.85)" : undefined,
                      }} />
                  </button>
                </li>
              ))}
            </ol>
          </div>
          <span key={`${mood}-${moodTick}`} className="mood-pop block shrink-0" aria-hidden="true">
            <Traveller id={character} mood={mood} size={30} />
          </span>
          <button ref={menuBtnRef} type="button" onClick={() => setMenuOpen((o) => !o)}
            aria-haspopup="menu" aria-expanded={menuOpen} aria-label="Menu" data-fa="منوی درس"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-full bg-white font-extrabold shadow"
            style={{ color: "var(--ink)" }}>
            <Icon name={menuOpen ? "x" : "menu"} size={22} strokeWidth={2.4} />
          </button>
          {menuOpen && (
            <>
              <button type="button" aria-label="Fermer le menu" onClick={() => closeMenu()}
                className="fixed inset-0 z-[-1] cursor-default" tabIndex={-1} />
              <div role="menu" aria-label="Menu"
                onKeyDown={(e) => { if (e.key === "Escape") { e.preventDefault(); closeMenu(); } }}
                className="menu-in absolute left-0 top-[calc(100%+10px)] z-40 w-[min(320px,88vw)] overflow-hidden rounded-[26px] border-[3px] bg-white shadow-2xl"
                style={{ borderColor: "var(--line)", color: "var(--ink)" }}>
                <p className="flex items-center justify-between px-5 pb-1 pt-4 font-extrabold" style={{ color: "var(--dim)" }}>
                  <span data-fa={`درس ${lesson.num} · ${lesson.fa}`}>Leçon {lesson.num} · {lesson.title}</span>
                  <span data-fa={`${streak} روز پیاپی`}>{streak} jours</span>
                </p>
                <div className="p-2">
                  {mapPointId && (
                  <button ref={firstMenuRef} type="button" role="menuitem"
                    onClick={() => { setMenuOpen(false); onOpenMap(mapPointId); }}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                    <Icon name="pinIcon" size={20} /> <span data-fa="جای این درس روی نقشهٔ گرامر">Cette leçon sur la carte</span>
                  </button>
                  )}
                  {reviewCount > 0 && (
                  <button type="button" role="menuitem" onClick={openMore}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                    <Icon name="spark" size={20} />
                    <span className="flex-1" data-fa="تمرین بیشتر">S'entraîner plus</span>
                  </button>
                  )}
                  <button type="button" role="menuitemcheckbox" aria-checked={slow}
                    onClick={() => setSlow((v) => !v)}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                    <Icon name="volume" size={20} />
                    <span className="flex-1" data-fa="صدای فرانسوی آهسته">Voix lente</span>
                    <span className="rounded-full px-2.5 py-0.5 text-sm font-extrabold" style={{ background: slow ? "#00A676" : "var(--line)", color: slow ? "#FFFFFF" : "var(--ink)" }}>
                      {slow ? "On" : "Off"}
                    </span>
                  </button>
                  <button type="button" role="menuitemcheckbox" aria-checked={night}
                    onClick={onToggleNight}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                    <Icon name={night ? "sun" : "moon"} size={20} />
                    <span className="flex-1" data-fa="حالت شب">Mode nuit</span>
                    <span className="rounded-full px-2.5 py-0.5 text-sm font-extrabold" style={{ background: night ? "#00A676" : "var(--line)", color: night ? "#FFFFFF" : "var(--ink)" }}>
                      {night ? "On" : "Off"}
                    </span>
                  </button>
                  <button type="button" role="menuitem"
                    onClick={() => { setMenuOpen(false); onChangeCharacter(); }}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                    <Icon name="swap" size={20} /> <span data-fa={`تغییر مسافر (${c.fa})`}>Changer de voyageur ({c.name})</span>
                  </button>
                  <button type="button" role="menuitem" onClick={restart}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                    <Icon name="restart" size={20} /> <span data-fa="شروع دوبارهٔ درس">Recommencer la leçon</span>
                  </button>
                  <button type="button" role="menuitem"
                    onClick={() => { setMenuOpen(false); onHome(); }}
                    className="flex w-full items-center gap-3 rounded-2xl px-3.5 py-3 text-left font-extrabold hover:bg-[var(--soft)]">
                    <Icon name="house" size={20} /> <span data-fa="برگشت به مسیر سفر">Retour au voyage</span>
                  </button>
                </div>
                <p className="border-t-2 border-dashed px-5 py-3.5 text-sm font-bold leading-relaxed" style={{ borderColor: "var(--line)", color: "var(--dim)" }}>
                  <H fa="راهنما: روی هر جملهٔ فرانسوی نگه دار تا معنی فارسی‌اش بالای آن بیاید؛ دکمهٔ بلندگو صدای فرانسوی است و سرعتش از همین منو آهسته می‌شود.">Appuie longtemps pour voir le persan.</H>
                </p>
              </div>
            </>
          )}
        </div>
      </div>

      {step === "arrive" && (
        <section aria-label="Arriver" className="mt-4">
          <IntroScene
            color={col.color}
            variant={UNIT_SCENE[unitN] ?? "city"}
            character={character}
            mood={mood}
            kicker={`Unité ${unitN} · ${unitTitle} · Leçon ${lesson.num}`}
            title={lesson.title}
            subtitle={`${lesson.minutes} minutes`}
            quote={lesson.id === "0-1"
              ? `Bonjour ! Je suis ${c.name}. Je suis ${readyFr(character)} !`
              : `Bonjour ! Je suis ${c.name}. On y va !`}
            quoteFa={lesson.id === "0-1" ? `${c.fa} به کلاس شهر اول رسیده و آماده است.` : adaptName(lesson.scene.fa, character)}
          />
          <div className="mt-5 rounded-[28px] border-[3px] bg-white p-5" style={{ borderColor: "var(--line)" }}>
            <p dir="ltr" className="font-baloo text-left text-xl font-bold" style={{ color: col.color }}>
              À la fin de la leçon, je peux…
            </p>
            <ol className="mt-3 space-y-3">
              {lesson.objectifs.map((o, i) => (
                <li key={o.fr} className="flex items-start gap-3">
                  <span className="font-baloo grid h-9 w-9 shrink-0 place-items-center rounded-full text-lg font-extrabold text-white"
                    style={{ background: col.color }} aria-hidden="true">{i + 1}</span>
                  <FrFaText t={o} className="pt-1 text-[19px] font-medium" />
                </li>
              ))}
            </ol>
            <div className="mt-4"><FrFaText t={{ fr: adaptName(lesson.scene.fr, character), fa: adaptName(lesson.scene.fa, character) }} block className="text-[17px] italic leading-relaxed" /></div>
          </div>
        </section>
      )}

      {step === "talk" && (
        <section aria-label="Dialogue" className="mt-5">
          <div className="flex items-end gap-3 rounded-[28px] p-4" style={{ background: col.color, color: col.on }}>
            <div className="rounded-[20px] bg-white/95 px-2 pt-2">
              <Traveller id={character} mood={mood} size={64} />
            </div>
            <div>
              <h2 dir="ltr" className="font-baloo text-left text-3xl font-extrabold">Écoute et lis</h2>
              <H fa="گفت‌وگوی درس؛ روی هر جمله نگه دار تا فارسی‌اش بالای آن بیاید." block className="font-extrabold">Appuie longtemps pour voir le persan.</H>
            </div>
          </div>
          <TalkBubbles lines={talkLines} character={character} slow={slow} color={col.color} on={col.on} lessonId={lesson.id} />
        </section>
      )}

      {step === "market" && sub === 0 && (
        <section aria-label="Les mots" className="mt-5">
          <div className="flex flex-wrap items-end justify-between gap-3 rounded-[28px] p-4" style={{ background: col.color, color: col.on }}>
            <div>
              <h2 dir="ltr" className="font-baloo text-left text-3xl font-extrabold">Le marché des mots</h2>
              <H fa="کارت‌ها را برگردان و معنی‌شان را ببین." block className="font-extrabold">
                Touche une carte pour la retourner. Touche encore pour revenir.
              </H>
            </div>
          </div>
          <ul className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-3" dir="ltr">
            {lesson.vocab.map((item) => (
              <li key={item.w}><VocabCard item={item} character={character} tall /></li>
            ))}
          </ul>
          <p className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm font-bold" style={{ color: "var(--dim)" }}>
            <span className="flex items-center gap-1.5"><GenderMark a="le" /> <span data-fa="مذکر">masculin</span></span>
            <span className="flex items-center gap-1.5"><GenderMark a="la" /> <span data-fa="مؤنث">féminin</span></span>
            <span className="flex items-center gap-1.5"><GenderMark a="l'" /> <span data-fa="قبل از حرف صدادار">avant une voyelle</span></span>
          </p>
        </section>
      )}

      {step === "market" && sub === 1 && (
        <section aria-label="Les cartes" className="mt-5">
          <div className="flex items-end gap-3 rounded-[28px] p-4" style={{ background: col.color, color: col.on }}>
            <div className="rounded-[20px] bg-white/95 px-2 pt-2">
              <Traveller id={character} mood={mood} size={64} />
            </div>
            <div>
              <h2 dir="ltr" className="font-baloo text-left text-3xl font-extrabold">Les cartes</h2>
              <H fa="حالا واژه‌ها را با فلش‌کارت تمرین کن؛ ضعیف‌ها دوباره برمی‌گردند." block className="font-extrabold">Pratique les mots. Les mots difficiles reviennent.</H>
            </div>
          </div>
          <div className="mt-5 rounded-[28px] border-[3px] bg-white p-4 sm:p-5" style={{ borderColor: "var(--line)" }}>
            <Flashcards
              items={lesson.vocab.map((item) => ({ id: `core-${lesson.id}-${item.w}`, v: item }))}
              strength={learner.strength} bigArt character={character} title="Les cartes de la leçon" titleFa="تمرین فلش‌کارت همین درس"
              onRate={(id, known) => { reportMood(known ? "happy" : "oops"); onRate(id, known); }} />
          </div>
        </section>
      )}

      {step === "workshop" && (
        <section aria-label="Grammaire" className="mt-5">
          <div className="flex items-end gap-3 rounded-[28px] p-4" style={{ background: col.color, color: col.on }}>
            <div className="rounded-[20px] bg-white/95 px-2 pt-2">
              <Traveller id={character} mood={mood} size={64} />
            </div>
            <div className="min-w-0">
              <h2 dir="ltr" className="font-baloo text-left text-3xl font-extrabold">{lesson.grammar.title.fr}</h2>
              <H fa={`کارگاه گرامر: ${lesson.grammar.title.fa} · اول کشف کن، بعد بلوک‌ها را بچین.`} block className="font-extrabold">Découvre, puis construis.</H>
            </div>
          </div>
          <div className="mt-4 flex items-center justify-between gap-3" role="status"
            aria-label={more ? `S'entraîner plus, ${moreSub + 1}/${reviewCount}` : `Manche ${round}/3, page ${roundPos + 1}/${roundCount}`}>
            <p dir="ltr" className="font-baloo text-left text-lg font-extrabold" style={{ color: "var(--ink)" }}>
              {more ? "S'entraîner plus" : `Manche ${round}/3`}

            </p>
            <span className="flex gap-1.5" aria-hidden="true">
              {Array.from({ length: more ? reviewCount : roundCount }).map((_, i) => (
                <span key={i} className="h-2.5 rounded-full transition-all"
                  style={{
                    width: (more ? moreSub : roundPos) === i ? 22 : 10,
                    background: (more ? moreSub : roundPos) >= i ? col.color : "var(--line)",
                  }} />
              ))}
            </span>
          </div>
          <div className="mt-4">{workshopScreen()}</div>
        </section>
      )}

      {step === "listen" && (
        <section aria-label="Écouter" className="mt-5">
          <div className="flex items-end gap-3 rounded-[28px] p-4" style={{ background: col.color, color: col.on }}>
            <div className="rounded-[20px] bg-white/95 px-2 pt-2">
              <Traveller id={character} mood={mood} size={64} />
            </div>
            <div>
              <h2 dir="ltr" className="font-baloo text-left text-3xl font-extrabold">
                {sub === 0 ? lesson.phonetique.title.fr : "Écoute et réponds"}
              </h2>
              <H fa={sub === 0 ? `آواشناسی: ${lesson.phonetique.title.fa}` : "شنیدار تازه؛ سؤال‌ها قبل از متن‌اند."} block className="font-extrabold">{sub === 0 ? "Les sons" : "Écoute, puis réponds."}</H>
            </div>
          </div>
          <div className="mt-5 rounded-[28px] border-[3px] bg-white p-4 sm:p-5" style={{ borderColor: "var(--line)" }}>
            {sub === 0 ? <PhonetiqueBlock lesson={lesson} /> : <ListeningBlock lesson={lesson} slow={slow} character={character} />}
          </div>
        </section>
      )}

      {step === "speak" && (
        <section aria-label="Parler, écrire" className="mt-5">
          <div className="flex items-end gap-3 rounded-[28px] p-4" style={{ background: col.color, color: col.on }}>
            <div className="rounded-[20px] bg-white/95 px-2 pt-2">
              <Traveller id={character} mood={mood} size={64} />
            </div>
            <div>
              <h2 dir="ltr" className="font-baloo text-left text-3xl font-extrabold">À toi de parler</h2>
              <H fa="نوبت توست: بگو، بعد بنویس." block className="font-extrabold">
                À toi, {c.name} : parle, puis écris.
                {lesson.id === "0-1" && <> Épelle ton prénom : <span dir="ltr" className="font-baloo">{spelled(character)}</span></>}
              </H>
            </div>
          </div>
          <div className="mt-5 rounded-[28px] border-[3px] bg-white p-4 sm:p-5" style={{ borderColor: "var(--line)" }}>
            <ProductionBlock lesson={lesson} character={character} />
          </div>
        </section>
      )}

      {step === "postcard" && sub === 0 && (
        <section aria-label="Je vérifie" className="mt-5">
          <div className="flex items-end gap-3 rounded-[28px] p-4" style={{ background: col.color, color: col.on }}>
            <div className="rounded-[20px] bg-white/95 px-2 pt-2">
              <Traveller id={character} mood={mood} size={64} />
            </div>
            <div>
              <h2 dir="ltr" className="font-baloo text-left text-3xl font-extrabold">Je vérifie</h2>
              <H fa="بدون کمک جواب بده؛ بعد کارت‌پستال شهر را می‌گیری." block className="font-extrabold">Réponds sans aide. Après, la carte postale !</H>
            </div>
          </div>
          <div className="mt-5 space-y-3">
            {lesson.bilan.map((q, i) => (
              <fieldset key={q.q.fr} className="rounded-[24px] border-[3px] bg-white p-4" style={{ borderColor: "var(--line)" }}>
                <legend className="sr-only">{q.q.fr}</legend>
                <FrFaText t={q.q} block className="text-[17px] font-medium" />
                <div className="mt-3 grid gap-2" dir="ltr">
                  {q.options.map((opt, j) => {
                    const picked = bilanAnswers[i] === j;
                    const right = j === q.answer;
                    return (
                      <button key={opt} type="button" aria-pressed={picked}
                        onClick={() => { setBilanAnswers((a) => a.map((v, k) => (k === i ? j : v))); reportMood(j === q.answer ? "happy" : "oops"); }}
                        className="font-fr rounded-2xl border-[3px] px-4 py-2.5 text-left text-[17px] font-medium"
                        style={{
                          borderColor: bilanAnswers[i] !== null && right ? "#00A676" : picked ? "#FF5A4E" : "var(--line)",
                          background: bilanAnswers[i] !== null && right ? "var(--ok-bg)" : picked ? "var(--bad-bg)" : "var(--surface)",
                          color: bilanAnswers[i] !== null && right ? "var(--ok-fg)" : picked ? "var(--bad-fg)" : "var(--text)",
                        }}>
                        {opt}
                      </button>
                    );
                  })}
                </div>
              </fieldset>
            ))}
          </div>
          {bilanDone && (
            <p role="status" className="mt-4 flex items-center gap-3 text-lg font-extrabold"
              style={{ color: bilanScore === lesson.bilan.length ? "#00785A" : "#D63A2E" }}>
              <Traveller id={character} mood={bilanScore === lesson.bilan.length ? "happy" : "oops"} size={44} />
              <H fa={bilanScore === lesson.bilan.length ? "هر سه درست! آمادهٔ کارت‌پستالی." : `${bilanScore} از ${lesson.bilan.length} درست شد؛ اشکالی ندارد، کارت‌پستال را بگیر و بعداً مرور کن.`}>
                {bilanScore === lesson.bilan.length
                  ? "Trois sur trois ! La carte postale t'attend."
                  : `${bilanScore}/${lesson.bilan.length} — ce n'est pas grave. Prends la carte postale et révise après.`}
              </H>
            </p>
          )}
          <ul className="mt-5 space-y-2">
            {lesson.canDo.map((cd, i) => (
              <li key={cd.fr}>
                <label className="flex cursor-pointer items-start gap-2.5 font-bold">
                  <input type="checkbox" checked={canDo[i]}
                    onChange={() => setCanDo((s) => s.map((v, k) => (k === i ? !v : v)))}
                    className="mt-1.5 h-5 w-5 shrink-0" style={{ accentColor: col.color }} />
                  <FrFaText t={cd} className="text-[16px]" />
                </label>
              </li>
            ))}
          </ul>
        </section>
      )}

      {step === "postcard" && sub === 1 && (
        <section aria-label="Carte postale" className="mt-5">
          <div className="relative overflow-hidden rounded-[32px] border-[3px] bg-white shadow-lg" style={{ borderColor: "var(--line)" }}>
            <div className="p-6" style={{ background: col.color, color: col.on }}>
              <p dir="ltr" className="font-baloo text-left text-lg font-bold opacity-90">Carte postale · Unité {unitN}</p>
              <h2 dir="ltr" className="font-baloo mt-1 text-left text-4xl font-extrabold leading-tight">
                {lesson.id === "0-1" ? <>Bienvenue, {c.name}&nbsp;!</> : <>Bravo, {c.name}&nbsp;!</>}
              </h2>
            </div>
            <div className="flex items-start gap-4 p-6">
              <div className="shrink-0 rounded-[24px] px-2 pt-2" style={{ background: "var(--soft)" }}>
                <Traveller id={character} mood="happy" size={96} />
              </div>
              <div className="min-w-0">
                <p dir="ltr" className="font-baloo text-left text-2xl font-bold">
                  {c.name} est {c.gender === "f" ? "arrivée" : "arrivé"} !
                </p>
                <H fa={lesson.id === "0-1" ? `${c.fa} به شهر اول رسید و الفبا و نشانه‌ها و حرف‌های ساکت را شناخت.` : `${c.fa} درس ${lesson.num} را تمام کرد: ${lesson.fa}`} block className="mt-1 font-bold">
                  <span style={{ color: "var(--dim)" }}>
                    {lesson.id === "0-1"
                      ? `${c.name} est ${c.gender === "f" ? "arrivée" : "arrivé"} dans la première ville : l'alphabet, les accents et les lettres muettes.`
                      : `${c.name} a fini la leçon ${lesson.num} : ${lesson.title}.`}
                  </span>
                </H>
                <ul className="mt-3 space-y-1.5">
                  {lesson.canDo.map((cd) => (
                    <li key={cd.fr} className="flex items-start gap-2 font-bold">
                      <span style={{ color: "#00A676" }}><Icon name="check" size={18} strokeWidth={3} /></span>
                      <FrFaText t={cd} className="text-[15px]" />
                    </li>
                  ))}
                </ul>
              </div>
            </div>
            {stamped && (
              <div className="stamp-in pointer-events-none absolute bottom-24 left-5 grid h-28 w-28 place-items-center rounded-full border-4 text-center"
                style={{ borderColor: "#FF5A4E", color: "#FF5A4E", background: "rgba(255,255,255,0.82)" }} aria-hidden="true">
                <span dir="ltr" className="font-baloo text-lg font-extrabold leading-tight">
                  LIGNE A1<br />{lesson.num} ✓<br />{c.name}
                </span>
              </div>
            )}
          </div>
          <div className="mt-5">
            <H fa="مینی‌ایستگاه این درس هم اینجاست:" block className="mb-2 font-extrabold"><span style={{ color: "var(--dim)" }}>La mini-station de la leçon :</span></H>
            <MediaCard media={media} />
          </div>
        </section>
      )}

      <div className="fixed inset-x-0 bottom-0 z-40 px-4 pb-safe pt-3"
        style={{ background: "linear-gradient(to top, var(--page) 80%, transparent)" }}>
        <div className="mx-auto w-full max-w-3xl">
          {step === "postcard" && sub === 1 ? (
            <div className="flex flex-col gap-2.5">
              {!stamped ? (
                <button type="button" disabled={!bilanDone}
                  onClick={() => { onComplete(lesson.id); setStamped(true); }}
                  className="font-baloo w-full rounded-full px-6 py-4 text-2xl font-extrabold shadow-lg disabled:opacity-40"
                  style={{ background: col.color, color: col.on }}>
                  {bilanDone ? "Tamponner la carte postale" : "Réponds d'abord aux trois questions"}
                </button>
              ) : (
                <>
                  {nextLesson ? (
                  <button type="button" onClick={() => onNextLesson(nextLesson.id)}
                    className="font-baloo w-full rounded-full px-6 py-4 text-2xl font-extrabold shadow-lg"
                    style={{ background: col.color, color: col.on }}>
                    <span data-fa={`درس بعدی: ${nextLesson.num} ${nextLesson.fa}`}>Leçon suivante : {nextLesson.num} {nextLesson.title}</span>
                  </button>
                  ) : (
                  <button type="button" onClick={onHome}
                    className="font-baloo w-full rounded-full px-6 py-4 text-2xl font-extrabold shadow-lg"
                    style={{ background: col.color, color: col.on }}>
                    <span data-fa="پایان سفر A1 — برگشت به مسیر">Fin du voyage A1 — retour au chemin</span>
                  </button>
                  )}
                  <button type="button" onClick={onHome}
                    className="w-full rounded-full border-[3px] bg-white px-6 py-3 text-lg font-extrabold"
                    style={{ borderColor: "var(--ink)", color: "var(--ink)" }}>
                    <span data-fa="برگشت به مسیر سفر">Retour au voyage</span>
                  </button>
                </>
              )}
            </div>
          ) : (
            <button type="button" onClick={next}
              disabled={step === "workshop" && ((points.length > 0 && localSub === 0 && !discoveredPts.has(pointIdx)) || (points.length === 0 && sub === 1 && !discoveredPts.has(0)))}
              className="font-baloo w-full rounded-full px-6 py-4 text-2xl font-extrabold text-white shadow-lg disabled:opacity-40"
              style={{ background: col.color }}>
              <span data-fa={more ? "تمرین بیشتر" : step === "arrive" ? `بزن بریم، ${c.fa}!` : step === "postcard" && sub === 0 ? "گرفتن کارت‌پستال" : "ادامه"}>
                {more ? (moreSub + 1 < reviewCount ? "Exercice suivant" : "Retour à la leçon")
                  : step === "arrive" ? `On y va, ${c.name} !`
                  : step === "postcard" && sub === 0 ? "Prendre la carte postale"
                  : "Continuer"}
              </span>
            </button>
          )}
          {done && step !== "postcard" && (
            <p className="mt-1.5 text-center text-sm font-extrabold" style={{ color: "#00785A" }} role="status">
              <H fa="این درس قبلاً تمام شده؛ داری مرور می‌کنی.">Leçon déjà terminée : tu révises.</H>
            </p>
          )}
        </div>
      </div>
    </main>
    </MoodCtx.Provider>
  );
}

function TalkBubbles({ lines, character, slow, color = "#3D5AFE", on = "#FFFFFF", lessonId }: {
  lines: { who: string; fr: string; fa: string }[];
  character: CharId;
  slow: boolean;
  color?: string;
  on?: string;
  lessonId?: string;
}) {
  const c = charOf(character);
  const [shown, setShown] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [current, setCurrent] = useState(-1);
  useEffect(() => {
    const reduced = window.matchMedia?.("(prefers-reduced-motion: reduce)").matches;
    if (reduced) { setShown(lines.length); return; }
    setShown(0);
    const iv = window.setInterval(() => {
      setShown((n) => {
        if (n >= lines.length) { window.clearInterval(iv); return n; }
        return n + 1;
      });
    }, 520);
    return () => window.clearInterval(iv);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => stopSpeech, []);
  const useMp3 = lessonId === "0-1";
  const playLine = (i: number, done?: () => void) => {
    const line = lines[i]!;
    if (useMp3) {
      const src = dialogueAudio01(i, character);
      if (src) {
        playMp3(src, slow, done, () => speak(line.fr, slow, done));
        return;
      }
    }
    speak(line.fr, slow, done);
  };
  const playAll = () => {
    if (playing) { stopSpeech(); setPlaying(false); setCurrent(-1); return; }
    setShown(lines.length);
    setPlaying(true);
    if (!useMp3) {
      speakSeq(lines.map((l) => l.fr), slow, setCurrent, () => { setPlaying(false); setCurrent(-1); });
      return;
    }
    let i = 0;
    const next = () => {
      if (i >= lines.length) { setPlaying(false); setCurrent(-1); return; }
      setCurrent(i);
      const idx = i;
      i += 1;
      playLine(idx, next);
    };
    next();
  };
  return (
    <div>
      <div className="mt-4 flex flex-wrap items-center gap-2">
        <button type="button" onClick={playAll} aria-label={playing ? "Arrêter" : "Écouter le dialogue"} data-fa={playing ? "توقف" : "پخش کل گفت‌وگو"}
          className="font-baloo flex items-center gap-2 rounded-full px-5 py-2.5 text-lg font-extrabold text-white"
          style={{ background: "#FF5A4E", color: "var(--ink)" }}>
          <Icon name={playing ? "stop" : "play"} size={18} /> {playing ? "Arrêter" : "Écouter le dialogue"}
        </button>
        {shown < lines.length && (
          <button type="button" onClick={() => setShown(lines.length)}
            className="rounded-full border-[3px] bg-white px-4 py-2 font-extrabold"
            style={{ borderColor: "var(--line)", color: "var(--ink)" }}>
            Tout montrer
          </button>
        )}
      </div>
      <ol className="mt-5 space-y-3" dir="ltr">
        {lines.slice(0, shown).map((line, i) => {
          const mine = line.who === c.name;
          const teacher = line.who.startsWith("Mme");
          return (
            <li key={i} className={`bubble-in flex items-end gap-2.5 ${mine ? "flex-row-reverse" : ""}`}>
              {mine ? (
                <span className="shrink-0 rounded-[16px] px-1 pt-1" style={{ background: "var(--soft)" }} aria-hidden="true">
                  <Traveller id={character} mood="hello" size={40} />
                </span>
              ) : (
                <span className="font-baloo grid h-11 w-11 shrink-0 place-items-center rounded-full text-lg font-extrabold text-white"
                  style={{ background: teacher ? "#8E5CF7" : "#00A676" }} aria-hidden="true">
                  {line.who.replace("Mme ", "").charAt(0)}
                </span>
              )}
              <div className={`max-w-[84%] rounded-[22px] px-4 py-3 shadow-sm ${current === i ? "speaking-now" : ""}`}
                style={{
                  background: mine ? color : "var(--soft)",
                  color: mine ? on : "var(--ink)",
                  borderBottomRightRadius: mine ? 6 : 22,
                  borderBottomLeftRadius: mine ? 22 : 6,
                }}>
                <p className="font-baloo text-[13px] font-bold uppercase tracking-wide" style={{ opacity: 0.85 }}>{line.who}</p>
                <div className="mt-0.5 flex items-start gap-2">
                  <Fr fr={line.fr} fa={line.fa} className="text-[19px] font-medium leading-snug" />
                  <AudioBtn text={line.fr} slow={slow} small label={`Écoute la phrase ${i + 1}`} onPlay={useMp3 ? (done) => { setCurrent(i); playLine(i, () => { setCurrent(-1); done(); }); } : undefined} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}


/* ---------------- app ---------------- */

type View = { name: "home" } | { name: "unit"; n: number } | { name: "deck"; n: number } | { name: "lesson"; id: string } | { name: "map"; focus?: string };

export function App() {
  const queryClient = useQueryClient();
  const today = useMemo(() => {
    const d = new Date();
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  }, []);
  const progress = useQuery({ queryKey: ["progress", today], queryFn: () => api.getProgress({ today }) });
  const save = useMutation({
    mutationFn: (state: string) => api.saveState({ state }),
    onSuccess: (data) => queryClient.setQueryData(["progress", today], data),
    onError: () => {},
  });

  const [view, setView] = useState<View>({ name: "home" });
  const [night, setNight] = useState(() => typeof window !== "undefined" && window.matchMedia?.("(prefers-color-scheme: dark)").matches);
  const [learner, setLearner] = useState<Learner>(EMPTY);
  const hydrated = useRef(false);
  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    if (progress.data && !hydrated.current) {
      hydrated.current = true;
      try {
        const parsed = JSON.parse(progress.data.state) as {
          done?: unknown; strength?: unknown; projet?: unknown; unitBilan?: unknown; character?: unknown;
        };
        const projet: Record<string, boolean> = {};
        if (parsed.projet === true) projet["1"] = true;
        else if (parsed.projet && typeof parsed.projet === "object") {
          for (const [k, v] of Object.entries(parsed.projet as Record<string, unknown>)) {
            if (v === true) projet[k] = true;
          }
        }
        const unitBilan: Record<string, number> = {};
        if (typeof parsed.unitBilan === "number") unitBilan["1"] = parsed.unitBilan;
        else if (parsed.unitBilan && typeof parsed.unitBilan === "object") {
          for (const [k, v] of Object.entries(parsed.unitBilan as Record<string, unknown>)) {
            if (typeof v === "number") unitBilan[k] = v;
          }
        }
        setLearner({
          done: Array.isArray(parsed.done) ? parsed.done.filter((x): x is string => typeof x === "string") : [],
          strength: parsed.strength && typeof parsed.strength === "object" ? parsed.strength as Record<string, number> : {},
          projet,
          unitBilan,
          character: typeof parsed.character === "string" ? parsed.character : undefined,
        });
      } catch { /* keep empty */ }
      setReady(true);
    }
  }, [progress.data]);

  const update = useCallback((next: Learner) => {
    setLearner(next);
    if (saveTimer.current) window.clearTimeout(saveTimer.current);
    saveTimer.current = window.setTimeout(() => save.mutate(JSON.stringify(next)), 500);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const rate = useCallback((id: string, known: boolean) => {
    setLearner((prev) => {
      const next: Learner = {
        ...prev,
        strength: { ...prev.strength, [id]: known ? (prev.strength[id] ?? 0) + 1 : 0 },
      };
      if (saveTimer.current) window.clearTimeout(saveTimer.current);
      saveTimer.current = window.setTimeout(() => save.mutate(JSON.stringify(next)), 500);
      return next;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const completeLesson = (id: string) => {
    if (!learner.done.includes(id)) update({ ...learner, done: [...learner.done, id] });
  };
  const streak = progress.data?.streak ?? 0;
  const lessonIndex = view.name === "lesson" ? ALL_LESSONS.findIndex((e) => e.lesson.id === view.id) : -1;
  const lessonEntry = lessonIndex >= 0 ? ALL_LESSONS[lessonIndex] : undefined;
  const nextEntry = lessonIndex >= 0 ? ALL_LESSONS[lessonIndex + 1] : undefined;
  const viewContent = view.name === "unit" || view.name === "deck"
    ? COURSE.find((c) => c.n === view.n) ?? COURSE[0]!
    : undefined;
  const viewUnit = viewContent ? UNITS.find((u) => u.n === viewContent.n) ?? UNITS[0]! : undefined;
  const [anchorGrammar, setAnchorGrammar] = useState(false);
  const [ready, setReady] = useState(false);
  const [choosing, setChoosing] = useState(false);
  const [chooseReturn, setChooseReturn] = useState<View | null>(null);
  const character = charOf(learner.character).id;
  const showChoose = ready && (!learner.character || choosing);
  const go = (v: View) => { setAnchorGrammar(false); setView(v); window.scrollTo({ top: 0 }); };
  const openLessonFromMap = (id: string) => { setAnchorGrammar(true); setView({ name: "lesson", id }); };

  return (
    <>
      <HoldLayer />
      <div dir="ltr" data-theme={night ? "night" : "day"} className="font-fr min-h-screen"
        style={{ background: "var(--page)", color: "var(--ink)" }}>
        <SafeAreaTopScrim backgroundColor="var(--page)" />
        {!showChoose && view.name !== "home" && !(view.name === "lesson" && lessonEntry && CITY_UNITS.has(lessonEntry.content.n)) && view.name !== "unit" && view.name !== "deck" && view.name !== "map" && (<header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 pb-1 pt-4 sm:px-6">
          <button type="button" onClick={() => setView({ name: "home" })} aria-label="Retour au voyage" data-fa="برگشت به فهرست دوره"
            className="flex items-baseline gap-2">
            <span dir="ltr" className="font-baloo text-[28px] font-extrabold">Ligne <span style={{ color: "#3D5AFE" }}>A1</span></span>
            <span className="text-sm font-bold" style={{ color: "var(--dim)" }} data-fa="فرانسه از صفر">Le français, pas à pas</span>
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => go({ name: "map" })} aria-label="Carte de grammaire" data-fa="بازکردن نقشهٔ گرامر"
              aria-current={!showChoose && (view.name as string) === "map" ? "page" : undefined}
              className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-extrabold"
              style={!showChoose && (view.name as string) === "map"
                ? { background: "var(--teal-bg)", borderColor: "var(--ok-border)", color: "#fff" }
                : { borderColor: "var(--border)", background: "var(--surface)" }}>
              <Icon name="pinIcon" size={15} /> Carte de grammaire
            </button>
            <span className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-extrabold"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }} aria-label={`${streak} jours`} data-fa={`${streak} روز پیاپی`}>
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: "var(--coral-bg)" }} aria-hidden="true" />
              {streak} jours
            </span>
            <button type="button" onClick={() => setNight((n) => !n)} aria-pressed={night}
              aria-label={night ? "Mode jour" : "Mode nuit"} data-fa={night ? "حالت روشن" : "حالت شب"}
              className="grid h-9 w-9 place-items-center rounded-full border"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
              <Icon name={night ? "sun" : "moon"} size={17} />
            </button>
          </div>
        </header>)}

        {showChoose ? (
          <ChooseScreen current={learner.character}
            onCancel={learner.character ? () => setChoosing(false) : undefined}
            onPick={(id) => { update({ ...learner, character: id }); setChoosing(false); go(chooseReturn ?? { name: "home" }); setChooseReturn(null); }} />
        ) : view.name === "home" && (
          <HomePath learner={learner} character={character} streak={streak}
            night={night} onToggleNight={() => setNight((v) => !v)}
            onOpenUnit={(n) => go({ name: "unit", n })}
            onOpenLesson={(id) => go({ name: "lesson", id })}
            onOpenMap={() => go({ name: "map" })}
            onOpenDeck={(n) => go({ name: "deck", n })}
            onChangeCharacter={() => setChoosing(true)} />
        )}
        {!showChoose && view.name === "unit" && viewContent && viewUnit && (
          <UnitView key={viewContent.n} content={viewContent} unit={viewUnit} learner={learner} character={character}
            streak={streak}
            night={night} onToggleNight={() => setNight((v) => !v)}
            onHome={() => go({ name: "home" })} onOpenMap={() => go({ name: "map" })}
            onChangeCharacter={() => { setChooseReturn(view); setChoosing(true); }}
            onOpenLesson={(id) => go({ name: "lesson", id })}
            onOpenDeck={() => go({ name: "deck", n: viewContent.n })}
            onBack={() => go({ name: "home" })}
            onProjet={(done) => update({ ...learner, projet: { ...learner.projet, [String(viewContent.n)]: done } })}
            onUnitBilan={(score) => update({
              ...learner,
              unitBilan: { ...learner.unitBilan, [String(viewContent.n)]: Math.max(score, learner.unitBilan[String(viewContent.n)] ?? 0) },
            })} />
        )}
        {!showChoose && view.name === "deck" && viewContent && viewUnit && (
          <DeckView key={viewContent.n} content={viewContent} unit={viewUnit} learner={learner} onRate={rate}
            character={character} streak={streak}
            night={night} onToggleNight={() => setNight((v) => !v)}
            onHome={() => go({ name: "home" })} onOpenMap={() => go({ name: "map" })}
            onChangeCharacter={() => { setChooseReturn(view); setChoosing(true); }}
            onBack={() => go({ name: "unit", n: viewContent.n })} />
        )}
        {!showChoose && (view.name as string) === "map" && (
          <GrammarMapPage learner={learner} focusPointId={view.name === "map" ? view.focus : undefined} character={character}
            streak={streak}
            night={night} onToggleNight={() => setNight((v) => !v)}
            onHome={() => go({ name: "home" })}
            onChangeCharacter={() => { setChooseReturn(view); setChoosing(true); }}
            onOpenLesson={openLessonFromMap}
            onBack={() => go({ name: "home" })} />
        )}
        {!showChoose && view.name === "lesson" && lessonEntry && CITY_UNITS.has(lessonEntry.content.n) && (
          <CityLesson key={lessonEntry.lesson.id} lesson={lessonEntry.lesson}
            unitN={lessonEntry.content.n} unitTitle={lessonEntry.unit.title}
            nextLesson={nextEntry ? { id: nextEntry.lesson.id, num: nextEntry.lesson.num, title: nextEntry.lesson.title, fa: nextEntry.lesson.fa } : null}
            learner={learner} character={character}
            media={lessonEntry.content.media[lessonEntry.lesson.mediaIndex] ?? lessonEntry.content.media[0]!}
            streak={streak}
            night={night} onToggleNight={() => setNight((v) => !v)}
            onRate={rate} onComplete={completeLesson}
            onBack={() => go({ name: "unit", n: lessonEntry.content.n })}
            onHome={() => go({ name: "home" })}
            onNextLesson={(id) => go({ name: "lesson", id })}
            onOpenMap={(pointId) => go({ name: "map", focus: pointId })}
            onChangeCharacter={() => { setChooseReturn(view); setChoosing(true); }} />
        )}
        {!showChoose && view.name === "lesson" && lessonEntry && !CITY_UNITS.has(lessonEntry.content.n) && (
          <LessonView key={lessonEntry.lesson.id}
            content={lessonEntry.content} unit={lessonEntry.unit} lesson={lessonEntry.lesson}
            next={nextEntry ? { content: nextEntry.content, lesson: nextEntry.lesson } : null}
            learner={learner} onRate={rate}
            onComplete={completeLesson}
            onBack={() => go({ name: "unit", n: lessonEntry.content.n })}
            onNextLesson={(id) => go({ name: "lesson", id })}
            onOpenMap={(pointId) => go({ name: "map", focus: pointId })}
            anchorGrammar={anchorGrammar} />
        )}

      </div>
    </>
  );
}
