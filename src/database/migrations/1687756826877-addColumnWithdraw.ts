import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddColumnWithdraw1687756826877 implements MigrationInterface {
  name = 'AddColumnWithdraw1687756826877';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`withdraw\` ADD \`amount\` int NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`withdraw\` DROP COLUMN \`amount\``);
  }
}
