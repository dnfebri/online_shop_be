import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddProcessReedemStatus1703910848738 implements MigrationInterface {
  name = 'AddProcessReedemStatus1703910848738';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` CHANGE \`status\` \`status\` enum ('pending', 'process', 'completed') NOT NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`coin_reedems\` CHANGE \`status\` \`status\` enum ('pending', 'complete') NOT NULL`,
    );
  }
}
