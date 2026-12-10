# Marjea backend — نموذج أولي

Express + TypeScript. الداتا اصطناعية من `src/data.json` (لا PostgreSQL ولا API keys هنا).

## التشغيل (Windows PowerShell)

```powershell
cd backend
npm install
npm run dev
```

الباك إند يشتغل على `http://localhost:4000`

## Endpoints

| Method | Endpoint | الوصف |
| --- | --- | --- |
| GET | `/api/health` | حالة الخدمة |
| GET | `/api/profile` | بيانات المريضة والأدوية |
| GET | `/api/documents` | المستندات (16) |
| GET | `/api/timeline` | سجلات التايم لاين |
| GET | `/api/visits` | الزيارة الجاية والسابقة وملخص الزيارة |
| GET | `/api/summary` | الملخص للطبيب |
| POST | `/api/ai/chat` | `{ "question": "..." }` — إجابة قواعدية مع citations، ورفض ثابت للتشخيص/العلاج/الجرعة |

مثال:

```powershell
curl http://localhost:4000/api/health
curl -X POST http://localhost:4000/api/ai/chat -H "Content-Type: application/json" -d "{\"question\": \"الهيموجلوبين 10.4 ده خطر؟\"}"
```
