/* Ligne A1 — course data.
   Method synthesis: Édito A1 (authentic document first, inductive grammar,
   phonetics, culture, DELF), Odyssée A1 (4 lessons + projet + bilan per unit,
   francophone contexts), TV5Monde (document → exercises → transcript),
   Babbel/Busuu (dialogue-led, grammar at point of need, spaced review).
   All dialogues, texts and exercises are original. */

export type FrFa = { fr: string; fa: string };

export type Unit = {
  n: number;
  title: string;
  fa: string;
  goal: FrFa;
  grammar: string;
  vocab: string;
  color: string;
  tint: string;
};

export const UNITS: Unit[] = [
  { n: 0, title: "Bienvenue", fa: "خوش آمدی", goal: { fr: "Reconnaître les sons du français et dire les premiers mots.", fa: "شناختن صداهای فرانسه و گفتن اولین کلمه‌ها" }, grammar: "l'alphabet · les sons · tu / vous", vocab: "la classe · les nombres 0–20", color: "#E9B44C", tint: "var(--sand)" },
  { n: 1, title: "Rencontres", fa: "آشنایی‌ها", goal: { fr: "Saluer, se présenter, dire son âge, sa nationalité et sa profession.", fa: "سلام‌کردن، معرفی خود، گفتن سن، ملیت و شغل" }, grammar: "pronoms · être · s'appeler · genre · articles · avoir", vocab: "saluer · pays · professions · nombres 21–100", color: "#0F766E", tint: "var(--sage)" },
  { n: 2, title: "Près de moi", fa: "نزدیک من", goal: { fr: "Parler de sa famille, de ses goûts et de son quartier.", fa: "حرف‌زدن از خانواده، سلیقه‌ها و محله" }, grammar: "verbes en -er · aimer / préférer · possessifs · il y a", vocab: "la famille · les loisirs · le quartier", color: "#E4572E", tint: "var(--rose)" },
  { n: 3, title: "À table", fa: "سر سفره", goal: { fr: "Faire les courses et commander au café ou au restaurant.", fa: "خریدکردن و سفارش‌دادن در کافه یا رستوران" }, grammar: "articles partitifs · quantités · je voudrais · vouloir / pouvoir", vocab: "la nourriture · les magasins · les prix", color: "#C9517F", tint: "var(--rose)" },
  { n: 4, title: "En ville", fa: "در شهر", goal: { fr: "Demander son chemin et donner rendez-vous en ville.", fa: "پرسیدن مسیر و قرارگذاشتن در شهر" }, grammar: "aller · au / à la / aux · prépositions de lieu · l'impératif", vocab: "la ville · les transports · les directions", color: "#2E6E9E", tint: "var(--sky)" },
  { n: 5, title: "Au magasin", fa: "در مغازه", goal: { fr: "Acheter des vêtements et décrire une personne.", fa: "خرید لباس و توصیف یک نفر" }, grammar: "accord de l'adjectif · les couleurs · la comparaison", vocab: "les vêtements · les tailles · les matières", color: "#7A5EA8", tint: "var(--sky)" },
  { n: 6, title: "Ma journée", fa: "روز من", goal: { fr: "Dire l'heure, raconter sa journée et faire des projets.", fa: "گفتن ساعت، تعریف برنامهٔ روز و برنامه‌ریزی" }, grammar: "verbes pronominaux · faire / prendre · futur proche", vocab: "l'heure · les dates · les activités", color: "#B7791F", tint: "var(--sand)" },
  { n: 7, title: "Chez moi", fa: "خانهٔ من", goal: { fr: "Décrire son logement et parler du loyer.", fa: "توصیف خانه و حرف‌زدن از اجاره" }, grammar: "il y a / c'est · devoir / pouvoir · négations", vocab: "les pièces · les meubles · le loyer", color: "#2E7D5B", tint: "var(--sage)" },
  { n: 8, title: "En forme", fa: "سرحال", goal: { fr: "Dire où on a mal et prendre rendez-vous chez le médecin.", fa: "گفتن جای درد و گرفتن وقت پزشک" }, grammar: "avoir mal à · il faut · l'impératif (conseils)", vocab: "le corps · la santé · le sport · les émotions", color: "#D9482B", tint: "var(--rose)" },
  { n: 9, title: "En voyage", fa: "در سفر", goal: { fr: "Réserver un hôtel, parler de la météo et raconter un voyage.", fa: "رزرو هتل، حرف‌زدن از هوا و تعریف سفر" }, grammar: "passé composé · futur proche · il fait", vocab: "le voyage · l'hôtel · la météo · les saisons", color: "#1F7A8C", tint: "var(--sky)" },
  { n: 10, title: "Au travail", fa: "سر کار", goal: { fr: "Parler de son travail, de ses compétences, et préparer le DELF A1.", fa: "حرف‌زدن از کار و مهارت‌ها و آماده‌شدن برای DELF A1" }, grammar: "pouvoir / savoir / vouloir / devoir · connecteurs", vocab: "le travail · les études · les messages formels", color: "#0F766E", tint: "var(--sage)" },
];

/* ---------------- lesson types ---------------- */

export type Vocab = {
  w: string;               // word as shown (with article if any)
  a?: "le" | "la" | "l'";  // gender marker
  fa: string;
  ex: string;              // example sentence (French)
  exFa: string;
  icon: string;            // pictogram key
  c: string;               // tile colour
};

export type Exercise =
  | { kind: "choice"; q: FrFa; options: string[]; answer: number; why: string }
  | { kind: "fill"; q: FrFa; before: string; after: string; answer: string[]; why: string }
  | { kind: "build"; q: FrFa; words: string[]; answer: string; why: string };

export type Media = {
  kind: "chanson" | "série" | "podcast" | "histoire";
  kindFa: string;
  title: string;
  author: string;
  why: FrFa;
  targets: string[];
  task: FrFa[];
  url: string;
  minutes: string;
};

export const MEDIA: Media[] = [
  {
    kind: "chanson", kindFa: "آهنگ", title: "La vie en rose", author: "Édith Piaf (archive INA, 1954)",
    why: { fr: "Une voix lente et claire. On entend très bien « je » et les mots du cœur.", fa: "صدایی آرام و واضح؛ «je» و واژه‌های احساس را خیلی خوب می‌شنوی." },
    targets: ["je vois", "la vie", "rose"],
    task: [
      { fr: "Écoute le refrain : quel mot de couleur entends-tu ?", fa: "ترجیع‌بند را گوش کن: چه رنگی می‌شنوی؟" },
      { fr: "Chante « la vie en rose » avec Piaf, trois fois.", fa: "«la vie en rose» را سه بار با پیاف بخوان." },
    ],
    url: "https://www.youtube.com/watch?v=Z3Y6g4beKJc", minutes: "3 min",
  },
  {
    kind: "série", kindFa: "سریال آموزشی", title: "Extra French — épisode 1 : L'arrivée de Sam", author: "Channel 4 Learning",
    why: { fr: "Sam arrive à Paris et se présente à ses nouveaux amis, exactement comme dans la leçon.", fa: "سم به پاریس می‌رسد و خودش را به دوست‌های تازه‌اش معرفی می‌کند؛ دقیقاً مثل درس." },
    targets: ["je m'appelle", "enchanté", "tu es d'où ?"],
    task: [
      { fr: "Note les trois premières présentations : qui est qui ?", fa: "سه معرفی اول را یادداشت کن: کی، کیست؟" },
      { fr: "Sam dit « je suis américain ». Et toi, tu dis quoi ?", fa: "سم می‌گوید «je suis américain». تو چه می‌گویی؟" },
    ],
    url: "https://www.youtube.com/watch?v=tvWPDhISeaI", minutes: "25 min",
  },
  {
    kind: "podcast", kindFa: "پادکست", title: "Coffee Break French — 1:01 How are you?", author: "Radio Lingua Network",
    why: { fr: "Un premier épisode pour débutants : saluer et demander « comment allez-vous ? » pas à pas.", fa: "قسمت اول برای تازه‌کارها: سلام‌کردن و پرسیدن حال، قدم‌به‌قدم." },
    targets: ["comment allez-vous ?", "très bien", "merci"],
    task: [
      { fr: "Écoute et répète chaque phrase à voix haute, comme un perroquet.", fa: "گوش کن و هر جمله را مثل طوطی با صدای بلند تکرار کن." },
      { fr: "Quelle est la différence entre « tu » et « vous » dans l'épisode ?", fa: "در این قسمت تفاوت «tu» و «vous» چیست؟" },
    ],
    url: "https://shows.acast.com/coffeebreakfrench/episodes/season1-lesson01-coffeebreakfrench", minutes: "16 min",
  },
  {
    kind: "histoire", kindFa: "داستان شنیداری", title: "Story Listening for French beginners", author: "Alice Ayel",
    why: { fr: "Des histoires racontées lentement, avec des dessins. Parfait pour entraîner l'oreille sans traduire.", fa: "داستان‌هایی آرام با نقاشی؛ عالی برای تمرین گوش، بدون ترجمه‌کردن." },
    targets: ["il y a", "un jour", "alors"],
    task: [
      { fr: "Regarde dix minutes : qui est le personnage principal ?", fa: "ده دقیقه ببین: شخصیت اصلی کیست؟" },
      { fr: "Dessine la scène et écris trois mots français sous ton dessin.", fa: "صحنه را نقاشی کن و سه کلمهٔ فرانسوی زیرش بنویس." },
    ],
    url: "https://www.youtube.com/playlist?list=PLD0666ZhOzwjPiSIaImastnYUUBJAH9fh", minutes: "10–20 min",
  },
];

export type Lesson = {
  id: string;
  num: string;
  title: string;
  fa: string;
  minutes: number;
  objectifs: FrFa[];
  scene: FrFa;
  dialogue: { who: string; fr: string; fa: string }[];
  vocab: Vocab[];
  grammar: {
    title: FrFa;
    examples: { fr: string; fa: string; mark: string }[];
    notice: { q: FrFa; options: string[]; answer: number; why: string };
    rule: FrFa;
    table: { head: string[]; rows: string[][] };
    note?: FrFa;
    exercises: Exercise[];
  };
  phonetique: {
    title: FrFa;
    explain: FrFa;
    pairs: { hear: string; options: string[]; answer: number }[];
    repeat: string[];
  };
  listening: {
    title: FrFa;
    lines: { who: string; fr: string; fa: string }[];
    questions: { q: FrFa; options: string[]; answer: number; why: string }[];
  };
  production: {
    speak: FrFa;
    variant: FrFa;
    write: FrFa;
    checklist: FrFa[];
    model: string;
  };
  mediaIndex: number;
  bilan: { q: FrFa; options: string[]; answer: number }[];
  canDo: FrFa[];
};

