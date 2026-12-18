# Auditoria e entrega — ciclo 022 (TabCopy 0.8.1)
Data 17/12/2026. Baseline integral verificada no início: TabCopy-0.8.0-continuity-r1.zip, SHA-256 externo 98aba0f00281daac92c499c2c53b1e13cdcae975f82dcafc2b2c409fd56d6055; 98 arquivos, 97 hashes internos. A árvore de referência foi comparada com ZIP verificado e todos os 98 arquivos eram idênticos. Cópia separada de trabalho, originais preservados. Não há baseline fixa/cumulativo na política deste projeto. 

## Entrega por requisito
| Requisito | Entrega | Validação e limite |
|---|---|---|
| Registrar a homologação TC-04 | HISTORY preserva relato e ressalva; STATE e Testing mantêm G aprovados e G02 parcial, reabrem TC-04R | relato do usuário, não teste do agente |
| Maior fluidez de C/V/X | transições curtas de clique e dispatch, guarda antes de UIA, alvo do clique comprovado, revalidação de foco após clipboard; comando Chrome inicia lookup antes de storage | 6 testes novos (5 estáticos AHK + 1 mock JS) e regressão; Windows pendente. Não provada causa de toda falha de campo |
| Diagnóstico preservando privacidade | ring 12 eventos, horário/motivo/status, Y relativo em rejeição quando snapshot disponível; sem persistência de conteúdo | contratos estáticos, K para campo |
| Profunda investigação de referências | inventários SHA dos 66 arquivos dos RARs, auditoria estática, escopos, formatos/ref, fluxo/limitações, decisões BEN-001–014 | todos 66 hashes verificados; sem executar fontes externas |
| Abertura múltiplas URLs, exportações e UX | PRO-Spec.md com contrato, priorização, UX original, pipeline, segurança e 20 critérios PRO | especificação, não funcionalidade executada; B04–B06 em aberto |
| Continuidade LLM | entrada universal, estado/gates, histórico, referências e spec, Reliability com diagnóstico e decisões; arquivos substituídos arquivados | auditoria dos links e conteúdos históricos, inventário/manifesto |
| Preservar núcleo aprovado | TabStrip.ahk, NativeHost incl. binários/instalação, organização, move, guards, protocolo, clipboard e tabs sem alterações | comparação de hashes/bytes da base; sem mudança de atalhos, permissões, delay ou calibração obrigatória |

