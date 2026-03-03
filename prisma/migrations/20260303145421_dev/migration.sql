-- AlterTable
ALTER TABLE "fad_campaign_performance_by_platform" ADD COLUMN     "costPerMessagingFirstReply" DOUBLE PRECISION,
ADD COLUMN     "messagingFirstReply" INTEGER;

-- AlterTable
ALTER TABLE "fad_campaign_performance_by_region" ADD COLUMN     "costPerMessagingFirstReply" DOUBLE PRECISION,
ADD COLUMN     "messagingFirstReply" INTEGER;
