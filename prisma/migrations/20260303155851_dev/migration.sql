/*
  Warnings:

  - You are about to drop the column `costPerNewMessaging` on the `fad_location_detailed_report` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "fad_location_detailed_report" DROP COLUMN "costPerNewMessaging",
ADD COLUMN     "costPerMessagingConversationStarted" DOUBLE PRECISION;
