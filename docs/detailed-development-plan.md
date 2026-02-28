# خطة التطوير الشاملة - Rivo POS
## الإصدار 2.0 - خطة تنفيذية تفصيلية

---

## الجدول التنفيذي

| # | الفصل | الصفحات |
|---|-------|---------|
| 1 | تحليل الوضع الحالي | 3-8 |
| 2 | رؤية المنتج المستقبلية | 9-14 |
| 3 | خطة التطوير المرحلية | 15-40 |
| 4 | المتطلبات التقنية | 41-50 |
| 5 | إدارة المخاطر | 51-55 |
| 6 | الموارد والميزانية | 56-60 |
| 7 | معايير الجودة | 61-65 |

---

# الفصل 1: تحليل الوضع الحالي

## 1.1 هيكل المشروع الحالي

```
rivo/
├── 📁 src/
│   ├── 📁 main/                    # Electron Main Process
│   │   ├── 📁 db/                  # Database Layer
│   │   │   ├── client.ts           # DB Connection & Init
│   │   │   └── schema.ts           # Drizzle Schema
│   │   ├── 📁 ipc/                 # IPC Handlers
│   │   │   ├── index.ts            # Channel Registration
│   │   │   └── validators.ts       # Zod Schemas
│   │   ├── 📁 services/            # Business Logic
│   │   │   ├── auth-service.ts
│   │   │   ├── sale-service.ts
│   │   │   ├── shift-service.ts
│   │   │   ├── product-service.ts
│   │   │   ├── report-service.ts
│   │   │   ├── printer-service.ts
│   │   │   ├── backup-service.ts
│   │   │   ├── audit-service.ts
│   │   │   └── user-service.ts
│   │   └── index.ts                # Main Entry
│   ├── 📁 preload/                 # Secure Bridge
│   │   └── index.ts                # Exposed API
│   ├── 📁 renderer/                # React UI
│   │   ├── 📁 components/          # UI Components
│   │   ├── 📁 stores/              # Zustand Stores
│   │   ├── 📁 lib/                 # Utilities
│   │   └── App.tsx                 # Main App
│   └── 📁 shared/                  # Shared Types
│       ├── domain.ts               # Domain Models
│       ├── channels.ts             # IPC Channels
│       └── preload-api.ts          # API Types
├── 📁 docs/roadmap/                # Documentation
└── package.json
```

## 1.2 الميزات المنفذة حالياً

### ✅ جاهزة للإنتاج
| الميزة | الحالة | الاختبارات |
|--------|--------|------------|
| إدارة المستخدمين والأدوار | ✅ مكتملة | ❌ لا توجد |
| الورديات (فتح/إغلاق) | ✅ مكتملة | ❌ لا توجد |
| إدارة المنتجات | ✅ مكتملة | ❌ لا توجد |
| سلة المشتريات | ✅ مكتملة | ❌ لا توجد |
| إتمام البيع | ✅ مكتملة | ❌ لا توجد |
| الفواتير والبحث | ✅ مكتملة | ❌ لا توجد |
| Audit Logs | ✅ مكتملة | ❌ لا توجد |
| النسخ الاحتياطي والاستعادة | ✅ مكتملة | ❌ لا توجد |
| التقارير اليومية | ✅ مكتملة | ❌ لا توجد |

### ⚠️ تحتاج إكمال
| الميزة | الحالة | المشكلة |
|--------|--------|---------|
| الطباعة | ⚠️ ناقصة | Mock implementation فقط |
| إدارة المخزون | ❌ غير موجودة | لا يوجد تتبع للكميات |
| طرق الدفع | ⚠️ محدودة | نقدي فقط |
| التخصيص | ❌ غير موجود | لا يوجد إعدادات |

## 1.3 التحليل التقني

### نقاط القوة
```typescript
// 1. أمان ممتاز
const securityScore = {
  contextIsolation: true,      // ✅
  nodeIntegration: false,      // ✅
  sandbox: true,               // ✅
  ipcValidation: 'Zod',        // ✅
  preloadExposure: 'minimal',  // ✅
  auditLogging: true           // ✅
};

// 2. معمارية نظيفة
const architectureScore = {
  separationOfConcerns: 10,    // ✅
  typeSafety: 10,              // ✅
  codeOrganization: 9,         // ✅
  errorHandling: 7,            // ⚠️
  testing: 0                   // ❌
};

// 3. قاعدة بيانات متينة
const databaseScore = {
  engine: 'SQLite+better-sqlite3',  // ✅
  orm: 'Drizzle',                   // ✅
  walMode: true,                    // ✅
  transactions: true,               // ✅
  indexes: 'partial',               // ⚠️
  migrations: 'manual'              // ⚠️
};
```

### نقاط الضعف الحرجة

#### أولاً: عدم وجود اختبارات
```
الخطورة: 🔴 حرجة
التأثير: 
- regression عالي عند إضافة ميزات
- صعوبة في Refactoring
- ثقة منخفضة في الإصدارات

المؤشرات:
- Unit Tests: 0%
- Integration Tests: 0%
- E2E Tests: 0%
- Code Coverage: 0%
```

