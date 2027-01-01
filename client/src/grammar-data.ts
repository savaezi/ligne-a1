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
  title?: FrFa;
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
      pt("etre", "être : je suis, tu es, il est…", "être با همهٔ شکل‌ها", "1.2"),
      pt("sappeler", "s'appeler : je m'appelle…", "اسم‌داشتن", "1.2"),
      pt("avoir", "avoir : j'ai, tu as, il a…", "avoir با همهٔ شکل‌ها", "1.4"),
      pt("groupe1", "Groupe 1 : verbes en -er (les terminaisons)", "گروه ۱: فعل‌های -er و پایان‌هایشان", "2.2", true),
      pt("orthographe-er", "mangeons, commençons, j'achète (S'entraîner plus)", "تغییر املایی فعل‌های -er در تمرین بیشتر", "2.2", true),
      pt("groupe2", "Groupe 2 : verbes en -ir (je choisis, je finis)", "گروه ۲: فعل‌های -ir مثل finir", "6.4", true),
      pt("groupe3", "Groupe 3 : verbes irréguliers", "گروه ۳: فعل‌های بی‌قاعده", "4.1", true),
      pt("aller", "aller (groupe 3)", "aller از گروه ۳", "4.1", true),
      pt("venir", "venir (groupe 3)", "venir از گروه ۳", "7.4", true),
      pt("vouloir-pouvoir", "vouloir, pouvoir", "خواستن، توانستن", "3.2", true),
      pt("pronominaux", "verbes pronominaux (je me lève)", "فعل‌های بازتابی", "6.2", true),
      pt("faire-prendre", "faire, prendre", "انجام‌دادن، گرفتن", "6.3", true),
      pt("devoir", "devoir", "باید، مجبور بودن", "7.2", true),
      pt("jouer-a-de", "jouer à / jouer de (petit point)", "jouer à و jouer de، نکتهٔ کوتاه", "8.3", true),
      pt("imperatif", "l'impératif (Écoutez !)", "امر: گوش کنید!", "4.2", true),
      pt("il-faut", "il faut + infinitif", "باید + مصدر", "8.2", true),
      pt("modaux", "savoir, pouvoir, vouloir, devoir", "چهار فعل کمکی", "10.2", true),
    ],
  },
  {
    id: "articles", fr: "Les articles", fa: "حرف‌های تعریف", color: "#2E6E9E", tint: "var(--sky)",
    what: ff("Devant un nom, il y a presque toujours un petit mot : le, la, un, une…",
      "قبل از اسم تقریباً همیشه یک کلمهٔ کوچک هست: le، la، un، une…"),
    points: [
      pt("articles-base", "le, la, les, un, une, des", "حرف تعریف معین و نامعین", "1.4"),
      pt("partitif", "du, de la, des (partitif)", "حرف تعریف جزئی", "3.1", true),
      pt("quantites", "les quantités : un kilo de, beaucoup de", "مقدارها: un kilo de و beaucoup de", "3.1", true),
      pt("pas-de", "pas de : la règle complète", "قاعدهٔ کامل pas de", "3.2", true),
      pt("demonstratifs", "ce, cette, ces", "این، این‌ها", "5.1", true),
      pt("au-a-la", "au, à la, aux", "به / در + مکان", "4.1", true),
      pt("prepositions", "les prépositions de lieu", "حرف‌های اضافهٔ مکان", "4.2", true),
      pt("en-au-pays", "en, au, aux + pays", "حرف اضافهٔ کشورها", "9.1", true),
      pt("avoir-mal", "avoir mal à + le/la", "درد داشتن", "8.1", true),
    ],
  },
  {
    id: "adjectifs", fr: "Les adjectifs", fa: "صفت‌ها", color: "#C9517F", tint: "var(--rose)",
    what: ff("L'adjectif décrit. Il s'accorde avec le nom : masculin, féminin, pluriel.",
      "صفت توصیف می‌کند و با اسم هماهنگ می‌شود: مذکر، مؤنث، جمع."),
    points: [
      pt("couleurs", "les couleurs qui s'accordent", "رنگ‌هایی که تغییر می‌کنند", "0.3"),
      pt("genre-accord", "masculin, féminin et l'accord", "مذکر، مؤنث و هماهنگی", "1.3"),
      pt("nationalites", "nationalités : français / française", "ملیت‌ها: مذکر و مؤنث", "1.3"),
      pt("possessifs", "mon, ma, mes", "صفت‌های ملکی", "2.1", true),
      pt("accord-place", "accord et place de l'adjectif", "توافق و جای صفت", "5.2", true),
      pt("trop", "trop, pas assez + adjectif", "خیلی زیاد، کافی نیست", "5.3", true),
      pt("comparaison", "plus, moins, aussi… que", "مقایسه", "5.4", true),
    ],
  },
  {
    id: "negation", fr: "La négation", fa: "نفی", color: "#E4572E", tint: "var(--rose)",
    what: ff("Pour dire non, on met ne…pas autour du verbe.",
      "برای «نه» گفتن، ne…pas دور فعل می‌آید."),
    points: [
      pt("ne-pas", "ne…pas autour du verbe", "ne…pas دور فعل", "2.3", true),
      pt("il-ny-a-pas", "il n'y a pas de / d'… (phrase fixe)", "il n'y a pas de به شکل عبارت ثابت", "2.3", true),
      pt("pas-de-neg", "pas de viande, pas de café", "pas de با غذا و نوشیدنی", "3.2", true),
      pt("negations", "ne…jamais, ne…plus", "هرگز، دیگر نه", "7.3", true),
    ],
  },
  {
    id: "questions", fr: "Les questions", fa: "سؤال‌ها", color: "#B7791F", tint: "var(--sand)",
    what: ff("On pose une question avec l'intonation, est-ce que, ou un mot interrogatif.",
      "سؤال با آهنگ صدا، با est-ce que یا با کلمهٔ پرسشی ساخته می‌شود."),
    points: [
      pt("comment-dit-on", "Comment dit-on… ?", "چطور گفته می‌شود؟", "0.2"),
      pt("quel", "quel, quelle (quel âge ?)", "کدام؟ چند سال؟", "1.4"),
      pt("trois-formes", "trois formes de question", "سه شکل سؤال", "2.4", true),
      pt("combien", "Combien ça coûte ?", "چقدر می‌شود؟", "3.4", true),
      pt("ou", "Où est… ?", "کجاست؟", "4.1", true),
      pt("quelle-heure", "Quelle heure est-il ? (l'heure ouvre l'unité)", "ساعت چند است؟", "6.1", true),
      pt("est-ce-que", "est-ce que + mots interrogatifs", "est-ce que و کلمه‌های پرسشی", "2.4", true),
    ],
  },
  {
    id: "pronoms", fr: "Les pronoms", fa: "ضمیرها", color: "#7A5EA8", tint: "var(--sky)",
    what: ff("Le pronom remplace un nom ou une personne : je, tu, il, moi, le, la…",
      "ضمیر جای اسم یا شخص می‌نشیند: je، tu، il، moi، le، la…"),
    points: [
      pt("tu-vous", "tu ou vous ?", "تو یا شما؟", "0.2"),
      pt("sujets", "je, tu, il, elle, nous, vous, ils, elles", "ضمیرهای فاعلی", "1.1"),
      pt("on", "on = nous (familier)", "on به معنی ما", "2.4", true),
      pt("stress", "moi, toi, lui, elle (toniques)", "ضمیرهای تأکیدی", "7.1", true),
      pt("chez", "chez + personne (chez moi)", "خانهٔ کسی", "4.4", true),
      pt("objets", "le, la, les (objets, introduction)", "ضمیرهای مفعولی، مقدمه", "8.3", true),
      pt("qui-que", "qui, que (relatifs)", "qui و que موصولی", "10.3", true),
    ],
  },
  {
    id: "temps", fr: "Les temps", fa: "زمان‌ها", color: "#2E7D5B", tint: "var(--sage)",
    what: ff("Le présent d'abord. Puis le futur proche pour demain, le passé composé pour hier.",
      "اول زمان حال. بعد آیندهٔ نزدیک برای فردا و گذشتهٔ نقلی برای دیروز."),
    points: [
      pt("present", "le présent (les 3 groupes)", "زمان حال و سه گروه فعل", "2.2", true),
      pt("futur-proche", "futur proche : je vais + infinitif", "آیندهٔ نزدیک", "9.1", true),
      pt("meteo", "la météo : il fait beau, il pleut", "هوا: il fait beau و il pleut", "9.2", true),
      pt("pc-avoir", "passé composé avec avoir : j'ai visité", "گذشتهٔ نقلی با avoir", "9.3", true),
      pt("pc-etre", "passé composé avec être et l'accord", "گذشتهٔ نقلی با être و هماهنگی", "9.4", true),
      pt("depuis", "depuis + durée", "از … تا حالا", "8.2", true),
      pt("connecteurs", "et, mais, parce que, alors", "حرف‌های ربط", "10.3", true),
      pt("revision-finale", "révision générale A1", "مرور کلی A1", "10.4", true),
    ],
  },
];

