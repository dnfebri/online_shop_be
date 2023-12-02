import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeMessagesTypeFromUpdateFeature1701497685803
  implements MigrationInterface
{
  name = 'ChangeMessagesTypeFromUpdateFeature1701497685803';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`update_features\` DROP COLUMN \`messages\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`update_features\` ADD \`messages\` text NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`update_features\` DROP COLUMN \`messages\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`update_features\` ADD \`messages\` varchar(255) NOT NULL`,
    );
  }
}
