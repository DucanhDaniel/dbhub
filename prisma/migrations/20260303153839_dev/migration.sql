/*
  Warnings:

  - You are about to drop the column `inline_link_click_ctr` on the `fad_age_gender_detailed_report` table. All the data in the column will be lost.
  - You are about to drop the column `inline_link_clicks` on the `fad_age_gender_detailed_report` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "fad_age_gender_detailed_report" DROP COLUMN "inline_link_click_ctr",
DROP COLUMN "inline_link_clicks";
