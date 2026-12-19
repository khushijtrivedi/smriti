-- CreateTable
CREATE TABLE "pattern" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "text" TEXT NOT NULL,
    "shareSlug" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "pattern_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "pattern_shareSlug_key" ON "pattern"("shareSlug");

-- CreateIndex
CREATE INDEX "pattern_userId_idx" ON "pattern"("userId");

-- AddForeignKey
ALTER TABLE "pattern" ADD CONSTRAINT "pattern_userId_fkey" FOREIGN KEY ("userId") REFERENCES "user"("id") ON DELETE CASCADE ON UPDATE CASCADE;
