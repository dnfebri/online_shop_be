import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddJoinColumnNewCustomerToUser1698820459855
  implements MigrationInterface
{
  name = 'AddJoinColumnNewCustomerToUser1698820459855';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` ADD \`user_id\` varchar(36) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` ADD UNIQUE INDEX \`IDX_94c02ba7c8c5b7d25714e7e50b\` (\`user_id\`)`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX \`REL_94c02ba7c8c5b7d25714e7e50b\` ON \`new_customer\` (\`user_id\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` ADD CONSTRAINT \`FK_94c02ba7c8c5b7d25714e7e50b6\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` DROP FOREIGN KEY \`FK_94c02ba7c8c5b7d25714e7e50b6\``,
    );
    await queryRunner.query(
      `DROP INDEX \`REL_94c02ba7c8c5b7d25714e7e50b\` ON \`new_customer\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` DROP INDEX \`IDX_94c02ba7c8c5b7d25714e7e50b\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` DROP COLUMN \`user_id\``,
    );
  }
}
