import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddRelationPayment1693472057545 implements MigrationInterface {
  name = 'AddRelationPayment1693472057545';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`code\` \`code\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` ADD UNIQUE INDEX \`IDX_a8816ab86cdecd6cc7f576ff82\` (\`code\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` ADD CONSTRAINT \`FK_9e64070c55b435d893e9bad1b9f\` FOREIGN KEY (\`code\`) REFERENCES \`payment\`(\`code\`) ON DELETE NO ACTION ON UPDATE NO ACTION`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`order_payment\` DROP FOREIGN KEY \`FK_9e64070c55b435d893e9bad1b9f\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` DROP INDEX \`IDX_a8816ab86cdecd6cc7f576ff82\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`payment\` CHANGE \`code\` \`code\` varchar(255) NULL`,
    );
  }
}
