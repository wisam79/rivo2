import { loginByPin, logoutByUserId } from '../../main/services/auth-service';
import type { AuthSession, CashierUser } from '../../shared/domain';
import { getDb } from '../../main/db/client';
import { getActiveShiftByCashierId } from '../../main/services/shift-service';
import { writeAuditLog } from '../../main/services/audit-service';

jest.mock('../../main/db/client');
jest.mock('../../main/services/shift-service');
jest.mock('../../main/services/audit-service');

describe('Auth Service', () => {
  describe('loginByPin', () => {
    it('should return user when PIN is valid', async () => {
      // Arrange
      const mockUser = { id: 1, name: 'Test User', role: 'CASHIER', isActive: true };
      const mockShift = { id: 1, cashierId: 1 };

      (getDb as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnThis(),
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        get: jest.fn().mockReturnValue(mockUser)
      });

      (getActiveShiftByCashierId as jest.Mock).mockResolvedValue(mockShift);
      (writeAuditLog as jest.Mock).mockResolvedValue(undefined);

      // Act
      const result = await loginByPin('1234');

      // Assert
      expect(result.cashier.id).toBe(1);
      expect(result.cashier.name).toBe('Test User');
      expect(result.cashier.role).toBe('CASHIER');
      expect(result.activeShift).toEqual(mockShift);
      expect(getActiveShiftByCashierId).toHaveBeenCalledWith(1);
      expect(writeAuditLog).toHaveBeenCalledWith(
        expect.objectContaining({
          actorUserId: 1,
          action: 'AUTH_LOGIN',
          entity: 'user',
          entityId: 1
        })
      );
    });

    it('should throw error when PIN is invalid', async () => {
      // Arrange
      (getDb as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnThis(),
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        get: jest.fn().mockReturnValue(null)
      });

      // Act & Assert
      await expect(loginByPin('9999')).rejects.toThrow('Invalid PIN.');
    });

    it('should throw error when user is inactive', async () => {
      // Arrange
      const inactiveUser = { id: 1, name: 'Inactive', role: 'CASHIER', isActive: false };

      (getDb as jest.Mock).mockReturnValue({
        select: jest.fn().mockReturnThis(),
        from: jest.fn().mockReturnThis(),
        where: jest.fn().mockReturnThis(),
        get: jest.fn().mockReturnValue(inactiveUser)
      });

      // Act & Assert
      await expect(loginByPin('1234')).rejects.toThrow('Invalid PIN.');
    });
  });

  describe('logoutByUserId', () => {
    it('should log audit entry on logout', async () => {
      // Arrange
      (writeAuditLog as jest.Mock).mockResolvedValue(undefined);

      // Act
      await logoutByUserId(1);

      // Assert
      expect(writeAuditLog).toHaveBeenCalledWith(
        expect.objectContaining({
          actorUserId: 1,
          action: 'AUTH_LOGOUT',
          entity: 'user',
          entityId: 1
        })
      );
    });
  });
});
