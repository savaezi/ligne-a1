# Ligne A1 — دورهٔ فرانسهٔ A1 برای فارسی‌زبان‌ها

یک دورهٔ کامل فرانسهٔ سطح A1 برای فارسی‌زبان‌ها، به شکل یک سایت آموزشی
موبایل‌محور: رابط کاربری فارسی و راست‌به‌چپ است و تمام محتوای درس‌ها
فرانسوی و چپ‌به‌راست؛ معنی فارسی هر جمله فقط با نگه‌داشتن روی همان
جمله (و روی دسکتاپ با هاور و کیبورد) بالای آن ظاهر می‌شود.

ساختار دوره از متدهای شناخته‌شدهٔ آموزش فرانسه گرفته شده است —
Édito A1 (سند واقعی اول، گرامر استقرایی، آواشناسی، فرهنگ، DELF)،
Odyssée A1 (چهار درس + پروژه + bilan در هر واحد و زمینه‌های فرانکوفون)
و الگوی TV5Monde (سند صوتی/ویدیویی، تمرین از دل سند، متن در پایان).
همهٔ گفت‌وگوها، متن‌ها و تمرین‌ها اصل‌اند و از هیچ کتابی کپی نشده‌اند؛
رسانه‌های مینی‌ایستگاه‌ها فقط لینک رسمی بیرونی‌اند و هیچ فایل دارای
حق نشری در این ریپو میزبانی نمی‌شود.

## ساختار دوره

۱۱ واحد (۰ تا ۱۰)، هر واحد ۴ درس — در مجموع ۴۴ درس — به‌همراه
دستهٔ فلش‌کارت گستردهٔ هر واحد (جمعاً ۵۳۲ واژه)، یادداشت فرهنگی،
پروژه و bilan به سبک DELF A1.

| واحد | عنوان | گرامر اصلی | واژگان |
| --- | --- | --- | --- |
| 0 | Bienvenue | l'alphabet · les sons · tu / vous | la classe · les nombres 0–20 |
| 1 | Rencontres | s'appeler · être · avoir · quel · ne…pas | saluer · pays · professions · nombres 21–100 |
| 2 | Près de moi | verbes en -er · aimer / préférer · possessifs · il y a | la famille · les loisirs · le quartier |
| 3 | À table | articles partitifs · quantités · je voudrais · vouloir / pouvoir | la nourriture · les magasins · les prix |
| 4 | En ville | aller · au / à la / aux · prépositions de lieu · l'impératif | la ville · les transports · les directions |
| 5 | Au magasin | accord de l'adjectif · les couleurs · la comparaison | les vêtements · les tailles · les matières |
| 6 | Ma journée | verbes pronominaux · faire / prendre · futur proche | l'heure · les dates · les activités |
| 7 | Chez moi | il y a / c'est · devoir / pouvoir · négations | les pièces · les meubles · le loyer |
| 8 | En forme | avoir mal à · il faut · l'impératif (conseils) | le corps · la santé · le sport · les émotions |
| 9 | En voyage | passé composé · futur proche · il fait | le voyage · l'hôtel · la météo · les saisons |
| 10 | Au travail | pouvoir / savoir / vouloir / devoir · connecteurs | le travail · les études · les messages formels |

قالب ثابت هر درس، به همین ترتیب:

1. **Objectifs** — هدف‌های «می‌توانم…» به فرانسوی
2. **Dialogue** — گفت‌وگوی اصل در یک موقعیت واقعی، با پخش صوتی کل
   گفت‌وگو و هر خط (عادی و آهسته، Web Speech API با صدای fr-FR) و
   معنی فارسی با نگه‌داشتن روی جمله
3. **Vocabulaire en images** — واژه‌های اصلی درس با پیکتوگرام،
   حرف تعریف و نشان جنسیت (le مربع آبی، la دایرهٔ قرمز)، صدا و
   جملهٔ مثال؛ بعد تمرین فلش‌کارت همان واژه‌ها
4. **Grammaire** — استقرایی: مشاهدهٔ مثال‌های گفت‌وگو، بعد قاعده و
   جدول صرف، حرف‌های ساکت کم‌رنگ، و تمرین با بازخورد فوری
5. **Phonétique** — صدا یا الگوی همان درس، شنیدن و تکرار
6. **Compréhension orale** — شنیداری تازه و جدا از گفت‌وگو؛ سؤال‌ها
   قبل از دیدن متن، بعد متن کامل و توضیح پاسخ‌ها
7. **Production** — نقش‌آفرینی گفتاری با یک تغییر تازه و نوشتار
   کوتاه با چک‌لیست و پاسخ نمونه پس از تلاش
8. **Mini-stations** — موسیقی، فیلم/کارتون، پادکست و داستان کوتاهِ
   مرتبط با درس، با لینک قانونی رسمی
9. **Bilan** — چک‌لیست توانایی‌های درس

