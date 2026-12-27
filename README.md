# ATYSIGHTS

## ١. Supabase
1. اعمل مشروع جديد، وفي SQL Editor شغّل `supabase/migrations/001.sql`.
2. من Authentication: اقفل التسجيل العام (Allow new users to sign up)، وضيف مستخدم واحد من Users.
3. خلّيه أدمن: `insert into admins select id from auth.users where email='you@example.com';`

## ٢. Cloudinary
1. انسخ Cloud name و API key و API secret.
2. من Settings ثم Security فعّل توصيل ملفات PDF.
3. من فولدر المشروع:

```
npx supabase login
npx supabase link --project-ref YOUR_REF
npx supabase secrets set CLOUDINARY_CLOUD_NAME=x CLOUDINARY_API_KEY=x CLOUDINARY_API_SECRET=x
npx supabase functions deploy sign
```

## ٣. التشغيل و Vercel
1. انسخ `.env.example` إلى `.env.local` وحط الـ URL و anon key.
2. `npm install` وبعدين `npm run dev`.
3. ارفع الكود على GitHub، واعمل Import في Vercel، وضيف نفس المتغيرين، واضغط Deploy.

لوحة التحكم على `/admin`.
