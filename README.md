# موقع شركة سيار (Siyar)

موقع سياحة ونقل داخل السعودية: واجهة عامة + لوحة تحكم + قاعدة بيانات Supabase + مترجم سياحي.
التقنيات: HTML/CSS/JavaScript، Netlify Functions، Supabase (Postgres + Auth + RLS). لا يحتاج خطوة بناء.

## الصفحات
الرئيسية، نبذة، الخدمات، طلب رحلة، الشركاء، الأخبار، التواصل والدعم، المترجم السياحي، التقييمات (بعد موافقة الإدارة)، ولوحة التحكم `#admin`.

## التشغيل
1. أنشئ مشروعاً مجانياً في supabase.com.
2. في SQL Editor شغّل محتوى `supabase/migrations/001_init.sql` (ينشئ الجداول والصلاحيات وبيانات تجريبية).
3. من Project Settings > API انسخ Project URL والمفتاح العام (anon/publishable) والصقهما في `config.js`. لا تضع مفتاح service_role أبداً.
4. أنشئ حساب المدير: Authentication > Users > Add user (فعّل Auto Confirm)، ثم شغّل في SQL Editor:
   `insert into user_roles(user_id,role) select id,'admin' from auth.users where email='بريدك';`
5. افتح `/#admin` وسجّل الدخول.

## النشر على Netlify
ارفع المجلد على GitHub ثم Add new project > Import an existing project. اترك Build command فارغاً وPublish directory = `.` (الإعدادات موجودة في netlify.toml).
تعمل ميزة الترجمة تلقائياً عبر `netlify/functions/translate.js`.

## الصور
ضع صور المدن (مجانية الترخيص من Unsplash/Pexels) في `images/cities/` بالأسماء: riyadh.jpg, alula.jpg, jeddah.jpg, abha.jpg, neom.jpg, eastern.jpg (أو غيّر روابطها من لوحة التحكم > الرحلات).

## الأمان
المفاتيح السرية غير موجودة في الكود، الأدوار في جدول user_roles منفصل، وسياسات RLS تمنع غير الموظفين من قراءة الحجوزات والرسائل.
