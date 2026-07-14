/*
  Warnings:

  - Made the column `billingMonth` on table `corporate_payments` required. This step will fail if there are existing NULL values in that column.
  - Made the column `billingYear` on table `corporate_payments` required. This step will fail if there are existing NULL values in that column.
  - Made the column `paymentDate` on table `corporate_payments` required. This step will fail if there are existing NULL values in that column.

*/
-- AlterTable
ALTER TABLE "corporate_payments" ALTER COLUMN "billingMonth" SET NOT NULL,
ALTER COLUMN "billingYear" SET NOT NULL,
ALTER COLUMN "paymentDate" SET NOT NULL;
