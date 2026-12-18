# Auditoria e registro de entrega — ciclo 021

## Escopo e conclusão documental
TabCopy 0.8.0 / continuidade R1. Reorganização para retomada autônoma por LLMs ou desenvolvedores sem recorrer à memória de conversas. A funcionalidade instalada, versões de componentes, requisitos e roadmap R1 permanecem. Nenhum gate de produto foi declarado concluído nesta revisão. O próximo passo é G01–G06 do Windows, não uma atualização funcional.

| Achado da revisão | Tratamento | Prova/limite |
|---|---|---|
| Documentos acumulavam várias seções "vigente", inclusive instruções de calibração e protocolos antigos | Canônicos separados de arquivo histórico; ponto de entrada, AGENTS e hierarquia de fontes | Antigos preservados integralmente e explicitamente não normativos |
| Versão do ZIP, da extensão, do AHK e do host podiam ser confundidas | STATE/README explicitam versões por componente e procedimento de atualização | Comparação por SHA confirma preservação |
| Roadmap espalhado por histórico, gate atual repetido em várias revisões | STATE concentra sequência, estados, riscos e lógica; Testing concentra critérios e formulário | R1 original preservado; G não aprovado |
| H01–H07 antigos tinham descrição incompleta na base, decisões dependiam de contexto | Recuperadas fontes 0.1.0/0.3.0 e texto R1; histórico cronológico e registro de relatos | Versões anteriores verificadas por SHA; não promete logs/chat não fornecidos |
| Arquitetura antiga confundia guard do mesmo perfil com requisito de host e descrevia calibração obrigatória/ausência de Ctrl+X | Arquitetura consolidada pelo código 0.8.0; fonte, símbolos, formatos, fluxos e riscos; pendência/URL de destino explicadas precisamente | Nenhuma modificação de contrato executável |
| Testes simulados e homologação de campo podiam ser confundidos; G sem resposta | Matriz de cobertura, resultados/limites, roteiro fácil e diagnóstico | 126 Node aprovados; real Windows não executado |
| Benchmark dependente de materiais externos ainda ausentes | BEN-001–009 preservados, ficha de intake REF, B01–B06 e critérios, licença/segurança | Nenhuma referência externa, decisão ou recurso novo inventado |
| Manutenção e empacotamento exigiam interpretação de múltiplos arquivos | MAINTAINING e verificador portátil, procedimento de comparar base, hashes e extração limpa | 16 testes do verificador, sem alterar runtime; projeto segue ZIP integral |
| Riscos sem registro concentrado | R-01–09 rastreáveis em STATE, plano de qualificação e critérios de distribuição | IDs documentais novos, não novos gates de usuário |
| Possível distinção entre promessa de "nenhum delay" e tempo real de carregamento | Performance atualizado com P01–P03/A05 e método A/B | Sem resultado instrumental novo; preserva decisão do usuário |

## Proveniência das bases conferidas nesta revisão
| Pacote de origem | SHA-256 externo verificado | Arquivos / hashes internos | Uso |
|---|---|---|---|
| TabCopy-0.8.0-validation-r1.zip | bfe2fd2fa1fc8db9580171695d607c107142147952feb779039f2c52012da74c | 78 / 77 | Base de trabalho integral |
| TabCopy-0.8.0.zip | 7fec6ce4c5c9411710db47fbbbfbd4421cd19c0d51d704eefa658bb0561dfb34 | 77 / 76 | Conferência da revisão 020: runtime preservado |
| TabCopy-0.7.4.zip | 8cfb0201ebb65a4c74f267909030eec368e66b13156fbfc8953782215ab0862d | 73 / 72 | Conferência dos componentes AHK e host e última homologação |
| TabCopy-0.3.0.zip | 9179f68b8adeaf935b4b5b2f3ebd7c6e50fa037e6f32674a005bce38135f26f3 | 29 / 28 | Testing-0.3.0 histórico |
| TabCopy-0.1.0.zip | 219abb7bc527e480886b5e1744ae53d545aa83ff5398366d53f2bddd18aae912 | 17 / 16 | Testing-0.1.0 e README original |