## Testes executados
- Linux Node v24.24.0: **132/132** aprovados (126 anteriores, ajuste de versão em 1 teste, 6 adicionais). A primeira tentativa 124/126 falhou nas assertivas estáticas da versão anterior e expressão de logging; ajustado teste de versão e código de registro, depois 131/131; adição da vinculação do HWND de prova e respectivo teste produziu 132/132. Não desativamos testes.
- AHK: cinco novos testes de estrutura (down/up transitions, revalidação pós-clipboard, ring, dispatch vinculado ao ArmedClick), sem execução do interpretador AHK ou API Win32/UIA. Não há Wine/AutoHotkey disponíveis. K01–K06 são necessários para validar eventos físicos, responsividade, foco, Chrome e interperfil.
- JS: mock reproduz mudança de foco 42→99 durante gravação de diagnóstico; confirma lookup antes do registro e execução na janela 42 ainda com gravação pendente. Mocks de regressão de guard, move, organização, protocolos e 20/500 abas passaram.
- node --check em todos Extension/*.js e Tests/*.test.js, Python ast.parse em 5 arquivos. Verificador 16/16. Todos REF-001/002 hashes internos do inventário conferidos. Log em test-results.txt. 
- Smoke Windows e Chromium real não executados (Windows indisponível; browser gerenciado bloqueado em ciclo 020; não contornar). Host intocado, não repetidos smoke Go/Windows; resultados prévios históricos. Sem medição instrumental de desempenho atual.
- A validação do pacote usa manifesto SHA interno não auto-incluído, CRC, hash externo ZIP e extração limpa comparada por caminho/hash. Hashes validam consistência, não autenticidade/assinatura. Como o manifesto só é gerado ao final, a prova da extração é verificada pelo comando pós-empacotamento; o relatório não inclui auto-hash circular.

## Alterações de runtime e teste existente (exatamente 7)
- AutoHotkey/TabCopy.ahk: setup curto Critical/guard/epoch, alvo comprovado, foco pós-clipboard, diagnósticos em memória, identificação 0.8.1. TabStrip não alterado.
- Extension/background.js: destino do comando resolvido antes de storage diagnóstico; mantém singleFlight, método de captura/tipos de pacote e fluxo execute. 
- Extension/manifest.json, Extension/popup.html e package.json: identificação 0.8.1, nenhuma nova permissão ou alteração de ações.
- Iniciar-TabCopy.cmd: somente identidade da versão AHK, CRLF preservado.
- Tests/ahk-auto.test.js: assertiva de versão atualizada; nenhum teste omitido.
- Testes novos Tests/ahk-reliability.test.js e Tests/command-focus-race.test.js. Diferenças textuais dos 7 arquivos em History/Cycle-022-runtime.diff (evidência, não patch de distribuição).
- Os outros 46 arquivos não documentais existentes, inclusive host e todos binários, TabStrip, instalação, demais testes e ferramentas, foram verificados como idênticos. Bibliotecas e manifestos de terceiros não incluídos.

## Documentação e inventário

98 → 118 arquivos, 20 modificados no caminho, 20 adicionados, 0 removidos, 78 mesmos caminho/hash.

### Modificados
- `00_COMECE_AQUI.md`
- `AGENTS.md`
- `AutoHotkey/TabCopy.ahk`
- `Documentation/Architecture.md`
- `Documentation/CHANGESET.md`
- `Documentation/HISTORY.md`
- `Documentation/History/README.md`
- `Documentation/MAINTAINING.md`
- `Documentation/ReferenceBenchmark.md`
- `Documentation/STATE.md`
- `Documentation/Testing.md`
- `Documentation/test-results.txt`
- `Extension/background.js`
- `Extension/manifest.json`
- `Extension/popup.html`
- `Iniciar-TabCopy.cmd`
- `README.md`
- `SHA256SUMS.txt`
- `Tests/ahk-auto.test.js`
- `package.json`

### Adicionados
- `Documentation/History/Cycle-021/00_COMECE_AQUI.md`
- `Documentation/History/Cycle-021/AGENTS.md`
- `Documentation/History/Cycle-021/Architecture.md`
- `Documentation/History/Cycle-021/CHANGESET.md`
- `Documentation/History/Cycle-021/HISTORY.md`
- `Documentation/History/Cycle-021/History-README.md`
- `Documentation/History/Cycle-021/MAINTAINING.md`
- `Documentation/History/Cycle-021/README.md`
- `Documentation/History/Cycle-021/ReferenceBenchmark.md`
- `Documentation/History/Cycle-021/SHA256SUMS.txt`
- `Documentation/History/Cycle-021/STATE.md`
- `Documentation/History/Cycle-021/Testing.md`
- `Documentation/History/Cycle-021/test-results.txt`
- `Documentation/History/Cycle-022-runtime.diff`
- `Documentation/PRO-Spec.md`
- `Documentation/ReferenceEvidence/REF-001-SHA256.txt`
- `Documentation/ReferenceEvidence/REF-002-SHA256.txt`
- `Documentation/Reliability.md`
- `Tests/ahk-reliability.test.js`
- `Tests/command-focus-race.test.js`

### Preservação documental
- `00_COMECE_AQUI.md` → `Documentation/History/Cycle-021/00_COMECE_AQUI.md` (SHA-256 `d6b7aec37597e030e915b017797a06f1a481c1466c0e7a65fd9841feb2a5bc71`).
- `AGENTS.md` → `Documentation/History/Cycle-021/AGENTS.md` (SHA-256 `78fb5baf65c5b4d3910aa10fbb390e492357538fd0064ceb3d5bbfdbaa281b0d`).
- `Documentation/Architecture.md` → `Documentation/History/Cycle-021/Architecture.md` (SHA-256 `04bfdaab3c81939971b72d1f3fda3b16dbeda54685effcdf1f606643c92ff012`).
- `Documentation/CHANGESET.md` → `Documentation/History/Cycle-021/CHANGESET.md` (SHA-256 `99a14388dfe6ed8b111e2592015c1e63a7c804a8f8f24554dc96170154c2a712`).
- `Documentation/HISTORY.md` → `Documentation/History/Cycle-021/HISTORY.md` (SHA-256 `fe92d86369b990a4ba0bd0cbec85d48f84a6380be6e46b2820f7e1ad6ba84548`).
- `Documentation/History/README.md` → `Documentation/History/Cycle-021/History-README.md` (SHA-256 `68a2e1684655f17fbe2825cda8ddef58252a2eeeffefc34b8f0445539bfd6799`).
- `Documentation/MAINTAINING.md` → `Documentation/History/Cycle-021/MAINTAINING.md` (SHA-256 `d74d428dba84000a25127fb0a9348f76a7ed5115185e1d9f5eca50386ac7f935`).
- `Documentation/ReferenceBenchmark.md` → `Documentation/History/Cycle-021/ReferenceBenchmark.md` (SHA-256 `7d3852915ec65387676df1a9a5653758981ac91dcf609267046d1f9429e71ecd`).
- `Documentation/STATE.md` → `Documentation/History/Cycle-021/STATE.md` (SHA-256 `746a836b35afb9be7542b09f325f08ff3a6fa3f5a7a1b7113b475b6d9c630589`).
- `Documentation/Testing.md` → `Documentation/History/Cycle-021/Testing.md` (SHA-256 `d7b6f833fea87397496f992545ba504c94458245442a69e994e960111da7ad0d`).
- `Documentation/test-results.txt` → `Documentation/History/Cycle-021/test-results.txt` (SHA-256 `207b9b7f56b2b5c94033adf606ac1d007a7b9e465d73efa4b3bf1bd058ebfe43`).
- `README.md` → `Documentation/History/Cycle-021/README.md` (SHA-256 `36039bdc7ed18386ee3a5433d4fa651e16725e4ce3e1f090f5524ab17f2d555c`).
- `SHA256SUMS.txt` → `Documentation/History/Cycle-021/SHA256SUMS.txt` (SHA-256 `e5f0f98bbda4734950e1ec2e88aec7979348e101667f6c3eaca904bc3e43c42e`).

Todos os originais documentais modificados estão arquivados byte a byte; originais executáveis modificados estão na baseline integral preservada e suas diferenças documentadas. O ZIP de atualização é integral; não necessita arquivos intermediários. Referências de terceiros mantidas como inventário e estudo, o usuário conserva seus originais aprovados separado.
Conferência de documentação: 33 links locais com existência de destino e identidades de versão 0.8.1 conferidos; especificação futura separada do comportamento atual.
