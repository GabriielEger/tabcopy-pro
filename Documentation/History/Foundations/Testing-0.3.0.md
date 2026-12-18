# Validação — 0.2.0

Node 22.16.0: npm test (23 aprovados, 0 reprovados), node --check de JS. Simulações de Chrome e testes de núcleo, incluindo fechamento offscreen, falhas, concorrência, abertura escalonada, timeout e integração worker. Smoke opcional Chromium real Linux inconclusivo: timeout antes de qualquer asserção. Não há homologação do AHK/PowerShell no Windows nesta execução. Evidência em test-results.txt.

## Histórico aceito pelo usuário (0.1.0)
H01 seleção não contígua/copiar: aprovado via popup; atalho de cópia ocupado pelo Vaultwarden. H02 colagem em outra janela e perfil: aprovado. H03 ordem 20 abas, H04 entradas inválidas/inatividade, H05 repetição e edição comum: aprovados conforme relato do usuário. Não repetir integralmente, apenas regressão focada. Desempenho ruim relatado.

## Gate TC-02, regressão e desempenho (0.2.0)
| ID | Procedimento | Aceitação |
|---|---|---|
| H06 | Atualizar ambos os perfis, confirmar Ctrl+Shift+8/9 no popup e chrome://extensions/shortcuts, testar uma cópia/colagem direta | Sem Vaultwarden ou outro conflito; ambos os comandos corretos. Não ativar script se houver conflito. |
| H07 | Executar AHK, calibrar e ativar; selecionar 3 abas não contíguas, Ctrl+C na região, alternar perfil, Ctrl+V na região | 3 abas em ordem no destino, origem intacta; repetir em outra janela e com Shift. |
| H08 | Testar Ctrl+C/V em texto da página e da barra de endereços com mouse fora da região, clipboard comum na região, Ctrl+X fora e dentro | Edição normal; clipboard comum não aciona colagem TabCopy; Ctrl+X não move abas. |
| H09 | Alterar tamanho, maximizar/restaurar e mover monitor; se possível DPI 100/125/150%; verificar região não calibrada e recalibrar | Fora da região ou sem chave compatível, atalhos nativos; calibrar cada geometria e testar; excluir barra de endereços, + e controles. |
| H10 | Colar 20 abas; segurar Ctrl+V e apertar repetidamente enquanto indicador …; testar nova cópia depois de OK; testar texto inválido via atalho auxiliar | Sem fila de duplicações involuntárias; ordem e contagem; nova operação funciona; erro visível; após conclusão nova colagem intencional permitida. |
| P01 | Comparar idle de Chrome com TabCopy desativado em todos perfis vs 0.2.0 ativado, AHK desligado, após 60 s de estabilização | Sem travamentos reproduzíveis; CPU e memória sem tendência de crescimento atribuível à extensão; registrar CSV. |
| P02 | Repetir P01 com AHK ativo e calibrado, sem comandos; depois edição normal | Sem novo travamento/latência de teclado atribuível ao script; registrar CSV. |
| P03 | Colar conjunto de 20 URLs reproduzíveis, primeiro leves e depois conjunto de trabalho; comparar colagem 0.2.0 vs 0.1.0 apenas se tolerável | Ordem preservada, interface responsiva durante a abertura, ausência de travamentos repetíveis; comparar picos CPU, memória, duração e sintomas. Não forçar cenário que congela a máquina. |

Roteiro detalhado: Performance.md. Registrar versão Chrome, Windows, escala, quantidade de perfis/abas e resultado por ID. Em falha, informar badge e mensagens de chrome://extensions, sem URLs privadas. Gate TC-02 exige H06–H10 e P01–P03 aceitáveis ou ressalva explícita do usuário. Limitações: região geométrica não semântica; abas verticais, tela cheia e interfaces personalizadas não homologadas; não calibrar esses modos nesta versão. Ctrl+X segue TC-03.

## Ciclo 003 — roteiro vigente (substitui atalhos e procedimento H06/H07 anteriores)
- H06a: sem AHK, configure K/U (ou par livre), confirme popup e teste comandos físicos. Aceitação: registro atualizado e resultado OK de ambos. Se falhar, registrar se o evento chegou ao worker.
- H06b: com AHK rodando, Ctrl+Alt+F11/F12 (soltar modificadores), comparar último envio e último comando do popup. Aceitação: ambos recebidos e executados; não exige calibração.
- H07a: calibrar/ativar e F8; aceitação: região ativa reconhecida nos dois perfis/janelas.
- H07b: Ctrl+C/V com seleção de duas abas HTTP/HTTPS e mouse na região, origem preservada e ordem correta no destino. Repetir outra janela. Aceitação: H06a/b e H07a/b aprovados.
- H08: regressão focada após alteração do AHK; aprovação 0.2.0 preservada como histórica. H09/H10/P01–P03 ainda pendentes e mantidos.
- 29 testes Node aprovados (23 anteriores + 6 novos; integração worker ampliada); teste de Windows não executado. Não interpretar emissão AHK como confirmação Chrome. H06/H07 reprovados em 0.2.0 sem detalhes; causa não confirmada.
