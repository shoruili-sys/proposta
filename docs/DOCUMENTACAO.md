# Documentação de reconstrução — Proposta

Este documento permite reconstruir o projeto **Proposta** do zero, ou entender rapidamente onde cada coisa está antes de alterá-lo. Ele descreve o estado publicado: aplicativo independente, com deploy próprio, na mesma tecnologia do `vv-frontend`.

**Referência:** branch `main`, commit `abb2515` ("Adicionado telefone"). Repositório local: `/home/veris/Documentos/simulador/proposta`.

---

## 1. Visão geral

O Proposta é uma ferramenta pessoal para montar uma simulação de proposta imobiliária, calcular totais e percentuais e validar quatro critérios comerciais configuráveis.

Características importantes:

- funciona inteiramente no navegador: **sem login, sem backend e sem banco de dados**;
- rascunho, desconto e critérios ficam no `localStorage` deste navegador;
- uma única rota: `/`;
- o catálogo de unidades é gerado **uma vez** a partir dos PDFs em `docs/`, não há upload em tela;
- há um link de contato do WhatsApp na linha do cabeçalho onde aparecem **Proposta / Análise imobiliária**;
- não há botões de histórico ou exportação na interface — o código existe e foi mantido para uso futuro.

### Stack (idêntica à do `vv-frontend`)

| Item | Versão / escolha |
| --- | --- |
| Framework | Next.js **14.2.15**, App Router |
| Runtime | React **18.3.1** + React DOM **18.3.1** |
| Linguagem | TypeScript **5.5.3**, strict |
| CSS | Tailwind CSS **3.4.19** + PostCSS + Autoprefixer |
| Ícones | `lucide-react` ^0.562.0 |
| Fontes | `@fontsource-variable/inter` e `@fontsource-variable/space-grotesk` ^5.3.0 |
| Testes | Vitest **4.1.12** |
| Lint | ESLint 8 + `eslint-config-next` 14.2.15 |
| Build | `next build` com `output: 'standalone'` |
| Container | Docker multi-stage, `node:20-alpine`, porta **3000** |

O Tailwind continua na versão 3 porque o tema original do simulador foi preservado. O `vv-frontend` usa a configuração dele, mas aqui **não se deve copiar o tema dele**: isso alteraria o visual da ferramenta.

---

## 2. Estrutura de diretórios

```text
proposta/
├── app/
│   ├── layout.tsx          # layout mínimo do Next: html/body, fontes, globals.css, metadata
│   ├── page.tsx            # rota '/' → ProposalApp
│   ├── ProposalApp.tsx     # 'use client': estado, persistência e integração dos painéis
│   └── globals.css         # tema original, responsividade e estilos de impressão (@media print)
├── components/
│   ├── Header.tsx          # cabeçalho original + link do WhatsApp
│   ├── UnitDataForm.tsx    # empreendimento, unidade, área, valor total da tabela
│   ├── PaymentSeriesTable.tsx # séries, botão D e reordenação por arraste
│   ├── CriteriaPanel.tsx   # limites editáveis na tela
│   ├── AnalysisPanel.tsx   # diagnóstico e tabela comparativa
│   ├── DiscountModal.tsx   # desconto por percentual ou valor
│   ├── PrintReport.tsx     # relatório A4 para PDF
│   └── HistoryBar.tsx      # mantido, não exibido
├── config/
│   ├── analysisCriteria.ts # critérios padrão e COMPARISON_EPSILON
│   └── contact.ts          # identificação no relatório impresso
├── data/
│   ├── units.json          # catálogo gerado (6 empreendimentos, 724 registros)
│   └── units.test.ts       # testa o catálogo gerado
├── types/
│   ├── catalog.ts
│   └── proposal.ts
├── utils/
│   ├── calculations.ts / calculations.test.ts
│   ├── discount.ts
│   ├── export.ts / export.test.ts
│   ├── format.ts
│   └── storage.ts / storage.test.ts
├── docs/
│   ├── *.pdf               # tabelas de unidades (fonte do catálogo)
│   ├── catalogo-validacao.txt
│   ├── DOCUMENTACAO.md     # este arquivo
│   ├── analise-imagens.md / leiame.txt / 1.png / 2.png / 3.png
├── scripts/
│   └── gerar_catalogo.py   # lê docs/*.pdf e reescreve data/units.json
├── public/favicon.svg
├── Dockerfile
├── docker-compose.yml
├── package.json / package-lock.json
├── tsconfig.json
├── next.config.mjs
├── tailwind.config.cjs
├── postcss.config.cjs
├── vitest.config.ts
├── .eslintrc.json
├── next-env.d.ts
├── .gitignore / .dockerignore
└── README.md
```

