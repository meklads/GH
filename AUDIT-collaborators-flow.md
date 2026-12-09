# تدقيق مسار نموذج المتعاونين (INBOX 40) — 2026-12-09

قراءة فقط. لم يُرسَل نموذج، ولم تُقرأ قيم أسرار، ولم يُنشر worker. المصدر: `workers/gh-form-proxy.js` (709 سطرًا)، `workers/collaborators-sheet.gs`، `workers/wrangler.toml`، وأمر `wrangler secret list` (أسماء فقط).

## 1) أسماء الأسرار المضبوطة على الـworker `gh-form-proxy`
مضبوطة (5): `BREVO_API_KEY`، `BREVO_LIST_ID`، `SHEET_WEBHOOK_TOKEN`، `SHEET_WEBHOOK_URL`، `WEB3FORMS_ACCESS_KEY`.

**غير مضبوطة** (يقرأها الكود):
| الاسم | الأثر |
|---|---|
| `TURNSTILE_SECRET_KEY` | **لا تحقق Turnstile في الخادم**: الكود يتخطى الفحص عند غيابه (السطران ~188 و~451). أي POST مباشر إلى `/api/form` يمرّ بلا كابتشا. الحماية الوحيدة honeypot (`botcheck`) وتطابق البريدين. |
| `COLLAB_HMAC_SECRET` | يعود التوقيع إلى `WEB3FORMS_ACCESS_KEY` (يعمل، لكن يُفضّل سر مستقل). غير مؤثر الآن لأن مسار التأكيد معطّل (انظر 2). |
| `BREVO_SENDER_EMAIL/NAME` | افتراضي `info@3dgraphicshouse.com` / `Graphics House`. غير مؤثر لأن البريد المعاملاتي لا يُرسل في هذا المسار. |

## 2) المسار الفعلي (يخالف الوصف في المهمة)
1. المتصفح: `collaborators-form.js` يرسل POST إلى `/api/form` بـ`source=collaborator`.
2. `handleForm` ← `handleCollaboratorRequest`: تحقق من الحقول وتطابق `email` و`email_confirm`.
3. **تأكيد Brevo معطّل في الكود**: التعليق «Brevo confirmation removed: accept verified-format submissions directly». يستدعي `finalizeCollaborator` فورًا. دوال `sendBrevoTransactional` وتوكن HMAC وروابط `/api/collaborator/confirm` موجودة لكنها غير مستعملة في هذا المسار.
4. `finalizeCollaborator`: (أ) يرسل إلى Web3Forms (إشعار إلى صندوق المالك + حفظ في لوحة Web3Forms). إن فشل يردّ 502 ولا يكمل. (ب) ثم يضيف صفًا إلى Google Sheet عبر `SHEET_WEBHOOK_URL` برمز `SHEET_WEBHOOK_TOKEN`؛ فشله لا يمنع نجاح الزائر (يُسجَّل في console فقط).
5. Apps Script (`collaborators-sheet.gs`) يضيف الصف، ويرسل رسالة الشكر من Gmail المالك (حسب تعليق الكود).
6. Brevo يُستعمل فقط في `/api/subscribe` (النشرة) وليس في المتعاونين.

## 3) ما يُحفظ وأين
- **Google Sheet** (الورقة الأولى، 18 عمودًا): التاريخ، الاسم الأول، اسم العائلة، البريد، «تأكيد البريد»، الهاتف، المدينة، الدولة، التخصص، سنوات الخبرة، التوفر، رابط المعرض، رابط السيرة، LinkedIn، ملاحظة، اللغة، الحالة (=جديد)، ملاحظات داخلية.
- **Web3Forms**: الاسم، البريد، الهاتف، المدينة، التخصص، رابطا المعرض والسيرة، الرسالة، وسم «Email verified: yes». يُحفظ في لوحة Web3Forms وفي بريد المالك.
- **Brevo**: لا شيء للمتعاونين.
- **Cloudflare**: لا تخزين (لا KV/D1 للمتعاونين).

## 4) مخاطر وملاحظات
1. **ادعاء كاذب في الشيت والرسالة**: عمود «تأكيد البريد» يُكتب دائمًا «مؤكد»، ورسالة Web3Forms تقول `Email verified: yes`، بينما لا يوجد تأكيد حقيقي (مجرد تطابق إدخالين). يضلّل من يقرأ القائمة.
2. **لا كابتشا في الخادم** (`TURNSTILE_SECRET_KEY` غير مضبوط): يمكن إغراق الشيت وصندوق المالك بطلبات مباشرة. الحل بيد المالك: إضافة السر (مفتاح Turnstile الموجود في الصفحات مع سره من لوحة Cloudflare). لا أفعله.
3. الصف يُضاف بعد نجاح Web3Forms فقط؛ لو تعطل Web3Forms ضاع الطلب كله رغم سلامة الشيت.
4. روابط المعرض/السيرة تُحفظ كما أُدخلت (لا فحص نطاق)، فاحذر فتحها دون حذر.
5. لا حذف/تصدير موثق للبيانات الشخصية (الاسم، البريد، الجوال) عند الطلب، ولا نص خصوصية مرتبط بالنموذج تحققتُ منه.
6. التحقق من أن النسخة الحية تطابق `gh-form-proxy.js` في main لم يُجرَ (لا قراءة للكود المنشور).

## 5) أرخص ربط بـZoho CRM (اقتراح فقط، لا تنفيذ)
**الأرخص بلا كود جديد في الـworker ولا خدمة مدفوعة: Web-to-Lead عبر Apps Script الموجود.**
- في Zoho CRM (النسخة المجانية تكفي لـ3 مستخدمين، يتحقق المالك من باقته): أنشئ Web Form للـLeads بحقول مخصصة (التخصص، المدينة، الدولة، الخبرة، التوفر، الروابط) مع مصدر «Collaborator».
- من كود الـembed للنموذج يؤخذ مفتاحان (`xnQsjsdp`, `xmIwtLD`) وعنوان الإرسال. لا OAuth ولا refresh token.
- في `collaborators-sheet.gs` بعد `appendRow`: استدعاء `UrlFetchApp.fetch(<رابط Zoho>, {method:'post', payload:{...}})` داخل try/catch حتى لا يكسر الشيت. المفتاحان في Script Properties لا في الكود.
- الكلفة: 0 ريال إضافي. الجهد: نحو ساعة. يبقى الشيت مصدرًا احتياطيًا.
- البديل الأنظف لاحقًا: Zoho CRM API v6 (Contacts/Leads) بـOAuth Self Client، أي تحديث وتكرار ومنع ازدواج، لكن يحتاج client id/secret وrefresh token (للمالك) وصيانة تجديد.
- **لا يلزم** Zoho Flow أو Zapier (مدفوعان عند الحجم). Brevo لا يلزم لهذا الربط.
- القرارات للمالك: هل Zoho CRM مفعّل أصلًا وبأي باقة، وأي وحدة (Leads أم وحدة مخصصة «متعاونون»)، وإصدار مفاتيح Web-to-Lead. لم ألمس أي مفتاح Zoho.

## توصيات بترتيب الأثر (كلها تحتاج موافقة ونشرًا من المالك)
1. ضبط `TURNSTILE_SECRET_KEY`.
2. تعديل نص «مؤكد» إلى «غير مؤكد (تطابق إدخالين)» في الـ.gs وAPPEND، أو إعادة تفعيل تأكيد Brevo.
3. ربط Zoho Web-to-Lead كما أعلاه.
