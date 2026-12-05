import { Module } from '@nestjs/common';
import { WalletService } from './wallet.service';
import { WalletResolver } from './wallet.resolver';
import { WalletSwaggerController } from './wallet.swagger.controller';

@Module({
  providers: [WalletService, WalletResolver],
  controllers: [WalletSwaggerController],
  exports: [WalletService],
})
export class WalletModule {}
