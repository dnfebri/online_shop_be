import { MigrationInterface, QueryRunner } from 'typeorm';

export class UniqueNIKandAccountNumberMembershipRegister1699415551482
  implements MigrationInterface
{
  name = 'UniqueNIKandAccountNumberMembershipRegister1699415551482';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` CHANGE \`nik\` \`nik\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` ADD UNIQUE INDEX \`IDX_dc1a14d196b57dcfe0849419eb\` (\`nik\`)`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` CHANGE \`account_number\` \`account_number\` varchar(255) NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` ADD UNIQUE INDEX \`IDX_409bd6a8ccb8e023d60e64a3ef\` (\`account_number\`)`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` DROP INDEX \`IDX_409bd6a8ccb8e023d60e64a3ef\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` CHANGE \`account_number\` \`account_number\` varchar(255) CHARACTER SET "utf8mb4" COLLATE "utf8mb4_0900_ai_ci" NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` DROP INDEX \`IDX_dc1a14d196b57dcfe0849419eb\``,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` CHANGE \`nik\` \`nik\` varchar(255) CHARACTER SET "utf8mb4" COLLATE "utf8mb4_0900_ai_ci" NOT NULL`,
    );
  }
}
