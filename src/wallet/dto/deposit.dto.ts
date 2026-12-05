import { InputType, Field, Int } from '@nestjs/graphql';
import { IsString, IsInt, Min } from 'class-validator';
import { ApiProperty } from '@nestjs/swagger';
import { PaginationInput } from './pagination.input';

@InputType()
export class DepositInput {
  @Field(() => String)
  @IsString()
  @ApiProperty({ description: 'Идентификатор счёта', example: 'acc-123' })
  accountId: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  @ApiProperty({ description: 'Сумма пополнения (центы)', example: 1000 })
  amount: number;

  @Field(() => String)
  @IsString()
  @ApiProperty({
    description: 'Ключ идемпотентности для защиты от повторных запросов',
    example: 'unique-key-123',
  })
  idempotencyKey: string;
}

@InputType()
export class WithdrawInput {
  @Field(() => String)
  @IsString()
  @ApiProperty({ description: 'Идентификатор счёта', example: 'acc-123' })
  accountId: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  @ApiProperty({ description: 'Сумма списания (центы)', example: 500 })
  amount: number;

  @Field(() => String)
  @IsString()
  @ApiProperty({
    description: 'Ключ идемпотентности для защиты от повторных запросов',
    example: 'unique-key-456',
  })
  idempotencyKey: string;
}

@InputType()
export class TransferInput {
  @Field(() => String)
  @IsString()
  @ApiProperty({ description: 'Идентификатор счёта отправителя', example: 'acc-123' })
  fromAccountId: string;

  @Field(() => String)
  @IsString()
  @ApiProperty({ description: 'Идентификатор счёта получателя', example: 'acc-456' })
  toAccountId: string;

  @Field(() => Int)
  @IsInt()
  @Min(1)
  @ApiProperty({ description: 'Сумма перевода (центы)', example: 300 })
  amount: number;

  @Field(() => String)
  @IsString()
  @ApiProperty({
    description: 'Ключ идемпотентности для защиты от повторных запросов',
    example: 'unique-key-789',
  })
  idempotencyKey: string;
}

@InputType()
export class UserInput {
  @Field()
  @IsString()
  @ApiProperty({ description: 'Имя пользователя', example: 'Alice' })
  name: string;

  @Field(() => PaginationInput, { nullable: true })
  @ApiProperty({ required: false, type: PaginationInput })
  pagination?: PaginationInput;
}
