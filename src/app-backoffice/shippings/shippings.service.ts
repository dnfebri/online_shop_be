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
import { ShippingExpeditions } from 'src/entities/shipping_expeditions.entity';

@Injectable()
export class ShippingsService {
  constructor(
    @InjectRepository(ShippingExpeditions)
    private shippingRepository: Repository<ShippingExpeditions>,
  ) {}

  async create(data: CreateShippingDto): Promise<ShippingExpeditions> {
    try {
      return await this.shippingRepository.save(
        this.shippingRepository.create(data),
      );
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<ShippingExpeditions[]> {
    try {
      return await this.shippingRepository.find({
        skip: (paginationOptions.page - 1) * paginationOptions.limit,
        take: paginationOptions.limit,
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findById(
    condition: EntityCondition<ShippingExpeditions>,
  ): Promise<NullableType<ShippingExpeditions>> {
    const shipping = await this.shippingRepository.findOne({
      where: condition,
    });
    if (!shipping) {
      throw new ConflictException('cant find shipping');
    }
    return await this.shippingRepository.findOne({
      where: condition,
    });
  }

  async update(
    data: UpdateShippingDto,
    id: string,
  ): Promise<ShippingExpeditions> {
    const shipping = await this.shippingRepository.findOne({
      where: {
        id: id,
      },
    });
    if (!shipping) {
      throw new ConflictException('cant find shipping');
    }
    return await this.shippingRepository.save(
      this.shippingRepository.create({
        id,
        ...data,
      }),
    );
  }

  async softDelete(id: string): Promise<void> {
    try {
      await this.shippingRepository.softDelete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