const v = (w: string, fa: string, ex: string, exFa: string, icon: string, c: string, a?: Vocab["a"]): Vocab =>
  ({ w, fa, ex, exFa, icon, c, a });

export const LESSONS: Lesson[] = [
  {
    id: "1-1", num: "1.1", title: "Bonjour !", fa: "سلام‌کردن", minutes: 20,
    objectifs: [
      { fr: "Saluer quelqu'un le matin, le soir, et entre amis.", fa: "سلام‌کردن صبح، عصر و بین دوست‌ها" },
      { fr: "Dire je, tu, il, elle, nous, vous, ils, elles.", fa: "گفتن ضمیرهای je و tu و il و elle و nous و vous و ils و elles" },
      { fr: "Choisir tu pour un ami et vous pour être poli.", fa: "انتخاب tu برای دوست و vous برای ادب" },
    ],
    scene: { fr: "Le matin, à la boulangerie. Madame Leroy entre dans le magasin de Karim.", fa: "صبح، در نانوایی. خانم لُروآ وارد مغازهٔ کریم می‌شود." },
    dialogue: [
      { who: "Karim", fr: "Bonjour, madame ! Comment allez-vous aujourd'hui ?", fa: "سلام خانم! امروز چطورید؟" },
      { who: "Mme Leroy", fr: "Bonjour, Karim ! Je vais très bien, merci. Et vous ?", fa: "سلام کریم! خیلی خوبم، ممنون. شما چطور؟" },
      { who: "Sara", fr: "Bonjour ! Salut, Hugo ! Tu vas bien ?", fa: "سلام! سلام هوگو! خوبی؟" },
      { who: "Hugo", fr: "Salut, Sara ! Ça va bien, merci. Et toi ? Et Léa, elle est là ?", fa: "سلام سارا! خوبم، ممنون. تو چطوری؟ و لئا، او اینجاست؟" },
      { who: "Sara", fr: "Oui, elle est là. Et les croissants, ils sont là ?", fa: "بله، او اینجاست. و کروسان‌ها، آن‌ها اینجایند؟" },
      { who: "Karim", fr: "Oui, ils sont là ! Vous désirez ?", fa: "بله، اینجایند! چه میل دارید؟" },
      { who: "Mme Leroy", fr: "Un croissant pour nous, s'il vous plaît.", fa: "یک کروسان برای ما، لطفاً." },
      { who: "Karim", fr: "Voilà ! Bonne journée à vous !", fa: "بفرمایید! روز خوبی داشته باشید!" },
    ],
    vocab: [
      v("bonjour", "سلام، روز بخیر", "Bonjour, madame !", "سلام خانم!", "sun", "#E9B44C"),
      v("bonsoir", "عصر بخیر، شب بخیر (هنگام ورود)", "Bonsoir, monsieur !", "عصر بخیر آقا!", "moon", "#2E6E9E"),
      v("salut", "سلام (دوستانه)", "Salut, Hugo ! Ça va ?", "سلام هوگو! چطوری؟", "hand", "#E4572E"),
      v("au revoir", "خداحافظ", "Au revoir, à demain !", "خداحافظ، تا فردا!", "wave", "#0F766E"),
      v("merci", "ممنون", "Merci beaucoup !", "خیلی ممنون!", "heart", "#C9517F"),
      v("s'il vous plaît", "لطفاً", "Un café, s'il vous plaît.", "یک قهوه، لطفاً.", "please", "#7A5EA8"),
      v("madame", "خانم", "Bonjour, madame Leroy.", "سلام خانم لروآ.", "woman", "#C9517F"),
      v("monsieur", "آقا", "Merci, monsieur.", "ممنون آقا.", "man", "#2E6E9E"),
      v("le matin", "صبح", "Bonjour ! Le matin, ça va ?", "سلام! صبح، چطوری؟", "sunrise", "#E9B44C", "le"),
      v("le soir", "عصر و اول شب", "Bonsoir ! Le soir, ça va ?", "عصر بخیر! عصر، چطوری؟", "sunset", "#E4572E", "le"),
      v("la journée", "روز", "Bonne journée !", "روز خوبی داشته باشی!", "day", "#0F766E", "la"),
      v("la nuit", "شب", "Bonne nuit !", "شب بخیر!", "night", "#33414D", "la"),
      v("à demain", "تا فردا", "À demain, Karim !", "تا فردا کریم!", "calendar", "#2E7D5B"),
      v("ça va ?", "چطوری؟ / خوبی؟", "Salut ! Ça va ?", "سلام! چطوری؟", "smile", "#E4572E"),
      v("je", "من", "Je vais très bien, merci.", "خیلی خوبم، ممنون.", "person", "#FF5A4E"),
      v("tu", "تو (دوستانه)", "Tu vas bien ?", "خوبی؟", "person", "#00A676"),
      v("il / elle", "او (مذکر / مؤنث)", "Elle est là.", "او اینجاست.", "people", "#3D5AFE"),
      v("nous", "ما", "Un croissant pour nous, s'il vous plaît.", "یک کروسان برای ما، لطفاً.", "people", "#EC4899"),
      v("vous", "شما (مؤدبانه یا جمع)", "Comment allez-vous ?", "چطورید؟", "people", "#F97316"),
      v("ils / elles", "آن‌ها (مذکر / مؤنث)", "Ils sont là, les croissants !", "آن‌ها اینجایند، کروسان‌ها!", "people", "#8E5CF7"),
    ],
    grammar: {
      title: { fr: "Je, tu, il… : les pronoms", fa: "ضمیرهای فاعلی: je و tu و il…" },
      examples: [
        { fr: "Comment allez-vous, madame ?", fa: "چطورید خانم؟", mark: "vous" },
        { fr: "Un croissant, s'il vous plaît.", fa: "یک کروسان، لطفاً.", mark: "vous" },
        { fr: "Salut, Hugo ! Tu vas bien ?", fa: "سلام هوگو! خوبی؟", mark: "tu" },
        { fr: "Et toi, ça va ?", fa: "تو چطوری؟", mark: "toi" },
      ],
      notice: {
        q: { fr: "Karim dit « vous » à madame Leroy, mais Hugo dit « tu » à son ami. Pourquoi ?", fa: "کریم به خانم لروآ «vous» می‌گوید ولی هوگو به دوستش «tu». چرا؟" },
        options: ["« vous » est poli, « tu » est pour les amis", "« vous » est pour le matin, « tu » pour le soir", "« vous » est pour les femmes, « tu » pour les hommes"],
        answer: 0,
        why: "«vous» شکل مؤدبانه و رسمی است؛ «tu» برای دوست، هم‌سن و خانواده.",
      },
      rule: { fr: "On dit « vous » à une personne qu'on ne connaît pas bien, à un professeur, à un client. On dit « tu » à un ami, à un enfant, à la famille.", fa: "به کسی که خوب نمی‌شناسیم، به معلم و مشتری «vous» می‌گوییم. به دوست، بچه و خانواده «tu»." },
      table: {
        head: ["", "poli (vous)", "ami (tu)"],
        rows: [
          ["saluer", "Bonjour, madame.", "Salut !"],
          ["demander", "Comment allez-vous ?", "Tu vas bien ? / Ça va ?"],
          ["demander poliment", "S'il vous plaît", "S'il te plaît"],
          ["dire au revoir", "Au revoir, madame.", "Salut, à demain !"],
        ],
      },
      note: { fr: "Attention : « salut » dit bonjour ET au revoir, mais seulement entre amis !", fa: "دقت کن: «salut» هم سلام است هم خداحافظ، ولی فقط بین دوست‌ها!" },
      exercises: [
        { kind: "choice", q: { fr: "Tu parles à ton professeur. Tu dis…", fa: "با معلمت حرف می‌زنی. می‌گویی…" }, options: ["Salut ! Ça va ?", "Bonjour, madame. Comment allez-vous ?", "Salut, à demain !"], answer: 1, why: "با معلم رسمی حرف می‌زنیم: bonjour + vous." },
        { kind: "fill", q: { fr: "Complète avec le verbe aller.", fa: "با فعل aller کامل کن." }, before: "Comment", after: "-vous aujourd'hui ?", answer: ["allez"], why: "با vous فعل aller می‌شود allez." },
        { kind: "choice", q: { fr: "Il est 20 h. Tu entres dans un magasin. Tu dis…", fa: "ساعت ۸ شب است. وارد مغازه می‌شوی. می‌گویی…" }, options: ["Bonjour !", "Bonne nuit !", "Bonsoir !"], answer: 2, why: "عصر و اول شب هنگام ورود: bonsoir. «bonne nuit» فقط موقع خواب." },
        { kind: "build", q: { fr: "Mets les mots dans l'ordre.", fa: "کلمه‌ها را مرتب کن." }, words: ["bien", "je", "merci", "vais", "très"], answer: "Je vais très bien, merci.", why: "je + vais + très bien + merci." },
      ],
    },
    phonetique: {
      title: { fr: "Les lettres muettes à la fin des mots", fa: "حرف‌های ساکت در پایان کلمه‌ها" },
      explain: { fr: "En français, la dernière lettre est souvent muette : vou(s), salu(t), beaucou(p), plaî(t). On ne la prononce pas !", fa: "در فرانسه حرف آخر کلمه اغلب خوانده نمی‌شود: vou(s)، salu(t)، beaucou(p). تلفظش نمی‌کنیم!" },
      pairs: [
        { hear: "Bonsoir, madame !", options: ["Bonjour, madame !", "Bonsoir, madame !"], answer: 1 },
        { hear: "Merci beaucoup !", options: ["Merci !", "Merci beaucoup !"], answer: 1 },
        { hear: "À demain !", options: ["À demain !", "Au revoir !"], answer: 0 },
      ],
      repeat: ["Bonjour !", "Comment allez-vous ?", "S'il vous plaît.", "Merci beaucoup !", "Au revoir, à demain !"],
    },
    listening: {
      title: { fr: "Un message vocal de Léa", fa: "پیام صوتی لئا" },
      lines: [
        { who: "Léa", fr: "Bonjour ! C'est Léa.", fa: "سلام! لئام." },
        { who: "Léa", fr: "Je vais très bien, merci !", fa: "خیلی خوبم، ممنون!" },
        { who: "Léa", fr: "Et toi, tu vas bien ?", fa: "و تو، خوبی؟" },
        { who: "Léa", fr: "Bonne journée et à ce soir !", fa: "روز خوبی داشته باشی و تا امشب!" },
      ],
      questions: [
        { q: { fr: "Qui parle ?", fa: "چه کسی صحبت می‌کند؟" }, options: ["Karim", "Léa", "Madame Leroy"], answer: 1, why: "«C'est Léa» یعنی «لئام»." },
        { q: { fr: "Comment va Léa ?", fa: "حال لئا چطور است؟" }, options: ["Elle va très bien.", "Elle est fatiguée.", "Elle ne va pas bien."], answer: 0, why: "«Je vais très bien» = خیلی خوبم." },
        { q: { fr: "Léa dit « et toi ». « Toi », c'est…", fa: "لئا می‌گوید «et toi». یعنی…" }, options: ["un ami", "un professeur", "un croissant"], answer: 0, why: "«tu / toi» برای دوست است." },
      ],
    },
    production: {
      speak: { fr: "Joue le dialogue de la boulangerie : tu es madame Leroy, puis tu es Karim.", fa: "گفت‌وگوی نانوایی را بازی کن: اول خانم لروآ باش، بعد کریم." },
      variant: { fr: "Change un détail : c'est le soir, tu achètes un café, et tu dis bonsoir.", fa: "یک جزئیات را عوض کن: عصر است، قهوه می‌خری و می‌گویی bonsoir." },
      write: { fr: "Écris un petit message à ton professeur : salue, demande comment il va, dis merci et au revoir. (3–4 phrases)", fa: "پیام کوتاهی به معلمت بنویس: سلام کن، حالش را بپرس، تشکر و خداحافظی کن. (۳–۴ جمله)" },
      checklist: [
        { fr: "Je dis bonjour (pas salut) au professeur.", fa: "به معلم bonjour می‌گویم، نه salut." },
        { fr: "J'utilise « vous ».", fa: "از «vous» استفاده می‌کنم." },
        { fr: "Je dis merci et au revoir.", fa: "ممنون و خداحافظ می‌گویم." },
      ],
      model: "Bonjour, madame. Comment allez-vous ? Merci beaucoup pour le cours. Bonne journée et au revoir !",
    },
    mediaIndex: 0,
    bilan: [
      { q: { fr: "À un client, on dit…", fa: "به مشتری می‌گوییم…" }, options: ["Salut !", "Bonjour, monsieur.", "À demain, mon ami !"], answer: 1 },
      { q: { fr: "« Nous », c'est…", fa: "«nous» یعنی…" }, options: ["moi + toi", "un professeur", "Léa seulement"], answer: 0 },
      { q: { fr: "Le soir, quand on arrive, on dit…", fa: "عصر هنگام رسیدن می‌گوییم…" }, options: ["Bonne nuit !", "Bonsoir !", "À demain !"], answer: 1 },
    ],
    canDo: [
      { fr: "Je peux dire je, tu, il, elle, nous, vous, ils, elles.", fa: "می‌توانم ضمیرهای فاعلی را بگویم." },
      { fr: "Je peux saluer avec tu et avec vous.", fa: "می‌توانم با tu و vous سلام کنم." },
      { fr: "Je peux demander et dire comment ça va.", fa: "می‌توانم حال بپرسم و بگویم چطورم." },
      { fr: "Je peux dire merci, s'il vous plaît et au revoir.", fa: "می‌توانم ممنون، لطفاً و خداحافظ بگویم." },
    ],
  },
  {
    id: "1-2", num: "1.2", title: "Je m'appelle…", fa: "معرفی خودم", minutes: 22,
    objectifs: [
      { fr: "Dire je suis, tu es, il est… : être, toutes les formes.", fa: "گفتن همهٔ شکل‌های être: je suis و tu es و il est…" },
      { fr: "Dire je m'appelle, tu t'appelles, il s'appelle.", fa: "گفتن je m'appelle و tu t'appelles و il s'appelle" },
      { fr: "Dire « enchanté » et « bienvenue ».", fa: "گفتن «خوشبختم» و «خوش آمدی»" },
    ],
    scene: { fr: "Le premier jour du cours de français. La professeure accueille les étudiants.", fa: "روز اول کلاس فرانسه. معلم از دانشجوها استقبال می‌کند." },
    dialogue: [
      { who: "Mme Dubois", fr: "Bonjour à tous ! Je m'appelle Claire Dubois. Et vous, comment vous vous appelez ?", fa: "سلام به همه! اسم من کلر دوبواست. شما اسمتان چیست؟" },
      { who: "Sara", fr: "Bonjour, madame. Je m'appelle Sara. Je suis étudiante.", fa: "سلام خانم. اسم من ساراست. دانشجوام." },
      { who: "Mme Dubois", fr: "Enchantée, Sara ! Et toi, comment tu t'appelles ?", fa: "خوشبختم سارا! و تو، اسمت چیست؟" },
      { who: "Hugo", fr: "Moi, c'est Hugo. Je suis étudiant.", fa: "من هوگوام. دانشجوام." },
      { who: "Sara", fr: "Enchantée, Hugo ! Tu es nouveau ici ?", fa: "خوشبختم هوگو! تازه آمده‌ای اینجا؟" },
      { who: "Hugo", fr: "Oui, je suis nouveau. Et elle, elle s'appelle Léa. Elle est étudiante aussi.", fa: "بله، تازه آمده‌ام. و او، اسمش لئاست. او هم دانشجوست." },
      { who: "Mme Dubois", fr: "Bienvenue ! Vous êtes prêts ?", fa: "خوش آمدید! آماده‌اید؟" },
      { who: "Sara", fr: "Oui, nous sommes prêts ! Ils sont là, Léa et Noah.", fa: "بله، آماده‌ایم! آن‌ها اینجایند، لئا و نوآ." },
    ],
    vocab: [
      v("s'appeler", "نامیده‌شدن، اسم کسی بودن", "Je m'appelle Sara.", "اسم من ساراست.", "tag", "#0F766E"),
      v("le prénom", "اسم کوچک", "Mon prénom, c'est Sara.", "اسم کوچکم ساراست.", "tag", "#E4572E", "le"),
      v("le nom", "نام خانوادگی", "Mon nom, c'est Ahmadi.", "نام خانوادگی‌ام احمدی است.", "card", "#2E6E9E", "le"),
      v("enchanté(e)", "خوشبختم (از آشنایی)", "Enchantée, Hugo !", "خوشبختم هوگو!", "smile", "#C9517F"),
      v("bienvenue", "خوش آمدی", "Bienvenue à Paris !", "به پاریس خوش آمدی!", "door", "#2E7D5B"),
      v("le cours", "کلاس، درس", "C'est mon premier cours.", "اولین کلاسم است.", "book", "#7A5EA8", "le"),
      v("l'étudiant", "دانشجو (مذکر)", "Hugo est étudiant.", "هوگو دانشجوست.", "student", "#2E6E9E", "l'"),
      v("l'étudiante", "دانشجو (مؤنث)", "Sara est étudiante.", "سارا دانشجوست.", "student", "#C9517F", "l'"),
      v("le professeur", "معلم، استاد", "Madame Dubois est professeure.", "خانم دوبوا معلم است.", "teacher", "#0F766E", "le"),
      v("nouveau / nouvelle", "تازه، جدید", "Tu es nouvelle ici ?", "تازه آمده‌ای اینجا؟", "spark", "#E9B44C"),
      v("timide", "خجالتی", "Je suis un peu timide.", "یک کم خجالتی‌ام.", "shy", "#E4572E"),
      v("gentil / gentille", "مهربان", "Tout le monde est gentil.", "همه مهربان‌اند.", "heart", "#C9517F"),
      v("premier / première", "اولین", "C'est mon premier jour.", "اولین روزم است.", "flag", "#E9B44C"),
      v("tout le monde", "همه", "Bonjour à tout le monde !", "سلام به همه!", "people", "#2E7D5B"),
      v("être", "بودن", "Je suis étudiante.", "دانشجوام.", "check", "#FF5A4E"),
      v("prêt / prête", "آماده", "Vous êtes prêts ?", "آماده‌اید؟", "flag", "#00A676"),
    ],
    grammar: {
      title: { fr: "Être et s'appeler", fa: "فعل‌های être و s'appeler" },
      examples: [
        { fr: "Je m'appelle Sara.", fa: "اسم من ساراست.", mark: "je m'appelle" },
        { fr: "Comment tu t'appelles ?", fa: "اسمت چیست؟", mark: "tu t'appelles" },
        { fr: "Je suis étudiant.", fa: "دانشجوام.", mark: "je suis" },
        { fr: "Tu es nouvelle ici ?", fa: "تازه آمده‌ای اینجا؟", mark: "tu es" },
      ],
      notice: {
        q: { fr: "« Je m'appelle », « tu t'appelles » : qu'est-ce qui change ?", fa: "در «je m'appelle» و «tu t'appelles» چه چیزی عوض می‌شود؟" },
        options: ["Le petit mot avant le verbe : me → te", "Le prénom", "Rien, c'est pareil"],
        answer: 0,
        why: "با je می‌گوییم m' و با tu می‌گوییم t'. پایان فعل هم با tu یک s می‌گیرد که خوانده نمی‌شود.",
      },
      rule: { fr: "Pour dire son prénom : je m'appelle…, tu t'appelles…, il/elle s'appelle…. Pour dire qui on est : je suis…, tu es…, il/elle est….", fa: "برای اسم: je m'appelle…، tu t'appelles…، il/elle s'appelle…. برای اینکه کی هستیم: je suis…، tu es…، il/elle est…." },
      table: {
        head: ["", "s'appeler", "être"],
        rows: [
          ["je", "je m'appelle", "je suis"],
          ["tu", "tu t'appelles", "tu es"],
          ["il / elle", "il/elle s'appelle", "il/elle est"],
          ["nous", "nous nous appelons", "nous sommes"],
          ["vous", "vous vous appelez", "vous êtes"],
          ["ils / elles", "ils/elles s'appellent", "ils/elles sont"],
        ],
      },
      note: { fr: "« Moi, c'est Hugo » est très naturel pour se présenter entre amis.", fa: "«Moi, c'est Hugo» برای معرفی بین دوست‌ها خیلی طبیعی است." },
      exercises: [
        { kind: "fill", q: { fr: "Complète.", fa: "کامل کن." }, before: "Je", after: "Sara.", answer: ["m'appelle", "m’appelle"], why: "je m'appelle + اسم." },
        { kind: "choice", q: { fr: "À ton professeur, tu demandes…", fa: "از معلمت می‌پرسی…" }, options: ["Comment tu t'appelles ?", "Comment vous vous appelez ?", "Tu t'appelles comment, madame ?"], answer: 1, why: "با معلم: vous vous appelez." },
        { kind: "fill", q: { fr: "Complète avec être.", fa: "با être کامل کن." }, before: "Hugo", after: "étudiant.", answer: ["est"], why: "il/elle + est." },
        { kind: "build", q: { fr: "Mets les mots dans l'ordre.", fa: "کلمه‌ها را مرتب کن." }, words: ["nouvelle", "je", "ici", "suis"], answer: "Je suis nouvelle ici.", why: "je suis + صفت + ici." },
      ],
    },
    phonetique: {
      title: { fr: "La liaison : vous‿êtes", fa: "اتصال صداها: liaison" },
      explain: { fr: "Quand un mot finit par -s et le mot suivant commence par une voyelle, on les relie : vous‿êtes [vou-zêt], nous‿avons. Le s devient un son [z].", fa: "وقتی کلمه‌ای به s ختم شود و کلمهٔ بعد با حرف صدادار شروع شود، به هم وصل می‌شوند و s صدای «ز» می‌دهد: vous‿êtes." },
      pairs: [
        { hear: "Vous êtes étudiant ?", options: ["Vous êtes étudiant ?", "Vous aimez étudiant ?"], answer: 0 },
        { hear: "Nous sommes amis.", options: ["Nous sommes amis.", "Nous avons amis."], answer: 0 },
        { hear: "Tu es nouvelle ?", options: ["Tu es nouvelle ?", "Tu as nouvelle ?"], answer: 0 },
      ],
      repeat: ["Je m'appelle Sara.", "Comment tu t'appelles ?", "Vous êtes professeure ?", "Nous sommes étudiants.", "Enchanté !"],
    },
    listening: {
      title: { fr: "La présentation de Noah", fa: "معرفی نوآ" },
      lines: [
        { who: "Noah", fr: "Salut ! Moi, c'est Noah.", fa: "سلام! من نوآام." },
        { who: "Noah", fr: "Je suis étudiant en histoire.", fa: "دانشجوی تاریخ‌ام." },
        { who: "Noah", fr: "C'est mon premier cours de français.", fa: "اولین کلاس فرانسه‌ام است." },
        { who: "Noah", fr: "Je suis un peu timide, mais tout le monde est gentil ici !", fa: "یک کم خجالتی‌ام، ولی اینجا همه مهربان‌اند!" },
      ],
      questions: [
        { q: { fr: "Comment s'appelle le garçon ?", fa: "اسم پسر چیست؟" }, options: ["Hugo", "Noah", "Karim"], answer: 1, why: "«Moi, c'est Noah»." },
        { q: { fr: "Noah est étudiant en…", fa: "نوآ دانشجوی چه رشته‌ای است؟" }, options: ["musique", "histoire", "français"], answer: 1, why: "«étudiant en histoire» = دانشجوی تاریخ." },
        { q: { fr: "Noah est…", fa: "نوآ چطور است؟" }, options: ["un peu timide", "très fatigué", "nouveau professeur"], answer: 0, why: "«Je suis un peu timide»." },
      ],
    },
    production: {
      speak: { fr: "Présente-toi en quatre phrases : prénom, « je suis… », un mot sur toi, « enchanté ».", fa: "خودت را در چهار جمله معرفی کن: اسم، «je suis…»، یک نکته دربارهٔ خودت، «enchanté»." },
      variant: { fr: "Présente maintenant un ami imaginaire : « Il s'appelle… Il est… »", fa: "حالا یک دوست خیالی را معرفی کن: «Il s'appelle… Il est…»" },
      write: { fr: "Écris ta fiche pour le cours : prénom, nom, « je suis… », et une phrase libre.", fa: "فرم کلاس را بنویس: اسم، نام خانوادگی، «je suis…» و یک جملهٔ آزاد." },
      checklist: [
        { fr: "Je commence par « je m'appelle ».", fa: "با «je m'appelle» شروع می‌کنم." },
        { fr: "J'utilise « je suis » + un mot (étudiant, timide…).", fa: "«je suis» + یک کلمه به کار می‌برم." },
        { fr: "Je termine par une phrase gentille.", fa: "با جمله‌ای مهربان تمام می‌کنم." },
      ],
      model: "Bonjour ! Je m'appelle Sara Ahmadi. Je suis étudiante. C'est mon premier cours et je suis très contente. Enchantée !",
    },
    mediaIndex: 1,
    bilan: [
      { q: { fr: "« Comment tu t'appelles ? » — la bonne réponse :", fa: "جواب درست کدام است؟" }, options: ["Je vais bien.", "Je m'appelle Hugo.", "Je suis de Lyon."], answer: 1 },
      { q: { fr: "Elle ___ professeure.", fa: "جای خالی کدام است؟" }, options: ["suis", "es", "est"], answer: 2 },
      { q: { fr: "Quand on rencontre quelqu'un, on dit…", fa: "وقتی با کسی آشنا می‌شویم می‌گوییم…" }, options: ["Enchanté !", "À demain !", "S'il vous plaît !"], answer: 0 },
    ],
    canDo: [
      { fr: "Je peux dire mon prénom et demander un prénom.", fa: "می‌توانم اسمم را بگویم و اسم بپرسم." },
      { fr: "Je peux présenter une personne.", fa: "می‌توانم یک نفر را معرفی کنم." },
      { fr: "Je peux dire être et s'appeler avec tous les pronoms.", fa: "می‌توانم être و s'appeler را با همهٔ ضمیرها بگویم." },
    ],
  },
  {
    id: "1-3", num: "1.3", title: "Tu es d'où ?", fa: "ملیت و شغل", minutes: 24,
    objectifs: [
      { fr: "Dire sa nationalité et sa ville.", fa: "گفتن ملیت و شهر خود" },
      { fr: "Dire sa profession et demander celle des autres.", fa: "گفتن شغل خود و پرسیدن شغل دیگران" },
      { fr: "Utiliser en, au et à devant les pays et les villes.", fa: "به‌کاربردن en، au و à قبل از کشورها و شهرها" },
    ],
    scene: { fr: "La pause café, après le cours. Sara, Hugo et Aïcha parlent de leurs pays.", fa: "استراحت قهوه بعد از کلاس. سارا، هوگو و عایشه از کشورشان حرف می‌زنند." },
    dialogue: [
      { who: "Hugo", fr: "Sara, tu es d'où ?", fa: "سارا، اهل کجایی؟" },
      { who: "Sara", fr: "Je suis iranienne. Je viens de Téhéran.", fa: "ایرانی‌ام. از تهران آمده‌ام." },
      { who: "Hugo", fr: "Ah, l'Iran ! Et toi, Aïcha ?", fa: "آه، ایران! و تو عایشه؟" },
      { who: "Aïcha", fr: "Moi, je suis sénégalaise. J'habite à Dakar, mais je suis à Paris pour le travail.", fa: "من سنگالی‌ام. در داکار زندگی می‌کنم، ولی برای کار در پاریسم." },
      { who: "Sara", fr: "Tu es professeure, Aïcha ?", fa: "عایشه، تو معلمی؟" },
      { who: "Aïcha", fr: "Non, je suis médecin. Et toi, Hugo, tu fais quoi ?", fa: "نه، پزشکم. و تو هوگو، چه کار می‌کنی؟" },
      { who: "Hugo", fr: "Je suis étudiant en musique. Je suis français, de Lyon.", fa: "دانشجوی موسیقی‌ام. فرانسوی‌ام، اهل لیون." },
      { who: "Sara", fr: "Moi, je suis architecte. J'adore Paris !", fa: "من معمارم. عاشق پاریسم!" },
      { who: "Hugo", fr: "Vous êtes contentes, les filles ?", fa: "دخترها، خوشحالید؟" },
      { who: "Sara", fr: "Oui, très contentes !", fa: "بله، خیلی خوشحالیم!" },
    ],
    vocab: [
      v("le pays", "کشور", "L'Iran est un grand pays.", "ایران کشور بزرگی است.", "globe", "#0F766E", "le"),
      v("la ville", "شهر", "Téhéran est une grande ville.", "تهران شهر بزرگی است.", "city", "#2E6E9E", "la"),
      v("iranien / iranienne", "ایرانی", "Je suis iranienne.", "ایرانی‌ام.", "flag", "#2E7D5B"),
      v("français / française", "فرانسوی", "Hugo est français.", "هوگو فرانسوی است.", "flag", "#2E6E9E"),
      v("sénégalais / sénégalaise", "سنگالی", "Aïcha est sénégalaise.", "عایشه سنگالی است.", "flag", "#E9B44C"),
      v("habiter", "زندگی‌کردن، ساکن بودن", "J'habite à Dakar.", "در داکار زندگی می‌کنم.", "house", "#E4572E"),
      v("venir de", "اهل جایی بودن، از جایی آمدن", "Je viens de Téhéran.", "اهل تهرانم.", "pin", "#C9517F"),
      v("le médecin", "پزشک", "Aïcha est médecin.", "عایشه پزشک است.", "doctor", "#0F766E", "le"),
      v("l'architecte", "معمار", "Sara est architecte.", "سارا معمار است.", "building", "#7A5EA8", "l'"),
      v("le musicien / la musicienne", "نوازنده، موسیقی‌دان", "Hugo est musicien.", "هوگو موسیقی‌دان است.", "music", "#C9517F", "le"),
      v("le travail", "کار", "Je suis à Paris pour le travail.", "برای کار در پاریسم.", "briefcase", "#33414D", "le"),
      v("adorer", "عاشق چیزی بودن، خیلی دوست‌داشتن", "J'adore Paris !", "عاشق پاریسم!", "heart", "#E4572E"),
      v("mais", "ولی، اما", "Je suis timide, mais gentille.", "خجالتی‌ام، ولی مهربانم.", "swap", "#E9B44C"),
      v("faire", "انجام‌دادن؛ «tu fais quoi ?» یعنی چه کار می‌کنی؟", "Tu fais quoi dans la vie ?", "در زندگی چه کار می‌کنی؟ (شغلت چیست؟)", "tools", "#2E7D5B"),
      v("masculin / féminin", "مذکر / مؤنث", "Iranien est masculin, iranienne est féminin.", "iranien مذکر است، iranienne مؤنث.", "swap", "#3D5AFE"),
      v("la nationalité", "ملیت", "Ma nationalité, c'est iranienne.", "ملیتم ایرانی است.", "globe", "#00A676", "la"),
      v("la profession", "شغل، حرفه", "Ma profession, c'est architecte.", "شغلم معماری است.", "briefcase", "#F97316", "la"),
      v("content / contente", "خوشحال", "Nous sommes contentes !", "خوشحالیم!", "smile", "#EC4899"),
    ],
    grammar: {
      title: { fr: "Masculin, féminin : ça s'accorde", fa: "مذکر و مؤنث: هماهنگی" },
      examples: [
        { fr: "Je suis iranienne.", fa: "ایرانی‌ام.", mark: "suis iranienne" },
        { fr: "Aïcha est médecin.", fa: "عایشه پزشک است.", mark: "est médecin" },
        { fr: "J'habite à Dakar, au Sénégal.", fa: "در داکار، در سنگال زندگی می‌کنم.", mark: "à / au" },
        { fr: "Je viens d'Iran, de Téhéran.", fa: "اهل ایرانم، اهل تهران.", mark: "de" },
      ],
      notice: {
        q: { fr: "« Elle est médecin », pas « elle est une médecin ». Pourquoi ?", fa: "چرا «elle est médecin» و نه «elle est une médecin»؟" },
        options: ["Après être, pas d'article pour la profession", "Médecin est toujours pluriel", "On dit « une » seulement le matin"],
        answer: 0,
        why: "بعد از être برای شغل و ملیت حرف تعریف نمی‌آید: je suis architecte.",
      },
      rule: { fr: "Être + nationalité ou profession, sans article : je suis français, elle est médecin. Pour les lieux : à + ville (à Paris), en + pays féminin (en France), en + pays qui commence par une voyelle (en Iran : l'Iran est masculin, mais on dit en Iran), au + pays masculin (au Sénégal, au Japon).", fa: "être + ملیت یا شغل، بدون حرف تعریف. برای مکان: à + شهر، en + کشور مؤنث (en France)، en + کشوری که با حرف صدادار شروع می‌شود (en Iran؛ ایران مذکر است ولی en Iran می‌گوییم)، au + کشور مذکر (au Sénégal)." },
      table: {
        head: ["lieu", "exemple", "phrase"],
        rows: [
          ["ville → à", "Paris, Téhéran, Dakar", "J'habite à Paris."],
          ["pays féminin → en", "la France, la Belgique", "Je suis en France."],
          ["pays en voyelle → en", "l'Iran (masculin), l'Italie", "J'habite en Iran."],
          ["pays masculin → au", "le Sénégal, le Japon, le Canada", "Elle travaille au Sénégal."],
          ["origine → de", "de Téhéran, d'Iran", "Je viens de Lyon."],
        ],
      },
      note: { fr: "Le féminin ajoute souvent un -e et on entend la dernière lettre : iranien → iranienne, français → française.", fa: "مؤنث اغلب یک e می‌گیرد و حرف آخر شنیده می‌شود: iranien → iranienne." },
      exercises: [
        { kind: "choice", q: { fr: "Sara est architecte. Elle est…", fa: "سارا معمار است. او…" }, options: ["une architecte", "architecte", "l'architecte"], answer: 1, why: "بعد از être حرف تعریف نمی‌آید." },
        { kind: "fill", q: { fr: "Complète avec en, au ou à.", fa: "با en، au یا à کامل کن." }, before: "Aïcha habite", after: "Dakar.", answer: ["à"], why: "قبل از شهر: à." },
        { kind: "fill", q: { fr: "Complète avec en, au ou à.", fa: "با en، au یا à کامل کن." }, before: "Hugo est", after: "France.", answer: ["en"], why: "la France مؤنث است: en France." },
        { kind: "build", q: { fr: "Mets les mots dans l'ordre.", fa: "کلمه‌ها را مرتب کن." }, words: ["de", "je", "Téhéran", "viens"], answer: "Je viens de Téhéran.", why: "je viens de + شهر." },
      ],
    },
    phonetique: {
      title: { fr: "Masculin / féminin : on entend la fin", fa: "مذکر و مؤنث: پایان کلمه شنیده می‌شود" },
      explain: { fr: "Au masculin, la dernière lettre est souvent muette : françai(s), iranien. Au féminin, on l'entend : française [fran-sèz], iranienne. Écoute bien la fin du mot !", fa: "در مذکر حرف آخر اغلب ساکت است؛ در مؤنث شنیده می‌شود. به پایان کلمه خوب گوش کن!" },
      pairs: [
        { hear: "Elle est française.", options: ["Il est français.", "Elle est française."], answer: 1 },
        { hear: "Il est iranien.", options: ["Il est iranien.", "Elle est iranienne."], answer: 0 },
        { hear: "Elle est étudiante.", options: ["Il est étudiant.", "Elle est étudiante."], answer: 1 },
      ],
      repeat: ["Je suis iranienne.", "Il est français.", "Elle est sénégalaise.", "Tu es étudiante ?", "Nous sommes étudiants."],
    },
    listening: {
      title: { fr: "Yuki se présente", fa: "یوکی خودش را معرفی می‌کند" },
      lines: [
        { who: "Yuki", fr: "Bonjour ! Je m'appelle Yuki.", fa: "سلام! اسمم یوکی است." },
        { who: "Yuki", fr: "Je suis japonaise. J'habite à Kyoto, au Japon.", fa: "ژاپنی‌ام. در کیوتو، در ژاپن زندگی می‌کنم." },
        { who: "Yuki", fr: "Je suis architecte et j'adore la musique française.", fa: "معمارم و عاشق موسیقی فرانسوی‌ام." },
        { who: "Yuki", fr: "Je suis à Paris pour le travail.", fa: "برای کار در پاریسم." },
      ],
      questions: [
        { q: { fr: "Yuki est de quel pays ?", fa: "یوکی اهل کدام کشور است؟" }, options: ["La France", "Le Japon", "Le Sénégal"], answer: 1, why: "«Je suis japonaise… au Japon»." },
        { q: { fr: "Quelle est sa profession ?", fa: "شغلش چیست؟" }, options: ["Médecin", "Professeure", "Architecte"], answer: 2, why: "«Je suis architecte»." },
        { q: { fr: "Pourquoi est-elle à Paris ?", fa: "چرا در پاریس است؟" }, options: ["Pour le travail", "Pour les vacances", "Pour le cours de musique"], answer: 0, why: "«pour le travail» = برای کار." },
      ],
    },
    production: {
      speak: { fr: "Interviewe un partenaire imaginaire : « Tu es d'où ? Tu habites où ? Tu fais quoi ? » Puis réponds pour toi.", fa: "از یک هم‌صحبت خیالی مصاحبه بگیر: «Tu es d'où ? Tu habites où ? Tu fais quoi ?» بعد برای خودت جواب بده." },
      variant: { fr: "Change de personnage : tu es médecin à Dakar, puis étudiant à Montréal.", fa: "شخصیت را عوض کن: پزشک در داکار باش، بعد دانشجو در مونترال." },
      write: { fr: "Écris la carte de présentation d'un ami : prénom, nationalité, ville, profession. (4 phrases)", fa: "کارت معرفی یک دوست را بنویس: اسم، ملیت، شهر، شغل. (۴ جمله)" },
      checklist: [
        { fr: "Être + nationalité, sans article.", fa: "être + ملیت، بدون حرف تعریف." },
        { fr: "À + ville, en/au + pays.", fa: "à + شهر، en/au + کشور." },
        { fr: "Être + profession, sans article.", fa: "être + شغل، بدون حرف تعریف." },
      ],
      model: "C'est Aïcha. Elle est sénégalaise. Elle habite à Dakar, au Sénégal. Elle est médecin et elle adore son travail.",
    },
    mediaIndex: 2,
    bilan: [
      { q: { fr: "« Tu es d'où ? » — la bonne réponse :", fa: "جواب درست کدام است؟" }, options: ["Je suis médecin.", "Je viens de Téhéran.", "J'ai vingt-six ans."], answer: 1 },
      { q: { fr: "Il habite ___ Japon.", fa: "جای خالی کدام است؟" }, options: ["à", "en", "au"], answer: 2 },
      { q: { fr: "Elle est ___ .", fa: "جای خالی کدام است؟" }, options: ["une professeure", "professeure", "la professeure"], answer: 1 },
    ],
    canDo: [
      { fr: "Je peux dire ma nationalité et ma ville.", fa: "می‌توانم ملیت و شهرم را بگویم." },
      { fr: "Je peux dire ma profession.", fa: "می‌توانم شغلم را بگویم." },
      { fr: "Je peux utiliser en, au et à.", fa: "می‌توانم en، au و à را به کار ببرم." },
    ],
  },
  {
    id: "1-4", num: "1.4", title: "On échange nos numéros ?", fa: "سن و شماره تماس", minutes: 24,
    objectifs: [
      { fr: "Dire son âge avec avoir et demander l'âge.", fa: "گفتن سن با avoir و پرسیدن سن" },
      { fr: "Dire les nombres de 21 à 100.", fa: "گفتن عددهای ۲۱ تا ۱۰۰" },
      { fr: "Donner son numéro de téléphone et son adresse e-mail.", fa: "دادن شماره تلفن و ایمیل" },
    ],
    scene: { fr: "À la fin du cours, Hugo et Sara échangent leurs numéros pour travailler ensemble.", fa: "پایان کلاس، هوگو و سارا شماره‌هایشان را ردوبدل می‌کنند تا با هم تمرین کنند." },
    dialogue: [
      { who: "Hugo", fr: "Sara, tu as quel âge ?", fa: "سارا، چند سالته؟" },
      { who: "Sara", fr: "J'ai vingt-six ans. Et toi ?", fa: "بیست‌وشش سالمه. تو چطور؟" },
      { who: "Hugo", fr: "Moi, j'ai vingt-trois ans. On échange nos numéros ?", fa: "من بیست‌وسه سالمه. شماره‌هامون رو ردوبدل کنیم؟" },
      { who: "Sara", fr: "Oui, avec plaisir ! Mon numéro, c'est le zéro six, douze, trente-quatre, cinquante-six, soixante-dix-huit.", fa: "بله، با کمال میل! شماره‌ام: صفر شش، دوازده، سی‌وچهار، پنجاه‌وشش، هفتادوهشت." },
      { who: "Hugo", fr: "Zéro six, douze, trente-quatre… C'est noté ! Tu as une adresse e-mail ?", fa: "صفر شش، دوازده، سی‌وچهار… یادداشت شد! آدرس ایمیل داری؟" },
      { who: "Sara", fr: "Oui ! sara point teheran arobase gmail point com.", fa: "بله! سارا نقطه تهران ات جیمیل نقطه کام." },
      { who: "Hugo", fr: "Merci ! Je t'envoie un message ce soir. Tu as des questions ?", fa: "ممنون! امشب بهت پیام می‌دم. سؤال داری؟" },
      { who: "Sara", fr: "Non, merci. Les questions, c'est pour demain. À ce soir, Hugo !", fa: "نه، ممنون. سؤال‌ها برای فرداست. تا امشب هوگو!" },
    ],
    vocab: [
      v("l'âge", "سن", "Tu as quel âge ?", "چند سالته؟", "cake", "#E4572E", "l'"),
      v("ans", "سال (برای سن)", "J'ai vingt-six ans.", "بیست‌وشش سالمه.", "calendar", "#E9B44C"),
      v("quel / quelle", "چه، کدام", "Quel âge tu as ?", "چند سالته؟", "question", "#7A5EA8"),
      v("le numéro", "شماره", "Mon numéro, c'est le zéro six…", "شماره‌ام صفر شش است…", "hash", "#0F766E", "le"),
      v("le téléphone", "تلفن", "Ton numéro de téléphone ?", "شماره تلفنت؟", "phone", "#2E6E9E", "le"),
      v("l'adresse", "نشانی، آدرس", "Ton adresse e-mail ?", "آدرس ایمیلت؟", "mail", "#C9517F", "l'"),
      v("échanger", "ردوبدل‌کردن", "On échange nos numéros ?", "شماره‌هامون رو ردوبدل کنیم؟", "swap", "#2E7D5B"),
      v("avec plaisir", "با کمال میل", "Oui, avec plaisir !", "بله، با کمال میل!", "smile", "#E4572E"),
      v("noter", "یادداشت‌کردن", "C'est noté !", "یادداشت شد!", "pen", "#33414D"),
      v("envoyer", "فرستادن", "Je t'envoie un message.", "بهت پیام می‌فرستم.", "send", "#2E6E9E"),
      v("le message", "پیام", "Un message ce soir.", "امشب یک پیام.", "chat", "#0F766E", "le"),
      v("ce soir", "امشب", "À ce soir !", "تا امشب!", "moon", "#33414D"),
      v("d'accord", "باشه، موافقم", "D'accord, à demain !", "باشه، تا فردا!", "check", "#2E7D5B"),
      v("vingt / trente / quarante", "بیست / سی / چهل", "Vingt, trente, quarante…", "بیست، سی، چهل…", "numbers", "#E9B44C"),
      v("le / la / les", "حرف تعریف معین (آن)", "Les questions, c'est pour demain.", "سؤال‌ها برای فرداست.", "tag", "#3D5AFE"),
      v("un / une / des", "حرف تعریف نامعین (یک / چند)", "Tu as une adresse e-mail ?", "آدرس ایمیل داری؟", "tag", "#EC4899"),
      v("avoir", "داشتن", "J'ai vingt-six ans.", "بیست‌وشش سالمه.", "heart", "#00A676"),
      v("la question", "سؤال", "Tu as des questions ?", "سؤال داری؟", "question", "#F97316", "la"),
    ],
    grammar: {
      title: { fr: "Le, la, un, une… et avoir", fa: "حرف‌های تعریف و فعل avoir" },
      examples: [
        { fr: "J'ai vingt-six ans.", fa: "بیست‌وشش سالمه.", mark: "j'ai" },
        { fr: "Tu as quel âge ?", fa: "چند سالته؟", mark: "tu as" },
        { fr: "Il a trente ans.", fa: "او سی سالش است.", mark: "il a" },
        { fr: "Je n'ai pas ton numéro.", fa: "شماره‌ات را ندارم.", mark: "ne…pas" },
      ],
      notice: {
        q: { fr: "En français, pour l'âge on dit « j'ai 26 ans », pas « je suis 26 ans ». Le verbe est…", fa: "در فرانسه برای سن می‌گوییم «j'ai 26 ans» نه «je suis». فعل کدام است؟" },
        options: ["être", "avoir", "s'appeler"],
        answer: 1,
        why: "سن با avoir گفته می‌شود: j'ai vingt-six ans (مثل «دارم»).",
      },
      rule: { fr: "Avoir : j'ai, tu as, il/elle a, nous avons, vous avez, ils/elles ont. L'âge : j'ai + nombre + ans. La négation entoure le verbe : je n'ai pas, je ne suis pas.", fa: "avoir: j'ai, tu as, il/elle a… سن: j'ai + عدد + ans. نفی دور فعل می‌نشیند: je n'ai pas." },
      table: {
        head: ["nombre", "en français", "nombre", "en français"],
        rows: [
          ["21", "vingt et un", "60", "soixante"],
          ["30", "trente", "70", "soixante-dix"],
          ["40", "quarante", "80", "quatre-vingts"],
          ["50", "cinquante", "90 / 100", "quatre-vingt-dix / cent"],
        ],
      },
      note: { fr: "70 = 60+10 (soixante-dix), 80 = 4×20 (quatre-vingts), 90 = 4×20+10. C'est des mathématiques !", fa: "۷۰ یعنی ۶۰+۱۰، ۸۰ یعنی ۴×۲۰، ۹۰ یعنی ۴×۲۰+۱۰. ریاضی است!" },
      exercises: [
        { kind: "fill", q: { fr: "Complète avec avoir.", fa: "با avoir کامل کن." }, before: "Tu", after: "quel âge ?", answer: ["as"], why: "tu as." },
        { kind: "choice", q: { fr: "« J'ai 26 ans » s'écrit…", fa: "«۲۶ سالمه» چطور نوشته می‌شود؟" }, options: ["J'ai vingt-six ans.", "J'ai soixante-deux ans.", "J'ai seize ans."], answer: 0, why: "vingt-six = ۲۶." },
        { kind: "fill", q: { fr: "Complète la négation.", fa: "نفی را کامل کن." }, before: "Je n'ai", after: "ton numéro.", answer: ["pas"], why: "ne…pas دور فعل: je n'ai pas." },
        { kind: "build", q: { fr: "Mets les mots dans l'ordre.", fa: "کلمه‌ها را مرتب کن." }, words: ["numéros", "on", "nos", "échange"], answer: "On échange nos numéros.", why: "on échange nos numéros." },
      ],
    },
    phonetique: {
      title: { fr: "Les nombres : six, dix, soixante", fa: "عددها: six، dix، soixante" },
      explain: { fr: "Attention aux nombres voisins : six [sis] / dix [dis], seize [sèz] / soixante [swa-sant], vingt [vin] avec un son nasal. Écoute et choisis le bon nombre.", fa: "مراقب عددهای شبیه هم باش: six و dix، seize و soixante. گوش کن و عدد درست را انتخاب کن." },
      pairs: [
        { hear: "J'ai vingt-six ans.", options: ["J'ai vingt-six ans. (26)", "J'ai trente-six ans. (36)"], answer: 0 },
        { hear: "Zéro six, douze…", options: ["06 12…", "06 20…"], answer: 0 },
        { hear: "Soixante-dix-huit", options: ["68", "78"], answer: 1 },
      ],
      repeat: ["J'ai vingt-six ans.", "Tu as quel âge ?", "Zéro six, douze, trente-quatre.", "Soixante-dix, quatre-vingts, quatre-vingt-dix.", "Avec plaisir !"],
    },
    listening: {
      title: { fr: "Le répondeur de Karim", fa: "پیام‌گیر کریم" },
      lines: [
        { who: "Karim", fr: "Bonjour, c'est Karim, de la boulangerie.", fa: "سلام، کریمم، از نانوایی." },
        { who: "Karim", fr: "J'ai quarante-deux ans.", fa: "چهل‌ودو سالمه." },
        { who: "Karim", fr: "Mon numéro : zéro sept, cinquante, soixante-trois, vingt et un, quatre-vingt-dix.", fa: "شماره‌ام: صفر هفت، پنجاه، شصت‌وسه، بیست‌ویک، نود." },
        { who: "Karim", fr: "Envoyez-moi un message, merci !", fa: "به من پیام بفرستید، ممنون!" },
      ],
      questions: [
        { q: { fr: "Quel âge a Karim ?", fa: "کریم چند سالش است؟" }, options: ["32 ans", "42 ans", "52 ans"], answer: 1, why: "quarante-deux = ۴۲." },
        { q: { fr: "Le numéro commence par…", fa: "شماره با چه شروع می‌شود؟" }, options: ["06 50…", "07 50…", "07 15…"], answer: 1, why: "«zéro sept, cinquante» = 07 50." },
        { q: { fr: "Karim demande…", fa: "کریم چه می‌خواهد؟" }, options: ["Un croissant", "Un message", "Un café"], answer: 1, why: "«Envoyez-moi un message»." },
      ],
    },
    production: {
      speak: { fr: "Échange les numéros avec un partenaire imaginaire : âge, numéro, e-mail. Dis les nombres lentement, deux par deux.", fa: "با هم‌صحبت خیالی شماره ردوبدل کن: سن، شماره، ایمیل. عددها را آرام و دوتا‌دوتا بگو." },
      variant: { fr: "Tu es à la réception d'un hôtel : donne ton nom, ton âge et ton numéro, avec « vous ».", fa: "در پذیرش هتلی: اسم، سن و شماره‌ات را با «vous» بگو." },
      write: { fr: "Remplis ta fiche de contact et écris un premier message à Hugo. (fiche + 3 phrases)", fa: "فرم تماس را پر کن و اولین پیام را به هوگو بنویس. (فرم + ۳ جمله)" },
      checklist: [
        { fr: "J'ai + nombre + ans.", fa: "j'ai + عدد + ans." },
        { fr: "Je dis le numéro deux chiffres par deux chiffres.", fa: "شماره را دو رقم دو رقم می‌گویم." },
        { fr: "Je dis « point » et « arobase » pour l'e-mail.", fa: "برای ایمیل «point» و «arobase» می‌گویم." },
      ],
      model: "Prénom : Sara. Âge : vingt-six ans. Téléphone : zéro six, douze, trente-quatre, cinquante-six, soixante-dix-huit. Salut Hugo ! C'est Sara. On travaille ensemble ce soir ? À ce soir !",
    },
    mediaIndex: 3,
    bilan: [
      { q: { fr: "« Tu as quel âge ? » — la bonne réponse :", fa: "جواب درست کدام است؟" }, options: ["Je suis vingt-trois ans.", "J'ai vingt-trois ans.", "Je m'appelle vingt-trois."], answer: 1 },
      { q: { fr: "80 se dit…", fa: "۸۰ چطور گفته می‌شود؟" }, options: ["Soixante-vingt", "Quatre-vingts", "Huitante"], answer: 1 },
      { q: { fr: "___ adresse e-mail de Sara, c'est sara point teheran…", fa: "جای خالی کدام است؟" }, options: ["Le", "La", "Les"], answer: 1 },
    ],
    canDo: [
      { fr: "Je peux dire mon âge et demander l'âge.", fa: "می‌توانم سنم را بگویم و سن بپرسم." },
      { fr: "Je peux dire les nombres jusqu'à 100.", fa: "می‌توانم عددها را تا ۱۰۰ بگویم." },
      { fr: "Je peux donner mon numéro et mon e-mail.", fa: "می‌توانم شماره و ایمیلم را بدهم." },
    ],
  },
];

