/* Ligne A1 — Grammar map + upgraded grammar template (Unit 0 batch).
   French explanation text stays French; Persian is only the press/hold layer. */
import type { FrFa } from "./data";

const ff = (fr: string, fa: string): FrFa => ({ fr, fa });

/* ================= types ================= */

export type SegRole =
  | "subject" | "stem" | "ending" | "silent" | "complement"
  | "article" | "negation" | "question" | "word" | "accent";

export type Segment = { text: string; role: SegRole };

export type GExercise =
  | { kind: "choose"; q: FrFa; options: string[]; answer: number; why: FrFa }
  | { kind: "match"; q: FrFa; pairs: [string, string][]; why: FrFa }
  | { kind: "fill"; q: FrFa; before: string; after: string; answer: string[]; why: FrFa }
  | { kind: "reorder"; q: FrFa; words: string[]; answer: string; why: FrFa }
  | { kind: "transform"; q: FrFa; before: string; after: string; answer: string[]; why: FrFa }
  | { kind: "listen"; q: FrFa; hear: string; answer: string[]; why: FrFa }
  | { kind: "free"; q: FrFa; checklist: FrFa[]; model: string; why: FrFa }
  | { kind: "tap"; q: FrFa; words: { word: string; silent: number }[]; why: FrFa };

const choose = (q: [string, string], options: string[], answer: number, why: [string, string]): GExercise =>
  ({ kind: "choose", q: ff(q[0], q[1]), options, answer, why: ff(why[0], why[1]) });
const match = (q: [string, string], pairs: [string, string][], why: [string, string]): GExercise =>
  ({ kind: "match", q: ff(q[0], q[1]), pairs, why: ff(why[0], why[1]) });
const fill = (q: [string, string], before: string, after: string, answer: string[], why: [string, string]): GExercise =>
  ({ kind: "fill", q: ff(q[0], q[1]), before, after, answer, why: ff(why[0], why[1]) });
const reorder = (q: [string, string], words: string[], answer: string, why: [string, string]): GExercise =>
  ({ kind: "reorder", q: ff(q[0], q[1]), words, answer, why: ff(why[0], why[1]) });
const transform = (q: [string, string], before: string, after: string, answer: string[], why: [string, string]): GExercise =>
  ({ kind: "transform", q: ff(q[0], q[1]), before, after, answer, why: ff(why[0], why[1]) });
const listen = (hear: string, answer: string[], why: [string, string]): GExercise =>
  ({ kind: "listen", q: ff("Écoute et écris ce que tu entends.", "گوش کن و هرچه می‌شنوی بنویس."), hear, answer, why: ff(why[0], why[1]) });
const tap = (q: [string, string], words: { word: string; silent: number }[], why: [string, string]): GExercise =>
  ({ kind: "tap", q: ff(q[0], q[1]), words, why: ff(why[0], why[1]) });
const free = (q: [string, string], checklist: [string, string][], model: string, why: [string, string]): GExercise =>
  ({ kind: "free", q: ff(q[0], q[1]), checklist: checklist.map(([a, b]) => ff(a, b)), model, why: ff(why[0], why[1]) });

export type TableCell = string | { stem: string; ending: string; silent?: boolean };
export type UpgradedGrammar = {
  mapPointId: string;
  discover: {
    sentences: { fr: string; fa: string; mark: string }[];
    spot: { q: FrFa; options: string[]; answer: number; why: FrFa };
  };
  explain: { title: FrFa; text: FrFa; diagram: Segment[]; diagramFa: string }[];
  tables: { title: FrFa; head: string[]; rows: TableCell[][] }[];
  mistakes: { wrong: string; right: string; why: FrFa }[];
  exercises: GExercise[];
  review: { from: string; ex: GExercise }[];
};

/* ================= grammar map ================= */

export type MapPoint = {
  id: string; fr: string; fa: string;
  lessonId: string; lessonNum: string; unit: number;
  planned?: boolean;
};
export type Territory = {
  id: string; fr: string; fa: string; what: FrFa;
  color: string; tint: string; points: MapPoint[];
};

const pt = (id: string, fr: string, fa: string, lessonNum: string, planned = false): MapPoint => ({
  id, fr, fa, lessonNum, lessonId: lessonNum.replace(".", "-"),
  unit: Number(lessonNum.split(".")[0]), planned,
});

