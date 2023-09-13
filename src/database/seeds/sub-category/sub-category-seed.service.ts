import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SubCategory } from 'src/entities/sub-category.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SubCategorySeedService {
  constructor(
    @InjectRepository(SubCategory)
    private repository: Repository<SubCategory>,
  ) {}

  async run() {
    const countUser = await this.repository.count();

    if (!countUser) {
      await this.repository.save(
        this.repository.create([
          {
            id: 1,
            name: 'Mobile',
            category: { id: 1 },
          },
          {
            id: 2,
            name: 'Motor',
            category: { id: 1 },
          },
          {
            id: 3,
            name: 'Sepeda',
            category: { id: 1 },
          },
        ]),
      );
    }
  }
}