/* ---------------- unit flashcard deck (broader vocabulary) ---------------- */

export type DeckWord = Vocab & { id: string; group: string };

const d = (group: string, w: string, fa: string, ex: string, exFa: string, icon: string, c: string, a?: Vocab["a"]): DeckWord =>
  ({ id: `${group}-${w}`, group, w, fa, ex, exFa, icon, c, a });

export const DECK: DeckWord[] = [
  // Saluer
  d("Saluer", "bonjour", "سلام، روز بخیر", "Bonjour à tous !", "سلام به همه!", "sun", "#E9B44C"),
  d("Saluer", "bonsoir", "عصر بخیر", "Bonsoir, madame.", "عصر بخیر خانم.", "moon", "#2E6E9E"),
  d("Saluer", "bonne nuit", "شب بخیر (موقع خواب)", "Bonne nuit, à demain !", "شب بخیر، تا فردا!", "night", "#33414D"),
  d("Saluer", "salut", "سلام / خداحافظ (دوستانه)", "Salut, ça va ?", "سلام، چطوری؟", "hand", "#E4572E"),
  d("Saluer", "au revoir", "خداحافظ", "Au revoir, monsieur.", "خداحافظ آقا.", "wave", "#0F766E"),
  d("Saluer", "à bientôt", "به‌زودی می‌بینمت", "À bientôt, Sara !", "به‌زودی می‌بینمت سارا!", "calendar", "#2E7D5B"),
  d("Saluer", "merci", "ممنون", "Merci beaucoup !", "خیلی ممنون!", "heart", "#C9517F"),
  d("Saluer", "de rien", "خواهش می‌کنم", "— Merci ! — De rien.", "— ممنون! — خواهش می‌کنم.", "smile", "#E4572E"),
  d("Saluer", "pardon", "ببخشید", "Pardon, madame !", "ببخشید خانم!", "please", "#7A5EA8"),
  d("Saluer", "excusez-moi", "ببخشید (رسمی، برای جلب توجه)", "Excusez-moi, c'est où ?", "ببخشید، کجاست؟", "please", "#7A5EA8"),
  // Se présenter
  d("Se présenter", "s'appeler", "اسم کسی بودن", "Je m'appelle Hugo.", "اسمم هوگوست.", "tag", "#0F766E"),
  d("Se présenter", "le prénom", "اسم کوچک", "Ton prénom, c'est… ?", "اسم کوچکت چیست؟", "tag", "#E4572E", "le"),
  d("Se présenter", "le nom", "نام خانوادگی", "Mon nom, c'est Dubois.", "نام خانوادگی‌ام دوبواست.", "card", "#2E6E9E", "le"),
  d("Se présenter", "enchanté(e)", "خوشبختم", "Enchanté de faire votre connaissance.", "از آشنایی‌تان خوشبختم.", "smile", "#C9517F"),
  d("Se présenter", "bienvenue", "خوش آمدی", "Bienvenue chez nous !", "به خانهٔ ما خوش آمدی!", "door", "#2E7D5B"),
  d("Se présenter", "l'ami / l'amie", "دوست", "Hugo est mon ami.", "هوگو دوستم است.", "people", "#E9B44C", "l'"),
  d("Se présenter", "le voisin / la voisine", "همسایه", "Ma voisine est gentille.", "همسایه‌ام مهربان است.", "house", "#2E6E9E", "le"),
  d("Se présenter", "timide", "خجالتی", "Il est un peu timide.", "یک کم خجالتی است.", "shy", "#E4572E"),
  d("Se présenter", "gentil / gentille", "مهربان", "Elle est très gentille.", "او خیلی مهربان است.", "heart", "#C9517F"),
  d("Se présenter", "content / contente", "خوشحال", "Je suis contente d'être ici.", "خوشحالم که اینجام.", "smile", "#E9B44C"),
  // Pays et nationalités
  d("Pays et nationalités", "l'Iran", "ایران", "J'habite en Iran.", "در ایران زندگی می‌کنم.", "globe", "#2E7D5B", "l'"),
  d("Pays et nationalités", "iranien / iranienne", "ایرانی", "Elle est iranienne.", "او ایرانی است.", "flag", "#2E7D5B"),
  d("Pays et nationalités", "la France", "فرانسه", "J'habite en France.", "در فرانسه زندگی می‌کنم.", "globe", "#2E6E9E", "la"),
  d("Pays et nationalités", "français / française", "فرانسوی", "Il est français.", "او فرانسوی است.", "flag", "#2E6E9E"),
  d("Pays et nationalités", "le Sénégal", "سنگال", "Dakar est au Sénégal.", "داکار در سنگال است.", "globe", "#E9B44C", "le"),
  d("Pays et nationalités", "le Japon", "ژاپن", "Kyoto est au Japon.", "کیوتو در ژاپن است.", "globe", "#C9517F", "le"),
  d("Pays et nationalités", "le Canada", "کانادا", "Montréal est au Canada.", "مونترال در کاناداست.", "globe", "#E4572E", "le"),
  d("Pays et nationalités", "la Belgique", "بلژیک", "Bruxelles est en Belgique.", "بروکسل در بلژیک است.", "globe", "#33414D", "la"),
  d("Pays et nationalités", "la ville", "شهر", "Paris est une grande ville.", "پاریس شهر بزرگی است.", "city", "#2E6E9E", "la"),
  d("Pays et nationalités", "la langue", "زبان", "Le français est une belle langue.", "فرانسه زبان زیبایی است.", "chat", "#7A5EA8", "la"),
  // Professions
  d("Professions", "l'étudiant / l'étudiante", "دانشجو", "Je suis étudiante.", "دانشجوام.", "student", "#2E6E9E", "l'"),
  d("Professions", "le professeur", "معلم، استاد", "Le professeur est gentil.", "معلم مهربان است.", "teacher", "#0F766E", "le"),
  d("Professions", "le médecin", "پزشک", "Elle est médecin.", "او پزشک است.", "doctor", "#0F766E", "le"),
  d("Professions", "l'architecte", "معمار", "Il est architecte.", "او معمار است.", "building", "#7A5EA8", "l'"),
  d("Professions", "le musicien / la musicienne", "موسیقی‌دان", "Hugo est musicien.", "هوگو موسیقی‌دان است.", "music", "#C9517F", "le"),
  d("Professions", "le boulanger / la boulangère", "نانوا", "Karim est boulanger.", "کریم نانواست.", "bread", "#E9B44C", "le"),
  d("Professions", "le vendeur / la vendeuse", "فروشنده", "La vendeuse est gentille.", "فروشنده مهربان است.", "shop", "#E4572E", "le"),
  d("Professions", "l'ingénieur", "مهندس", "Mon frère est ingénieur.", "برادرم مهندس است.", "tools", "#33414D", "l'"),
  d("Professions", "le journaliste", "روزنامه‌نگار", "Elle est journaliste.", "او روزنامه‌نگار است.", "pen", "#2E6E9E", "le"),
  d("Professions", "l'acteur / l'actrice", "بازیگر", "C'est une actrice célèbre.", "او بازیگر معروفی است.", "star", "#C9517F", "l'"),
  // Nombres et contact
  d("Nombres et contact", "vingt et un", "بیست‌ویک (۲۱)", "J'ai vingt et un ans.", "بیست‌ویک سالمه.", "numbers", "#E9B44C"),
  d("Nombres et contact", "trente", "سی (۳۰)", "Trente étudiants.", "سی دانشجو.", "numbers", "#E9B44C"),
  d("Nombres et contact", "quarante", "چهل (۴۰)", "Quarante ans.", "چهل سال.", "numbers", "#E4572E"),
  d("Nombres et contact", "cinquante", "پنجاه (۵۰)", "Cinquante euros.", "پنجاه یورو.", "numbers", "#E4572E"),
  d("Nombres et contact", "soixante", "شصت (۶۰)", "Soixante minutes.", "شصت دقیقه.", "numbers", "#0F766E"),
  d("Nombres et contact", "soixante-dix", "هفتاد (۷۰)", "Soixante-dix ans.", "هفتاد سال.", "numbers", "#0F766E"),
  d("Nombres et contact", "quatre-vingts", "هشتاد (۸۰)", "Quatre-vingts personnes.", "هشتاد نفر.", "numbers", "#2E6E9E"),
  d("Nombres et contact", "quatre-vingt-dix", "نود (۹۰)", "Quatre-vingt-dix jours.", "نود روز.", "numbers", "#2E6E9E"),
  d("Nombres et contact", "cent", "صد (۱۰۰)", "Cent pour cent !", "صددرصد!", "numbers", "#C9517F"),
  d("Nombres et contact", "le numéro de téléphone", "شماره تلفن", "Ton numéro de téléphone ?", "شماره تلفنت؟", "phone", "#2E6E9E", "le"),
  d("Nombres et contact", "l'adresse e-mail", "آدرس ایمیل", "Mon adresse e-mail, c'est…", "آدرس ایمیلم این است…", "mail", "#C9517F", "l'"),
  d("Nombres et contact", "arobase / point", "ات (@) / نقطه (.) در ایمیل", "sara arobase gmail point com", "سارا ات جیمیل نقطه کام", "mail", "#7A5EA8"),
];

