import { MigrationInterface, QueryRunner } from 'typeorm';

export class CreateShippings1686983951727 implements MigrationInterface {
  name = 'CreateShippings1686983951727';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE TABLE \`shippings\` (\`id\` varchar(36) NOT NULL, \`name\` varchar(255) NOT NULL, \`provider\` varchar(255) NOT NULL, \`code\` varchar(255) NOT NULL, \`is_active\` enum ('active', 'inactive') NOT NULL DEFAULT 'active', \`created_at\` datetime(6) NOT NULL DEFAULT CURRENT_TIMESTAMP(6), \`created_by\` varchar(255) NULL DEFAULT 'System', \`updated_at\` datetime(6) NULL DEFAULT CURRENT_TIMESTAMP(6) ON UPDATE CURRENT_TIMESTAMP(6), \`updated_by\` varchar(255) NULL, \`deleted_at\` datetime(6) NULL, \`deleted_by\` varchar(255) NULL, PRIMARY KEY (\`id\`)) ENGINE=InnoDB`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP TABLE \`shippings\``);
  }
}
