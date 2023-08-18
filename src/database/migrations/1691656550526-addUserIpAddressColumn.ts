import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserIpAddressColumn1691656550526 implements MigrationInterface {
  name = 'AddUserIpAddressColumn1691656550526';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`ip_address\` json NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`ip_address\``);
  }
}
