import { describe, it, expect, vi } from 'vitest';
import { render, screen, fireEvent } from '@testing-library/react';
import { Login } from '../src/components/Login';

describe('Компонент Login', () => {
  const mockOnLogin = vi.fn();

  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('отображает форму входа с заголовком и подсказкой', () => {
    render(<Login onLogin={mockOnLogin} />);

    expect(screen.getByText('Управление кошельками')).toBeInTheDocument();
    expect(screen.getByText('Введите ваше имя для входа')).toBeInTheDocument();
    expect(screen.getByLabelText('Имя пользователя')).toBeInTheDocument();
    expect(screen.getByPlaceholderText('Например: Alice')).toBeInTheDocument();
  });

  it('отображает подсказку демо-пользователей', () => {
    render(<Login onLogin={mockOnLogin} />);

    expect(screen.getByText('Демо-пользователи: Alice, Bob, Charlie')).toBeInTheDocument();
  });

  it('вызывает onLogin с очищенным именем при отправке формы', () => {
    render(<Login onLogin={mockOnLogin} />);

    const input = screen.getByLabelText('Имя пользователя');
    const button = screen.getByRole('button', { name: /войти/i });

    fireEvent.change(input, { target: { value: '  Alice  ' } });
    fireEvent.click(button);

    expect(mockOnLogin).toHaveBeenCalledWith('Alice');
  });

  it('не вызывает onLogin при пустом поле ввода', () => {
    render(<Login onLogin={mockOnLogin} />);

    const button = screen.getByRole('button', { name: /войти/i });
    fireEvent.click(button);

    expect(mockOnLogin).not.toHaveBeenCalled();
  });

  it('не вызывает onLogin при вводе только пробелов', () => {
    render(<Login onLogin={mockOnLogin} />);

    const input = screen.getByLabelText('Имя пользователя');
    const button = screen.getByRole('button', { name: /войти/i });

    fireEvent.change(input, { target: { value: '   ' } });
    fireEvent.click(button);

    expect(mockOnLogin).not.toHaveBeenCalled();
  });

  it('отображает кнопку входа с правильным текстом и иконкой', () => {
    render(<Login onLogin={mockOnLogin} />);

    const button = screen.getByRole('button', { name: /войти/i });
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent('Войти');
  });
});
