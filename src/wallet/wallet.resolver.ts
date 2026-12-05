import { Resolver, Query, Mutation, Args } from '@nestjs/graphql';
import { ApiTags, ApiOperation, ApiResponse, ApiBody } from '@nestjs/swagger';
import { WalletService } from './wallet.service';
import {
  DepositInput,
  WithdrawInput,
  TransferInput,
  UserInput,
} from './dto/deposit.dto';
import { UserResponse, TransactionConnection } from './dto/user.response';
import { TransactionResponse } from './dto/transaction.response';

@ApiTags('wallet')
@Resolver()
export class WalletResolver {
  constructor(private readonly walletService: WalletService) {}

  @Query(() => UserResponse)
  @ApiOperation({
    summary: 'Получить пользователя',
    description: 'Возвращает пользователя со счетами, транзакциями и ежемесячной статистикой',
  })
  @ApiBody({ type: UserInput })
  @ApiResponse({ status: 200, type: UserResponse, description: 'Пользователь найден' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async user(
    @Args('input', { type: () => UserInput }) input: UserInput,
  ): Promise<UserResponse> {
    const { name, pagination } = input;
    const user = await this.walletService.getUserWithStats(
      name,
      pagination?.offset ?? 0,
      pagination?.limit ?? 50,
    );

    return {
      name: user.name,
      accounts: user.accounts.map((account) => ({
        id: account.id,
        currency: account.currency,
        balance: account.balance,
        available: account.balance,
        transactions: this.toConnection(
          account.transactions,
          pagination?.limit ?? 50,
        ),
      })),
      monthlyStats: user.monthlyStats,
    };
  }

  @Mutation(() => TransactionResponse)
  @ApiOperation({
    summary: 'Пополнение счёта',
    description: 'Зачисляет средства на счёт. Идемпотентная операция — повторный запрос с тем же ключом не изменит баланс',
  })
  @ApiBody({ type: DepositInput })
  @ApiResponse({ status: 200, type: TransactionResponse, description: 'Транзакция создана' })
  @ApiResponse({ status: 400, description: 'Некорректные данные' })
  async deposit(
    @Args('input', { type: () => DepositInput }) input: DepositInput,
  ): Promise<TransactionResponse> {
    return this.walletService.deposit(
      input.accountId,
      input.amount,
      input.idempotencyKey,
    );
  }

  @Mutation(() => TransactionResponse)
  @ApiOperation({
    summary: 'Списание средств',
    description: 'Списывает средства со счёта. Проверяет достаточность баланса. Идемпотентная операция',
  })
  @ApiBody({ type: WithdrawInput })
  @ApiResponse({ status: 200, type: TransactionResponse, description: 'Транзакция создана' })
  @ApiResponse({ status: 400, description: 'Недостаточно средств или некорректные данные' })
  async withdraw(
    @Args('input', { type: () => WithdrawInput }) input: WithdrawInput,
  ): Promise<TransactionResponse> {
    return this.walletService.withdraw(
      input.accountId,
      input.amount,
      input.idempotencyKey,
    );
  }

  @Mutation(() => TransactionResponse)
  @ApiOperation({
    summary: 'Перевод между счетами',
    description: 'Переводит средства между счетами одной валюты. Обе стороны перевода идемпотентны',
  })
  @ApiBody({ type: TransferInput })
  @ApiResponse({ status: 200, type: TransactionResponse, description: 'Транзакция создана' })
  @ApiResponse({ status: 400, description: 'Недостаточно средств, разные валюты или некорректные данные' })
  async transfer(
    @Args('input', { type: () => TransferInput }) input: TransferInput,
  ): Promise<TransactionResponse> {
    const result = await this.walletService.transfer(
      input.fromAccountId,
      input.toAccountId,
      input.amount,
      input.idempotencyKey,
    );
    return result.from;
  }

  private toConnection(
    transactions: { id: string; amount: number; createdAt: string }[],
    limit: number,
  ): TransactionConnection {
    const edges = transactions.map((transaction, index) => ({
      cursor: String(index),
      amount: transaction.amount,
      createdAt: new Date(transaction.createdAt),
    }));

    return {
      edges,
      pageInfo: {
        hasNextPage: transactions.length > limit,
        endCursor: edges.length ? edges[edges.length - 1].cursor : null,
      },
      totalCount: transactions.length,
    };
  }
}
