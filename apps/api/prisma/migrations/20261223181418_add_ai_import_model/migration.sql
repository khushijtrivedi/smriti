-- CreateTable
CREATE TABLE "ai_import" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "valid" BOOLEAN NOT NULL,
    "attempts" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_import_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ai_import_userId_createdAt_idx" ON "ai_import"("userId", "createdAt");

-- AddForeignKey
ALTER TABLE "ai_import" ADD CONSTRAINT "ai_import_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