#### ثانياً: الطباعة غير فعلية
```typescript
// الكود الحالي - وهمي
class PrinterService {
  private async sendToPrinter(payload: ReceiptPayload): Promise<void> {
    // TODO: Implement actual ESC/POS printing
    console.log('Printing:', payload); // ⚠️ مجرد console.log!
  }
}
```

#### ثالثاً: لا يوجد إدارة مخزون
```typescript
// المنتجات لا تحتوي على كمية
export type Product = {
  id: number;
  name: string;
  priceCents: number;
  // ❌ لا يوجد: quantity, lowStockThreshold, etc.
};
```

---

# الفصل 2: رؤية المنتج المستقبلية

## 2.1 roadmap المنتج - 3 سنوات

### السنة الأولى: Stabilization & Core Features
```
Q1-Q2: Testing + Printing + Inventory
Q3-Q4: Multi-payment + Customization + Polish
```

### السنة الثانية: Expansion
```
Q1-Q2: Customer Management + Loyalty
Q3-Q4: Multi-branch + Cloud Sync
```

### السنة الثالثة: Scale
```
Q1-Q2: Mobile App + Advanced Analytics
Q3-Q4: API Platform + Third-party Integrations
```

## 2.2 الميزات المستهدفة

### المرحلة 1: الأساس (Q1-Q2)
| # | الميزة | الوصف | الأولوية |
|---|--------|-------|----------|
| 1.1 | Testing Infrastructure | Jest + RTL + Coverage | 🔴 P0 |
| 1.2 | ESC/POS Printing | دعم طابعات حرارية حقيقية | 🔴 P0 |
| 1.3 | Inventory Management | تتبع المخزون والتنبيهات | 🔴 P0 |
| 1.4 | Error Boundaries | معالجة أخطاء robust | 🟠 P1 |
| 1.5 | Performance Monitoring | قياس الأداء الفعلي | 🟠 P1 |

### المرحلة 2: التحسين (Q3-Q4)
| # | الميزة | الوصف | الأولوية |
|---|--------|-------|----------|
| 2.1 | Multi-Payment | بطاقات، تحويل، أجل | 🟠 P1 |
| 2.2 | Receipt Customization | شعار، تذييل، إعدادات | 🟠 P1 |
| 2.3 | Advanced Reports | PDF، Charts، Export | 🟠 P1 |
| 2.4 | Settings Panel | إعدادات شاملة | 🟠 P1 |
| 2.5 | Auto-backup | نسخ احتياطي تلقائي | 🟡 P2 |

### المرحلة 3: التوسع (Year 2)
| # | الميزة | الوصف | الأولوية |
|---|--------|-------|----------|
| 3.1 | Customer CRM | إدارة العملاء | 🟡 P2 |
| 3.2 | Loyalty Program | نقاط الولاء | 🟡 P2 |
| 3.3 | Multi-branch | فروع متعددة | 🟡 P2 |
| 3.4 | Cloud Dashboard | واجهة سحابية | 🟢 P3 |
| 3.5 | Mobile Companion | تطبيق موبايل | 🟢 P3 |

---

# الفصل 3: خطة التطوير المرحلية

## المرحلة 1: الأساس المتين (الأسابيع 1-8)

### Sprint 1-2: Testing Infrastructure

#### الأهداف
```markdown
✅ إعداد بيئة الاختبارات
✅ كتابة Unit Tests للخدمات الحرجة
✅ تغطية 50% minimum
```

#### المهام التفصيلية

##### Week 1: Setup & Core Tests
```typescript
// 1. تثبيت التبعيات
npm install --save-dev \
  jest @types/jest \
  @testing-library/react @testing-library/jest-dom \
  @testing-library/user-event \
  ts-jest jest-environment-jsdom

// 2. إعداد Jest
// jest.config.ts
export default {
  preset: 'ts-jest',
  testEnvironment: 'node',
  roots: ['<rootDir>/src'],
  testMatch: ['**/__tests__/**/*.test.ts'],
  collectCoverageFrom: [
    'src/main/services/**/*.ts',
    'src/main/ipc/validators.ts',
    '!src/main/**/*.d.ts'
  ],
  coverageThreshold: {
    global: {
      branches: 50,
      functions: 50,
      lines: 50,
      statements: 50
    }
  }
};
```

##### Week 2: Service Tests
```typescript
// __tests__/services/auth-service.test.ts
import { loginByPin, logoutByUserId } from '../../services/auth-service';
import { getDb } from '../../db/client';

jest.mock('../../db/client');

describe('Auth Service', () => {
  describe('loginByPin', () => {
    it('should return user when PIN is valid', async () => {
      // Arrange
      const mockUser = { id: 1, name: 'Test', role: 'CASHIER', isActive: true };
      (getDb as jest.Mock).mockReturnValue({
        select: () => ({
          from: () => ({
            where: () => ({
              get: () => mockUser
            })
          })
        })
      });

      // Act
      const result = await loginByPin('1234');

      // Assert
      expect(result.cashier.id).toBe(1);
      expect(result.cashier.name).toBe('Test');
    });

    it('should throw error when PIN is invalid', async () => {
      // Arrange
      (getDb as jest.Mock).mockReturnValue({
        select: () => ({
          from: () => ({
            where: () => ({
              get: () => null
            })
          })
        })
      });

      // Act & Assert
      await expect(loginByPin('9999')).rejects.toThrow('Invalid PIN');
    });

    it('should throw error when user is inactive', async () => {
      // Arrange
      const mockUser = { id: 1, name: 'Test', role: 'CASHIER', isActive: false };
      (getDb as jest.Mock).mockReturnValue({
        select: () => ({
          from: () => ({
            where: () => ({
              get: () => mockUser
            })
          })
        })
      });

      // Act & Assert
      await expect(loginByPin('1234')).rejects.toThrow('Account is disabled');
    });
  });
});
```