export const TERRITORIES: Territory[] = [
  {
    id: "sons", fr: "L'alphabet et les sons", fa: "الفبا و صداها", color: "#9A6B2F", tint: "var(--sand)",
    what: ff("Avant la grammaire, les sons : 26 lettres, des accents, et des lettres finales souvent muettes.",
      "قبل از گرامر، صداها: ۲۶ حرف، نشانه‌ها و حرف‌های پایانی که اغلب ساکت‌اند."),
    points: [
      pt("alphabet", "l'alphabet : A, B, C… Z", "الفبا: اسم هر حرف", "0.1"),
      pt("accents", "les accents : é, è, ê, ç", "نشانه‌ها: é و è و ê و ç", "0.1"),
      pt("lettres-muettes", "les lettres muettes (salut, vous)", "حرف‌های ساکت پایانی", "0.1"),
      pt("son-u", "le son « u » : dis « i », arrondis les lèvres", "صدای u: بگو «i» و لب‌ها را گرد کن", "0.1"),
      pt("sons-classe", "les instructions en -ez (Écoutez !)", "دستورهای کلاس با -ez", "0.2"),
    ],
  },
  {
    id: "verbes", fr: "Les verbes", fa: "فعل‌ها", color: "#0F766E", tint: "var(--sage)",
    what: ff("Le verbe dit l'action. Au présent, la fin du verbe change avec la personne.",
      "فعل کار را می‌گوید. در زمان حال، پایان فعل با شخص عوض می‌شود."),
    points: [
      pt("etre-avoir", "être et avoir (à part)", "être و avoir جدا از گروه‌ها", "1.2"),
      pt("sappeler", "s'appeler", "اسم‌داشتن", "1.2"),
      pt("groupe1", "Groupe 1 : verbes en -er", "گروه ۱: فعل‌های -er", "2.2"),
      pt("groupe2", "Groupe 2 : verbes en -ir (finir)", "گروه ۲: فعل‌های -ir مثل finir", "2.2", true),
      pt("groupe3", "Groupe 3 : verbes irréguliers", "گروه ۳: فعل‌های بی‌قاعده", "4.1"),
      pt("venir", "venir (groupe 3)", "venir از گروه ۳", "4.1", true),
      pt("vouloir-pouvoir", "vouloir, pouvoir", "خواستن، توانستن", "3.2"),
      pt("pronominaux", "verbes pronominaux (je me lève)", "فعل‌های بازتابی", "6.2"),
      pt("faire-prendre", "faire, prendre", "انجام‌دادن، گرفتن", "6.3"),
      pt("imperatif", "l'impératif (Écoutez !)", "امر: گوش کنید!", "4.2"),
      pt("il-faut", "il faut + infinitif", "باید + مصدر", "8.2"),
      pt("modaux", "savoir, pouvoir, vouloir, devoir", "چهار فعل کمکی", "10.2"),
    ],
  },
  {
    id: "articles", fr: "Les articles", fa: "حرف‌های تعریف", color: "#2E6E9E", tint: "var(--sky)",
    what: ff("Devant un nom, il y a presque toujours un petit mot : le, la, un, une…",
      "قبل از اسم تقریباً همیشه یک کلمهٔ کوچک هست: le، la، un، une…"),
    points: [
      pt("articles-base", "le, la, les, un, une, des", "حرف تعریف معین و نامعین", "0.4"),
      pt("partitif", "du, de la, des (partitif)", "حرف تعریف جزئی", "3.1"),
      pt("pas-de", "pas de (après ne…pas)", "pas de بعد از نفی", "3.1"),
      pt("demonstratifs", "ce, cette, ces", "این، این‌ها", "3.3"),
      pt("au-a-la", "au, à la, aux", "به / در + مکان", "4.1"),
      pt("en-au-pays", "en, au, aux + pays", "حرف اضافهٔ کشورها", "9.1"),
      pt("avoir-mal", "avoir mal à + le/la", "درد داشتن", "8.1"),
    ],
  },
  {
    id: "adjectifs", fr: "Les adjectifs", fa: "صفت‌ها", color: "#C9517F", tint: "var(--rose)",
    what: ff("L'adjectif décrit. Il s'accorde avec le nom : masculin, féminin, pluriel.",
      "صفت توصیف می‌کند و با اسم هماهنگ می‌شود: مذکر، مؤنث، جمع."),
    points: [
      pt("couleurs", "les couleurs qui s'accordent", "رنگ‌هایی که تغییر می‌کنند", "0.3"),
      pt("nationalites", "nationalités : français / française", "ملیت‌ها: مذکر و مؤنث", "1.3"),
      pt("possessifs", "mon, ma, mes", "صفت‌های ملکی", "2.1"),
      pt("accord-place", "accord et place de l'adjectif", "توافق و جای صفت", "5.2"),
      pt("trop", "trop, pas assez + adjectif", "خیلی زیاد، کافی نیست", "5.3"),
      pt("comparaison", "plus, moins, aussi… que", "مقایسه", "5.4"),
    ],
  },
  {
    id: "negation", fr: "La négation", fa: "نفی", color: "#E4572E", tint: "var(--rose)",
    what: ff("Pour dire non, on met ne…pas autour du verbe.",
      "برای «نه» گفتن، ne…pas دور فعل می‌آید."),
    points: [
      pt("ne-pas", "ne…pas (première fois)", "ne…pas برای اولین بار", "0.2"),
      pt("il-ny-a-pas", "il n'y a pas de…", "…وجود ندارد", "2.3"),
      pt("pas-de-neg", "pas de viande, pas de café", "pas de با غذا و نوشیدنی", "3.1"),
      pt("negations", "ne…plus, ne…jamais", "دیگر نه، هرگز", "7.3"),
    ],
  },
  {
    id: "questions", fr: "Les questions", fa: "سؤال‌ها", color: "#B7791F", tint: "var(--sand)",
    what: ff("On pose une question avec l'intonation, est-ce que, ou un mot interrogatif.",
      "سؤال با آهنگ صدا، با est-ce que یا با کلمهٔ پرسشی ساخته می‌شود."),
    points: [
      pt("comment-dit-on", "Comment dit-on… ?", "چطور گفته می‌شود؟", "0.2"),
      pt("quel", "quel, quelle (quel âge ?)", "کدام؟ چند سال؟", "1.4"),
      pt("combien", "Combien ça coûte ?", "چقدر می‌شود؟", "3.4"),
      pt("ou", "Où est… ?", "کجاست؟", "4.1"),
      pt("quelle-heure", "Quelle heure est-il ?", "ساعت چند است؟", "6.1"),
      pt("est-ce-que", "est-ce que + mots interrogatifs", "est-ce que و کلمه‌های پرسشی", "7.2", true),
    ],
  },
  {
    id: "pronoms", fr: "Les pronoms", fa: "ضمیرها", color: "#7A5EA8", tint: "var(--sky)",
    what: ff("Le pronom remplace un nom ou une personne : je, tu, il, moi, le, la…",
      "ضمیر جای اسم یا شخص می‌نشیند: je، tu، il، moi، le، la…"),
    points: [
      pt("tu-vous", "tu ou vous ?", "تو یا شما؟", "0.2"),
      pt("sujets", "je, tu, il, elle, nous, vous, ils", "ضمیرهای فاعلی", "1.2"),
      pt("on", "on = nous (familier)", "on به معنی ما", "2.4"),
      pt("stress", "moi, toi, lui, elle (toniques)", "ضمیرهای تأکیدی", "2.1", true),
      pt("chez", "chez + personne (chez moi)", "خانهٔ کسی", "4.4"),
      pt("objets", "le, la, les, lui, leur (objets)", "ضمیرهای مفعولی", "7.2", true),
      pt("qui-que", "qui, que (relatifs)", "qui و que موصولی", "10.3", true),
    ],
  },
  {
    id: "temps", fr: "Les temps", fa: "زمان‌ها", color: "#2E7D5B", tint: "var(--sage)",
    what: ff("Le présent d'abord. Puis le futur proche pour demain, le passé composé pour hier.",
      "اول زمان حال. بعد آیندهٔ نزدیک برای فردا و گذشتهٔ نقلی برای دیروز."),
    points: [
      pt("present", "le présent (les 3 groupes)", "زمان حال و سه گروه فعل", "2.2"),
      pt("futur-proche", "futur proche : je vais + infinitif", "آیندهٔ نزدیک", "6.4"),
      pt("depuis", "depuis + durée", "از … تا حالا", "8.2"),
      pt("passe-compose", "passé composé : j'ai visité", "گذشتهٔ نقلی", "9.4"),
      pt("connecteurs", "et, mais, parce que, alors", "حرف‌های ربط", "10.3"),
    ],
  },
];

/* Where each lesson sits on the map (its main grammar point). */
export const LESSON_MAP_POINT: Record<string, string> = {
  "0-1": "alphabet", "0-2": "tu-vous", "0-3": "couleurs", "0-4": "articles-base",
  "1-1": "tu-vous", "1-2": "etre-avoir", "1-3": "nationalites", "1-4": "quel",
  "2-1": "possessifs", "2-2": "groupe1", "2-3": "il-ny-a-pas", "2-4": "on",
  "3-1": "partitif", "3-2": "vouloir-pouvoir", "3-3": "demonstratifs", "3-4": "combien",
  "4-1": "au-a-la", "4-2": "imperatif", "4-3": "au-a-la", "4-4": "chez",
  "5-1": "couleurs", "5-2": "accord-place", "5-3": "trop", "5-4": "comparaison",
  "6-1": "quelle-heure", "6-2": "pronominaux", "6-3": "faire-prendre", "6-4": "futur-proche",
  "7-1": "articles-base", "7-2": "est-ce-que", "7-3": "negations", "7-4": "chez",
  "8-1": "avoir-mal", "8-2": "il-faut", "8-3": "faire-prendre", "8-4": "comparaison",
  "9-1": "en-au-pays", "9-2": "vouloir-pouvoir", "9-3": "futur-proche", "9-4": "passe-compose",
  "10-1": "etre-avoir", "10-2": "modaux", "10-3": "connecteurs", "10-4": "present",
};

export function findMapPoint(pointId: string): { territory: Territory; point: MapPoint } | undefined {
  for (const territory of TERRITORIES) {
    const point = territory.points.find((p) => p.id === pointId);
    if (point) return { territory, point };
  }
  return undefined;
}

/* ================= verb system (map preview + conjugator) ================= */

export const PRONOUNS = ["je", "tu", "il / elle", "nous", "vous", "ils / elles"] as const;

export type VerbForm = { pronoun: string; stem: string; ending: string; silent: boolean; full: string };

const form = (pronoun: string, stem: string, ending: string, silent: boolean): VerbForm => ({
  pronoun, stem, ending, silent,
  full: `${pronoun === "je" && /^[aeiouyh]/i.test(stem) ? "j'" : pronoun.split(" ")[0] + " "}${stem}${ending}`,
});

