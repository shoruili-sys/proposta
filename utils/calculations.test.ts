import { describe, expect, it } from 'vitest';
import { ANALYSIS_CRITERIA } from '@/config/analysisCriteria';
import type { PaymentSeries, ProposalData } from '@/types/proposal';
import { analyzeProposal, calculateMetrics, validateProposal } from '@/utils/calculations';
import { applyDiscount, applyGovernmentSubsidies, getDiscountValue, getTotal } from '@/utils/discount';
import { formatDecimalInput, monthsInclusive, parseNumericInput } from '@/utils/format';

const series = (
  id: string,
  type: PaymentSeries['type'],
  startDate: string,
  quantity: string,
  value: string,
): PaymentSeries => ({ id, type, startDate, quantity, value });

const referenceProposal: ProposalData = {
  unit: 'U-0101',
  deliveryDate: '2029-12-30',
  area: '273,56',
  pricePerM2: '12.407,52',
  tableTotal: '',
  governmentSubsidies: { mcmv: '', casaPaulista: '' },
  useFgts: false,
  fgtsValue: '',
  series: [
    series('1', 'ATO', '2026-05', '1', '169.710,07'),
    series('2', 'SINAL', '2026-06', '2', '135.768,05'),
    series('3', 'MENSAIS', '2026-08', '40', '11.031,15'),
    series('4', 'ANUAIS', '2027-05', '3', '101.826,04'),
    series('5', 'CHAVES', '2029-12', '1', '169.710,07'),
    series('6', 'FINANCIAMENTO', '2030-01', '1', '2.036.520,97'),
  ],
};

describe('leitura de valores brasileiros', () => {
  it('aceita formatos com e sem separador de milhar', () => {
    expect(parseNumericInput('12.407,52')).toBe(12407.52);
    expect(parseNumericInput('169710.07')).toBe(169710.07);
    expect(parseNumericInput('R$ 2.036.520,97')).toBe(2036520.97);
    expect(parseNumericInput('')).toBe(0);
  });

  it('calcula o prazo incluindo os meses inicial e final', () => {
    expect(monthsInclusive('2026-05', '2029-12')).toBe(44);
  });

  it('formata milhares com ponto e decimais com vírgula', () => {
    expect(formatDecimalInput('123456,00')).toBe('123.456,00');
    expect(formatDecimalInput('1234567')).toBe('1.234.567');
    expect(formatDecimalInput('123456,5')).toBe('123.456,5');
    expect(formatDecimalInput('123456,5', true)).toBe('123.456,50');
    expect(formatDecimalInput('258867.27', true)).toBe('258.867,27');
    expect(parseNumericInput(formatDecimalInput('123456,00'))).toBeCloseTo(123456, 2);
  });
});

describe('exemplo das telas de referência', () => {
  it('reproduz os totais e percentuais principais', () => {
    const metrics = calculateMetrics(referenceProposal);
    expect(metrics.totalValue).toBeCloseTo(3394201.33, 2);
    expect(metrics.cashCapturePercentage).toBeCloseTo(5, 4);
    expect(metrics.preDeliveryCapturePercentage).toBeCloseTo(35, 4);
    expect(metrics.captureUntilDeliveryPercentage).toBeCloseTo(40, 4);
    expect(metrics.captureAfterDeliveryPercentage).toBeCloseTo(60, 4);
    expect(metrics.monthlyCapturePercentage).toBeCloseTo(0.325, 6);
    expect(metrics.proposalTermMonths).toBe(44);
  });

  it('reprova somente prazo e captação mensal', () => {
    const result = analyzeProposal(referenceProposal);
    expect(result.approved).toBe(false);
    expect(result.criteria.filter((criterion) => !criterion.passed).map((criterion) => criterion.id))
      .toEqual(['proposalTerm', 'monthlyCapture']);
  });

  it('usa os limites configurados em vez dos padrões', () => {
    const result = analyzeProposal(referenceProposal, {
      ...ANALYSIS_CRITERIA,
      maxFinancingTermMonths: 60,
      minMonthlyCapturePercentage: 0.3,
    });
    expect(result.approved).toBe(true);
  });
});

