/*
  Warnings:

  - Added the required column `batchSize` to the `BrewSession` table without a default value. This is not possible if the table is not empty.
  - Added the required column `boilTime` to the `BrewSession` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fg` to the `BrewSession` table without a default value. This is not possible if the table is not empty.
  - Added the required column `og` to the `BrewSession` table without a default value. This is not possible if the table is not empty.
  - Added the required column `batchSize` to the `Recipe` table without a default value. This is not possible if the table is not empty.
  - Added the required column `boilTime` to the `Recipe` table without a default value. This is not possible if the table is not empty.
  - Added the required column `fg` to the `Recipe` table without a default value. This is not possible if the table is not empty.
  - Added the required column `og` to the `Recipe` table without a default value. This is not possible if the table is not empty.
  - Added the required column `style` to the `Recipe` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "IngredientType" AS ENUM ('FERMENTABLE', 'HOP', 'YEAST', 'MISC');

-- AlterTable
ALTER TABLE "BrewSession" ADD COLUMN     "batchSize" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "boilTime" INTEGER NOT NULL,
ADD COLUMN     "fg" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "og" DOUBLE PRECISION NOT NULL;

-- AlterTable
ALTER TABLE "Recipe" ADD COLUMN     "batchSize" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "boilTime" INTEGER NOT NULL,
ADD COLUMN     "fg" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "og" DOUBLE PRECISION NOT NULL,
ADD COLUMN     "style" TEXT NOT NULL;

-- CreateTable
CREATE TABLE "RecipeIngredient" (
    "id" TEXT NOT NULL,
    "recipeId" TEXT NOT NULL,
    "type" "IngredientType" NOT NULL,
    "name" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,

    CONSTRAINT "RecipeIngredient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "RecipeStep" (
    "recipeId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "expectedDurationMinutes" INTEGER NOT NULL,

    CONSTRAINT "RecipeStep_pkey" PRIMARY KEY ("recipeId","position")
);

-- CreateTable
CREATE TABLE "BrewIngredient" (
    "id" TEXT NOT NULL,
    "brewSessionId" TEXT NOT NULL,
    "type" "IngredientType" NOT NULL,
    "name" TEXT NOT NULL,
    "amount" DOUBLE PRECISION NOT NULL,
    "unit" TEXT NOT NULL,

    CONSTRAINT "BrewIngredient_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "BrewStep" (
    "id" TEXT NOT NULL,
    "brewSessionId" TEXT NOT NULL,
    "position" INTEGER NOT NULL,
    "name" TEXT NOT NULL,
    "expectedDurationMinutes" INTEGER NOT NULL,
    "completedAt" TIMESTAMP(3),

    CONSTRAINT "BrewStep_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Annotation" (
    "id" TEXT NOT NULL,
    "brewStepId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Annotation_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "BrewStep_brewSessionId_position_key" ON "BrewStep"("brewSessionId", "position");

-- AddForeignKey
ALTER TABLE "RecipeIngredient" ADD CONSTRAINT "RecipeIngredient_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "Recipe"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RecipeStep" ADD CONSTRAINT "RecipeStep_recipeId_fkey" FOREIGN KEY ("recipeId") REFERENCES "Recipe"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BrewIngredient" ADD CONSTRAINT "BrewIngredient_brewSessionId_fkey" FOREIGN KEY ("brewSessionId") REFERENCES "BrewSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "BrewStep" ADD CONSTRAINT "BrewStep_brewSessionId_fkey" FOREIGN KEY ("brewSessionId") REFERENCES "BrewSession"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Annotation" ADD CONSTRAINT "Annotation_brewStepId_fkey" FOREIGN KEY ("brewStepId") REFERENCES "BrewStep"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "Annotation" ADD CONSTRAINT "Annotation_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- RG-028: a user can only have one non-ended brew session at a time.
-- Not expressible in schema.prisma (partial index), added by hand here as
-- documented in cda-docs/modelisation-bdd-mvp.md §6.
CREATE UNIQUE INDEX "BrewSession_currentUserId_active_key" ON "BrewSession"("currentUserId") WHERE "endedAt" IS NULL;
