import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { DepositForm } from '../src/components/DepositForm';
import type { Account } from '../src/types';

const createMockAccount = (): Account => ({
  id: 'acc-1',
  currency: 'USD',
  balance: 10000,
  available: 10000,
  transactions: [],
});

describe('Компонент DepositForm', () => {
  const mockOnSuccess = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('отображает форму депозита с полем ввода и кнопкой', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <DepositForm account={createMockAccount()} onSuccess={mockOnSuccess} />
      </MockedProvider>
    );

    expect(screen.getByPlaceholderText('Введите сумму')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /зачислить/i })).toBeInTheDocument();
    expect(screen.getByText('Сумма (USD)')).toBeInTheDocument();
  });

  it('обновляет значение поля ввода при изменении', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <DepositForm account={createMockAccount()} onSuccess={mockOnSuccess} />
      </MockedProvider>
    );

    const input = screen.getByPlaceholderText('Введите сумму');
    fireEvent.change(input, { target: { value: '25.00' } });
    expect(input.value).toBe('25.00');
  });

  it('не вызывает onSuccess при пустой сумме', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <DepositForm account={createMockAccount()} onSuccess={mockOnSuccess} />
      </MockedProvider>
    );

    const button = screen.getByRole('button', { name: /зачислить/i });
    fireEvent.click(button);
    expect(mockOnSuccess).not.toHaveBeenCalled();
  });
});
