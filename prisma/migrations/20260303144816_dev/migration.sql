-- AlterTable
ALTER TABLE "fad_campaign_performance_by_age" ADD COLUMN     "costPerMessagingFirstReply" DOUBLE PRECISION,
ADD COLUMN     "messagingFirstReply" INTEGER;

-- AlterTable
ALTER TABLE "fad_campaign_performance_by_gender" ADD COLUMN     "costPerMessagingFirstReply" DOUBLE PRECISION,
ADD COLUMN     "messagingFirstReply" INTEGER;
