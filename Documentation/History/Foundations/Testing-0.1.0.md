# Validação

Executado no ambiente Linux, Node 22.16.0: npm test (10 aprovados, 0 reprovados); node --check em todos os JS da extensão (aprovado). Testes de unidade e simulação da Tabs API; não executam APIs reais do Chrome nem clipboard do Windows. Evidência TAP em test-results.txt.

## Homologação real pendente
| ID | Procedimento | Aceitação |
|---|---|---|
| H01 | Instalar em dois perfis, conferir atalhos locais, selecionar 3 abas não contíguas com Ctrl e copiar | OK; apenas selecionadas, ordem visual |
| H02 | Colar na janela de outro perfil e depois em outra janela do mesmo perfil | Abas no fim da janela correta, origem intacta |
| H03 | Selecionar intervalo de 20 abas com Shift, copiar e colar | Todas em ordem, sem perdas, duplicatas preservadas |
| H04 | Colar texto comum ou pacote inválido; copiar seleção com chrome://; testar após inatividade do offscreen | Erro visível sem criar abas inválidas; nova operação válida funciona |
| H05 | Repetir colagem, testar Ctrl+C/V em campo de texto, testar atalhos auxiliares e popup | Repetição cria novo conjunto; edição normal preservada; sem falha silenciosa |

Registrar versão Chrome, Windows, perfil/janela, resultado observado e evidência por ID. Em falha, registrar detalhes do badge e erros do service worker em chrome://extensions. Não incluir URLs privadas nos logs compartilhados. Gate TC-01 somente após aprovação dos testes acima. A integração AutoHotkey e Ctrl+X terão testes próprios. Nenhum teste real foi executado neste ciclo.
