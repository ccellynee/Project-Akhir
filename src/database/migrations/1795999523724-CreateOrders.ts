import { MigrationInterface, QueryRunner } from "typeorm";

export class CreateOrders1795999523724 implements MigrationInterface {
    name = 'CreateOrders1795999523724'

    public async up(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`CREATE TABLE "order_details" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "orderId" uuid NOT NULL, "type" character varying(20) NOT NULL, "servicePriceId" uuid, "laundryItemId" uuid, "description" character varying(150) NOT NULL, "quantity" numeric(10,2) NOT NULL, "unit" character varying(10) NOT NULL, "unitPrice" integer NOT NULL, "subtotal" integer NOT NULL, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "PK_278a6e0f21c9db1653e6f406801" PRIMARY KEY ("id"))`);
        await queryRunner.query(`CREATE TABLE "orders" ("id" uuid NOT NULL DEFAULT uuid_generate_v4(), "orderNumber" character varying(30) NOT NULL, "customerId" uuid NOT NULL, "customerName" character varying(100) NOT NULL, "customerPhone" character varying(20) NOT NULL, "totalAmount" integer NOT NULL DEFAULT '0', "paidAmount" integer NOT NULL DEFAULT '0', "status" character varying(20) NOT NULL DEFAULT 'RECEIVED', "paymentStatus" character varying(20) NOT NULL DEFAULT 'UNPAID', "receivedAt" TIMESTAMP WITH TIME ZONE NOT NULL, "estimatedCompletionAt" TIMESTAMP WITH TIME ZONE, "completedAt" TIMESTAMP WITH TIME ZONE, "notes" text, "createdAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), "updatedAt" TIMESTAMP WITH TIME ZONE NOT NULL DEFAULT now(), CONSTRAINT "UQ_59b0c3b34ea0fa5562342f24143" UNIQUE ("orderNumber"), CONSTRAINT "PK_710e2d4957aa5878dfe94e4ac2f" PRIMARY KEY ("id"))`);
        await queryRunner.query(`ALTER TABLE "order_details" ADD CONSTRAINT "FK_147bc15de4304f89a93c7eee969" FOREIGN KEY ("orderId") REFERENCES "orders"("id") ON DELETE CASCADE ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order_details" ADD CONSTRAINT "FK_37d72feb3756dbfa18dcc995fe1" FOREIGN KEY ("servicePriceId") REFERENCES "service_prices"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "order_details" ADD CONSTRAINT "FK_3cbbebdecb1ebf4651a79bb6d66" FOREIGN KEY ("laundryItemId") REFERENCES "laundry_items"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
        await queryRunner.query(`ALTER TABLE "orders" ADD CONSTRAINT "FK_e5de51ca888d8b1f5ac25799dd1" FOREIGN KEY ("customerId") REFERENCES "customers"("id") ON DELETE RESTRICT ON UPDATE NO ACTION`);
    }

    public async down(queryRunner: QueryRunner): Promise<void> {
        await queryRunner.query(`ALTER TABLE "orders" DROP CONSTRAINT "FK_e5de51ca888d8b1f5ac25799dd1"`);
        await queryRunner.query(`ALTER TABLE "order_details" DROP CONSTRAINT "FK_3cbbebdecb1ebf4651a79bb6d66"`);
        await queryRunner.query(`ALTER TABLE "order_details" DROP CONSTRAINT "FK_37d72feb3756dbfa18dcc995fe1"`);
        await queryRunner.query(`ALTER TABLE "order_details" DROP CONSTRAINT "FK_147bc15de4304f89a93c7eee969"`);
        await queryRunner.query(`DROP TABLE "orders"`);
        await queryRunner.query(`DROP TABLE "order_details"`);
    }

}
