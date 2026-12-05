import {
  Injectable,
  BadRequestException,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma, TransactionType } from '@prisma/client';

interface TransactionResponse {
  id: string;
  accountId: string;
  amount: number;
  type: TransactionType;
  idempotencyKey: string;
  createdAt: Date;
}

export interface MonthlyStats {
  month: string;
  income: number;
  expense: number;
  count: number;
}

export interface TransactionItem {
  id: string;
  amount: number;
  createdAt: string;
}

export interface AccountItem {
  id: string;
  currency: string;
  balance: number;
  available: number;
  transactions: TransactionItem[];
}

export interface UserStats {
  name: string;
  accounts: AccountItem[];
  monthlyStats: MonthlyStats[];
}

@Injectable()
export class WalletService {
  constructor(private prisma: PrismaService) {}

  async getUserWithStats(
    userName: string,
    offset: number = 0,
    limit: number = 50,
  ): Promise<UserStats> {
    const user = await this.prisma.user.findUnique({
      where: { name: userName },
      include: {
        accounts: {
          include: {
            transactions: {
              orderBy: { createdAt: 'desc' },
              skip: offset,
              take: limit,
              select: {
                id: true,
                amount: true,
                createdAt: true,
              },
            },
          },
        },
      },
    });

    if (!user) {
      throw new NotFoundException(`User ${userName} not found`);
    }

    const monthlyStatsMap = new Map<
      string,
      { income: number; expense: number; count: number }
    >();

    for (const account of user.accounts) {
      for (const transaction of account.transactions) {
        const monthKey = transaction.createdAt.toISOString().slice(0, 7);
        const stats = monthlyStatsMap.get(monthKey) ?? {
          income: 0,
          expense: 0,
          count: 0,
        };

        if (transaction.amount > 0) {
          stats.income += transaction.amount;
        } else {
          stats.expense += Math.abs(transaction.amount);
        }
        stats.count += 1;
        monthlyStatsMap.set(monthKey, stats);
      }
    }

    const monthlyStats: MonthlyStats[] = [...monthlyStatsMap.entries()]
      .map(([month, data]) => ({ month, ...data }))
      .sort((a, b) => b.month.localeCompare(a.month));

    return {
      name: user.name,
      accounts: user.accounts.map((account) => ({
        id: account.id,
        currency: account.currency,
        balance: account.balance,
        available: account.balance,
        transactions: account.transactions.map((transaction) => ({
          id: transaction.id,
          amount: transaction.amount,
          createdAt: transaction.createdAt.toISOString(),
        })),
      })),
      monthlyStats,
    };
  }

  async deposit(
    accountId: string,
    amount: number,
    idempotencyKey: string,
  ): Promise<TransactionResponse> {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    return this.prisma.$transaction(
      async (client) => {
        const existingTransaction = await client.transaction.findUnique({
          where: { idempotencyKey },
        });

        if (existingTransaction) {
          return existingTransaction;
        }

        await client.account.update({
          where: { id: accountId },
          data: { balance: { increment: amount } },
        });

        return client.transaction.create({
          data: {
            accountId,
            amount,
            type: TransactionType.DEPOSIT,
            idempotencyKey,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async withdraw(
    accountId: string,
    amount: number,
    idempotencyKey: string,
  ): Promise<TransactionResponse> {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    return this.prisma.$transaction(
      async (client) => {
        const existingTransaction = await client.transaction.findUnique({
          where: { idempotencyKey },
        });

        if (existingTransaction) {
          return existingTransaction;
        }

        const account = await client.account.findUnique({
          where: { id: accountId },
        });

        if (!account) {
          throw new NotFoundException('Account not found');
        }

        if (account.balance < amount) {
          throw new BadRequestException('Insufficient funds');
        }

        await client.account.update({
          where: { id: accountId },
          data: { balance: { decrement: amount } },
        });

        return client.transaction.create({
          data: {
            accountId,
            amount: -amount,
            type: TransactionType.WITHDRAW,
            idempotencyKey,
          },
        });
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }

  async transfer(
    fromAccountId: string,
    toAccountId: string,
    amount: number,
    idempotencyKey: string,
  ): Promise<{ from: TransactionResponse; to: TransactionResponse }> {
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }

    const outKey = `${idempotencyKey}_out`;
    const inKey = `${idempotencyKey}_in`;

    return this.prisma.$transaction(
      async (client) => {
        const existingOut = await client.transaction.findUnique({
          where: { idempotencyKey: outKey },
        });
        const existingIn = await client.transaction.findUnique({
          where: { idempotencyKey: inKey },
        });

        if (existingOut && existingIn) {
          return { from: existingOut, to: existingIn };
        }

        const sourceAccount = await client.account.findUnique({
          where: { id: fromAccountId },
        });

        if (!sourceAccount) {
          throw new NotFoundException('Source account not found');
        }

        if (sourceAccount.balance < amount) {
          throw new BadRequestException('Insufficient funds');
        }

        const targetAccount = await client.account.findUnique({
          where: { id: toAccountId },
        });

        if (!targetAccount) {
          throw new NotFoundException('Target account not found');
        }

        if (sourceAccount.currency !== targetAccount.currency) {
          throw new BadRequestException('Currency mismatch');
        }

        await client.account.update({
          where: { id: fromAccountId },
          data: { balance: { decrement: amount } },
        });

        await client.account.update({
          where: { id: toAccountId },
          data: { balance: { increment: amount } },
        });

        const createdTransactions =
          await client.transaction.createManyAndReturn({
            data: [
              {
                accountId: fromAccountId,
                amount: -amount,
                type: TransactionType.TRANSFER_OUT,
                idempotencyKey: outKey,
              },
              {
                accountId: toAccountId,
                amount,
                type: TransactionType.TRANSFER_IN,
                idempotencyKey: inKey,
              },
            ],
          });

        return {
          from: createdTransactions[0],
          to: createdTransactions[1],
        };
      },
      { isolationLevel: Prisma.TransactionIsolationLevel.Serializable },
    );
  }
}
