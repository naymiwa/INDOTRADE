-- AlterEnum
ALTER TYPE "Role" ADD VALUE 'ADMIN';

-- AlterTable
ALTER TABLE "SupplierDocument" ADD COLUMN     "rejectionReason" TEXT,
ADD COLUMN     "reviewedById" TEXT;

-- CreateIndex
CREATE INDEX "SupplierDocument_reviewStatus_createdAt_idx" ON "SupplierDocument"("reviewStatus", "createdAt");

-- AddForeignKey
ALTER TABLE "SupplierDocument" ADD CONSTRAINT "SupplierDocument_reviewedById_fkey" FOREIGN KEY ("reviewedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