### Papel de cada arquivo de configuração

| Arquivo | Função |
| --- | --- |
| `tsconfig.json` | define o alias `@/*` apontando para a raiz, igual ao `vv-frontend`. |
| `next.config.mjs` | ativa `output: 'standalone'`. |
| `tailwind.config.cjs` | mantém o tema original (`canvas`, `panel`, `mint`, `ink`, fontes Inter/Space Grotesk). |
| `postcss.config.cjs` | usa o plugin `tailwindcss` (versão 3) e `autoprefixer`. |
| `vitest.config.ts` | reproduz o alias `@` para os testes. |
| `.eslintrc.json` | regras do Next.js. |
| `Dockerfile` | build standalone em três estágios; não requer variáveis de ambiente. |

---

## 3. Pré-requisitos

- Node.js **20 ou superior** (o Docker usa `node:20-alpine`); npm vem com o Node.
- Docker, para build/imagem de produção.
- Python 3 + `pypdf`, **somente** se for regenerar o catálogo:

```bash
python3 -m pip install pypdf
```

Não há variáveis de ambiente obrigatórias. O número do WhatsApp e os dados de contato estão no código, não em `.env`.

---

## 4. Comandos do dia a dia

```bash
# Instalar dependências (usa o lockfile)
npm ci

# Desenvolvimento → http://localhost:3000
npm run dev

# Produção local (após build)
npm run build
npm start

# Qualidade
npm run lint
npm test

# Catálogo
python3 scripts/gerar_catalogo.py

# Docker local → http://localhost:8080
docker compose up --build -d
docker compose down
```

Resultado esperado dos testes: **4 arquivos, 22 testes**. O build gera `.next/standalone/server.js`.

---

## 5. Como recriar do zero

A ordem abaixo evita os erros mais comuns.

### 5.1. Estrutura e dependências

1. Crie o diretório do projeto e copie `package.json` + `package-lock.json`.
2. Rode `npm ci` (ou, dentro do Docker, `docker build .`).
3. Crie os arquivos de configuração exatamente como no estado publicado — modelos na seção 7.
4. Coloque o código-fonte nas pastas `app/`, `components/`, `config/`, `data/`, `types/` e `utils/`, mantendo os imports `@/...`.

Se a reconstrução partir da versão antiga em Vite, o mapeamento foi:

```text
src/App.tsx              → app/ProposalApp.tsx  (+ 'use client' e hidratação, ver 5.3)
src/main.tsx             → app/layout.tsx      (somente fontes + globals.css)
src/index.css            → app/globals.css     (conteúdo idêntico, já tem @tailwind)
src/components/*         → components/*
src/config/*             → config/*
src/data/*               → data/*
src/types/*              → types/*
src/utils/*              → utils/*
index.html, vite.config.ts, nginx.conf, dist/ → removidos
```

### 5.2. Layout mínimo do Next

`app/layout.tsx` não deve conter cabeçalho, rodapé, botão flutuante nem paleta do site. Ele apenas importa as fontes e o CSS e define o `<html lang="pt-BR">`:

```tsx
import type { Metadata } from 'next';
import '@fontsource-variable/inter';
import '@fontsource-variable/space-grotesk';
import './globals.css';

export const metadata: Metadata = {
  title: 'Proposta — análise imobiliária',
  description: 'Simulador de proposta imobiliária.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR">
      <body>{children}</body>
    </html>
  );
}
```

`app/page.tsx` apenas renderiza `<ProposalApp />`.

### 5.3. Adaptação obrigatória do componente principal

