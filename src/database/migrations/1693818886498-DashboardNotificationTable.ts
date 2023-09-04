import { MigrationInterface, QueryRunner } from 'typeorm';

export class DashboardNotificationTable1693818886498
  implements MigrationInterface
{
  name = 'DashboardNotificationTable1693818886498';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`dashboard_notification\` (\`id\` int NOT NULL AUTO_INCREMENT, \`is_read\` tinyint NOT NULL, \`type\` varchar(255) NOT NULL, \`status\` varchar(255) NOT NULL, \`order_id\` int NULL, \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` varchar(255) NULL, UNIQUE INDEX \`REL_2815bed0f4dfa7ebdc4815fc15\` (\`order_id\`), PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` ADD CONSTRAINT \`FK_2815bed0f4dfa7ebdc4815fc151\` FOREIGN KEY (\`order_id\`) REFERENCES \`order\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`dashboard_notification\` DROP FOREIGN KEY \`FK_2815bed0f4dfa7ebdc4815fc151\``,
    );
    await queryRunner.query(
      `DROP INDEX \`REL_2815bed0f4dfa7ebdc4815fc15\` ON \`dashboard_notification\``,
    );
    await queryRunner.query(`DROP TABLE \`dashboard_notification\``);
  }
}
