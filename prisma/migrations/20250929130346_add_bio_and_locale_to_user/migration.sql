-- CreateEnum
CREATE TYPE "Locale" AS ENUM ('ar', 'en', 'he', 'ru');

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "bio" TEXT,
ADD COLUMN     "locale" "Locale";