Em `app/ProposalApp.tsx`:

- primeira linha: `'use client';`;
- o `localStorage` **não pode** ser lido no estado inicial do `useState`, porque o Next pré-renderiza no servidor. O padrão usado é:

```tsx
const [proposal, setProposal] = useState<ProposalData>(emptyProposal);
const [discount, setDiscount] = useState<Discount | null>(null);
const [criteria, setCriteria] = useState<AnalysisCriteria>({ ...ANALYSIS_CRITERIA });
const [hydrated, setHydrated] = useState(false);

useEffect(() => {
  const snapshot = loadDraft();
  if (snapshot) {
    setProposal(snapshot.proposal);
    setDiscount(snapshot.discount);
    setCriteria({ ...ANALYSIS_CRITERIA, ...snapshot.criteria });
    setFormKey((key) => key + 1);
  } else {
    const savedCriteria = loadCriteria();
    if (savedCriteria) setCriteria(savedCriteria);
  }
  setHydrated(true);
}, []);

useEffect(() => {
  if (!hydrated) return;
  saveDraft({ proposal, discount, criteria });
}, [proposal, discount, criteria, hydrated]);

useEffect(() => {
  if (!hydrated) return;
  saveCriteria(criteria);
}, [criteria, hydrated]);
```

Sem isso há divergência de hidratação e risco de apagar o rascunho salvo. Todo o restante do arquivo permanece como na versão original.

### 5.4. Catálogo

1. Coloque os PDFs em `docs/`: `Unidades_Vitta.pdf`, `arte_campo_limpo.pdf`, `flow.pdf`, `sense.pdf`, `urban.pdf`, `vila_marina.pdf`.
2. Rode `python3 scripts/gerar_catalogo.py`.
3. Confira `data/units.json` e `docs/catalogo-validacao.txt`.

Estado atual: **6 empreendimentos, 724 registros e 75 avisos**: 658 unidades nos outros PDFs e 66 linhas de preço do Vitta Ferraz (23 na Torre 1, 22 na Torre 2 e 21 na Torre 3). O PDF do Vitta agrupa andares e finais; cada linha é mantida como impressa, sem expandir combinações nem indicar disponibilidade de unidades. O valor vem da coluna PREÇO, não AVALIAÇÃO. Os avisos são divergências entre valor total e soma das parcelas; não impedem o uso. O script **não inventa data de entrega**: os PDFs informam apenas financiamento previsto.

### 5.5. Validação final

```bash
npm test          # 22 testes
npm run lint      # sem avisos/erros
npm run build     # rota '/' estática, standalone
docker build -t proposta-next .
docker run -p 3101:3000 proposta-next
curl -I http://localhost:3101/    # HTTP 200
```

---

## 6. Regras de negócio e onde alterá-las

| Necessidade | Arquivo |
| --- | --- |
| Critérios padrão (prazo 18 meses; à vista 5%; até habite-se − 1: 35%; mensal 0,35%) | `config/analysisCriteria.ts` |
| Tolerância de comparação (`COMPARISON_EPSILON = 0,00001`) | `config/analysisCriteria.ts` |
| Nome, telefone e Instagram no PDF | `config/contact.ts` |
| Número do WhatsApp no cabeçalho | `components/Header.tsx` (`href="https://wa.me/5511962657739"`) |
| Totais, captações e diagnóstico | `utils/calculations.ts` |
| Desconto sem composição, sobre o montante total | `utils/discount.ts` |
| Máscara pt-BR (`123.456,00`) e leitura de valores | `utils/format.ts` |
| Rascunho, critérios e histórico | `utils/storage.ts` |
| Relatório A4 / PDF | `components/PrintReport.tsx` |
| Tema e estilos de impressão | `app/globals.css` |

Resumo das regras implementadas:

