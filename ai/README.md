# مجلد AI — هيكل RAG + OCR + تقييم (الخطوة 1)

الهيكل الجديد جاهز ويشتغل **أوفلاين تماماً، من غير أي API key**. الـ provider الافتراضي `stub`،
والـ backend مربوط عليه (`POST /api/ai/chat` ينادي `ai/src/answer.ts`).
الـ stub القديم محفوظ كمرجع في `backend/src/ai-legacy-stub.ts` ولا يُستخدم بعد الآن.

## شجرة الملفات

```
ai/
├── README.md                  # ده الملف
├── package.json               # سكربتات: build / eval (تستخدم tsc بتاع الـ backend)
├── tsconfig.json              # TypeScript صارم، يطلع dist/ + ملفات تعريف (.d.ts)
├── eval/
│   └── ground-truth.json      # 5 مستندات اصطناعية (CBC + فيتامين د) مع قيمها الحقيقية
└── src/
    ├── types.ts               # الأنواع المشتركة: Chunk, RetrievedChunk, ChatAnswer, ExtractedFact, SafetyCheck
    ├── config.ts              # الإعدادات من env فقط (AI_PROVIDER/AI_MODEL/AI_TOP_K/AI_TIMEOUT_MS/AI_MAX_CALLS_PER_HOUR)
    ├── safety.ts              # فحص الأمان (رفض التشخيص/العلاج/الجرعة) + تنقية PII من الـ context
    ├── chunks.ts              # تحويل سجل المريض (data.json) إلى chunks قصيرة بمصدر وتاريخ ونوع
    ├── retrieval.ts           # واجهة Embedder + تنفيذ TF-IDF أوفلاين + retrieve(query, chunks, topK)
    ├── prompts.ts             # تعليمات النظام + بناء الـ context القصير من الـ chunks المسترجعة
    ├── citations.ts           # فحص الـ citations: الجملة بلا دليل تتحذف، ولو خلصت الجمل → "مش متسجل"
    ├── answer.ts              # الـ pipeline الكامل: safety → retrieve → prompt → provider → citations
    ├── trace.ts               # أداة رؤية الـ RAG خطوة بخطوة من سطر الأوامر: npm run trace -- "سؤالك"
    ├── ocr.ts                 # واجهة OcrEngine + تنفيذ stub + extractFacts (قيمة + وحدة + ثقة)
    ├── eval.ts                # سكربت التقييم: يقارن استخراج الـ OCR بالـ ground truth ويطلع field accuracy
    └── providers/
        ├── types.ts           # واجهة LlmProvider { generate(prompt) }
        ├── stub.ts            # التنفيذ الافتراضي: إجابة من قسم "المصادر" في الـ prompt
        ├── index.ts           # الـ factory: يختار الـ provider من الـ config، ويرجع للـ stub لو الحقيقي مش مهيأ
        ├── gemini.ts          # TODO (الخطوة 4) — واجهة جاهزة، التنفيذ لسه
        └── claude.ts          # TODO (الخطوة 4) — واجهة جاهزة، التنفيذ لسه
```

## كيف يمشي السؤال في الـ pipeline

1. **الأمان** (`safety.ts`): سؤال تشخيص/علاج/جرعة → رفض ثابت قبل أي شيء.
2. **الاسترجاع** (`retrieval.ts`): السؤال يتحول لـ TF-IDF vector، ويتقارن مع كل chunks السجل، ويرجع أحسن `topK` (الافتراضي 3).
3. **مفيش مصدر** → "مش متسجل" بدل اختراع إجابة.
4. **الـ prompt** (`prompts.ts`): تعليمات النظام + context قصير من الـ chunks (من غير اسم/تليفون/عنوان).
5. **الـ provider** (`providers/`): الـ stub يولّد إجابة من المصادر؛ Gemini/Claude لاحقاً من نفس الواجهة.
6. **فحص الـ citations** (`citations.ts`): كل جملة لازم يكون لها دليل في الـ chunks، وإلا تتحذف.

## التشغيل والاختبار

```bash
# من backend/ — الـ prebuild يبني ai/ أولاً، وبعدين الـ backend
cd backend && npm run build && npm run start:dist
# جرّب: POST /api/ai/chat {"question": "الهيموجلوبين كام؟"}

# التقييم (من ai/)
cd ai && npm run eval
# يطبع field accuracy على الـ 5 مستندات الاصطناعية

# رؤية الـ RAG وهو شغال خطوة بخطوة (من ai/)
cd ai && npm run trace -- "الهيموجلوبين كام؟"
# يطبع: السؤال ← فحص الأمان ← الـ chunks المسترجعة مع الـ scores ← الـ prompt المختصر ← الإجابة + الـ citations
```

## الخطوات الجاية

- **الخطوة 2 — embedding model حقيقي**: استبدال `TfIdfEmbedder` بتنفيذ `Embedder` بموديل multilingual (مثلاً e5) + حفظ الـ vectors؛ لا يتغير أي ملف آخر.
- **الخطوة 3 — OCR حقيقي + validation**: تنفيذ `OcrEngine` بـ Tesseract أو TrOCR على صور/PDF حقيقية، وتكبير `eval/ground-truth.json` (10–20 مستند)، وتسجيل CER + field accuracy — ده رد على ملاحظة المعيد ("Not yet validated").
- **الخطوة 4 — أول مكالمة provider حقيقية**: تنفيذ `providers/gemini.ts` أو `claude.ts` بمفتاح من env فقط، واختبار نفس الـ 3 أسئلة + فحص الـ citations.
- **الخطوة 5 — صياغة overview لملخص الزيارة** (FR-5.7) من عناصر الملخص المعتمد بس، مع رفض أي مسودة من غير citations.
