-- Idempotent migration: create whatsapp_templates and seed the default messages.
CREATE TABLE IF NOT EXISTS whatsapp_templates (
  id TEXT PRIMARY KEY,
  audience TEXT NOT NULL CHECK (audience IN ('teacher', 'school')),
  label_ar TEXT NOT NULL,
  label_en TEXT NOT NULL,
  body_ar TEXT NOT NULL,
  body_en TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0,
  is_active BOOLEAN NOT NULL DEFAULT TRUE,
  updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS whatsapp_templates_audience_sort_idx ON whatsapp_templates (audience, sort_order);

-- Remove the earlier camelCase table created during development, if present.
DROP TABLE IF EXISTS "WhatsAppTemplate";

-- Seed defaults once; re-running never duplicates rows or overwrites edits.
INSERT INTO whatsapp_templates (id, audience, label_ar, label_en, body_ar, body_en, sort_order, is_active, updated_at)
VALUES ('default-teacher-welcome', 'teacher', 'ترحيب', 'Welcome', 'السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. أنا من فريق مُعلِّم، وصلنا ملفك وشكرًا لثقتك فينا. هنراجعه بعناية ولو فيه وظيفة مناسبة ليك هنكلمك على نفس الرقم ده. بنتمنالك يوم سعيد بإذن الله.', 'Peace be upon you, Mr. {teacher_name}, hope you''re doing well. I''m from the Muallem team — we received your profile and thank you for trusting us. We''ll review it carefully and contact you on this same number if a suitable job comes up. Wishing you a lovely day, God willing.', 1, TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO whatsapp_templates (id, audience, label_ar, label_en, body_ar, body_en, sort_order, is_active, updated_at)
VALUES ('default-teacher-nominate', 'teacher', 'ترشيح لوظيفة', 'Job nomination', 'السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. أنا من فريق مُعلِّم، عندنا وظيفة {subject} [[في {area}]] وحسّينا إنها تناسبك. تحب نرشحك ليها؟ بنتمنالك يوم سعيد بإذن الله.', 'Peace be upon you, Mr. {teacher_name}, hope you''re doing well. I''m from the Muallem team — we have a {subject} opening [[in {area}]] and we think it could be a great fit for you. Would you like us to nominate you? Wishing you a lovely day, God willing.', 2, TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO whatsapp_templates (id, audience, label_ar, label_en, body_ar, body_en, sort_order, is_active, updated_at)
VALUES ('default-teacher-cv', 'teacher', 'طلب السيرة الذاتية', 'CV request', 'السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. محتاجين منك خدمة صغيرة: السيرة الذاتية PDF عشان نكمّل ملفك ونرشحك للمدارس، وشكرًا لتعاونك. بنتمنالك يوم سعيد بإذن الله.', 'Peace be upon you, Mr. {teacher_name}, hope you''re doing well. Could you do us a small favour and send your CV as a PDF so we can complete your profile and nominate you to schools? Thanks for your cooperation. Wishing you a lovely day, God willing.', 3, TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO whatsapp_templates (id, audience, label_ar, label_en, body_ar, body_en, sort_order, is_active, updated_at)
VALUES ('default-teacher-interview', 'teacher', 'مقابلة أونلاين', 'Online interview', 'السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. حابين نتعرف عليك أكتر في مقابلة قصيرة أونلاين، إيه الأوقات اللي تناسبك؟ بنتمنالك يوم سعيد بإذن الله.', 'Peace be upon you, Mr. {teacher_name}, hope you''re doing well. We''d love to get to know you better in a short online interview — what times work best for you? Wishing you a lovely day, God willing.', 4, TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO whatsapp_templates (id, audience, label_ar, label_en, body_ar, body_en, sort_order, is_active, updated_at)
VALUES ('default-teacher-questions', 'teacher', 'البدء والراتب', 'Start date & salary', 'السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. سؤالين بس قبل الترشيح: تقدر تبدأ إمتى، والراتب المتوقع كام؟ شكرًا لتفهّمك. بنتمنالك يوم سعيد بإذن الله.', 'Peace be upon you, Mr. {teacher_name}, hope you''re doing well. Just two quick questions before nominating you: when can you start, and what salary are you expecting? Thanks for your understanding. Wishing you a lovely day, God willing.', 5, TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO whatsapp_templates (id, audience, label_ar, label_en, body_ar, body_en, sort_order, is_active, updated_at)
VALUES ('default-teacher-follow-up', 'teacher', 'متابعة', 'Follow-up', 'السلام عليكم أستاذ {teacher_name}، إن شاء الله تكون بخير يا فندم. بتابع معاك بخصوص {subject}، ولو محتاج أي حاجة أنا تحت أمرك. بنتمنالك يوم سعيد بإذن الله.', 'Peace be upon you, Mr. {teacher_name}, hope you''re doing well. Following up with you about {subject}, and if you need anything at all, I''m at your service. Wishing you a lovely day, God willing.', 6, TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO whatsapp_templates (id, audience, label_ar, label_en, body_ar, body_en, sort_order, is_active, updated_at)
VALUES ('default-school-welcome', 'school', 'ترحيب', 'Welcome', 'السلام عليكم، إن شاء الله تكونوا بخير يا فندم. أنا من فريق مُعلِّم، حساب المدرسة اتفعّل، وأي حاجة تحتاجوها في نشر وظيفة أو استيراد مدرسين إحنا تحت أمركم. بنتمنالكم يوم سعيد بإذن الله.', 'Peace be upon you, hope you''re all doing well. I''m from the Muallem team — your school account is now active, and whenever you need help posting a job or importing teachers, we''re at your service. Wishing you a lovely day, God willing.', 1, TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO whatsapp_templates (id, audience, label_ar, label_en, body_ar, body_en, sort_order, is_active, updated_at)
VALUES ('default-school-chase', 'school', 'متابعة إعلان', 'Job follow-up', 'السلام عليكم، إن شاء الله تكونوا بخير يا فندم. أنا من فريق مُعلِّم، حابين نتطمن: إعلان وظيفة {subject} لسه مفتوح؟ عندنا مدرسين مناسبين ليه. بنتمنالكم يوم سعيد بإذن الله.', 'Peace be upon you, hope you''re all doing well. I''m from the Muallem team — just checking in: is the {subject} job posting still open? We have suitable teachers for it. Wishing you a lovely day, God willing.', 2, TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO whatsapp_templates (id, audience, label_ar, label_en, body_ar, body_en, sort_order, is_active, updated_at)
VALUES ('default-school-propose', 'school', 'ترشيح مرشحين', 'Propose candidates', 'السلام عليكم، إن شاء الله تكونوا بخير يا فندم. أنا من فريق مُعلِّم، عندنا {count} مدرسين لمادة {subject} [[في {area}]]، تحبوا نبعتلكم ملفاتهم؟ بنتمنالكم يوم سعيد بإذن الله.', 'Peace be upon you, hope you''re all doing well. I''m from the Muallem team — we have {count} teachers for {subject} [[in {area}]], would you like us to send you their profiles? Wishing you a lovely day, God willing.', 3, TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO whatsapp_templates (id, audience, label_ar, label_en, body_ar, body_en, sort_order, is_active, updated_at)
VALUES ('default-school-match', 'school', 'مطابقة', 'Match', 'السلام عليكم، إن شاء الله تكونوا بخير يا فندم. أنا من فريق مُعلِّم، فيه مدرس مطابق لإعلان {vacancy_title}، تحبوا نبعتلكم ملفه؟ بنتمنالكم يوم سعيد بإذن الله.', 'Peace be upon you, hope you''re all doing well. I''m from the Muallem team — we have a teacher who matches your {vacancy_title} posting, would you like us to send you their profile? Wishing you a lovely day, God willing.', 4, TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

INSERT INTO whatsapp_templates (id, audience, label_ar, label_en, body_ar, body_en, sort_order, is_active, updated_at)
VALUES ('default-school-confirm', 'school', 'تأكيد بيانات', 'Confirm details', 'السلام عليكم، إن شاء الله تكونوا بخير يا فندم. أنا من فريق مُعلِّم، محتاجين نتأكد من بيانات المدرسة عشان الإعلان يظهر صح، وشكرًا لتعاونكم. بنتمنالكم يوم سعيد بإذن الله.', 'Peace be upon you, hope you''re all doing well. I''m from the Muallem team — we need to verify the school details so the job posting appears correctly, and thank you for your cooperation. Wishing you a lovely day, God willing.', 5, TRUE, NOW())
ON CONFLICT (id) DO NOTHING;

