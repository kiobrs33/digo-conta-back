/*
  Warnings:

  - A unique constraint covering the columns `[clientId,billingYear,billingMonth]` on the table `corporate_payments` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterTable
ALTER TABLE "corporate_payments" ADD COLUMN     "billingMonth" INTEGER,
ADD COLUMN     "billingYear" INTEGER,
ADD COLUMN     "paymentDate" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "corporate_payments_paymentDate_idx" ON "corporate_payments"("paymentDate");

-- CreateIndex
CREATE INDEX "corporate_payments_billingYear_billingMonth_idx" ON "corporate_payments"("billingYear", "billingMonth");

-- CreateIndex
CREATE UNIQUE INDEX "corporate_payments_clientId_billingYear_billingMonth_key" ON "corporate_payments"("clientId", "billingYear", "billingMonth");
