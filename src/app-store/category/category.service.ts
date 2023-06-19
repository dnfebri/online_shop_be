import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Category } from 'src/entities/category.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';

@Injectable()
export class CategoryService {
  constructor(
    @InjectRepository(Category)
    private categoryRepository: Repository<Category>,
  ) {}

  async findOne(id: number): Promise<NullableType<Category>> {
    return await this.categoryRepository.findOne({ where: { id } });
  }

  async nestedTree(id: number): Promise<Category[]> {
    return await this.categoryRepository.query(`WITH RECURSIVE tree AS (
            SELECT id, name, parent_id
            FROM category
            WHERE id = ${id}
          
            UNION ALL
          
            SELECT c.id, c.name, c.parent_id
            FROM category c
            JOIN tree ct ON c.parent_id = ct.id
          )
          SELECT * FROM tree`);
  }

  async rootTree(id: number): Promise<Category[]> {
    return await this.categoryRepository
      .query(`WITH RECURSIVE tree (id, name, parent_id, path) AS (
            SELECT id, name, parent_id, CAST(id AS CHAR(100))
            FROM category
            WHERE id = ${id}  
            
            UNION ALL
            
            SELECT c.id, c.name, c.parent_id, CONCAT(c.id, '.', ct.path)
            FROM category c
            JOIN tree ct ON c.id = ct.parent_id
          )
          SELECT
            root.id AS id,
            root.name AS name,
            root.parent_id AS parent_id
          FROM
            tree child
          JOIN
            tree root ON root.id = SUBSTRING_INDEX(child.path, '.', 1)
          `);
  }
}
