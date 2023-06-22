import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateShippingDto } from './dto/create-shippings.dto';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { NullableType } from 'src/shared/types/nullable.type';
import { UpdateShippingDto } from './dto/update-shippings.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { Expedition } from 'src/entities/expedition.entity';

@Injectable()
export class ShippingsService {
  constructor(
    @InjectRepository(Expedition)
    private expeditionRepository: Repository<Expedition>,
  ) {}

  async create(data: CreateShippingDto): Promise<Expedition> {
    try {
      return await this.expeditionRepository.save(
        this.expeditionRepository.create(data),
      );
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Expedition[]> {
    try {
      return await this.expeditionRepository.find({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findById(
    condition: EntityCondition<Expedition>,
  ): Promise<NullableType<Expedition>> {
    const shipping = await this.expeditionRepository.findOne({
      where: condition,
    });
    if (!shipping) {
      throw new ConflictException('cant find shipping');
    }
    return await this.expeditionRepository.findOne({
      where: condition,
    });
  }

  async update(data: UpdateShippingDto, id: number): Promise<Expedition> {
    const shipping = await this.expeditionRepository.findOne({
      where: {
        id: id,
      },
    });
    if (!shipping) {
      throw new ConflictException('cant find shipping');
    }
    return await this.expeditionRepository.save(
      this.expeditionRepository.create({
        id,
        ...data,
      }),
    );
  }

  async softDelete(id: number): Promise<void> {
    try {
      await this.expeditionRepository.softDelete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
