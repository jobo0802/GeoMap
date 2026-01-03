-- CreateTable
CREATE TABLE "source_runs" (
    "id" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "params" JSONB,
    "status" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "finishedAt" TIMESTAMP(3),
    "statsJson" JSONB,
    "errorLog" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "source_runs_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "raw_artifacts" (
    "id" TEXT NOT NULL,
    "sourceRunId" TEXT NOT NULL,
    "contentHash" TEXT NOT NULL,
    "retrievedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "storagePath" TEXT,
    "contentJson" JSONB,
    "sizeBytes" INTEGER,
    "metadata" JSONB,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "raw_artifacts_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "country_signals" (
    "id" TEXT NOT NULL,
    "iso3" TEXT NOT NULL,
    "signalType" TEXT NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "valueJson" JSONB,
    "weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "confidence" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "sourceRunId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "country_signals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "party_signals_v2" (
    "id" TEXT NOT NULL,
    "partyId" TEXT NOT NULL,
    "signalType" TEXT NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "value" DOUBLE PRECISION NOT NULL,
    "valueJson" JSONB,
    "weight" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "confidence" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "sourceRunId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "party_signals_v2_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "country_feature_snapshots" (
    "id" TEXT NOT NULL,
    "iso3" TEXT NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "featuresJson" JSONB NOT NULL,
    "inputsHash" TEXT NOT NULL,
    "mappingVersion" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "country_feature_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "party_feature_snapshots" (
    "id" TEXT NOT NULL,
    "partyId" TEXT NOT NULL,
    "periodStart" TIMESTAMP(3) NOT NULL,
    "periodEnd" TIMESTAMP(3) NOT NULL,
    "featuresJson" JSONB NOT NULL,
    "inputsHash" TEXT NOT NULL,
    "mappingVersion" TEXT NOT NULL,
    "confidence" DOUBLE PRECISION NOT NULL DEFAULT 1.0,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "party_feature_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "template_versions" (
    "id" TEXT NOT NULL,
    "templateKey" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "weightsJson" JSONB NOT NULL,
    "references" JSONB,
    "isActive" BOOLEAN NOT NULL DEFAULT false,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "template_versions_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "source_runs_source_status_idx" ON "source_runs"("source", "status");

-- CreateIndex
CREATE INDEX "source_runs_startedAt_idx" ON "source_runs"("startedAt");

-- CreateIndex
CREATE INDEX "raw_artifacts_sourceRunId_idx" ON "raw_artifacts"("sourceRunId");

-- CreateIndex
CREATE INDEX "raw_artifacts_contentHash_idx" ON "raw_artifacts"("contentHash");

-- CreateIndex
CREATE INDEX "country_signals_iso3_signalType_idx" ON "country_signals"("iso3", "signalType");

-- CreateIndex
CREATE INDEX "country_signals_periodStart_periodEnd_idx" ON "country_signals"("periodStart", "periodEnd");

-- CreateIndex
CREATE INDEX "country_signals_sourceRunId_idx" ON "country_signals"("sourceRunId");

-- CreateIndex
CREATE INDEX "party_signals_v2_partyId_signalType_idx" ON "party_signals_v2"("partyId", "signalType");

-- CreateIndex
CREATE INDEX "party_signals_v2_periodStart_periodEnd_idx" ON "party_signals_v2"("periodStart", "periodEnd");

-- CreateIndex
CREATE INDEX "party_signals_v2_sourceRunId_idx" ON "party_signals_v2"("sourceRunId");

-- CreateIndex
CREATE INDEX "country_feature_snapshots_iso3_periodStart_idx" ON "country_feature_snapshots"("iso3", "periodStart");

-- CreateIndex
CREATE INDEX "country_feature_snapshots_mappingVersion_idx" ON "country_feature_snapshots"("mappingVersion");

-- CreateIndex
CREATE INDEX "party_feature_snapshots_partyId_periodStart_idx" ON "party_feature_snapshots"("partyId", "periodStart");

-- CreateIndex
CREATE INDEX "party_feature_snapshots_mappingVersion_idx" ON "party_feature_snapshots"("mappingVersion");

-- CreateIndex
CREATE INDEX "template_versions_templateKey_isActive_idx" ON "template_versions"("templateKey", "isActive");

-- CreateIndex
CREATE UNIQUE INDEX "template_versions_templateKey_version_key" ON "template_versions"("templateKey", "version");

-- AddForeignKey
ALTER TABLE "raw_artifacts" ADD CONSTRAINT "raw_artifacts_sourceRunId_fkey" FOREIGN KEY ("sourceRunId") REFERENCES "source_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "country_signals" ADD CONSTRAINT "country_signals_sourceRunId_fkey" FOREIGN KEY ("sourceRunId") REFERENCES "source_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "party_signals_v2" ADD CONSTRAINT "party_signals_v2_sourceRunId_fkey" FOREIGN KEY ("sourceRunId") REFERENCES "source_runs"("id") ON DELETE CASCADE ON UPDATE CASCADE;
