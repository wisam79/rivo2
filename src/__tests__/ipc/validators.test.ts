import {
  auditLimitSchema,
  backupActionSchema,
  closeShiftSchema,
  createProductSchema,
  createSaleSchema,
  createUserSchema,
  invoiceActionSchema,
  invoiceByIdSchema,
  loginSchema,
  openShiftSchema,
  printReceiptSchema,
  productSearchSchema,
  reportRangeSchema,
  shiftByCashierSchema,
  userActiveSchema,
  userResetPinSchema
} from '../../main/ipc/validators';

describe('IPC Validators', () => {
  describe('productSearchSchema', () => {
    it('should accept valid search string', () => {
      const result = productSearchSchema.parse('coffee');
      expect(result).toBe('coffee');
    });

    it('should trim whitespace', () => {
      const result = productSearchSchema.parse('  coffee  ');
      expect(result).toBe('coffee');
    });

    it('should default to empty string when undefined', () => {
      const result = productSearchSchema.parse(undefined);
      expect(result).toBe('');
    });

    it('should reject strings over 120 characters', () => {
      const longString = 'a'.repeat(121);
      expect(() => productSearchSchema.parse(longString)).toThrow();
    });
  });

  describe('createProductSchema', () => {
    const validProduct = {
      actorUserId: 1,
      name: 'Coffee',
      priceCents: 500
    };

    it('should accept valid product', () => {
      const result = createProductSchema.parse(validProduct);
      expect(result).toEqual(validProduct);
    });

    it('should accept product with optional fields', () => {
      const product = {
        ...validProduct,
        sku: 'SKU123',
        category: 'Beverages'
      };
      const result = createProductSchema.parse(product);
      expect(result).toEqual(product);
    });

    it('should reject name with less than 2 characters', () => {
      const product = { ...validProduct, name: 'A' };
      expect(() => createProductSchema.parse(product)).toThrow();
    });

    it('should reject name over 80 characters', () => {
      const product = { ...validProduct, name: 'a'.repeat(81) };
      expect(() => createProductSchema.parse(product)).toThrow();
    });

    it('should reject price less than 1 cent', () => {
      const product = { ...validProduct, priceCents: 0 };
      expect(() => createProductSchema.parse(product)).toThrow();
    });

    it('should reject price over 10000000 cents', () => {
      const product = { ...validProduct, priceCents: 10000001 };
      expect(() => createProductSchema.parse(product)).toThrow();
    });

    it('should reject negative actorUserId', () => {
      const product = { ...validProduct, actorUserId: -1 };
      expect(() => createProductSchema.parse(product)).toThrow();
    });

    it('should reject zero actorUserId', () => {
      const product = { ...validProduct, actorUserId: 0 };
      expect(() => createProductSchema.parse(product)).toThrow();
    });

    it('should trim name whitespace', () => {
      const product = { ...validProduct, name: '  Coffee  ' };
      const result = createProductSchema.parse(product);
      expect(result.name).toBe('Coffee');
    });
  });

  describe('createSaleSchema', () => {
    const validSale = {
      cashierId: 1,
      shiftId: 1,
      items: [{ productId: 1, qty: 2 }]
    };

    it('should accept valid sale', () => {
      const result = createSaleSchema.parse(validSale);
      expect(result.cashierId).toBe(1);
      expect(result.items).toHaveLength(1);
    });

    it('should apply default values', () => {
      const result = createSaleSchema.parse(validSale);
      expect(result.discountCents).toBe(0);
      expect(result.taxRate).toBe(0.15);
      expect(result.paymentMethod).toBe('cash');
    });

    it('should accept custom discount', () => {
      const sale = { ...validSale, discountCents: 100 };
      const result = createSaleSchema.parse(sale);
      expect(result.discountCents).toBe(100);
    });

    it('should reject empty items array', () => {
      const sale = { ...validSale, items: [] };
      expect(() => createSaleSchema.parse(sale)).toThrow();
    });

    it('should reject qty over 500', () => {
      const sale = {
        ...validSale,
        items: [{ productId: 1, qty: 501 }]
      };
      expect(() => createSaleSchema.parse(sale)).toThrow();
    });

    it('should reject negative qty', () => {
      const sale = {
        ...validSale,
        items: [{ productId: 1, qty: -1 }]
      };
      expect(() => createSaleSchema.parse(sale)).toThrow();
    });

    it('should reject tax rate over 25%', () => {
      const sale = { ...validSale, taxRate: 0.26 };
      expect(() => createSaleSchema.parse(sale)).toThrow();
    });

    it('should reject discount over 10000000', () => {
      const sale = { ...validSale, discountCents: 10000001 };
      expect(() => createSaleSchema.parse(sale)).toThrow();
    });

    it('should accept multiple items', () => {
      const sale = {
        ...validSale,
        items: [
          { productId: 1, qty: 2 },
          { productId: 2, qty: 3 }
        ]
      };
      const result = createSaleSchema.parse(sale);
      expect(result.items).toHaveLength(2);
    });
  });

  describe('invoiceActionSchema', () => {
    const validAction = {
      actorUserId: 1,
      invoiceId: 1,
      reason: 'Customer request'
    };

    it('should accept valid action', () => {
      const result = invoiceActionSchema.parse(validAction);
      expect(result).toEqual(validAction);
    });

    it('should reject reason with less than 3 characters', () => {
      const action = { ...validAction, reason: 'AB' };
      expect(() => invoiceActionSchema.parse(action)).toThrow();
    });

    it('should reject reason over 240 characters', () => {
      const action = { ...validAction, reason: 'a'.repeat(241) };
      expect(() => invoiceActionSchema.parse(action)).toThrow();
    });

    it('should trim reason whitespace', () => {
      const action = { ...validAction, reason: '  Customer request  ' };
      const result = invoiceActionSchema.parse(action);
      expect(result.reason).toBe('Customer request');
    });
  });

  describe('loginSchema', () => {
    it('should accept valid PIN', () => {
      const result = loginSchema.parse({ pin: '1234' });
      expect(result.pin).toBe('1234');
    });

    it('should accept PIN up to 12 characters', () => {
      const result = loginSchema.parse({ pin: '123456789012' });
      expect(result.pin).toBe('123456789012');
    });

    it('should reject PIN with less than 4 characters', () => {
      expect(() => loginSchema.parse({ pin: '123' })).toThrow();
    });

    it('should reject PIN over 12 characters', () => {
      expect(() => loginSchema.parse({ pin: '1234567890123' })).toThrow();
    });

    it('should trim PIN whitespace', () => {
      const result = loginSchema.parse({ pin: '  1234  ' });
      expect(result.pin).toBe('1234');
    });
  });

  describe('shiftByCashierSchema', () => {
    it('should accept valid cashier ID', () => {
      const result = shiftByCashierSchema.parse({ cashierId: 1 });
      expect(result.cashierId).toBe(1);
    });

    it('should reject negative cashier ID', () => {
      expect(() => shiftByCashierSchema.parse({ cashierId: -1 })).toThrow();
    });

    it('should reject zero cashier ID', () => {
      expect(() => shiftByCashierSchema.parse({ cashierId: 0 })).toThrow();
    });
  });

  describe('openShiftSchema', () => {
    const validOpenShift = {
      cashierId: 1,
      openingCashCents: 10000
    };

    it('should accept valid open shift', () => {
      const result = openShiftSchema.parse(validOpenShift);
      expect(result).toEqual(validOpenShift);
    });

    it('should accept zero opening cash', () => {
      const shift = { ...validOpenShift, openingCashCents: 0 };
      const result = openShiftSchema.parse(shift);
      expect(result.openingCashCents).toBe(0);
    });

    it('should reject negative opening cash', () => {
      const shift = { ...validOpenShift, openingCashCents: -1 };
      expect(() => openShiftSchema.parse(shift)).toThrow();
    });

    it('should reject opening cash over 100000000', () => {
      const shift = { ...validOpenShift, openingCashCents: 100000001 };
      expect(() => openShiftSchema.parse(shift)).toThrow();
    });
  });

  describe('closeShiftSchema', () => {
    const validCloseShift = {
      shiftId: 1,
      closingCashCents: 15000
    };

    it('should accept valid close shift', () => {
      const result = closeShiftSchema.parse(validCloseShift);
      expect(result).toEqual(validCloseShift);
    });

    it('should reject negative closing cash', () => {
      const shift = { ...validCloseShift, closingCashCents: -1 };
      expect(() => closeShiftSchema.parse(shift)).toThrow();
    });
  });

  describe('auditLimitSchema', () => {
    it('should accept valid limit', () => {
      const result = auditLimitSchema.parse(50);
      expect(result).toBe(50);
    });

    it('should default to 20 when undefined', () => {
      const result = auditLimitSchema.parse(undefined);
      expect(result).toBe(20);
    });

    it('should reject limit less than 1', () => {
      expect(() => auditLimitSchema.parse(0)).toThrow();
    });

    it('should reject limit over 200', () => {
      expect(() => auditLimitSchema.parse(201)).toThrow();
    });
  });

  describe('reportRangeSchema', () => {
    const validRange = {
      fromDate: '2024-01-01',
      toDate: '2024-01-31'
    };

    it('should accept valid date range', () => {
      const result = reportRangeSchema.parse(validRange);
      expect(result).toEqual({ ...validRange, status: 'ALL' });
    });

    it('should accept custom status', () => {
      const range = { ...validRange, status: 'PAID' as const };
      const result = reportRangeSchema.parse(range);
      expect(result.status).toBe('PAID');
    });

    it('should reject invalid date format', () => {
      const range = { ...validRange, fromDate: '01-01-2024' };
      expect(() => reportRangeSchema.parse(range)).toThrow();
    });

    it('should reject invalid status', () => {
      const range = { ...validRange, status: 'INVALID' };
      expect(() => reportRangeSchema.parse(range)).toThrow();
    });
  });

  describe('createUserSchema', () => {
    const validUser = {
      actorUserId: 1,
      name: 'John Doe',
      role: 'CASHIER' as const,
      pin: '1234'
    };

    it('should accept valid user', () => {
      const result = createUserSchema.parse(validUser);
      expect(result).toEqual(validUser);
    });

    it('should accept OWNER role', () => {
      const user = { ...validUser, role: 'OWNER' as const };
      const result = createUserSchema.parse(user);
      expect(result.role).toBe('OWNER');
    });

    it('should accept MANAGER role', () => {
      const user = { ...validUser, role: 'MANAGER' as const };
      const result = createUserSchema.parse(user);
      expect(result.role).toBe('MANAGER');
    });

    it('should reject invalid role', () => {
      const user = { ...validUser, role: 'ADMIN' };
      expect(() => createUserSchema.parse(user)).toThrow();
    });

    it('should reject PIN with non-digit characters', () => {
      const user = { ...validUser, pin: '123a' };
      expect(() => createUserSchema.parse(user)).toThrow();
    });

    it('should reject PIN with less than 4 digits', () => {
      const user = { ...validUser, pin: '123' };
      expect(() => createUserSchema.parse(user)).toThrow();
    });

    it('should reject PIN with more than 8 digits', () => {
      const user = { ...validUser, pin: '123456789' };
      expect(() => createUserSchema.parse(user)).toThrow();
    });

    it('should trim name whitespace', () => {
      const user = { ...validUser, name: '  John Doe  ' };
      const result = createUserSchema.parse(user);
      expect(result.name).toBe('John Doe');
    });
  });

  describe('userActiveSchema', () => {
    const validActive = {
      actorUserId: 1,
      userId: 2,
      isActive: false
    };

    it('should accept valid activation change', () => {
      const result = userActiveSchema.parse(validActive);
      expect(result).toEqual(validActive);
    });

    it('should accept activation', () => {
      const active = { ...validActive, isActive: true };
      const result = userActiveSchema.parse(active);
      expect(result.isActive).toBe(true);
    });
  });

  describe('userResetPinSchema', () => {
    const validReset = {
      actorUserId: 1,
      userId: 2,
      newPin: '5678'
    };

    it('should accept valid PIN reset', () => {
      const result = userResetPinSchema.parse(validReset);
      expect(result).toEqual(validReset);
    });

    it('should reject PIN with non-digit characters', () => {
      const reset = { ...validReset, newPin: '567a' };
      expect(() => userResetPinSchema.parse(reset)).toThrow();
    });
  });

  describe('backupActionSchema', () => {
    it('should accept valid backup action', () => {
      const result = backupActionSchema.parse({ actorUserId: 1 });
      expect(result.actorUserId).toBe(1);
    });

    it('should reject negative actorUserId', () => {
      expect(() => backupActionSchema.parse({ actorUserId: -1 })).toThrow();
    });
  });

  describe('printReceiptSchema', () => {
    const validReceipt = {
      invoiceNo: 'INV-20240101-001',
      createdAt: 1704067200000,
      lines: [
        {
          name: 'Coffee',
          qty: 2,
          unitPriceCents: 500,
          lineTotalCents: 1000
        }
      ],
      subtotalCents: 1000,
      discountCents: 0,
      taxCents: 150,
      totalCents: 1150,
      paidCents: 1150
    };

    it('should accept valid receipt', () => {
      const result = printReceiptSchema.parse(validReceipt);
      expect(result.invoiceNo).toBe('INV-20240101-001');
    });

    it('should reject empty lines array', () => {
      const receipt = { ...validReceipt, lines: [] };
      expect(() => printReceiptSchema.parse(receipt)).toThrow();
    });

    it('should reject negative amounts', () => {
      const receipt = { ...validReceipt, totalCents: -1 };
      expect(() => printReceiptSchema.parse(receipt)).toThrow();
    });

    it('should accept receipt with discount', () => {
      const receipt = { ...validReceipt, discountCents: 100 };
      const result = printReceiptSchema.parse(receipt);
      expect(result.discountCents).toBe(100);
    });

    it('should reject line item with empty name', () => {
      const receipt = {
        ...validReceipt,
        lines: [{ name: '', qty: 1, unitPriceCents: 100, lineTotalCents: 100 }]
      };
      expect(() => printReceiptSchema.parse(receipt)).toThrow();
    });

    it('should reject line item with name over 120 characters', () => {
      const receipt = {
        ...validReceipt,
        lines: [
          {
            name: 'a'.repeat(121),
            qty: 1,
            unitPriceCents: 100,
            lineTotalCents: 100
          }
        ]
      };
      expect(() => printReceiptSchema.parse(receipt)).toThrow();
    });
  });

  describe('invoiceByIdSchema', () => {
    it('should accept valid invoice ID', () => {
      const result = invoiceByIdSchema.parse({ invoiceId: 1 });
      expect(result.invoiceId).toBe(1);
    });

    it('should reject negative invoice ID', () => {
      expect(() => invoiceByIdSchema.parse({ invoiceId: -1 })).toThrow();
    });

    it('should reject zero invoice ID', () => {
      expect(() => invoiceByIdSchema.parse({ invoiceId: 0 })).toThrow();
    });
  });
});
