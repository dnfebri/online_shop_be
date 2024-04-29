import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDiscountFlatAndDiscountPercentInFlashSaleTable1707388395709
  implements MigrationInterface
{
  name = 'AddDiscountFlatAndDiscountPercentInFlashSaleTable1707388395709';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` DROP COLUMN \`discount\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` ADD \`discount_flat\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` ADD \`discount_percent\` int NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` DROP COLUMN \`discount_percent\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` DROP COLUMN \`discount_flat\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`flash_sale\` ADD \`discount\` int NOT NULL DEFAULT '0'`,
    );
  }
}
