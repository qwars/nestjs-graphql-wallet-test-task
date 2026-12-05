import { PrismaClient, TransactionType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  await prisma.transaction.deleteMany();
  await prisma.account.deleteMany();
  await prisma.user.deleteMany();

  const alice = await prisma.user.create({ data: { name: 'Alice' } });
  const bob = await prisma.user.create({ data: { name: 'Bob' } });
  const charlie = await prisma.user.create({ data: { name: 'Charlie' } });

  const aliceUsd = await prisma.account.create({
    data: { userId: alice.id, currency: 'USD', balance: 0 },
  });
  const bobUsd = await prisma.account.create({
    data: { userId: bob.id, currency: 'USD', balance: 0 },
  });
  const charlieEur = await prisma.account.create({
    data: { userId: charlie.id, currency: 'EUR', balance: 0 },
  });

  const now = new Date();
  const pastDate = new Date(now.getFullYear(), now.getMonth() - 1, 15);

  // Alice: deposit 5000, withdraw 1500, transfer_in 2000 = 5500
  await prisma.transaction.create({
    data: {
      accountId: aliceUsd.id,
      amount: 5000,
      type: TransactionType.DEPOSIT,
      idempotencyKey: 'alice-deposit-1',
      createdAt: pastDate,
    },
  });

  await prisma.transaction.create({
    data: {
      accountId: aliceUsd.id,
      amount: -1500,
      type: TransactionType.WITHDRAW,
      idempotencyKey: 'alice-withdraw-1',
      createdAt: now,
    },
  });

  // Bob: deposit 10000, transfer_out 2000 = 8000
  await prisma.transaction.create({
    data: {
      accountId: bobUsd.id,
      amount: 10000,
      type: TransactionType.DEPOSIT,
      idempotencyKey: 'bob-deposit-1',
      createdAt: pastDate,
    },
  });

  await prisma.transaction.createMany({
    data: [
      {
        accountId: bobUsd.id,
        amount: -2000,
        type: TransactionType.TRANSFER_OUT,
        idempotencyKey: 'transfer-bob-to-alice-out',
        createdAt: now,
      },
      {
        accountId: aliceUsd.id,
        amount: 2000,
        type: TransactionType.TRANSFER_IN,
        idempotencyKey: 'transfer-bob-to-alice-in',
        createdAt: now,
      },
    ],
  });

  // Update account balances to reflect transactions
  await prisma.account.update({
    where: { id: aliceUsd.id },
    data: { balance: 5500 },
  });

  await prisma.account.update({
    where: { id: bobUsd.id },
    data: { balance: 8000 },
  });

  console.log('Тестовые данные успешно созданы.');
}

main()
  .catch((e) => {
    console.error('Ошибка при создании тестовых данных:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
