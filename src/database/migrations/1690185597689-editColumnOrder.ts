import { MigrationInterface, QueryRunner } from 'typeorm';

export class EditColumnOrder1690185597689 implements MigrationInterface {
  name = 'EditColumnOrder1690185597689';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`payload\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`consignee\` json NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`consigner\` json NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`origin\` json NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`destination\` json NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`courier\` json NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`courier\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`destination\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`origin\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`consigner\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` DROP COLUMN \`consignee\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_shipping\` ADD \`payload\` json NULL`,
    );
  }
}
