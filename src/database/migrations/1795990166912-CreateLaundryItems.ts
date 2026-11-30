import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateLaundryItems1795990166912 implements MigrationInterface {
    name = 'CreateLaundryItems1795990166912'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "laundry_items" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "name" character varying(100) NOT NULL, "basePrice" integer NOT NULL, "isActive" boolean NOT NULL DEFAULT true, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_b99dec00b6bf141045947708f5a" UNIQUE ("name"), CONSTRAINT "PK_8ad5aa2972d7db862ee07a6805c" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "laundry_items"`);
    }

}
