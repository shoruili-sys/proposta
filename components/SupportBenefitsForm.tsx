import type { ProposalData } from '@/types/proposal';
import { formatDecimalInput } from '@/utils/format';

type SubsidyProgram = keyof ProposalData['governmentSubsidies'];

interface SupportBenefitsFormProps {
  governmentSubsidies: ProposalData['governmentSubsidies'];
  useFgts: boolean;
  fgtsValue: string;
  onSubsidyChange: (program: SubsidyProgram, value: string) => void;
  onFgtsToggle: (enabled: boolean) => void;
  onFgtsValueChange: (value: string) => void;
}

function CurrencyInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="field-label">
      {label}
      <div className="currency-field">
        <span aria-hidden="true">R$</span>
        <input
          inputMode="decimal"
          value={value}
          onChange={(event) => onChange(formatDecimalInput(event.target.value))}
          onBlur={() => {
            if (value) onChange(formatDecimalInput(value, true));
          }}
          placeholder="0,00"
        />
      </div>
    </label>
  );
}

export function SupportBenefitsForm({
  governmentSubsidies,
  useFgts,
  fgtsValue,
  onSubsidyChange,
  onFgtsToggle,
  onFgtsValueChange,
}: SupportBenefitsFormProps) {
  return (
    <section aria-labelledby="funding-title" className="section-block">
      <div className="section-heading">
        <div>
          <p className="section-kicker">Recursos governamentais</p>
          <h2 id="funding-title" className="section-title">Subsídios e FGTS</h2>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1.4fr)_minmax(240px,0.8fr)]">
        <div>
          <h3 className="analysis-subtitle">Subsídios do governo</h3>
          <div className="grid gap-4 sm:grid-cols-2">
            <CurrencyInput
              label="MCMV · Federal"
              value={governmentSubsidies.mcmv}
              onChange={(value) => onSubsidyChange('mcmv', value)}
            />
            <CurrencyInput
              label="Casa Paulista · Estadual"
              value={governmentSubsidies.casaPaulista}
              onChange={(value) => onSubsidyChange('casaPaulista', value)}
            />
          </div>
        </div>

        <div>
          <h3 className="analysis-subtitle">Uso do FGTS</h3>
          <label className="funding-checkbox">
            <input
              type="checkbox"
              checked={useFgts}
              onChange={(event) => onFgtsToggle(event.target.checked)}
            />
            <span>Utilizar FGTS</span>
          </label>
          {useFgts && (
            <div className="mt-3">
              <CurrencyInput label="Valor do FGTS" value={fgtsValue} onChange={onFgtsValueChange} />
              <p className="field-hint mt-2">O FGTS reduz somente o valor do financiamento.</p>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