Roadmap-R1-original.md é a referência textual fornecida no chat; o texto coincide integralmente com o trecho histórico R1 do STATE anterior, desconsiderando whitespace externo. Não houve cumulativo nem reconstrução por versões intermediárias. Extrações e comparação em área separada, originais intactos. Entre 0.8.0 e validation-r1, arquivos de execução preservados; somente smoke organizado, documentos e manifesto modificados, mais evidência. Comparação 0.7.4 → 0.8.0 confirmou bytes idênticos em AutoHotkey e NativeHost.

## Validação desta revisão
- Linux, Node v24.24.0 e Python 3.12.16: npm test **126/126** (0 falhas); node --check em todos JS de Extension e Tests e ast.parse dos cinco arquivos Python, aprovados.
- Verificador: 16/16 testes próprios (entradas válidas, árvore/ZIP equivalentes, SHA externo, corrupção, falta/extra, travessia, duplicidade, nomes/case inválidos, symlink, comparação e proteção de runtime), aprovado em Linux. Não executa scripts de runtime.
- Conferência de todos os hashes da base, revalidação das quatro bases históricas selecionadas, comparação SHA por caminho. Os **51 arquivos protegidos** (incluindo testes existentes e ferramenta PowerShell) no mesmo caminho preservados. Os **78 conteúdos originais** continuam no pacote, no caminho original ou em History/. Cada entrada modificada/retirada possui cópia idêntica por SHA.
- Auditoria de documentação: 20 links/âncoras Markdown canônicos conferidos, IDs TC/G/B/BEN e 18 logs versionados encontrados, versões Extension/package/AHK/launcher/host conferidas no código e instalador.
- Log integral em test-results.txt e histórico em History/. Host Go, binários Windows, instaladores, registro, AHK/UIA, clipboard físico e smoke real não repetidos: runtime intacto e navegador de teste bloqueado anteriormente. G01–G06 permanecem não testados.
- Validação de release: manifesto completo exclui a si próprio; ZIP conferido com verificador e CRC, SHA externo separado e comparação da extração limpa contra árvore preparada. Hashes garantem consistência, não autoria. O manifesto é calculado depois deste relatório, evitando autohash circular.

## Inventário por caminho (base 020 → revisão 021)
**78 → 98 arquivos:** 51 mesmos caminho e hash, 9 caminhos modificados (inclui manifesto e relatório), 38 novos caminhos, 18 caminhos removidos (logs transferidos). **Nenhum conteúdo original eliminado.** Cópias históricas dos documentos substituídos e manifesto anterior registradas abaixo, com hashes. Nenhum binário ou arquivo de execução novo.

### Alterados no caminho original (9)
- `Documentation/Architecture.md`
- `Documentation/CHANGESET.md`
- `Documentation/Performance.md`
- `Documentation/ReferenceBenchmark.md`
- `Documentation/STATE.md`
- `Documentation/Testing.md`
- `Documentation/test-results.txt`
- `README.md`
- `SHA256SUMS.txt`

### Novos caminhos (38)
- `00_COMECE_AQUI.md`
- `AGENTS.md`
- `Documentation/HISTORY.md`
- `Documentation/History/Cycle-020/Architecture.md`
- `Documentation/History/Cycle-020/CHANGESET.md`
- `Documentation/History/Cycle-020/Performance.md`
- `Documentation/History/Cycle-020/README.md`
- `Documentation/History/Cycle-020/ReferenceBenchmark.md`
- `Documentation/History/Cycle-020/SHA256SUMS-original.txt`
- `Documentation/History/Cycle-020/STATE.md`
- `Documentation/History/Cycle-020/Testing.md`
- `Documentation/History/Cycle-020/test-results.txt`
- `Documentation/History/Evidence/test-results-0.1.0.txt`
- `Documentation/History/Evidence/test-results-0.2.0.txt`
- `Documentation/History/Evidence/test-results-0.3.0.txt`
- `Documentation/History/Evidence/test-results-0.4.0.txt`
- `Documentation/History/Evidence/test-results-0.4.1.txt`
- `Documentation/History/Evidence/test-results-0.4.2.txt`
- `Documentation/History/Evidence/test-results-0.4.3.txt`
- `Documentation/History/Evidence/test-results-0.4.4.txt`
- `Documentation/History/Evidence/test-results-0.5.0.txt`
- `Documentation/History/Evidence/test-results-0.6.0.txt`
- `Documentation/History/Evidence/test-results-0.6.1.txt`
- `Documentation/History/Evidence/test-results-0.6.2.txt`
- `Documentation/History/Evidence/test-results-0.7.0.txt`
- `Documentation/History/Evidence/test-results-0.7.1.txt`
- `Documentation/History/Evidence/test-results-0.7.2.txt`
- `Documentation/History/Evidence/test-results-0.7.3.txt`
- `Documentation/History/Evidence/test-results-0.7.4.txt`
- `Documentation/History/Evidence/test-results-0.8.0.txt`
- `Documentation/History/Foundations/README-0.1.0.md`
- `Documentation/History/Foundations/Roadmap-R1-original.md`
- `Documentation/History/Foundations/Testing-0.1.0.md`
- `Documentation/History/Foundations/Testing-0.3.0.md`
- `Documentation/History/README.md`
- `Documentation/MAINTAINING.md`
- `Tools/Verify-Release.py`
- `Tools/test_verify_release.py`

