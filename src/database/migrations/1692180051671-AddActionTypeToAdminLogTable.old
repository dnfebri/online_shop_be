import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddActionTypeToAdminLogTable1692180051671
  implements MigrationInterface
{
  name = 'AddActionTypeToAdminLogTable1692180051671';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`admin_log\` ADD \`action_type\` varchar(255) NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`admin_log\` DROP COLUMN \`action_type\``,
    );
  }
}
