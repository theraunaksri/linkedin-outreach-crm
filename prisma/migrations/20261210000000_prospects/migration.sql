CREATE TABLE "Prospect" (
    "id" TEXT NOT NULL,
    "contact" TEXT NOT NULL,
    "name" TEXT NOT NULL DEFAULT '',
    "firm" TEXT NOT NULL DEFAULT '',
    "sentAt" TIMESTAMP(3),
    "connectedAt" TIMESTAMP(3),
    "bouncedAt" TIMESTAMP(3),
    "openedAt" TIMESTAMP(3),
    "clickedAt" TIMESTAMP(3),
    "watchedAt" TIMESTAMP(3),
    "watchPct" INTEGER NOT NULL DEFAULT 0,
    "actionAt" TIMESTAMP(3),
    "repliedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "Prospect_pkey" PRIMARY KEY ("id")
);
CREATE UNIQUE INDEX "Prospect_contact_key" ON "Prospect"("contact");
