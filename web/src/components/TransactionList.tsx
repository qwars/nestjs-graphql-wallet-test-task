import React from 'react';
import { ArrowUpRight, ArrowDownRight, ArrowLeftRight } from 'lucide-react';
import { Account } from '../types';

interface TransactionListProps {
  account: Account;
}

const getTransactionIcon = (amount: number) => {
  if (amount > 0) {
    return <ArrowUpRight className="w-5 h-5 text-green-600" />;
  }
  return <ArrowDownRight className="w-5 h-5 text-red-600" />;
};

const formatCurrency = (amount: number, currency: string): string => {
  return `${(amount / 100).toFixed(2)} ${currency}`;
};

const formatDate = (dateStr: string): string => {
  const date = new Date(dateStr);
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  });
};

export const TransactionList: React.FC<TransactionListProps> = ({ account }) => {
  const transactions = account.transactions.edges;
  if (transactions.length === 0) {
    return (
      <div className="text-center py-8 text-gray-500">
        <ArrowLeftRight className="w-12 h-12 mx-auto mb-3 text-gray-300" />
        <p>Нет транзакций</p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {transactions.map((tx, index) => (
        <div
          key={index}
          className="flex items-center justify-between p-4 bg-gray-50 rounded-lg hover:bg-gray-100 transition-colors"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full flex items-center justify-center bg-white">
              {getTransactionIcon(tx.amount)}
            </div>
            <div>
              <p className="font-medium text-gray-900">
                {tx.amount > 0 ? 'Пополнение' : 'Списание'}
              </p>
              <p className="text-xs text-gray-500">{formatDate(tx.createdAt)}</p>
            </div>
          </div>
          <div className="text-right">
            <p className={`font-semibold ${tx.amount > 0 ? 'text-green-600' : 'text-red-600'}`}>
              {tx.amount > 0 ? '+' : ''}{formatCurrency(tx.amount, account.currency)}
            </p>
          </div>
        </div>
      ))}
    </div>
  );
};
