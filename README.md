# Proposta — análise imobiliária

> Documentação completa para reconstruir o projeto: [`docs/DOCUMENTACAO.md`](docs/DOCUMENTACAO.md).

Aplicativo pessoal para montar uma proposta imobiliária, calcular totais e percentuais e validar quatro critérios comerciais configuráveis. Funciona inteiramente no navegador, sem login, backend ou banco de dados: rascunho e critérios ficam no `localStorage` deste navegador. Não há botões de histórico ou exportação na tela nesta versão.

> **Stack:** este projeto foi convertido para Next.js 14 (App Router), React 18, TypeScript e Tailwind — a mesma tecnologia do `vv-frontend` — e continua com deploy próprio. Existe também uma versão como rota `/proposta` no `vv-frontend`, servida pelo build do site.

## Executar localmente

Requisitos: Node.js 20 ou superior.

```bash
npm ci
npm run dev
```

Acesse `http://localhost:3000` (porta padrão do Next.js).

## Verificações

```bash
npm test        # vitest run
npm run build   # next build (gera .next/standalone)
npm run lint    # next lint
```

Os testes cobrem a leitura e formatação de valores em formato brasileiro, o catálogo gerado dos PDFs, o desconto (sem composição, por série e sobre o montante total), a persistência local, as rotinas de exportação JSON/CSV (mantidas para uso futuro) e o exemplo das telas de referência: total de R$ 3.394.201,33, prazo de 44 meses, captação à vista de 5%, captação até habite-se − 1 de 35% e captação mensal de 0,3250% — exemplo que reprova justamente o prazo e a captação mensal.

## Docker

```bash
docker compose up --build -d
```

Acesse `http://localhost:8080` (o compose publica a porta 8080 e a mapeia para a porta 80 do contêiner). Para encerrar:

```bash
docker compose down
```

## Deploy com GitHub e Coolify

1. Envie todos os arquivos, inclusive `package-lock.json`, para um repositório GitHub.
2. No Coolify, crie uma aplicação a partir desse repositório.
3. Selecione **Dockerfile** como método de build (multi-stage: Node 20, build standalone do Next.js).
4. A porta interna do contêiner é **3000**. Não é necessário publicar a porta diretamente quando o proxy do Coolify estiver configurado.
5. Configure o domínio e o HTTPS no Coolify.
6. Faça o deploy. Não há variáveis de ambiente obrigatórias nem serviços de banco de dados.

O `docker-compose.yml` é útil localmente, mas não é obrigatório para o Coolify quando o build por Dockerfile é usado.

## Regras implementadas

### Totais e indicadores

- Total de cada série: quantidade × valor da parcela.
- Total da proposta: soma de todas as séries.
- Valor nominal de tabela: valor total da tabela informado no formulário (ou área privativa × valor/m², se não for informado).
- Diferença nominal: total da proposta − valor nominal de tabela.
- Entrada: valor do ato + valor do sinal.
- Captação à vista: soma das séries de ato ÷ total da proposta.
- Captação até habite-se − 1: pagamentos anteriores ao mês da entrega, exceto financiamento, ÷ total.
- Captação mensal: soma de uma parcela de cada série mensal, sem multiplicar pela quantidade, ÷ total.
- Captação até a entrega / após a entrega: pagamentos até o mês da entrega inclusive (exceto financiamento) e o restante do total.
- Prazo da proposta: meses inclusivos entre o início da **primeira série de qualquer tipo** e a entrega, contando os dois meses. Não é exclusivamente o financiamento; antes era chamado de "prazo de financiamento".

### Critérios de aprovação

| Critério | Cálculo | Limite padrão |
| --- | --- | --- |
| Prazo da proposta | Meses do início da primeira série (qualquer tipo) até a entrega, incluindo os dois meses | Máximo de **18 meses** |
| Captação à vista | Soma de todas as séries de ato ÷ total da proposta | Mínimo de 5% |
| Captação até habite-se − 1 | Pagamentos anteriores ao mês da entrega, exceto financiamento ÷ total | Mínimo de 35% |
| Captação mensal | Soma do valor de uma parcela de cada série mensal, sem multiplicar pela quantidade ÷ total | Mínimo de 0,35% |

Esses números são **premissas de uso pessoal**, não regras emitidas pelas construtoras. Eles podem ser alterados na seção **Critérios usados na análise** da tela e ficam salvos no navegador; após alterar, clique em **Analisar proposta** novamente. Os padrões estão em `config/analysisCriteria.ts`. O `COMPARISON_EPSILON` (0,00001) tolera pequenas diferenças de parcelas já arredondadas em centavos nas comparações de prazo e percentuais; ajuste-o no mesmo arquivo se necessário.

### Catálogo gerado dos PDFs

Os dados vêm da pasta `docs/` e são lidos **uma vez**, na geração do catálogo — não há campo de upload na tela. Para adicionar outro empreendimento, coloque o PDF da tabela em `docs/` e execute:

```bash
python3 scripts/gerar_catalogo.py
```

O script lê todos os `docs/*.pdf` com `pypdf`, reconhece etapa, bloco, unidade, área privativa e valor total, valida a soma das parcelas contra o valor total e reescreve `data/units.json` com um objeto por empreendimento. No PDF do Vitta Ferraz, cada linha de preço impressa vira um registro, preservando literalmente os andares e finais agrupados; não expande faixas em unidades nem afirma disponibilidade. Usa a coluna **PREÇO**, não **AVALIAÇÃO**. O relatório `docs/catalogo-validacao.txt` registra avisos e a contagem de registros. Não é preciso editar código para incluir novos PDFs; basta rodar o script, conferir o relatório e fazer o build.

