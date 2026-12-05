import { ObjectType, Field, Int, GraphQLISODateTime } from '@nestjs/graphql';
import { ApiProperty } from '@nestjs/swagger';

@ObjectType()
export class TransactionResponse {
  @Field(() => String)
  @ApiProperty({ description: 'Идентификатор транзакции', example: 'tx-123' })
  id: string;

  @Field(() => String)
  @ApiProperty({ description: 'Идентификатор счёта', example: 'acc-123' })
  accountId: string;

  @Field(() => Int)
  @ApiProperty({ description: 'Сумма транзакции (положительная — доход, отрицательная — расход)', example: 1000 })
  amount: number;

  @Field(() => String)
  @ApiProperty({ description: 'Тип транзакции', enum: ['DEPOSIT', 'WITHDRAW', 'TRANSFER_IN', 'TRANSFER_OUT'] })
  type: string;

  @Field(() => String)
  @ApiProperty({ description: 'Ключ идемпотентности', example: 'unique-key-123' })
  idempotencyKey: string;

  @Field(() => GraphQLISODateTime)
  @ApiProperty({ description: 'Дата создания', example: '2024-01-15T10:30:00.000Z' })
  createdAt: Date;
}
