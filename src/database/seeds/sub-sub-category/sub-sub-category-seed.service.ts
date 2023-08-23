import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { SubSubCategory } from 'src/entities/sub-sub-category.entity';
import { Repository } from 'typeorm';

@Injectable()
export class SubSubCategorySeedService {
  constructor(
    @InjectRepository(SubSubCategory)
    private repository: Repository<SubSubCategory>,
  ) {}

  async run() {
    const countUser = await this.repository.count();

    if (!countUser) {
      await this.repository.save(
        this.repository.create([
          {
            id: 1,
            name: 'samphoo',
            sub_category: { id: 1 },
          },
          {
            id: 2,
            name: 'sabun',
            sub_category: { id: 2 },
          },
          {
            id: 3,
            name: 'spray',
            sub_category: { id: 1 },
          },
        ]),
      );
    }
  }
}