### Caminhos removidos, exclusivamente por reclassificação histórica (18)
- `Documentation/test-results-0.1.0.txt`
- `Documentation/test-results-0.2.0.txt`
- `Documentation/test-results-0.3.0.txt`
- `Documentation/test-results-0.4.0.txt`
- `Documentation/test-results-0.4.1.txt`
- `Documentation/test-results-0.4.2.txt`
- `Documentation/test-results-0.4.3.txt`
- `Documentation/test-results-0.4.4.txt`
- `Documentation/test-results-0.5.0.txt`
- `Documentation/test-results-0.6.0.txt`
- `Documentation/test-results-0.6.1.txt`
- `Documentation/test-results-0.6.2.txt`
- `Documentation/test-results-0.7.0.txt`
- `Documentation/test-results-0.7.1.txt`
- `Documentation/test-results-0.7.2.txt`
- `Documentation/test-results-0.7.3.txt`
- `Documentation/test-results-0.7.4.txt`
- `Documentation/test-results-0.8.0.txt`
## Mapeamento integral de conteúdos movidos ou arquivados (SHA-256 original = SHA-256 no destino)

A coluna origem usa os caminhos do ZIP base; a coluna destino indica o arquivo idêntico no pacote atual. Se o caminho original ainda existe, contém a referência nova. Os 51 protegidos e demais inalterados continuam no caminho original e são cobertos pelo manifesto.

