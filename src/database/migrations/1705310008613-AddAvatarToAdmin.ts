import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddAvatarToAdmin1705310008613 implements MigrationInterface {
  name = 'AddAvatarToAdmin1705310008613';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`admin\` ADD \`avatar\` varchar(255) NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`admin\` DROP COLUMN \`avatar\``);
  }
}