### Sprint 3-4: ESC/POS Printing

#### الأهداف
```markdown
✅ دعم طابعات ESC/POS الحرارية
✅ إعدادات الطابعة (USB/Network)
✅ تخصيص الإيصال
✅ اختبار مع طابعات حقيقية
```

#### المهام التفصيلية

##### Week 3: Printer Integration
```typescript
// src/main/services/printer/escpos-printer.ts
import { Printer } from 'node-thermal-printer';
import type { ReceiptPayload } from '@shared/domain';

export class ESCPOSPrinter {
  private printer: Printer;

  constructor(config: PrinterConfig) {
    this.printer = new Printer({
      type: config.type, // 'epson' | 'star'
      interface: config.interface, // '/dev/usb/lp0' | 'tcp://192.168.1.100'
      width: config.width || 48, // 48 for 80mm, 32 for 58mm
    });
  }

  async printReceipt(payload: ReceiptPayload): Promise<void> {
    const { printer } = this;

    // Header
    printer.alignCenter();
    printer.setTextDoubleHeight();
    printer.println(payload.storeName || 'Rivo POS');
    printer.setTextNormal();
    printer.println(payload.storeAddress || '');
    printer.println(`Tel: ${payload.storePhone || ''}`);
    printer.drawLine();

    // Invoice Info
    printer.alignLeft();
    printer.println(`Invoice: ${payload.invoiceNo}`);
    printer.println(`Date: ${new Date(payload.createdAt).toLocaleString()}`);
    printer.println(`Cashier: ${payload.cashierName}`);
    printer.drawLine();

    // Items
    printer.tableCustom([
      { text: 'Item', width: 0.4, align: 'LEFT' },
      { text: 'Qty', width: 0.2, align: 'CENTER' },
      { text: 'Price', width: 0.2, align: 'RIGHT' },
      { text: 'Total', width: 0.2, align: 'RIGHT' }
    ]);

    for (const item of payload.items) {
      printer.tableCustom([
        { text: item.name.substring(0, 20), width: 0.4, align: 'LEFT' },
        { text: String(item.qty), width: 0.2, align: 'CENTER' },
        { text: this.formatMoney(item.unitPriceCents), width: 0.2, align: 'RIGHT' },
        { text: this.formatMoney(item.lineTotalCents), width: 0.2, align: 'RIGHT' }
      ]);
    }

    printer.drawLine();

    // Totals
    printer.alignRight();
    printer.println(`Subtotal: ${this.formatMoney(payload.subtotalCents)}`);
    if (payload.discountCents > 0) {
      printer.println(`Discount: -${this.formatMoney(payload.discountCents)}`);
    }
    printer.println(`Tax (${payload.taxRate}%): ${this.formatMoney(payload.taxCents)}`);
    printer.setTextDoubleHeight();
    printer.println(`TOTAL: ${this.formatMoney(payload.totalCents)}`);
    printer.setTextNormal();
    printer.println(`Paid: ${this.formatMoney(payload.paidCents)}`);
    if (payload.changeCents > 0) {
      printer.println(`Change: ${this.formatMoney(payload.changeCents)}`);
    }

    printer.drawLine();

    // Footer
    printer.alignCenter();
    printer.println(payload.footerMessage || 'Thank you for your business!');
    if (payload.taxNumber) {
      printer.println(`Tax No: ${payload.taxNumber}`);
    }
    printer.println('');
    printer.println('');

    // Cut
    printer.cut();

    await printer.execute();
  }

  private formatMoney(cents: number): string {
    return `$${(cents / 100).toFixed(2)}`;
  }
}
```

##### Week 4: Printer Settings UI
```typescript
// src/renderer/src/components/printer-settings.tsx
export const PrinterSettings = () => {
  const [settings, setSettings] = useState<PrinterSettings>({
    type: 'epson',
    interface: 'usb',
    width: 80,
    header: '',
    footer: 'Thank you for your business!',
    taxNumber: '',
    printLogo: false,
    autoPrint: true
  });

  const testPrint = async () => {
    try {
      await window.rivo.printer.testConnection(settings);
      toast.success('Printer connected successfully!');
    } catch (error) {
      toast.error(`Printer error: ${error.message}`);
    }
  };

  return (
    <div className="space-y-6">
      <h2 className="text-xl font-bold">Printer Settings</h2>
      
      <div className="grid grid-cols-2 gap-4">
        <div>
          <label>Printer Type</label>
          <select
            value={settings.type}
            onChange={(e) => setSettings({ ...settings, type: e.target.value })}
          >
            <option value="epson">Epson ESC/POS</option>
            <option value="star">Star Micronics</option>
          </select>
        </div>

        <div>
          <label>Connection</label>
          <select
            value={settings.interface}
            onChange={(e) => setSettings({ ...settings, interface: e.target.value })}
          >
            <option value="usb">USB</option>
            <option value="network">Network (TCP/IP)</option>
          </select>
        </div>

        <div>
          <label>Paper Width</label>
          <select
            value={settings.width}
            onChange={(e) => setSettings({ ...settings, width: Number(e.target.value) })}
          >
            <option value={58}>58mm</option>
            <option value={80}>80mm</option>
          </select>
        </div>
      </div>

      <button onClick={testPrint} className="btn-primary">
        Test Print
      </button>
    </div>
  );
};
```