export const DECK_GROUPS = ["Saluer", "Se présenter", "Pays et nationalités", "Professions", "Nombres et contact"];

/* ---------------- unit extras ---------------- */

export const CULTURE: { title: FrFa; body: FrFa[] } = {
  title: { fr: "Le monde francophone", fa: "جهان فرانکوفون" },
  body: [
    { fr: "Le français n'est pas seulement la langue de Paris. On parle français à Dakar, à Montréal, à Bruxelles, à Genève et dans plus de cinquante pays.", fa: "فرانسه فقط زبان پاریس نیست. در داکار، مونترال، بروکسل، ژنو و بیش از پنجاه کشور فرانسوی حرف می‌زنند." },
    { fr: "En France, on dit « bonjour » quand on entre dans un magasin. C'est très important ! Entre amis, on se fait souvent la bise.", fa: "در فرانسه وقتی وارد مغازه می‌شوی «bonjour» می‌گویی؛ خیلی مهم است! بین دوست‌ها اغلب همدیگر را می‌بوسند (la bise)." },
    { fr: "Avec un professeur ou une personne plus âgée, on dit « vous ». Avec les amis et les jeunes, on dit vite « tu ».", fa: "با معلم یا فرد بزرگ‌تر «vous» می‌گوییم؛ با دوست‌ها و جوان‌ها زود «tu» می‌شود." },
  ],
};

