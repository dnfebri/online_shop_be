import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddDashboardNotificationRelationWithWithdraw1698376595105
  implements MigrationInterface
{
  name = 'AddDashboardNotificationRelationWithWithdraw1698376595105';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD \`withdraw_id\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD CONSTRAINT \`FK_a557a89b8c4977b07626b13f9a7\` FOREIGN KEY (\`withdraw_id\`) REFERENCES \`withdraw\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP FOREIGN KEY \`FK_a557a89b8c4977b07626b13f9a7\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP COLUMN \`withdraw_id\``,
    );
  }
}
