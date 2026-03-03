/*
  Warnings:

  - You are about to drop the column `name` on the `fad_location_detailed_report` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "fad_location_detailed_report" DROP COLUMN "name",
ADD COLUMN     "ad_name" TEXT;
