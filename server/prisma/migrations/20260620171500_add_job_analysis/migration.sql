-- AlterTable
ALTER TABLE "JobApplication" ADD COLUMN "jobDescription" TEXT;
ALTER TABLE "JobApplication" ADD COLUMN "fitScore" INTEGER;
ALTER TABLE "JobApplication" ADD COLUMN "aiAnalysisJson" TEXT;
ALTER TABLE "JobApplication" ADD COLUMN "analysisModel" TEXT;
ALTER TABLE "JobApplication" ADD COLUMN "analyzedAt" DATETIME;