/** Present forms of a regular verb, or null when it is not regular -er / group-2 -ir. */
export function regularForms(infRaw: string): { group: 1 | 2; forms: VerbForm[]; spellingNote?: FrFa } | null {
  const inf = infRaw.trim().toLowerCase().replace(/[’]/g, "'");
  if (IRREGULAR[inf]) return null;
  if (inf.endsWith("er") && inf.length > 3) {
    const stem = inf.slice(0, -2);
    let nousStem = stem, nousEnding = "ons";
    let note: FrFa | undefined;
    if (inf.endsWith("ger")) {
      nousStem = stem + "e";
      note = ff("Avec nous, on garde le e : nous mangeons. Le son [ʒ] reste doux.",
        "با nous حرف e می‌ماند: nous mangeons تا صدای ژ نرم بماند.");
    } else if (inf.endsWith("cer")) {
      nousStem = stem.slice(0, -1) + "ç";
      note = ff("Avec nous, c devient ç : nous commençons. Le son [s] reste.",
        "با nous حرف c می‌شود ç: nous commençons تا صدای س بماند.");
    }
    const accentVerbs = ["acheter", "lever", "mener", "peser", "préférer", "espérer", "répéter", "céder", "amener", "emmener"];
    const doubleVerbs = inf.endsWith("eler") || inf.endsWith("eter");
    let sgStem = stem;
    if (doubleVerbs && !accentVerbs.includes(inf)) {
      sgStem = stem + stem.slice(-1);
      if (inf === "appeler") note = ff("On double le l : j'appelle, mais nous appelons.",
        "حرف l دوتا می‌شود: j'appelle ولی nous appelons.");
    } else if (accentVerbs.includes(inf) || /(^|[^e])e[^aeiouy]er$/.test(inf) || inf.includes("é")) {
      const idx = Math.max(stem.lastIndexOf("e"), stem.lastIndexOf("é"));
      if (idx >= 0) sgStem = stem.slice(0, idx) + "è" + stem.slice(idx + 1);
      if (inf === "acheter") note = ff("Le e devient è : j'achète, mais nous achetons.",
        "حرف e می‌شود è: j'achète ولی nous achetons.");
    }
    return {
      group: 1, spellingNote: note,
      forms: [
        form("je", sgStem, "e", true),
        form("tu", sgStem, "es", true),
        form("il / elle", sgStem, "e", true),
        form("nous", nousStem, nousEnding, false),
        form("vous", stem, "ez", false),
        form("ils / elles", sgStem, "ent", true),
      ],
    };
  }
  if (inf.endsWith("ir") && inf.length > 3) {
    const stem = inf.slice(0, -2);
    return {
      group: 2,
      forms: [
        form("je", stem, "is", true),
        form("tu", stem, "is", true),
        form("il / elle", stem, "it", true),
        form("nous", stem, "issons", false),
        form("vous", stem, "issez", false),
        form("ils / elles", stem, "issent", true),
      ],
    };
  }
  return null;
}

const irr = (rows: [string, string][]): VerbForm[] =>
  rows.map(([pronoun, full]) => ({ pronoun, stem: full, ending: "", silent: false, full: `${pronoun.split(" ")[0]} ${full}` }));

export const IRREGULAR: Record<string, { note: FrFa; forms: VerbForm[] }> = {
  "être": { note: ff("Être est à part : on l'apprend par cœur, dès l'Unité 1.", "être جداست و از واحد ۱ حفظش می‌کنیم."),
    forms: irr([["je", "suis"], ["tu", "es"], ["il / elle", "est"], ["nous", "sommes"], ["vous", "êtes"], ["ils / elles", "sont"]]) },
  "avoir": { note: ff("Avoir est à part : on l'apprend par cœur, dès l'Unité 1.", "avoir جداست و از واحد ۱ حفظش می‌کنیم."),
    forms: irr([["je", "ai"], ["tu", "as"], ["il / elle", "a"], ["nous", "avons"], ["vous", "avez"], ["ils / elles", "ont"]]) },
  "aller": { note: ff("Aller finit en -er, mais c'est un verbe du groupe 3 !", "aller به -er ختم می‌شود ولی گروه ۳ است!"),
    forms: irr([["je", "vais"], ["tu", "vas"], ["il / elle", "va"], ["nous", "allons"], ["vous", "allez"], ["ils / elles", "vont"]]) },
  "partir": { note: ff("Partir finit en -ir, mais ce n'est pas le groupe 2 : c'est le groupe 3.", "partir به -ir ختم می‌شود ولی گروه ۲ نیست؛ گروه ۳ است."),
    forms: irr([["je", "pars"], ["tu", "pars"], ["il / elle", "part"], ["nous", "partons"], ["vous", "partez"], ["ils / elles", "partent"]]) },
  "venir": { note: ff("Venir finit en -ir, mais ce n'est pas le groupe 2 : c'est le groupe 3.", "venir به -ir ختم می‌شود ولی گروه ۲ نیست؛ گروه ۳ است."),
    forms: irr([["je", "viens"], ["tu", "viens"], ["il / elle", "vient"], ["nous", "venons"], ["vous", "venez"], ["ils / elles", "viennent"]]) },
  "sortir": { note: ff("Sortir est du groupe 3, comme partir.", "sortir مثل partir گروه ۳ است."),
    forms: irr([["je", "sors"], ["tu", "sors"], ["il / elle", "sort"], ["nous", "sortons"], ["vous", "sortez"], ["ils / elles", "sortent"]]) },
  "dormir": { note: ff("Dormir est du groupe 3, comme partir.", "dormir مثل partir گروه ۳ است."),
    forms: irr([["je", "dors"], ["tu", "dors"], ["il / elle", "dort"], ["nous", "dormons"], ["vous", "dormez"], ["ils / elles", "dorment"]]) },
  "faire": { note: ff("Faire est un verbe du groupe 3.", "faire گروه ۳ است."),
    forms: irr([["je", "fais"], ["tu", "fais"], ["il / elle", "fait"], ["nous", "faisons"], ["vous", "faites"], ["ils / elles", "font"]]) },
  "pouvoir": { note: ff("Pouvoir est un verbe du groupe 3.", "pouvoir گروه ۳ است."),
    forms: irr([["je", "peux"], ["tu", "peux"], ["il / elle", "peut"], ["nous", "pouvons"], ["vous", "pouvez"], ["ils / elles", "peuvent"]]) },
  "vouloir": { note: ff("Vouloir est un verbe du groupe 3.", "vouloir گروه ۳ است."),
    forms: irr([["je", "veux"], ["tu", "veux"], ["il / elle", "veut"], ["nous", "voulons"], ["vous", "voulez"], ["ils / elles", "veulent"]]) },
  "devoir": { note: ff("Devoir est un verbe du groupe 3.", "devoir گروه ۳ است."),
    forms: irr([["je", "dois"], ["tu", "dois"], ["il / elle", "doit"], ["nous", "devons"], ["vous", "devez"], ["ils / elles", "doivent"]]) },
  "savoir": { note: ff("Savoir est un verbe du groupe 3.", "savoir گروه ۳ است."),
    forms: irr([["je", "sais"], ["tu", "sais"], ["il / elle", "sait"], ["nous", "savons"], ["vous", "savez"], ["ils / elles", "savent"]]) },
  "prendre": { note: ff("Prendre est un verbe du groupe 3.", "prendre گروه ۳ است."),
    forms: irr([["je", "prends"], ["tu", "prends"], ["il / elle", "prend"], ["nous", "prenons"], ["vous", "prenez"], ["ils / elles", "prennent"]]) },
  "lire": { note: ff("Lire est un verbe du groupe 3.", "lire گروه ۳ است."),
    forms: irr([["je", "lis"], ["tu", "lis"], ["il / elle", "lit"], ["nous", "lisons"], ["vous", "lisez"], ["ils / elles", "lisent"]]) },
  "écrire": { note: ff("Écrire est un verbe du groupe 3.", "écrire گروه ۳ است."),
    forms: irr([["je", "écris"], ["tu", "écris"], ["il / elle", "écrit"], ["nous", "écrivons"], ["vous", "écrivez"], ["ils / elles", "écrivent"]]) },
  "ouvrir": { note: ff("Ouvrir finit en -ir mais se conjugue comme un verbe en -er : groupe 3.", "ouvrir به -ir ختم می‌شود ولی مثل -er صرف می‌شود: گروه ۳."),
    forms: irr([["je", "ouvre"], ["tu", "ouvres"], ["il / elle", "ouvre"], ["nous", "ouvrons"], ["vous", "ouvrez"], ["ils / elles", "ouvrent"]]) },
  "envoyer": { note: ff("Envoyer est un verbe du groupe 3.", "envoyer گروه ۳ است."),
    forms: irr([["je", "envoie"], ["tu", "envoies"], ["il / elle", "envoie"], ["nous", "envoyons"], ["vous", "envoyez"], ["ils / elles", "envoient"]]) },
};

