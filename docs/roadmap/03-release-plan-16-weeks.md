# 03) Release Plan - 16 Weeks

## 1. نظرة عامة
- إجمالي المدة: **16 أسبوعًا**
- أسلوب التنفيذ: **8 Sprints** (كل Sprint = أسبوعين)
- الهدف: إطلاق Pilot مستقر في متجر فعلي واحد.

## 2. الخطة المرحلية

| المرحلة | الأسابيع | الهدف | المخرجات |
|---|---:|---|---|
| Discovery & Scope | 1 | تثبيت المتطلبات وقرار ORM | PRD مختصر + ERD + خطة MVP معتمدة |
| Foundation & Security | 2-3 | تجهيز القاعدة التقنية الآمنة | Skeleton آمن + DB setup + IPC baseline |
| POS Core | 4-6 | بناء تدفق البيع الأساسي | Catalog + Cart + Checkout نقدي |
| Invoice & Printing | 7-8 | فواتير وطباعة موثوقة | Invoice lifecycle + ESC/POS queue |
| Cashier & Shift | 9-10 | إدارة تشغيل يومية | Users/Roles + Open/Close shift |
| Controls & Audit | 11 | ضبط العمليات الحساسة | Refund/Void + Audit logs |
| Reports & Backup | 12-13 | تقارير ونسخ احتياطي | Daily reports + backup/restore |
| Hardening & Pilot | 14-16 | ثبات وأداء وإطلاق تجريبي | QA pass + installer + pilot feedback |

## 3. Milestones
1. **M1 - Foundation Ready (نهاية الأسبوع 3)**  
   التطبيق يقلع، IPC آمن، DB جاهزة.
2. **M2 - Sale Flow Ready (نهاية الأسبوع 6)**  
   بيع كامل بدون طباعة.
3. **M3 - Print Ready (نهاية الأسبوع 8)**  
   البيع + الإيصال يعملان بثبات.
4. **M4 - Store Operation Ready (نهاية الأسبوع 11)**  
   ورديات وصلاحيات وعمليات حساسة.
5. **M5 - Pilot Release (نهاية الأسبوع 16)**  
   نسخة تجريبية قابلة للتشغيل في بيئة حقيقية.

## 4. Go/No-Go Gates
- Gate 1 (Week 3): تحقق من متطلبات الأمان الأساسية.
- Gate 2 (Week 8): تحقق من موثوقية الطباعة وعدم تجمد الواجهة.
- Gate 3 (Week 13): تحقق من سلامة التقارير والاستعادة.
- Gate 4 (Week 16): تحقق من KPIs الدنيا قبل الإطلاق التجريبي.

## 5. إدارة التغييرات
- أي تغيير خارج MVP بعد الأسبوع 6 يدخل قائمة Phase 2.
- التغييرات الحرجة فقط تدخل Sprint الجاري.
- كل تغيير يجب أن يمر عبر Impact Check:
  - تأثير على الأداء
  - تأثير على الأمان
  - تأثير على الاستقرار

## 6. خطة Pilot
- مدة الـ Pilot: 7 أيام تشغيل فعلية.
- المتابعة اليومية:
  - زمن فتح التطبيق
  - زمن checkout
  - معدل فشل الطباعة
  - عدد الأعطال الحرجة
- اجتماع نهاية Pilot لإقرار:
  - Launch production
  - أو أسبوع Hardening إضافي

