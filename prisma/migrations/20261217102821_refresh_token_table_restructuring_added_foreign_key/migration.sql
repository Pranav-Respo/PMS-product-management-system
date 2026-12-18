/*
  Warnings:

  - You are about to drop the column `accountId` on the `RefreshToken` table. All the data in the column will be lost.
  - You are about to drop the column `accountType` on the `RefreshToken` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "RefreshToken_accountId_accountType_idx";

-- AlterTable
ALTER TABLE "RefreshToken" DROP COLUMN "accountId",
DROP COLUMN "accountType",
ADD COLUMN     "merchantId" UUID,
ADD COLUMN     "userId" UUID;

-- CreateIndex
CREATE INDEX "RefreshToken_userId_idx" ON "RefreshToken"("userId");

-- CreateIndex
CREATE INDEX "RefreshToken_merchantId_idx" ON "RefreshToken"("merchantId");

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_merchantId_fkey" FOREIGN KEY ("merchantId") REFERENCES "Merchant"("id") ON DELETE SET NULL ON UPDATE CASCADE;
