import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddUserColumn1691206824361 implements MigrationInterface {
  name = 'AddUserColumn1691206824361';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`avatar\` varchar(255) NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`avatar\``);
  }
}
