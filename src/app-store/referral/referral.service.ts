import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Referral } from 'src/entities/referral.entity';
import { Repository } from 'typeorm';
import { nestedTreeInterface, rootTreeInterface } from './referral.interface';

@Injectable()
export class ReferralService {
  constructor(
    @InjectRepository(Referral)
    private referralRepository: Repository<Referral>,
  ) {}

  async create(payload: {
    code: string;
    parent_code: string;
  }): Promise<Referral> {
    return await this.referralRepository.save(
      this.referralRepository.create(payload),
    );
  }

  async nestedTree(code: string, level = 5): Promise<nestedTreeInterface[]> {
    return await this.referralRepository.query(`WITH RECURSIVE tree AS (
          SELECT code, parent_code, 1 AS lvl
          FROM referral
          WHERE code = '${code}'
        
          UNION ALL
        
          SELECT r.code, r.parent_code, t.lvl + 1
          FROM referral r
          JOIN tree t ON r.code = t.parent_code
          WHERE t.lvl < ${level}
      ) SELECT * from tree`);
  }

  async countNestedTree(code: string, level = 5) {
    return await this.referralRepository.query(`WITH RECURSIVE tree AS (
          SELECT code, parent_code, 1 AS lvl
          FROM referral
          WHERE parent_code = '${code}'
        
          UNION ALL
        
          SELECT r.code, r.parent_code, t.lvl + 1
          FROM referral r
          JOIN tree t ON r.code = t.parent_code
          WHERE t.lvl < ${level}
      ) SELECT COUNT(*) as count from tree`);
  }

  async rootTree(code: string, level = 5): Promise<rootTreeInterface[]> {
    return await this.referralRepository.query(`
      WITH RECURSIVE tree (code, parent_code, path, depth) AS (
        SELECT code, parent_code, CAST(code AS CHAR(200)) COLLATE utf8mb4_0900_ai_ci, 1
        FROM referral
        WHERE CODE = '${code}'
        
        UNION ALL
        
        SELECT c.code, c.parent_code, CONCAT(c.code, '.', ct.path) COLLATE utf8mb4_0900_ai_ci, ct.depth + 1
        FROM referral c
        JOIN tree ct ON c.code = ct.parent_code
        WHERE ct.depth < ${level}  
      )
      SELECT
        root.code AS CODE,
        root.depth AS level
      FROM
        tree child
      JOIN
        tree root ON root.code = SUBSTRING_INDEX(child.path, '.', 1) COLLATE utf8mb4_0900_ai_ci`);
  }
}
