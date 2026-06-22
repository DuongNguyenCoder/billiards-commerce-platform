/*
  Warnings:

  - Added the required column `item` to the `Order` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Order" ADD COLUMN     "item" TEXT NOT NULL;
