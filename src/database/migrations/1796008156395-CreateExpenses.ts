import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateExpenses1796008156395 implements MigrationInterface {
    name = 'CreateExpenses1796008156395'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TYPE "public"."expenses_category_enum" AS ENUM('DETERGENT', 'ELECTRICITY', 'WATER', 'RENT', 'SALARY', 'TRANSPORT', 'EQUIPMENT', 'OTHER')`);
        await queryRunner.query(`CREATE TABLE "expenses" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "category" "public"."expenses_category_enum" NOT NULL DEFAULT 'OTHER', "description" character varying(150) NOT NULL, "amount" integer NOT NULL, "expenseDate" date NOT NULL, "notes" text, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_94c3ceb17e3140abc9282c20610" PRIMARY KEY ("id"))`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`DROP TABLE "expenses"`);
        await queryRunner.query(`DROP TYPE "public"."expenses_category_enum"`);
    }

}