| Origem | Destino | SHA-256 |
|---|---|---|
| `Documentation/Architecture.md` | `Documentation/History/Cycle-020/Architecture.md` | `8a73f45456e3a79df3e0f5d748d989416a80e5cd96b298fbf8765960f708fdee` |
| `Documentation/CHANGESET.md` | `Documentation/History/Cycle-020/CHANGESET.md` | `7aeeb059b58174fea8773442d051ae03292354cbc6218ba515b3525e3ab67783` |
| `Documentation/Performance.md` | `Documentation/History/Cycle-020/Performance.md` | `f758a422c4b10a0f3366969d720ff28dbc9cdc5549203611c38e24c527b9a063` |
| `Documentation/ReferenceBenchmark.md` | `Documentation/History/Cycle-020/ReferenceBenchmark.md` | `f862849bae281c9fabd33355755112ee049b5706d08da94fce588b8f1f919f12` |
| `Documentation/STATE.md` | `Documentation/History/Cycle-020/STATE.md` | `63398f9b36c0cc1a30d62583ca25ee76b0ef19423f3838c4fa1c4f01b4f6eeec` |
| `Documentation/Testing.md` | `Documentation/History/Cycle-020/Testing.md` | `9c081d6bc14329907055779735639c8f75a6b5f0bf06891d32fad1b33f3749df` |
| `Documentation/test-results-0.1.0.txt` | `Documentation/History/Evidence/test-results-0.1.0.txt` | `95e648eae5219cf809e466d0d3971333dd5c16dfdc4771a3282f24f1c2a50e5f` |
| `Documentation/test-results-0.2.0.txt` | `Documentation/History/Evidence/test-results-0.2.0.txt` | `f70091030902b0bd3dafd32d9973ea61dd5e6042834419b87b0770b8e3364716` |
| `Documentation/test-results-0.3.0.txt` | `Documentation/History/Evidence/test-results-0.3.0.txt` | `d25dcd4729e9fa073f1830acbc073e5988ff1ff8e5be2a0c8613f8e32e678963` |
| `Documentation/test-results-0.4.0.txt` | `Documentation/History/Evidence/test-results-0.4.0.txt` | `25471e59d04175f8d70554b3bbe8f02372dbb016cbd0ed90046dc4aa04b9dd01` |
| `Documentation/test-results-0.4.1.txt` | `Documentation/History/Evidence/test-results-0.4.1.txt` | `f68c65d085c37628b843e95cda55f51669942932c9670d6f38e5cccbef1b61a5` |
| `Documentation/test-results-0.4.2.txt` | `Documentation/History/Evidence/test-results-0.4.2.txt` | `e9c617e95c85952eb5cdd002aa4d7e177312220687bbb54e405cf53e1ff0d87e` |
| `Documentation/test-results-0.4.3.txt` | `Documentation/History/Evidence/test-results-0.4.3.txt` | `95e2266fe7dbb13664a0cfca4ac2388ddc65dc010dbebe200f03a66967ed1e34` |
| `Documentation/test-results-0.4.4.txt` | `Documentation/History/Evidence/test-results-0.4.4.txt` | `d25015f0e1b0ba924daf034f04c3a204a80b223b167b4bb9b230104304684442` |
| `Documentation/test-results-0.5.0.txt` | `Documentation/History/Evidence/test-results-0.5.0.txt` | `b7d2faa4bbdac2db48dae4be4b4928f76f4b5b496d45a489e402616c7dac0940` |
| `Documentation/test-results-0.6.0.txt` | `Documentation/History/Evidence/test-results-0.6.0.txt` | `e520deb84e5c697d313468bdece193e413dd90b840893bec9e1d29d2cfd6ce46` |
| `Documentation/test-results-0.6.1.txt` | `Documentation/History/Evidence/test-results-0.6.1.txt` | `b3fa19a36b3f2f33925d82813961d614e60f6c6abb3ce9d1d670c9f2a3eb097d` |
| `Documentation/test-results-0.6.2.txt` | `Documentation/History/Evidence/test-results-0.6.2.txt` | `1e5bfb27068dce870751f6778ac21d44287bed0c90fb0b3728907f9083778ce1` |
| `Documentation/test-results-0.7.0.txt` | `Documentation/History/Evidence/test-results-0.7.0.txt` | `5b20bf7faa27b1bcc2904dbf5ee517aee2c3e854c528508d664c5dfdb67a7298` |
| `Documentation/test-results-0.7.1.txt` | `Documentation/History/Evidence/test-results-0.7.1.txt` | `0c3b26e74d66b4eae1cb860c107ff0ef58167ff5e9d7f1ed3824b44edf8e11b1` |
| `Documentation/test-results-0.7.2.txt` | `Documentation/History/Evidence/test-results-0.7.2.txt` | `60ec52087469103569dbb630affa9265db75f32814bc2c72b2ccc54fdd6ff363` |
| `Documentation/test-results-0.7.3.txt` | `Documentation/History/Evidence/test-results-0.7.3.txt` | `db4434bdd79e220851f648781890d0804186a44fd035a707f0663d5875c886cb` |
| `Documentation/test-results-0.7.4.txt` | `Documentation/History/Evidence/test-results-0.7.4.txt` | `0b7c0267be7712714aef358f843dcdb72a558c8188c7149f8481c41e328ea1fb` |
| `Documentation/test-results-0.8.0.txt` | `Documentation/History/Evidence/test-results-0.8.0.txt` | `5fac0f77f8450c1ee89b3302a215c5aeeaff315cb978de1c2a4ca1effe2ea05b` |
| `Documentation/test-results.txt` | `Documentation/History/Cycle-020/test-results.txt` | `282b4a316d33d6037f1d4b0def03f769659b07ddd195ef90d38c1ad18d08bdc7` |
| `README.md` | `Documentation/History/Cycle-020/README.md` | `87a9e02b2e7660f5870e2b844aef63eb940604ee203e8fa4e5bbe4a92f307e18` |
| `SHA256SUMS.txt` | `Documentation/History/Cycle-020/SHA256SUMS-original.txt` | `f8c2fc2591dea446beb4de71d651947d74ff9204952152e900559b569aef9780` |