پیشرفت زبان‌آموز (درس‌های تمام‌شده، قدرت فلش‌کارت‌ها برای مرور
فاصله‌دار با اولویت واژه‌های ضعیف، پروژه‌ها، نمرهٔ bilan هر واحد و
زنجیرهٔ روزهای مطالعه) ذخیره می‌شود. دادهٔ پیشرفت شخصی و فایل
دیتابیس (`app.db`) عمداً در این ریپو نیست.

## تکنولوژی و چیدمان ریپو

React 19 + TypeScript + Tailwind CSS 4 + TanStack Query در کلاینت،
و اکشن‌های سرور تایپ‌دار + Drizzle روی SQLite برای ذخیرهٔ پیشرفت.
فونت‌ها: Fraunces و Jost برای فرانسوی، Vazirmatn برای فارسی
(از Google Fonts لود می‌شوند). صدا با Web Speech API مرورگر پخش
می‌شود، پس کیفیت و وجود صدای فرانسوی به دستگاه و مرورگر بستگی دارد.

```text
client/
  index.html            نقطهٔ ورود (fa، راست‌به‌چپ)
  build.mjs             باندل کلاینت
  src/
    App.tsx             کل رابط کاربری و منطق درس‌ها و فلش‌کارت‌ها
    data.ts             تایپ‌ها، فهرست واحدها و محتوای کامل واحد ۱
    units-a.ts          واحدهای ۰، ۲، ۳
    units-b.ts          واحدهای ۴، ۵، ۶
    units-c.ts          واحدهای ۷، ۸
    units-d.ts          واحدهای ۹، ۱۰
    api.ts              کلاینت تایپ‌دار اکشن‌های سرور
    main.tsx            بوت‌استرپ React
    theme.css           توکن‌های رنگ، فونت‌ها و استایل‌های پایه
server/src/
  actions.ts            getProgress / saveState (پیشرفت و زنجیرهٔ روزها)
  schema.ts             اسکیمای جدول progress
drizzle/                مایگریشن‌های SQLite
space.json              متادیتای Muse Space
```

محتوای دوره (`client/src/data.ts` و `units-*.ts`) هیچ وابستگی‌ای به
SDK ندارد و به‌تنهایی قابل استفادهٔ دوباره است.

## اجرا و دیپلوی

این سورس، سورس یک **Muse Space** (وب‌ارتیفکت TypeScript) است و
داخل Muse همان‌طور که هست بیلد و اجرا می‌شود؛ پیشرفت در دیتابیس
خود Space ذخیره می‌شود.

بیرون از Muse یک نکتهٔ مهم هست: پکیج `@hatch/space-sdk` پکیج عمومی
npm نیست و در `package.json` به مسیر فایل داخل ران‌تایم Muse اشاره
می‌کند، پس `bun install` روی یک ماشین تازه روی همین وابستگی خطا
می‌دهد. برای اجرای مستقل باید این چند نقطهٔ اتصال با معادل عمومی
جایگزین شوند — محتوای درس‌ها و طراحی دست نمی‌خورند:

- `client/src/api.ts` — `createActionClient` با یک `fetch` ساده به
  API خودتان، یا ذخیرهٔ حالت زبان‌آموز در `localStorage` جایگزین شود
  (قراردادش فقط دو اکشن است: `getProgress` و `saveState`).
- `client/src/main.tsx` و `App.tsx` — `spaceQueryClient` با
  `new QueryClient()` و `SafeAreaTopScrim` با یک اسکریم ساده یا حذف.
- `client/build.mjs` — `buildClient` از SDK با Vite یا
  `Bun.build` + پلاگین Tailwind جایگزین شود.
- `server/src/actions.ts` — `defineAction` با روت‌های API معمولی
  (مثلاً Hono یا Express روی همان اسکیمای Drizzle/SQLite) جایگزین
  شود؛ یا اگر `localStorage` کافی است، سرور کامل حذف شود.

بعد از این جایگزینی، دیپلوی ساده است: اگر حالت در `localStorage`
باشد، خروجی استاتیک روی هر هاست استاتیکی (Cloudflare Pages،
Vercel، Netlify و مانندشان) قرار می‌گیرد؛ اگر سرور و SQLite نگه
داشته شوند، یک سرور کوچک Node/Bun با دیسک پایدار برای `app.db`
کافی است و مایگریشن‌های `drizzle/` روی آن اجرا می‌شوند.

## نکته‌ها

- لینک‌های رسانه (یوتیوب، پادکست و…) در زمان ساخت بررسی شده‌اند،
  ولی در دسترس‌بودنشان به سرویس بیرونی بستگی دارد.
- صدای فرانسوی به صداهای نصب‌شدهٔ دستگاه بستگی دارد؛ اگر مرورگر
  صدای fr-FR نداشته باشد، دکمه‌های صدا بی‌صدا می‌مانند.
