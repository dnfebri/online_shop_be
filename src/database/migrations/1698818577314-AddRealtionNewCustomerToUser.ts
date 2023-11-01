import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRealtionNewCustomerToUser1698818577314
  implements MigrationInterface
{
  name = 'AddRealtionNewCustomerToUser1698818577314';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` DROP COLUMN \`name\``,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`new_customer\` ADD \`name\` varchar(255) NOT NULL`,
    );
  }
}