export const SPELLING_CHANGES: { inf: string; form: string; why: FrFa }[] = [
  { inf: "manger", form: "nous mangeons",
    why: ff("On garde le e devant -ons : le son [ʒ] reste doux.", "قبل از -ons حرف e می‌ماند تا صدای ژ نرم بماند.") },
  { inf: "commencer", form: "nous commençons",
    why: ff("Le c devient ç devant -ons : le son [s] reste.", "قبل از -ons حرف c می‌شود ç تا صدای س بماند.") },
  { inf: "acheter", form: "j'achète",
    why: ff("Le e devient è : j'achète, tu achètes… mais nous achetons.", "حرف e می‌شود è: j'achète ولی nous achetons.") },
  { inf: "appeler", form: "j'appelle",
    why: ff("On double le l : j'appelle, ils appellent… mais nous appelons.", "حرف l دوتا می‌شود: j'appelle ولی nous appelons.") },
];

/* ================= Unit 0 — upgraded grammar (new template) ================= */

export const UNIT0_GRAMMAR: Record<string, UpgradedGrammar> = {
  "0-1": {
    mapPointId: "alphabet",
    discover: {
      sentences: [
        { fr: "Aujourd'hui : l'alphabet. Écoutez : A, B, C, D, E, F, G…", fa: "امروز: الفبا. گوش کنید: A, B, C, D, E, F, G…", mark: "A, B, C, D, E, F, G" },
        { fr: "Pardon, madame. La lettre G, c'est « gé » ?", fa: "ببخشید خانم. حرف G می‌شود «gé»؟", mark: "gé" },
        { fr: "Oui, bravo ! Et H, c'est « ache », sans son.", fa: "بله آفرین! و H می‌شود «ache»، بدون صدا.", mark: "sans son" },
        { fr: "Exactement. En français, beaucoup de lettres finales sont muettes.", fa: "دقیقاً. در فرانسه خیلی از حرف‌های پایانی ساکت‌اند.", mark: "muettes" },
      ],
      spot: {
        q: ff("Dans « salut », « vous », « trop », qu'est-ce qu'on n'entend pas ?",
          "در salut و vous و trop چه چیزی شنیده نمی‌شود؟"),
        options: ["La dernière lettre", "La première lettre", "Toutes les lettres"],
        answer: 0,
        why: ff("La dernière lettre est souvent muette : salu(t), vou(s), tro(p).",
          "حرف آخر اغلب ساکت است: salu(t) و vou(s) و tro(p)."),
      },
    },
    explain: [
      {
        title: ff("1. Vingt-six lettres", "۱. بیست‌وشش حرف"),
        text: ff("L'alphabet français a 26 lettres. Chaque lettre a un nom : A « a », G « gé », H « ache », J « ji », U « u », Y « i-grec ».",
          "الفبای فرانسه ۲۶ حرف دارد و هر حرف یک اسم دارد: A می‌شود a، G می‌شود gé، H می‌شود ache، J می‌شود ji، Y می‌شود i-grec."),
        diagram: [
          { text: "A", role: "word" }, { text: "B", role: "word" }, { text: "C", role: "accent" },
          { text: "… G = gé", role: "word" }, { text: "H = ache", role: "silent" }, { text: "… Z", role: "word" },
        ],
        diagramFa: "حرف‌ها و اسمشان؛ H بی‌صداست",
      },
      {
        title: ff("2. Les accents changent le son", "۲. نشانه‌ها صدا را عوض می‌کنند"),
        text: ff("É est fermé : café. È est ouvert : élève. Ê est long : fête. Le ç se prononce « s » : français.",
          "صدای é بسته است: café. صدای è باز است: élève. صدای ê کشیده است: fête. حرف ç مثل «س» خوانده می‌شود: français."),
        diagram: [
          { text: "caf", role: "stem" }, { text: "é", role: "accent" },
          { text: "él", role: "stem" }, { text: "è", role: "accent" }, { text: "ve", role: "complement" },
          { text: "fran", role: "stem" }, { text: "ç", role: "accent" }, { text: "ais", role: "complement" },
        ],
        diagramFa: "نشانهٔ روی حرف، صدا را تعیین می‌کند",
      },
      {
        title: ff("3. La lettre finale est souvent muette", "۳. حرف پایانی اغلب ساکت است"),
        text: ff("On écrit la dernière lettre, mais on ne l'entend pas : salut, vous, trop. Écoute bien la fin des mots !",
          "حرف آخر نوشته می‌شود ولی شنیده نمی‌شود: salut، vous، trop. به پایان کلمه‌ها خوب گوش کن!"),
        diagram: [
          { text: "salu", role: "stem" }, { text: "t", role: "silent" },
          { text: "vou", role: "stem" }, { text: "s", role: "silent" },
          { text: "tro", role: "stem" }, { text: "p", role: "silent" },
        ],
        diagramFa: "حرف کم‌رنگ با نشانهٔ ∅ خوانده نمی‌شود",
      },
      {
        title: ff("4. Le son « u »", "۴. صدای u"),
        text: ff("Le « u » de tu et salut n'existe pas en persan. Dis « i », puis arrondis les lèvres sans bouger la langue : tu, salut, rue.",
          "صدای u در tu و salut در فارسی نیست. بگو «i» و بعد بدون حرکت‌دادن زبان، لب‌ها را گرد کن: tu، salut، rue."),
        diagram: [
          { text: "t", role: "stem" }, { text: "u", role: "accent" },
          { text: "sal", role: "stem" }, { text: "u", role: "accent" }, { text: "t", role: "silent" },
        ],
        diagramFa: "بگو «i»، بعد لب‌ها را گرد کن",
      },
    ],
    tables: [{
      title: ff("L'alphabet et les accents", "الفبا و نشانه‌ها"),
      head: ["Lettres", "On dit", "Exemple"],
      rows: [
        ["A B C D E F G", "a, bé, cé, dé, e, èfe, gé", "avec, café"],
        ["H I J K L M N", "ache, i, ji, ka, èle, ème, ène", "Hugo, je"],
        ["O P Q R S T U", "o, pé, ku, ère, èsse, té, u", "rouge, tu"],
        ["V W X Y Z", "vé, double-vé, ikse, i-grec, zède", "vous, zéro"],
        ["é è ê ç", "café, élève, fête, français", "leçon, garçon"],
      ],
    }],
    mistakes: [
      { wrong: "salut = [sa-lut]", right: "salut = [sa-lu]",
        why: ff("Le T final est muet. On l'écrit, on ne le prononce pas.", "حرف T پایانی ساکت است؛ نوشته می‌شود ولی خوانده نمی‌شود.") },
      { wrong: "français avec « k »", right: "français avec « s »",
        why: ff("Le ç se prononce toujours « s », jamais « k ».", "حرف ç همیشه «س» خوانده می‌شود، هرگز «ک» نه.") },
      { wrong: "cafe, eleve (sans accent)", right: "café, élève",
        why: ff("L'accent fait partie du mot : sans accent, le son est faux.", "نشانه بخشی از کلمه است؛ بدون آن صدا غلط می‌شود.") },
    ],
    exercises: [
      choose(["La lettre J se dit…", "حرف J چطور گفته می‌شود؟"], ["ji", "gé", "yé"], 0,
        ["J se dit « ji » et G se dit « gé ».", "حرف J می‌شود ji و G می‌شود gé."]),
      choose(["« Français » : le ç se prononce comme…", "حرف ç در français مثل کدام صداست؟"], ["k", "s", "ch"], 1,
        ["Le ç se prononce « s » : fran-çais.", "حرف ç صدای «س» می‌دهد: français."]),
      match(["Associe la lettre et son nom.", "حرف و اسمش را جفت کن."],
        [["G", "gé"], ["H", "ache"], ["J", "ji"], ["Y", "i-grec"]],
        ["G = gé, H = ache, J = ji, Y = i-grec.", "G یعنی gé، H یعنی ache، J یعنی ji، Y یعنی i-grec."]),
      fill(["Écris la lettre muette de « vous ».", "حرف ساکت vous را بنویس."], "vou", " est muet.", ["s"],
        ["Dans « vous », le S final est muet.", "در vous حرف S پایانی ساکت است."]),
      fill(["Complète avec la lettre accentuée.", "با حرف نشانه‌دار کامل کن."], "caf", " (on boit un café)", ["é"],
        ["« Café » finit par é, un son fermé.", "کلمهٔ café با é تمام می‌شود، صدایی بسته."]),
      reorder(["Remets les mots en ordre.", "کلمه‌ها را مرتب کن."], ["muet", "le", "est", "H"], "Le H est muet",
        ["Le H est muet : on ne l'entend pas dans « Hugo ».", "حرف H ساکت است؛ در Hugo شنیده نمی‌شود."]),
      tap(["Touche la lettre muette dans chaque mot.", "در هر کلمه حرف ساکت را بزن."],
        [{ word: "salut", silent: 4 }, { word: "vous", silent: 3 }, { word: "trois", silent: 4 }, { word: "français", silent: 7 }],
        ["La dernière lettre est muette : salu(t), vou(s), troi(s), françai(s). On l'écrit, on ne l'entend pas.",
         "حرف آخر ساکت است: salu(t)، vou(s)، troi(s)، françai(s). نوشته می‌شود ولی شنیده نمی‌شود."]),
      listen("français", ["français"],
        ["On entend « français », avec un ç qui se prononce « s ».", "شنیده می‌شود français با ç که «س» خوانده می‌شود."]),
      fill(["Complète avec la lettre accentuée.", "با حرف نشانه‌دار کامل کن."], "él", "ve (l'élève écoute)", ["è"],
        ["« Élève » a un è ouvert au milieu.", "در élève وسط کلمه è باز هست."]),
      free(["Épelle ton prénom en lettres, puis écris deux mots français avec un accent.",
        "اسمت را حرف‌به‌حرف بنویس و بعد دو کلمهٔ فرانسوی با نشانه بنویس."],
        [["J'ai épelé mon prénom lettre par lettre.", "اسمم را حرف‌به‌حرف نوشتم."],
         ["J'ai deux mots avec é, è, ê ou ç.", "دو کلمه با é یا è یا ê یا ç دارم."]],
        "S-A-R-A. Café, élève.",
        ["Compare avec le modèle : les accents sont-ils aux bons endroits ?", "با نمونه مقایسه کن: نشانه‌ها سر جایشان هستند؟"]),
    ],
    review: [
      { from: "0.1 · alphabet", ex: choose(["Quelle lettre vient après G ?", "بعد از G کدام حرف می‌آید؟"], ["F", "H", "J"], 1,
        ["Après G vient H : …F, G, H, I…", "بعد از G حرف H می‌آید."]) },
      { from: "0.1 · sons", ex: listen("bonjour", ["bonjour"],
        ["On entend « bonjour » : B-O-N-J-O-U-R.", "شنیده می‌شود bonjour: B-O-N-J-O-U-R."]) },
      { from: "0.1 · épeler", ex: fill(["Complète le mot épelé.", "کلمهٔ هجی‌شده را کامل کن."], "B-O-N-J-O-U-", " = bonjour", ["R", "r"],
        ["Bonjour finit par la lettre R.", "کلمهٔ bonjour با حرف R تمام می‌شود."]) },
    ],
  },

  "0-2": {
    mapPointId: "tu-vous",
    discover: {
      sentences: [
        { fr: "Écoutez et répétez : bonjour, merci, au revoir.", fa: "گوش کنید و تکرار کنید: bonjour، merci، au revoir.", mark: "Écoutez" },
        { fr: "Pardon, madame, je ne comprends pas « au revoir ».", fa: "ببخشید خانم، «au revoir» را نمی‌فهمم.", mark: "ne comprends pas" },
        { fr: "« Au revoir », c'est quand on part. Répétez, s'il vous plaît.", fa: "«au revoir» وقتی است که می‌رویم. لطفاً تکرار کنید.", mark: "vous" },
        { fr: "D'accord. Lisez la phrase, Hugo.", fa: "باشد. جمله را بخوانید هوگو.", mark: "Lisez" },
      ],
      spot: {
        q: ff("Écoutez, répétez, lisez : la fin -ez dit…", "پایان -ez در écoutez و répétez و lisez چه می‌گوید؟"),
        options: ["On parle à « vous »", "On parle à « je »", "C'est une question"],
        answer: 0,
        why: ff("La fin -ez, c'est « vous » : plusieurs personnes, ou une personne avec respect.",
          "پایان -ez یعنی vous: چند نفر، یا یک نفر با احترام."),
      },
    },
    explain: [
      {
        title: ff("1. Les instructions en -ez", "۱. دستورها با -ez"),
        text: ff("Le professeur dit : Écoutez ! Répétez ! Regardez ! Lisez ! Écrivez ! La fin -ez se prononce « é », le z est muet.",
          "معلم می‌گوید: Écoutez! Répétez! Regardez! Lisez! Écrivez! پایان -ez صدای «é» می‌دهد و z ساکت است."),
        diagram: [
          { text: "Écout", role: "stem" }, { text: "ez", role: "ending" },
          { text: "Répét", role: "stem" }, { text: "ez", role: "ending" },
          { text: "le tableau", role: "complement" },
        ],
        diagramFa: "ریشهٔ فعل + پایان -ez برای vous",
      },
      {
        title: ff("2. Tu ou vous ?", "۲. تو یا شما؟"),
        text: ff("« Tu » pour les amis et les jeunes. « Vous » pour le professeur et les personnes plus âgées. Dans le doute : « vous » !",
          "«tu» برای دوست‌ها و جوان‌ها، «vous» برای معلم و بزرگ‌ترها. اگر شک داری: «vous»!"),
        diagram: [
          { text: "Tu", role: "subject" }, { text: "répètes", role: "stem" },
          { text: "Vous", role: "subject" }, { text: "répétez", role: "stem" },
        ],
        diagramFa: "tu دوستانه، vous محترمانه یا جمع",
      },
      {
        title: ff("3. Ne…pas autour du verbe", "۳. ne…pas دور فعل"),
        text: ff("Pour dire non : je ne comprends pas. « Ne » avant le verbe, « pas » après le verbe.",
          "برای نه گفتن: je ne comprends pas. کلمهٔ ne قبل از فعل و pas بعد از فعل می‌آید."),
        diagram: [
          { text: "Je", role: "subject" }, { text: "ne", role: "negation" },
          { text: "comprends", role: "stem" }, { text: "pas", role: "negation" },
        ],
        diagramFa: "ne و pas دو طرف فعل",
      },
      {
        title: ff("4. Demander un mot", "۴. پرسیدن یک کلمه"),
        text: ff("« Comment dit-on… en français ? » et « Répétez, s'il vous plaît » : deux phrases pour survivre en classe.",
          "«Comment dit-on… en français?» و «Répétez, s'il vous plaît» دو جملهٔ نجات در کلاس‌اند."),
        diagram: [
          { text: "Comment", role: "question" }, { text: "dit-on", role: "stem" },
          { text: "« livre »", role: "complement" }, { text: "en français ?", role: "question" },
        ],
        diagramFa: "کلمهٔ پرسشی + فعل + کلمهٔ موردنظر",
      },
    ],
    tables: [
      {
        title: ff("Tu ou vous : -e et -ez", "tu یا vous: پایان‌های -e و -ez"),
        head: ["Verbe", "tu (ami)", "vous (classe)"],
        rows: [
          ["écouter", { stem: "écout", ending: "e", silent: true }, { stem: "écout", ending: "ez" }],
          ["répéter", { stem: "répèt", ending: "e", silent: true }, { stem: "répét", ending: "ez" }],
          ["regarder", { stem: "regard", ending: "e", silent: true }, { stem: "regard", ending: "ez" }],
          ["parler", { stem: "parl", ending: "e", silent: true }, { stem: "parl", ending: "ez" }],
        ],
      },
      {
        title: ff("Les phrases de la classe", "جمله‌های کلاس"),
        head: ["Phrase", "Quand ?"],
        rows: [
          ["Je ne comprends pas.", "pour demander de l'aide"],
          ["Comment dit-on… ?", "pour demander un mot"],
          ["Plus lentement, s'il vous plaît.", "pour écouter encore une fois"],
        ],
      },
    ],
    mistakes: [
      { wrong: "Professeur, tu répètes ?", right: "Madame, vous répétez, s'il vous plaît ?",
        why: ff("Avec le professeur, on dit « vous », pas « tu ».", "با معلم می‌گوییم vous، نه tu.") },
      { wrong: "Je comprends pas.", right: "Je ne comprends pas.",
        why: ff("À l'écrit et en classe, on garde « ne » : ne…pas entoure le verbe.",
          "در نوشتار و کلاس ne می‌ماند: ne…pas دور فعل است.") },
      { wrong: "Répète, s'il vous plaît.", right: "Répétez, s'il vous plaît.",
        why: ff("« S'il vous plaît » va avec la forme en -ez : répétez.", "عبارت s'il vous plaît با شکل -ez می‌آید: répétez.") },
    ],
    exercises: [
      choose(["Tu ne comprends pas. Tu dis…", "نمی‌فهمی. می‌گویی…"],
        ["Je ne comprends pas.", "Écoutez !", "Au revoir !"], 0,
        ["« Je ne comprends pas » demande de l'aide.", "جملهٔ Je ne comprends pas کمک می‌خواهد."]),
      choose(["Le professeur dit à la classe…", "معلم به کلاس می‌گوید…"],
        ["Écoute !", "Écoutez !", "J'écoute."], 1,
        ["Pour la classe, la fin est -ez : Écoutez !", "برای کلاس پایان -ez است: Écoutez!"]),
      match(["Associe le verbe et l'instruction en -ez.", "فعل و دستور -ez را جفت کن."],
        [["écouter", "Écoutez !"], ["regarder", "Regardez !"], ["répéter", "Répétez !"], ["parler", "Parlez !"]],
        ["La fin -ez remplace -er : écouter → Écoutez !", "پایان -ez جای -er می‌نشیند: écouter می‌شود Écoutez!"]),
      fill(["Complète l'instruction du professeur.", "دستور معلم را کامل کن."],
        "Regard", " le tableau !", ["ez"],
        ["Regarder + -ez : Regardez le tableau !", "فعل regarder با -ez می‌شود Regardez le tableau!"]),
      fill(["Complète la négation.", "نفی را کامل کن."],
        "Je ne comprends ", ".", ["pas"],
        ["Ne…pas entoure le verbe : je ne comprends pas.", "ne…pas دور فعل است: je ne comprends pas."]),
      reorder(["Remets les mots en ordre.", "کلمه‌ها را مرتب کن."],
        ["pas", "je", "comprends", "ne"], "Je ne comprends pas",
        ["Je + ne + verbe + pas : Je ne comprends pas.", "ترتیب: Je + ne + فعل + pas."]),
      transform(["Transforme avec « vous » : « Répète ! »", "با vous تبدیل کن: «Répète!»"],
        "", " !", ["Répétez", "répétez"],
        ["Avec vous, répéter devient « Répétez ! ».", "با vous فعل répéter می‌شود Répétez!"]),
      listen("Répétez, s'il vous plaît.", ["Répétez, s'il vous plaît", "Répétez s'il vous plaît"],
        ["On entend « Répétez, s'il vous plaît » : la forme en -ez, avec respect.",
          "شنیده می‌شود Répétez, s'il vous plaît: شکل -ez با احترام."]),
      fill(["Complète la question.", "سؤال را کامل کن."],
        "Comment dit-on « livre » en ", " ?", ["français"],
        ["On demande : Comment dit-on… en français ?", "می‌پرسیم: Comment dit-on… en français?"]),
      free(["Écris trois phrases de classe : une instruction, une demande d'aide, une question sur un mot.",
        "سه جملهٔ کلاس بنویس: یک دستور، یک درخواست کمک و یک سؤال دربارهٔ کلمه."],
        [["J'ai une instruction en -ez.", "یک دستور با -ez دارم."],
         ["J'ai « je ne comprends pas » ou « répétez, s'il vous plaît ».", "جملهٔ کمک خواستن دارم."],
         ["J'ai « comment dit-on… ? ».", "سؤال comment dit-on دارم."]],
        "Écoutez ! Je ne comprends pas. Comment dit-on « livre » en français ?",
        ["Compare avec le modèle : -ez pour la classe, ne…pas autour du verbe.",
          "با نمونه مقایسه کن: -ez برای کلاس و ne…pas دور فعل."]),
    ],
    review: [
      { from: "0.1 · accents", ex: choose(["« Français » : le ç se prononce…", "حرف ç در français چطور خوانده می‌شود؟"],
        ["k", "s", "ch"], 1, ["Le ç se prononce « s ».", "حرف ç صدای «س» می‌دهد."]) },
      { from: "0.1 · lettres muettes", ex: fill(["Écris la lettre muette de « salut ».", "حرف ساکت salut را بنویس."],
        "salu", " est muet.", ["t"], ["Le T de « salut » est muet.", "حرف T در salut ساکت است."]) },
      { from: "0.1 · sons", ex: listen("café", ["café"],
        ["On entend « café », avec un é fermé.", "شنیده می‌شود café با é بسته."]) },
    ],
  },

  "0-3": {
    mapPointId: "couleurs",
    discover: {
      sentences: [
        { fr: "Comptons ensemble : un, deux, trois, quatre, cinq…", fa: "با هم بشماریم: un, deux, trois, quatre, cinq…", mark: "un, deux, trois" },
        { fr: "Elle est rouge, madame.", fa: "قرمز است خانم.", mark: "rouge" },
        { fr: "Il est bleu. Et mon cahier est jaune.", fa: "آبی است. و دفترم زرد است.", mark: "bleu" },
        { fr: "Une, deux, trois… trois cartes rouges !", fa: "یک، دو، سه… سه کارت قرمز!", mark: "trois cartes rouges" },
      ],
      spot: {
        q: ff("« Un livre » mais « une carte » : pourquoi ?", "چرا un livre ولی une carte؟"),
        options: ["Livre est masculin, carte est féminin", "Livre est plus grand", "C'est le hasard"],
        answer: 0,
        why: ff("Un pour le masculin, une pour le féminin. Le nom a un genre, on l'apprend avec lui.",
          "برای مذکر un و برای مؤنث une. اسم جنسیت دارد و با خودش یاد گرفته می‌شود."),
      },
    },
    explain: [
      {
        title: ff("1. Compter de 0 à 20", "۱. شمردن از ۰ تا ۲۰"),
        text: ff("Zéro, un, deux… dix, onze, douze… seize, puis dix-sept, dix-huit, dix-neuf, vingt. Après seize, on ajoute : dix + sept.",
          "از zéro تا seize و بعد dix-sept، dix-huit، dix-neuf، vingt. بعد از seize جمع می‌بندیم: dix + sept."),
        diagram: [
          { text: "dix", role: "word" }, { text: "-", role: "complement" }, { text: "sept", role: "word" },
          { text: "= 17", role: "complement" },
        ],
        diagramFa: "عددهای ۱۷ تا ۱۹ ساخته می‌شوند",
      },
      {
        title: ff("2. Un ou une ?", "۲. un یا une؟"),
        text: ff("Un livre (masculin), une carte (féminin). On apprend toujours le nom avec son article : « le livre », « la carte ».",
          "می‌گوییم un livre مذکر و une carte مؤنث. اسم همیشه با حرف تعریفش یاد گرفته می‌شود: le livre، la carte."),
        diagram: [
          { text: "un", role: "article" }, { text: "livre", role: "complement" },
          { text: "une", role: "article" }, { text: "carte", role: "complement" },
        ],
        diagramFa: "حرف تعریف جنسیت اسم را نشان می‌دهد",
      },
      {
        title: ff("3. La couleur après le nom", "۳. رنگ بعد از اسم"),
        text: ff("La couleur vient après le nom : le livre bleu, la carte rouge. Ou après « est » : le livre est bleu.",
          "رنگ بعد از اسم می‌آید: le livre bleu، la carte rouge. یا بعد از est: le livre est bleu."),
        diagram: [
          { text: "le", role: "article" }, { text: "livre", role: "complement" },
          { text: "bleu", role: "accent" },
          { text: "la", role: "article" }, { text: "carte", role: "complement" },
          { text: "rouge", role: "accent" },
        ],
        diagramFa: "اسم اول، رنگ بعد",
      },
      {
        title: ff("4. Certaines couleurs s'accordent", "۴. بعضی رنگ‌ها تغییر می‌کنند"),
        text: ff("Bleu → bleue, vert → verte, noir → noire, blanc → blanche. Mais rouge, jaune, rose, orange, marron ne changent pas.",
          "رنگ‌های bleu و vert و noir و blanc مؤنث می‌شوند: bleue، verte، noire، blanche. ولی rouge، jaune، rose، orange، marron ثابت‌اند."),
        diagram: [
          { text: "bleu", role: "stem" }, { text: "e", role: "ending" },
          { text: "vert", role: "stem" }, { text: "e", role: "ending" },
          { text: "rouge", role: "word" }, { text: "= rouge", role: "complement" },
        ],
        diagramFa: "پایان مؤنث شنیده می‌شود: bleue، verte",
      },
    ],
    tables: [
      {
        title: ff("Les nombres de 0 à 20", "عددهای ۰ تا ۲۰"),
        head: ["Nombre", "Français"],
        rows: [
          ["0–5", "zéro, un, deux, trois, quatre, cinq"],
          ["6–10", "six, sept, huit, neuf, dix"],
          ["11–15", "onze, douze, treize, quatorze, quinze"],
          ["16–20", "seize, dix-sept, dix-huit, dix-neuf, vingt"],
          ["1", "un (masculin), une (féminin)"],
        ],
      },
      {
        title: ff("Les couleurs qui s'accordent", "رنگ‌هایی که با اسم هماهنگ می‌شوند"),
        head: ["Couleur", "Exemple"],
        rows: [
          ["rouge / jaune", "la carte rouge"],
          ["bleu / bleue", "le livre bleu"],
          ["vert / verte", "la porte verte"],
          ["noir / noire", "le stylo noir"],
          ["blanc / blanche", "la chaise blanche"],
        ],
      },
    ],
    mistakes: [
      { wrong: "Livre est bleu.", right: "Le livre est bleu.",
        why: ff("En français, le nom a presque toujours un article : le, la, un, une.",
          "در فرانسه اسم تقریباً همیشه حرف تعریف دارد: le، la، un، une.") },
      { wrong: "La porte est vert.", right: "La porte est verte.",
        why: ff("Porte est féminin : vert devient verte, et on entend le T.",
          "کلمهٔ porte مؤنث است: vert می‌شود verte و صدای T شنیده می‌شود.") },
      { wrong: "Trois carte rouge.", right: "Trois cartes rouges.",
        why: ff("Au pluriel, on écrit -s sur le nom et sur la couleur, même si on ne l'entend pas.",
          "در جمع، روی اسم و رنگ s نوشته می‌شود، حتی اگر شنیده نشود.") },
    ],
    exercises: [
      choose(["13 se dit…", "۱۳ چطور گفته می‌شود؟"], ["treize", "trois", "seize"], 0,
        ["13 = treize. Trois = 3 et seize = 16.", "عدد ۱۳ می‌شود treize؛ trois یعنی ۳ و seize یعنی ۱۶."]),
      choose(["La porte est ___ (vert)", "با vert کامل کن: La porte est ___"], ["vert", "verte", "verts"], 1,
        ["La porte est féminin : verte.", "کلمهٔ porte مؤنث است: verte."]),
      match(["Associe le chiffre et le mot.", "رقم و کلمه را جفت کن."],
        [["7", "sept"], ["12", "douze"], ["15", "quinze"], ["20", "vingt"]],
        ["7 sept, 12 douze, 15 quinze, 20 vingt.", "۷ می‌شود sept، ۱۲ douze، ۱۵ quinze، ۲۰ vingt."]),
      fill(["Complète avec l'article.", "با حرف تعریف کامل کن."], "", " livre est bleu. (masculin)", ["Le", "le"],
        ["Livre est masculin : le livre.", "کلمهٔ livre مذکر است: le livre."]),
      fill(["Complète avec la couleur.", "با رنگ کامل کن."], "La carte est ", ". (rouge)", ["rouge"],
        ["Rouge ne change pas au féminin.", "رنگ rouge در مؤنث تغییر نمی‌کند."]),
      reorder(["Remets les mots en ordre.", "کلمه‌ها را مرتب کن."],
        ["cartes", "trois", "rouges"], "Trois cartes rouges",
        ["Nombre + nom + couleur : trois cartes rouges.", "ترتیب: عدد + اسم + رنگ."]),
      transform(["Transforme au féminin : « le stylo noir » → « la chaise ___ »",
        "مؤنث کن: le stylo noir می‌شود la chaise ___"],
        "la chaise ", "", ["noire"],
        ["Chaise est féminin : noir devient noire.", "کلمهٔ chaise مؤنث است: noir می‌شود noire."]),
      listen("quinze", ["quinze", "15"],
        ["On entend « quinze » : c'est le nombre 15.", "شنیده می‌شود quinze: عدد ۱۵."]),
      fill(["Complète le calcul en lettres.", "حساب را با حروف کامل کن."],
        "cinq + deux = ", "", ["sept"],
        ["Cinq + deux = sept cartes, comme dans le dialogue.", "پنج + دو = هفت، مثل گفت‌وگو."]),
      free(["Décris trois objets autour de toi avec leur couleur.",
        "سه شیء دوروبرت را با رنگشان توصیف کن."],
        [["J'ai trois objets.", "سه شیء دارم."],
         ["Chaque nom a un article : le, la, un, une.", "هر اسم حرف تعریف دارد."],
         ["Bleue, verte, noire sont corrects au féminin.", "شکل‌های مؤنث رنگ‌ها درست‌اند."]],
        "Mon livre est bleu, mon cahier est jaune, ma carte est rouge.",
        ["Compare avec le modèle : article + nom + couleur, dans cet ordre.",
          "با نمونه مقایسه کن: حرف تعریف + اسم + رنگ، به همین ترتیب."]),
    ],
    review: [
      { from: "0.2 · tu / vous", ex: choose(["« Écoutez ! » : on parle à…", "در Écoutez خطاب به کیست؟"],
        ["tu", "vous", "je"], 1, ["La fin -ez, c'est « vous ».", "پایان -ez یعنی vous."]) },
      { from: "0.2 · négation", ex: fill(["Complète la négation.", "نفی را کامل کن."],
        "Je ne comprends ", ".", ["pas"], ["Ne…pas entoure le verbe.", "ne…pas دور فعل است."]) },
      { from: "0.1 · sons", ex: listen("salut", ["salut"],
        ["On entend « salut », sans le T final.", "شنیده می‌شود salut، بدون T پایانی."]) },
    ],
  },

  "0-4": {
    mapPointId: "articles-base",
    discover: {
      sentences: [
        { fr: "Bienvenue, Noah ! Ici, c'est notre classe.", fa: "خوش آمدی نوآ! اینجا کلاس ماست.", mark: "c'est" },
        { fr: "Il y a douze élèves. Là, c'est le tableau.", fa: "دوازده دانش‌آموز هست. آنجا تخته است.", mark: "Il y a" },
        { fr: "C'est un ordinateur. Et ici, il y a des livres.", fa: "این یک کامپیوتر است. و اینجا کتاب هست.", mark: "C'est un" },
        { fr: "Oui ! Le livre rouge. Tu as un cahier ?", fa: "بله! کتاب قرمز. دفتر داری؟", mark: "Le livre" },
      ],
      spot: {
        q: ff("« C'est un livre » et « Il y a un livre » : la différence ?",
          "تفاوت C'est un livre و Il y a un livre چیست؟"),
        options: ["C'est présente, il y a dit l'existence", "Aucune différence", "Il y a est formel"],
        answer: 0,
        why: ff("C'est présente une chose précise. Il y a dit qu'une chose existe, souvent avec un nombre.",
          "عبارت c'est یک چیز مشخص را معرفی می‌کند؛ il y a وجود چیزی را می‌گوید، اغلب با عدد."),
      },
    },
    explain: [
      {
        title: ff("1. C'est pour présenter", "۱. c'est برای معرفی"),
        text: ff("« C'est » + un, une, le, la + nom : C'est un ordinateur. C'est le tableau. On montre la chose du doigt.",
          "عبارت c'est + حرف تعریف + اسم: C'est un ordinateur. C'est le tableau. با انگشت نشانش می‌دهیم."),
        diagram: [
          { text: "C'est", role: "stem" }, { text: "un", role: "article" },
          { text: "ordinateur", role: "complement" },
        ],
        diagramFa: "c'est + حرف تعریف + اسم",
      },
      {
        title: ff("2. Il y a pour l'existence", "۲. il y a برای وجود"),
        text: ff("« Il y a » + nombre ou des + nom : Il y a douze élèves. Il y a des livres. On dit ce qui existe dans un lieu.",
          "عبارت il y a + عدد یا des + اسم: Il y a douze élèves. می‌گوییم در یک مکان چه چیزی هست."),
        diagram: [
          { text: "Il y a", role: "stem" }, { text: "douze", role: "word" },
          { text: "élèves", role: "complement" },
        ],
        diagramFa: "il y a + عدد + اسم",
      },
      {
        title: ff("3. Le, la, les, l'", "۳. le و la و les و l'"),
        text: ff("Articles définis : le livre (masculin), la porte (féminin), les livres (pluriel). Devant une voyelle : l'ordinateur, l'école.",
          "حرف تعریف معین: le livre مذکر، la porte مؤنث، les livres جمع. قبل از حرف صدادار: l'ordinateur، l'école."),
        diagram: [
          { text: "le", role: "article" }, { text: "livre", role: "complement" },
          { text: "la", role: "article" }, { text: "porte", role: "complement" },
          { text: "l'", role: "article" }, { text: "école", role: "complement" },
        ],
        diagramFa: "حرف تعریف با جنسیت اسم می‌آید",
      },
      {
        title: ff("4. Un, une, des", "۴. un و une و des"),
        text: ff("Articles indéfinis : un livre, une carte, des livres. « Des » est le pluriel de un et une.",
          "حرف تعریف نامعین: un livre، une carte، des livres. کلمهٔ des جمع un و une است."),
        diagram: [
          { text: "un", role: "article" }, { text: "livre", role: "complement" },
          { text: "une", role: "article" }, { text: "carte", role: "complement" },
          { text: "des", role: "article" }, { text: "livres", role: "complement" },
        ],
        diagramFa: "des برای جمع نامعین",
      },
    ],
    tables: [{
      title: ff("Les articles : défini et indéfini", "حرف‌های تعریف معین و نامعین"),
      head: ["", "Masculin", "Féminin", "Pluriel"],
      rows: [
        ["Défini", "le livre", "la porte", "les livres"],
        ["Indéfini", "un livre", "une porte", "des livres"],
        ["Présenter", "C'est un livre.", "C'est une porte.", "Ce sont des livres."],
        ["Existence", "Il y a un livre.", "Il y a une porte.", "Il y a des livres."],
      ],
    }],
    mistakes: [
      { wrong: "Livre rouge est ici.", right: "Le livre rouge est ici.",
        why: ff("Le nom a presque toujours un article en français : le, la, un, une.",
          "اسم در فرانسه تقریباً همیشه حرف تعریف دارد: le، la، un، une.") },
      { wrong: "C'est douze élèves.", right: "Il y a douze élèves.",
        why: ff("Avec un nombre, on dit l'existence : il y a douze élèves.",
          "با عدد، وجود را می‌گوییم: il y a douze élèves.") },
      { wrong: "Le porte, la livre", right: "La porte, le livre",
        why: ff("Porte est féminin (la porte), livre est masculin (le livre). On apprend le genre avec le mot.",
          "کلمهٔ porte مؤنث و livre مذکر است؛ جنسیت با خود کلمه یاد گرفته می‌شود.") },
    ],
    exercises: [
      choose(["___ douze élèves dans la classe.", "جای خالی کدام است؟"],
        ["C'est", "Il y a", "Je suis"], 1,
        ["Avec un nombre, l'existence : il y a douze élèves.", "با عدد، وجود: il y a douze élèves."]),
      choose(["« ___ livres » (pluriel défini)", "جمع معین livres کدام است؟"],
        ["Le", "La", "Les"], 2,
        ["Au pluriel défini : les livres.", "جمع معین: les livres."]),
      match(["Associe l'article et le nom.", "حرف تعریف و اسم را جفت کن."],
        [["le", "livre"], ["la", "porte"], ["les", "élèves"], ["une", "carte"]],
        ["Le livre, la porte, les élèves, une carte.", "می‌گوییم le livre، la porte، les élèves، une carte."]),
      fill(["Complète avec l'article.", "با حرف تعریف کامل کن."],
        "C'est ", " porte de la classe.", ["la", "une"],
        ["Porte est féminin : la porte (la porte précise) ou une porte, les deux sont corrects.",
         "کلمهٔ porte مؤنث است: la porte برای درِ مشخص و une porte هم درست است؛ هر دو پذیرفته‌اند."]),
      fill(["Complète avec l'article.", "با حرف تعریف کامل کن."],
        "Il y a ", " livres sur la table.", ["des"],
        ["Au pluriel indéfini : des livres.", "جمع نامعین: des livres."]),
      reorder(["Remets les mots en ordre.", "کلمه‌ها را مرتب کن."],
        ["un", "c'est", "ordinateur"], "C'est un ordinateur",
        ["C'est + un + nom : C'est un ordinateur.", "ترتیب: c'est + un + اسم."]),
      transform(["Transforme au pluriel : « un livre » → « ___ livres »",
        "جمع کن: un livre می‌شود ___ livres"],
        "", " livres", ["des"],
        ["Le pluriel de un, c'est des : des livres.", "جمع un می‌شود des: des livres."]),
      listen("Il y a douze élèves.", ["Il y a douze élèves"],
        ["On entend « Il y a douze élèves » : l'existence, avec un nombre.",
          "شنیده می‌شود Il y a douze élèves: وجود با عدد."]),
      fill(["Complète le nom après l'.", "اسم بعد از l' را کامل کن."],
        "C'est l'", " de Sara. (les élèves sont ici)", ["école"],
        ["Devant une voyelle, on écrit l' : l'école.", "قبل از حرف صدادار l' نوشته می‌شود: l'école."]),
      free(["Présente ta classe ou ta chambre en trois phrases avec c'est et il y a.",
        "کلاس یا اتاقت را در سه جمله با c'est و il y a معرفی کن."],
        [["J'ai trois phrases.", "سه جمله دارم."],
         ["J'utilise c'est et il y a.", "از c'est و il y a استفاده کردم."],
         ["Les articles le, la, les, un, une, des sont corrects.", "حرف‌های تعریف درست‌اند."]],
        "Ici, c'est ma classe. Il y a douze élèves. Là, c'est le tableau.",
        ["Compare avec le modèle : c'est présente, il y a dit l'existence.",
          "با نمونه مقایسه کن: c'est معرفی می‌کند و il y a وجود را می‌گوید."]),
    ],
    review: [
      { from: "0.3 · couleurs", ex: choose(["La porte est ___ (vert)", "با vert کامل کن: La porte est ___"],
        ["vert", "verte", "verts"], 1, ["Porte est féminin : verte.", "کلمهٔ porte مؤنث است: verte."]) },
      { from: "0.2 · négation", ex: fill(["Complète la négation.", "نفی را کامل کن."],
        "Je ne comprends ", ".", ["pas"], ["Ne…pas entoure le verbe.", "ne…pas دور فعل است."]) },
      { from: "0.1 · accents", ex: listen("français", ["français"],
        ["On entend « français », avec ç = « s ».", "شنیده می‌شود français با ç یعنی «س»."]) },
    ],
  },
};
