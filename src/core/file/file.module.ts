import { Global, Module } from '@nestjs/common';
import { FilesController } from './file.controller';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { TypeOrmModule } from '@nestjs/typeorm';
import { FileEntity } from '../../entities/file.entity';
import { FileService } from './file.service';

@Global()
@Module({
  imports: [TypeOrmModule.forFeature([FileEntity])],
  controllers: [FilesController],
  providers: [ConfigModule, ConfigService, FileService],
  exports: [FileService],
})
export class FilesModule {}
