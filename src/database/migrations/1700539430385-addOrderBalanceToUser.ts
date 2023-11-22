import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderBalanceToUser1700539430385 implements MigrationInterface {
  name = 'AddOrderBalanceToUser1700539430385';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`order_balance\` int UNSIGNED NOT NULL DEFAULT '0'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`user\` DROP COLUMN \`order_balance\``,
    );
  }
}
