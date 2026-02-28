# 02) Technical Architecture - المعمارية التقنية

## 1. المبادئ
- فصل صارم:  
  - **Main Process**: قاعدة البيانات، الطباعة، الملفات، IPC Handlers.  
  - **Renderer Process**: React UI فقط.  
  - **Preload**: Context Bridge API آمن ومحدود.
- البساطة أولًا: خدمة واحدة لكل مسؤولية واضحة.
- Offline-first: SQLite محلي كمصدر الحقيقة.

## 2. Stack المعتمد
- Electron + Vite + React (TypeScript).
- Tailwind CSS + shadcn/ui (Radix primitives).
- SQLite + `better-sqlite3`.
- ORM: Prisma أو Drizzle (قرار نهائي في Sprint 1).
- طباعة: `escpos` أو `node-thermal-printer`.
- حالة واجهة: Zustand.

## 3. هيكل مجلدات مقترح
```txt
src/
  main/
    bootstrap/
    ipc/
    db/
    services/
      printer/
      invoices/
      shifts/
    security/
  preload/
    index.ts
    api/
  renderer/
    app/
    pages/
    components/
    features/
    stores/
    hooks/
    lib/
```

## 4. إعدادات أمان Electron (إلزامي)
- `nodeIntegration: false`
- `contextIsolation: true`
- `sandbox: true` (إن أمكن بحسب المكتبات المستخدمة)
- `enableRemoteModule: false`
- CSP مناسب في الإنتاج.
- منع فتح نوافذ وروابط غير موثوقة (`setWindowOpenHandler`).

## 5. IPC Contract Strategy
- جميع الواجهات عبر `ipcRenderer.invoke`.
- قنوات مسماة حسب use-case وليس حسب table:
  - `pos:get-products`
  - `pos:create-sale`
  - `invoice:get-by-id`
  - `printer:print-receipt`
  - `shift:open`
  - `shift:close`
  - `report:get-daily-summary`
  - `backup:create`
  - `backup:restore`
- التحقق من المدخلات في Main قبل التنفيذ.

## 6. طبقة البيانات
- SQLite مع:
  - `PRAGMA journal_mode = WAL`
  - `PRAGMA synchronous = NORMAL`
  - فهارس على الأعمدة الحرجة للبحث والتقارير.
- المعاملات:
  - `create-sale` يجب أن يكون transaction واحدة:
    1) إنشاء invoice
    2) إدراج invoice items
    3) تسجيل payment
    4) تحديث totals

## 7. نموذج بيانات مبدئي
- `users` (id, name, pin_hash, role, is_active, created_at)
- `shifts` (id, user_id, opened_at, closed_at, opening_cash, closing_cash, variance)
- `categories` (id, name, is_active)
- `products` (id, category_id, name, price, sku, is_active, updated_at)
- `invoices` (id, invoice_no, shift_id, cashier_id, subtotal, discount, tax, total, paid, status, created_at)
- `invoice_items` (id, invoice_id, product_id, qty, unit_price, line_total)
- `payments` (id, invoice_id, method, amount, paid_at)
- `audit_logs` (id, user_id, action, entity, entity_id, meta_json, created_at)
- `settings` (key, value_json)

## 8. خدمة الطباعة
- طباعة تتم فقط في Main.
- Queue بسيطة للتعامل مع تعدد الطلبات.
- سياسة إعادة المحاولة:
  - retry مرتين كحد أقصى.
  - timeout لكل عملية.
- في حال الفشل:
  - إظهار Toast واضح في الواجهة.
  - الاحتفاظ بالفاتورة وعدم فقدان البيع.

## 9. الأداء
- تقليل IPC chatter (نداءات مجمّعة).
- منع re-render غير الضروري عبر Zustand selectors و`React.memo`.
- تحميل Lazy للشاشات غير الحرجة.
- مبدأ: شاشة الكاشير يجب أن تفتح فورًا والباقي يؤجّل.

## 10. الرصد والتتبع
- Logger موحد في Main + ملفات دورية.
- Track للأخطاء الحرجة:
  - DB failures
  - Printer failures
  - Unhandled IPC exceptions

