import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Products } from './entities/product.entity';
import { Like, Repository } from 'typeorm';
import { EntityCondition } from 'src/shared/types/entity-condition.type';
import { IPaginationOptions } from 'src/shared/types/pagination-options';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductService {
  constructor(
    @InjectRepository(Products)
    private productRepository: Repository<Products>,
  ) {}

  async findManyWithPagination(
    paginationOptions: IPaginationOptions,
  ): Promise<Products[]> {
    return await this.productRepository.find({
      skip: (paginationOptions.page - 1) * paginationOptions.limit,
      take: paginationOptions.limit,
    });
  }

  async findById(id: EntityCondition<Products>) {
    const product = await this.productRepository.findOne({
      where: id,
    });
    if (!product) {
      throw new ConflictException('Cant find product');
    }
    return await this.productRepository.findOne({
      where: id,
      relations: ['pVariants', 'category'],
    });
  }

  async create(payload: CreateProductDto): Promise<Products> {
    const slug = payload.name.split(' ').join('-').toLowerCase();
    let data = {};
    const condition = {
      slug: Like(`${slug}-%`),
    };
    const slugCount = this.productRepository.count({
      where: { slug: slug },
    });
    const prom = slugCount
      .then((result) => {
        if (result > 0) {
          const slugCountSec = this.productRepository.count({
            where: condition,
          });

          return slugCountSec.then((res) => {
            if (res > 0) {
              res += 1;
              return {
                slug: slug + '-' + res.toString(),
                ...payload,
              };
            } else {
              return {
                slug: slug + '-' + result.toString(),
                ...payload,
              };
            }
          });
        } else {
          return {
            slug: slug,
            ...payload,
          };
        }
      })
      .then((value) => {
        data = value;
      });

    await prom;
    return this.productRepository.save(this.productRepository.create(data));
  }

  async update(payload: UpdateProductDto, id: string): Promise<Products> {
    const product = await this.productRepository.findOne({
      where: {
        id: id,
      },
    });
    if (!product) {
      throw new ConflictException('Cant find product');
    }
    return await this.productRepository.save(
      this.productRepository.create({
        id,
        ...payload,
      }),
    );
  }

  async softDelete(id: string): Promise<void> {
    try {
      await this.productRepository.softDelete(id);
    } catch (error) {
      throw new InternalServerErrorException();
    }
  }
}
