import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { SafeAreaTopScrim } from "@hatch/space-sdk/client";
import { api } from "./api";
import {
  UNITS, UNIT1,
  type Lesson, type Vocab, type Exercise, type Media, type FrFa, type Unit, type UnitContent,
} from "./data";
import { UNIT0, UNIT2, UNIT3 } from "./units-a";
import { UNIT4, UNIT5, UNIT6 } from "./units-b";
import { UNIT7, UNIT8 } from "./units-c";
import { UNIT9, UNIT10 } from "./units-d";
import {
  TERRITORIES, LESSON_MAP_POINT, UNIT0_GRAMMAR, IRREGULAR, PRONOUNS, SPELLING_CHANGES,
  findMapPoint, regularForms,
  type GExercise, type SegRole, type Segment, type VerbForm,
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
};
const EMPTY: Learner = { done: [], strength: {}, projet: {}, unitBilan: {} };

const faNum = (n: number) => n.toLocaleString("fa-IR");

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
function stopSpeech() {
  if ("speechSynthesis" in window) window.speechSynthesis.cancel();
}

/* ---------------- icons (original pictograms) ---------------- */

const PATHS: Record<string, string> = {
  volume: "M11 5 6 9H3v6h3l5 4z M15.5 8.5a5 5 0 0 1 0 7 M18.5 5.5a9 9 0 0 1 0 13",
  play: "M7 4.5v15l13-7.5z",
  stop: "M6 6h12v12H6z",
  check: "M4 12.5 9.5 18 20 6.5",
  x: "M6 6l12 12M18 6L6 18",
  back: "M9 6l6 6-6 6",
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
};

function Icon({ name, size = 20, strokeWidth = 1.9 }: { name: string; size?: number; strokeWidth?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={strokeWidth}
      strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="shrink-0">
      <path d={PATHS[name] ?? PATHS.star} />
    </svg>
  );
}

function Pictogram({ icon, color, size = 84 }: { icon: string; color: string; size?: number }) {
  return (
    <span className="relative grid place-items-center overflow-hidden rounded-xl" style={{ width: size, height: size, background: color }} aria-hidden="true">
      <span className="absolute -bottom-4 -left-4 h-12 w-12 rounded-full bg-white/20" />
      <span className="absolute -right-3 -top-5 h-10 w-10 rounded-full bg-black/10" />
      <span className="relative text-white"><Icon name={icon} size={size * 0.52} strokeWidth={1.7} /></span>
    </span>
  );
}

function GenderMark({ a }: { a?: "le" | "la" | "l'" }) {
  if (!a) return null;
  if (a === "le") return (
    <span className="inline-flex items-center gap-1" aria-label="مذکر" title="مذکر — le">
      <span className="inline-block h-3 w-3 rounded-[2px]" style={{ background: "#2E6E9E" }} aria-hidden="true" />
      <span className="font-fr text-sm font-semibold" style={{ color: "#2E6E9E" }}>le</span>
    </span>
  );
  if (a === "la") return (
    <span className="inline-flex items-center gap-1" aria-label="مؤنث" title="مؤنث — la">
      <span className="inline-block h-3 w-3 rounded-full" style={{ background: "#D9482B" }} aria-hidden="true" />
      <span className="font-fr text-sm font-semibold" style={{ color: "#D9482B" }}>la</span>
    </span>
  );
  return (
    <span className="inline-flex items-center gap-1" aria-label="قبل از حرف صدادار" title="l' — قبل از حرف صدادار">
      <span className="inline-block h-3 w-3 rotate-45" style={{ background: "#7A5EA8" }} aria-hidden="true" />
      <span className="font-fr text-sm font-semibold" style={{ color: "#7A5EA8" }}>l'</span>
    </span>
  );
}

/* ---------------- hold-to-translate ---------------- */

const PinCtx = createContext(false);

function Fr({ fr, fa, className = "", block = false }: { fr: string; fa: string; className?: string; block?: boolean }) {
  const pin = useContext(PinCtx);
  const [show, setShow] = useState(false);
  const timer = useRef<number | null>(null);
  const clear = () => { if (timer.current) { window.clearTimeout(timer.current); timer.current = null; } };
  const press = (delay: number) => { clear(); timer.current = window.setTimeout(() => setShow(true), delay); };
  const release = () => { clear(); setShow(false); };
  useEffect(() => clear, []);

  if (pin) {
    return (
      <span dir="ltr" className={`${block ? "block" : "inline-block"} text-left ${className}`}>
        <span className="font-fr">{fr}</span>
        <span dir="rtl" className="block text-right text-[0.82em] font-bold leading-snug" style={{ color: "var(--coral)" }}>{fa}</span>
      </span>
    );
  }
  return (
    <span
      dir="ltr"
      role="button"
      tabIndex={0}
      aria-label={`${fr} — برای دیدن معنی فارسی نگه دار`}
      className={`holdable font-fr text-left ${block ? "block" : ""} ${className}`}
      onPointerDown={(e) => press(e.pointerType === "mouse" ? 180 : 330)}
      onPointerUp={release}
      onPointerLeave={release}
      onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setShow(true); } }}
      onKeyUp={(e) => { if (e.key === "Enter" || e.key === " ") setShow(false); }}
      onBlur={release}
    >
      {fr}
      {show && <span dir="rtl" role="tooltip" className="hold-tip">{fa}</span>}
    </span>
  );
}

function FrFaText({ t, className = "", block = false }: { t: FrFa; className?: string; block?: boolean }) {
  return <Fr fr={t.fr} fa={t.fa} className={className} block={block} />;
}

function AudioBtn({ text, slow = false, label, small = false }: { text: string; slow?: boolean; label?: string; small?: boolean }) {
  return (
    <button type="button" aria-label={label ?? `پخش صدای ${text}`} onClick={() => speak(text, slow)}
      className={`grid shrink-0 place-items-center rounded-full text-white ${small ? "h-9 w-9" : "h-11 w-11"}`}
      style={{ background: slow ? "var(--dim)" : "var(--teal)" }}>
      <Icon name="volume" size={small ? 17 : 20} />
    </button>
  );
}

/* ---------------- lesson sections ---------------- */

