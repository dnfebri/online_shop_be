import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from 'src/entities/category.entity';
import { Repository } from 'typeorm';

@Injectable()
export class CategorySeedService {
  constructor(
    @InjectRepository(Category)
    private repository: Repository<Category>,
  ) {}

  async run() {
    const countUser = await this.repository.count();

    if (!countUser) {
      await this.repository.save(
        this.repository.create([
          {
            id: 1,
            name: 'Otomotif',
          },
          {
            id: 2,
            name: 'Perawatan',
            parent: { id: 1 },
          },
          {
            id: 3,
            name: 'Aksessoris',
            parent: { id: 1 },
          },
        ]),
      );
    }
  }
}
