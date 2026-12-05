import { BadRequestException, NotFoundException } from '@nestjs/common';
import { describe, expect, it, vi, beforeEach } from 'vitest';
import { WalletService } from '../src/wallet/wallet.service';

describe('WalletService', () => {
  const mockPrisma = {
    user: { findUnique: vi.fn() },
    account: { findUnique: vi.fn(), update: vi.fn() },
    transaction: { findUnique: vi.fn(), create: vi.fn() },
    $transaction: vi.fn(),
    TransactionIsolationLevel: {
      Serializable: 'Serializable',
    },
  };

  let service: WalletService;

  beforeEach(() => {
    vi.clearAllMocks();
    service = new WalletService(mockPrisma as any);
  });

  describe('getUserWithStats', () => {
    it('возвращает пользователя со счетами и ежемесячной статистикой', async () => {
      const now = new Date();
      const pastDate = new Date(now.getFullYear(), now.getMonth() - 1, 15);

      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        name: 'Alice',
        accounts: [
          {
            id: 'acc-1',
            userId: 'user-1',
            currency: 'USD',
            balance: 10000,
            transactions: [
              { id: 'tx-1', accountId: 'acc-1', amount: 5000, type: 'DEPOSIT', idempotencyKey: 'tx1', createdAt: pastDate },
              { id: 'tx-2', accountId: 'acc-1', amount: -1500, type: 'WITHDRAW', idempotencyKey: 'tx2', createdAt: now },
            ],
          },
        ],
        createdAt: now,
        updatedAt: now,
      });

      const result = await service.getUserWithStats('Alice');

      expect(result.name).toBe('Alice');
      expect(result.accounts).toHaveLength(1);
      expect(result.accounts[0].currency).toBe('USD');
      expect(result.accounts[0].balance).toBe(10000);
      expect(result.accounts[0].transactions).toHaveLength(2);
      expect(result.monthlyStats).toHaveLength(2);
    });

    it('возвращает пользователя с пагинацией', async () => {
      const now = new Date();
      const pastDate = new Date(now.getFullYear(), now.getMonth() - 1, 15);

      mockPrisma.user.findUnique.mockResolvedValue({
        id: 'user-1',
        name: 'Alice',
        accounts: [
          {
            id: 'acc-1',
            userId: 'user-1',
            currency: 'USD',
            balance: 10000,
            transactions: [
              { id: 'tx-1', accountId: 'acc-1', amount: 5000, type: 'DEPOSIT', idempotencyKey: 'tx1', createdAt: pastDate },
            ],
          },
        ],
        createdAt: now,
        updatedAt: now,
      });

      const result = await service.getUserWithStats('Alice', 0, 10);

      expect(result.name).toBe('Alice');
      expect(result.accounts).toHaveLength(1);
    });

    it('выбрасывает NotFoundException когда пользователь не найден', async () => {
      mockPrisma.user.findUnique.mockResolvedValue(null);

      await expect(service.getUserWithStats('Unknown')).rejects.toThrow(NotFoundException);
    });
  });

  describe('deposit', () => {
    it('зачисляет средства и создает транзакцию', async () => {
      const mockTx = {
        id: 'tx-1',
        accountId: 'acc-1',
        amount: 2500,
        type: 'DEPOSIT',
        idempotencyKey: 'dep-1',
        createdAt: new Date(),
      };

      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        return cb({
          transaction: {
            findUnique: vi.fn().mockResolvedValue(null),
            create: vi.fn().mockResolvedValue(mockTx),
          },
          account: {
            update: vi.fn().mockResolvedValue({ id: 'acc-1', balance: 12500 }),
          },
        });
      });

      const result = await service.deposit('acc-1', 2500, 'dep-1');

      expect(result).toEqual(mockTx);
    });

    it('выбрасывает BadRequestException для отрицательной суммы', async () => {
      await expect(service.deposit('acc-1', -100, 'dep-1')).rejects.toThrow(BadRequestException);
    });

    it('идемпотентен', async () => {
      const existing = { id: 'existing', amount: 2500 };

      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        return cb({
          transaction: {
            findUnique: vi.fn().mockResolvedValue(existing),
            create: vi.fn(),
          },
          account: { update: vi.fn() },
        });
      });

      const result = await service.deposit('acc-1', 2500, 'dep-1');
      expect(result.id).toBe('existing');
    });
  });

  describe('withdraw', () => {
    it('списывает средства', async () => {
      const mockTx = { id: 'tx-1', amount: -3000, type: 'WITHDRAW' };

      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        return cb({
          transaction: {
            findUnique: vi.fn().mockResolvedValue(null),
            create: vi.fn().mockResolvedValue(mockTx),
          },
          account: {
            findUnique: vi.fn().mockResolvedValue({ id: 'acc-1', balance: 10000 }),
            update: vi.fn().mockResolvedValue({ id: 'acc-1', balance: 7000 }),
          },
        });
      });

      const result = await service.withdraw('acc-1', 3000, 'with-1');
      expect(result.amount).toBe(-3000);
    });

    it('выбрасывает NotFoundException когда счет не найден', async () => {
      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        return cb({
          transaction: { findUnique: vi.fn(), create: vi.fn() },
          account: { findUnique: vi.fn().mockResolvedValue(null), update: vi.fn() },
        });
      });

      await expect(service.withdraw('acc-not-found', 100, 'with-1')).rejects.toThrow(NotFoundException);
    });

    it('выбрасывает BadRequestException при недостатке средств', async () => {
      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        return cb({
          transaction: { findUnique: vi.fn(), create: vi.fn() },
          account: { findUnique: vi.fn().mockResolvedValue({ balance: 500 }), update: vi.fn() },
        });
      });

      await expect(service.withdraw('acc-1', 1000, 'with-1')).rejects.toThrow(BadRequestException);
    });
  });

  describe('transfer', () => {
    it('переводит между счетами', async () => {
      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        return cb({
          transaction: {
            findUnique: vi.fn().mockResolvedValue(null),
            createMany: vi.fn(),
          },
          account: {
            findUnique: vi.fn().mockResolvedValue({ balance: 10000, currency: 'USD' }),
            update: vi.fn(),
          },
        });
      });

      const result = await service.transfer('acc-1', 'acc-2', 2000, 'trans-1');
      expect(result.success).toBe(true);
    });

    it('выбрасывает BadRequestException при несоответствии валют', async () => {
      mockPrisma.$transaction.mockImplementation(async (cb: any) => {
        return cb({
          transaction: { findUnique: vi.fn(), create: vi.fn() },
          account: {
            findUnique: vi.fn().mockResolvedValueOnce({ currency: 'USD' }).mockResolvedValueOnce({ currency: 'EUR' }),
            update: vi.fn(),
          },
        });
      });

      await expect(service.transfer('acc-1', 'acc-2', 1000, 'trans-1')).rejects.toThrow(BadRequestException);
    });

    it('выбрасывает BadRequestException для отрицательной суммы', async () => {
      await expect(service.transfer('acc-1', 'acc-2', -100, 'trans-1')).rejects.toThrow(BadRequestException);
    });
  });
});
