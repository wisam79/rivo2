import { listProducts, createProduct } from '../../main/services/product-service';
import { getDb } from '../../main/db/client';
import { writeAuditLog } from '../../main/services/audit-service';

jest.mock('../../main/db/client', () => ({
  getDb: jest.fn()
}));

jest.mock('../../main/services/audit-service', () => ({
  writeAuditLog: jest.fn()
}));

jest.mock('drizzle-orm', () => ({
  and: jest.fn((...args) => ({ _type: 'and', args })),
  eq: jest.fn((col, val) => ({ _type: 'eq', col, val })),
  like: jest.fn((col, val) => ({ _type: 'like', col, val })),
  or: jest.fn((...args) => ({ _type: 'or', args })),
  sql: jest.fn(() => 'mock-sql')
}));

describe('Product Service', () => {
  let mockDb: any;

  beforeEach(() => {
    jest.clearAllMocks();

    mockDb = {
      select: jest.fn().mockReturnThis(),
      from: jest.fn().mockReturnThis(),
      where: jest.fn().mockReturnThis(),
      orderBy: jest.fn().mockReturnThis(),
      all: jest.fn(),
      get: jest.fn(),
      insert: jest.fn().mockReturnThis(),
      values: jest.fn().mockReturnThis(),
      returning: jest.fn().mockReturnThis()
    };

    (getDb as jest.Mock).mockReturnValue(mockDb);
  });

  describe('listProducts', () => {
    it('should return all active products when search is empty', async () => {
      // Arrange
      const mockProducts = [
        { id: 1, name: 'Apple', sku: 'A1', category: 'Fruits', priceCents: 100, isActive: true },
        { id: 2, name: 'Banana', sku: null, category: 'Fruits', priceCents: 50, isActive: true }
      ];
      mockDb.all.mockReturnValue(mockProducts);

      // Act
      const result = await listProducts('   ');

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 1,
        name: 'Apple',
        sku: 'A1',
        category: 'Fruits',
        priceCents: 100,
        isActive: true
      });
      expect(result[1]).toEqual({
        id: 2,
        name: 'Banana',
        sku: null,
        category: 'Fruits',
        priceCents: 50,
        isActive: true
      });
      expect(mockDb.where).toHaveBeenCalled(); // Since we are mocking drizzle-orm loosely, just verify it was called
      expect(mockDb.all).toHaveBeenCalled();
    });

    it('should filter active products when search is provided', async () => {
      // Arrange
      const mockProducts = [
        { id: 1, name: 'Apple', sku: 'A1', category: 'Fruits', priceCents: 100, isActive: true }
      ];
      mockDb.all.mockReturnValue(mockProducts);

      // Act
      const result = await listProducts('app');

      // Assert
      expect(result).toHaveLength(1);
      expect(mockDb.where).toHaveBeenCalled();
      expect(mockDb.all).toHaveBeenCalled();
    });
  });

  describe('createProduct', () => {
    const validInput = {
      actorUserId: 1,
      name: 'Orange',
      sku: ' O1 ',
      category: ' Fruits ',
      priceCents: 80
    };

    it('should successfully create a product if user has OWNER role', async () => {
      // Arrange
      const mockUser = { id: 1, role: 'OWNER', isActive: true };
      const mockInsertedProduct = {
        id: 3,
        name: 'Orange',
        sku: 'O1',
        category: 'Fruits',
        priceCents: 80,
        isActive: true
      };

      // The first db call is for `assertCatalogPermission` (users), the second is `insert` (products)
      mockDb.get.mockReturnValueOnce(mockUser);
      mockDb.get.mockReturnValueOnce(mockInsertedProduct);

      // Act
      const result = await createProduct(validInput);

      // Assert
      expect(result.id).toBe(3);
      expect(result.name).toBe('Orange');
      expect(result.sku).toBe('O1');
      expect(result.category).toBe('Fruits');
      expect(result.priceCents).toBe(80);

      expect(mockDb.insert).toHaveBeenCalled();
      expect(mockDb.values).toHaveBeenCalledWith({
        name: 'Orange', // trimmed
        sku: 'O1', // trimmed
        category: 'Fruits', // trimmed
        priceCents: 80
      });

      expect(writeAuditLog).toHaveBeenCalledWith(
        expect.objectContaining({
          actorUserId: 1,
          action: 'PRODUCT_CREATE',
          entity: 'product',
          entityId: 3,
          details: {
            name: 'Orange',
            sku: 'O1',
            category: 'Fruits',
            priceCents: 80
          }
        })
      );
    });

    it('should throw error if user lacks permission', async () => {
      // Arrange
      const mockUser = { id: 1, role: 'CASHIER', isActive: true };
      mockDb.get.mockReturnValueOnce(mockUser); // user lookup

      // Act & Assert
      await expect(createProduct(validInput)).rejects.toThrow('You do not have permission to manage products.');
      expect(mockDb.insert).not.toHaveBeenCalled();
      expect(writeAuditLog).not.toHaveBeenCalled();
    });

    it('should throw error if user is inactive or not found', async () => {
      // Arrange
      mockDb.get.mockReturnValueOnce(null); // user lookup fails

      // Act & Assert
      await expect(createProduct(validInput)).rejects.toThrow('You do not have permission to manage products.');
    });

    it('should handle undefined sku and category', async () => {
      // Arrange
      const mockUser = { id: 1, role: 'MANAGER', isActive: true };
      const mockInsertedProduct = {
        id: 4,
        name: 'Watermelon',
        sku: null,
        category: 'General',
        priceCents: 500,
        isActive: true
      };

      mockDb.get.mockReturnValueOnce(mockUser);
      mockDb.get.mockReturnValueOnce(mockInsertedProduct);

      const minimalInput = {
        actorUserId: 1,
        name: 'Watermelon',
        priceCents: 500
      };

      // Act
      const result = await createProduct(minimalInput);

      // Assert
      expect(result.sku).toBeNull();
      expect(result.category).toBe('General');
      expect(mockDb.values).toHaveBeenCalledWith({
        name: 'Watermelon',
        sku: null,
        category: 'General',
        priceCents: 500
      });
    });
  });
});
