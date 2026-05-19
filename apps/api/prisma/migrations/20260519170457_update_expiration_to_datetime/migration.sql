/*
  Warnings:

  - The `expiration` column on the `ShortMapping` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "ShortMapping" DROP COLUMN "expiration",
ADD COLUMN     "expiration" TIMESTAMP(3);