- total da série = quantidade × valor da parcela; total da proposta = soma das séries;
- valor nominal de tabela = campo informado, ou área × valor/m²;
- diferença nominal = total da proposta − valor da tabela;
- captação à vista = séries de ato ÷ total;
- captação até habite-se − 1 = pagamentos anteriores ao mês da entrega, exceto financiamento, ÷ total;
- captação mensal = uma parcela de cada série mensal, sem multiplicar pela quantidade, ÷ total;
- prazo da proposta = meses inclusivos entre o início da **primeira série de qualquer tipo** e a entrega;
- desconto por valor é descontado do **total** e distribuído proporcionalmente, nunca de cada parcela;
- a proposta original nunca é mutacionada pela simulação de desconto;
- o diagnóstico aparece apenas na tela — **nunca** no PDF;
- alterar qualquer dado ou critério invalida a análise anterior;
- o PDF traz validade de 24 horas e aviso de aprovação pela construtora.

---

## 7. Modelos dos arquivos de configuração

Copie estes conteúdos exatamente como estão se precisar reconstruir o repositório.

### `package.json`

```json
{
  "name": "analisador-propostas-imobiliarias",
  "private": true,
  "version": "1.0.0",
  "scripts": {
    "dev": "next dev",
    "build": "next build",
    "start": "next start -p 3000",
    "lint": "next lint",
    "test": "vitest run"
  },
  "dependencies": {
    "@fontsource-variable/inter": "^5.3.0",
    "@fontsource-variable/space-grotesk": "^5.3.0",
    "lucide-react": "^0.562.0",
    "next": "14.2.15",
    "react": "18.3.1",
    "react-dom": "18.3.1"
  },
  "devDependencies": {
    "@types/node": "20.14.10",
    "@types/react": "18.3.3",
    "@types/react-dom": "^18.3.7",
    "autoprefixer": "^10.4.23",
    "eslint": "^8.0.0",
    "eslint-config-next": "14.2.15",
    "postcss": "^8.5.6",
    "tailwindcss": "^3.4.19",
    "typescript": "5.5.3",
    "vitest": "^4.1.12"
  }
}
```

### `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["dom", "dom.iterable", "esnext"],
    "allowJs": true,
    "skipLibCheck": true,
    "strict": true,
    "noEmit": true,
    "esModuleInterop": true,
    "module": "esnext",
    "moduleResolution": "bundler",
    "resolveJsonModule": true,
    "isolatedModules": true,
    "jsx": "preserve",
    "incremental": true,
    "baseUrl": ".",
    "plugins": [{ "name": "next" }],
    "paths": { "@/*": ["./*"] }
  },
  "include": ["next-env.d.ts", "**/*.ts", "**/*.tsx", ".next/types/**/*.ts"],
  "exclude": ["node_modules"]
}
```

### `next.config.mjs`

```js
/** @type {import('next').NextConfig} */
const nextConfig = {
  output: 'standalone',
};

export default nextConfig;
```

### `postcss.config.cjs`

```js
module.exports = {
  plugins: {
    tailwindcss: {},
    autoprefixer: {},
  },
};
```

### `vitest.config.ts`

```ts
import path from 'node:path';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  resolve: {
    alias: {
      '@': path.resolve(process.cwd(), '.'),
    },
  },
  test: {
    environment: 'node',
    include: ['**/*.test.ts'],
  },
});
```

### `.eslintrc.json`

```json
{
  "extends": [
    "next/core-web-vitals",
    "next/typescript"
  ]
}
```

### `.gitignore`

```text
node_modules
.next
out
.env
.env.local
.DS_Store
*.log
```

### `.dockerignore`

```text
node_modules
.next
out
.env
.env.local
.git
.DS_Store
*.log
*.md
```

> Atenção: `.dockerignore` ignora `*.md`, mas isso afeta apenas o contexto do Docker. Os `.md` continuam versionados no Git.

### `docker-compose.yml`

```yaml
services:
  app:
    build: .
    ports:
      - "8080:3000"
    restart: unless-stopped
```

### `Dockerfile`

```dockerfile
# ============================================
# Stage 1: Dependencies Installation Stage
# ============================================
FROM node:20-alpine AS deps
WORKDIR /app

# Força development aqui pra garantir que devDependencies (typescript, etc.)
# sejam instaladas mesmo se o Coolify injetar NODE_ENV=production em build-time
ENV NODE_ENV=development

COPY package.json package-lock.json* ./
RUN npm ci --no-audit --no-fund

