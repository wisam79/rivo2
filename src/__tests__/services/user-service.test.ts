import { listUsers, createUser, setUserActive, resetUserPin } from '../../main/services/user-service';
import { getDb } from '../../main/db/client';
import { writeAuditLog } from '../../main/services/audit-service';
import { createHash } from 'node:crypto';

jest.mock('../../main/db/client', () => ({
  getDb: jest.fn()
}));

jest.mock('../../main/services/audit-service', () => ({
  writeAuditLog: jest.fn()
}));

jest.mock('drizzle-orm', () => ({
  and: jest.fn((...args) => ({ _type: 'and', args })),
  desc: jest.fn((col) => ({ _type: 'desc', col })),
  eq: jest.fn((col, val) => ({ _type: 'eq', col, val })),
  sql: jest.fn(() => 'mock-sql')
}));

describe('User Service', () => {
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
      returning: jest.fn().mockReturnThis(),
      update: jest.fn().mockReturnThis(),
      set: jest.fn().mockReturnThis()
    };

    (getDb as jest.Mock).mockReturnValue(mockDb);
  });

  const mockOwner = { id: 1, name: 'Owner', role: 'OWNER', isActive: true, createdAt: '2023-01-01' };
  const mockManager = { id: 2, name: 'Manager', role: 'MANAGER', isActive: true, createdAt: '2023-01-02' };

  describe('listUsers', () => {
    it('should return all users if actor is OWNER', async () => {
      // Arrange
      mockDb.get.mockReturnValueOnce(mockOwner); // assertOwnerPermission
      mockDb.all.mockReturnValueOnce([mockOwner, mockManager]);

      // Act
      const result = await listUsers(1);

      // Assert
      expect(result).toHaveLength(2);
      expect(result[0]).toEqual({
        id: 1,
        name: 'Owner',
        role: 'OWNER',
        isActive: true,
        createdAt: '2023-01-01'
      });
      expect(mockDb.orderBy).toHaveBeenCalled();
      expect(mockDb.all).toHaveBeenCalled();
    });

    it('should throw error if actor is not OWNER', async () => {
      // Arrange
      mockDb.get.mockReturnValueOnce(mockManager);

      // Act & Assert
      await expect(listUsers(2)).rejects.toThrow('Only OWNER can manage users.');
    });
  });

  describe('createUser', () => {
    const validInput = {
      actorUserId: 1,
      name: ' Cashier ',
      role: 'CASHIER' as const,
      pin: '1234'
    };

    it('should successfully create a user if actor is OWNER', async () => {
      // Arrange
      const createdUser = { id: 3, name: 'Cashier', role: 'CASHIER', isActive: true, createdAt: '2023-01-03' };
      mockDb.get.mockReturnValueOnce(mockOwner); // assertOwnerPermission
      mockDb.get.mockReturnValueOnce(createdUser); // insert returning get

      // Act
      const result = await createUser(validInput);

      // Assert
      expect(result.id).toBe(3);
      expect(result.name).toBe('Cashier');
      expect(result.role).toBe('CASHIER');

      const expectedPinHash = createHash('sha256').update('1234').digest('hex');
      expect(mockDb.insert).toHaveBeenCalled();
      expect(mockDb.values).toHaveBeenCalledWith({
        name: 'Cashier',
        role: 'CASHIER',
        pinHash: expectedPinHash,
        isActive: true
      });

      expect(writeAuditLog).toHaveBeenCalledWith(
        expect.objectContaining({
          actorUserId: 1,
          action: 'USER_CREATE',
          entity: 'user',
          entityId: 3,
          details: {
            name: 'Cashier',
            role: 'CASHIER'
          }
        })
      );
    });

    it('should throw error if actor is not OWNER', async () => {
      // Arrange
      mockDb.get.mockReturnValueOnce(mockManager);

      // Act & Assert
      await expect(createUser(validInput)).rejects.toThrow('Only OWNER can manage users.');
    });
  });

  describe('setUserActive', () => {
    it('should deactivate a user if actor is OWNER', async () => {
      // Arrange
      mockDb.get.mockReturnValueOnce(mockOwner); // assertOwnerPermission
      const updatedUser = { id: 2, name: 'Manager', role: 'MANAGER', isActive: false, createdAt: '2023-01-02' };
      mockDb.get.mockReturnValueOnce(updatedUser); // update returning get

      // Act
      const result = await setUserActive({ actorUserId: 1, userId: 2, isActive: false });

      // Assert
      expect(result.isActive).toBe(false);
      expect(mockDb.update).toHaveBeenCalled();
      expect(mockDb.set).toHaveBeenCalledWith({ isActive: false });
      expect(writeAuditLog).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'USER_SET_ACTIVE',
          entityId: 2,
          details: { isActive: false }
        })
      );
    });

    it('should throw error if OWNER tries to deactivate themselves', async () => {
      // Arrange
      mockDb.get.mockReturnValueOnce(mockOwner);

      // Act & Assert
      await expect(setUserActive({ actorUserId: 1, userId: 1, isActive: false })).rejects.toThrow('You cannot deactivate your own account.');
    });

    it('should throw error if user not found during update', async () => {
      // Arrange
      mockDb.get.mockReturnValueOnce(mockOwner);
      mockDb.get.mockReturnValueOnce(null); // update returns null

      // Act & Assert
      await expect(setUserActive({ actorUserId: 1, userId: 99, isActive: true })).rejects.toThrow('User not found.');
    });
  });

  describe('resetUserPin', () => {
    it('should update user PIN hash', async () => {
      // Arrange
      mockDb.get.mockReturnValueOnce(mockOwner); // assertOwnerPermission
      const updatedUser = { id: 2, name: 'Manager', role: 'MANAGER', isActive: true, createdAt: '2023-01-02' };
      mockDb.get.mockReturnValueOnce(updatedUser); // update returning get

      // Act
      await resetUserPin({ actorUserId: 1, userId: 2, newPin: '5678' });

      // Assert
      const expectedPinHash = createHash('sha256').update('5678').digest('hex');
      expect(mockDb.update).toHaveBeenCalled();
      expect(mockDb.set).toHaveBeenCalledWith({ pinHash: expectedPinHash });
      expect(writeAuditLog).toHaveBeenCalledWith(
        expect.objectContaining({
          action: 'USER_RESET_PIN',
          entityId: 2
        })
      );
    });

    it('should throw error if user not found', async () => {
      // Arrange
      mockDb.get.mockReturnValueOnce(mockOwner);
      mockDb.get.mockReturnValueOnce(null);

      // Act & Assert
      await expect(resetUserPin({ actorUserId: 1, userId: 99, newPin: '5678' })).rejects.toThrow('User not found.');
    });
  });
});
