import { Global, Module } from '@nestjs/common';
import { EasywaService } from './easywa.service';
import { HttpModule } from '@nestjs/axios';

@Global()
@Module({
  imports: [HttpModule],
  providers: [EasywaService],
  exports: [EasywaService],
})
export class EasywaModule {}
