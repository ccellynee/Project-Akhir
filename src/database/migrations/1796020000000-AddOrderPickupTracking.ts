
import { MigrationInterface, QueryRunner } from 'typeorm';

export class AddOrderPickupTracking1796020000000
  implements MigrationInterface
{
  name = 'AddOrderPickupTracking1796020000000';

  public async up(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      ALTER TABLE "orders"
      ADD COLUMN "pickedUpAt" TIMESTAMP WITH TIME ZONE
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
      ADD COLUMN "pickedUpById" uuid
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
      ADD CONSTRAINT "FK_orders_pickedUpBy_users"
      FOREIGN KEY ("pickedUpById")
      REFERENCES "users"("id")
      ON DELETE SET NULL
      ON UPDATE NO ACTION
    `);

    await queryRunner.query(`
      CREATE INDEX "IDX_orders_pickedUpAt"
      ON "orders" ("pickedUpAt")
    `);
  }

  public async down(queryRunner: QueryRunner): Promise<void> {
    await queryRunner.query(`
      DROP INDEX "IDX_orders_pickedUpAt"
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
      DROP CONSTRAINT "FK_orders_pickedUpBy_users"
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
      DROP COLUMN "pickedUpById"
    `);

    await queryRunner.query(`
      ALTER TABLE "orders"
      DROP COLUMN "pickedUpAt"
    `);
  }
}
