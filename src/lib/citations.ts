import type { CitationRef } from '@/types/brief';

export function groupCitationsBySection(citations: CitationRef[]): Record<string, CitationRef[]> {
  const out: Record<string, CitationRef[]> = {};
  for (const c of citations) {
    (out[c.sectionKey] ??= []).push(c);
  }
  return out;
}

export function groupCitationsByResourceType(citations: CitationRef[]): Record<string, CitationRef[]> {
  const out: Record<string, CitationRef[]> = {};
  for (const c of citations) {
    (out[c.resourceType] ??= []).push(c);
  }
  return out;
}
