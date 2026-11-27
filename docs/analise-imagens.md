# Análise das imagens do simulador de proposta

Fonte: `1.png`, `2.png` e `3.png` (1366×768) — capturas do sistema **Anapro/Planik**, página `proposta_analyse_super.aspx` (URL: `planik.anapro.com.br/anapro/proposta_analyse_super.aspx?un_codigo=4063196...`).

Unidade analisada: **Core Klabin — U-0101**, entrega em 30/12/2029 (37 meses), tipologia "Tipo", área privativa total de **273,56 m²**. Vagas: 203, 236, 237. Depósito(s): 83. Destino: APTO. Tabela de venda **#12610593**, válida de 01/11/2026 a 30/11/2026.

---

## 1. Imagem 1 — estado inicial (modal de desconto aberto)

A tela mostra a proposta do cliente já preenchida e, sobreposto a ela, um **modal de desconto** com o fundo escurecido.

### Tabela de séries (valores identificados)

| Série | Início | Valor | Qtd | Period. | Após Hab. | Total | % | % parcela |
|---|---:|---:|---:|---:|---|---:|---:|---:|
| Ato | 11/2026 | 176.872,73 | 1 | 1 | Não | 176.872,73 | 5,00% | 5,00% |
| Sinal | 12/2026 | 141.498,18 | 2 | 1 | Não | 282.996,36 | 8,00% | 4,00% |
| Mensais | 02/2027 | 13.935,43 | 33 | 1 | Não | 459.869,19 | 13,00% | 0,39% |
| Anuais | 11/2027 | 106.123,64 | 3 | 12 | Não | 318.370,92 | 9,00% | 3,00% |
| Chaves | 12/2029 | 176.872,73 | 1 | 1 | Não | 176.872,73 | 5,00% | 5,00% |
| Unica | 12/2029 | 35.374,55 | 1 | 1 | Não | 35.374,55 | 1,00% | 1,00% |
| Financiamento | 01/2030 | 2.087.098,11 | 1 | 1 | Não | 2.087.098,11 | 59,00% | 59,00% |

**Total identificado: R$ 3.537.454,59.**

### Painel lateral "Critério"

Cabeçalho: `Critério | Tabela | Proposta | Limite | Tolerância`. Linhas: Prazo de financiamento, % de captação a vista, % de captação até habite-se - 1, Proposta AV, Tabela AV, Resultado, % de captação mensal, Intercalação de parcelas, Equivalência de fluxo ("veja fluxo") e "Dif. – Início da perda". Na imagem 1, todas as colunas de valores estão com `–` (vazias).

### Modal de desconto

Texto exibido:

> Utilize essa ferramenta para aplicar um desconto na condição de pagamento proposta pelo cliente.

Campos:

- `Qual percentual você deseja conceder de desconto?` — campo de texto vazio seguido de `%`.
- `Deseja aplicar o desconto em qual série?` — dropdown **aberto**, com as opções: `--Todas--` (destacada em azul), `ATO`, `SINAL`, `MENSAIS`, `ANUAIS`, `CHAVES`, `UNICA`, `FINANCIAMENTO`.
- Botão: **`Aplicar desconto`**.
- Rodapé (parcialmente cortado): "O desconto será aplicado, mas a concretização da proposta estará su… com o seu perfil configurado pelo administrador do Anapro."

**Interpretação:** a imagem 1 é o estado inicial do fluxo — o modal foi aberto e aguarda o preenchimento do percentual e da série. Ainda não houve aplicação.

---

## 2. Resultado do clique no botão "Desconto"

### Etapa intermediária (imagem 2)

O modal não está mais presente. Na barra de opções da proposta do cliente (`Igual tabela | À vista | Adicionar série | Desconto`), o botão **Desconto** aparece com fundo escuro (selecionado), mas **nenhuma alteração de valor é visível**: não há linha de diferença nem botões de simulação. É o estado em que o botão foi acionado, mas a simulação ainda não foi confirmada.

### Resultado final (imagem 3)

Após a confirmação do desconto (com percentual **0%**, conforme o resultado), a tela passa a exibir:

- Novo botão **`Analisar`** (azul).
- Novo botão **`Cancelar simulação`** (vermelho).
- Nova linha: **`Diferença: R$ 0,00`**.
- O total **`R$ 3.537.454,59`** passa a aparecer **duplicado** (no rodapé da tabela da proposta e ao lado da linha de diferença).
- O botão **Desconto** permanece destacado na barra de opções.
- O painel direito passa a mostrar a **Tabela comparativa** (Item | Tabela | Proposta: Valor m2, Valor m2 do AV, Captação até habite-se, Captação após habite-se, Captação até a metade do prazo da obra, Captação até a data) e os **Indicadores complementares** (`Desconto nominal (proposta - tabela)` e `Taxa de atratividade`), todos ainda com `–`.
- As séries e os totais **não mudaram** — o desconto configurado é zero.

**Interpretação:** a imagem 3 é o resultado do clique no botão Desconto. A interface entra no **modo de simulação de desconto**, liberando os botões `Analisar` e `Cancelar simulação` e mostrando a diferença entre a proposta e a tabela. Como o percentual informado foi 0%, a diferença exibida é `R$ 0,00` e os valores permanecem idênticos aos da tabela.

---

## 3. Comparativo imagem 1 → imagem 3

| Elemento | Imagem 1 (inicial) | Imagem 3 (após clicar em Desconto) |
|---|---|---|
| Modal de desconto | Aberto, com percentual, série e `Aplicar desconto` | Ausente |
| Botão "Desconto" | Coberto pelo modal | Destacado (ativo) |
| Linha "Diferença" | Não existe | **`Diferença: R$ 0,00`** |
| Botões de ação | Não existem | **`Analisar`** (azul) e **`Cancelar simulação`** (vermelho) |
| Total exibido | Uma vez | Duas vezes |
| Valores das parcelas | R$ 3.537.454,59 | R$ 3.537.454,59 (inalterados) |
| Painel direito | Critérios com `–` | Tabela comparativa e indicadores complementares com `–` |

### Fluxo identificado

1. **Imagem 1** — usuário abre a ferramenta de desconto; o modal pede percentual e série.
2. **Imagem 2** — botão `Desconto` selecionado, sem mudança visível nos valores.
3. **Imagem 3** — simulação ativa: `Diferença: R$ 0,00`, botões `Analisar` e `Cancelar simulação`.

> Observação: nenhuma das três capturas mostra um desconto com percentual diferente de zero. Em todas elas o total da proposta continua **R$ 3.537.454,59**.
