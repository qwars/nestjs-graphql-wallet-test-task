import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { MockedProvider } from '@apollo/client/testing';
import { App } from '../src/App';
import { GET_USER } from '../src/graphql/queries';
import type { User } from '../src/types';

const createMockUser = (): User => ({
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
  monthlyStats: [],
});

describe('Компонент App', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('отображает форму входа при отсутствии авторизации', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <App />
      </MockedProvider>
    );

    expect(screen.getByText('Управление кошельками')).toBeInTheDocument();
    expect(screen.getByLabelText('Имя пользователя')).toBeInTheDocument();
  });

  it('отображает подсказку демо-пользователей', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <App />
      </MockedProvider>
    );

    expect(screen.getByText('Демо-пользователи: Alice, Bob, Charlie')).toBeInTheDocument();
  });

  it('обновляет поле имени пользователя при изменении', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <App />
      </MockedProvider>
    );

    const input = screen.getByLabelText('Имя пользователя');
    fireEvent.change(input, { target: { value: 'Alice' } });
    expect(input.value).toBe('Alice');
  });

  it('отображает кнопку входа', () => {
    const mocks = [];
    render(
      <MockedProvider mocks={mocks}>
        <App />
      </MockedProvider>
    );

    expect(screen.getByRole('button', { name: /войти/i })).toBeInTheDocument();
  });
});