/* Where each lesson sits on the map (its main grammar point). */
export const LESSON_MAP_POINT: Record<string, string> = {
  "0-1": "alphabet", "0-2": "tu-vous", "0-3": "couleurs", "0-4": "articles-base",
  "1-1": "sujets", "1-2": "etre", "1-3": "genre-accord", "1-4": "articles-base",
  "2-1": "possessifs", "2-2": "groupe1", "2-3": "il-ny-a-pas", "2-4": "trois-formes",
  "3-1": "partitif", "3-2": "pas-de", "3-3": "vouloir-pouvoir", "3-4": "combien",
  "4-1": "aller", "4-2": "imperatif", "4-3": "au-a-la", "4-4": "chez",
  "5-1": "demonstratifs", "5-2": "accord-place", "5-3": "trop", "5-4": "comparaison",
  "6-1": "quelle-heure", "6-2": "pronominaux", "6-3": "faire-prendre", "6-4": "groupe2",
  "7-1": "stress", "7-2": "devoir", "7-3": "negations", "7-4": "venir",
  "8-1": "avoir-mal", "8-2": "il-faut", "8-3": "objets", "8-4": "depuis",
  "9-1": "futur-proche", "9-2": "meteo", "9-3": "pc-avoir", "9-4": "pc-etre",
  "10-1": "etre", "10-2": "modaux", "10-3": "qui-que", "10-4": "revision-finale",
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

/* ================= Unit 1 — restructured grammar (approved table) =================
   1.1 subject pronouns + tu/vous · 1.2 être + s'appeler ·
   1.3 gender and agreement · 1.4 articles, then avoir.
   French explanation text stays French; Persian is the press/hold layer. */

export const UNIT1_GRAMMAR: Record<string, UpgradedGrammar[]> = {
  "1-1": [{
    mapPointId: "sujets",
    title: ff("Les pronoms sujets", "ضمیرهای فاعلی"),
    discover: {
      sentences: [
        { fr: "Bonjour, Karim ! Je vais très bien, merci. Et vous ?", fa: "سلام کریم! خیلی خوبم، ممنون. شما چطور؟", mark: "Je" },
        { fr: "Salut, Hugo ! Tu vas bien ?", fa: "سلام هوگو! خوبی؟", mark: "Tu" },
        { fr: "Oui, elle est là. Et les croissants, ils sont là ?", fa: "بله، او اینجاست. و کروسان‌ها، آن‌ها اینجایند؟", mark: "elle" },
        { fr: "Un croissant pour nous, s'il vous plaît.", fa: "یک کروسان برای ما، لطفاً.", mark: "nous" },
      ],
      spot: {
        q: ff("Je, tu, elle, nous, vous, ils : ces petits mots disent…",
          "کلمه‌های je و tu و elle و nous و vous و ils چه می‌گویند؟"),
        options: ["Qui fait l'action", "Le nom d'un objet", "Un nombre"],
        answer: 0,
        why: ff("Ce sont les pronoms sujets : ils disent qui parle ou qui fait l'action.",
          "این‌ها ضمیر فاعلی‌اند و می‌گویند چه کسی صحبت می‌کند یا کار را انجام می‌دهد."),
      },
    },
    explain: [
      {
        title: ff("1. Une personne : je, tu, il, elle", "۱. یک نفر: je و tu و il و elle"),
        text: ff("Je = moi qui parle. Tu = toi, mon ami. Il = un homme ou une chose masculine. Elle = une femme ou une chose féminine.",
          "je یعنی من که حرف می‌زنم. tu یعنی تو، دوست من. il یعنی یک مرد یا چیز مذکر. elle یعنی یک زن یا چیز مؤنث."),
        diagram: [
          { text: "je", role: "subject" }, { text: "tu", role: "subject" },
          { text: "il", role: "subject" }, { text: "elle", role: "subject" },
        ],
        diagramFa: "چهار ضمیر برای یک نفر",
      },
      {
        title: ff("2. Plusieurs personnes : nous, vous, ils, elles", "۲. چند نفر: nous و vous و ils و elles"),
        text: ff("Nous = moi + toi. Vous = plusieurs personnes, ou une personne polie. Ils = des hommes, ou hommes et femmes. Elles = des femmes seulement.",
          "nous یعنی من + تو. vous یعنی چند نفر، یا یک نفر با ادب. ils یعنی مردها، یا مرد و زن با هم. elles فقط زن‌ها."),
        diagram: [
          { text: "nous", role: "subject" }, { text: "vous", role: "subject" },
          { text: "ils", role: "subject" }, { text: "elles", role: "subject" },
        ],
        diagramFa: "چهار ضمیر برای چند نفر",
      },
      {
        title: ff("3. Tu ou vous ?", "۳. tu یا vous؟"),
        text: ff("Tu pour un ami, un enfant, la famille : « Salut, tu vas bien ? » Vous pour un professeur, un client, une personne nouvelle : « Bonjour, comment allez-vous ? »",
          "tu برای دوست، بچه و خانواده: «Salut, tu vas bien ?» و vous برای معلم، مشتری و آدم تازه: «Bonjour, comment allez-vous ?»"),
        diagram: [
          { text: "tu", role: "subject" }, { text: "= ami", role: "complement" },
          { text: "vous", role: "subject" }, { text: "= poli", role: "complement" },
        ],
        diagramFa: "tu دوستانه است، vous مؤدبانه",
      },
      {
        title: ff("4. Le pronom reste toujours", "۴. ضمیر همیشه می‌ماند"),
        text: ff("En persan, on peut enlever le pronom. En français, non ! On dit toujours je, tu, il… devant le verbe.",
          "در فارسی می‌شود ضمیر را حذف کرد، ولی در فرانسه نه! همیشه je و tu و il… قبل از فعل می‌آید."),
        diagram: [
          { text: "Je", role: "subject" }, { text: "vais bien", role: "complement" },
          { text: "Elle", role: "subject" }, { text: "est là", role: "complement" },
        ],
        diagramFa: "ضمیر قبل از فعل حذف نمی‌شود",
      },
    ],
    tables: [{
      title: ff("Les huit pronoms sujets", "هشت ضمیر فاعلی"),
      head: ["Pronom", "Qui ?", "Exemple"],
      rows: [
        ["je", "moi", "Je vais bien."],
        ["tu", "toi, un ami", "Tu vas bien ?"],
        ["il", "un homme", "Il est là."],
        ["elle", "une femme", "Elle est là."],
        ["nous", "moi + toi", "Nous sommes là."],
        ["vous", "poli, ou plusieurs", "Vous allez bien ?"],
        ["ils", "des hommes", "Ils sont là."],
        ["elles", "des femmes", "Elles sont là."],
      ],
    }],
    mistakes: [
      { wrong: "Vais très bien, merci.", right: "Je vais très bien, merci.",
        why: ff("Le pronom sujet reste toujours en français.", "ضمیر فاعلی در فرانسه همیشه می‌ماند.") },
      { wrong: "Salut, madame ! Tu vas bien ?", right: "Bonjour, madame ! Vous allez bien ?",
        why: ff("Avec un professeur ou un client : bonjour et vous, pas salut et tu.",
          "با معلم یا مشتری: bonjour و vous، نه salut و tu.") },
      { wrong: "Léa et Aïcha, ils sont là.", right: "Léa et Aïcha, elles sont là.",
        why: ff("Deux femmes : elles. Ils, c'est pour des hommes ou un groupe mixte.",
          "دو زن: elles. ils برای مردها یا گروه مختلط است.") },
    ],
    exercises: [
      choose(["Sara parle d'elle-même. Elle dit…", "سارا دربارهٔ خودش حرف می‌زند. می‌گوید…"],
        ["je", "tu", "elle"], 0,
        ["Je = la personne qui parle.", "je یعنی کسی که حرف می‌زند."]),
      choose(["Tu parles à ton professeur. Tu dis…", "با معلمت حرف می‌زنی. می‌گویی…"],
        ["Salut ! Tu vas bien ?", "Bonjour ! Vous allez bien ?", "Salut ! Ils vont bien ?"], 1,
        ["Avec un professeur : bonjour et vous.", "با معلم: bonjour و vous."]),
      match(["Associe le pronom et la personne.", "ضمیر و شخص را جفت کن."],
        [["je", "moi"], ["tu", "un ami"], ["nous", "moi + toi"], ["elles", "des femmes"]],
        ["Je = moi, tu = un ami, nous = moi + toi, elles = des femmes.",
         "je یعنی من، tu یعنی یک دوست، nous یعنی من + تو، elles یعنی زن‌ها."]),
      fill(["Complète avec le pronom.", "با ضمیر کامل کن."], "Léa est là.", "est là aussi, Aïcha.", ["Elle"],
        ["Aïcha est une femme : elle.", "عایشه زن است: elle."]),
      fill(["Complète avec le pronom.", "با ضمیر کامل کن."], "Hugo et Noah sont là.", "sont là aussi.", ["Ils"],
        ["Deux hommes : ils.", "دو مرد: ils."]),
      reorder(["Remets les mots en ordre.", "کلمه‌ها را مرتب کن."],
        ["bien", "tu", "vas"], "Tu vas bien.",
        ["Tu + vas + bien.", "tu + vas + bien."]),
      transform(["Change : parle de Léa et Aïcha.", "عوض کن: دربارهٔ لئا و عایشه حرف بزن."],
        "Ils sont là.", "→ Léa et Aïcha,", ["elles sont là"],
        ["Deux femmes : elles sont là.", "دو زن: elles sont là."]),
      listen("Nous sommes là.", ["Nous sommes là"],
        ["Nous = moi + toi. Écoute le début : « nous ».", "nous یعنی من + تو. اول جمله را گوش کن: nous."]),
      choose(["« Comment allez-vous ? » — on parle à…", "این سؤال را از چه کسی می‌پرسیم؟"],
        ["un ami", "un professeur", "un enfant"], 1,
        ["Vous est poli : un professeur, un client…", "vous مؤدبانه است: معلم، مشتری…"]),
      free(["Écris deux phrases : une avec je, une avec nous.", "دو جمله بنویس: یکی با je و یکی با nous."],
        [["Je commence par je.", "با je شروع می‌کنم."],
         ["Je commence par nous.", "با nous شروع می‌کنم."]],
        "Je vais bien, merci. Nous sommes là.",
        ["Le pronom reste toujours devant le verbe.", "ضمیر همیشه قبل از فعل می‌ماند."]),
    ],
    review: [
      { from: "0.1 · Les lettres muettes", ex: tap(
        ["Touche la lettre muette de chaque mot.", "حرف ساکت هر کلمه را بزن."],
        [{ word: "salut", silent: 4 }, { word: "vous", silent: 3 }, { word: "trop", silent: 3 }],
        ["Salut, vous, trop : la dernière lettre est muette.", "در salut و vous و trop حرف آخر ساکت است."]) },
      { from: "0.2 · En classe", ex: choose(
        ["Le professeur dit…", "معلم می‌گوید…"],
        ["Écoutez !", "Écoute, les étudiants !", "Vous écoute !"], 0,
        ["En classe, le professeur dit « Écoutez ! » avec vous.", "در کلاس معلم با vous می‌گوید: Écoutez !"]) },
      { from: "0.4 · Premiers mots", ex: fill(
        ["Complète avec le ou la.", "با le یا la کامل کن."], "C'est", "porte de la classe.", ["la"],
        ["La porte est féminin : la porte.", "porte مؤنث است: la porte."]) },
    ],
  }],
  "1-2": [
    {
      mapPointId: "etre",
      title: ff("Être : je suis, tu es, il est…", "être با همهٔ شکل‌ها"),
      discover: {
        sentences: [
          { fr: "Je m'appelle Sara. Je suis étudiante.", fa: "اسم من ساراست. دانشجوام.", mark: "Je suis" },
          { fr: "Elle s'appelle Léa. Elle est étudiante aussi.", fa: "اسمش لئاست. او هم دانشجوست.", mark: "Elle est" },
          { fr: "Bienvenue ! Vous êtes prêts ?", fa: "خوش آمدید! آماده‌اید؟", mark: "Vous êtes" },
          { fr: "Oui, nous sommes prêts ! Ils sont là, Léa et Noah.", fa: "بله، آماده‌ایم! آن‌ها اینجایند، لئا و نوآ.", mark: "nous sommes" },
        ],
        spot: {
          q: ff("Je suis, elle est, vous êtes, nous sommes : le verbe change avec…",
            "فعل در je suis و elle est و vous êtes و nous sommes با چه چیزی عوض می‌شود؟"),
          options: ["Le pronom", "Le prénom", "Le jour"],
          answer: 0,
          why: ff("Le verbe être change avec le pronom : je suis, tu es, il est…",
            "فعل être با ضمیر عوض می‌شود: je suis و tu es و il est…"),
        },
      },
      explain: [
        {
          title: ff("1. Être dit qui on est", "۱. être می‌گوید کی هستیم"),
          text: ff("Être + un mot : je suis étudiant, elle est étudiante, ils sont prêts. Pas d'article après être pour la profession.",
            "être + یک کلمه: je suis étudiant و elle est étudiante و ils sont prêts. بعد از être برای شغل حرف تعریف نمی‌آید."),
          diagram: [
            { text: "Je", role: "subject" }, { text: "suis", role: "stem" }, { text: "étudiante", role: "complement" },
          ],
          diagramFa: "فاعل + être + کلمهٔ توصیفی",
        },
        {
          title: ff("2. Six formes à apprendre par cœur", "۲. شش شکل برای حفظ‌کردن"),
          text: ff("Être est spécial : je suis, tu es, il/elle est, nous sommes, vous êtes, ils/elles sont. On apprend les six formes par cœur.",
            "être ویژه است: je suis و tu es و il/elle est و nous sommes و vous êtes و ils/elles sont. هر شش شکل را حفظ می‌کنیم."),
          diagram: [
            { text: "je suis", role: "word" }, { text: "tu es", role: "word" }, { text: "il est", role: "word" },
            { text: "nous sommes", role: "word" }, { text: "vous êtes", role: "word" }, { text: "ils sont", role: "word" },
          ],
          diagramFa: "شش شکل être",
        },
        {
          title: ff("3. Les fins muettes", "۳. پایان‌های ساکت"),
          text: ff("Écoute les fins : tu es, il est, nous sommes, vous êtes, ils sont. La dernière lettre est muette, mais on l'écrit !",
            "به پایان‌ها گوش کن: tu es و il est و nous sommes و vous êtes و ils sont. حرف آخر ساکت است ولی نوشته می‌شود!"),
          diagram: [
            { text: "tu e", role: "stem" }, { text: "s", role: "silent" },
            { text: "il es", role: "stem" }, { text: "t", role: "silent" },
            { text: "ils son", role: "stem" }, { text: "t", role: "silent" },
          ],
          diagramFa: "حرف آخر شکل‌های être ساکت است",
        },
        {
          title: ff("4. Vous êtes : la liaison", "۴. اتصال در vous êtes"),
          text: ff("Vous êtes se prononce avec un son [z] entre les deux mots : vous‿êtes. Le s de vous devient [z] devant êtes.",
            "vous êtes با صدای «ز» بین دو کلمه خوانده می‌شود: vous‿êtes."),
          diagram: [
            { text: "vous", role: "subject" }, { text: "‿", role: "accent" }, { text: "êtes", role: "stem" },
          ],
          diagramFa: "s در vous قبل از êtes صدای ز می‌دهد",
        },
      ],
      tables: [{
        title: ff("Être au présent", "être در زمان حال"),
        head: ["Pronom", "Être", "Exemple"],
        rows: [
          ["je", { stem: "su", ending: "is", silent: true }, "Je suis étudiant."],
          ["tu", { stem: "e", ending: "s", silent: true }, "Tu es nouveau ?"],
          ["il / elle", { stem: "es", ending: "t", silent: true }, "Elle est étudiante."],
          ["nous", { stem: "somm", ending: "es", silent: true }, "Nous sommes prêts."],
          ["vous", { stem: "êt", ending: "es", silent: true }, "Vous êtes prêts ?"],
          ["ils / elles", { stem: "son", ending: "t", silent: true }, "Ils sont là."],
        ],
      }],
      mistakes: [
        { wrong: "Je est étudiant.", right: "Je suis étudiant.",
          why: ff("Avec je, être devient suis. Est, c'est pour il/elle.", "با je شکل être می‌شود suis. est برای il/elle است.") },
        { wrong: "Nous sont prêts.", right: "Nous sommes prêts.",
          why: ff("Nous sommes, ils sont : deux formes différentes.", "nous sommes و ils sont دو شکل متفاوت‌اند.") },
        { wrong: "Elle est une étudiante.", right: "Elle est étudiante.",
          why: ff("Après être, pas d'article pour la profession.", "بعد از être برای شغل حرف تعریف نمی‌آید.") },
      ],
      exercises: [
        choose(["Complète : je ___ étudiant.", "کامل کن: je ___ étudiant."],
          ["suis", "es", "est"], 0,
          ["Je suis, tu es, il est.", "je suis و tu es و il est."]),
        choose(["Complète : vous ___ prêts ?", "کامل کن: vous ___ prêts ?"],
          ["sommes", "êtes", "sont"], 1,
          ["Vous êtes, avec la liaison [z].", "vous êtes با اتصال صدای ز."]),
        match(["Associe le pronom et la forme de être.", "ضمیر و شکل être را جفت کن."],
          [["je", "suis"], ["tu", "es"], ["nous", "sommes"], ["ils", "sont"]],
          ["Je suis, tu es, nous sommes, ils sont.", "je suis و tu es و nous sommes و ils sont."]),
        fill(["Complète avec être.", "با être کامل کن."], "Hugo", "étudiant.", ["est"],
          ["Il/elle + est.", "il/elle + est."]),
        fill(["Complète avec être. Attention à l'accent !", "با être کامل کن. مراقب نشانه باش!"],
          "Vous", "prêts ?", ["êtes"],
          ["Vous êtes : ê avec accent circonflexe.", "vous êtes با نشانهٔ ê."]),
        reorder(["Remets les mots en ordre.", "کلمه‌ها را مرتب کن."],
          ["prêts", "nous", "sommes"], "Nous sommes prêts.",
          ["Nous + sommes + prêts.", "nous + sommes + prêts."]),
        transform(["Change : parle de Léa.", "عوض کن: دربارهٔ لئا حرف بزن."],
          "Je suis étudiante.", "→ Léa,", ["elle est étudiante"],
          ["Elle + est : elle est étudiante.", "elle + est یعنی elle est étudiante."]),
        listen("Elles sont étudiantes.", ["Elles sont étudiantes"],
          ["Elles + sont : on entend [el son].", "elles + sont شنیده می‌شود."]),
        choose(["La bonne phrase :", "جملهٔ درست کدام است؟"],
          ["Tu suis nouveau.", "Tu es nouveau.", "Tu est nouveau."], 1,
          ["Tu es, avec un s muet.", "tu es با s ساکت."]),
        free(["Écris deux phrases avec être : une avec je, une avec nous.", "دو جمله با être بنویس: یکی با je و یکی با nous."],
          [["Je commence par je suis.", "با je suis شروع می‌کنم."],
           ["Je commence par nous sommes.", "با nous sommes شروع می‌کنم."]],
          "Je suis étudiant. Nous sommes prêts.",
          ["Je suis, nous sommes : deux formes de être.", "je suis و nous sommes دو شکل être هستند."]),
      ],
      review: [
        { from: "1.1 · Les pronoms", ex: choose(
          ["Léa et Aïcha sont là. ___ sont là.", "لئا و عایشه اینجایند. جای خالی؟"],
          ["Ils", "Elles", "Vous"], 1,
          ["Deux femmes : elles.", "دو زن: elles."]) },
        { from: "1.1 · Tu ou vous", ex: choose(
          ["À ton ami Hugo, tu dis…", "به دوستت هوگو می‌گویی…"],
          ["Bonjour, comment allez-vous ?", "Salut ! Tu vas bien ?", "Bonjour, madame."], 1,
          ["Avec un ami : salut et tu.", "با دوست: salut و tu."]) },
        { from: "0.1 · Les lettres muettes", ex: fill(
          ["Écris la lettre muette de « vous ».", "حرف ساکت vous را بنویس."], "vou", " est muet.", ["s"],
          ["Vous : le s final est muet.", "در vous حرف s پایانی ساکت است."]) },
      ],
    },
    {
      mapPointId: "sappeler",
      title: ff("S'appeler : je m'appelle…", "s'appeler: je m'appelle…"),
      discover: {
        sentences: [
          { fr: "Bonjour à tous ! Je m'appelle Claire Dubois. Et vous, comment vous vous appelez ?", fa: "سلام به همه! اسم من کلر دوبواست. شما اسمتان چیست؟", mark: "Je m'appelle" },
          { fr: "Bonjour, madame. Je m'appelle Sara. Je suis étudiante.", fa: "سلام خانم. اسم من ساراست. دانشجوام.", mark: "Je m'appelle" },
          { fr: "Enchantée, Sara ! Et toi, comment tu t'appelles ?", fa: "خوشبختم سارا! و تو، اسمت چیست؟", mark: "tu t'appelles" },
          { fr: "Et elle, elle s'appelle Léa. Elle est étudiante aussi.", fa: "و او، اسمش لئاست. او هم دانشجوست.", mark: "elle s'appelle" },
        ],
        spot: {
          q: ff("Je m'appelle, tu t'appelles, elle s'appelle : le petit mot avant appelle change avec…",
            "کلمهٔ کوچک قبل از appelle در je m'appelle و tu t'appelles و elle s'appelle با چه چیزی عوض می‌شود؟"),
          options: ["Le pronom", "Le prénom", "Rien"],
          answer: 0,
          why: ff("Le petit mot change avec le pronom : je m', tu t', elle s'.",
            "کلمهٔ کوچک با ضمیر عوض می‌شود: je m' و tu t' و elle s'."),
        },
      },
      explain: [
        {
          title: ff("1. Pour dire son prénom", "۱. برای گفتن اسم"),
          text: ff("Je m'appelle + prénom. Tu t'appelles + prénom. Il/elle s'appelle + prénom. C'est la phrase pour se présenter.",
            "je m'appelle + اسم. tu t'appelles + اسم. il/elle s'appelle + اسم. این جملهٔ معرفی است."),
          diagram: [
            { text: "Je", role: "subject" }, { text: "m'appelle", role: "stem" }, { text: "Sara", role: "complement" },
          ],
          diagramFa: "فاعل + m'appelle + اسم",
        },
        {
          title: ff("2. Le petit mot change : m', t', s'", "۲. کلمهٔ کوچک عوض می‌شود: m' و t' و s'"),
          text: ff("Je m'appelle, tu t'appelles, il s'appelle, nous nous appelons, vous vous appelez, ils s'appellent. Le petit mot va avec le pronom.",
            "je m'appelle و tu t'appelles و il s'appelle و nous nous appelons و vous vous appelez و ils s'appellent. کلمهٔ کوچک با ضمیر هماهنگ است."),
          diagram: [
            { text: "je m'", role: "subject" }, { text: "tu t'", role: "subject" }, { text: "il s'", role: "subject" },
            { text: "nous nous", role: "subject" }, { text: "vous vous", role: "subject" }, { text: "ils s'", role: "subject" },
          ],
          diagramFa: "کلمهٔ کوچک برای هر ضمیر",
        },
        {
          title: ff("3. Deux l ou un l ?", "۳. دو l یا یک l؟"),
          text: ff("Je m'appelle, tu t'appelles, ils s'appellent : deux l. Nous nous appelons, vous vous appelez : un seul l. Écoute : appelle [a-pèl], appelons [a-pe-lon].",
            "در je m'appelle و tu t'appelles و ils s'appellent دو l هست. در nous nous appelons و vous vous appelez یک l. گوش کن: appelle و appelons."),
          diagram: [
            { text: "j'appell", role: "stem" }, { text: "e", role: "silent" },
            { text: "nous appel", role: "stem" }, { text: "ons", role: "ending" },
          ],
          diagramFa: "appelle با دو l، appelons با یک l",
        },
        {
          title: ff("4. La question", "۴. سؤال"),
          text: ff("À un ami : « Comment tu t'appelles ? » À un professeur : « Comment vous vous appelez ? » Et la réponse : « Je m'appelle… »",
            "به دوست: «Comment tu t'appelles ?» به معلم: «Comment vous vous appelez ?» و جواب: «Je m'appelle…»"),
          diagram: [
            { text: "Comment", role: "question" }, { text: "tu t'appelles", role: "stem" }, { text: "?", role: "question" },
          ],
          diagramFa: "سؤال پرسیدن اسم",
        },
      ],
      tables: [{
        title: ff("S'appeler au présent", "s'appeler در زمان حال"),
        head: ["Pronom", "S'appeler", "Exemple"],
        rows: [
          ["je", { stem: "je m'appell", ending: "e", silent: true }, "Je m'appelle Sara."],
          ["tu", { stem: "tu t'appell", ending: "es", silent: true }, "Tu t'appelles Hugo ?"],
          ["il / elle", { stem: "elle s'appell", ending: "e", silent: true }, "Elle s'appelle Léa."],
          ["nous", { stem: "nous nous appel", ending: "ons" }, "Nous nous appelons Sara et Hugo."],
          ["vous", { stem: "vous vous appel", ending: "ez" }, "Vous vous appelez comment ?"],
          ["ils / elles", { stem: "ils s'appell", ending: "ent", silent: true }, "Ils s'appellent Noah et Karim."],
        ],
      }],
      mistakes: [
        { wrong: "Je appelle Sara.", right: "Je m'appelle Sara.",
          why: ff("Le petit mot m' est obligatoire : je m'appelle.", "کلمهٔ کوچک m' لازم است: je m'appelle.") },
        { wrong: "Tu s'appelles Hugo ?", right: "Tu t'appelles Hugo ?",
          why: ff("Avec tu, le petit mot est t', pas s'.", "با tu کلمهٔ کوچک t' است، نه s'.") },
        { wrong: "Nous nous appellons.", right: "Nous nous appelons.",
          why: ff("Avec nous et vous, un seul l : appelons, appelez.", "با nous و vous یک l: appelons و appelez.") },
      ],
      exercises: [
        choose(["Complète : je ___ Sara.", "کامل کن: je ___ Sara."],
          ["m'appelle", "t'appelles", "s'appelle"], 0,
          ["Je m'appelle + prénom.", "je m'appelle + اسم."]),
        choose(["À ton professeur, tu demandes…", "از معلمت می‌پرسی…"],
          ["Comment tu t'appelles ?", "Comment vous vous appelez ?", "Tu s'appelles comment ?"], 1,
          ["Avec un professeur : vous vous appelez.", "با معلم: vous vous appelez."]),
        match(["Associe le pronom et la forme.", "ضمیر و شکل را جفت کن."],
          [["je", "m'appelle"], ["tu", "t'appelles"], ["elle", "s'appelle"], ["nous", "nous appelons"]],
          ["Je m'appelle, tu t'appelles, elle s'appelle, nous nous appelons.",
           "je m'appelle و tu t'appelles و elle s'appelle و nous nous appelons."]),
        fill(["Complète avec s'appeler.", "با s'appeler کامل کن."], "Il", "Noah.", ["s'appelle"],
          ["Il s'appelle + prénom.", "il s'appelle + اسم."]),
        fill(["Complète avec s'appeler.", "با s'appeler کامل کن."], "Vous vous", "comment ?", ["appelez"],
          ["Vous vous appelez, avec un seul l.", "vous vous appelez با یک l."]),
        reorder(["Remets les mots en ordre.", "کلمه‌ها را مرتب کن."],
          ["Léa", "elle", "s'appelle"], "Elle s'appelle Léa.",
          ["Elle + s'appelle + prénom.", "elle + s'appelle + اسم."]),
        transform(["Change : parle de Hugo.", "عوض کن: دربارهٔ هوگو حرف بزن."],
          "Je m'appelle Hugo.", "→ Hugo,", ["il s'appelle Hugo"],
          ["Il s'appelle Hugo.", "il s'appelle Hugo."]),
        listen("Tu t'appelles comment ?", ["Tu t'appelles comment"],
          ["Tu t'appelles : on entend [tu ta-pèl].", "tu t'appelles شنیده می‌شود."]),
      ],
      review: [],
    },
  ],
  "1-3": [{
    mapPointId: "genre-accord",
    title: ff("Masculin, féminin : ça s'accorde", "مذکر و مؤنث: هماهنگی"),
    discover: {
      sentences: [
        { fr: "Je suis iranienne. Je viens de Téhéran.", fa: "ایرانی‌ام. از تهران آمده‌ام.", mark: "iranienne" },
        { fr: "Moi, je suis sénégalaise. J'habite à Dakar, mais je suis à Paris pour le travail.", fa: "من سنگالی‌ام. در داکار زندگی می‌کنم، ولی برای کار در پاریسم.", mark: "sénégalaise" },
        { fr: "Je suis étudiant en musique. Je suis français, de Lyon.", fa: "دانشجوی موسیقی‌ام. فرانسوی‌ام، اهل لیون.", mark: "français" },
        { fr: "Vous êtes contentes, les filles ? Oui, très contentes !", fa: "دخترها، خوشحالید؟ بله، خیلی خوشحالیم!", mark: "contentes" },
      ],
      spot: {
        q: ff("Iranienne, sénégalaise, contentes… et français. Qu'est-ce qui change ?",
          "در iranienne و sénégalaise و contentes و français چه چیزی عوض می‌شود؟"),
        options: ["La fin du mot : masculin ou féminin", "Le début du mot", "Rien"],
        answer: 0,
        why: ff("La fin du mot change : masculin iranien, féminin iranienne. C'est l'accord.",
          "پایان کلمه عوض می‌شود: مذکر iranien و مؤنث iranienne. این هماهنگی است."),
      },
    },
    explain: [
      {
        title: ff("1. Les noms sont masculins ou féminins", "۱. اسم‌ها مذکر یا مؤنث‌اند"),
        text: ff("Chaque nom a un genre : le pays, le travail (masculins) ; la ville, la profession (féminins). On apprend le nom avec le ou la.",
          "هر اسم یک جنس دارد: le pays و le travail مذکر؛ la ville و la profession مؤنث. اسم را با le یا la یاد می‌گیریم."),
        diagram: [
          { text: "le", role: "article" }, { text: "pays", role: "word" },
          { text: "la", role: "article" }, { text: "ville", role: "word" },
        ],
        diagramFa: "le برای مذکر، la برای مؤنث",
      },
      {
        title: ff("2. Le féminin ajoute souvent -e", "۲. مؤنث اغلب e می‌گیرد"),
        text: ff("Français → française, iranien → iranienne, étudiant → étudiante, content → contente. Au féminin, on entend la dernière lettre !",
          "français می‌شود française، iranien می‌شود iranienne، étudiant می‌شود étudiante، content می‌شود contente. در مؤنث حرف آخر شنیده می‌شود!"),
        diagram: [
          { text: "français", role: "stem" }, { text: "e", role: "ending" },
          { text: "étudiant", role: "stem" }, { text: "e", role: "ending" },
        ],
        diagramFa: "e پایانی مؤنث را نشان می‌دهد",
      },
      {
        title: ff("3. Être + nationalité ou profession, sans article", "۳. être + ملیت یا شغل، بدون حرف تعریف"),
        text: ff("Je suis iranienne, elle est médecin, il est architecte. Après être, pas de le, la, un, une pour la nationalité et la profession.",
          "je suis iranienne و elle est médecin و il est architecte. بعد از être برای ملیت و شغل le و la و un و une نمی‌آید."),
        diagram: [
          { text: "Elle", role: "subject" }, { text: "est", role: "stem" }, { text: "médecin", role: "complement" },
        ],
        diagramFa: "بعد از être حرف تعریف نیست",
      },
      {
        title: ff("4. En Iran, au Sénégal, à Paris", "۴. en Iran و au Sénégal و à Paris"),
        text: ff("À + ville : à Paris, à Téhéran. En + pays féminin : en France. En + pays avec une voyelle : en Iran (l'Iran est masculin, mais on dit en Iran). Au + pays masculin : au Sénégal, au Japon.",
          "à + شهر: à Paris و à Téhéran. en + کشور مؤنث: en France. en + کشوری که با حرف صدادار شروع می‌شود: en Iran (ایران مذکر است ولی en Iran می‌گوییم). au + کشور مذکر: au Sénégal و au Japon."),
        diagram: [
          { text: "à", role: "article" }, { text: "Paris", role: "word" },
          { text: "en", role: "article" }, { text: "Iran", role: "word" },
          { text: "au", role: "article" }, { text: "Sénégal", role: "word" },
        ],
        diagramFa: "à شهر، en ایران، au سنگال",
      },
    ],
    tables: [
      {
        title: ff("Masculin → féminin", "مذکر به مؤنث"),
        head: ["Masculin", "Féminin", "Exemple"],
        rows: [
          ["iranien", "iranienne", "Elle est iranienne."],
          ["français", "française", "Il est français."],
          ["sénégalais", "sénégalaise", "Elle est sénégalaise."],
          ["étudiant", "étudiante", "Nous sommes étudiantes."],
          ["content", "contente", "Vous êtes contentes ?"],
          ["professeur", "professeure", "Elle est professeure."],
        ],
      },
      {
        title: ff("Les pays et les villes", "کشورها و شهرها"),
        head: ["Lieu", "On dit", "Exemple"],
        rows: [
          ["Paris, Téhéran (ville)", "à", "J'habite à Paris."],
          ["la France (féminin)", "en", "Je suis en France."],
          ["l'Iran (voyelle)", "en", "J'habite en Iran."],
          ["le Sénégal, le Japon (masculin)", "au", "Elle est au Sénégal."],
        ],
      },
    ],
    mistakes: [
      { wrong: "Elle est une médecin.", right: "Elle est médecin.",
        why: ff("Après être, pas d'article pour la profession.", "بعد از être برای شغل حرف تعریف نمی‌آید.") },
      { wrong: "Sara est iranien.", right: "Sara est iranienne.",
        why: ff("Sara est une femme : iranienne, avec -e. On entend la fin.",
          "سارا زن است: iranienne با e. پایان کلمه شنیده می‌شود.") },
      { wrong: "J'habite au Iran.", right: "J'habite en Iran.",
        why: ff("L'Iran commence par une voyelle : en Iran, même si l'Iran est masculin.",
          "ایران با حرف صدادار شروع می‌شود: en Iran، هرچند ایران مذکر است.") },
    ],
    exercises: [
      choose(["Sara est…", "سارا… است."],
        ["iranien", "iranienne", "iraniens"], 1,
        ["Sara est une femme : iranienne.", "سارا زن است: iranienne."]),
      choose(["Hugo est…", "هوگو… است."],
        ["française", "français", "françaises"], 1,
        ["Hugo est un homme : français, sans -e.", "هوگو مرد است: français بدون e."]),
      match(["Associe le masculin et le féminin.", "مذکر و مؤنث را جفت کن."],
        [["iranien", "iranienne"], ["français", "française"], ["étudiant", "étudiante"], ["content", "contente"]],
        ["Le féminin ajoute -e et on entend la fin.", "مؤنث e می‌گیرد و پایان کلمه شنیده می‌شود."]),
      fill(["Complète avec en, au ou à.", "با en یا au یا à کامل کن."], "Aïcha habite", "Dakar.", ["à"],
        ["À + ville : à Dakar.", "à + شهر: à Dakar."]),
      fill(["Complète avec en, au ou à.", "با en یا au یا à کامل کن."], "Je suis", "Iran.", ["en"],
        ["En Iran : le pays commence par une voyelle.", "en Iran: کشور با حرف صدادار شروع می‌شود."]),
      fill(["Complète : elle est…", "کامل کن: elle est…"], "Elle est", ". (professeur)", ["professeure"],
        ["Au féminin : professeure, avec -e.", "مؤنث: professeure با e."]),
      reorder(["Remets les mots en ordre.", "کلمه‌ها را مرتب کن."],
        ["médecin", "elle", "est"], "Elle est médecin.",
        ["Elle + est + profession, sans article.", "elle + est + شغل، بدون حرف تعریف."]),
      transform(["Change : parle de Sara.", "عوض کن: دربارهٔ سارا حرف بزن."],
        "Hugo est content.", "→ Sara,", ["elle est contente"],
        ["Elle est contente, avec -e.", "elle est contente با e."]),
      listen("Elle est sénégalaise.", ["Elle est sénégalaise"],
        ["Sénégalaise : on entend la fin [sé-né-ga-lèz].", "در sénégalaise پایان کلمه شنیده می‌شود."]),
      free(["Écris deux phrases : ta nationalité et ta profession ou « étudiant/étudiante ».",
            "دو جمله بنویس: ملیتت و شغلت یا étudiant/étudiante."],
        [["Je commence par je suis + nationalité.", "با je suis + ملیت شروع می‌کنم."],
         ["Pas d'article après je suis.", "بعد از je suis حرف تعریف نیست."]],
        "Je suis iranienne. Je suis étudiante.",
        ["Être + nationalité, sans article, avec l'accord.", "être + ملیت، بدون حرف تعریف و با هماهنگی."]),
    ],
    review: [
      { from: "1.2 · Être", ex: fill(
        ["Complète avec être.", "با être کامل کن."], "Nous", "prêts.", ["sommes"],
        ["Nous sommes prêts.", "nous sommes prêts."]) },
      { from: "1.2 · S'appeler", ex: choose(
        ["Complète : elle ___ Léa.", "کامل کن: elle ___ Léa."],
        ["m'appelle", "t'appelles", "s'appelle"], 2,
        ["Elle s'appelle Léa.", "elle s'appelle Léa."]) },
      { from: "1.1 · Les pronoms", ex: fill(
        ["Complète avec le pronom.", "با ضمیر کامل کن."], "Léa et Aïcha sont là.", "sont contentes.", ["Elles"],
        ["Deux femmes : elles.", "دو زن: elles."]) },
    ],
  }],
  "1-4": [
    {
      mapPointId: "articles-base",
      title: ff("Les articles : le, la, les, un, une, des", "حرف‌های تعریف: le و la و les و un و une و des"),
      discover: {
        sentences: [
          { fr: "Mon numéro, c'est le zéro six, douze, trente-quatre, cinquante-six, soixante-dix-huit.", fa: "شماره‌ام: صفر شش، دوازده، سی‌وچهار، پنجاه‌وشش، هفتادوهشت.", mark: "le zéro six" },
          { fr: "C'est noté ! Tu as une adresse e-mail ?", fa: "یادداشت شد! آدرس ایمیل داری؟", mark: "une adresse" },
          { fr: "Merci ! Je t'envoie un message ce soir. Tu as des questions ?", fa: "ممنون! امشب بهت پیام می‌دم. سؤال داری؟", mark: "un message" },
          { fr: "Non, merci. Les questions, c'est pour demain.", fa: "نه، ممنون. سؤال‌ها برای فرداست.", mark: "Les questions" },
        ],
        spot: {
          q: ff("Le numéro, une adresse, un message, les questions : le petit mot avant le nom dit…",
            "کلمهٔ کوچک قبل از اسم در le numéro و une adresse و un message و les questions چه می‌گوید؟"),
          options: ["Masculin, féminin, singulier ou pluriel", "La couleur", "L'heure"],
          answer: 0,
          why: ff("L'article dit le genre et le nombre : le/la/les, un/une/des.",
            "حرف تعریف جنس و شمار را می‌گوید: le/la/les و un/une/des."),
        },
      },
      explain: [
        {
          title: ff("1. Le, la, les : on connaît", "۱. le و la و les: می‌شناسیم"),
          text: ff("Le numéro de Sara, la question, les questions : on sait de quoi on parle. Le = masculin, la = féminin, les = pluriel.",
            "le numéro de Sara و la question و les questions: می‌دانیم از چه حرف می‌زنیم. le مذکر، la مؤنث، les جمع."),
          diagram: [
            { text: "le", role: "article" }, { text: "numéro", role: "word" },
            { text: "la", role: "article" }, { text: "question", role: "word" },
            { text: "les", role: "article" }, { text: "questions", role: "word" },
          ],
          diagramFa: "le و la و les برای چیز شناخته‌شده",
        },
        {
          title: ff("2. Un, une, des : un parmi d'autres", "۲. un و une و des: یکی از چندتا"),
          text: ff("Un message, une adresse, des questions : c'est un exemple, pas le seul. Un = masculin, une = féminin, des = pluriel.",
            "un message و une adresse و des questions: یک نمونه است، نه تنها یکی. un مذکر، une مؤنث، des جمع."),
          diagram: [
            { text: "un", role: "article" }, { text: "message", role: "word" },
            { text: "une", role: "article" }, { text: "adresse", role: "word" },
            { text: "des", role: "article" }, { text: "questions", role: "word" },
          ],
          diagramFa: "un و une و des برای نمونه",
        },
        {
          title: ff("3. L' devant une voyelle", "۳. l' قبل از حرف صدادار"),
          text: ff("L'adresse, l'âge, l'Iran : devant a, e, i, o, u, le et la deviennent l'. On dit l'adresse, pas la adresse.",
            "l'adresse و l'âge و l'Iran: قبل از a و e و i و o و u حرف‌های le و la می‌شوند l'. می‌گوییم l'adresse نه la adresse."),
          diagram: [
            { text: "l'", role: "article" }, { text: "adresse", role: "word" },
            { text: "l'", role: "article" }, { text: "âge", role: "word" },
          ],
          diagramFa: "قبل از حرف صدادار l' می‌آید",
        },
        {
          title: ff("4. Le pluriel : -s muet", "۴. جمع: s ساکت"),
          text: ff("Les questions, des questions : le -s du pluriel est muet. On l'écrit, on ne l'entend pas. L'article dit le pluriel : les, des.",
            "les questions و des questions: حرف s جمع ساکت است؛ نوشته می‌شود ولی شنیده نمی‌شود. حرف تعریف جمع را نشان می‌دهد: les و des."),
          diagram: [
            { text: "les", role: "article" }, { text: "question", role: "word" }, { text: "s", role: "silent" },
          ],
          diagramFa: "s جمع نوشته می‌شود، شنیده نمی‌شود",
        },
      ],
      tables: [
        {
          title: ff("Le, la, les", "le و la و les"),
          head: ["Article", "Nom", "Exemple"],
          rows: [
            ["le", "le numéro", "Le numéro de Sara."],
            ["la", "la question", "La question est pour demain."],
            ["l'", "l'adresse", "L'adresse de Sara."],
            ["les", "les questions", "Les questions, c'est pour demain."],
          ],
        },
        {
          title: ff("Un, une, des", "un و une و des"),
          head: ["Article", "Nom", "Exemple"],
          rows: [
            ["un", "un message", "Je t'envoie un message."],
            ["une", "une adresse", "Tu as une adresse e-mail ?"],
            ["des", "des questions", "Tu as des questions ?"],
          ],
        },
      ],
      mistakes: [
        { wrong: "La adresse de Sara", right: "L'adresse de Sara",
          why: ff("Devant une voyelle, la devient l' : l'adresse.", "قبل از حرف صدادار la می‌شود l': l'adresse.") },
        { wrong: "Un adresse e-mail", right: "Une adresse e-mail",
          why: ff("Adresse est féminin : une adresse.", "adresse مؤنث است: une adresse.") },
        { wrong: "Tu as les questions ?", right: "Tu as des questions ?",
          why: ff("Des questions : des exemples. Les questions : les questions connues.",
            "des questions یعنی چند سؤال؛ les questions یعنی سؤال‌های مشخص.") },
      ],
      exercises: [
        choose(["Complète : ___ numéro de Sara.", "کامل کن: ___ numéro de Sara."],
          ["Le", "La", "Les"], 0,
          ["Numéro est masculin : le numéro.", "numéro مذکر است: le numéro."]),
        choose(["Complète : tu as ___ adresse e-mail ?", "کامل کن: tu as ___ adresse e-mail ?"],
          ["un", "une", "des"], 1,
          ["Adresse est féminin : une adresse.", "adresse مؤنث است: une adresse."]),
        match(["Associe l'article et le nom.", "حرف تعریف و اسم را جفت کن."],
          [["le", "numéro"], ["la", "question"], ["une", "adresse"], ["des", "messages"]],
          ["Le numéro, la question, une adresse, des messages.",
           "le numéro و la question و une adresse و des messages."]),
        fill(["Complète avec le, la ou les.", "با le یا la یا les کامل کن."], "C'est", "adresse de Sara.", ["l'"],
          ["Devant une voyelle : l'adresse.", "قبل از حرف صدادار: l'adresse."]),
        fill(["Complète avec un, une ou des.", "با un یا une یا des کامل کن."], "Je t'envoie", "message ce soir.", ["un"],
          ["Message est masculin : un message.", "message مذکر است: un message."]),
        fill(["Complète avec un, une ou des.", "با un یا une یا des کامل کن."], "Tu as", "questions ?", ["des"],
          ["Questions est pluriel : des questions.", "questions جمع است: des questions."]),
        reorder(["Remets les mots en ordre.", "کلمه‌ها را مرتب کن."],
          ["questions", "les", "demain", "pour", "c'est"], "Les questions, c'est pour demain.",
          ["Les questions, c'est pour demain.", "les questions, c'est pour demain."]),
        transform(["Change : au pluriel.", "عوض کن: به جمع."],
          "La question est pour demain.", "→", ["Les questions sont pour demain"],
          ["Les questions sont pour demain : les + -s muet.", "les questions sont pour demain با s ساکت."]),
        listen("Tu as une adresse e-mail ?", ["Tu as une adresse e-mail"],
          ["Une adresse : on entend [un a-drès].", "une adresse شنیده می‌شود."]),
        free(["Écris deux phrases : une avec un ou une, une avec les ou des.",
              "دو جمله بنویس: یکی با un یا une و یکی با les یا des."],
          [["Un ou une + nom singulier.", "un یا une + اسم مفرد."],
           ["Les ou des + nom pluriel avec -s.", "les یا des + اسم جمع با s."]],
          "J'ai une question. Les questions sont pour demain.",
          ["Un/une pour un exemple, les/des pour le pluriel.", "un/une برای یک نمونه، les/des برای جمع."]),
      ],
      review: [
        { from: "1.3 · Masculin, féminin", ex: choose(
          ["Elle est…", "او… است."],
          ["iranien", "iranienne", "iraniens"], 1,
          ["Elle est iranienne, avec -e.", "elle est iranienne با e."]) },
        { from: "1.2 · Être", ex: fill(
          ["Complète avec être.", "با être کامل کن."], "Vous", "prêts ?", ["êtes"],
          ["Vous êtes prêts.", "vous êtes prêts."]) },
        { from: "1.1 · Les pronoms", ex: choose(
          ["Hugo et Noah sont là. ___ sont là.", "هوگو و نوآ اینجایند. جای خالی؟"],
          ["Elles", "Ils", "Nous"], 1,
          ["Deux hommes : ils.", "دو مرد: ils."]) },
      ],
    },
    {
      mapPointId: "avoir",
      title: ff("Avoir : j'ai, tu as, il a… et l'âge", "avoir: j'ai و tu as و il a… و سن"),
      discover: {
        sentences: [
          { fr: "Sara, tu as quel âge ?", fa: "سارا، چند سالته؟", mark: "tu as" },
          { fr: "J'ai vingt-six ans. Et toi ?", fa: "بیست‌وشش سالمه. تو چطور؟", mark: "J'ai" },
          { fr: "C'est noté ! Tu as une adresse e-mail ?", fa: "یادداشت شد! آدرس ایمیل داری؟", mark: "Tu as" },
          { fr: "Merci ! Je t'envoie un message ce soir. Tu as des questions ?", fa: "ممنون! امشب بهت پیام می‌دم. سؤال داری؟", mark: "Tu as" },
        ],
        spot: {
          q: ff("Pour l'âge, on dit « j'ai vingt-six ans ». Le verbe est…",
            "برای سن می‌گوییم «j'ai vingt-six ans». فعل کدام است؟"),
          options: ["avoir", "être", "s'appeler"],
          answer: 0,
          why: ff("L'âge avec avoir : j'ai + nombre + ans.", "سن با avoir: j'ai + عدد + ans."),
        },
      },
      explain: [
        {
          title: ff("1. Avoir dit « je possède »", "۱. avoir یعنی «دارم»"),
          text: ff("J'ai un message, tu as une adresse, elle a des questions. Avoir + un nom avec un, une, des.",
            "j'ai un message و tu as une adresse و elle a des questions. avoir + اسم با un و une و des."),
          diagram: [
            { text: "Tu", role: "subject" }, { text: "as", role: "stem" }, { text: "une adresse", role: "complement" },
          ],
          diagramFa: "فاعل + avoir + اسم",
        },
        {
          title: ff("2. Six formes à apprendre par cœur", "۲. شش شکل برای حفظ‌کردن"),
          text: ff("Avoir est spécial : j'ai, tu as, il/elle a, nous avons, vous avez, ils/elles ont. On apprend les six formes par cœur.",
            "avoir ویژه است: j'ai و tu as و il/elle a و nous avons و vous avez و ils/elles ont. هر شش شکل را حفظ می‌کنیم."),
          diagram: [
            { text: "j'ai", role: "word" }, { text: "tu as", role: "word" }, { text: "il a", role: "word" },
            { text: "nous avons", role: "word" }, { text: "vous avez", role: "word" }, { text: "ils ont", role: "word" },
          ],
          diagramFa: "شش شکل avoir",
        },
        {
          title: ff("3. L'âge : j'ai + nombre + ans", "۳. سن: j'ai + عدد + ans"),
          text: ff("J'ai vingt-six ans, tu as quel âge ?, il a trente ans. Pas être pour l'âge en français !",
            "j'ai vingt-six ans و tu as quel âge ? و il a trente ans. برای سن در فرانسه être نمی‌آید!"),
          diagram: [
            { text: "J'ai", role: "stem" }, { text: "vingt-six", role: "complement" }, { text: "ans", role: "complement" },
          ],
          diagramFa: "j'ai + عدد + ans",
        },
        {
          title: ff("4. Ils ont / ils sont : attention !", "۴. ils ont و ils sont: دقت کن!"),
          text: ff("Ils ont des questions (avoir). Ils sont là (être). Écoute bien : ont [on], sont [son].",
            "ils ont des questions با avoir. ils sont là با être. خوب گوش کن: ont و sont."),
          diagram: [
            { text: "ils ont", role: "stem" }, { text: "des questions", role: "complement" },
            { text: "ils sont", role: "stem" }, { text: "là", role: "complement" },
          ],
          diagramFa: "ont یعنی دارند، sont یعنی هستند",
        },
      ],
      tables: [{
        title: ff("Avoir au présent", "avoir در زمان حال"),
        head: ["Pronom", "Avoir", "Exemple"],
        rows: [
          ["je", { stem: "j'", ending: "ai" }, "J'ai vingt-six ans."],
          ["tu", { stem: "a", ending: "s", silent: true }, "Tu as quel âge ?"],
          ["il / elle", { stem: "a", ending: "" }, "Elle a une adresse."],
          ["nous", { stem: "av", ending: "ons" }, "Nous avons des questions."],
          ["vous", { stem: "av", ending: "ez" }, "Vous avez un message."],
          ["ils / elles", { stem: "on", ending: "t", silent: true }, "Ils ont des questions."],
        ],
      }],
      mistakes: [
        { wrong: "Je suis vingt-six ans.", right: "J'ai vingt-six ans.",
          why: ff("L'âge avec avoir, pas avec être.", "سن با avoir است، نه با être.") },
        { wrong: "Tu a quel âge ?", right: "Tu as quel âge ?",
          why: ff("Tu as, avec un s muet. Il a, sans s.", "tu as با s ساکت؛ il a بدون s.") },
        { wrong: "Ils sont des questions.", right: "Ils ont des questions.",
          why: ff("Ont = avoir, sont = être. Écoute la différence.", "ont از avoir است و sont از être؛ تفاوتشان را بشنو.") },
      ],
      exercises: [
        choose(["Complète : tu ___ quel âge ?", "کامل کن: tu ___ quel âge ?"],
          ["ai", "as", "a"], 1,
          ["Tu as, avec un s muet.", "tu as با s ساکت."]),
        choose(["« J'ai 26 ans » s'écrit…", "«۲۶ سالمه» چطور نوشته می‌شود؟"],
          ["J'ai vingt-six ans.", "J'ai soixante-deux ans.", "J'ai seize ans."], 0,
          ["Vingt-six = 26.", "vingt-six یعنی ۲۶."]),
        match(["Associe le pronom et la forme de avoir.", "ضمیر و شکل avoir را جفت کن."],
          [["je", "ai"], ["tu", "as"], ["nous", "avons"], ["ils", "ont"]],
          ["J'ai, tu as, nous avons, ils ont.", "j'ai و tu as و nous avons و ils ont."]),
        fill(["Complète avec avoir.", "با avoir کامل کن."], "Elle", "une adresse e-mail.", ["a"],
          ["Il/elle a, sans s.", "il/elle a بدون s."]),
        fill(["Complète avec avoir.", "با avoir کامل کن."], "Vous", "des questions ?", ["avez"],
          ["Vous avez des questions.", "vous avez des questions."]),
        reorder(["Remets les mots en ordre.", "کلمه‌ها را مرتب کن."],
          ["ans", "j'ai", "vingt-six"], "J'ai vingt-six ans.",
          ["J'ai + nombre + ans.", "j'ai + عدد + ans."]),
        transform(["Change : parle de Hugo.", "عوض کن: دربارهٔ هوگو حرف بزن."],
          "J'ai vingt-trois ans.", "→ Hugo,", ["il a vingt-trois ans"],
          ["Il a vingt-trois ans.", "il a vingt-trois ans."]),
        listen("Nous avons des questions.", ["Nous avons des questions"],
          ["Nous avons : on entend la liaison [nou-za-von].", "در nous avons اتصال صدا شنیده می‌شود."]),
        choose(["La bonne phrase :", "جملهٔ درست کدام است؟"],
          ["Ils sont des questions.", "Ils ont des questions.", "Ils a des questions."], 1,
          ["Ils ont = avoir. Ils sont = être.", "ils ont از avoir و ils sont از être."]),
        free(["Écris ton âge et une phrase avec j'ai + un nom.", "سنت را بنویس و یک جمله با j'ai + اسم."],
          [["J'ai + nombre + ans.", "j'ai + عدد + ans."],
           ["J'ai un/une/des + nom.", "j'ai + un/une/des + اسم."]],
          "J'ai vingt-six ans. J'ai une question.",
          ["L'âge et les choses avec avoir.", "سن و چیزها با avoir گفته می‌شوند."]),
      ],
      review: [],
    },
  ],
};

/** Upgraded grammar points for a lesson (Unit 0 single point, Unit 1 points). */
export function upgradedPoints(lessonId: string): UpgradedGrammar[] {
  if (UNIT1_GRAMMAR[lessonId]) return UNIT1_GRAMMAR[lessonId]!;
  const g = UNIT0_GRAMMAR[lessonId];
  return g ? [g] : [];
}
