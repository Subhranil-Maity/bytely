-- CreateTable
CREATE TABLE "User" (
    "id" SERIAL NOT NULL,
    "userName" TEXT NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "User_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "ShortMapping" (
    "id" SERIAL NOT NULL,
    "shortCode" TEXT NOT NULL,
    "redirectUrl" TEXT NOT NULL,
    "expiration" TIMESTAMP(3),
    "passwordHash" TEXT,
    "maxVisits" INTEGER,
    "visitCount" INTEGER NOT NULL DEFAULT 0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "lastUsedAt" TIMESTAMP(3),
    "userId" INTEGER,

    CONSTRAINT "ShortMapping_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "User_userName_key" ON "User"("userName");

-- CreateIndex
CREATE UNIQUE INDEX "ShortMapping_shortCode_key" ON "ShortMapping"("shortCode");

-- AddForeignKey
ALTER TABLE "ShortMapping" ADD CONSTRAINT "ShortMapping_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