### Sprint 5-6: Inventory Management

#### الأهداف
```markdown
✅ إضافة تتبع المخزون
✅ تحديث تلقائي عند البيع
✅ تنبيهات للمخزون المنخفض
✅ تقرير حركة المخزون
```

#### التغييرات في قاعدة البيانات
```typescript
// src/main/db/schema.ts - إضافات جديدة

export const products = sqliteTable('products', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  sku: text('sku'),
  category: text('category').notNull().default('General'),
  priceCents: integer('price_cents').notNull(),
  costCents: integer('cost_cents').default(0), // تكلفة المنتج
  quantity: integer('quantity').notNull().default(0), // الكمية الحالية
  lowStockThreshold: integer('low_stock_threshold').default(10), // حد التنبيه
  trackInventory: integer('track_inventory', { mode: 'boolean' }).default(true),
  isActive: integer('is_active', { mode: 'boolean' }).notNull().default(true),
  createdAt: integer('created_at').notNull().default(nowMs),
  updatedAt: integer('updated_at').notNull().default(nowMs)
});

export const inventoryTransactions = sqliteTable('inventory_transactions', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  type: text('type').notNull(), // 'sale', 'purchase', 'adjustment', 'return'
  quantity: integer('quantity').notNull(), // موجب أو سالب
  reason: text('reason'),
  referenceId: integer('reference_id'), // invoice_id للمبيعات
  actorUserId: integer('actor_user_id')
    .notNull()
    .references(() => users.id),
  createdAt: integer('created_at').notNull().default(nowMs)
});

export const lowStockAlerts = sqliteTable('low_stock_alerts', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  productId: integer('product_id')
    .notNull()
    .references(() => products.id),
  isResolved: integer('is_resolved', { mode: 'boolean' }).default(false),
  createdAt: integer('created_at').notNull().default(nowMs),
  resolvedAt: integer('resolved_at')
});
```

#### Inventory Service
```typescript
// src/main/services/inventory-service.ts

export const updateInventoryOnSale = async (
  productId: number,
  quantity: number,
  invoiceId: number,
  actorUserId: number
): Promise<void> => {
  const db = getDb();

  await db.transaction(async (tx) => {
    // 1. تحديث المخزون
    const product = await tx
      .select({ quantity: products.quantity, trackInventory: products.trackInventory })
      .from(products)
      .where(eq(products.id, productId))
      .get();

    if (!product || !product.trackInventory) {
      return;
    }

    const newQuantity = product.quantity - quantity;

    if (newQuantity < 0) {
      throw new Error(`Insufficient stock for product ${productId}`);
    }

    await tx
      .update(products)
      .set({ 
        quantity: newQuantity,
        updatedAt: Date.now()
      })
      .where(eq(products.id, productId));

    // 2. تسجيل الحركة
    await tx.insert(inventoryTransactions).values({
      productId,
      type: 'sale',
      quantity: -quantity,
      referenceId: invoiceId,
      actorUserId
    });

    // 3. التحقق من حد التنبيه
    const updatedProduct = await tx
      .select({ quantity: products.quantity, lowStockThreshold: products.lowStockThreshold })
      .from(products)
      .where(eq(products.id, productId))
      .get();

    if (updatedProduct && updatedProduct.quantity <= updatedProduct.lowStockThreshold) {
      await tx.insert(lowStockAlerts).values({
        productId
      });
    }
  });
};

export const getLowStockAlerts = async (): Promise<LowStockAlert[]> => {
  const db = getDb();

  return db
    .select({
      id: lowStockAlerts.id,
      productId: products.id,
      productName: products.name,
      currentQuantity: products.quantity,
      threshold: products.lowStockThreshold,
      createdAt: lowStockAlerts.createdAt
    })
    .from(lowStockAlerts)
    .innerJoin(products, eq(lowStockAlerts.productId, products.id))
    .where(eq(lowStockAlerts.isResolved, false))
    .orderBy(desc(lowStockAlerts.createdAt))
    .all();
};

export const adjustInventory = async (
  input: AdjustInventoryInput
): Promise<void> => {
  const db = getDb();

  await db.transaction(async (tx) => {
    // تحديث المخزون
    await tx
      .update(products)
      .set({
        quantity: input.newQuantity,
        updatedAt: Date.now()
      })
      .where(eq(products.id, input.productId));

    // تسجيل الحركة
    await tx.insert(inventoryTransactions).values({
      productId: input.productId,
      type: 'adjustment',
      quantity: input.newQuantity - input.previousQuantity,
      reason: input.reason,
      actorUserId: input.actorUserId
    });

    // حل التنبيه إذا كان المخزون الآن كافياً
    await tx
      .update(lowStockAlerts)
      .set({
        isResolved: true,
        resolvedAt: Date.now()
      })
      .where(
        and(
          eq(lowStockAlerts.productId, input.productId),
          eq(lowStockAlerts.isResolved, false)
        )
      );
  });
};
```