function Section({ id, kicker, title, fa, children, tint }: {
  id: string; kicker: string; title: string; fa: string; children: ReactNode; tint?: string;
}) {
  return (
    <section id={id} aria-label={fa} className="scroll-mt-36 rounded-2xl border p-4 sm:p-6"
      style={{ borderColor: "var(--border)", background: tint ?? "var(--surface)" }}>
      <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: "var(--coral)" }}>{kicker}</p>
      <div className="mt-1 flex flex-wrap items-baseline gap-x-3">
        <h3 dir="ltr" className="font-display text-left text-2xl font-bold sm:text-3xl">{title}</h3>
        <span className="text-sm font-bold" style={{ color: "var(--dim)" }}>{fa}</span>
      </div>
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
      <div className="mt-4 flex flex-wrap items-center gap-2" dir="rtl">
        <button type="button" onClick={playAll} aria-label={playing ? "توقف پخش گفت‌وگو" : "پخش کامل گفت‌وگو"}
          className="flex items-center gap-2 rounded-full px-5 py-2.5 font-extrabold text-white" style={{ background: "var(--coral)" }}>
          <Icon name={playing ? "stop" : "play"} size={18} /> {playing ? "توقف" : "پخش کل گفت‌وگو"}
        </button>
        <button type="button" onClick={() => setSlow((s) => !s)} aria-pressed={slow}
          className="rounded-full border-2 px-4 py-2 font-bold"
          style={{ borderColor: slow ? "var(--teal)" : "var(--border)", color: slow ? "var(--teal)" : "var(--dim)" }}>
          سرعت آهسته {slow ? "روشن" : "خاموش"}
        </button>
        <span className="text-sm font-bold" style={{ color: "var(--dim)" }}>روی هر جمله نگه دار تا معنی فارسی‌اش بالای آن بیاید.</span>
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
                  <AudioBtn text={line.fr} slow={slow} small label={`پخش جملهٔ ${faNum(i + 1)}`} />
                </div>
              </div>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function VocabGrid({ vocab }: { vocab: Vocab[] }) {
  return (
    <ul className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-4" dir="ltr">
      {vocab.map((item) => (
        <li key={item.w} className="flex flex-col rounded-2xl border p-3" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
          <Pictogram icon={item.icon} color={item.c} size={76} />
          <div className="mt-2.5 flex items-start justify-between gap-1">
            <p className="font-fr text-left text-[19px] font-semibold leading-tight">
              <GenderMark a={item.a} /> {item.a ? item.w.replace(/^(le |la |l')/, "") : item.w}
            </p>
            <AudioBtn text={item.w.replace(" / ", ", ")} small label={`پخش صدای ${item.w}`} />
          </div>
          <Fr fr={item.ex} fa={item.exFa} className="mt-1 text-[15px] leading-snug" />
        </li>
      ))}
    </ul>
  );
}

/* flashcards with spaced review: weak words first, weak return in-session */
function Flashcards({ items, strength, onRate, titleFa }: {
  items: { id: string; v: Vocab }[];
  strength: Record<string, number>;
  onRate: (id: string, known: boolean) => void;
  titleFa: string;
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
      <div className="rounded-2xl border-2 border-dashed p-6 text-center" style={{ borderColor: "var(--teal)" }} role="status">
        <p dir="ltr" className="font-display text-2xl font-bold">Bravo !</p>
        <p className="mt-1 font-bold">هر {faNum(total)} کارت این دور را بلد بودی. کلمه‌های ضعیف‌تر دفعهٔ بعد اول می‌آیند.</p>
        <button type="button" onClick={restart} className="mt-4 rounded-full px-5 py-2.5 font-extrabold text-white" style={{ background: "var(--teal)" }}>
          یک دور دیگر
        </button>
      </div>
    );
  }
  const knownBefore = (strength[currentId ?? ""] ?? 0) > 0;
  return (
    <div>
      <div className="flex items-center justify-between gap-3">
        <p className="font-bold">{titleFa}</p>
        <p className="font-code text-sm font-bold" style={{ color: "var(--dim)" }} dir="ltr">{doneCount} / {total}</p>
      </div>
      <div className="mt-2 h-2 overflow-hidden rounded-full" style={{ background: "var(--border)" }} role="progressbar"
        aria-valuenow={doneCount} aria-valuemin={0} aria-valuemax={total} aria-label="پیشرفت فلش‌کارت‌ها">
        <div className="h-full rounded-full transition-all" style={{ width: `${(doneCount / Math.max(1, total)) * 100}%`, background: "var(--teal)" }} />
      </div>
      <div className="flip-scene mx-auto mt-4 max-w-md" style={{ height: 250 }}>
        <div className={`flip-inner h-full ${flipped ? "flipped" : ""}`}>
          <button type="button" onClick={() => setFlipped(true)} aria-label={`فلش‌کارت ${current.w}، برای دیدن معنی بزن`}
            className="flip-face flex w-full flex-col items-center justify-center gap-3 rounded-3xl border-2 p-5"
            style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
            <Pictogram icon={current.icon} color={current.c} size={92} />
            <span dir="ltr" className="font-fr text-center text-3xl font-semibold">
              <GenderMark a={current.a} /> {current.a ? current.w.replace(/^(le |la |l')/, "") : current.w}
            </span>
            {knownBefore && <span className="rounded-full px-3 py-0.5 text-xs font-bold text-white" style={{ background: "var(--teal)" }}>قبلاً بلد بودی</span>}
            <span className="text-sm font-bold" style={{ color: "var(--dim)" }}>برای دیدن معنی بزن</span>
          </button>
          <div className="flip-face flip-back flex w-full flex-col items-center justify-center gap-2.5 rounded-3xl border-2 p-5 text-center"
            style={{ borderColor: "var(--teal)", background: "var(--sage)" }}>
            <p className="text-3xl font-extrabold">{current.fa}</p>
            <div dir="ltr" className="flex items-center gap-2">
              <Fr fr={current.ex} fa={current.exFa} className="text-lg" />
              <AudioBtn text={current.ex} small label="پخش جملهٔ نمونه" />
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto mt-4 flex max-w-md items-center justify-center gap-3">
        <AudioBtn text={current.w.replace(" / ", ", ")} label={`پخش صدای ${current.w}`} />
        {flipped ? (
          <>
            <button type="button" onClick={() => rate(false)}
              className="flex items-center gap-1.5 rounded-full border-2 px-5 py-2.5 font-extrabold"
              style={{ borderColor: "var(--coral)", color: "var(--coral)" }}>
              <Icon name="x" size={17} /> هنوز نه
            </button>
            <button type="button" onClick={() => rate(true)}
              className="flex items-center gap-1.5 rounded-full px-5 py-2.5 font-extrabold text-white" style={{ background: "var(--teal)" }}>
              <Icon name="check" size={17} /> بلدم
            </button>
          </>
        ) : (
          <button type="button" onClick={() => setFlipped(true)}
            className="rounded-full px-6 py-2.5 font-extrabold text-white" style={{ background: "var(--ink)", color: "var(--bg)" }}>
            نشانم بده
          </button>
        )}
      </div>
    </div>
  );
}

/* ---------------- exercises ---------------- */

function ChoiceExercise({ q, options, answer, why }: { q: FrFa; options: string[]; answer: number; why: string }) {
  const [picked, setPicked] = useState<number | null>(null);
  return (
    <fieldset className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
      <legend className="sr-only">{q.fa}</legend>
      <FrFaText t={q} block className="text-[17px] font-medium" />
      <div className="mt-3 grid gap-2" dir="ltr">
        {options.map((opt, i) => {
          const state = picked === null ? "idle" : i === answer ? "right" : i === picked ? "wrong" : "idle";
          return (
            <button key={opt} type="button" onClick={() => setPicked(i)} aria-pressed={picked === i}
              className="font-fr rounded-xl border-2 px-4 py-2.5 text-left text-[17px] font-medium"
              style={{
                borderColor: state === "right" ? "var(--teal)" : state === "wrong" ? "var(--coral)" : "var(--border)",
                background: state === "right" ? "var(--sage)" : state === "wrong" ? "var(--rose)" : "var(--surface)",
              }}>
              {opt}
              {state === "right" && <span className="float-right" style={{ color: "var(--teal)" }}><Icon name="check" size={19} /></span>}
              {state === "wrong" && <span className="float-right" style={{ color: "var(--coral)" }}><Icon name="x" size={19} /></span>}
            </button>
          );
        })}
      </div>
      {picked !== null && (
        <p role="status" className="mt-3 font-bold" style={{ color: picked === answer ? "var(--teal)" : "var(--coral)" }}>
          {picked === answer ? "درست است! " : "نه دقیقاً. "}{why}
        </p>
      )}
    </fieldset>
  );
}

const norm = (s: string) => s.trim().toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[’]/g, "'");

function FillExercise({ ex }: { ex: Extract<Exercise, { kind: "fill" }> }) {
  const [value, setValue] = useState("");
  const [state, setState] = useState<null | boolean>(null);
  const check = () => setState(ex.answer.some((a) => norm(a) === norm(value)));
  return (
    <div className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <div dir="ltr" className="font-fr mt-3 flex flex-wrap items-center gap-2 text-left text-[19px]">
        <span>{ex.before}</span>
        <input value={value} onChange={(e) => { setValue(e.target.value); setState(null); }}
          onKeyDown={(e) => { if (e.key === "Enter") check(); }}
          aria-label="جای خالی را پر کن" autoComplete="off" autoCapitalize="none"
          className="w-36 rounded-lg border-2 px-3 py-1.5 text-center font-semibold"
          style={{ borderColor: state === true ? "var(--teal)" : state === false ? "var(--coral)" : "var(--border)", background: "var(--surface)", color: "var(--text)" }} />
        <span>{ex.after}</span>
        <button type="button" onClick={check} className="rounded-full px-4 py-1.5 text-base font-extrabold text-white" style={{ background: "var(--teal)" }}>
          بررسی
        </button>
      </div>
      {state !== null && (
        <p role="status" className="mt-3 font-bold" style={{ color: state ? "var(--teal)" : "var(--coral)" }}>
          {state ? "درست است! " : `نه؛ جواب درست «${ex.answer[0]}» است. `}{ex.why}
        </p>
      )}
    </div>
  );
}

function BuildExercise({ ex }: { ex: Extract<Exercise, { kind: "build" }> }) {
  const shuffled = useMemo(() => [...ex.words].sort((a, b) => (a.length * 7 + a.charCodeAt(0)) - (b.length * 7 + b.charCodeAt(0))), [ex]);
  const [picked, setPicked] = useState<string[]>([]);
  const [state, setState] = useState<null | boolean>(null);
  const remaining = shuffled.filter((w, i) => shuffled.indexOf(w) === i ? picked.filter((p) => p === w).length < shuffled.filter((s) => s === w).length : true);
  const sentence = picked.length
    ? picked.join(" ").replace(/^./, (c) => c.toUpperCase()) + (ex.answer.endsWith("?") ? " ?" : ".")
    : "";
  const check = () => setState(norm(sentence) === norm(ex.answer));
  return (
    <div className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <div dir="ltr" className="mt-3 min-h-[52px] rounded-xl border-2 border-dashed px-3 py-2" style={{ borderColor: "var(--border)" }}
        aria-label="جملهٔ ساخته‌شده">
        <p className="font-fr text-left text-[19px] font-medium">{sentence || <span style={{ color: "var(--dim)" }}>…</span>}</p>
      </div>
      <div dir="ltr" className="mt-3 flex flex-wrap gap-2">
        {remaining.map((w, i) => (
          <button key={`${w}-${i}`} type="button" onClick={() => { setPicked((p) => [...p, w]); setState(null); }}
            aria-label={`افزودن کلمهٔ ${w}`}
            className="font-fr rounded-full border-2 px-4 py-1.5 text-[17px] font-semibold"
            style={{ borderColor: "var(--teal)", color: "var(--teal-dark)", background: "var(--surface)" }}>
            {w}
          </button>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={check} disabled={picked.length !== ex.words.length}
          className="rounded-full px-4 py-1.5 font-extrabold text-white disabled:opacity-40" style={{ background: "var(--teal)" }}>
          بررسی
        </button>
        <button type="button" onClick={() => { setPicked([]); setState(null); }}
          className="rounded-full border-2 px-4 py-1.5 font-bold" style={{ borderColor: "var(--border)" }}>
          از اول
        </button>
      </div>
      {state !== null && (
        <p role="status" className="mt-3 font-bold" style={{ color: state ? "var(--teal)" : "var(--coral)" }}>
          {state ? "درست است! " : `نه؛ جملهٔ درست: ${ex.answer} `}{ex.why}
        </p>
      )}
    </div>
  );
}

function ExerciseView({ ex }: { ex: Exercise }) {
  if (ex.kind === "choice") return <ChoiceExercise q={ex.q} options={ex.options} answer={ex.answer} why={ex.why} />;
  if (ex.kind === "fill") return <FillExercise ex={ex} />;
  return <BuildExercise ex={ex} />;
}

function GrammarBlock({ lesson }: { lesson: Lesson }) {
  const g = lesson.grammar;
  const [ruleOpen, setRuleOpen] = useState(false);
  return (
    <div className="space-y-5">
      <div>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>1 · Observe</p>
        <ul className="mt-2 space-y-2" dir="ltr">
          {g.examples.map((e) => {
            const parts = e.fr.split(e.mark);
            return (
              <li key={e.fr} className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: "var(--sand)" }}>
                <p className="font-fr flex-1 text-left text-[19px]">
                  {parts.map((part, i) => (
                    <span key={i}>{part}{i < parts.length - 1 && (
                      <mark className="rounded px-1 font-bold" style={{ background: "var(--mustard)", color: "#1D2731" }}>{e.mark}</mark>
                    )}</span>
                  ))}
                </p>
                <AudioBtn text={e.fr} small label={`پخش ${e.fr}`} />
              </li>
            );
          })}
        </ul>
        <p className="mt-2 text-sm font-bold" style={{ color: "var(--dim)" }}>این جمله‌ها از خود گفت‌وگو آمده‌اند؛ بخش زرد را نگاه کن.</p>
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
            اول خودت حدس بزن، بعد قاعده را باز کن
          </button>
        ) : (
          <div className="mt-2 rounded-2xl p-4" style={{ background: "var(--sky)" }}>
            <FrFaText t={g.rule} block className="text-[18px] font-medium leading-relaxed" />
            <div className="mt-4 overflow-x-auto" dir="ltr">
              <table className="font-fr w-full table-fixed text-left text-[15px]">
                <thead>
                  <tr>{g.table.head.map((h) => (
                    <th key={h} className="border-b-2 px-3 py-2 font-bold" style={{ borderColor: "var(--teal)" }}>{h}</th>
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
  subject: { bg: "var(--sky)", fg: "#2E6E9E", labelFr: "sujet", labelFa: "فاعل" },
  stem: { bg: "var(--sage)", fg: "var(--teal-dark)", labelFr: "radical", labelFa: "ریشه" },
  ending: { bg: "var(--rose)", fg: "var(--coral)", labelFr: "terminaison", labelFa: "پایان" },
  silent: { bg: "transparent", fg: "var(--dim)", labelFr: "muet ∅", labelFa: "ساکت ∅" },
  complement: { bg: "var(--sand)", fg: "#8A6414", labelFr: "complément", labelFa: "متمم" },
  article: { bg: "#EFE9F7", fg: "#7A5EA8", labelFr: "article", labelFa: "حرف تعریف" },
  negation: { bg: "#FBE3D9", fg: "#C2410C", labelFr: "négation", labelFa: "نفی" },
  question: { bg: "#FBF0D3", fg: "#8A6414", labelFr: "question", labelFa: "پرسش" },
  word: { bg: "var(--surface)", fg: "var(--text)", labelFr: "mot", labelFa: "کلمه" },
  accent: { bg: "#FBE3D9", fg: "var(--coral)", labelFr: "accent / son", labelFa: "نشانه / صدا" },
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
            <span className="font-fr">{SEG_STYLE[r].labelFr}</span> · {SEG_STYLE[r].labelFa}
          </span>
        ))}
      </p>
    </div>
  );
}

function VerbFormView({ f, audio = true }: { f: VerbForm; audio?: boolean }) {
  return (
    <span dir="ltr" className="font-fr inline-flex items-center gap-2 text-left text-[18px]">
      <span className="font-medium" style={{ color: "#2E6E9E" }}>{f.full.startsWith("j'") ? "j'" : f.pronoun.split(" ")[0]}</span>
      <span>
        <span className="font-bold" style={{ color: "var(--teal-dark)" }}>{f.stem}</span>
        {f.ending && (
          <span className="font-bold" style={{ color: "var(--coral)", opacity: f.silent ? 0.55 : 1 }}>
            {f.ending}{f.silent && <sup aria-label="terminaison muette">∅</sup>}
          </span>
        )}
      </span>
      {audio && <AudioBtn text={f.full} small label={`پخش ${f.full}`} />}
    </span>
  );
}

function HoldSentence({ fr, fa, mark }: { fr: string; fa: string; mark: string }) {
  const pin = useContext(PinCtx);
  const [show, setShow] = useState(false);
  const timer = useRef<number | null>(null);
  const clear = () => { if (timer.current) { window.clearTimeout(timer.current); timer.current = null; } };
  const press = (delay: number) => { clear(); timer.current = window.setTimeout(() => setShow(true), delay); };
  const release = () => { clear(); setShow(false); };
  useEffect(() => clear, []);
  const parts = fr.split(mark);
  const body = (
    <>
      {parts.map((part, i) => (
        <span key={i}>{part}{i < parts.length - 1 && (
          <mark className="rounded px-1 font-bold" style={{ background: "var(--mustard)", color: "#1D2731" }}>{mark}</mark>
        )}</span>
      ))}
    </>
  );
  if (pin) {
    return (
      <span dir="ltr" className="block text-left">
        <span className="font-fr">{body}</span>
        <span dir="rtl" className="block text-right text-[0.85em] font-bold" style={{ color: "var(--coral)" }}>{fa}</span>
      </span>
    );
  }
  return (
    <span dir="ltr" role="button" tabIndex={0}
      aria-label={`${fr} — برای دیدن معنی فارسی نگه دار`}
      className="holdable font-fr block text-left"
      onPointerDown={(e) => press(e.pointerType === "mouse" ? 180 : 330)}
      onPointerUp={release} onPointerLeave={release} onPointerCancel={release}
      onContextMenu={(e) => e.preventDefault()}
      onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); setShow(true); } }}
      onKeyUp={(e) => { if (e.key === "Enter" || e.key === " ") setShow(false); }}
      onBlur={release}>
      {body}
      {show && <span dir="rtl" role="tooltip" className="hold-tip">{fa}</span>}
    </span>
  );
}

const ACCENT_WHY: FrFa = {
  fr: "Presque ! Vérifie l'accent : en français, l'accent fait partie du mot. Écris-le avec l'accent, puis réessaie.",
  fa: "نزدیک شدی! نشانهٔ روی حرف را چک کن؛ در فرانسه نشانه بخشی از کلمه است. با نشانه بنویس و دوباره امتحان کن.",
};

function Feedback({ ok, why, almost }: { ok: boolean; why: FrFa; almost?: boolean }) {
  return (
    <div role="status" className="mt-3 rounded-xl px-3 py-2"
      style={{ background: ok ? "var(--sage)" : almost ? "var(--sand)" : "var(--rose)" }}>
      <p dir="ltr" className="font-fr text-left text-[16px] font-bold"
        style={{ color: ok ? "var(--teal-dark)" : almost ? "#9A6B2F" : "var(--coral)" }}>
        {ok ? "Bravo, c'est correct !" : almost ? "Presque ! Vérifie l'accent." : "Pas encore."}
      </p>
      <FrFaText t={why} block className="text-[16px] font-medium" />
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
                background: state === "right" ? "var(--sage)" : state === "wrong" ? "var(--rose)" : "var(--surface)",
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
            <select value={sel[i]} aria-label={`پاسخ ${left}`}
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
      <button type="button" onClick={check} disabled={sel.some((s) => !s)}
        className="mt-3 rounded-full px-4 py-1.5 font-extrabold text-white disabled:opacity-40" style={{ background: "var(--teal)" }}>
        بررسی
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
          aria-label="جای خالی را پر کن" autoComplete="off" autoCapitalize="none"
          className="w-40 rounded-lg border-2 px-3 py-1.5 text-center font-semibold"
          style={{ borderColor: state === "right" ? "var(--teal)" : state === "accent" ? "var(--mustard)" : state === "wrong" ? "var(--coral)" : "var(--border)", background: "var(--surface)", color: "var(--text)" }} />
        <span>{ex.after}</span>
        <button type="button" onClick={check} className="rounded-full px-4 py-1.5 text-base font-extrabold text-white" style={{ background: "var(--teal)" }}>
          بررسی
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

function GReorder({ ex }: { ex: Extract<GExercise, { kind: "reorder" }> }) {
  const shuffled = useMemo(() => [...ex.words].sort((a, b) => (a.length * 7 + a.charCodeAt(0)) - (b.length * 7 + b.charCodeAt(0))), [ex]);
  const [picked, setPicked] = useState<string[]>([]);
  const [state, setState] = useState<null | boolean>(null);
  const remaining = shuffled.filter((w, i) => shuffled.indexOf(w) === i ? picked.filter((p) => p === w).length < shuffled.filter((s) => s === w).length : true);
  const sentence = picked.length
    ? picked.join(" ").replace(/^./, (c) => c.toUpperCase()) + (ex.answer.endsWith("?") ? " ?" : ".")
    : "";
  const check = () => setState(norm(sentence) === norm(ex.answer));
  return (
    <div>
      <FrFaText t={ex.q} block className="text-[17px] font-medium" />
      <div dir="ltr" className="mt-3 min-h-[52px] rounded-xl border-2 border-dashed px-3 py-2" style={{ borderColor: "var(--border)" }} aria-label="جملهٔ ساخته‌شده">
        <p className="font-fr text-left text-[19px] font-medium">{sentence || <span style={{ color: "var(--dim)" }}>…</span>}</p>
      </div>
      <div dir="ltr" className="mt-3 flex flex-wrap gap-2">
        {remaining.map((w, i) => (
          <button key={`${w}-${i}`} type="button" onClick={() => { setPicked((p) => [...p, w]); setState(null); }}
            aria-label={`افزودن کلمهٔ ${w}`}
            className="font-fr rounded-full border-2 px-4 py-1.5 text-[17px] font-semibold"
            style={{ borderColor: "var(--teal)", color: "var(--teal-dark)", background: "var(--surface)" }}>
            {w}
          </button>
        ))}
      </div>
      <div className="mt-3 flex gap-2">
        <button type="button" onClick={check} disabled={picked.length !== ex.words.length}
          className="rounded-full px-4 py-1.5 font-extrabold text-white disabled:opacity-40" style={{ background: "var(--teal)" }}>
          بررسی
        </button>
        <button type="button" onClick={() => { setPicked([]); setState(null); }}
          className="rounded-full border-2 px-4 py-1.5 font-bold" style={{ borderColor: "var(--border)" }}>
          از اول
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
          <AudioBtn text={ex.hear} label="پخش صدای تمرین شنیداری" />
          <span className="text-sm font-bold" style={{ color: "var(--dim)" }}>سرعت عادی</span>
        </span>
        <span className="flex items-center gap-2">
          <AudioBtn text={ex.hear} slow label="پخش آهستهٔ تمرین شنیداری" />
          <span className="text-sm font-bold" style={{ color: "var(--dim)" }}>آهسته</span>
        </span>
      </div>
      <div dir="ltr" className="mt-3 flex flex-wrap items-center gap-2 text-left">
        <input value={value} onChange={(e) => { setValue(e.target.value); setState(null); }}
          onKeyDown={(e) => { if (e.key === "Enter") check(); }}
          aria-label="آنچه شنیدی بنویس" autoComplete="off" autoCapitalize="none"
          placeholder="Écris ici…"
          className="font-fr w-full max-w-sm rounded-lg border-2 px-3 py-2 text-[18px] font-semibold"
          style={{ borderColor: state === "right" ? "var(--teal)" : state === "accent" ? "var(--mustard)" : state === "wrong" ? "var(--coral)" : "var(--border)", background: "var(--surface)", color: "var(--text)" }} />
        <button type="button" onClick={check} disabled={!value.trim()}
          className="rounded-full px-4 py-1.5 font-extrabold text-white disabled:opacity-40" style={{ background: "var(--teal)" }}>
          بررسی
        </button>
      </div>
      <p className="mt-2 text-sm font-bold" style={{ color: "var(--dim)" }}>
        نشانه‌های روی حرف‌ها (é، è، ç…) بخشی از پاسخ‌اند؛ بزرگی و کوچکی حروف سخت گرفته نمی‌شود.
      </p>
      {state !== null && (
        <>
          {state !== "accent" && (
            <p dir="ltr" className="font-fr mt-2 flex items-center gap-2 text-left text-[17px] font-bold">
              « {ex.hear} » <AudioBtn text={ex.hear} small label={`پخش دوبارهٔ ${ex.hear}`} />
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
        aria-label="جملهٔ خودت را به فرانسه بنویس" placeholder="Écris tes phrases ici…"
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
          اول خودت بنویس، بعد پاسخ نمونه را ببین
        </button>
      ) : (
        <div className="mt-3 rounded-xl p-3" style={{ background: "var(--sky)" }}>
          <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>Modèle</p>
          <p dir="ltr" className="font-fr mt-1 flex items-start gap-2 text-left text-[18px] font-medium">
            <span className="flex-1">{ex.model}</span>
            <AudioBtn text={ex.model} small label="پخش پاسخ نمونه" />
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
            <span className="flex" role="group" aria-label={`کلمهٔ ${w.word}: حرف ساکت را بزن`}>
              {[...w.word].map((letter, li) => {
                const isTapped = tapped[wi] === li;
                const isSilent = li === w.silent;
                const revealed = tapped[wi] !== null;
                return (
                  <button key={li} type="button" disabled={revealed}
                    aria-label={`حرف ${letter} در ${w.word}`}
                    aria-pressed={isTapped}
                    onClick={() => setTapped((t) => t.map((v, k) => (k === wi ? li : v)))}
                    className="font-fr grid h-11 w-9 place-items-center rounded-lg border-2 text-[22px] font-bold"
                    style={{
                      borderColor: revealed && isSilent ? "var(--teal)" : isTapped ? "var(--coral)" : "var(--border)",
                      background: revealed && isSilent ? "var(--sage)" : isTapped ? "var(--rose)" : "var(--surface)",
                      color: revealed && isSilent ? "var(--teal-dark)" : "var(--text)",
                      opacity: revealed && isSilent ? 0.75 : 1,
                    }}>
                    {letter}{revealed && isSilent && <sup aria-hidden="true" className="text-[13px]">∅</sup>}
                  </button>
                );
              })}
            </span>
            <AudioBtn text={w.word} small label={`پخش ${w.word}`} />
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

function GExerciseView({ ex, index }: { ex: GExercise; index?: number }) {
  const [fr, fa] = KIND_LABEL[ex.kind];
  return (
    <fieldset className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
      <legend className="sr-only">{ex.q.fa}</legend>
      <p className="mb-2 flex items-center gap-2 text-sm font-extrabold" style={{ color: "var(--dim)" }}>
        {index !== undefined && <span className="font-code" dir="ltr">{index + 1}/10</span>}
        <span dir="ltr" className="font-fr">{fr}</span> · {fa}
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
      <p className="font-bold">
        <span dir="ltr" className="font-fr">Carte de grammaire : {found.territory.fr} → {found.point.fr}</span>
        <span className="block text-sm" style={{ color: "var(--dim)" }}>
          جای این درس روی نقشهٔ گرامر: {found.territory.fa}، {found.point.fa}
        </span>
      </p>
      <button type="button" onClick={() => onOpenMap(found.point.id)}
        aria-label={`دیدن جای درس روی نقشهٔ گرامر: ${found.point.fa}`}
        className="rounded-full px-4 py-2 font-extrabold text-white" style={{ background: found.territory.color }}>
        روی نقشه ببین
      </button>
    </div>
  );
}

function UpgradedGrammarBlock({ lesson, onOpenMap }: { lesson: Lesson; onOpenMap: (pointId: string) => void }) {
  const g = UNIT0_GRAMMAR[lesson.id]!;
  const [discovered, setDiscovered] = useState(false);
  return (
    <div className="space-y-6">
      <MapLinkBanner lessonId={lesson.id} onOpenMap={onOpenMap} />

      <div>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>1 · Découvre</p>
        <ul className="mt-2 space-y-2" dir="ltr">
          {g.discover.sentences.map((s) => (
            <li key={s.fr} className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: "var(--sand)" }}>
              <div className="flex-1 text-[18px]"><HoldSentence fr={s.fr} fa={s.fa} mark={s.mark} /></div>
              <AudioBtn text={s.fr} small label={`پخش ${s.fr}`} />
            </li>
          ))}
        </ul>
        <p className="mt-2 text-sm font-bold" style={{ color: "var(--dim)" }}>
          این چهار جمله از گفت‌وگوی همین درس‌اند؛ بخش زرد را نگاه کن و الگو را حدس بزن. روی جمله نگه دار تا فارسی‌اش بیاید.
        </p>
        <div className="mt-3 rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
          <GChoice ex={{ kind: "choose", q: g.discover.spot.q, options: g.discover.spot.options, answer: g.discover.spot.answer, why: g.discover.spot.why }}
            onAnswered={() => setDiscovered(true)} />
        </div>
      </div>

      {!discovered ? (
        <p className="rounded-2xl border-2 border-dashed p-4 text-center font-extrabold" style={{ borderColor: "var(--mustard)" }} role="status">
          اول الگو را در بخش «کشف کن» حدس بزن؛ بعد توضیح قدم‌به‌قدم باز می‌شود.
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
                  <p className="mt-1 text-[13px] font-bold" style={{ color: "var(--dim)" }}>{card.diagramFa}</p>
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
                    <th key={h} className="border-b-2 px-2 py-2 font-bold" style={{ borderColor: "var(--teal)" }}>{h}</th>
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
                              <AudioBtn text={text} small label={`پخش ${text}`} />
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
                <span dir="rtl">ریشه سبز، پایان قرمز؛ پایان کم‌رنگ با ∅ ساکت است. کنار هر شکل دکمهٔ صدا هست.</span>
              </p>
            </div>
          </div>

          <div>
            <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>4 · Erreurs fréquentes</p>
            <p className="mt-1 font-bold" style={{ color: "var(--dim)" }}>اشتباه‌های رایج فارسی‌زبان‌ها</p>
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
                    <AudioBtn text={m.right} small label={`پخش شکل درست: ${m.right}`} />
                  </p>
                  <div className="mt-2"><FrFaText t={m.why} block className="text-[16px] font-medium" /></div>
                </li>
              ))}
            </ul>
          </div>

          <div>
            <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>5 · À toi ! Dix exercices</p>
            <p className="mt-1 font-bold" style={{ color: "var(--dim)" }}>ده تمرین از آسان تا سخت؛ هر جواب غلط توضیح خودش را دارد.</p>
            <div className="mt-3 space-y-3">
              {g.exercises.map((ex, i) => <GExerciseView key={i} ex={ex} index={i} />)}
            </div>
          </div>

          <div>
            <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--dim)" }}>6 · Révision</p>
            <p className="mt-1 font-bold" style={{ color: "var(--dim)" }}>مرور سه نکته از درس‌های قبل</p>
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
      <p className="mt-1 font-bold" style={{ color: "var(--dim)" }}>
        یک فعل باقاعده انتخاب کن یا بنویس، ضمیر را برگزین و پایان فعل را خودت تایپ کن؛ همان لحظه بازخورد می‌گیری.
      </p>

      <div dir="ltr" className="mt-4 flex flex-wrap gap-2 text-left">
        {PRESET_VERBS.map((v) => (
          <button key={v} type="button" onClick={() => reset(v)} aria-pressed={clean === v}
            className="font-fr rounded-full border-2 px-3.5 py-1.5 text-[16px] font-bold"
            style={clean === v
              ? { background: "var(--teal)", borderColor: "var(--teal)", color: "#fff" }
              : { borderColor: "var(--border)", background: "var(--surface)" }}>
            {v}
          </button>
        ))}
      </div>

      <div dir="ltr" className="mt-4 flex flex-wrap items-end gap-3 text-left">
        <label className="block">
          <span className="font-fr block text-sm font-bold" style={{ color: "var(--dim)" }}>Infinitif</span>
          <input value={inf} onChange={(e) => reset(e.target.value)}
            aria-label="مصدر فعل را بنویس" autoComplete="off" autoCapitalize="none"
            className="font-fr mt-1 w-44 rounded-lg border-2 px-3 py-2 text-[18px] font-bold"
            style={{ borderColor: "var(--border)", background: "var(--surface)", color: "var(--text)" }} />
        </label>
        <label className="block">
          <span className="font-fr block text-sm font-bold" style={{ color: "var(--dim)" }}>Pronom</span>
          <select value={pronounIdx} aria-label="ضمیر را انتخاب کن"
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
          <p className="mt-2 font-bold" style={{ color: "var(--dim)" }}>این فعل اشتباه تو نیست؛ بی‌قاعده است و شکل‌هایش را اینجا ببین:</p>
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
            <span className="font-bold" style={{ color: "#2E6E9E" }}>
              {form.full.startsWith("j'") ? "j'" : PRONOUNS[pronounIdx]?.split(" ")[0]}
            </span>
            <span className="font-bold" style={{ color: "var(--teal-dark)" }}>{displayStem}</span>
            <input value={typed} onChange={(e) => setTyped(e.target.value)}
              aria-label="پایان فعل را تایپ کن" autoComplete="off" autoCapitalize="none"
              placeholder="…"
              className="w-32 rounded-lg border-2 px-3 py-1 text-center text-[24px] font-bold"
              style={{
                borderColor: isCorrect ? "var(--teal)" : typedNorm && !isPrefix ? "var(--coral)" : "var(--border)",
                background: isCorrect ? "var(--sage)" : "var(--surface)", color: "var(--coral)",
              }} />
            {(isCorrect || revealed) && <AudioBtn text={form.full} label={`پخش ${form.full}`} />}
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
              جواب را نشان بده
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
              هر شش شکل {clean} را ببین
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
          یک مصدر با پایان -er یا -ir بنویس؛ مثلاً parler یا finir. فعل‌های بی‌قاعدهٔ معروف مثل aller و partir و venir را هم می‌شناسم و شکل‌هایشان را نشان می‌دهم.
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
      <p className="font-bold leading-relaxed" style={{ color: "var(--dim)" }}>
        تصویر کلی فعل‌ها از همین حالا: سه گروه. معرفی کامل سه گروه اول واحد ۲ است (درس ۲.۲)؛
        <span dir="ltr" className="font-fr"> être </span>و<span dir="ltr" className="font-fr"> avoir </span>
        از واحد ۱ جدا یاد گرفته می‌شوند.
      </p>
      <div className="grid gap-3 lg:grid-cols-3">
        <article className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
          <h5 dir="ltr" className="font-display text-left text-xl font-bold">Groupe 1 · -er</h5>
          <p className="text-sm font-bold" style={{ color: "var(--dim)" }}>همهٔ فعل‌های -er، به‌جز aller</p>
          <p dir="ltr" className="font-fr mt-2 text-left text-[16px] font-medium">
            radical + <b style={{ color: "var(--coral)" }}>e, es, e, ons, ez, ent</b>
          </p>
          <ul dir="ltr" className="mt-2 space-y-1.5 text-left">
            {parler.forms.map((f) => <li key={f.pronoun}><VerbFormView f={f} /></li>)}
          </ul>
        </article>
        <article className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
          <h5 dir="ltr" className="font-display text-left text-xl font-bold">Groupe 2 · -ir</h5>
          <p className="text-sm font-bold" style={{ color: "var(--dim)" }}>مثل finir و choisir</p>
          <p dir="ltr" className="font-fr mt-2 text-left text-[16px] font-medium">
            radical + <b style={{ color: "var(--coral)" }}>is, is, it, issons, issez, issent</b>
          </p>
          <ul dir="ltr" className="mt-2 space-y-1.5 text-left">
            {finir.forms.map((f) => <li key={f.pronoun}><VerbFormView f={f} /></li>)}
          </ul>
        </article>
        <article className="rounded-2xl border p-4" style={{ borderColor: "var(--coral)", background: "var(--rose)" }}>
          <h5 dir="ltr" className="font-display text-left text-xl font-bold">Groupe 3 · irréguliers</h5>
          <p className="text-sm font-bold" style={{ color: "var(--dim)" }}>فعل‌های بی‌قاعده؛ هرکدام شکل خودش را دارد</p>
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
            className="mt-3 rounded-full px-4 py-1.5 font-extrabold text-white" style={{ background: "var(--teal)" }}>
            معرفی سه گروه در درس ۲.۲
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
        <p className="text-sm font-bold" style={{ color: "var(--dim)" }}>تغییرهای کوچک املایی در گروه ۱، بعد از قاعدهٔ اصلی</p>
        <ul className="mt-3 grid gap-3 sm:grid-cols-2">
          {SPELLING_CHANGES.map((s) => (
            <li key={s.inf} className="rounded-xl p-3" style={{ background: "var(--sand)" }}>
              <p dir="ltr" className="font-fr flex items-center gap-2 text-left text-[18px]">
                <span style={{ color: "var(--dim)" }}>{s.inf}</span>
                <span aria-hidden="true">→</span>
                <b>{s.form}</b>
                <AudioBtn text={s.form} small label={`پخش ${s.form}`} />
              </p>
              <div className="mt-1"><FrFaText t={s.why} block className="text-[15px] font-medium" /></div>
            </li>
          ))}
        </ul>
        <p className="mt-3 text-sm font-bold" style={{ color: "var(--dim)" }}>
          ریشه سبز و پایان قرمز است؛ پایان کم‌رنگ با نشانهٔ ∅ ساکت است و خوانده نمی‌شود.
        </p>
      </article>

      <VerbConjugator />
    </div>
  );
}

function GrammarMapPage({ learner, focusPointId, onOpenLesson, onBack }: {
  learner: Learner;
  focusPointId?: string;
  onOpenLesson: (id: string) => void;
  onBack: () => void;
}) {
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
    <main className="mx-auto w-full max-w-5xl px-4 pb-20 sm:px-6">
      <button type="button" onClick={onBack} className="mt-4 flex items-center gap-1 font-extrabold" style={{ color: "var(--teal-dark)" }}>
        <Icon name="back" size={18} /> برگشت به فهرست دوره
      </button>

      <header className="ruled mt-3 rounded-3xl border p-5 sm:p-8" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.24em]" style={{ color: "var(--coral)" }}>
          D'abord la vue d'ensemble, ensuite les détails
        </p>
        <div className="mt-1 flex flex-wrap items-end justify-between gap-3" dir="ltr">
          <h2 className="font-display text-left text-5xl font-black leading-tight sm:text-6xl">
            Carte de<br /><span style={{ color: "var(--teal)" }}>grammaire</span>
          </h2>
          <p dir="rtl" className="max-w-sm text-right text-lg font-bold leading-relaxed" style={{ color: "var(--dim)" }}>
            نقشهٔ گرامر: اول تصویر کلی کل A1 را ببین، بعد در هر درس وارد جزئیات شو. هر نکته به درس خودش وصل است.
          </p>
        </div>
        <div className="mt-4">
          <FrFaText block className="text-[18px] font-medium" t={{
            fr: "Huit territoires : l'alphabet et les sons d'abord, puis les verbes, les articles, les adjectifs, la négation, les questions, les pronoms et les temps. Clique sur un point pour aller à la leçon.",
            fa: "هشت سرزمین: اول الفبا و صداها، بعد فعل‌ها، حرف‌های تعریف، صفت‌ها، نفی، سؤال‌ها، ضمیرها و زمان‌ها. روی هر نکته بزن تا به درسش بروی.",
          }} />
        </div>

        <nav aria-label="مسیر واحدهای دوره" className="mt-6">
          <ol className="flex flex-wrap items-center gap-1.5">
            {COURSE.map((content) => {
              const doneN = content.lessons.filter((l) => learner.done.includes(l.id)).length;
              const isCurrent = nextEntry?.content.n === content.n;
              return (
                <li key={content.n} className="flex items-center gap-1.5">
                  <span className="rounded-full border-2 px-3 py-1 text-sm font-extrabold"
                    style={isCurrent
                      ? { borderColor: "var(--coral)", background: "var(--rose)" }
                      : doneN === content.lessons.length
                        ? { borderColor: "var(--teal)", background: "var(--sage)" }
                        : { borderColor: "var(--border)", background: "var(--surface)", color: "var(--dim)" }}>
                    واحد {faNum(content.n)}
                    {doneN > 0 && <span> · {faNum(doneN)}/{faNum(content.lessons.length)}</span>}
                    {isCurrent && <span> · اینجایی</span>}
                  </span>
                  {content.n < 10 && <span aria-hidden="true" style={{ color: "var(--dim)" }}>←</span>}
                </li>
              );
            })}
          </ol>
          {nextEntry && (
            <p className="mt-3 font-extrabold" role="status">
              الان اینجایی: درس <span dir="ltr" className="font-fr">{nextEntry.lesson.num} {nextEntry.lesson.title}</span>
              {" "}({nextEntry.lesson.fa})
            </p>
          )}
        </nav>
      </header>

            <div className="mt-5 space-y-5">
        {TERRITORIES.map((territory) => (
          <section key={territory.id} id={`map-territory-${territory.id}`} aria-label={territory.fa}
            className="scroll-mt-24 rounded-3xl border p-5 sm:p-6"
            style={{ borderColor: "var(--border)", background: territory.tint }}>
            <div className="flex flex-wrap items-baseline gap-x-3" dir="ltr">
              <h3 className="font-display text-left text-3xl font-black" style={{ color: territory.color }}>{territory.fr}</h3>
              <span dir="rtl" className="text-lg font-extrabold">{territory.fa}</span>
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
                      aria-label={`${point.fa}، درس ${point.lessonNum}${done ? "، تمام‌شده" : ""}${point.planned ? "، در واحد " + faNum(point.unit) + " آموزش داده می‌شود" : ""}، رفتن به درس`}
                      className="flex w-full items-center gap-3 rounded-2xl border-2 p-3.5 text-right"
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
                        <span className="block text-sm font-bold" style={{ color: "var(--dim)" }}>{point.fa}</span>
                        <span className="mt-1 flex flex-wrap gap-1.5">
                          {focused && <span className="rounded-full px-2 py-0.5 text-xs font-extrabold text-white" style={{ background: "var(--coral)" }}>اینجایی</span>}
                          {done && <span className="rounded-full px-2 py-0.5 text-xs font-extrabold text-white" style={{ background: "var(--teal)" }}>تمام‌شده ✓</span>}
                          {!done && isNext && <span className="rounded-full px-2 py-0.5 text-xs font-extrabold" style={{ background: "var(--rose)", color: "var(--coral)" }}>درس بعدی تو</span>}
                          {point.planned && (
                            <span className="rounded-full px-2 py-0.5 text-xs font-extrabold" style={{ background: "var(--sand)", color: "var(--dim)" }}>
                              در واحد {faNum(point.unit)} کامل می‌شود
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
  const p = lesson.phonetique;
  const [answers, setAnswers] = useState<(number | null)[]>(p.pairs.map(() => null));
  const [said, setSaid] = useState<boolean[]>(p.repeat.map(() => false));
  return (
    <div className="space-y-5">
      <FrFaText t={p.explain} block className="text-[17px] leading-relaxed" />
      <div>
        <h4 className="font-extrabold">گوش کن و انتخاب کن <span dir="ltr" className="font-fr text-sm font-semibold" style={{ color: "var(--dim)" }}>Écoute et choisis</span></h4>
        <div className="mt-3 space-y-3">
          {p.pairs.map((pair, i) => (
            <div key={pair.hear} className="flex flex-wrap items-center gap-2 rounded-2xl border p-3" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
              <AudioBtn text={pair.hear} label={`پخش نمونهٔ شنیداری ${faNum(i + 1)}`} />
              <div className="flex flex-wrap gap-2" dir="ltr">
                {pair.options.map((opt, j) => {
                  const picked = answers[i] === j;
                  const right = j === pair.answer;
                  return (
                    <button key={opt} type="button" aria-pressed={picked}
                      onClick={() => setAnswers((a) => a.map((v, k) => (k === i ? j : v)))}
                      className="font-fr rounded-full border-2 px-4 py-2 text-[16px] font-medium"
                      style={{
                        borderColor: answers[i] !== null && right ? "var(--teal)" : picked ? "var(--coral)" : "var(--border)",
                        background: answers[i] !== null && right ? "var(--sage)" : picked ? "var(--rose)" : "var(--surface)",
                      }}>
                      {opt}
                    </button>
                  );
                })}
              </div>
              {answers[i] !== null && (
                <span role="status" className="font-bold" style={{ color: answers[i] === pair.answer ? "var(--teal)" : "var(--coral)" }}>
                  {answers[i] === pair.answer ? "آفرین، گوشت گرفت!" : "یک بار دیگر گوش کن."}
                </span>
              )}
            </div>
          ))}
        </div>
      </div>
      <div>
        <h4 className="font-extrabold">با صدای بلند تکرار کن <span dir="ltr" className="font-fr text-sm font-semibold" style={{ color: "var(--dim)" }}>Répète à voix haute</span></h4>
        <ul className="mt-3 space-y-2" dir="ltr">
          {p.repeat.map((line, i) => (
            <li key={line} className="flex items-center gap-2 rounded-xl px-3 py-2" style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>
              <AudioBtn text={line} small label={`پخش ${line}`} />
              <AudioBtn text={line} slow small label={`پخش آهستهٔ ${line}`} />
              <p className="font-fr flex-1 text-left text-[18px] font-medium">{line}</p>
              <button type="button" aria-pressed={said[i]} aria-label={`گفتم: ${line}`}
                onClick={() => setSaid((s) => s.map((v, k) => (k === i ? !v : v)))}
                className="flex items-center gap-1 rounded-full border-2 px-3 py-1.5 text-sm font-bold"
                style={{ borderColor: said[i] ? "var(--teal)" : "var(--border)", color: said[i] ? "var(--teal)" : "var(--dim)" }}>
                <Icon name="mic" size={15} /> گفتم
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

function ListeningBlock({ lesson }: { lesson: Lesson }) {
  const l = lesson.listening;
  const [playing, setPlaying] = useState(false);
  const [slow, setSlow] = useState(false);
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
      <p className="font-bold" style={{ color: "var(--dim)" }}>اول بدون متن گوش کن و به سؤال‌ها جواب بده؛ متن بعد از جواب‌ها باز می‌شود.</p>
      <div className="flex flex-wrap items-center gap-2">
        <button type="button" onClick={play} aria-label={playing ? "توقف شنیدار" : "پخش شنیدار"}
          className="flex items-center gap-2 rounded-full px-5 py-2.5 font-extrabold text-white" style={{ background: "var(--teal)" }}>
          <Icon name={playing ? "stop" : "play"} size={18} /> {playing ? "توقف" : "پخش شنیدار"}
        </button>
        <button type="button" onClick={() => setSlow((s) => !s)} aria-pressed={slow}
          className="rounded-full border-2 px-4 py-2 font-bold"
          style={{ borderColor: slow ? "var(--teal)" : "var(--border)", color: slow ? "var(--teal)" : "var(--dim)" }}>
          آهسته {slow ? "روشن" : "خاموش"}
        </button>
        {playing && <span className="font-code text-sm font-bold" style={{ color: "var(--dim)" }} dir="ltr">{current + 1} / {l.lines.length}</span>}
      </div>
      <div className="space-y-3">
        {l.questions.map((q, i) => (
          <fieldset key={q.q.fr} className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
            <legend className="sr-only">{q.q.fa}</legend>
            <FrFaText t={q.q} block className="text-[17px] font-medium" />
            <div className="mt-3 grid gap-2" dir="ltr">
              {q.options.map((opt, j) => {
                const picked = answers[i] === j;
                const right = j === q.answer;
                return (
                  <button key={opt} type="button" aria-pressed={picked}
                    onClick={() => setAnswers((a) => a.map((v, k) => (k === i ? j : v)))}
                    className="font-fr rounded-xl border-2 px-4 py-2.5 text-left text-[17px] font-medium"
                    style={{
                      borderColor: answers[i] !== null && right ? "var(--teal)" : picked ? "var(--coral)" : "var(--border)",
                      background: answers[i] !== null && right ? "var(--sage)" : picked ? "var(--rose)" : "var(--surface)",
                    }}>
                    {opt}
                  </button>
                );
              })}
            </div>
            {answers[i] !== null && (
              <p role="status" className="mt-3 font-bold" style={{ color: answers[i] === q.answer ? "var(--teal)" : "var(--coral)" }}>
                {answers[i] === q.answer ? "درست است! " : "نه دقیقاً. "}{q.why}
              </p>
            )}
          </fieldset>
        ))}
      </div>
      <button type="button" disabled={!allAnswered} onClick={() => setShowTranscript((s) => !s)} aria-expanded={showTranscript}
        className="rounded-full border-2 px-5 py-2.5 font-extrabold disabled:opacity-40" style={{ borderColor: "var(--ink)" }}>
        {showTranscript ? "پنهان‌کردن متن" : allAnswered ? "دیدن متن شنیدار" : "متن بعد از جواب‌دادن به هر سه سؤال باز می‌شود"}
      </button>
      {showTranscript && (
        <ol className="space-y-2" dir="ltr">
          {l.lines.map((line, i) => (
            <li key={i} className={`flex items-start gap-2 rounded-xl px-3 py-2 ${current === i ? "speaking-now" : ""}`}
              style={{ background: "var(--bg)", border: "1px solid var(--border)" }}>
              <span className="font-code pt-1 text-[11px] font-bold uppercase tracking-widest" style={{ color: "var(--dim)" }}>{line.who}</span>
              <Fr fr={line.fr} fa={line.fa} className="flex-1 text-[18px]" />
              <AudioBtn text={line.fr} slow={slow} small label={`پخش خط ${faNum(i + 1)}`} />
            </li>
          ))}
        </ol>
      )}
    </div>
  );
}

function ProductionBlock({ lesson }: { lesson: Lesson }) {
  const p = lesson.production;
  const [text, setText] = useState("");
  const [checks, setChecks] = useState<boolean[]>(p.checklist.map(() => false));
  const [modelOpen, setModelOpen] = useState(false);
  const words = text.trim() ? text.trim().split(/\s+/).length : 0;
  return (
    <div className="space-y-6">
      <div className="rounded-2xl p-4" style={{ background: "var(--rose)" }}>
        <h4 className="flex items-center gap-2 font-extrabold"><Icon name="mic" size={19} /> گفتن <span dir="ltr" className="font-fr text-sm font-semibold" style={{ color: "var(--dim)" }}>Production orale</span></h4>
        <div className="mt-2"><FrFaText t={p.speak} block className="text-[17px] leading-relaxed" /></div>
        <div className="mt-3 rounded-xl px-3 py-2" style={{ background: "var(--surface)" }}>
          <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--coral)" }}>Variante</p>
          <FrFaText t={p.variant} block className="text-[16px]" />
        </div>
      </div>
      <div>
        <h4 className="flex items-center gap-2 font-extrabold"><Icon name="pen" size={19} /> نوشتن <span dir="ltr" className="font-fr text-sm font-semibold" style={{ color: "var(--dim)" }}>Production écrite</span></h4>
        <div className="mt-2"><FrFaText t={p.write} block className="text-[17px] leading-relaxed" /></div>
        <label className="mt-3 block">
          <span className="sr-only">متن تو به فرانسه</span>
          <textarea dir="ltr" value={text} onChange={(e) => setText(e.target.value)} rows={4}
            placeholder="Écris ici en français…"
            className="font-fr w-full rounded-2xl border-2 p-4 text-left text-[18px] leading-relaxed"
            style={{ borderColor: "var(--border)", background: "var(--bg)", color: "var(--text)" }} />
        </label>
        <p className="mt-1 text-sm font-bold" style={{ color: "var(--dim)" }}>{faNum(words)} کلمه</p>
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
          {modelOpen ? "پنهان‌کردن نمونه" : words < 5 ? "اول خودت بنویس، بعد نمونه را ببین" : "دیدن پاسخ نمونه"}
        </button>
        {modelOpen && (
          <div dir="ltr" className="mt-3 rounded-2xl p-4" style={{ background: "var(--sage)" }}>
            <p className="font-code text-left text-[11px] font-bold uppercase tracking-[0.2em]" style={{ color: "var(--teal-dark)" }}>Modèle</p>
            <p className="font-fr mt-1 text-left text-[18px] leading-relaxed">{p.model}</p>
            <div className="mt-2"><AudioBtn text={p.model} small label="پخش پاسخ نمونه" /></div>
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
        <span className="flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-extrabold text-white" style={{ background: "var(--coral)" }}>
          <Icon name={MEDIA_ICON[media.kind]} size={15} /> {media.kindFa}
        </span>
        <span className="font-code text-xs font-bold" style={{ color: "var(--dim)" }} dir="ltr">{media.minutes}</span>
      </div>
      <h4 dir="ltr" className="font-display mt-3 text-left text-xl font-bold leading-snug">{media.title}</h4>
      <p dir="ltr" className="font-fr text-left text-sm font-medium" style={{ color: "var(--dim)" }}>{media.author}</p>
      <div className="mt-2"><FrFaText t={media.why} block className="text-[16px] leading-relaxed" /></div>
      <div className="mt-3">
        <p className="text-sm font-extrabold" style={{ color: "var(--dim)" }}>دنبال این‌ها بگرد:</p>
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
        بازکردن در منبع رسمی <Icon name="next" size={16} />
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
        <Icon name="back" size={18} /> برگشت به واحد {faNum(content.n)}
      </button>

      <header className="ruled mt-3 rounded-3xl border p-5 sm:p-8" style={{ borderColor: "var(--border)", background: unit.tint }}>
        <div className="flex items-start justify-between gap-4" dir="ltr">
          <div className="text-left">
            <p className="font-code text-[11px] font-bold uppercase tracking-[0.24em]" style={{ color: "var(--teal-dark)" }}>
              Unité {content.n} · {unit.title} · Leçon {lesson.num}
            </p>
            <h2 className="font-display mt-1 text-4xl font-black leading-tight sm:text-5xl">{lesson.title}</h2>
            <p dir="rtl" className="mt-1 text-right text-lg font-bold" style={{ color: "var(--dim)" }}>{lesson.fa}</p>
          </div>
          <span className="font-display text-7xl font-black leading-none sm:text-8xl" style={{ color: unit.color, opacity: 0.35 }} aria-hidden="true">
            {lesson.num.split(".")[1]}
          </span>
        </div>
        <p className="mt-3 flex flex-wrap gap-2 text-sm font-bold" style={{ color: "var(--dim)" }}>
          <span className="rounded-full px-3 py-1" style={{ background: "var(--surface)" }}>حدود {faNum(lesson.minutes)} دقیقه</span>
          <span className="rounded-full px-3 py-1" style={{ background: "var(--surface)" }}>متن درس فرانسوی است؛ نگه دار تا فارسی‌اش بیاید</span>
          {done && <span className="rounded-full px-3 py-1 text-white" style={{ background: "var(--teal)" }}>تمام‌شده</span>}
        </p>
      </header>

      <nav aria-label="مراحل درس" className="sticky top-2 z-30 mt-4 overflow-x-auto rounded-2xl border px-2 py-2 shadow-sm"
        style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
        <ol className="flex min-w-max items-center gap-1">
          {STEPS.map((s, i) => (
            <li key={s.id} className="flex items-center">
              <button type="button" onClick={() => goStep(s.id)} aria-current={activeStep === s.id ? "step" : undefined}
                className="flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-extrabold"
                style={activeStep === s.id
                  ? { background: "var(--teal)", color: "#fff" }
                  : { color: "var(--dim)" }}>
                <span className="font-code text-xs" dir="ltr">{i + 1}</span> {s.fa}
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
                  style={{ background: "var(--mustard)", color: "#1D2731" }} aria-hidden="true">{i + 1}</span>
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
            <span className="flex items-center gap-1.5"><GenderMark a="le" /> مذکر</span>
            <span className="flex items-center gap-1.5"><GenderMark a="la" /> مؤنث</span>
            <span className="flex items-center gap-1.5"><GenderMark a="l'" /> قبل از حرف صدادار</span>
            <span>روی جملهٔ نمونه نگه دار تا معنی‌اش بیاید.</span>
          </p>
          <div className="mt-6 border-t-2 border-dashed pt-5" style={{ borderColor: "var(--border)" }}>
            <Flashcards
              items={lesson.vocab.map((item) => ({ id: `core-${lesson.id}-${item.w}`, v: item }))}
              strength={learner.strength} onRate={onRate} titleFa="تمرین فلش‌کارت همین درس" />
          </div>
        </Section>

        <Section id="step-grammaire" kicker="Grammaire" title={lesson.grammar.title.fr} fa={`گرامر: ${lesson.grammar.title.fa}`}>
          {UNIT0_GRAMMAR[lesson.id]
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
          <p className="font-bold" style={{ color: "var(--dim)" }}>بدون کمک جواب بده؛ این آزمون خروج درس است.</p>
          <div className="mt-4 space-y-3">
            {lesson.bilan.map((q, i) => (
              <fieldset key={q.q.fr} className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
                <legend className="sr-only">{q.q.fa}</legend>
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
                          background: bilanAnswers[i] !== null && right ? "var(--sage)" : picked ? "var(--rose)" : "var(--surface)",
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
              {bilanScore === lesson.bilan.length
                ? "هر سه درست! آمادهٔ درس بعدی هستی."
                : `${faNum(bilanScore)} از ${faNum(lesson.bilan.length)} درست شد؛ بخش‌های اشتباه را یک بار دیگر ببین.`}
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
              className="rounded-full px-6 py-3 text-lg font-extrabold text-white disabled:opacity-40" style={{ background: "var(--teal)" }}>
              {done ? "درس تمام شده است" : "درس را تمام کردم"}
            </button>
            {nextLesson && nextInSameUnit && (
              <button type="button" onClick={() => onNextLesson(nextLesson.id)}
                className="rounded-full border-2 px-6 py-3 text-lg font-extrabold" style={{ borderColor: "var(--ink)" }}>
                درس بعدی: <span dir="ltr" className="font-fr">{nextLesson.num} {nextLesson.title}</span>
              </button>
            )}
            {nextLesson && !nextInSameUnit && (
              <>
                <button type="button" onClick={onBack}
                  className="rounded-full border-2 px-6 py-3 text-lg font-extrabold" style={{ borderColor: "var(--ink)" }}>
                  برگشت به واحد {faNum(content.n)}: پروژه و bilan
                </button>
                <button type="button" onClick={() => onNextLesson(nextLesson.id)}
                  className="rounded-full border-2 px-6 py-3 text-lg font-extrabold" style={{ borderColor: "var(--ink)" }}>
                  واحد بعدی، درس <span dir="ltr" className="font-fr">{nextLesson.num} {nextLesson.title}</span>
                </button>
              </>
            )}
            {!nextLesson && (
              <button type="button" onClick={onBack}
                className="rounded-full border-2 px-6 py-3 text-lg font-extrabold" style={{ borderColor: "var(--ink)" }}>
                برگشت به واحد {faNum(content.n)}: پروژه و bilan نهایی
              </button>
            )}
          </div>
        </Section>
      </div>
    </main>
  );
}

/* ---------------- deck page ---------------- */

function DeckView({ content, unit, learner, onRate, onBack }: {
  content: UnitContent;
  unit: Unit;
  learner: Learner;
  onRate: (id: string, known: boolean) => void;
  onBack: () => void;
}) {
  const [group, setGroup] = useState<string>("همه");
  const items = content.deck.filter((w) => group === "همه" || w.group === group)
    .map((w) => ({ id: w.id, v: w as Vocab }));
  const known = content.deck.filter((w) => (learner.strength[w.id] ?? 0) > 0).length;
  return (
    <main className="mx-auto w-full max-w-4xl px-4 pb-20 sm:px-6">
      <button type="button" onClick={onBack} className="mt-4 flex items-center gap-1 font-extrabold" style={{ color: "var(--teal-dark)" }}>
        <Icon name="back" size={18} /> برگشت به واحد {faNum(content.n)}
      </button>
      <header className="mt-3 rounded-3xl border p-5 sm:p-8" style={{ borderColor: "var(--border)", background: unit.tint }}>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.24em]" style={{ color: "var(--teal-dark)" }}>Unité {content.n} · {unit.title} · Cartes de vocabulaire</p>
        <h2 dir="ltr" className="font-display mt-1 text-left text-4xl font-black sm:text-5xl">Les mots de l'unité</h2>
        <p className="mt-2 font-bold" style={{ color: "var(--dim)" }}>
          {faNum(content.deck.length)} واژهٔ گستردهٔ واحد {faNum(content.n)} ({content.deckFa})، گروه‌بندی‌شده. کلمه‌های ضعیف اول می‌آیند و همان‌ها در مرور برمی‌گردند.
          تا حالا {faNum(known)} واژه را بلد بوده‌ای.
        </p>
      </header>
      <div className="mt-5 flex flex-wrap gap-2" role="group" aria-label="گروه واژگان">
        {["همه", ...content.deckGroups].map((g) => (
          <button key={g} type="button" onClick={() => setGroup(g)} aria-pressed={group === g}
            className="rounded-full border-2 px-4 py-2 font-extrabold"
            style={group === g
              ? { background: "var(--teal)", borderColor: "var(--teal)", color: "#fff" }
              : { borderColor: "var(--border)", color: "var(--dim)" }}>
            {g === "همه" ? "همهٔ گروه‌ها" : <span dir="ltr" className="font-fr">{g}</span>}
          </button>
        ))}
      </div>
      <section className="mt-5 rounded-2xl border p-4 sm:p-6" style={{ borderColor: "var(--border)", background: "var(--surface)" }} aria-label="تمرین فلش‌کارت واحد">
        <Flashcards key={group} items={items} strength={learner.strength} onRate={onRate}
          titleFa={group === "همه" ? "همهٔ واژه‌های واحد" : `گروه ${group}`} />
      </section>
      <section className="mt-5" aria-label="فهرست واژه‌ها">
        <h3 className="text-xl font-extrabold">همهٔ واژه‌ها در یک نگاه</h3>
        <div className="mt-3"><VocabGrid vocab={content.deck} /></div>
      </section>
    </main>
  );
}

/* ---------------- unit page ---------------- */

function UnitView({ content, unit, learner, onOpenLesson, onOpenDeck, onBack, onProjet, onUnitBilan }: {
  content: UnitContent;
  unit: Unit;
  learner: Learner;
  onOpenLesson: (id: string) => void;
  onOpenDeck: () => void;
  onBack: () => void;
  onProjet: (done: boolean) => void;
  onUnitBilan: (score: number) => void;
}) {
  const [answers, setAnswers] = useState<(number | null)[]>(content.bilan.map(() => null));
  const [projetSteps, setProjetSteps] = useState<boolean[]>(content.projet.steps.map(() => false));
  const score = content.bilan.filter((q, i) => answers[i] === q.answer).length;
  const allAnswered = answers.every((a) => a !== null);
  const doneCount = content.lessons.filter((l) => learner.done.includes(l.id)).length;
  const known = content.deck.filter((w) => (learner.strength[w.id] ?? 0) > 0).length;
  const projetDone = learner.projet[String(content.n)] === true;
  const savedBilan = learner.unitBilan[String(content.n)];

  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-20 sm:px-6">
      <button type="button" onClick={onBack} className="mt-4 flex items-center gap-1 font-extrabold" style={{ color: "var(--teal-dark)" }}>
        <Icon name="back" size={18} /> فهرست دوره
      </button>
      <header className="ruled mt-3 overflow-hidden rounded-3xl border" style={{ borderColor: "var(--border)", background: unit.tint }}>
        <div className="flex items-start justify-between gap-4 p-5 sm:p-8" dir="ltr">
          <div className="text-left">
            <p className="font-code text-[11px] font-bold uppercase tracking-[0.24em]" style={{ color: "var(--teal-dark)" }}>Unité {content.n}</p>
            <h2 className="font-display mt-1 whitespace-nowrap text-4xl font-black leading-none sm:text-6xl">{unit.title}</h2>
            <p dir="rtl" className="mt-1 text-right text-lg font-bold" style={{ color: "var(--dim)" }}>{unit.fa}</p>
            <div className="mt-3 max-w-xl">
              <FrFaText t={unit.goal} className="text-[19px] font-medium" />
            </div>
          </div>
          <span className="font-display text-[110px] font-black leading-none sm:text-[150px]" style={{ color: unit.color, opacity: 0.3 }} aria-hidden="true">{content.n}</span>
        </div>
        <div className="flex flex-wrap gap-2 px-5 pb-5 sm:px-8" dir="rtl">
          <span className="rounded-full px-3 py-1 text-sm font-extrabold" style={{ background: "var(--surface)" }}>{faNum(doneCount)} از {faNum(content.lessons.length)} درس تمام شده</span>
          <span className="rounded-full px-3 py-1 text-sm font-extrabold" style={{ background: "var(--surface)" }}>{faNum(known)} از {faNum(content.deck.length)} واژه بلدی</span>
          {projetDone && (
            <span className="rounded-full px-3 py-1 text-sm font-extrabold text-white" style={{ background: "var(--coral)" }}>پروژه انجام شده</span>
          )}
          {savedBilan !== undefined && (
            <span className="rounded-full px-3 py-1 text-sm font-extrabold text-white" style={{ background: "var(--teal)" }}>
              bilan واحد: {faNum(savedBilan)} از {faNum(content.bilan.length)}
            </span>
          )}
        </div>
      </header>

      <section aria-label="درس‌های واحد" className="mt-6">
        <h3 className="text-2xl font-extrabold">چهار درس واحد <span dir="ltr" className="font-fr text-base font-semibold" style={{ color: "var(--dim)" }}>4 leçons + projet + bilan</span></h3>
        <ol className="mt-4 space-y-3">
          {content.lessons.map((lesson) => {
            const done = learner.done.includes(lesson.id);
            return (
              <li key={lesson.id}>
                <button type="button" onClick={() => onOpenLesson(lesson.id)}
                  aria-label={`درس ${lesson.num}: ${lesson.fa}${done ? "، تمام‌شده" : ""}`}
                  className="flex w-full items-center gap-4 rounded-2xl border p-4 text-right sm:p-5"
                  style={{ borderColor: done ? "var(--teal)" : "var(--border)", background: "var(--surface)" }}>
                  <span className="font-display grid h-14 w-14 shrink-0 place-items-center rounded-2xl text-2xl font-black text-white"
                    style={{ background: done ? "var(--teal)" : "var(--coral)" }} aria-hidden="true">
                    {done ? <Icon name="check" size={26} /> : lesson.num.split(".")[1]}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span dir="ltr" className="font-display block text-left text-2xl font-bold leading-tight">
                      <span className="font-code text-sm font-bold" style={{ color: "var(--dim)" }}>{lesson.num}</span> {lesson.title}
                    </span>
                    <span className="mt-0.5 block font-bold" style={{ color: "var(--dim)" }}>
                      {lesson.fa} · حدود {faNum(lesson.minutes)} دقیقه · گفت‌وگو، واژگان، گرامر، شنیدار، مینی‌ایستگاه
                    </span>
                  </span>
                  <Icon name="next" size={22} />
                </button>
              </li>
            );
          })}
        </ol>
      </section>

      <section aria-label="فلش‌کارت‌های واحد" className="mt-6 rounded-3xl border p-5 sm:p-6" style={{ borderColor: "var(--border)", background: "var(--sky)" }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="max-w-xl">
            <h3 dir="ltr" className="font-display text-left text-3xl font-bold">Les mots de l'unité</h3>
            <p className="mt-1 font-bold" style={{ color: "var(--dim)" }}>
              {faNum(content.deck.length)} فلش‌کارت گسترده‌تر از درس‌ها: {content.deckFa}. مرور بر اساس ضعف توست.
            </p>
          </div>
          <button type="button" onClick={onOpenDeck}
            className="flex items-center gap-2 rounded-full px-6 py-3 text-lg font-extrabold text-white" style={{ background: "var(--teal)" }}>
            <Icon name="cards" size={20} /> تمرین فلش‌کارت
          </button>
        </div>
      </section>

      <section aria-label="مینی‌ایستگاه‌های واحد" className="mt-8">
        <h3 className="text-2xl font-extrabold">مینی‌ایستگاه‌ها <span dir="ltr" className="font-fr text-base font-semibold" style={{ color: "var(--dim)" }}>musique · série · podcast · histoire</span></h3>
        <p className="mt-1 font-bold" style={{ color: "var(--dim)" }}>سرگرمی، ولی وصل به همین درس‌ها؛ هر کدام مأموریت کوچک خودش را دارد.</p>
        <div className="mt-4 grid gap-4 md:grid-cols-2">
          {content.media.map((m) => <MediaCard key={m.title} media={m} />)}
        </div>
      </section>

      <section aria-label="نکتهٔ فرهنگی" className="mt-8 rounded-3xl border p-5 sm:p-6" style={{ borderColor: "var(--border)", background: "var(--sand)" }}>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: "var(--coral)" }}>Culture</p>
        <h3 dir="ltr" className="font-display mt-1 text-left text-3xl font-bold">{content.culture.title.fr}</h3>
        <p className="font-bold" style={{ color: "var(--dim)" }}>{content.culture.title.fa} — روی هر پاراگراف نگه دار تا فارسی‌اش بیاید.</p>
        <div className="mt-4 space-y-3">
          {content.culture.body.map((p) => <FrFaText key={p.fr} t={p} block className="text-[18px] leading-relaxed" />)}
        </div>
      </section>

      <section aria-label="پروژهٔ واحد" className="mt-6 rounded-3xl border p-5 sm:p-6" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: "var(--coral)" }}>Projet</p>
        <h3 dir="ltr" className="font-display mt-1 text-left text-3xl font-bold">{content.projet.title.fr}</h3>
        <p className="font-bold" style={{ color: "var(--dim)" }}>{content.projet.title.fa}</p>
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
          {projetDone ? "پروژه انجام شده است" : "پروژه را انجام دادم"}
        </button>
      </section>

      <section aria-label="آزمون پایانی واحد" className="mt-6 rounded-3xl border p-5 sm:p-6" style={{ borderColor: "var(--border)", background: "var(--sage)" }}>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.22em]" style={{ color: "var(--teal-dark)" }}>Bilan · DELF A1 style</p>
        <h3 dir="ltr" className="font-display mt-1 text-left text-3xl font-bold">Bilan de l'unité {content.n}</h3>
        <p className="font-bold" style={{ color: "var(--dim)" }}>شش سؤال از هر چهار درس، بدون کمک.</p>
        <div className="mt-4 space-y-3">
          {content.bilan.map((q, i) => (
            <fieldset key={q.q.fr} className="rounded-2xl border p-4" style={{ borderColor: "var(--border)", background: "var(--bg)" }}>
              <legend className="sr-only">{q.q.fa}</legend>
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
                        background: answers[i] !== null && right ? "var(--sage)" : picked ? "var(--rose)" : "var(--surface)",
                      }}>
                      {opt}
                    </button>
                  );
                })}
              </div>
              {answers[i] !== null && (
                <p role="status" className="mt-2 font-bold" style={{ color: answers[i] === q.answer ? "var(--teal)" : "var(--coral)" }}>
                  {answers[i] === q.answer ? "درست است! " : "نه دقیقاً. "}{q.why}
                </p>
              )}
            </fieldset>
          ))}
        </div>
        {allAnswered && (
          <div className="mt-5 flex flex-wrap items-center gap-3">
            <p role="status" className="text-lg font-extrabold">
              نتیجه: {faNum(score)} از {faNum(content.bilan.length)}
              {score === content.bilan.length ? (content.n === 10 ? " — بی‌نقص! آمادهٔ DELF A1 هستی." : ` — بی‌نقص! واحد ${faNum(content.n + 1)} منتظر توست.`) : score >= 4 ? " — خیلی خوب؛ اشتباه‌ها را مرور کن." : " — درس‌های مربوط را یک بار دیگر ببین."}
            </p>
            <button type="button" onClick={() => onUnitBilan(score)}
              className="rounded-full px-5 py-2.5 font-extrabold text-white" style={{ background: "var(--teal)" }}>
              ثبت نتیجه
            </button>
          </div>
        )}
      </section>
    </main>
  );
}

/* ---------------- home / sommaire ---------------- */

function Home({ learner, onOpenUnit, onOpenLesson, onOpenMap }: {
  learner: Learner;
  onOpenUnit: (n: number) => void;
  onOpenLesson: (id: string) => void;
  onOpenMap: () => void;
}) {
  const doneCount = ALL_LESSONS.filter(({ lesson }) => learner.done.includes(lesson.id)).length;
  const nextEntry = ALL_LESSONS.find(({ lesson }) => !learner.done.includes(lesson.id)) ?? ALL_LESSONS[0]!;
  const nextLesson = nextEntry.lesson;
  return (
    <main className="mx-auto w-full max-w-5xl px-4 pb-20 sm:px-6">
      <header className="ruled mt-4 rounded-3xl border p-5 sm:p-10" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
        <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.28em]" style={{ color: "var(--coral)" }}>
          Méthode de français · Niveau A1 · Pour persanophones
        </p>
        <div className="mt-2 flex flex-wrap items-end justify-between gap-4" dir="ltr">
          <h1 className="font-display text-left text-6xl font-black leading-[0.95] sm:text-7xl">
            Français<br /><span style={{ color: "var(--teal)" }}>A1</span>
          </h1>
          <p dir="rtl" className="max-w-sm text-right text-lg font-bold leading-relaxed" style={{ color: "var(--dim)" }}>
            دورهٔ کامل فرانسهٔ A1 برای فارسی‌زبان‌ها؛ مثل یک کتاب درسی واقعی: گفت‌وگو، واژگان تصویری، گرامر از دل مثال، شنیدار، پروژه و مینی‌ایستگاه‌های موسیقی و فیلم.
          </p>
        </div>
        <div className="mt-6 flex flex-wrap items-center gap-3">
          <button type="button" onClick={() => onOpenLesson(nextLesson.id)}
            className="rounded-full px-7 py-3.5 text-lg font-extrabold text-white" style={{ background: "var(--coral)" }}>
            {doneCount === 0
              ? `شروع از واحد ۰: ${nextLesson.title}`
              : doneCount >= ALL_LESSONS.length
                ? "همهٔ درس‌ها تمام شده؛ مرور کن"
                : `ادامه: درس ${nextLesson.num} — ${nextLesson.fa}`}
          </button>
          <span className="font-bold" style={{ color: "var(--dim)" }}>
            متن درس‌ها فرانسوی است؛ روی هر جمله نگه دار تا معنی فارسی‌اش بالای آن بیاید.
          </span>
        </div>
        <dl className="mt-8 grid grid-cols-3 gap-3 text-center">
          {[
            { n: faNum(COURSE.length), label: "واحد (۰ تا ۱۰)" },
            { n: faNum(ALL_LESSONS.length), label: "درس + پروژه و bilan هر واحد" },
            { n: faNum(TOTAL_DECK_WORDS), label: "فلش‌کارت واژگان در کل دوره" },
          ].map((s) => (
            <div key={s.label} className="rounded-2xl px-2 py-4" style={{ background: "var(--sand)" }}>
              <dt className="sr-only">{s.label}</dt>
              <dd className="font-display text-3xl font-black" dir="ltr">{s.n}</dd>
              <dd className="mt-1 text-sm font-bold" style={{ color: "var(--dim)" }}>{s.label}</dd>
            </div>
          ))}
        </dl>
        {doneCount > 0 && (
          <p className="mt-4 font-extrabold" role="status">
            تا حالا {faNum(doneCount)} از {faNum(ALL_LESSONS.length)} درس را تمام کرده‌ای.
          </p>
        )}
      </header>

      <section aria-label="نقشهٔ گرامر" className="mt-6 rounded-3xl border-2 p-5 sm:p-6"
        style={{ borderColor: "var(--teal)", background: "var(--sage)" }}>
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="min-w-0">
            <p dir="ltr" className="font-code text-left text-[11px] font-bold uppercase tracking-[0.24em]" style={{ color: "var(--teal-dark)" }}>
              D'abord la vue d'ensemble
            </p>
            <h2 dir="ltr" className="font-display mt-1 text-left text-3xl font-black sm:text-4xl">
              Carte de grammaire
            </h2>
            <p className="mt-1 max-w-xl font-bold leading-relaxed" style={{ color: "var(--dim)" }}>
              نقشهٔ گرامر: اول تصویر کلی را ببین — فعل‌ها و سه گروهشان، حرف‌های تعریف، صفت‌ها، نفی، سؤال‌ها، ضمیرها و زمان‌ها — بعد در هر درس وارد جزئیات شو. صرف‌کنندهٔ فعل هم آنجاست.
            </p>
            <p dir="ltr" className="font-fr mt-3 flex flex-wrap gap-1.5 text-left text-sm font-bold">
              {TERRITORIES.map((t) => (
                <span key={t.id} className="rounded-full px-2.5 py-1 text-white" style={{ background: t.color }}>{t.fr}</span>
              ))}
            </p>
          </div>
          <button type="button" onClick={onOpenMap} aria-label="بازکردن نقشهٔ گرامر"
            className="rounded-full px-6 py-3.5 text-lg font-extrabold text-white" style={{ background: "var(--teal)" }}>
            نقشه را ببین
          </button>
        </div>
      </section>

      <section aria-label="فهرست واحدها" className="mt-8">
        <div className="flex items-baseline justify-between gap-3">
          <h2 className="text-3xl font-extrabold">فهرست دوره</h2>
          <p dir="ltr" className="font-display text-xl font-bold italic" style={{ color: "var(--dim)" }}>Sommaire</p>
        </div>
        <ol className="mt-4 divide-y-2 rounded-3xl border" style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
          {UNITS.map((unit) => {
            const content = COURSE.find((c) => c.n === unit.n) ?? COURSE[0]!;
            const unitDone = content.lessons.filter((l) => learner.done.includes(l.id)).length;
            const unitKnown = content.deck.filter((w) => (learner.strength[w.id] ?? 0) > 0).length;
            const bilanScore = learner.unitBilan[String(unit.n)];
            const projetDone = learner.projet[String(unit.n)] === true;
            const complete = unitDone === content.lessons.length;
            return (
              <li key={unit.n} style={{ borderColor: "var(--border)" }}>
                <button type="button" onClick={() => onOpenUnit(unit.n)}
                  aria-label={`واحد ${faNum(unit.n)}: ${unit.fa}، ${faNum(unitDone)} از ${faNum(content.lessons.length)} درس تمام شده، بازکردن`}
                  className="flex w-full items-center gap-3 p-4 text-right sm:gap-5 sm:p-5" style={{ background: unit.tint }}>
                  <span className="font-display w-14 shrink-0 text-center text-5xl font-black leading-none sm:w-20 sm:text-6xl"
                    style={{ color: unit.color }} aria-hidden="true">{unit.n}</span>
                  <span className="min-w-0 flex-1">
                    <span className="flex flex-wrap items-baseline gap-x-3">
                      <span dir="ltr" className="font-display text-left text-2xl font-bold sm:text-3xl">{unit.title}</span>
                      <span className="font-bold" style={{ color: "var(--dim)" }}>{unit.fa}</span>
                      {complete
                        ? <span className="rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white" style={{ background: "var(--teal)" }}>تمام‌شده</span>
                        : unitDone > 0
                          ? <span className="rounded-full px-2.5 py-0.5 text-xs font-extrabold" style={{ background: "var(--sage)", color: "var(--teal-dark)" }}>{faNum(unitDone)} از {faNum(content.lessons.length)} درس</span>
                          : <span className="rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white" style={{ background: "var(--coral)" }}>شروع کن</span>}
                      {projetDone && (
                        <span className="rounded-full px-2.5 py-0.5 text-xs font-extrabold text-white" style={{ background: "var(--coral)" }}>پروژه ✓</span>
                      )}
                      {bilanScore !== undefined && (
                        <span className="rounded-full px-2.5 py-0.5 text-xs font-extrabold" style={{ background: "var(--sand)", color: "var(--dim)" }}>
                          bilan: {faNum(bilanScore)} از {faNum(content.bilan.length)}
                        </span>
                      )}
                      {unitKnown > 0 && (
                        <span className="rounded-full px-2.5 py-0.5 text-xs font-extrabold" style={{ background: "var(--sky)", color: "var(--teal-dark)" }}>
                          {faNum(unitKnown)} واژه بلدی
                        </span>
                      )}
                    </span>
                    <span className="mt-1 block"><FrFaText t={unit.goal} className="text-[16px]" /></span>
                    <span dir="ltr" className="font-fr mt-1.5 block text-left text-[14px] font-medium" style={{ color: "var(--dim)" }}>
                      Grammaire : {unit.grammar} · Vocabulaire : {unit.vocab}
                    </span>
                  </span>
                  <Icon name="next" size={24} />
                </button>
              </li>
            );
          })}
        </ol>
        <p className="mt-4 font-bold leading-relaxed" style={{ color: "var(--dim)" }}>
          ساختار هر واحد مثل کتاب‌های Édito و Odyssée است: چهار درس با گفت‌وگوی آغازین، واژگان تصویری و فلش‌کارت، گرامر استقرایی، آواشناسی، شنیدار تازه، تولید گفتاری و نوشتاری و مینی‌ایستگاه رسانه؛ بعد پروژه، نکتهٔ فرهنگی فرانکوفون و bilan به سبک DELF A1. هر ۱۱ واحد کامل‌اند؛ از واحد ۰ شروع کن و تا bilan نهایی DELF در واحد ۱۰ برو.
        </p>
      </section>
    </main>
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
  const [pin, setPin] = useState(false);
  const [learner, setLearner] = useState<Learner>(EMPTY);
  const hydrated = useRef(false);
  const saveTimer = useRef<number | null>(null);

  useEffect(() => {
    if (progress.data && !hydrated.current) {
      hydrated.current = true;
      try {
        const parsed = JSON.parse(progress.data.state) as {
          done?: unknown; strength?: unknown; projet?: unknown; unitBilan?: unknown;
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
        });
      } catch { /* keep empty */ }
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
  const go = (v: View) => { setAnchorGrammar(false); setView(v); window.scrollTo({ top: 0 }); };
  const openLessonFromMap = (id: string) => { setAnchorGrammar(true); setView({ name: "lesson", id }); };

  return (
    <PinCtx.Provider value={pin}>
      <div dir="rtl" data-theme={night ? "night" : "day"} className="font-fa min-h-screen"
        style={{ background: "var(--bg)", color: "var(--text)" }}>
        <SafeAreaTopScrim backgroundColor="var(--bg)" />
        <header className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 px-4 pb-1 pt-4 sm:px-6">
          <button type="button" onClick={() => setView({ name: "home" })} aria-label="برگشت به فهرست دوره"
            className="flex items-baseline gap-2">
            <span dir="ltr" className="font-display text-2xl font-black">Ligne <span style={{ color: "var(--teal)" }}>A1</span></span>
            <span className="text-sm font-bold" style={{ color: "var(--dim)" }}>فرانسه از صفر</span>
          </button>
          <div className="flex flex-wrap items-center gap-2">
            <button type="button" onClick={() => go({ name: "map" })} aria-label="بازکردن نقشهٔ گرامر"
              aria-current={view.name === "map" ? "page" : undefined}
              className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-extrabold"
              style={view.name === "map"
                ? { background: "var(--teal)", borderColor: "var(--teal)", color: "#fff" }
                : { borderColor: "var(--border)", background: "var(--surface)" }}>
              <Icon name="pinIcon" size={15} /> نقشهٔ گرامر
            </button>
            <span className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-extrabold"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }} aria-label={`${faNum(streak)} روز پیاپی`}>
              <span className="inline-block h-2.5 w-2.5 rounded-full" style={{ background: "var(--coral)" }} aria-hidden="true" />
              {faNum(streak)} روز پیاپی
            </span>
            <button type="button" onClick={() => setPin((p) => !p)} aria-pressed={pin}
              aria-label={pin ? "خاموش‌کردن نمایش همیشگی ترجمهٔ فارسی" : "روشن‌کردن نمایش همیشگی ترجمهٔ فارسی"}
              className="flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-sm font-extrabold"
              style={pin
                ? { background: "var(--coral)", borderColor: "var(--coral)", color: "#fff" }
                : { borderColor: "var(--border)", background: "var(--surface)" }}>
              <Icon name="pinIcon" size={15} /> ترجمهٔ فارسی {pin ? "همیشه" : "با نگه‌داشتن"}
            </button>
            <button type="button" onClick={() => setNight((n) => !n)} aria-pressed={night}
              aria-label={night ? "حالت روشن" : "حالت شب"}
              className="grid h-9 w-9 place-items-center rounded-full border"
              style={{ borderColor: "var(--border)", background: "var(--surface)" }}>
              <Icon name={night ? "sun" : "moon"} size={17} />
            </button>
          </div>
        </header>

        {view.name === "home" && (
          <Home learner={learner}
            onOpenUnit={(n) => go({ name: "unit", n })}
            onOpenLesson={(id) => go({ name: "lesson", id })}
            onOpenMap={() => go({ name: "map" })} />
        )}
        {view.name === "unit" && viewContent && viewUnit && (
          <UnitView key={viewContent.n} content={viewContent} unit={viewUnit} learner={learner}
            onOpenLesson={(id) => go({ name: "lesson", id })}
            onOpenDeck={() => go({ name: "deck", n: viewContent.n })}
            onBack={() => go({ name: "home" })}
            onProjet={(done) => update({ ...learner, projet: { ...learner.projet, [String(viewContent.n)]: done } })}
            onUnitBilan={(score) => update({
              ...learner,
              unitBilan: { ...learner.unitBilan, [String(viewContent.n)]: Math.max(score, learner.unitBilan[String(viewContent.n)] ?? 0) },
            })} />
        )}
        {view.name === "deck" && viewContent && viewUnit && (
          <DeckView key={viewContent.n} content={viewContent} unit={viewUnit} learner={learner} onRate={rate}
            onBack={() => go({ name: "unit", n: viewContent.n })} />
        )}
        {view.name === "map" && (
          <GrammarMapPage learner={learner} focusPointId={view.focus}
            onOpenLesson={openLessonFromMap}
            onBack={() => go({ name: "home" })} />
        )}
        {view.name === "lesson" && lessonEntry && (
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

        <footer className="mx-auto w-full max-w-5xl px-4 pb-10 sm:px-6">
          <p className="border-t-2 border-dashed pt-4 text-sm font-bold leading-relaxed" style={{ borderColor: "var(--border)", color: "var(--dim)" }}>
            روش: سند و گفت‌وگو اول، کشف گرامر از مثال، تمرین و تولید بعد — با الهام از Édito، Odyssée و TV5Monde. همهٔ متن‌ها و تمرین‌ها اصلی‌اند؛ موسیقی، سریال و پادکست از منبع رسمی‌شان باز می‌شوند.
          </p>
        </footer>
      </div>
    </PinCtx.Provider>
  );
}
