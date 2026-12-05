import { gql } from '@apollo/client';

export const GET_USER = gql`
  query GetUser($input: UserInput!) {
    user(input: $input) {
      name
      accounts {
        id
        currency
        balance
        available
        transactions {
          edges {
            amount
            createdAt
          }
        }
      }
      monthlyStats {
        month
        income
        expense
        count
      }
    }
  }
`;

export const DEPOSIT = gql`
  mutation Deposit($input: DepositInput!) {
    deposit(input: $input) {
      id
      amount
      type
      idempotencyKey
      createdAt
    }
  }
`;

export const WITHDRAW = gql`
  mutation Withdraw($input: WithdrawInput!) {
    withdraw(input: $input) {
      id
      amount
      type
      idempotencyKey
      createdAt
    }
  }
`;

export const TRANSFER = gql`
  mutation Transfer($input: TransferInput!) {
    transfer(input: $input) {
      id
      amount
      type
      idempotencyKey
      createdAt
    }
  }
`;
