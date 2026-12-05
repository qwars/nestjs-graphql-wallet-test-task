import React, { useState } from 'react';
import { client } from './graphql/client';
import { GET_USER } from './graphql/queries';
import { User } from './types';
import { Login } from './components/Login';
import { Dashboard } from './components/Dashboard';
import { TransactionList } from './components/TransactionList';
import { DepositForm } from './components/DepositForm';
import { WithdrawForm } from './components/WithdrawForm';
import { TransferForm } from './components/TransferForm';
import {
  LayoutDashboard,
  ArrowDownLeft,
  ArrowUpRight,
  ArrowRightLeft,
  History,
  LogOut,
  Loader2,
} from 'lucide-react';

type Tab = 'dashboard' | 'deposit' | 'withdraw' | 'transfer' | 'transactions';

const TABS = [
  { id: 'dashboard' as Tab, label: 'Главная', icon: LayoutDashboard },
  { id: 'deposit' as Tab, label: 'Депозит', icon: ArrowDownLeft },
  { id: 'withdraw' as Tab, label: 'Вывод', icon: ArrowUpRight },
  { id: 'transfer' as Tab, label: 'Перевод', icon: ArrowRightLeft },
  { id: 'transactions' as Tab, label: 'История', icon: History },
];

export const App: React.FC = () => {
  const [username, setUsername] = useState<string | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [selectedAccountIndex, setSelectedAccountIndex] = useState(0);
  const [error, setError] = useState<string | null>(null);

  const handleLogin = async (name: string) => {
    setLoading(true);
    setError(null);
    try {
      const { data } = await client.query({
        query: GET_USER,
        variables: { input: { name } },
      });
      if (data?.user) {
        setUser(data.user);
        setUsername(name);
      } else {
        setError('Пользователь не найден');
      }
    } catch (err: any) {
        setError(err.message || 'Ошибка загрузки данных');
    } finally {
      setLoading(false);
    }
  };

  const handleLogout = () => {
    setUsername(null);
    setUser(null);
    setActiveTab('dashboard');
  };

  const refreshData = async () => {
    if (!username) return;
    setLoading(true);
    try {
      const { data } = await client.query({
        query: GET_USER,
        variables: { input: { name: username } },
      });
      if (data?.user) {
        setUser(data.user);
      }
    } catch (err: any) {
      setError(err.message || 'Ошибка обновления данных');
    } finally {
      setLoading(false);
    }
  };

  if (!username) {
    return <Login onLogin={handleLogin} />;
  }

  if (!user) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <Loader2 className="w-12 h-12 mx-auto mb-4 text-primary-600 animate-spin" />
          <p className="text-gray-600">Загрузка...</p>
        </div>
      </div>
    );
  }

  const currentAccount = user.accounts[selectedAccountIndex] || user.accounts[0];

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary-600 rounded-lg flex items-center justify-center">
                <LayoutDashboard className="w-5 h-5 text-white" />
              </div>
              <h1 className="text-lg font-bold text-gray-900">Управление кошельками</h1>
            </div>
            <div className="flex items-center gap-3">
              <span className="text-sm text-gray-600">{username}</span>
              <button
                onClick={handleLogout}
                className="flex items-center gap-1 text-sm text-gray-500 hover:text-red-600 transition-colors"
              >
                <LogOut className="w-4 h-4" />
                <span>Выйти</span>
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="flex flex-col lg:flex-row gap-6">
          <aside className="lg:w-64 flex-shrink-0">
            <nav className="bg-white rounded-xl shadow-sm border border-gray-200 p-2 space-y-1">
              {TABS.map((tab) => {
                const Icon = tab.icon;
                return (
                  <button
                    key={tab.id}
                    onClick={() => setActiveTab(tab.id)}
                    className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-sm font-medium transition-colors ${
                      activeTab === tab.id
                        ? 'bg-primary-50 text-primary-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="w-5 h-5" />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </nav>

            {user.accounts.length > 1 && (
              <div className="mt-4 bg-white rounded-xl shadow-sm border border-gray-200 p-4">
                <h3 className="text-sm font-medium text-gray-700 mb-3">Счета</h3>
                <div className="space-y-2">
                  {user.accounts.map((acc, index) => (
                    <button
                      key={index}
                      onClick={() => setSelectedAccountIndex(index)}
                      className={`w-full flex items-center justify-between px-3 py-2 rounded-lg text-sm transition-colors ${
                        selectedAccountIndex === index
                          ? 'bg-primary-50 text-primary-700 border border-primary-200'
                          : 'text-gray-600 hover:bg-gray-50 border border-transparent'
                      }`}
                    >
                      <span>{acc.currency}</span>
                      <span className="font-medium">
                        {(acc.balance / 100).toFixed(2)}
                      </span>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </aside>

          <main className="flex-1 min-w-0">
            {error && (
              <div className="mb-4 bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg">
                {error}
              </div>
            )}

            {loading && activeTab === 'dashboard' && (
              <div className="flex items-center justify-center py-12">
                <Loader2 className="w-8 h-8 text-primary-600 animate-spin" />
              </div>
            )}

            {activeTab === 'dashboard' && (
              <Dashboard user={user} />
            )}

            {activeTab === 'deposit' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Зачисление средств</h2>
                <DepositForm account={currentAccount} onSuccess={refreshData} />
              </div>
            )}

            {activeTab === 'withdraw' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Списание средств</h2>
                <WithdrawForm account={currentAccount} onSuccess={refreshData} />
              </div>
            )}

            {activeTab === 'transfer' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <h2 className="text-xl font-semibold text-gray-900 mb-6">Перевод между счетами</h2>
                <TransferForm accounts={user.accounts} onSuccess={refreshData} />
              </div>
            )}

            {activeTab === 'transactions' && (
              <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
                <div className="flex items-center justify-between mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    История транзакций
                  </h2>
                  <span className="text-sm text-gray-500">{currentAccount.currency}</span>
                </div>
                <TransactionList account={currentAccount} />
              </div>
            )}
          </main>
        </div>
      </div>
    </div>
  );
};
