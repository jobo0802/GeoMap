-- CreateTable
CREATE TABLE "countries" (
    "id" TEXT NOT NULL,
    "iso2" VARCHAR(2) NOT NULL,
    "iso3" VARCHAR(3) NOT NULL,
    "name" TEXT NOT NULL,
    "region" TEXT NOT NULL,
    "lastComputedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "countries_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "parties" (
    "id" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "abbreviation" TEXT,
    "ideologyTag" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "parties_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "power_balance_snapshots" (
    "id" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "dominantPartyId" TEXT NOT NULL,
    "dominantShare" DOUBLE PRECISION NOT NULL,
    "weakerPartyId" TEXT,
    "weakerShare" DOUBLE PRECISION,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "power_balance_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "policy_templates" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "version" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "policy_templates_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "features" (
    "id" TEXT NOT NULL,
    "key" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "features_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "template_weights" (
    "id" TEXT NOT NULL,
    "templateId" TEXT NOT NULL,
    "featureId" TEXT NOT NULL,
    "weight" DOUBLE PRECISION NOT NULL,

    CONSTRAINT "template_weights_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "action_signals" (
    "id" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sourceType" TEXT NOT NULL,
    "sourceRef" TEXT NOT NULL,
    "featureId" TEXT NOT NULL,
    "magnitude" DOUBLE PRECISION NOT NULL,
    "direction" DOUBLE PRECISION,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "action_signals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "party_signals" (
    "id" TEXT NOT NULL,
    "partyId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "sourceType" TEXT NOT NULL,
    "sourceRef" TEXT NOT NULL,
    "featureId" TEXT NOT NULL,
    "magnitude" DOUBLE PRECISION NOT NULL,
    "notes" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "party_signals_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "country_score_snapshots" (
    "id" TEXT NOT NULL,
    "countryId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "mode" TEXT NOT NULL DEFAULT 'A',
    "usScore" DOUBLE PRECISION NOT NULL,
    "chinaScore" DOUBLE PRECISION NOT NULL,
    "israelScore" DOUBLE PRECISION NOT NULL,
    "independentScore" DOUBLE PRECISION NOT NULL,
    "topAlignment" TEXT NOT NULL,
    "explainJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "country_score_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "party_score_snapshots" (
    "id" TEXT NOT NULL,
    "partyId" TEXT NOT NULL,
    "date" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "mode" TEXT NOT NULL DEFAULT 'B',
    "usScore" DOUBLE PRECISION NOT NULL,
    "chinaScore" DOUBLE PRECISION NOT NULL,
    "israelScore" DOUBLE PRECISION NOT NULL,
    "independentScore" DOUBLE PRECISION NOT NULL,
    "topAlignment" TEXT NOT NULL,
    "explainJson" JSONB NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "party_score_snapshots_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "countries_iso2_key" ON "countries"("iso2");

-- CreateIndex
CREATE UNIQUE INDEX "countries_iso3_key" ON "countries"("iso3");

-- CreateIndex
CREATE INDEX "countries_iso3_idx" ON "countries"("iso3");

-- CreateIndex
CREATE INDEX "parties_countryId_idx" ON "parties"("countryId");

-- CreateIndex
CREATE INDEX "power_balance_snapshots_countryId_date_idx" ON "power_balance_snapshots"("countryId", "date");

-- CreateIndex
CREATE UNIQUE INDEX "policy_templates_key_key" ON "policy_templates"("key");

-- CreateIndex
CREATE UNIQUE INDEX "features_key_key" ON "features"("key");

-- CreateIndex
CREATE INDEX "template_weights_templateId_idx" ON "template_weights"("templateId");

-- CreateIndex
CREATE UNIQUE INDEX "template_weights_templateId_featureId_key" ON "template_weights"("templateId", "featureId");

-- CreateIndex
CREATE INDEX "action_signals_countryId_date_idx" ON "action_signals"("countryId", "date");

-- CreateIndex
CREATE INDEX "action_signals_featureId_idx" ON "action_signals"("featureId");

-- CreateIndex
CREATE INDEX "party_signals_partyId_date_idx" ON "party_signals"("partyId", "date");

-- CreateIndex
CREATE INDEX "party_signals_featureId_idx" ON "party_signals"("featureId");

-- CreateIndex
CREATE INDEX "country_score_snapshots_countryId_date_idx" ON "country_score_snapshots"("countryId", "date");

-- CreateIndex
CREATE INDEX "party_score_snapshots_partyId_date_idx" ON "party_score_snapshots"("partyId", "date");

-- AddForeignKey
ALTER TABLE "parties" ADD CONSTRAINT "parties_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "power_balance_snapshots" ADD CONSTRAINT "power_balance_snapshots_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "power_balance_snapshots" ADD CONSTRAINT "power_balance_snapshots_dominantPartyId_fkey" FOREIGN KEY ("dominantPartyId") REFERENCES "parties"("id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "power_balance_snapshots" ADD CONSTRAINT "power_balance_snapshots_weakerPartyId_fkey" FOREIGN KEY ("weakerPartyId") REFERENCES "parties"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "template_weights" ADD CONSTRAINT "template_weights_templateId_fkey" FOREIGN KEY ("templateId") REFERENCES "policy_templates"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "template_weights" ADD CONSTRAINT "template_weights_featureId_fkey" FOREIGN KEY ("featureId") REFERENCES "features"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "action_signals" ADD CONSTRAINT "action_signals_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "action_signals" ADD CONSTRAINT "action_signals_featureId_fkey" FOREIGN KEY ("featureId") REFERENCES "features"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "party_signals" ADD CONSTRAINT "party_signals_partyId_fkey" FOREIGN KEY ("partyId") REFERENCES "parties"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "party_signals" ADD CONSTRAINT "party_signals_featureId_fkey" FOREIGN KEY ("featureId") REFERENCES "features"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "country_score_snapshots" ADD CONSTRAINT "country_score_snapshots_countryId_fkey" FOREIGN KEY ("countryId") REFERENCES "countries"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "party_score_snapshots" ADD CONSTRAINT "party_score_snapshots_partyId_fkey" FOREIGN KEY ("partyId") REFERENCES "parties"("id") ON DELETE CASCADE ON UPDATE CASCADE;
