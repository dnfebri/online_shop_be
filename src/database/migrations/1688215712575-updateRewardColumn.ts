import { MigrationInterface, QueryRunner } from 'typeorm';

export class UpdateRewardColumn1688215712575 implements MigrationInterface {
  name = 'UpdateRewardColumn1688215712575';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD \`balance_mutation_id\` int NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD UNIQUE INDEX \`IDX_e388971ee7286854c382ad9902\` (\`balance_mutation_id\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` CHANGE \`expired_at\` \`expired_at\` datetime NOT NULL DEFAULT CURRENT_TIMESTAMP`,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` CHANGE \`reference\` \`reference\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` ADD UNIQUE INDEX \`IDX_dbe321fbfebb63021b92a31dbc\` (\`reference\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`code\` \`code\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`fee_flat\` \`fee_flat\` int UNSIGNED NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`fee_percentage\` \`fee_percentage\` float UNSIGNED NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`min_amount\` \`min_amount\` int UNSIGNED NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`max_amount\` \`max_amount\` int UNSIGNED NOT NULL DEFAULT '100000'`,
    );
    await queryRunner.query(
      `CREATE UNIQUE INDEX \`REL_e388971ee7286854c382ad9902\` ON \`reward\` (\`balance_mutation_id\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` ADD CONSTRAINT \`FK_e388971ee7286854c382ad9902b\` FOREIGN KEY (\`balance_mutation_id\`) REFERENCES \`balance_mutation\`(\`id\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP FOREIGN KEY \`FK_e388971ee7286854c382ad9902b\``,
    );
    await queryRunner.query(
      `DROP INDEX \`REL_e388971ee7286854c382ad9902\` ON \`reward\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`max_amount\` \`max_amount\` int NOT NULL DEFAULT '100000'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`min_amount\` \`min_amount\` int NOT NULL DEFAULT '0'`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`fee_percentage\` \`fee_percentage\` float NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`fee_flat\` \`fee_flat\` int NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`code\` \`code\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` DROP INDEX \`IDX_dbe321fbfebb63021b92a31dbc\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`balance_mutation\` CHANGE \`reference\` \`reference\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` CHANGE \`expired_at\` \`expired_at\` datetime NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP INDEX \`IDX_e388971ee7286854c382ad9902\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`reward\` DROP COLUMN \`balance_mutation_id\``,
    );
  }
}
