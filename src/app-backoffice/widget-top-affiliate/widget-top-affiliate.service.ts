import { Injectable, InternalServerErrorException } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { WidgetTopAffiliate } from 'src/entities/widget-top-affiliate.entity';
import { LessThanOrEqual, MoreThan, Repository } from 'typeorm';
import { CreateWdigetTopAffiliateDTO } from './create-widget-top-affiliate.dto';
import { IPaginationOptions } from 'src/shared/types/pagination-options';

@Injectable()
export class WidgetTopAffiliateService {
  constructor(
    @InjectRepository(WidgetTopAffiliate)
    private topAffiliateRepository: Repository<WidgetTopAffiliate>,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<WidgetTopAffiliate[]> {
    return await this.topAffiliateRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async create(data: CreateWdigetTopAffiliateDTO) {
    try {
      return await this.topAffiliateRepository.save(
        this.topAffiliateRepository.create(data),
      );
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async findThisPeriode() {
    try {
      return await this.topAffiliateRepository.findOne({
        where: {
          start: LessThanOrEqual(new Date()),
          end: MoreThan(new Date()),
        },
      });
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }

  async updateTopAffiliate(payload: any) {
    try {
      const thisPeriode = await this.findThisPeriode();
      if (!thisPeriode) throw new InternalServerErrorException();
      thisPeriode.top_ten.push(payload);
      return thisPeriode.save();
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