# ============================================
# Stage 2: Build Next.js application in standalone mode
# ============================================
FROM node:20-alpine AS builder
WORKDIR /app

COPY --from=deps /app/node_modules ./node_modules
COPY . .

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1

RUN npm run build

# ============================================
# Stage 3: Run Next.js application
# ============================================
FROM node:20-alpine AS runner
WORKDIR /app

ENV NODE_ENV=production
ENV NEXT_TELEMETRY_DISABLED=1
ENV PORT=3000
ENV HOSTNAME="0.0.0.0"

# Copia assets públicos
COPY --from=builder --chown=node:node /app/public ./public

# Permissão correta pro cache de prerender
RUN mkdir .next
RUN chown node:node .next

# Output standalone reduz drasticamente o tamanho da imagem
COPY --from=builder --chown=node:node /app/.next/standalone ./
COPY --from=builder --chown=node:node /app/.next/static ./.next/static

# Usuário "node" já vem pronto na imagem oficial — não precisa criar na mão
USER node

EXPOSE 3000
CMD ["node", "server.js"]
```

### `tailwind.config.cjs`

```js
/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: ["class"],
  content: ['./app/**/*.{js,ts,jsx,tsx}', './components/**/*.{js,ts,jsx,tsx}'],
  theme: {
    extend: {
      fontFamily: {
        sans: ['Inter Variable', 'sans-serif'],
        display: ['Space Grotesk Variable', 'sans-serif'],
      },
      colors: {
        canvas: "oklch(var(--canvas) / <alpha-value>)",
        panel: "oklch(var(--panel) / <alpha-value>)",
        elevated: "oklch(var(--elevated) / <alpha-value>)",
        ink: "oklch(var(--ink) / <alpha-value>)",
        secondary: "oklch(var(--secondary-text) / <alpha-value>)",
        line: "oklch(var(--line) / <alpha-value>)",
        mint: "oklch(var(--mint) / <alpha-value>)",
        warning: "oklch(var(--warning) / <alpha-value>)",
        border: "hsl(var(--border))",
        input: "hsl(var(--input))",
        ring: "hsl(var(--ring))",
        background: "hsl(var(--background))",
        foreground: "hsl(var(--foreground))",
        primary: {
          DEFAULT: "hsl(var(--primary))",
          foreground: "hsl(var(--primary-foreground))",
        },
        secondary: {
          DEFAULT: "hsl(var(--secondary))",
          foreground: "hsl(var(--secondary-foreground))",
        },
        destructive: {
          DEFAULT: "hsl(var(--destructive) / <alpha-value>)",
          foreground: "hsl(var(--destructive-foreground) / <alpha-value>)",
        },
        muted: {
          DEFAULT: "hsl(var(--muted))",
          foreground: "hsl(var(--muted-foreground))",
        },
        accent: {
          DEFAULT: "hsl(var(--accent))",
          foreground: "hsl(var(--accent-foreground))",
        },
        popover: {
          DEFAULT: "hsl(var(--popover))",
          foreground: "hsl(var(--popover-foreground))",
        },
        card: {
          DEFAULT: "hsl(var(--card))",
          foreground: "hsl(var(--card-foreground))",
        },
        sidebar: {
          DEFAULT: "hsl(var(--sidebar-background))",
          foreground: "hsl(var(--sidebar-foreground))",
          primary: "hsl(var(--sidebar-primary))",
          "primary-foreground": "hsl(var(--sidebar-primary-foreground))",
          accent: "hsl(var(--sidebar-accent))",
          "accent-foreground": "hsl(var(--sidebar-accent-foreground))",
          border: "hsl(var(--sidebar-border))",
          ring: "hsl(var(--sidebar-ring))",
        },
      },
      borderRadius: {
        xl: "calc(var(--radius) + 4px)",
        lg: "var(--radius)",
        md: "calc(var(--radius) - 2px)",
        sm: "calc(var(--radius) - 4px)",
        xs: "calc(var(--radius) - 6px)",
      },
      boxShadow: {
        xs: "0 1px 2px 0 rgb(0 0 0 / 0.05)",
      },
      keyframes: {
        "accordion-down": {
          from: { height: "0" },
          to: { height: "var(--radix-accordion-content-height)" },
        },
        "accordion-up": {
          from: { height: "var(--radix-accordion-content-height)" },
          to: { height: "0" },
        },
        "caret-blink": {
          "0%,70%,100%": { opacity: "1" },
          "20%,50%": { opacity: "0" },
        },
      },
      animation: {
        "accordion-down": "accordion-down 0.2s ease-out",
        "accordion-up": "accordion-up 0.2s ease-out",
        "caret-blink": "caret-blink 1.25s ease-out infinite",
      },
    },
  },
  plugins: [],
}
```

---

## 8. Deploy

No Coolify:

1. aponte a aplicação para este repositório;
2. selecione **Dockerfile** como método de build;
3. use a porta interna **3000**;
4. configure domínio e HTTPS;
5. não há variáveis de ambiente obrigatórias.

O `docker-compose.yml` é apenas para uso local (publica 8080 → 3000).

A rota é estática: não há chamadas a Strapi, banco ou API externa no build. Isso difere do `vv-frontend`, cujo build registra avisos de conexão com Strapi.

---

## 9. Checklist antes de publicar

```text
[ ] npm ci termina sem erro
[ ] npm test → 4 arquivos / 22 testes
[ ] npm run lint → sem avisos
[ ] npm run build → rota '/' gerada como estática
[ ] python3 scripts/gerar_catalogo.py → 6 empreendimentos / 724 registros / 75 avisos
[ ] curl / retorna HTTP 200
[ ] Texto "Proposta" e "Análise imobiliária" presentes no HTML
[ ] Link https://wa.me/5511962657739 presente no HTML
[ ] Cabeçalho/rodapé do vv-frontend e paleta dourada NÃO presentes
```

---

## 10. Solução de problemas

| Sintoma | Causa provável | Ação |
| --- | --- | --- |
| Aviso de hidratação ou rascunho apagado ao recarregar | `localStorage` lido no `useState` | use o padrão da seção 5.3. |
| `next build` falha com erro de dependência | lockfile dessincronizado | rode `npm install --package-lock-only` com Node 20 e depois `npm ci`. |
| `pypdf não encontrado` ao gerar catálogo | biblioteca ausente | `python3 -m pip install pypdf`. |
| Visual diferente do esperado | tema do `vv-frontend` copiado para cá | restaure `app/globals.css` e `tailwind.config.cjs` deste projeto. |
| Página em branco após build | `.next` stale | apague `.next` e rode `npm run build` novamente. |
| Botão de WhatsApp sumiu | link removido do cabeçalho | verifique `components/Header.tsx`. |

---

## 11. Decisões que não devem ser revertidas

1. **Tecnologia:** Next.js 14 + React 18 + Tailwind, igual ao `vv-frontend`. O projeto é independente, com deploy próprio.
2. **Visual:** o cabeçalho original da ferramenta, o rodapé original e o tema escuro com `mint` foram preservados. Não adicionar cabeçalho/rodapé do site, paleta dourada, largura de 1200px nem botão flutuante de WhatsApp — isso foi pedido explicitamente como "modificação desnecessária".
3. **Contato:** o WhatsApp fica na mesma linha de **Proposta / Análise imobiliária**, com o número visível `(11) 96265-7739`.
4. **Catálogo:** derivado dos PDFs, lido uma única vez; nunca inventar data de entrega.
5. **Rascunho:** apenas no navegador, carregado após a hidratação.
6. **PDF:** sem diagnóstico; com contato, critérios considerados, validade de 24 horas e aprovação pela construtora.
7. **Histórico/exportação:** código mantido, fora da interface.

A versão antiga em `/proposta` dentro do `vv-frontend` é separada. A manutenção atual deve ser feita neste repositório.

---

## 12. Resumo em uma frase

> PDFs em `docs/` → `scripts/gerar_catalogo.py` → `data/units.json` → `ProposalApp.tsx` (cliente, com rascunho no navegador) → `next build` standalone → Docker `node:20-alpine` na porta 3000 → link de WhatsApp no cabeçalho original.
