import { MigrationInterface, QueryRunner } from 'typeorm';

export class ChangeBannerCoinEventNullable1706242434129
  implements MigrationInterface
{
  name = 'ChangeBannerCoinEventNullable1706242434129';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` CHANGE \`banner\` \`banner\` varchar(255) NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`coin_event\` CHANGE \`banner\` \`banner\` varchar(255) NOT NULL`,
    );
  }
}