export const PROJET: { title: FrFa; steps: FrFa[] } = {
  title: { fr: "Projet : ma carte de visite francophone", fa: "پروژه: کارت ویزیت فرانکوفون من" },
  steps: [
    { fr: "Crée ta carte : prénom, nom, nationalité, ville, profession, âge, téléphone, e-mail.", fa: "کارتت را بساز: اسم، نام خانوادگی، ملیت، شهر، شغل، سن، تلفن، ایمیل." },
    { fr: "Présente-toi à voix haute en une minute, sans lire.", fa: "خودت را در یک دقیقه با صدای بلند و بدون خواندن معرفی کن." },
    { fr: "Interviewe un ami (réel ou imaginaire) et écris sa carte en quatre phrases.", fa: "از یک دوست (واقعی یا خیالی) مصاحبه بگیر و کارتش را در چهار جمله بنویس." },
    { fr: "Échange vos cartes : dis « enchanté » et « à bientôt ».", fa: "کارت‌ها را ردوبدل کنید: بگو «enchanté» و «à bientôt»." },
  ],
};

export const UNIT_BILAN: { q: FrFa; options: string[]; answer: number; why: string }[] = [
  { q: { fr: "Écoute dans ta tête : « Bonsoir, je m'appelle Aïcha, je suis sénégalaise. » Aïcha est…", fa: "عایشه اهل کجاست؟" }, options: ["française", "sénégalaise", "iranienne"], answer: 1, why: "«je suis sénégalaise»." },
  { q: { fr: "« Comment vous vous appelez ? » — on parle à…", fa: "این سؤال را از چه کسی می‌پرسیم؟" }, options: ["un ami", "un professeur", "un enfant"], answer: 1, why: "vous = رسمی؛ مثلاً معلم." },
  { q: { fr: "Il ___ trente ans.", fa: "جای خالی کدام است؟" }, options: ["est", "a", "s'appelle"], answer: 1, why: "سن با avoir: il a trente ans." },
  { q: { fr: "Elle habite ___ Montréal, ___ Canada.", fa: "جاهای خالی کدام‌اند؟" }, options: ["à / au", "en / à", "au / en"], answer: 0, why: "à + شهر، au + کشور مذکر." },
  { q: { fr: "90 se dit…", fa: "۹۰ چطور گفته می‌شود؟" }, options: ["neufante", "quatre-vingt-dix", "soixante-trente"], answer: 1, why: "quatre-vingt-dix = ۴×۲۰+۱۰." },
  { q: { fr: "Tu as ___ questions ?", fa: "جای خالی کدام است؟" }, options: ["des", "la", "le"], answer: 0, why: "questions جمع است: des questions." },
];

