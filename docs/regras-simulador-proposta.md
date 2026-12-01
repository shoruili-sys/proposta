# Regras consolidadas do simulador de proposta

Este documento consolida as regras funcionais descritas nos documentos de diagnóstico e análise visual do simulador.

## 1. Dados da unidade e da tabela

- Os dados de unidades disponíveis devem ser obtidos de uma tabela em XLS.
- A tabela XLS deve ser a fonte das seguintes informações:
  - unidade disponível;
  - valor de tabela;
  - prazo de financiamento;
  - data de entrega;
  - área privativa.
- O valor da unidade selecionada na opção **01 - Unidade** deve ser preenchido automaticamente com o valor de tabela existente no XLS.
- O arquivo `Unidades_Vitta.pdf` deve ser convertido em dados estruturados antes de ser utilizado pelo simulador.
- O formato recomendado para armazenamento é uma planilha XLS ou, preferencialmente, uma tabela estruturada em formato JSON/CSV derivada da planilha XLS.
- Cada unidade armazenada deve possuir identificadores estáveis e normalizados para empreendimento, torre, unidade, valor, prazo, entrega e área.

## 2. Séries de pagamento

- O simulador deve manter uma visão clara das séries de pagamento da proposta:
  - ato;
  - sinal;
  - mensais;
  - anuais;
  - chaves;
  - única;
  - financiamento.
- Cada série deve preservar seus dados de início, valor unitário, quantidade, periodicidade, ocorrência após habitação, total e percentuais aplicáveis.
- O total da proposta deve ser calculado pela soma das séries.
- Diferenças de arredondamento financeiras devem ser tratadas em centavos.
- Avisos de divergência entre o valor total da unidade e a soma das parcelas devem ser registrados e exibidos para revisão, em vez de serem corrigidos silenciosamente.

## 3. Validação da proposta

- Deve existir comparação entre os valores da tabela e os valores da proposta.
- Os critérios apresentados devem contemplar pelo menos:
  - prazo de financiamento;
  - captação à vista;
  - captação até a data de habite-se;
  - captação mensal;
  - intercalação de parcelas;
  - equivalência de fluxo;
  - diferença de início da perda.
- Quando não houver dados suficientes para calcular um resultado, a interface deve apresentar claramente uma ausência de resultado, em vez de valor presumido.
- A diferença entre proposta e tabela deve ser exibida com precisão monetária.

## 4. Desconto

- O desconto deve ser aplicado em modo de simulação, sem alterar imediatamente a proposta de origem.
- O usuário deve poder informar o desconto de duas formas:
  - valor monetário;
  - percentual.
- O usuário deve poder escolher a série em que o desconto será aplicado ou utilizar a opção **Todas**.
- O cálculo do desconto deve considerar o tipo de entrada escolhido e manter o total e as séries resultantes consistentes.
- Após aplicar a simulação:
  - a interface deve indicar claramente o modo de simulação ativo;
  - deve ser exibida a diferença entre tabela e proposta;
  - devem ficar disponíveis as ações **Analisar** e **Cancelar simulação**.
- O usuário deve poder cancelar a simulação e retornar aos valores originais sem perda dos dados da proposta.
- Um desconto de 0% ou R$ 0,00 deve resultar em diferença zero e não alterar os valores das séries.

## 5. Navegação da proposta

- A ação **Analisar proposta** deve substituir o botão atual de impressão direta na tela principal da proposta.
- A tela de análise deve conter a opção de imprimir o relatório.
- A tela de análise deve permitir a aplicação de desconto por valor ou percentual.
- A tela de impressão não deve ser apenas uma cópia da tela do sistema; deve apresentar um relatório organizado.

## 6. Relatório para impressão ou PDF

- O relatório impresso deve seguir uma estrutura profissional e legível:
  - dados do empreendimento e da unidade;
  - dados do cliente;
  - data da proposta;
  - prazo de validade;
  - valor de tabela;
  - desconto aplicado, em valor e/ou percentual;
  - valor final da proposta;
  - tabela detalhada das séries de pagamento;
  - observações e critérios relevantes.
- A validade da proposta deve ser exibida no relatório.
- Para propostas comerciais, o prazo padrão informado é de **24 horas**, contado a partir da emissão.
- A impressão deve ocultar controles da interface que não fazem parte do relatório.
- O relatório deve evitar duplicação confusa de totais e manter uma única apresentação consolidada para cada valor.
- O formato final deve permitir leitura clara em papel A4 e exportação em PDF.

## 7. Interface e estado da simulação

- O botão relacionado ao desconto deve ficar claramente destacado enquanto a simulação estiver ativa.
- A aplicação do desconto não deve ser representada como uma alteração confirmada até a ação de análise ou confirmação correspondente.
- O relatório exibido após a análise deve refletir exatamente os valores utilizados na simulação.
- Interfaces com dados indisponíveis devem preservar a estrutura da tela e indicar a ausência do cálculo, sem apresentar resultados fictícios.

## 8. Regras de consistência

- Os dados exibidos devem ter uma única fonte de verdade em cada fluxo:
  - XLS/tabela estruturada para unidades e condições;
  - estado da proposta para séries e valores aplicados;
  - cálculo centralizado para totais, diferenças e descontos.
- Cancelar uma simulação deve restaurar integralmente os dados antes da simulação.
- Mudanças nos dados da unidade, tabela ou condições devem invalidar ou recalcular o resultado da proposta.

## Fontes consolidadas

- Diagnóstico das necessidades do simulador.
- Análise das capturas de tela do fluxo de desconto e análise da proposta.
