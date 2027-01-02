-- CreateEnum
CREATE TYPE "AiUseKind" AS ENUM ('import', 'chat', 'fix', 'design', 'materials');

-- AlterTable
ALTER TABLE "ai_import" ADD COLUMN     "kind" "AiUseKind" NOT NULL DEFAULT 'import',
ALTER COLUMN "valid" DROP NOT NULL,
ALTER COLUMN "attempts" DROP NOT NULL;
