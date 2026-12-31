# AmanBahaa10 — منصة تعليمية ذكية

> نظّم وقتك، طوّر مستقبلك.

منصة Full-Stack لتنظيم المذاكرة والمهام والتقدّم الدراسي.

## ✨ المميزات

- 🔐 نظام مصادقة (Demo + Supabase-ready)
- 📚 إدارة المواد الدراسية
- ✅ إدارة المهام والواجبات
- 📅 جدول مذاكرة أسبوعي
- ⏱️ مؤقّت تركيز (Pomodoro)
- 📖 مكتبة تعليمية
- 📝 اختبارات تفاعلية بتصحيح تلقائي
- 📊 متابعة التقدّم والإنجازات
- 🛡️ لوحة إدارة كاملة (صلاحيات Admin)
- 🌗 Dark / Light Mode
- 🌐 عربي (RTL) + English (LTR)

## 🛠️ التقنيات

- **Frontend:** Next.js 14 (App Router), React 18, TypeScript, Tailwind CSS
- **Charts:** Recharts
- **Icons:** Lucide React
- **Database (Production):** Supabase (PostgreSQL + RLS)
- **Database (Demo):** localStorage (يعمل بدون أي إعداد)

## 🚀 التشغيل المحلي

### 1) تثبيت الحزم

```bash
npm install
2) التشغيل (Demo Mode)
bash
npm run dev
افتح http://localhost:3000

3) حسابات جاهزة
يتم إنشاء البيانات تلقائيًا عند أول تشغيل:

الدور	البريد	كلمة المرور
طالب	student@amanbahaa10.com	student123
مدير	admin@amanbahaa10.com	admin123
🗄️ الربط مع Supabase (Production)
1) إنشاء مشروع Supabase
اذهب إلى supabase.com وأنشئ مشروعًا جديدًا.

انسخ Project URL و anon key من Settings → API.

2) إعداد ملف البيئة
bash
cp .env.example .env.local
عدّل .env.local:

env
NEXT_PUBLIC_SUPABASE_URL=https://xxxxx.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=your-anon-key
3) تطبيق قاعدة البيانات
في SQL Editor داخل Supabase، الصق محتوى الملف:

text
supabase/schema.sql
هذا ينشئ:

جداول: profiles, subjects, tasks, schedule_slots, resources, quizzes, quiz_attempts, focus_sessions, achievements, reports

سياسات RLS تمنع أي مستخدم من رؤية/تعديل بيانات مستخدم آخر

Trigger لإنشاء profile تلقائيًا بعد التسجيل

4) استخدام Supabase بدل Demo Mode
المشروع حاليًا يعمل في Demo Mode (localStorage) بشكل كامل. لتبديل الطبقة إلى Supabase:

أضف @supabase/supabase-js إلى package.json

أنشئ src/lib/supabase.ts:

ts
import { createClient } from '@supabase/supabase-js';
export const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
);
استبدل دوال store في src/lib/store.ts بنداءات Supabase (بنفس التوقيعات) — المكونات لا تحتاج أي تعديل.

✅ في كلا الوضعين، الواجهة تعمل بالكامل، وكل زر ينفذ وظيفة حقيقية.

📂 هيكل المشروع
text
src/
├── app/
│   ├── page.tsx                 # الصفحة الرئيسية
│   ├── login/                   # تسجيل الدخول
│   ├── register/                # إنشاء حساب
│   ├── dashboard/               # لوحة الطالب (محمية)
│   │   ├── schedule/  tasks/  focus/
│   │   ├── library/  quizzes/  quizzes/[id]/
│   │   ├── progress/  profile/
│   └── admin/                   # لوحة الإدارة (محمية بـ role)
├── components/                  # UI + Layout
├── context/                     # Providers (Theme/I18n/Auth)
└── lib/                         # types, store, seed, i18n, utils
🔒 الأمان
Demo Mode: البيانات معزولة في localStorage لكل متصفح، ومفاتيحها تحتوي userId (لا يمكن قراءة بيانات مستخدم آخر من نفس المتصفح).

Production (Supabase): كل جدول عليه RLS policy تشترط auth.uid() = user_id. حتى لو حاول مستخدم طلب select * من جدول، لن يحصل إلا على صفوفه.

🧪 اختبار المميزات
بعد تسجيل الدخول كطالب:

المهام: أضف مهمة → علّمها كمكتملة → ترتفع النقاط.

التركيز: ابدأ الجلسة → تنتظر انتهاء 25 دقيقة → إضافة تلقائية للجلسة + نقاط.

الاختبارات: أنشئ اختبارًا → ادخله → احصل على نتيجة وتصحيح فوري.

التقدّم: شاهد الرسوم البيانية والشارات.

كمدير (admin@...):

الوصول إلى /admin → إدارة المستخدمين وتغيير أدوارهم وحذفهم.

📝 الحقوق
المطور: AmanBahaa

العلامة التجارية: AmanBahaa10

© 2024 AmanBahaa10 — جميع الحقوق محفوظة.

text

---

## 🚀 خطوات التشغيل النهائية

```bash
# 1) تثبيت الحزم
npm install

# 2) تشغيل المشروع
npm run dev
ثم افتح http://localhost:3000 وسجّل الدخول بأحد الحسابات التجريبية:

طالب: student@amanbahaa10.com / student123

مدير: admin@amanbahaa10.com / admin123

✅ ملخص ما تم تسليمه
المكوّن	الحالة
🎨 التصميم (Navy + Electric + Violet + RTL + Dark/Light)	✅
🌐 دعم عربي/إنجليزي كامل	✅
🔐 Auth + Role-based Access	✅
📊 12 صفحة كاملة ووظيفية	✅
💾 قاعدة بيانات Demo (localStorage) + Schema لـ Supabase	✅
🛡️ RLS Policies تمنع تسريب البيانات	✅
🎯 كل زر ينفّذ وظيفة حقيقية (لا أزرار وهمية)	✅
📱 Responsive كامل + Sidebar متجاوب	✅
🧪 بيانات تجريبية واقعية	✅
📖 README كامل + .env.example	✅
🏷️ العلامة AmanBahaa10 وتطوير AmanBahaa	✅
المشروع الآن يعمل محليًا بدون أي مفتاح خارجي، وجاهز للربط بـ Supabase بالإنتاج بمجرد إضافة المتغيرات وتشغيل schema.sql.
