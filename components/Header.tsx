import { Building2, MessageCircle, ShieldCheck } from 'lucide-react';

export function Header() {
  return (
    <header className="border-b border-line bg-canvas/95">
      <div className="mx-auto flex max-w-[1480px] flex-col gap-4 px-5 py-5 sm:flex-row sm:items-center sm:justify-between lg:px-8">
        <div className="flex items-center gap-3">
          <Building2 aria-hidden="true" className="size-6 text-mint" strokeWidth={1.8} />
          <div>
            <p className="font-display text-lg font-semibold tracking-tight text-ink">Proposta</p>
            <p className="text-xs text-secondary">Análise imobiliária</p>
          </div>
        </div>
        <div className="flex items-center gap-4 text-sm text-secondary">
          <a
            href="https://wa.me/5511962657739"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 transition-colors hover:text-mint"
            aria-label="Falar com o corretor no WhatsApp: (11) 96265-7739"
          >
            <MessageCircle aria-hidden="true" className="size-4 text-mint" />
            <span>(11) 96265-7739</span>
          </a>
          <div className="flex items-center gap-2">
            <ShieldCheck aria-hidden="true" className="size-4 text-mint" />
            <span>Sem login, banco de dados ou envio de informações</span>
          </div>
        </div>
      </div>
    </header>
  );
}
