-- Additive only: ManyChat-style answer buttons, follow reminder, link-as-text and contact tags.
-- AlterTable
ALTER TABLE "Automation" ADD COLUMN     "answerButtons" JSONB NOT NULL DEFAULT '[]',
ADD COLUMN     "answerPromptEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "answerPromptMessage" TEXT,
ADD COLUMN     "followPromptAltAnswerIndex" INTEGER,
ADD COLUMN     "followPromptAltButtonLabel" TEXT,
ADD COLUMN     "followReminderDelayMinutes" INTEGER NOT NULL DEFAULT 120,
ADD COLUMN     "followReminderEnabled" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "followReminderMessage" TEXT,
ADD COLUMN     "followUpSkipIfAnswered" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "linkAsText" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "ContactTag" (
    "id" TEXT NOT NULL,
    "workspaceId" TEXT NOT NULL,
    "instagramAccountId" TEXT NOT NULL,
    "igUserId" TEXT NOT NULL,
    "tag" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ContactTag_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "ContactTag_workspaceId_idx" ON "ContactTag"("workspaceId");

-- CreateIndex
CREATE INDEX "ContactTag_instagramAccountId_tag_idx" ON "ContactTag"("instagramAccountId", "tag");

-- CreateIndex
CREATE UNIQUE INDEX "ContactTag_instagramAccountId_igUserId_tag_key" ON "ContactTag"("instagramAccountId", "igUserId", "tag");

-- AddForeignKey
ALTER TABLE "ContactTag" ADD CONSTRAINT "ContactTag_workspaceId_fkey" FOREIGN KEY ("workspaceId") REFERENCES "Workspace"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ContactTag" ADD CONSTRAINT "ContactTag_instagramAccountId_fkey" FOREIGN KEY ("instagramAccountId") REFERENCES "InstagramAccount"("id") ON DELETE CASCADE ON UPDATE CASCADE;