/* ---------------- whole-course builders (units 0, 2–10) ----------------
   Compact tuple rows so every unit follows the exact Unité 1 template. */

export type UnitContent = {
  n: number;
  lessons: Lesson[];
  media: Media[];
  deck: DeckWord[];
  deckGroups: string[];
  deckFa: string;
  culture: { title: FrFa; body: FrFa[] };
  projet: { title: FrFa; steps: FrFa[] };
  bilan: { q: FrFa; options: string[]; answer: number; why: string }[];
};

export const ff = (fr: string, fa: string): FrFa => ({ fr, fa });

const PAL = ["#0F766E", "#E4572E", "#E9B44C", "#2E6E9E", "#C9517F", "#2E7D5B", "#7A5EA8", "#B7791F", "#1F7A8C", "#D9482B"];

/** [word, persian, example fr, example fa, icon, article?] */
export type VocabRow = [string, string, string, string, string, Vocab["a"]?];

export const vocabList = (rows: VocabRow[]): Vocab[] =>
  rows.map(([w, fa, ex, exFa, icon, a], i) => ({ w, fa, ex, exFa, icon, a, c: PAL[i % PAL.length] ?? "#0F766E" }));

export function deckOf(unitN: number, groups: [string, VocabRow[]][]): { deck: DeckWord[]; deckGroups: string[] } {
  const deck: DeckWord[] = [];
  for (const [group, rows] of groups) {
    rows.forEach(([w, fa, ex, exFa, icon, a], i) => {
      deck.push({ id: `u${unitN}:${w}`, group, w, fa, ex, exFa, icon, a, c: PAL[(i + group.length) % PAL.length] ?? "#0F766E" });
    });
  }
  return { deck, deckGroups: groups.map(([g]) => g) };
}

