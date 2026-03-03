/*
  Warnings:

  - You are about to drop the column `inlineLinkCtr` on the `fad_age_gender_detailed_report` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "fad_age_gender_detailed_report" DROP COLUMN "inlineLinkCtr",
ADD COLUMN     "inlineLinkClickCtr" DOUBLE PRECISION;
