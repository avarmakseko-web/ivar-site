# موقع گ/ايفار + غرفة التحكم

موقع شخصي ثابت (HTML/CSS/JS، بدون build) + موديول غرفة تحكم قابل لإعادة الاستخدام.

## التشغيل محليًا
```bash
python3 -m http.server 8787
# http://127.0.0.1:8787
# غرفة التحكم: http://127.0.0.1:8787/room-4f7c1a9d.html
```
وضع الديمو شغال افتراضيًا (بيانات في المتصفح) — دخول: `admin@local` / `demo-1234`
أو افتح `/?cr-demo-login=1` تدخل على طول بوضع الأدمن.

## الملفات
```
index.html               الصفحة الرئيسية
page.html                أي صفحة تانية (?slug=work)
assets/styles.css        ستايل الموقع
assets/site.js           بيربط المحتوى بالعناصر + يشغّل التعديل المباشر
assets/seed.js           المحتوى الافتراضي (ديمو)
config.js                إعدادات الموقع: الاسم، الألوان، المسار المخفي، مفاتيح Supabase
control-room/            موديول غرفة التحكم (ما بيتعدلش من موقع لموقع)
supabase/schema.sql      الجداول والصلاحيات
vercel.json              rewrites: /room-... و /:slug
```

## النشر: GitHub ← Vercel
1. اعمل ريبو جديد على GitHub وارفع الملفات (`git init && git add . && git commit -m init && git push`).
2. Vercel → Add New → Project → Import من GitHub → Framework: **Other** → Deploy (مفيش build، مفيش أوامر).
3. Supabase → New project → SQL Editor → الصق `supabase/schema.sql` → Run.
4. Supabase → Authentication → Users → Add user (إيميله وباسورده) → انسخ الـ uid → `insert into admins (uid) values ('...')`.
5. حط `supabaseUrl` و `supabaseAnonKey` (Project Settings → API) في `config.js` → commit → Vercel ينشر تلقائي.
6. غيّر `adminPath` في `config.js` لقيمة عشوائية، وانسخ `control-room/room.html` لملف بالاسم الجديد في الجذر.

## اللي شغال فعلًا
- تعديل أي كلمة من مكانها في الصفحة (الأدمن بس يشوف البنسة ✎).
- إضافة صفحة وحذفها، وتظهر في القائمة على طول.
- ألوان الموقع + اسم الموقع + اسم الأدمن من اللوحة.
- لوحة: زيارات ٧ أيام، تعديلات، آخر دخول، صفحات ناقصة (بلوك إجباري فاضي)، صفحات مهملة (٣٠ يوم بدون تعديل)، آخر نشاط.
- تغيير الباسورد (بيشتغل بعد ربط Supabase).
- التعديلات تظهر على أي جهاز بعد الربط، لأن المحتوى في قاعدة البيانات.

## اللي لسه محتاج حساب/قرار
- Supabase project (مجاني) لتشغيل الحفظ الحقيقي.
- GitHub + Vercel مربوطين بحسابه.
- اختيار اتجاه التصميم (A/B/C/D) قبل ما نلبّس الموقع شكل نهائي.
