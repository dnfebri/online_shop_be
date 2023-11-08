import { MigrationInterface, QueryRunner } from 'typeorm';

export class NullableKTPandPassbook1699414941779 implements MigrationInterface {
  name = 'NullableKTPandPassbook1699414941779';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` CHANGE \`ktp\` \`ktp\` varchar(255) NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` CHANGE \`passbook\` \`passbook\` varchar(255) NULL`,
    );
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` CHANGE \`passbook\` \`passbook\` varchar(255) CHARACTER SET "utf8mb4" COLLATE "utf8mb4_0900_ai_ci" NOT NULL`,
    );
    await queryRunner.query(
      `ALTER TABLE \`user_membership\` CHANGE \`ktp\` \`ktp\` varchar(255) CHARACTER SET "utf8mb4" COLLATE "utf8mb4_0900_ai_ci" NOT NULL`,
    );
  }
}
