import React from 'react';
import { User, Wallet, TrendingUp, TrendingDown, Calendar } from 'lucide-react';
import { User as UserType } from '../types';

interface DashboardProps {
  user: UserType;
}

const formatCurrency = (amount: number, currency: string): string => {
  return `${(amount / 100).toFixed(2)} ${currency}`;
};

export const Dashboard: React.FC<DashboardProps> = ({ user }) => {
  const totalBalance = user.accounts.reduce((sum, acc) => sum + acc.balance, 0);
  const primaryCurrency = user.accounts[0]?.currency || 'USD';

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center gap-4">
          <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
            <User className="w-6 h-6 text-primary-600" />
          </div>
          <div>
            <h2 className="text-xl font-semibold text-gray-900">{user.name}</h2>
            <p className="text-sm text-gray-500">Управление кошельком</p>
          </div>
        </div>
      </div>

      <div className="bg-gradient-to-r from-primary-600 to-primary-700 rounded-xl shadow-lg p-6 text-white">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-primary-100 text-sm font-medium">Общий баланс</p>
            <p className="text-3xl font-bold mt-1">{formatCurrency(totalBalance, primaryCurrency)}</p>
          </div>
          <Wallet className="w-12 h-12 text-primary-200" />
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Счета</h3>
        <div className="space-y-3">
          {user.accounts.map((account, index) => (
            <div
              key={index}
              className="flex items-center justify-between p-4 bg-gray-50 rounded-lg"
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center border border-gray-200">
                  <span className="font-semibold text-sm text-gray-700">
                    {account.currency}
                  </span>
                </div>
                <div>
                  <p className="font-medium text-gray-900">Счёт {account.currency}</p>
                  <p className="text-xs text-gray-500">Доступно: {formatCurrency(account.available, account.currency)}</p>
                </div>
              </div>
              <p className="font-semibold text-gray-900">
                {formatCurrency(account.balance, account.currency)}
              </p>
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
          <Calendar className="w-5 h-5 text-gray-500" />
          Статистика по месяцам
        </h3>
        <div className="space-y-4">
          {user.monthlyStats.map((stat, index) => (
            <div key={index} className="border-b border-gray-100 last:border-0 pb-4 last:pb-0">
              <div className="flex items-center justify-between mb-2">
                <span className="font-medium text-gray-900">{stat.month}</span>
                <span className="text-sm text-gray-500">{stat.count} операций</span>
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div className="flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <div>
                    <p className="text-xs text-gray-500">Доход</p>
                    <p className="font-semibold text-green-600">
                      {formatCurrency(stat.income, primaryCurrency)}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-2">
                  <TrendingDown className="w-4 h-4 text-red-600" />
                  <div>
                    <p className="text-xs text-gray-500">Расход</p>
                    <p className="font-semibold text-red-600">
                      {formatCurrency(stat.expense, primaryCurrency)}
                    </p>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