#### Inventory UI Component
```typescript
// src/renderer/src/components/inventory-panel.tsx

export const InventoryPanel = () => {
  const [alerts, setAlerts] = useState<LowStockAlert[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  const loadData = async () => {
    const [alertsData, productsData] = await Promise.all([
      window.rivo.inventory.getLowStockAlerts(),
      window.rivo.inventory.getProductsWithStock()
    ]);
    setAlerts(alertsData);
    setProducts(productsData);
  };

  const adjustStock = async (productId: number, newQuantity: number, reason: string) => {
    await window.rivo.inventory.adjustStock({
      productId,
      newQuantity,
      reason
    });
    toast.success('Stock adjusted successfully');
    await loadData();
  };

  return (
    <div className="space-y-6">
      {/* Low Stock Alerts */}
      {alerts.length > 0 && (
        <div className="rounded-lg border border-amber-200 bg-amber-50 p-4">
          <h3 className="flex items-center gap-2 font-semibold text-amber-800">
            <AlertTriangle className="h-5 w-5" />
            Low Stock Alerts ({alerts.length})
          </h3>
          <div className="mt-3 space-y-2">
            {alerts.map((alert) => (
              <div
                key={alert.id}
                className="flex items-center justify-between rounded-md bg-white p-3"
              >
                <div>
                  <p className="font-medium">{alert.productName}</p>
                  <p className="text-sm text-gray-500">
                    Stock: {alert.currentQuantity} / Threshold: {alert.threshold}
                  </p>
                </div>
                <button
                  onClick={() => openAdjustModal(alert.productId)}
                  className="btn-sm btn-amber"
                >
                  Adjust Stock
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Products Table */}
      <div className="rounded-lg border">
        <table className="w-full">
          <thead>
            <tr className="border-b bg-gray-50">
              <th className="p-3 text-left">Product</th>
              <th className="p-3 text-left">SKU</th>
              <th className="p-3 text-right">Price</th>
              <th className="p-3 text-right">Stock</th>
              <th className="p-3 text-center">Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((product) => (
              <tr key={product.id} className="border-b">
                <td className="p-3">{product.name}</td>
                <td className="p-3 text-gray-500">{product.sku || '-'}</td>
                <td className="p-3 text-right">{formatMoney(product.priceCents)}</td>
                <td className="p-3 text-right">
                  <span className={product.quantity <= product.lowStockThreshold ? 'text-red-600 font-medium' : ''}>
                    {product.quantity}
                  </span>
                </td>
                <td className="p-3 text-center">
                  <button
                    onClick={() => openAdjustModal(product.id)}
                    className="btn-sm btn-outline"
                  >
                    Adjust
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};
```

### Sprint 7-8: Error Handling & Performance

#### Error Boundaries
```typescript
// src/renderer/src/components/error-boundary.tsx

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean; error: Error | null }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error) {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
    // إرسال للـ logging service
    window.rivo.log.error('React Error Boundary', {
      error: error.message,
      stack: error.stack,
      componentStack: errorInfo.componentStack
    });
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex h-screen flex-col items-center justify-center p-6">
          <div className="rounded-lg border border-red-200 bg-red-50 p-6 text-center">
            <h2 className="text-xl font-bold text-red-800">Something went wrong</h2>
            <p className="mt-2 text-red-600">{this.state.error?.message}</p>
            <button
              onClick={() => window.location.reload()}
              className="mt-4 rounded-md bg-red-600 px-4 py-2 text-white"
            >
              Reload Application
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
```

#### Performance Monitoring
```typescript
// src/renderer/src/lib/performance.ts

export const measurePerformance = () => {
  // Cold start measurement
  window.addEventListener('load', () => {
    const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;
    const coldStart = navigation.loadEventEnd - navigation.startTime;
    
    window.rivo.analytics.track('app_cold_start', { duration: coldStart });
  });

  // Checkout measurement
  export const measureCheckout = async <T>(fn: () => Promise<T>): Promise<T> => {
    const start = performance.now();
    try {
      const result = await fn();
      const duration = performance.now() - start;
      window.rivo.analytics.track('checkout_success', { duration });
      return result;
    } catch (error) {
      const duration = performance.now() - start;
      window.rivo.analytics.track('checkout_failure', { duration, error: error.message });
      throw error;
    }
  };
};
```

---

## المرحلة 2: التحسين (الأسابيع 9-16)

### Sprint 9-10: Multi-Payment & Settings

