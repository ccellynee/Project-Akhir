
import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddCreatedByToExpenses1764480000000 implements MigrationInterface {
  name = 'AddCreatedByToExpenses1764480000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "expenses"
      ADD COLUMN "createdBy" uuid
    `);

    await queryRunner.query(`
      ALTER TABLE "expenses"
      ADD CONSTRAINT "FK_expenses_createdBy_users"
      FOREIGN KEY ("createdBy")
      REFERENCES "users"("id")
      ON DELETE SET NULL
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_expenses_createdBy"
      ON "expenses" ("createdBy")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX "public"."IDX_expenses_createdBy"
    `);

    await queryRunner.query(`
      ALTER TABLE "expenses"
      DROP CONSTRAINT "FK_expenses_createdBy_users"
    `);

    await queryRunner.query(`
      ALTER TABLE "expenses"
      DROP COLUMN "createdBy"
    `);
  }
}
