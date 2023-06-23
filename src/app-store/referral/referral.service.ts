import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Referral } from 'src/entities/referral.entity';
import { NullableType } from 'src/shared/types/nullable.type';
import { Repository } from 'typeorm';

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

  async findOneByCode(code: string): Promise<NullableType<Referral>> {
    return await this.referralRepository.findOne({ where: { code } });
  }

  async rootTree(code: string, level = 5): Promise<Referral[]> {
    return await this.referralRepository.query(`
      WITH RECURSIVE tree (code, parent_code, path, depth) AS (
        SELECT code, parent_code, CAST(code AS CHAR(200)) COLLATE utf8mb4_0900_ai_ci, 1
        FROM referral
        WHERE CODE = ${code} 
        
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
