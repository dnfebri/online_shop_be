import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Log } from 'src/entities/log';
import { CreateLogDto } from './dto/create-log.dto';

@Injectable()
export class LogService {
  constructor(
    @InjectRepository(Log)
    private repository: Repository<Log>,
  ) {}

  async create(data: CreateLogDto): Promise<Log> {
    try {
      return await this.repository.save(this.repository.create(data));
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
