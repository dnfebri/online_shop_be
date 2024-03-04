import { MigrationInterface, QueryRunner } from 'typeorm';

export class NewBrand1709519155258 implements MigrationInterface {
  name = 'NewBrand1709519155258';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`product\` DROP COLUMN \`reward\``);
    await queryRunner.query(
      `ALTER TABLE \`brand\` ADD \`url\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`brand\` ADD \`logo\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(`ALTER TABLE \`brand\` ADD \`reward\` json NULL`);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`brand\` DROP COLUMN \`reward\``);
    await queryRunner.query(`ALTER TABLE \`brand\` DROP COLUMN \`logo\``);
    await queryRunner.query(`ALTER TABLE \`brand\` DROP COLUMN \`url\``);
    await queryRunner.query(`ALTER TABLE \`product\` ADD \`reward\` json NULL`);
  }
}
