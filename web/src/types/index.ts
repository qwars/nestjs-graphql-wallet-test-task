export interface User {
  name: string;
  accounts: Account[];
  monthlyStats: MonthlyStat[];
}

export interface Account {
  id: string;
  currency: string;
  balance: number;
  available: number;
  transactions: TransactionConnection;
}

export interface TransactionEdge {
  amount: number;
  createdAt: string;
}

export interface TransactionConnection {
  edges: TransactionEdge[];
}

export interface Transaction {
  amount: number;
  createdAt: string;
}

export interface MonthlyStat {
  month: string;
  income: number;
  expense: number;
  count: number;
}

export interface DepositResponse {
  id: string;
  amount: number;
  type: string;
  idempotencyKey: string;
  createdAt: string;
}

export interface TransferResponse {
  id: string;
  amount: number;
  type: string;
  idempotencyKey: string;
  createdAt: string;
}