export type ExRow =
  | ["c", string, string, string[], number, string]
  | ["f", string, string, string, string, string[], string]
  | ["b", string, string, string[], string, string];

const exOf = (r: ExRow): Exercise =>
  r[0] === "c"
    ? { kind: "choice", q: ff(r[1], r[2]), options: r[3], answer: r[4], why: r[5] }
    : r[0] === "f"
      ? { kind: "fill", q: ff(r[1], r[2]), before: r[3], after: r[4], answer: r[5], why: r[6] }
      : { kind: "build", q: ff(r[1], r[2]), words: r[3], answer: r[4], why: r[5] };

export type LessonSpec = {
  id: string; num: string; title: string; fa: string; minutes?: number;
  objectifs: [string, string][];
  scene: [string, string];
  dialogue: [string, string, string][];
  vocab: VocabRow[];
  grammar: {
    title: [string, string];
    examples: [string, string, string][];
    notice: [string, string, string[], number, string];
    rule: [string, string];
    table: { head: string[]; rows: string[][] };
    note?: [string, string];
    exercises: ExRow[];
  };
  phonetique: {
    title: [string, string];
    explain: [string, string];
    pairs: [string, string[], number][];
    repeat: string[];
  };
  listening: {
    title: [string, string];
    lines: [string, string, string][];
    questions: [string, string, string[], number, string][];
  };
  production: {
    speak: [string, string];
    variant: [string, string];
    write: [string, string];
    checklist: [string, string][];
    model: string;
  };
  mediaIndex: number;
  bilan: [string, string, string[], number][];
  canDo: [string, string][];
};

