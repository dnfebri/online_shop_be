import {
  Injectable,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Repository } from 'typeorm';
import { CreateUpdateFeaturesDto } from './dto/create-update-features.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { NullableType } from 'src/shared/types/nullable.type';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { UpdateUpdateFeaturesDto } from './dto/update-update-features.dto';
import { UpdateFeatures } from 'src/entities/update-features.entity';
import { IShortOptions } from 'src/shared/types/short-options';

@Injectable()
export class UpdateFeaturesService {
  constructor(
    @InjectRepository(UpdateFeatures)
    private readonly updateFeaturesRepository: Repository<UpdateFeatures>,
  ) {}

  async create(payload: CreateUpdateFeaturesDto): Promise<UpdateFeatures> {
    return await this.updateFeaturesRepository.save(
      this.updateFeaturesRepository.create(payload),
    );
  }

  async findAllWithPagination(
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[UpdateFeatures[], number]> {
    const [data, count] = await this.updateFeaturesRepository.findAndCount({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      order: { [sort.orderBy]: sort.sort },
    });
    return [data, count];
  }

  async findOne(
    condition: EntityCondition<UpdateFeatures>,
  ): Promise<NullableType<UpdateFeatures>> {
    return await this.updateFeaturesRepository.findOne({ where: condition });
  }

  async fillterBy(
    fillterBy: string,
    context: string,
    paginationOptions: IPaginationOptions,
    sort: IShortOptions,
  ): Promise<[UpdateFeatures[], number]> {
    const [data, count] = await this.updateFeaturesRepository.findAndCount({
      where: { [fillterBy]: Like(context) },
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
      order: { [sort.orderBy]: sort.sort },
    });
    return [data, count];
  }

  async update(
    id: number,
    payload: UpdateUpdateFeaturesDto,
  ): Promise<UpdateFeatures> {
    const updateFeatures = await this.findOne({ id: id });
    if (!updateFeatures) throw new NotFoundException();
    Object.assign(updateFeatures, payload);
    return updateFeatures.save();
  }

  async delete(id: number): Promise<void> {
    try {
      await this.updateFeaturesRepository.delete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
