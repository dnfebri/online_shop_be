import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddBundlingToProduct1701848850676 implements MigrationInterface {
  name = 'AddBundlingToProduct1701848850676';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD \`bundling\` json NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`product\` DROP COLUMN \`bundling\``);
  }
}
