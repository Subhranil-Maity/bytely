-- CreateTable
CREATE TABLE "ShortLinkAnalytics" (
    "id" SERIAL NOT NULL,
    "shortMappingId" INTEGER NOT NULL,
    "timestamp" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "ip" TEXT,
    "userAgent" TEXT,
    "country" TEXT,
    "city" TEXT,
    "referrer" TEXT,
    "deviceType" TEXT,
    "os" TEXT,
    "browser" TEXT,
    "osVersion" TEXT,
    "deviceModel" TEXT,
    "language" TEXT,
    "browserVersion" TEXT,
    "timezone" TEXT,

    CONSTRAINT "ShortLinkAnalytics_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ShortLinkAnalytics_shortMappingId_key" ON "ShortLinkAnalytics"("shortMappingId");

-- AddForeignKey
ALTER TABLE "ShortLinkAnalytics" ADD CONSTRAINT "ShortLinkAnalytics_shortMappingId_fkey" FOREIGN KEY ("shortMappingId") REFERENCES "ShortMapping"("id") ON DELETE CASCADE ON UPDATE CASCADE;
