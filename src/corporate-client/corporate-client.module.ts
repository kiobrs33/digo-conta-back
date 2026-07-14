import { Module } from '@nestjs/common';
import { CorporateClientService } from './corporate-client.service';
import { CorporateClientController } from './corporate-client.controller';

@Module({
  controllers: [CorporateClientController],
  providers: [CorporateClientService],
})
export class CorporateClientModule {}
