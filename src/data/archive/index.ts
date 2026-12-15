import type { ArchiveDocument } from '../../types/archive';
import { ALMANAC_A } from './almanacA';
import { ALMANAC_B } from './almanacB';
import { CASE_DOSSIERS, SEALED_DOCUMENTS } from './dossiers';

export const ALMANAC_VOLUMES: ArchiveDocument[] = [...ALMANAC_A, ...ALMANAC_B];
export { CASE_DOSSIERS, SEALED_DOCUMENTS };

export const ARCHIVE_DOCUMENTS: ArchiveDocument[] = [
  ...ALMANAC_VOLUMES,
  ...CASE_DOSSIERS,
  ...SEALED_DOCUMENTS,
];

export const ARCHIVE_BY_ID: Record<string, ArchiveDocument> = Object.fromEntries(
  ARCHIVE_DOCUMENTS.map((doc) => [doc.id, doc])
);

export function getArchiveDocument(id: string): ArchiveDocument | undefined {
  return ARCHIVE_BY_ID[id];
}

export function getCaseDossier(caseId: string): ArchiveDocument | undefined {
  return CASE_DOSSIERS.find((d) => d.caseId === caseId);
}

export function getSealedDocumentsForCase(caseId: string): ArchiveDocument[] {
  return SEALED_DOCUMENTS.filter((d) => d.caseId === caseId);
}
