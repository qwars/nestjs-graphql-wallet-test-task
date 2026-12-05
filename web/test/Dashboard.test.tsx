import { describe, it, expect } from 'vitest';
import { render, screen } from '@testing-library/react';
import { Dashboard } from '../src/components/Dashboard';
import type { User } from '../src/types';

const createMockUser = (overrides: Partial<User> = {}): User => ({
  name: 'Alice',
  accounts: [
    {
      id: 'acc-1',
      currency: 'USD',
      balance: 10000,
      available: 10000,
      transactions: [],
    },
  ],
  monthlyStats: [
    {
      month: '2024-11',
      income: 5000,
      expense: 1500,
      count: 3,
    },
  ],
  ...overrides,
});

describe('Компонент Dashboard', () => {
  it('отображает имя пользователя и информацию', () => {
    const user = createMockUser();
    render(<Dashboard user={user} />);

    expect(screen.getByText('Alice')).toBeInTheDocument();
    expect(screen.getByText('Управление кошельком')).toBeInTheDocument();
  });

  it('отображает секцию общего баланса', () => {
    const user = createMockUser();
    render(<Dashboard user={user} />);

    expect(screen.getByText('Общий баланс')).toBeInTheDocument();
    const totalBalanceElements = screen.getAllByText('100.00 USD');
    expect(totalBalanceElements.length).toBeGreaterThan(0);
  });

  it('отображает список счетов', () => {
    const user = createMockUser({
      accounts: [
        { id: 'acc-1', currency: 'USD', balance: 10000, available: 10000, transactions: [] },
        { id: 'acc-2', currency: 'EUR', balance: 5000, available: 5000, transactions: [] },
      ],
    });
    render(<Dashboard user={user} />);

    expect(screen.getByText('Счета')).toBeInTheDocument();
    expect(screen.getByText('Счёт USD')).toBeInTheDocument();
    expect(screen.getByText('Счёт EUR')).toBeInTheDocument();
    expect(screen.getByText('100.00 USD')).toBeInTheDocument();
    expect(screen.getByText('50.00 EUR')).toBeInTheDocument();
  });

  it('рассчитывает общий баланс для нескольких счетов', () => {
    const user = createMockUser({
      accounts: [
        { id: 'acc-1', currency: 'USD', balance: 10000, available: 10000, transactions: [] },
        { id: 'acc-2', currency: 'EUR', balance: 5000, available: 5000, transactions: [] },
      ],
    });
    render(<Dashboard user={user} />);

    expect(screen.getByText('150.00 USD')).toBeInTheDocument();
  });

  it('отображает ежемесячную статистику', () => {
    const user = createMockUser();
    render(<Dashboard user={user} />);

    expect(screen.getByText('Статистика по месяцам')).toBeInTheDocument();
    expect(screen.getByText('2024-11')).toBeInTheDocument();
    expect(screen.getByText('3 операций')).toBeInTheDocument();
  });

  it('отображает доход и расход за месяц', () => {
    const user = createMockUser();
    render(<Dashboard user={user} />);

    expect(screen.getByText('Доход')).toBeInTheDocument();
    expect(screen.getByText('Расход')).toBeInTheDocument();
    expect(screen.getByText('50.00 USD')).toBeInTheDocument();
    expect(screen.getByText('15.00 USD')).toBeInTheDocument();
  });

  it('отображает доступный баланс счёта', () => {
    const user = createMockUser();
    render(<Dashboard user={user} />);

    expect(screen.getByText('Доступно: 100.00 USD')).toBeInTheDocument();
  });
});
