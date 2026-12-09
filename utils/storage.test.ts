import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { ANALYSIS_CRITERIA } from '@/config/analysisCriteria';
import type { ProposalData } from '@/types/proposal';
import {
  clearDraft,
  createSnapshot,
  HISTORY_LIMIT,
  loadCriteria,
  loadDraft,
  loadHistory,
  removeFromHistory,
  saveCriteria,
  saveDraft,
  saveToHistory,
} from '@/utils/storage';

const store = new Map<string, string>();
const fakeLocalStorage = {
  getItem: (key: string) => store.get(key) ?? null,
  setItem: (key: string, value: string) => { store.set(key, value); },
  removeItem: (key: string) => { store.delete(key); },
};

const proposal: ProposalData = {
  unit: 'Vitta Ferraz - Bloco 01 - U-102',
  deliveryDate: '2029-12-30',
  area: '37,52',
  pricePerM2: '6.898,92',
  tableTotal: '258.867,27',
  governmentSubsidies: { mcmv: '', casaPaulista: '' },
  useFgts: false,
  fgtsValue: '',
  series: [{ id: '1', type: 'ATO', startDate: '2026-05', quantity: '1', value: '12.943,36' }],
};

beforeEach(() => {
  store.clear();
  vi.stubGlobal('localStorage', fakeLocalStorage);
});

afterEach(() => {
  vi.unstubAllGlobals();
});

describe('persistência local', () => {
  it('preenche benefícios vazios ao restaurar rascunhos antigos', () => {
    store.set('simulador-proposta:rascunho:v1', JSON.stringify({
      proposal: {
        unit: 'A-101', deliveryDate: '2027-06-15', area: '100', pricePerM2: '1.000', tableTotal: '',
        series: [{ id: '1', type: 'ATO', startDate: '2026-01', quantity: '1', value: '5.000' }],
      },
    }));

    expect(loadDraft()?.proposal.governmentSubsidies).toEqual({ mcmv: '', casaPaulista: '' });
    expect(loadDraft()?.proposal.useFgts).toBe(false);
    expect(loadDraft()?.proposal.fgtsValue).toBe('');
  });

  it('restaura Atv. Contrato e Semestrais como tipos de série válidos', () => {
    const proposalWithNewSeries: ProposalData = {
      ...proposal,
      series: [
        { ...proposal.series[0], type: 'ATV_CONTRATO' },
        { ...proposal.series[0], id: '2', type: 'SEMESTRAIS' },
      ],
    };
    saveDraft({ proposal: proposalWithNewSeries, discount: null, criteria: ANALYSIS_CRITERIA });

    expect(loadDraft()?.proposal).toEqual(proposalWithNewSeries);
  });

  it('restaura rascunho com desconto e critérios', () => {
    const criteria = { ...ANALYSIS_CRITERIA, maxFinancingTermMonths: 24 };
    saveDraft({
      proposal,
      discount: { mode: 'percent', amount: 5, target: 'ALL' },
      criteria,
    });

    const restored = loadDraft();
    expect(restored?.proposal).toEqual(proposal);
    expect(restored?.discount).toEqual({ mode: 'percent', amount: 5, target: 'ALL' });
    expect(restored?.criteria).toEqual(criteria);

    clearDraft();
    expect(loadDraft()).toBeNull();
  });

  it('ignora dados corrompidos ou incompletos', () => {
    store.set('simulador-proposta:rascunho:v1', '{ inválido');
    expect(loadDraft()).toBeNull();

    store.set('simulador-proposta:rascunho:v1', JSON.stringify({ proposal: { unit: 'A' } }));
    expect(loadDraft()).toBeNull();

    store.set('simulador-proposta:criterios:v1', JSON.stringify({ maxFinancingTermMonths: -5 }));
    expect(loadCriteria()).toEqual(ANALYSIS_CRITERIA);

    store.set('simulador-proposta:criterios:v1', JSON.stringify({
      ...ANALYSIS_CRITERIA,
      minMonthlyCapturePercentage: 0,
    }));
    expect(loadCriteria()?.minMonthlyCapturePercentage).toBe(0);
  });

  it('mantém o histórico mais recente primeiro e sem duplicatas', () => {
    const first = createSnapshot({ proposal, discount: null, criteria: ANALYSIS_CRITERIA, id: 'a' });
    const second = createSnapshot({ proposal, discount: null, criteria: ANALYSIS_CRITERIA, id: 'b' });

    let history = saveToHistory(first);
    history = saveToHistory(second);
    history = saveToHistory(second);
    expect(history.map((item) => item.id)).toEqual(['b', 'a']);

    history = saveToHistory(createSnapshot({ proposal, discount: null, criteria: ANALYSIS_CRITERIA, id: 'c' }));
    expect(history).toHaveLength(3);
    expect(removeFromHistory('b').map((item) => item.id)).toEqual(['c', 'a']);
  });

  it('limita o histórico a 20 versões', () => {
    for (let index = 0; index < HISTORY_LIMIT + 5; index += 1) {
      saveToHistory(createSnapshot({ proposal, discount: null, criteria: ANALYSIS_CRITERIA, id: `v${index}` }));
    }
    expect(loadHistory()).toHaveLength(HISTORY_LIMIT);
    expect(loadHistory()[0].id).toBe(`v${HISTORY_LIMIT + 4}`);
  });

  it('salva e lê critérios separadamente', () => {
    const criteria = { ...ANALYSIS_CRITERIA, minMonthlyCapturePercentage: 0.5 };
    saveCriteria(criteria);
    expect(loadCriteria()).toEqual(criteria);
  });
});
