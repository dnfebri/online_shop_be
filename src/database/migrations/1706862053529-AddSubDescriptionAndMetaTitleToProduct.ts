import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddSubDescriptionAndMetaTitleToProduct1706862053529
  implements MigrationInterface
{
  name = 'AddSubDescriptionAndMetaTitleToProduct1706862053529';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD \`meta_title\` text NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD \`heading_sub_description\` text NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` ADD \`sub_description\` text NULL`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX \`unique contraint\` ON \`product\` (\`slug\`)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`DROP INDEX \`unique contraint\` ON \`product\``);
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP COLUMN \`sub_description\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP COLUMN \`heading_sub_description\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`product\` DROP COLUMN \`meta_title\``,
    );
  }
}
