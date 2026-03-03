-- AlterTable
ALTER TABLE "fad_ad_creative_report" ADD COLUMN     "completedRegistration" INTEGER,
ADD COLUMN     "costPerCompletedRegistration" DOUBLE PRECISION,
ADD COLUMN     "costPerMessagingFirstReply" DOUBLE PRECISION,
ADD COLUMN     "costPerThruPlay" DOUBLE PRECISION,
ADD COLUMN     "messagingFirstReply" INTEGER,
ADD COLUMN     "thruPlay" INTEGER;