#### Payment Methods
```typescript
// src/main/db/schema.ts - Payment enhancements

export const payments = sqliteTable('payments', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  invoiceId: integer('invoice_id')
    .notNull()
    .references(() => invoices.id, { onDelete: 'cascade' }),
  method: text('method').notNull(), // 'cash', 'card', 'bank_transfer', 'credit'
  amountCents: integer('amount_cents').notNull(),
  cardLastFour: text('card_last_four'), // للبطاقات
  referenceNumber: text('reference_number'), // للتحويلات
  paidAt: integer('paid_at').notNull().default(nowMs)
});

export const customerCredits = sqliteTable('customer_credits', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  customerId: integer('customer_id').notNull(),
  invoiceId: integer('invoice_id').references(() => invoices.id),
  amountCents: integer('amount_cents').notNull(), // موجب للائتمان، سالب للاستخدام
  balanceCents: integer('balance_cents').notNull(),
  notes: text('notes'),
  createdAt: integer('created_at').notNull().default(nowMs)
});
```

#### Settings System
```typescript
// src/main/db/schema.ts

export const appSettings = sqliteTable('app_settings', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  key: text('key').notNull().unique(),
  value: text('value').notNull(),
  updatedAt: integer('updated_at').notNull().default(nowMs),
  updatedBy: integer('updated_by').references(() => users.id)
});

// الإعدادات الافتراضية
export const DEFAULT_SETTINGS = {
  'store.name': 'Rivo POS',
  'store.address': '',
  'store.phone': '',
  'store.tax_number': '',
  'currency.symbol': '$',
  'currency.code': 'USD',
  'tax.rate': '15',
  'tax.included': 'false',
  'receipt.header': '',
  'receipt.footer': 'Thank you for your business!',
  'receipt.show_logo': 'false',
  'printer.default_type': 'epson',
  'printer.paper_width': '80',
  'backup.auto_enabled': 'false',
  'backup.interval_days': '7',
  'language': 'ar',
  'date_format': 'DD/MM/YYYY'
};
```

### Sprint 11-12: Advanced Reports

#### Reports Service
```typescript
// src/main/services/advanced-reports-service.ts

export const getTopSellingProducts = async (
  startDate: Date,
  endDate: Date,
  limit: number = 10
): Promise<TopProductReport[]> => {
  const db = getDb();

  return db
    .select({
      productId: products.id,
      productName: products.name,
      totalQuantity: sql<number>`sum(${invoiceItems.qty})`,
      totalRevenue: sql<number>`sum(${invoiceItems.lineTotalCents})`,
      orderCount: sql<number>`count(distinct ${invoiceItems.invoiceId})`
    })
    .from(invoiceItems)
    .innerJoin(products, eq(invoiceItems.productId, products.id))
    .innerJoin(invoices, eq(invoiceItems.invoiceId, invoices.id))
    .where(
      and(
        eq(invoices.status, 'PAID'),
        gte(invoices.createdAt, startDate.getTime()),
        lte(invoices.createdAt, endDate.getTime())
      )
    )
    .groupBy(products.id)
    .orderBy(desc(sql`sum(${invoiceItems.qty})`))
    .limit(limit)
    .all();
};

export const getHourlySalesReport = async (
  date: Date
): Promise<HourlySalesData[]> => {
  const db = getDb();
  const dayStart = new Date(date).setHours(0, 0, 0, 0);
  const dayEnd = new Date(date).setHours(23, 59, 59, 999);

  return db
    .select({
      hour: sql<number>`strftime('%H', datetime(${invoices.createdAt} / 1000, 'unixepoch'))`,
      totalSales: sql<number>`sum(${invoices.totalCents})`,
      invoiceCount: sql<number>`count(*)`,
      averageOrderValue: sql<number>`avg(${invoices.totalCents})`
    })
    .from(invoices)
    .where(
      and(
        eq(invoices.status, 'PAID'),
        gte(invoices.createdAt, dayStart),
        lte(invoices.createdAt, dayEnd)
      )
    )
    .groupBy(sql`strftime('%H', datetime(${invoices.createdAt} / 1000, 'unixepoch'))`)
    .orderBy(sql`strftime('%H', datetime(${invoices.createdAt} / 1000, 'unixepoch'))`)
    .all();
};

export const exportToPDF = async (
  reportType: string,
  data: unknown[],
  filePath: string
): Promise<void> => {
  const PDFDocument = require('pdfkit');
  const doc = new PDFDocument();

  doc.pipe(fs.createWriteStream(filePath));

  // Header
  doc.fontSize(20).text('Rivo POS Report', 100, 80);
  doc.fontSize(12).text(`Generated: ${new Date().toLocaleString()}`, 100, 110);
  doc.fontSize(12).text(`Report Type: ${reportType}`, 100, 130);

  // Table
  let y = 180;
  doc.fontSize(10);

  for (const row of data) {
    doc.text(JSON.stringify(row), 100, y);
    y += 20;

    if (y > 700) {
      doc.addPage();
      y = 80;
    }
  }

  doc.end();
};
```

### Sprint 13-14: Polish & Optimization

