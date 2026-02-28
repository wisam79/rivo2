# 04) MVP Sprint Backlog

## Sprint 1 (Week 1-2): Foundation
### أهداف
- تجهيز مشروع Electron + React + Vite.
- إعداد Tailwind + shadcn/ui.
- إنشاء Preload API آمن أولي.

### Stories
1. كبداية مشروع، أحتاج هيكل مجلدات واضح بين Main/Renderer/Preload.
2. كمسؤول أمان، أحتاج تعطيل `nodeIntegration` وتفعيل `contextIsolation`.
3. كمطور، أحتاج IPC typed contract أساسي.

### Acceptance Criteria
- التطبيق يعمل dev وbuild محليًا.
- لا يوجد وصول Node مباشر من Renderer.
- قناة اختبار IPC تعمل عبر invoke فقط.

## Sprint 2 (Week 3-4): Database & Product Catalog
### أهداف
- إعداد SQLite + ORM + migrations.
- CRUD منتجات وتصنيفات.
- بحث سريع بالاسم/SKU.

### Acceptance Criteria
- إنشاء/تعديل/تعطيل منتج يعمل.
- زمن البحث < 120ms على بيانات اختبار متوسطة.
- migration script موثق ويعمل بدون كسر.

## Sprint 3 (Week 5-6): POS Cart & Checkout
### أهداف
- شاشة كاشير كاملة.
- إضافة/تعديل/حذف عناصر السلة.
- حساب الضريبة والخصم والإجمالي.

### Acceptance Criteria
- checkout نقدي ينجز أقل من 800ms.
- validation يمنع totals غير منطقية.
- رسائل خطأ واضحة عند فشل العملية.

## Sprint 4 (Week 7-8): Invoices & ESC/POS
### أهداف
- توليد رقم فاتورة.
- حفظ الفاتورة وعناصرها ودفعها داخل transaction.
- طباعة إيصال عبر queue.

### Acceptance Criteria
- بيع + طباعة end-to-end يعمل.
- إذا الطابعة مفصولة: لا فقدان للفاتورة + Toast مناسب.
- retry policy مطبقة ومقاسة.

## Sprint 5 (Week 9-10): Users, Roles, Shifts
### أهداف
- مستخدمون بصلاحيات (Owner/Manager/Cashier).
- فتح وردية وإغلاقها.
- تقرير إغلاق وردية.

### Acceptance Criteria
- PIN login يعمل وفق الدور.
- لا يسمح بإغلاق وردية بدون صلاحية.
- تقرير نهاية الوردية صحيح حسابيًا.

## Sprint 6 (Week 11-12): Refund, Void, Audit
### أهداف
- تنفيذ refund/void بضوابط واضحة.
- تسجيل audit logs لكل عملية حساسة.

### Acceptance Criteria
- كل إجراء حساس يُسجل بهوية المنفذ.
- القيود على الصلاحيات مطبقة بالكامل.
- أثر العملية ينعكس مباشرة في التقارير.

## Sprint 7 (Week 13-14): Reports & Backup
### أهداف
- تقارير يومية/فترة.
- تصدير CSV.
- نسخ احتياطي + استعادة.

### Acceptance Criteria
- report daily يطابق إجماليات الفواتير.
- restore يعيد النظام لحالة قابلة للتشغيل.
- توثيق مسار النسخ والاستعادة للمستخدم.

## Sprint 8 (Week 15-16): Hardening & Pilot
### أهداف
- تحسين الأداء.
- تثبيت installer.
- تشغيل Pilot فعلي.

### Acceptance Criteria
- Crash-free يتجاوز 99.5% في بيئة الاختبار.
- cold start أقل من 3 ثوانٍ.
- قائمة bugs الحرجة = صفر قبل الإطلاق.

## Definition of Done (لكل Sprint)
- كود مغطى باختبارات وحدة/تكامل للجزء الحرج.
- Error handling موجود في Main وRenderer.
- لا توجد قنوات IPC غير موثقة.
- مراجعة أمنية أساسية مكتملة.
- توثيق موجز للميزة مضاف.

