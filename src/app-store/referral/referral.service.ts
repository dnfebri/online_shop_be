import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { nestedTreeInterface, rootTreeInterface } from './referral.interface';
import { User } from 'src/entities/user.entity';

@Injectable()
export class ReferralService {
  private db = process.env.DB_PREFIX;
  constructor(
    @InjectRepository(User)
    private userRepository: Repository<User>,
  ) {}

  async nestedTree(id: string, level = 20): Promise<nestedTreeInterface[]> {
    return await this.userRepository.query(`WITH RECURSIVE tree AS (
          SELECT id, parent_id, 0 AS lvl
          FROM user
          WHERE id = '${id}'
        
          UNION ALL
        
          SELECT t1.id, t1.parent_id, t2.lvl + 1
          FROM user t1
          JOIN tree t2 ON t1.parent_id = t2.id 
          WHERE t2.lvl < ${level}
      ) SELECT * from tree WHERE id != '${id}'`);
  }

  async countNestedTree(id: string, level = 20): Promise<number> {
    const data = await this.userRepository.query(`WITH RECURSIVE tree AS (
      SELECT id, parent_id, 0 AS lvl
      FROM user
      WHERE id = '${id}'
    
      UNION ALL
    
      SELECT t1.id, t1.parent_id, t2.lvl + 1
      FROM user t1
      JOIN tree t2 ON t1.parent_id = t2.id 
      WHERE t2.lvl < ${level}
  ) SELECT COUNT(*) as count from tree WHERE id != '${id}'`);

    return Number(data[0].count) ?? 0;
  }

  async rootTree(id: string, level: number): Promise<rootTreeInterface[]> {
    return await this.userRepository.query(`WITH RECURSIVE tree AS (
        SELECT id, parent_id, 0 AS lvl
        FROM ${this.db}.user
        WHERE id = '${id}'

        UNION ALL

        SELECT t1.id, t1.parent_id, t2.lvl + 1
        FROM ${this.db}.user t1
        JOIN tree t2 ON t2.parent_id = t1.id
        WHERE t2.lvl < ${level}
    ) SELECT * from tree WHERE id != '${id}'`);
  }
}