#### Virtual Scrolling للمنتجات
```typescript
// src/renderer/src/components/virtual-product-grid.tsx

import { FixedSizeGrid as Grid } from 'react-window';
import AutoSizer from 'react-virtualized-auto-sizer';

export const VirtualProductGrid = ({ products, onProductClick }) => {
  const COLUMN_COUNT = 4;
  const ROW_HEIGHT = 120;

  const Cell = ({ columnIndex, rowIndex, style }) => {
    const index = rowIndex * COLUMN_COUNT + columnIndex;
    const product = products[index];

    if (!product) return null;

    return (
      <div style={style} className="p-2">
        <ProductCard
          product={product}
          onClick={() => onProductClick(product)}
        />
      </div>
    );
  };

  const rowCount = Math.ceil(products.length / COLUMN_COUNT);

  return (
    <div className="h-full">
      <AutoSizer>
        {({ height, width }) => (
          <Grid
            columnCount={COLUMN_COUNT}
            columnWidth={width / COLUMN_COUNT}
            height={height}
            rowCount={rowCount}
            rowHeight={ROW_HEIGHT}
            width={width}
          >
            {Cell}
          </Grid>
        )}
      </AutoSizer>
    </div>
  );
};
```

#### Caching للتقارير
```typescript
// src/renderer/src/hooks/use-cached-report.ts

import { useQuery } from '@tanstack/react-query';

export const useCachedReport = (
  reportType: string,
  params: object,
  options = {}
) => {
  return useQuery({
    queryKey: ['report', reportType, params],
    queryFn: () => window.rivo.reports.generate(reportType, params),
    staleTime: 5 * 60 * 1000, // 5 minutes
    cacheTime: 30 * 60 * 1000, // 30 minutes
    ...options
  });
};
```

---

## المرحلة 3: التوسع (الأسابيع 17-24)

### Sprint 15-16: Customer Management

```typescript
// src/main/db/schema.ts

export const customers = sqliteTable('customers', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  phone: text('phone'),
  email: text('email'),
  address: text('address'),
  loyaltyPoints: integer('loyalty_points').default(0),
  totalSpentCents: integer('total_spent_cents').default(0),
  visitCount: integer('visit_count').default(0),
  lastVisitAt: integer('last_visit_at'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at').notNull().default(nowMs)
});

export const loyaltyRules = sqliteTable('loyalty_rules', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  spendThresholdCents: integer('spend_threshold_cents').notNull(),
  pointsEarned: integer('points_earned').notNull(),
  isActive: integer('is_active', { mode: 'boolean' }).default(true)
});
```

### Sprint 17-18: Multi-branch Support

```typescript
// src/main/db/schema.ts

export const branches = sqliteTable('branches', {
  id: integer('id').primaryKey({ autoIncrement: true }),
  name: text('name').notNull(),
  address: text('address'),
  phone: text('phone'),
  isActive: integer('is_active', { mode: 'boolean' }).default(true),
  createdAt: integer('created_at').notNull().default(nowMs)
});

// تعديل الجداول الحالية لدعم الفروع
export const products = sqliteTable('products', {
  // ... existing columns
  branchId: integer('branch_id').references(() => branches.id)
});

export const invoices = sqliteTable('invoices', {
  // ... existing columns
  branchId: integer('branch_id').references(() => branches.id)
});
```

### Sprint 19-20: Cloud Sync Foundation

```typescript
// src/main/services/sync-service.ts

export class SyncService {
  private syncQueue: SyncOperation[] = [];
  private isOnline: boolean = false;

  async syncToCloud(): Promise<void> {
    if (!this.isOnline) {
      console.log('Offline - queueing for later sync');
      return;
    }

    const pendingChanges = await this.getPendingChanges();

    for (const change of pendingChanges) {
      try {
        await this.uploadChange(change);
        await this.markAsSynced(change.id);
      } catch (error) {
        console.error('Sync failed for change:', change.id, error);
        // Retry logic
      }
    }
  }

  async pullFromCloud(): Promise<void> {
    const lastSync = await this.getLastSyncTime();
    const remoteChanges = await this.fetchRemoteChanges(lastSync);

    for (const change of remoteChanges) {
      await this.applyRemoteChange(change);
    }

    await this.updateLastSyncTime();
  }
}
```

### Sprint 21-22: Mobile Companion API

```typescript
// src/main/server/mobile-api.ts

import express from 'express';

export const createMobileAPI = () => {
  const app = express();

  // Dashboard data endpoint
  app.get('/api/dashboard', authenticateToken, async (req, res) => {
    const today = new Date();
    const summary = await getDailySalesSummary(today);
    const alerts = await getLowStockAlerts();

    res.json({
      todaySales: summary.totalSalesCents,
      invoiceCount: summary.invoicesCount,
      lowStockCount: alerts.length,
      activeShifts: await getActiveShiftsCount()
    });
  });

  // Real-time notifications
  app.ws('/ws/notifications', (ws, req) => {
    // Send real-time updates
  });

  return app;
};
```

### Sprint 23-24: Final Polish & Launch

- ✅ Performance optimization
- ✅ Security audit
- ✅ Documentation completion
- ✅ User acceptance testing
- ✅ Production deployment

---

# الفصل 4: المتطلبات التقنية

## 4.1 التبعيات الجديدة

### Testing
```json
{
  "jest": "^29.0.0",
  "@testing-library/react": "^14.0.0",
  "@testing-library/jest-dom": "^6.0.0",
  "@testing-library/user-event": "^14.0.0",
  "ts-jest": "^29.0.0",
  "jest-environment-jsdom": "^29.0.0"
}
```

### Printing
```json
{
  "node-thermal-printer": "^4.2.0",
  "escpos": "^3.0.0",
  "escpos-usb": "^3.0.0",
  "escpos-network": "^3.0.0"
}
```

