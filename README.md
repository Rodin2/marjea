# مرجع · Marjea — نموذج أولي شغال

منصة سجل صحي شخصي وتجهيز زيارات (عربي RTL أولاً + إنجليزي). النموذج ده للعرض والتجربة فقط.

> **كل الداتا اصطناعية** — المريضة «سلمى محمود» شخصية خيالية من الاسكرينات. مفيش بيانات حقيقية، ومفيش API keys.

## التقنية

- **Frontend:** Vite + React + TypeScript — `frontend/`
- **Backend:** Node.js + Express + TypeScript — `backend/` (الداتا من ملف JSON محلي، لا PostgreSQL في النسخة المحلية)
- **AI:** لسه stub قواعدية في `backend/src/ai.ts` — مكان التكامل الحقيقي (OCR/RAG) موصوف في `ai/README.md`

## التشغيل على Windows (PowerShell) — خطوة بخطوة

> لازم يكون Node.js متسطب (الإصدار المستخدم في التطوير v24). اتأكدي بالأمر: `node -v`

### 1) افتحي PowerShell في فولدر المشروع

```powershell
cd C:\path\to\graduation-project
```

### 2) شغّلي الباك إند (نافذة PowerShell أولى)

```powershell
cd backend
npm install
npm run dev
```

هتشوفي: `Marjea backend running on http://localhost:4000`

### 3) شغّلي الفرونت إند (نافذة PowerShell تانية)

```powershell
cd frontend
npm install
npm run dev
```

هتشوفي: `Local: http://localhost:5173/`

### 4) افتحي المتصفح

- التطبيق: **http://localhost:5173**
- فحص الباك إند: **http://localhost:4000/api/health**

## اللغة والكلندر

- **تبديل اللغة:** زرار «🌐 EN | عربي» في الشريط العلوي بجانب زرار الوضع الداكن — يبدّل فوراً بين العربية (RTL، خط Cairo) والإنجليزية (LTR، خط Inter) بدون إعادة تحميل، ويُحفظ الاختيار في `localStorage` (`marjea-lang`). كل تسميات الواجهة مترجمة، والداتا الاصطناعية من الباك إند تبقى عربية لكن التسميات الشائعة (أنواع المستندات، الحالات، أسماء التحاليل والأدوية) تُترجم في الفرونت إند عبر `frontend/src/i18n.tsx`. إجابات الشات من الباك إند نفسها تبقى عربية (الـ backend لم يتغيّر).
- **الكلندر التفاعلي (صفحة التايم لاين):** اضغطي على يوم في التقويم لعرض سجلات ذلك اليوم فقط، وعلى شهر من شبكة الشهور لعرض سجلات الشهر، وعلى السنة لعرض سجلات السنة. أزرار «اليوم / آخر 7 أيام / آخر 3 شهور / هذا العام» والفترات المخصصة (من / إلى) تعمل فعلاً وتغيّر عدد «سجلات في الفترة»، ولو مفيش سجلات تظهر رسالة واضحة مع زر «عرض الكل». فلاتر النوع تعمل مع فلترة الفترة معاً. النطاق الافتراضي: 1 أكتوبر – 9 ديسمبر 2026 (نطاق الداتا الاصطناعية).

## الـ Ports

| الخدمة | الرابط |
| --- | --- |
| Frontend (Vite) | http://localhost:5173 |
| Backend (Express) | http://localhost:4000 |

## الـ API

| Method | Endpoint | الوصف |
| --- | --- | --- |
| GET | `/api/health` | حالة الخدمة |
| GET | `/api/profile` | بيانات المريضة + الأدوية |
| GET | `/api/documents` | المستندات (16) |
| GET | `/api/timeline` | سجلات التايم لاين (5) |
| GET | `/api/visits` | الزيارة الجاية والسابقة وملخص الزيارة |
| GET | `/api/summary` | الملخص للطبيب |
| POST | `/api/ai/chat` | `{ "question": "..." }` — إجابة قواعدية مع citations، ورفض ثابت للتشخيص/العلاج/الجرعة |

## أشهر مشكلتين وحلهم

### 1) `Port 4000 is already in use` أو `Port 5173 is already in use`
معناها إن الخدمة شغالة أصلاً في نافذة تانية. اقفلي النافذة القديمة، أو غيّري الـ port:
```powershell
# للباك إند:
$env:PORT=4001; npm run dev
# للفرونت:
npm run dev -- --port 5174
```

### 2) `npm install` بيقف أو بيطلع خطأ شبكة
اتأكدي إن الإنترنت شغال، وامسحي الكاش وجرّبي تاني:
```powershell
npm cache clean --force
npm install
```
ولو المشكلة مستمرة، جرّبي من شبكة تانية أو VPN — سيرفر npm أحياناً بيتأخر في مصر.

## خريطة الملفات

```
graduation-project/
├── frontend/            # Vite + React + TS (الصفحات والـ chat widget)
├── backend/             # Express + TS
│   └── src/
│       ├── index.ts     # الـ API
│       ├── ai.ts        # المساعد القواعدي (stub)
│       └── data.json    # الداتا الاصطناعية
├── ai/                  # README بخطة تكامل OCR/RAG
└── docs/
    ├── ANALYSIS.md      # تحليل الكتاب والعرض
    └── screenshots/     # اسكرينات التصميم (21 صورة)
```
