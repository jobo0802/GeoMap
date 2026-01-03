import { prisma } from '../db/client';
import type { Template } from '@geomap/shared';

export async function getTemplates(): Promise<Template[]> {
  const templates = await prisma.policyTemplate.findMany({
    orderBy: { key: 'asc' }
  });

  return templates.map(t => ({
    id: t.id,
    key: t.key as 'US' | 'CHINA' | 'ISRAEL',
    name: t.name,
    version: t.version,
    description: t.description
  }));
}
