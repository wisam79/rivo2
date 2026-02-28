# 05) Quality & Security Checklist

## 1. Security Checklist (Electron + IPC)
- [ ] `nodeIntegration` معطّل في كل BrowserWindow.
- [ ] `contextIsolation` مفعّل.
- [ ] Preload يعرّض API محدودًا فقط.
- [ ] لا يوجد `eval` أو تحميل remote code.
- [ ] التحقق من مدخلات IPC في Main.
- [ ] تقييد `window.open` والروابط الخارجية.
- [ ] عدم تخزين أسرار حساسة بنص صريح.

## 2. Data Safety Checklist (SQLite)
- [ ] WAL mode مفعّل.
- [ ] جميع عمليات البيع داخل transaction.
- [ ] فهارس للحقول المستخدمة في البحث والتقارير.
- [ ] نسخ احتياطي دوري (يدوي/مجدول حسب الإصدار).
- [ ] اختبار restore مجرب قبل أي release.

## 3. Printing Reliability Checklist
- [ ] queue للطباعة في Main process.
- [ ] retry policy واضحة.
- [ ] timeout للطباعة.
- [ ] رسالة UI واضحة عند فشل الطباعة.
- [ ] إمكانية إعادة طباعة فاتورة محفوظة.

## 4. Testing Strategy
### Unit Tests
- حسابات totals/discount/tax.
- validators لمدخلات IPC.

### Integration Tests
- create-sale end-to-end مع DB.
- invoice + print flow مع mock للطابعة.

### E2E/Manual
- تشغيل وردية كاملة (فتح، بيع، إغلاق).
- سيناريو انقطاع طابعة أثناء checkout.
- سيناريو استعادة backup بعد عطل.

## 5. Performance Checklist
- [ ] Cold start < 3s.
- [ ] Product search < 120ms.
- [ ] Checkout < 800ms.
- [ ] أول Print command < 2s.
- [ ] لا يوجد تجمد UI عند أخطاء IO/Printer.

## 6. Release Readiness Checklist
- [ ] Installer تم اختباره على جهاز نظيف.
- [ ] إعدادات التشغيل الافتراضية سليمة.
- [ ] Logs تعمل ويمكن الوصول لها بسهولة.
- [ ] قائمة Bugs الحرجة = صفر.
- [ ] توثيق تشغيل المستخدم النهائي جاهز.