export const lesson = (s: LessonSpec): Lesson => ({
  id: s.id, num: s.num, title: s.title, fa: s.fa, minutes: s.minutes ?? 20,
  objectifs: s.objectifs.map(([fr, fa]) => ff(fr, fa)),
  scene: ff(s.scene[0], s.scene[1]),
  dialogue: s.dialogue.map(([who, fr, fa]) => ({ who, fr, fa })),
  vocab: vocabList(s.vocab),
  grammar: {
    title: ff(s.grammar.title[0], s.grammar.title[1]),
    examples: s.grammar.examples.map(([fr, fa, mark]) => ({ fr, fa, mark })),
    notice: { q: ff(s.grammar.notice[0], s.grammar.notice[1]), options: s.grammar.notice[2], answer: s.grammar.notice[3], why: s.grammar.notice[4] },
    rule: ff(s.grammar.rule[0], s.grammar.rule[1]),
    table: s.grammar.table,
    note: s.grammar.note ? ff(s.grammar.note[0], s.grammar.note[1]) : undefined,
    exercises: s.grammar.exercises.map(exOf),
  },
  phonetique: {
    title: ff(s.phonetique.title[0], s.phonetique.title[1]),
    explain: ff(s.phonetique.explain[0], s.phonetique.explain[1]),
    pairs: s.phonetique.pairs.map(([hear, options, answer]) => ({ hear, options, answer })),
    repeat: s.phonetique.repeat,
  },
  listening: {
    title: ff(s.listening.title[0], s.listening.title[1]),
    lines: s.listening.lines.map(([who, fr, fa]) => ({ who, fr, fa })),
    questions: s.listening.questions.map(([fr, fa, options, answer, why]) => ({ q: ff(fr, fa), options, answer, why })),
  },
  production: {
    speak: ff(s.production.speak[0], s.production.speak[1]),
    variant: ff(s.production.variant[0], s.production.variant[1]),
    write: ff(s.production.write[0], s.production.write[1]),
    checklist: s.production.checklist.map(([fr, fa]) => ff(fr, fa)),
    model: s.production.model,
  },
  mediaIndex: s.mediaIndex,
  bilan: s.bilan.map(([fr, fa, options, answer]) => ({ q: ff(fr, fa), options, answer })),
  canDo: s.canDo.map(([fr, fa]) => ff(fr, fa)),
});

export const med = (
  kind: Media["kind"], kindFa: string, title: string, author: string,
  whyFr: string, whyFa: string, targets: string[],
  task: [string, string][], url: string, minutes: string,
): Media => ({
  kind, kindFa, title, author,
  why: ff(whyFr, whyFa), targets,
  task: task.map(([fr, fa]) => ff(fr, fa)),
  url, minutes,
});

export const UNIT1: UnitContent = {
  n: 1,
  lessons: LESSONS,
  media: MEDIA,
  deck: DECK,
  deckGroups: DECK_GROUPS,
  deckFa: "سلام‌کردن، معرفی، کشورها، شغل‌ها، عددها و تماس",
  culture: CULTURE,
  projet: PROJET,
  bilan: UNIT_BILAN,
};