describe('aprovação e validação', () => {
  it('abate subsídios do total e FGTS somente do financiamento', () => {
    const proposal: ProposalData = {
      ...referenceProposal,
      governmentSubsidies: { mcmv: '10.000', casaPaulista: '5.000' },
      useFgts: true,
      fgtsValue: '14.000',
      series: [series('1', 'FINANCIAMENTO', '2027-07', '1', '194.000')],
    };

    const metrics = calculateMetrics(proposal);
    expect(metrics.seriesTotalValue).toBeCloseTo(194000, 2);
    expect(metrics.subsidyValue).toBeCloseTo(15000, 2);
    expect(metrics.totalValue).toBeCloseTo(179000, 2);
    expect(metrics.financingValue).toBeCloseTo(194000, 2);
    expect(metrics.fgtsValue).toBeCloseTo(14000, 2);
    expect(metrics.netFinancingValue).toBeCloseTo(180000, 2);
  });

  it('impede subsídios e FGTS superiores aos valores que abatam', () => {
    const proposal: ProposalData = {
      ...referenceProposal,
      governmentSubsidies: { mcmv: '200.000', casaPaulista: '' },
      useFgts: true,
      fgtsValue: '195.000',
      series: [series('1', 'FINANCIAMENTO', '2027-07', '1', '194.000')],
    };

    const errors = validateProposal(proposal);
    expect(errors).toContain('O total dos subsídios não pode exceder o total das parcelas mensais.');
    expect(errors).toContain('O valor do FGTS não pode exceder o total do financiamento.');
  });

  it('conta Atv. Contrato como entrada à vista sem contar Semestrais como mensais', () => {
    const proposal: ProposalData = {
      unit: 'A-101',
      deliveryDate: '2027-06-15',
      area: '100',
      pricePerM2: '1.000',
      tableTotal: '',
      governmentSubsidies: { mcmv: '', casaPaulista: '' },
      useFgts: false,
      fgtsValue: '',
      series: [
        series('1', 'ATV_CONTRATO', '2026-01', '1', '2.000'),
        series('2', 'SEMESTRAIS', '2026-07', '2', '1.000'),
        series('3', 'MENSAIS', '2026-02', '6', '500'),
      ],
    };

    const metrics = calculateMetrics(proposal);
    expect(metrics.totalValue).toBeCloseTo(7000, 2);
    expect(metrics.cashCapturePercentage).toBeCloseTo((2000 / 7000) * 100, 4);
    expect(metrics.entryPercentage).toBeCloseTo((2000 / 7000) * 100, 4);
    expect(metrics.monthlyCapturePercentage).toBeCloseTo((500 / 7000) * 100, 4);
  });

  it('aprova uma proposta que atende aos quatro critérios', () => {
    const proposal: ProposalData = {
      unit: 'A-101',
      deliveryDate: '2027-06-15',
      area: '100',
      pricePerM2: '1.000',
      tableTotal: '',
      governmentSubsidies: { mcmv: '', casaPaulista: '' },
      useFgts: false,
      fgtsValue: '',
      series: [
        series('1', 'ATO', '2026-01', '1', '5.000'),
        series('2', 'SINAL', '2026-02', '1', '10.000'),
        series('3', 'MENSAIS', '2026-03', '15', '1.000'),
        series('4', 'CHAVES', '2027-06', '1', '10.000'),
        series('5', 'FINANCIAMENTO', '2027-07', '1', '40.000'),
      ],
    };
    const result = analyzeProposal(proposal);
    expect(validateProposal(proposal)).toEqual([]);
    expect(result.approved).toBe(true);
    expect(result.reasons).toEqual([]);
  });

  it('bloqueia análise incompleta e pagamentos não financiados após a entrega', () => {
    const empty: ProposalData = {
      unit: '', deliveryDate: '', area: '', pricePerM2: '', tableTotal: '', series: [],
      governmentSubsidies: { mcmv: '', casaPaulista: '' }, useFgts: false, fgtsValue: '',
    };
    expect(validateProposal(empty).length).toBeGreaterThan(0);

    const invalid = {
      ...referenceProposal,
      series: [series('1', 'CHAVES', '2030-01', '1', '10.000')],
    };
    expect(validateProposal(invalid)).toContain('Somente o financiamento pode começar após o mês de entrega.');
  });
});

describe('subsídios governamentais', () => {
  it('reduz proporcionalmente o valor das parcelas mensais', () => {
    const monthly = [
      series('1', 'MENSAIS', '2026-01', '2', '2.000'),
      series('2', 'MENSAIS', '2026-03', '2', '1.000'),
    ];

    const subsidized = applyGovernmentSubsidies(monthly, 3000);

    expect(subsidized.map((item) => item.value)).toEqual(['1000,00', '500,00']);
    expect(getTotal(subsidized)).toBeCloseTo(3000, 2);
    expect(monthly.map((item) => item.value)).toEqual(['2.000', '1.000']);
  });
});

describe('simulação de desconto', () => {
  const original = [
    series('1', 'ATO', '2026-01', '1', '5.000'),
    series('2', 'SINAL', '2026-02', '1', '10.000'),
  ];

  it('aplica percentual a todas as séries sem alterar as originais', () => {
    const discounted = applyDiscount(original, { mode: 'percent', amount: 10, target: 'ALL' }, original);
    expect(discounted.map((item) => item.value)).toEqual(['4500,00', '9000,00']);
    expect(original[0].value).toBe('5.000');
    expect(getDiscountValue(original, { mode: 'percent', amount: 10, target: 'ALL' })).toBeCloseTo(1500, 2);
  });

  it('aplica valor em reais somente à série escolhida', () => {
    const discount = { mode: 'value' as const, amount: 100, target: 'SINAL' as const };
    const discounted = applyDiscount(original, discount, original);
    expect(discounted[0].value).toBe('5.000');
    expect(discounted[1].value).toBe('9900,00');
    expect(getDiscountValue(original, discount)).toBeCloseTo(100, 2);
  });

  it('aplica o valor sobre o montante geral, distribuindo entre as parcelas', () => {
    const monthly = [series('3', 'MENSAIS', '2026-03', '4', '1.000')];
    const discount = { mode: 'value' as const, amount: 1000, target: 'ALL' as const };
    const discounted = applyDiscount(monthly, discount, monthly);
    expect(discounted[0].value).toBe('750,00');
    expect(getDiscountValue(monthly, discount)).toBeCloseTo(1000, 2);
    expect(getTotal(discounted)).toBeCloseTo(3000, 2);
  });

  it('não compõe descontos ao reaplicar sobre já descontadas', () => {
    const discount = { mode: 'percent' as const, amount: 10, target: 'ALL' as const };
    const once = applyDiscount(original, discount, original);
    const twice = applyDiscount(once, discount, original);
    expect(twice.map((item) => item.value)).toEqual(once.map((item) => item.value));
  });
});
