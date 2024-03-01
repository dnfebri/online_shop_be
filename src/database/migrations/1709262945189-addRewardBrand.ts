import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRewardBrand1709262945189 implements MigrationInterface {
  name = 'AddRewardBrand1709262945189';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`product\` DROP COLUMN \`reward\``);
    await queryRunner.query(`ALTER TABLE \`brand\` ADD \`reward\` json NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`brand\` DROP COLUMN \`reward\``);
    await queryRunner.query(`ALTER TABLE \`product\` ADD \`reward\` json NULL`);
  }
}
