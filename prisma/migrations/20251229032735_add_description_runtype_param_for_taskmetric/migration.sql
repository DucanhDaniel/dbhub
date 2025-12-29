-- AlterTable
ALTER TABLE "task_metric" ADD COLUMN     "description" TEXT,
ADD COLUMN     "inputParams" JSONB,
ADD COLUMN     "runType" TEXT;