### Catálogo e preenchimento

- `data/units.json` traz 724 registros em 6 empreendimentos: 658 unidades dos outros PDFs e 66 linhas de preço do PDF do Vitta Ferraz (23 na Torre 1, 22 na Torre 2 e 21 na Torre 3). Essas 66 linhas **não são uma contagem de unidades disponíveis**; o PDF agrupa andares e finais, sem indicar estoque por unidade. O formulário preserva os agrupamentos ao selecionar uma linha da tabela. A data de entrega só é preenchida se o catálogo a informar.
- O campo **Valor total da tabela** aceita o valor informado diretamente, formata os milhares com ponto e as casas decimais com vírgula (ex.: `123.456,00`) e recalcula o valor/m² exibido.
- O botão **D** ao lado da parcela divide o total informado pela quantidade, preenchendo o valor de cada parcela.
- As séries podem ser reordenadas por arraste (alça na coluna "Ordem").

### Análise, desconto e relatório

- O botão **Analisar proposta** valida os dados e gera o diagnóstico com os quatro critérios, justificativas de reprovação e tabela comparativa. No painel de análise há **Imprimir resultado** e **Aplicar desconto**.
- O desconto aceita **percentual (0 a 100%)** ou **valor em R$**, aplicável a todas as séries ou a uma série específica. No modo valor, o montante informado é descontado do **total** selecionado e distribuído proporcionalmente entre as parcelas — não é subtraído de cada parcela. Os valores originais ficam preservados: a tabela mostra badges, a linha de diferença e os botões **Analisar** e **Cancelar simulação**; cancelar restaura a proposta original.
- A impressão gera um relatório em A4 (papel branco) com cabeçalho, identificação do corretor (nome, telefone e Instagram), dados da unidade, condições de pagamento, comparativo financeiro e a informação de **VALIDADE DE 24 HORAS** — data/hora da análise mais 24 horas. O rodapé registra que a proposta está sujeita à aprovação da construtora, a tolerância de arredondamento e os critérios considerados. O diagnóstico (critérios aprovados/reprovados) **não** aparece no PDF; ele permanece apenas na tela.

### Rascunho automático

- A simulação é salva automaticamente no `localStorage` deste navegador, inclusive desconto e critérios. Ao recarregar, o rascunho é restaurado; ao alterar qualquer dado, é preciso analisar novamente.
- **Limpar simulação** apaga o rascunho atual.
- Não há botões de histórico/exportação na interface. `HistoryBar.tsx`, `utils/storage.ts` (histórico) e `utils/export.ts` permanecem no projeto caso você queira reativar isso no futuro.

### Limitações

- A análise é nominal: não há valor presente, equivalência de fluxo, atratividade, GRL, área técnica nem captação na metade da obra. Nenhum valor fictício é usado para esses indicadores.
- A data de entrega e o limite de prazo não vêm dos PDFs em `docs/`, que contêm apenas etapa, bloco, unidade, áreas, valor total, sinal, comissão, parcelas mensais e financiamento previsto (26/01/2027 no Vitta Ferraz). Nenhum valor é inventado: a data fica em branco e deve ser preenchida no formulário; o limite padrão de 18 meses é usado até você alterá-lo na tela. O financiamento previsto é exibido como informação complementar, sem ser confundido com entrega.
- Sem autenticação: nada é salvo no servidor, mas rascunho e critérios ficam no navegador. A URL pública não deve ser tratada como área privada; use `localhost` ou proteja o acesso no proxy.

## Estrutura

```text
app/
├── layout.tsx              # layout mínimo do Next.js
├── page.tsx                # rota principal
├── ProposalApp.tsx         # 'use client': estado, persistência e integração
└── globals.css             # tema, responsividade e estilos de impressão
components/
├── AnalysisPanel.tsx       # Diagnóstico e tabela comparativa
├── CriteriaPanel.tsx       # Limites editáveis na tela
├── DiscountModal.tsx       # Desconto por percentual ou valor
├── Header.tsx
├── HistoryBar.tsx          # Histórico/exportação (não exibido na tela)
├── PaymentSeriesTable.tsx  # Séries, botão D e arraste
├── PrintReport.tsx         # Relatório A4 para PDF
└── UnitDataForm.tsx        # Unidade e valor total da tabela
config/             # Critérios, EPSILON e contato do relatório
data/               # Catálogo gerado de unidades (units.json)
types/              # Tipos TypeScript (inclui catalog.ts)
utils/
├── calculations.ts e calculations.test.ts
├── discount.ts             # Aplicação de desconto
├── export.ts e export.test.ts
├── format.ts               # Formatação e leitura de valores
└── storage.ts e storage.test.ts

docs/                 # PDFs das tabelas de unidades e relatório de validação
scripts/
└── gerar_catalogo.py  # Lê docs/*.pdf, valida e gera data/units.json
```

## Observação de acesso

Sem autenticação, qualquer pessoa com o endereço público poderá abrir o aplicativo. Nenhuma proposta fica salva no servidor, mas o endereço não deve ser tratado como uma área privada.
