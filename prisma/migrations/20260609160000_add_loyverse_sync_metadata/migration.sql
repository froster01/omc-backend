CREATE TABLE "LoyverseSyncMetadata" (
    "id" TEXT NOT NULL,
    "type" TEXT NOT NULL,
    "lastSyncedAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "LoyverseSyncMetadata_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "LoyverseSyncMetadata_type_key" ON "LoyverseSyncMetadata"("type");
