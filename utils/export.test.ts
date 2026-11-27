import { describe, expect, it } from 'vitest';
import { ANALYSIS_CRITERIA } from '@/config/analysisCriteria';
import type { ProposalData } from '@/types/proposal';
import { analyzeProposal, calculateMetrics } from '@/utils/calculations';
import { buildCsvExport, buildJsonExport, safeFilename } from '@/utils/export';

const proposal: ProposalData = {
  unit: 'A-101',
  deliveryDate: '2027-06-15',
  area: '100',
  pricePerM2: '1.000',
  tableTotal: '',
  series: [{ id: '1', type: 'ATO', startDate: '2026-01', quantity: '1', value: '5.000' }],
};

const payload = () => {
  const metrics = calculateMetrics(proposal);
  return {
    proposal,
    series: proposal.series,
    metrics,
    result: analyzeProposal(proposal),
    criteria: ANALYSIS_CRITERIA,
    discount: null,
    analyzedAt: new Date('2026-11-27T12:00:00.000Z'),
  };
};

describe('exportação para auditoria', () => {
  it('inclui proposta, critérios e resultado no JSON', () => {
    const parsed = JSON.parse(buildJsonExport(payload())) as Record<string, unknown>;
    expect(parsed.proposta).toEqual(proposal);
    expect(parsed.criterios).toEqual(ANALYSIS_CRITERIA);
    expect(parsed.metricas).toMatchObject({ proposalTermMonths: 18 });
    expect(parsed.analisadoEm).toBe('2026-11-27T12:00:00.000Z');
  });

  it('gera CSV com BOM, critérios e séries', () => {
    const csv = buildCsvExport(payload());
    expect(csv.startsWith('\uFEFF')).toBe(true);
    expect(csv).toContain('"Prazo da proposta";"18 meses";"18 meses"');
    expect(csv).toContain('"ATO";"01/2026";"1"');
    expect(csv).toContain('"Captação à vista"');
  });

  it('neutraliza fórmulas e normaliza nomes de arquivo', () => {
    const malicious = { ...proposal, unit: '=cmd|calc' };
    const csv = buildCsvExport({ ...payload(), proposal: malicious });
    expect(csv).toContain('"\'=cmd|calc"');
    expect(safeFilename('Vitta Ferraz - Bloco 01 - U-102')).toBe('vitta-ferraz-bloco-01-u-102');
  });
});
