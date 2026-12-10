# Marjea frontend — نموذج أولي

Vite + React + TypeScript. عربي RTL أولاً، وضع فاتح وداكن، والداتا بتيجي من الـ backend فعلاً (fetch) — ولو الباك إند مش شغال، بتتعرض داتا احتياطية محلية مع تنبيه واضح.

## التشغيل (Windows PowerShell)

```powershell
cd frontend
npm install
npm run dev
```

الفرونت يشتغل على `http://localhost:5173`

## الصفحات

- الرئيسية، ملفي الطبي، المستندات، التايم لاين، الزيارات، الملخص للطبيب، كارت الطوارئ، المساعدة والدعم
- مساعد مرجع العائم (chat widget) في كل الصفحات — بيكلم `POST /api/ai/chat`

## متغيرات البيئة

`VITE_API_URL` — عنوان الـ backend (الافتراضي `http://localhost:4000`)

## Build للإنتاج

```powershell
npm run build
npm run preview
```