### Reports & Export
```json
{
  "pdfkit": "^0.13.0",
  "chart.js": "^4.4.0",
  "react-chartjs-2": "^5.0.0",
  "date-fns": "^3.0.0"
}
```

### Performance
```json
{
  "react-window": "^1.8.0",
  "@tanstack/react-query": "^5.0.0",
  "zustand-persist": "^0.0.0"
}
```

## 4.2 بنية النظام المستقبلية

```
┌─────────────────────────────────────────────────────────────┐
│                        Client Layer                          │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │   Desktop    │ │   Mobile     │ │    Web       │        │
│  │   (Electron) │ │   (Flutter)  │ │   (React)    │        │
│  └──────────────┘ └──────────────┘ └──────────────┘        │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                      API Gateway                             │
│              (Authentication / Rate Limiting)                │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                    Sync Service (Optional)                   │
│              (Conflict Resolution / Queuing)                 │
└─────────────────────────────────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────┐
│                     Data Layer                               │
│  ┌──────────────┐ ┌──────────────┐ ┌──────────────┐        │
│  │   SQLite     │ │   PostgreSQL │ │     Redis    │        │
│  │   (Local)    │ │   (Cloud)    │ │   (Cache)    │        │
│  └──────────────┘ └──────────────┘ └──────────────┘        │
└─────────────────────────────────────────────────────────────┘
```

---

# الفصل 5: إدارة المخاطر

## 5.1 سجل المخاطر

| ID | الخطر | الاحتمالية | الأثر | الاستراتيجية |
|----|-------|------------|-------|--------------|
| R1 | فشل الطباعة في الإنتاج | متوسط | عالٍ | اختبار مكثف مع طابعات حقيقية |
| R2 | تلف قاعدة البيانات | منخفض | عالٍ | WAL + نسخ احتياطي تلقائي |
| R3 | بطء الأداء مع نمو البيانات | متوسط | متوسط | Virtualization + Indexing |
| R4 | مشاكل في المزامنة السحابية | متوسط | متوسط | Offline-first architecture |
| R5 | ثغرات أمنية | منخفض | عالٍ | Security audits دورية |

## 5.2 خطط الطوارئ

### فشل الطباعة
```
1. إظهار رسالة للمستخدم
2. حفظ الفاتورة (أولوية قصوى)
3. إضافة زر "إعادة طباعة"
4. تسجيل الخطأ في logs
```

### تلف قاعدة البيانات
```
1. اكتشاف تلقائي عند startup
2. استعادة آخر نسخة احتياطية
3. إشعار المستخدم بالمشكلة
4. تسجيل الحادث للتحليل
```

---

# الفصل 6: الموارد والميزانية

## 6.1 فريق التطوير

| الدور | العدد | المدة |
|-------|-------|-------|
| Tech Lead | 1 | مستمر |
| Backend Developer | 1 | مستمر |
| Frontend Developer | 1 | مستمر |
| QA Engineer | 1 | من Sprint 3 |
| DevOps | 0.5 | من Sprint 15 |

## 6.2 التكاليف التقنية

| البند | التكلفة الشهرية | المدة | الإجمالي |
|-------|-----------------|-------|----------|
| Cloud Server | $50 | 12 شهر | $600 |
| Cloud Database | $30 | 12 شهر | $360 |
| Monitoring Tools | $20 | 12 شهر | $240 |
| Testing Devices | $500 | لمرة | $500 |
| Printers (Testing) | $300 | لمرة | $300 |
| **الإجمالي** | | | **$2,000** |

---

# الفصل 7: معايير الجودة

## 7.1 Definition of Done

```markdown
✅ الكود مكتوب ويعمل
✅ Unit tests مكتوبة (coverage > 80%)
✅ Code review منجز
✅ التوثيق محدث
✅ لا يوجد أخطاء linting
✅ اختبار يدوي ناجح
✅ No critical bugs مفتوحة
```

## 7.2 KPIs

| المؤشر | الهدف | القياس |
|--------|-------|--------|
| Code Coverage | 80% | Jest reports |
| Bug Escape Rate | < 2% | Bugs in production / total bugs |
| Mean Time to Fix | < 24h | P1 bugs |
| Performance Regression | 0% | CI benchmarks |
| Uptime | 99.9% | Production monitoring |

---

# الملحقات

## A. جدول زمني مرئي

```
2024
│
├── Q1 (أسابيع 1-12)
│   ├── Jan: Testing + Printing
│   ├── Feb: Inventory + Error Handling
│   └── Mar: Multi-payment + Settings
│
├── Q2 (أسابيع 13-24)
│   ├── Apr: Reports + Polish
│   ├── May: Customer Management
│   └── Jun: Multi-branch + Cloud Foundation
│
└── Q3 (أسابيع 25-36)
    ├── Jul: Mobile API
    ├── Aug: Final Polish
    └── Sep: Production Launch
```

## B. قائمة المهام التفصيلية

انظر إلى [GitHub Projects](https://github.com/orgs/rivo-pos/projects) للتفاصيل الكاملة.

---

*الخطة النهائية - تم إعدادها بتاريخ 2026-02-27*
*الإصدار: 2.0 - خطة تنفيذية تفصيلية*
