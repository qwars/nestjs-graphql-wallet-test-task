import {
  Controller,
  Get,
  Post,
  Body,
  Query,
  HttpCode,
  HttpStatus,
  UsePipes,
  ValidationPipe,
} from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiBody,
  ApiQuery,
  ApiProperty,
} from '@nestjs/swagger';
import { WalletService } from '../wallet/wallet.service';
import { IsString, IsInt, Min } from 'class-validator';

class DepositDto {
  @ApiProperty({ description: 'Идентификатор счёта', example: 'acc-123' })
  @IsString()
  accountId: string;

  @ApiProperty({ description: 'Сумма пополнения (центы)', example: 1000 })
  @IsInt()
  @Min(1)
  amount: number;

  @ApiProperty({ description: 'Ключ идемпотентности', example: 'unique-key-123' })
  @IsString()
  idempotencyKey: string;
}

class WithdrawDto {
  @ApiProperty({ description: 'Идентификатор счёта', example: 'acc-123' })
  @IsString()
  accountId: string;

  @ApiProperty({ description: 'Сумма списания (центы)', example: 500 })
  @IsInt()
  @Min(1)
  amount: number;

  @ApiProperty({ description: 'Ключ идемпотентности', example: 'unique-key-456' })
  @IsString()
  idempotencyKey: string;
}

class TransferDto {
  @ApiProperty({ description: 'Идентификатор счёта отправителя', example: 'acc-123' })
  @IsString()
  fromAccountId: string;

  @ApiProperty({ description: 'Идентификатор счёта получателя', example: 'acc-456' })
  @IsString()
  toAccountId: string;

  @ApiProperty({ description: 'Сумма перевода (центы)', example: 300 })
  @IsInt()
  @Min(1)
  amount: number;

  @ApiProperty({ description: 'Ключ идемпотентности', example: 'unique-key-789' })
  @IsString()
  idempotencyKey: string;
}

class TransactionResponseDto {
  @ApiProperty({ description: 'Идентификатор транзакции', example: 'tx-123' })
  id: string;

  @ApiProperty({ description: 'Идентификатор счёта', example: 'acc-123' })
  accountId: string;

  @ApiProperty({ description: 'Сумма (положительная — доход, отрицательная — расход)', example: 1000 })
  amount: number;

  @ApiProperty({ description: 'Тип транзакции', enum: ['DEPOSIT', 'WITHDRAW', 'TRANSFER_IN', 'TRANSFER_OUT'] })
  type: string;

  @ApiProperty({ description: 'Ключ идемпотентности', example: 'unique-key-123' })
  idempotencyKey: string;

  @ApiProperty({ description: 'Дата создания', example: '2024-01-15T10:30:00.000Z' })
  createdAt: Date;
}

@ApiTags('wallet')
@Controller('wallet')
export class WalletSwaggerController {
  constructor(private readonly walletService: WalletService) {}

  @Get('user')
  @ApiOperation({
    summary: 'Получить пользователя',
    description: 'Возвращает пользователя со счетами, транзакциями и ежемесячной статистикой',
  })
  @ApiQuery({ name: 'name', required: true, example: 'Alice', description: 'Имя пользователя' })
  @ApiQuery({ name: 'offset', required: false, example: 0, description: 'Смещение для пагинации' })
  @ApiQuery({ name: 'limit', required: false, example: 50, description: 'Лимит записей' })
  @ApiResponse({ status: 200, description: 'Пользователь найден' })
  @ApiResponse({ status: 404, description: 'Пользователь не найден' })
  async getUser(
    @Query('name') name: string,
    @Query('offset') offset: string,
    @Query('limit') limit: string,
  ) {
    return this.walletService.getUserWithStats(
      name,
      +offset || 0,
      +limit || 50,
    );
  }

  @Post('deposit')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Пополнение счёта',
    description: 'Зачисляет средства на счёт. Идемпотентная операция — повторный запрос с тем же ключом не изменит баланс',
  })
  @ApiBody({ type: DepositDto })
  @ApiResponse({ status: 200, type: TransactionResponseDto, description: 'Транзакция создана' })
  @ApiResponse({ status: 400, description: 'Некорректные данные' })
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  async deposit(@Body() dto: DepositDto): Promise<TransactionResponseDto> {
    return this.walletService.deposit(dto.accountId, dto.amount, dto.idempotencyKey);
  }

  @Post('withdraw')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Списание средств',
    description: 'Списывает средства со счёта. Проверяет достаточность баланса. Идемпотентная операция',
  })
  @ApiBody({ type: WithdrawDto })
  @ApiResponse({ status: 200, type: TransactionResponseDto, description: 'Транзакция создана' })
  @ApiResponse({ status: 400, description: 'Недостаточно средств или некорректные данные' })
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  async withdraw(@Body() dto: WithdrawDto): Promise<TransactionResponseDto> {
    return this.walletService.withdraw(dto.accountId, dto.amount, dto.idempotencyKey);
  }

  @Post('transfer')
  @HttpCode(HttpStatus.OK)
  @ApiOperation({
    summary: 'Перевод между счетами',
    description: 'Переводит средства между счетами одной валюты. Обе стороны перевода идемпотентны',
  })
  @ApiBody({ type: TransferDto })
  @ApiResponse({ status: 200, type: TransactionResponseDto, description: 'Транзакция создана' })
  @ApiResponse({ status: 400, description: 'Недостаточно средств, разные валюты или некорректные данные' })
  @UsePipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }))
  async transfer(@Body() dto: TransferDto): Promise<TransactionResponseDto> {
    const result = await this.walletService.transfer(dto.fromAccountId, dto.toAccountId, dto.amount, dto.idempotencyKey);
    return result.from as unknown as TransactionResponseDto;
  }
}
