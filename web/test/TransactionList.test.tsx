import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { TransactionList } from '../src/components/TransactionList';
import type { Account } from '../src/types';

const createMockAccount = (overrides: Partial<Account> = {}): Account => ({
  id: 'acc-1',
  currency: 'USD',
  balance: 10000,
  available: 10000,
  transactions: [
    { amount: 5000, createdAt: '2024-11-15T10:00:00.000Z' },
    { amount: -1500, createdAt: '2024-12-01T14:30:00.000Z' },
  ],
  ...overrides,
});

describe('Компонент TransactionList', () => {
  it('отображает сообщение об отсутствии транзакций', () => {
    const account = createMockAccount({ transactions: [] });
    render(<TransactionList account={account} />);

    expect(screen.getByText('Нет транзакций')).toBeInTheDocument();
  });

  it('отображает список транзакций', () => {
    const account = createMockAccount();
    render(<TransactionList account={account} />);

    expect(screen.getByText('Пополнение')).toBeInTheDocument();
    expect(screen.getByText('Списание')).toBeInTheDocument();
  });

  it('отображает правильные суммы транзакций', () => {
    const account = createMockAccount();
    render(<TransactionList account={account} />);

    expect(screen.getByText('+50.00 USD')).toBeInTheDocument();
    expect(screen.getByText('-15.00 USD')).toBeInTheDocument();
  });

  it('отображает зелёный цвет для положительных сумм', () => {
    const account = createMockAccount();
    const { container } = render(<TransactionList account={account} />);

    const positiveAmounts = container.querySelectorAll('p.font-semibold.text-green-600');
    expect(positiveAmounts.length).toBeGreaterThan(0);
  });

  it('отображает красный цвет для отрицательных сумм', () => {
    const account = createMockAccount();
    const { container } = render(<TransactionList account={account} />);

    const negativeAmounts = container.querySelectorAll('p.font-semibold.text-red-600');
    expect(negativeAmounts.length).toBeGreaterThan(0);
  });

  it('отображает даты транзакций в российском формате', () => {
    const account = createMockAccount();
    render(<TransactionList account={account} />);

    const dates = screen.getAllByText(/\d{2}\.\d{2}\.\d{4}/);
    expect(dates.length).toBe(2);
  });

  it('отображает правильное количество транзакций', () => {
    const account = createMockAccount();
    const { container } = render(<TransactionList account={account} />);

    const transactionItems = container.querySelectorAll('div.bg-gray-50.rounded-lg');
    expect(transactionItems.length).toBe(2);
  });

  it('отображает правильную валюту из счёта', () => {
    const account = createMockAccount({ currency: 'EUR' });
    render(<TransactionList account={account} />);

    expect(screen.getByText('+50.00 EUR')).toBeInTheDocument();
    expect(screen.getByText('-15.00 EUR')).toBeInTheDocument();
  });
});
