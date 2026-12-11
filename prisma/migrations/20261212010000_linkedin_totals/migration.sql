CREATE TABLE "LinkedInTotals" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "sent" INTEGER NOT NULL DEFAULT 0,
    "accepted" INTEGER NOT NULL DEFAULT 0,
    "replies" INTEGER NOT NULL DEFAULT 0,
    CONSTRAINT "LinkedInTotals_pkey" PRIMARY KEY ("id")
);
