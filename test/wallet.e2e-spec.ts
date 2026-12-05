import { PrismaClient } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';

const prisma = new PrismaClient();
const GRAPHQL_URL = process.env.GRAPHQL_URL || 'http://localhost:3000/graphql';

const userIdAlice = 'user-alice';
const accountIdAliceUsd = 'acc-alice-usd';
const userIdBob = 'user-bob';
const accountIdBobUsd = 'acc-bob-usd';
const userIdCharlie = 'user-charlie';
const accountIdCharlieEur = 'acc-charlie-eur';

const gql = async (query: string, variables?: Record<string, any>) => {
  const res = await fetch(GRAPHQL_URL, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ query, variables }),
  });
  return res.json();
};

describe('E2E тесты кошелька', () => {
  beforeAll(async () => {
    await prisma.$transaction([
      prisma.transaction.deleteMany(),
      prisma.account.deleteMany(),
      prisma.user.deleteMany(),
    ]);

    await prisma.user.create({ data: { id: userIdAlice, name: 'Alice' } });
    await prisma.user.create({ data: { id: userIdBob, name: 'Bob' } });
    await prisma.user.create({ data: { id: userIdCharlie, name: 'Charlie' } });

    await prisma.account.create({
      data: { id: accountIdAliceUsd, userId: userIdAlice, currency: 'USD', balance: 10000 },
    });
    await prisma.account.create({
      data: { id: accountIdBobUsd, userId: userIdBob, currency: 'USD', balance: 5000 },
    });
    await prisma.account.create({
      data: { id: accountIdCharlieEur, userId: userIdCharlie, currency: 'EUR', balance: 2000 },
    });
  });

  afterAll(async () => {
    await prisma.$transaction([
      prisma.transaction.deleteMany(),
      prisma.account.deleteMany(),
      prisma.user.deleteMany(),
    ]);
    await prisma.$disconnect();
  });

  describe('Запрос: пользователь', () => {
    it('возвращает пользователя со счетами и статистикой', async () => {
      const response = await gql(
        `query($input: UserInput!) { user(input: $input) { name accounts { currency balance available } monthlyStats { month income expense count } } }`,
        { input: { name: 'Alice' } },
      );
      expect(response.errors).toBeUndefined();
      expect(response.data.user.name).toBe('Alice');
      expect(response.data.user.accounts.length).toBeGreaterThan(0);
    });
  });

  describe('Мутация: депозит', () => {
    it('зачисляет средства и создает транзакцию', async () => {
      const response = await gql(
        `mutation($input: DepositInput!) { deposit(input: $input) { id amount type idempotencyKey } }`,
        { input: { accountId: accountIdAliceUsd, amount: 2500, idempotencyKey: 'dep-1' } },
      );
      if (response.errors) {
        console.error('Ошибка депозита:', JSON.stringify(response.errors, null, 2));
      }
      expect(response.errors).toBeUndefined();
      expect(response.data.deposit.id).toBeDefined();
      const account = await prisma.account.findUnique({ where: { id: accountIdAliceUsd } });
      expect(account.balance).toBe(12500);
    });

    it('идемпотентен', async () => {
      const vars = { input: { accountId: accountIdAliceUsd, amount: 5000, idempotencyKey: 'dep-idem' } };
      await gql(`mutation($input: DepositInput!) { deposit(input: $input) { id } }`, vars);
      const balance1 = (await prisma.account.findUnique({ where: { id: accountIdAliceUsd } })).balance;
      await gql(`mutation($input: DepositInput!) { deposit(input: $input) { id } }`, vars);
      const balance2 = (await prisma.account.findUnique({ where: { id: accountIdAliceUsd } })).balance;
      expect(balance1).toBe(balance2);
      expect(balance1).toBe(17500);
      const count = await prisma.transaction.count({ where: { idempotencyKey: 'dep-idem' } });
      expect(count).toBe(1);
    });
  });

  describe('Мутация: вывод', () => {
    it('списывает средства', async () => {
      await gql(
        `mutation($input: WithdrawInput!) { withdraw(input: $input) { id amount type } }`,
        { input: { accountId: accountIdAliceUsd, amount: 3000, idempotencyKey: 'with-1' } },
      );
      const account = await prisma.account.findUnique({ where: { id: accountIdAliceUsd } });
      expect(account.balance).toBe(14500);
    });

    it('завершается ошибкой при недостатке средств', async () => {
      const response = await gql(
        `mutation($input: WithdrawInput!) { withdraw(input: $input) { id } }`,
        { input: { accountId: accountIdBobUsd, amount: 6000, idempotencyKey: 'with-fail' } },
      );
      expect(response.errors).toBeDefined();
      const account = await prisma.account.findUnique({ where: { id: accountIdBobUsd } });
      expect(account.balance).toBe(5000);
    });
  });

  describe('Мутация: перевод', () => {
    it('переводит между счетами одной валюты', async () => {
      await gql(
        `mutation($input: TransferInput!) { transfer(input: $input) { id amount type } }`,
        { input: { fromAccountId: accountIdAliceUsd, toAccountId: accountIdBobUsd, amount: 2000, idempotencyKey: 'trans-1' } },
      );
      expect((await prisma.account.findUnique({ where: { id: accountIdAliceUsd } })).balance).toBe(12500);
      expect((await prisma.account.findUnique({ where: { id: accountIdBobUsd } })).balance).toBe(7000);
    });

    it('завершается ошибкой при несоответствии валют', async () => {
      const response = await gql(
        `mutation($input: TransferInput!) { transfer(input: $input) { id } }`,
        { input: { fromAccountId: accountIdAliceUsd, toAccountId: accountIdCharlieEur, amount: 1000, idempotencyKey: 'trans-fail' } },
      );
      expect(response.errors).toBeDefined();
    });
  });
});
