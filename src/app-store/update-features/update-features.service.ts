import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { UpdateFeatures } from 'src/entities/update-features.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { LessThanOrEqual, MoreThanOrEqual, Repository } from 'typeorm';

@Injectable()
export class UpdateFeaturesService {
  constructor(
    @InjectRepository(UpdateFeatures)
    private readonly updateFeaturesRepository: Repository<UpdateFeatures>,
  ) {}

  async findAllWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<[UpdateFeatures[], number]> {
    const [data, count] = await this.updateFeaturesRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
    return [data, count];
  }

  async curent(): Promise<NullableType<UpdateFeatures>> {
    const start = new Date();
    start.setHours(0, 0, 0, 0);

    const end = new Date();
    end.setHours(23, 59, 59, 0);

    const current = await this.updateFeaturesRepository.findOne({
      select: ['name', 'messages'],
      where: { start: MoreThanOrEqual(start), end: LessThanOrEqual(end) },
    });
    if (!this.curent) throw new NotFoundException();
    return current;
  }
}
