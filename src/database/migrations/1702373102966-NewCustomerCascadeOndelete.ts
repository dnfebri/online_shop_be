import { MigrationInterface, QueryRunner } from 'typeorm';

export class NewCustomerCascadeOndelete1702373102966
  implements MigrationInterface
{
  name = 'NewCustomerCascadeOndelete1702373102966';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` DROP FOREIGN KEY \`FK_94c02ba7c8c5b7d25714e7e50b6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` ADD CONSTRAINT \`FK_94c02ba7c8c5b7d25714e7e50b6\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE CASCADE ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` DROP FOREIGN KEY \`FK_94c02ba7c8c5b7d25714e7e50b6\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` ADD CONSTRAINT \`FK_94c02ba7c8c5b7d25714e7e50b6\` FOREIGN KEY (\`user_id\`) REFERENCES \`user\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }
}
