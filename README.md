# وناسة

ألعاب جماعية أونلاين بنظام الغرف: القائد (من أنشأ الغرفة) هو "السيرفر" — متصفحه
يحتفظ بحالة اللعبة ويبثّها للاعبين، فما في باك إند ولا قاعدة بيانات.

## التشغيل

### بدون أي إعداد (وضع محلي)
`npm install` ثم `npm run dev`، وافتح http://localhost:3000
الوضع المحلي يشتغل بين **تبويبات نفس المتصفح** (BroadcastChannel + localStorage).

### للعب عبر الأجهزة (Supabase Realtime)
1. أنشئي مشروع مجاني على supabase.com وانسخي Project URL و anon key (Settings > API).
2. انسخي `.env.example` إلى `.env.local` وضعي القيمتين.
3. أعدي تشغيل `npm run dev` — الكود يلتقط المفاتيح ويروح على Supabase تلقائياً.
   (Realtime Broadcast/Presence لا يحتاج جداول.)

### تجربة اللعبة لحالك
من الردهة، القائد يقدر يضيف **لاعبين تجريبيين (بوتات)** يجاوبون لحالهم، فيبدأ أي لعبة
بدون ما يستنى أصحابه.

## البنية

```
app/                                  # المسارات فقط (رقيقة)
  layout.tsx                          # الخطوط + RTL + الميتاداتا
  page.tsx                            # الرئيسية
  how/page.tsx                        # شاشة "كيف ألعب؟" (شرح الألعاب + المستويات)
  room/[code]/page.tsx                # صفحة الغرفة
features/game/                        # كل منطق المجال بمكان واحد
  types.ts                            # أنواع الحالة واللاعبين والأسئلة
  questions.ts                        # بنك الأسئلة
  games.ts                            # تعريف الألعاب + الشرح + المستويات + توليد كود الغرفة
  engine.ts                           # منطق اللعبة (دوّال نقية: create/advance/pending)
  bots.ts                             # اللاعبون التجريبيون
  supabase.ts                         # عميل Supabase (أو null في الوضع المحلي)
  channel.ts                          # طبقة الغرفة: Supabase Realtime أو قناة محلية
  useIdentity.ts                      # هوية اللاعب داخل الغرفة
  useRoom.ts                          # إدارة الغرفة (قناة + حضور + مؤقت المرحلة)
  useNow.ts                           # نبضة زمنية للعدّادات
  components/                         # الواجهة: Home/Lobby/NamePrompt/Game + جولات كل لعبة
shared/ui/Button.tsx                  # عنصر واجهة مشترك
```

**تدفّق البيانات:** الرئيسية تجمع الاسم واللعبة → `/room/[code]` → `useRoom` يفتح القناة
ويستقبل الحضور → القائد يبدأ اللعبة فيولّد الحالة عبر `engine.create` ويبثّها → اللاعبون
يرسلون أجوبتهم للقائد (`act`) → القائد يحدّث الحالة ويبثّها (`state`) → `Game` يرسم المرحلة.

## النشر
ارفعي المشروع على GitHub، ثم في Netlify: Add new site > Import from Git،
وأضيفي `NEXT_PUBLIC_SUPABASE_URL` و `NEXT_PUBLIC_SUPABASE_ANON_KEY` في Environment variables.
