import React, { useState } from 'react';
import { useMutation } from '@apollo/client';
import { DEPOSIT } from '../graphql/queries';
import { Account } from '../types';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';

interface DepositFormProps {
  account: Account;
  onSuccess: () => void;
}

export const DepositForm: React.FC<DepositFormProps> = ({ account, onSuccess }) => {
  const [amount, setAmount] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [deposit, { loading, error, data }] = useMutation(DEPOSIT);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!amount || parseFloat(amount) <= 0 || submitting) return;

    setSubmitting(true);
    try {
      await deposit({
        variables: {
          input: {
            accountId: account.id,
            amount: Math.round(parseFloat(amount) * 100),
            idempotencyKey: `dep-${Date.now()}-${Math.random().toString(36).slice(2)}`,
          },
        },
      });
      setAmount('');
      onSuccess();
    } catch (err) {
      console.error('Ошибка депозита:', err);
    } finally {
      setSubmitting(false);
    }
  };

  if (data) {
    return (
      <div className="text-center py-8">
        <CheckCircle className="w-16 h-16 mx-auto mb-4 text-green-500" />
        <h3 className="text-lg font-semibold text-gray-900 mb-2">Успешно!</h3>
        <p className="text-gray-600 mb-4">Средства зачислены на счет</p>
        <button
          onClick={() => onSuccess()}
          className="px-6 py-2 bg-primary-600 text-white rounded-lg hover:bg-primary-700 transition-colors"
        >
          Закрыть
        </button>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Сумма ({account.currency})
        </label>
        <input
          type="number"
          value={amount}
          onChange={(e) => setAmount(e.target.value)}
          className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:ring-2 focus:ring-primary-500 focus:border-primary-500"
          placeholder="Введите сумму"
          step="0.01"
          min="0.01"
          required
          disabled={submitting || loading}
        />
      </div>

      {error && (
        <div className="flex items-center gap-2 text-red-600 text-sm">
          <XCircle className="w-4 h-4" />
          <span>{error.message}</span>
        </div>
      )}

      <button
        type="submit"
        disabled={submitting || loading || !amount}
        className="w-full bg-primary-600 text-white py-3 px-4 rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2 font-medium"
      >
        {loading ? (
          <>
            <Loader2 className="w-5 h-5 animate-spin" />
            <span>Обработка...</span>
          </>
        ) : (
          <span>Зачислить</span>
        )}
      </button>
    </form>
  );
};
