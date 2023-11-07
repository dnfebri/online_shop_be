import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddIsLeaderToUser1699242891169 implements MigrationInterface {
  name = 'AddIsLeaderToUser1699242891169';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX \`IDX_94c02ba7c8c5b7d25714e7e50b\` ON \`new_customer\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user\` ADD \`is_leader\` tinyint NOT NULL DEFAULT 0`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`ALTER TABLE \`user\` DROP COLUMN \`is_leader\``);
    await queryRunner.query(
      `CREATE UNIQUE INDEX \`IDX_94c02ba7c8c5b7d25714e7e50b\` ON \`new_customer\` (\`user_id\`)`,
    );
  }
}
