/*
  Warnings:

  - You are about to drop the column `isActive` on the `corporate_clients` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `corporate_payments` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `employees` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `expenses` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `monthly_payrolls` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `salary_advances` table. All the data in the column will be lost.
  - You are about to drop the column `isActive` on the `users` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "corporate_clients" DROP COLUMN "isActive";

-- AlterTable
ALTER TABLE "corporate_payments" DROP COLUMN "isActive";

-- AlterTable
ALTER TABLE "employees" DROP COLUMN "isActive";

-- AlterTable
ALTER TABLE "expenses" DROP COLUMN "isActive";

-- AlterTable
ALTER TABLE "monthly_payrolls" DROP COLUMN "isActive";

-- AlterTable
ALTER TABLE "salary_advances" DROP COLUMN "isActive";

-- AlterTable
ALTER TABLE "users" DROP COLUMN "isActive";
