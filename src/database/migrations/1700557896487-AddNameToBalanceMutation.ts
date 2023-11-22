import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddNameToBalanceMutation1700557896487
  implements MigrationInterface
{
  name = 'AddNameToBalanceMutation1700557896487';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` ADD \`name\` enum ('komisi', 'saldo belanja') NOT NULL DEFAULT 'komisi'`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` DROP COLUMN \`name\``,
    );
  }
}
