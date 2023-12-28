import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCoinArray1703748343705 implements MigrationInterface {
  name = 'AddCoinArray1703748343705';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `DROP INDEX \`FK_c58a364e3864c240c1dc50a6252\` ON \`coin_rewards\``,
    );
    await queryRunner.query(
      `DROP INDEX \`IDX_c566c0c303be3023b6316e8cd2\` ON \`coin_reedems\``,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `CREATE UNIQUE INDEX \`IDX_c566c0c303be3023b6316e8cd2\` ON \`coin_reedems\` (\`coin_mutation_id\`)`,
    );
    await queryRunner.query(
      `CREATE INDEX \`FK_c58a364e3864c240c1dc50a6252\` ON \`coin_rewards\` (\`item_remaining\`)`,
    );
  }
}
