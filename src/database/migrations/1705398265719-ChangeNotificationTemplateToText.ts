import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeNotificationTemplateToText1705398265719
  implements MigrationInterface
{
  name = 'ChangeNotificationTemplateToText1705398265719';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`notification_template\` MODIFY \`template\` text NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`notification_template\` MODIFY \`template\` varchar(255) NOT NULL`,
    );
  }
}
