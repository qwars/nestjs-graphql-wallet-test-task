import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { TransferForm } from '../src/components/TransferForm';
import type { Account } from '../src/types';

const createMockAccounts = (): Account[] => [
  {
    id: 'acc-1',
    currency: 'USD',
    balance: 10000,
    available: 10000,
    transactions: [],
  },
  {
    id: 'acc-2',
    currency: 'EUR',
    balance: 5000,
    available: 5000,
    transactions: [],
  },
];

describe('Компонент TransferForm', () => {
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('отображает форму перевода со всеми полями', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <TransferForm accounts={createMockAccounts()} onSuccess={mockOnSuccess} />
      </MockedProvider>
    );

    expect(screen.getByText('Счет отправителя')).toBeInTheDocument();
    expect(screen.getByText('Счет получателя')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Введите сумму')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /перевести/i })).toBeInTheDocument();
  });

  it('отображает поля выбора счетов', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <TransferForm accounts={createMockAccounts()} onSuccess={mockOnSuccess} />
      </MockedProvider>
    );

    const selects = screen.getAllByRole('combobox');
    expect(selects.length).toBe(2);
  });

  it('отображает поле ввода суммы', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <TransferForm accounts={createMockAccounts()} onSuccess={mockOnSuccess} />
      </MockedProvider>
    );

    const input = screen.getByPlaceholderText('Введите сумму');
    expect(input).toBeInTheDocument();
  });

  it('обновляет значения полей выбора при изменении', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <TransferForm accounts={createMockAccounts()} onSuccess={mockOnSuccess} />
      </MockedProvider>
    );

    const selects = screen.getAllByRole('combobox');
    const amountInput = screen.getByPlaceholderText('Введите сумму');

    fireEvent.change(selects[0], { target: { value: 'acc-1' } });
    fireEvent.change(selects[1], { target: { value: 'acc-2' } });
    fireEvent.change(amountInput, { target: { value: '20.00' } });

    expect(selects[0].value).toBe('acc-1');
    expect(selects[1].value).toBe('acc-2');
    expect(amountInput.value).toBe('20.00');
  });

  it('не вызывает onSuccess при невыбранных счетах', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <TransferForm accounts={createMockAccounts()} onSuccess={mockOnSuccess} />
      </MockedProvider>
    );

    const button = screen.getByRole('button', { name: /перевести/i });
    fireEvent.click(button);
    expect(mockOnSuccess).not.toHaveBeenCalled();
  });
});
