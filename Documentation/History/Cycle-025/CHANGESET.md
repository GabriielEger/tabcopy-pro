# Entrega e evidência — TabCopy 0.8.3 / ciclo 024

Base integral: TabCopy-0.8.2-rapid-intent.zip, SHA-256 `36365b43bd20eefb2b2e8b2f1dd4083bb3f3529f6c863ec6947f2e8d84ecd04e`. ZIP integral e manifesto verificados contra árvore original; cópia separada, sem reconstrução cumulativa.

## Solicitação, mudança e aceitação
- Usuário relatou melhora significativa ("Melhorou muito!") na 0.8.2 e solicitou aproximadamente 3 s para todos C/X/V, além de cancelamento por clique inválido, sem depender de mouse. Sem contagem ou IDs de homologação formal.
- A 0.8.2 tinha grace 1,5 s fora da faixa e 30 s dentro; alteração solicitada exige retirar as duas rotas, não apenas duplicar 1500. ClickWithinWindow mede idade de soltura 0–3000 ms monotônica; InputHook T3; ClickStillCurrent verifica tempo e janela/geometria/DPI/modo. Aplicada em publicação, captura e retomada após fila; expirado mesmo sobre barra, novo clique necessário. Uma ação por clique.
- MouseDown anula toda intenção anterior via ClearIntent antes de validar nova região; invalidadores auxiliares preservados. ClearIntent curto e crítico preserva criticidade do chamador. SameClick exige soltura válida estacionária em todos os modos; fallback manual segue prova geométrica já explícita. Não é autorização por hover.
- C/X/V compartilham captura provisória no candidato superior 0–70 DIP, guard e prazo; somente envio depois de prova real da região e revalidação (sem bypass de fila vencida). Se prova falhar, não replay automático; clique ambíguo próximo da barra pode absorver atalho antes de reconhecimento, registrar em K09/K11. Comando já aceito pode terminar após 3 s se não invalidado durante soltura/emissão. Prazo não limita intervalo entre origem e destino; cada clique tem prazo próprio.
- V contextual exige intenção confirmada antes de ler/repassar clipboard; filtro anterior preservado; protocolo, host, guards de transferência e lógica de fechamento intactos. Sem polling, delay, permissão ou novos atalhos públicos. Riscos residuais em Reliability.md.
- K11 dirige verificação dos 3 segundos, cancelamento por clique inválido, ausência de renovação e consumo. K01–K10 permanecem pendentes de contagem explícita. TC-04A PRO não avançado devido gate.

## Validação
145/145 testes Node, 140 anteriores ajustados aos contratos +5 novos estáticos. 16/16 testes do verificador; 33 JS node --check; 5 arquivos Python AST; 33 links/âncoras vigentes; 13 originais documentais arquivados idênticos. SelfTest AHK com fronteiras 0, 2999, 3000, 3001, relógio anterior e snapshot ausente; não executado sem Windows. Sem fingir homologação. Host, instalador, módulos de extensão não versionados, estudos de referência e PRO-Spec iguais por bytes. Ver test-results.txt. Hash interno, CRC, SHA externo e extração limpa conferidos após fechar este arquivo, sem auto-hash circular.

## Runtime afetado
AutoHotkey/TabCopy.ahk e TabStrip.ahk (única regra de tempo, remoção de caminho antigo, cancelamento, retomada e diagnósticos). Manifesto, popup, launcher e package.json somente identificação 0.8.3. Host 0.6.0 sem mudança. Diff textual de runtime/testes: History/Cycle-024-runtime.diff (normaliza BOM/fins de linha, evidência e não patch). Sem dependência de versões intermediárias.

## Inventário e preservação


133 → 148 arquivos; 27 modificados no caminho, 15 adicionados, 0 removidos, 106 idênticos no mesmo caminho. SHA256SUMS.txt e este relatório são regenerados ao final; contagem inclui ambos.

### Modificados
- `00_COMECE_AQUI.md`
- `AGENTS.md`
- `AutoHotkey/TabCopy.ahk`
- `AutoHotkey/TabStrip.ahk`
- `Documentation/Architecture.md`
- `Documentation/CHANGESET.md`
- `Documentation/HISTORY.md`
- `Documentation/History/README.md`
- `Documentation/MAINTAINING.md`
- `Documentation/Reliability.md`
- `Documentation/STATE.md`
- `Documentation/Testing.md`
- `Documentation/test-results.txt`
- `Extension/manifest.json`
- `Extension/popup.html`
- `Iniciar-TabCopy.cmd`
- `README.md`
- `SHA256SUMS.txt`
- `Tests/ahk-auto.test.js`
- `Tests/ahk-caption.test.js`
- `Tests/ahk-intent.test.js`
- `Tests/ahk-keyboard-routing.test.js`
- `Tests/ahk-rapid-intent.test.js`
- `Tests/ahk-reliability.test.js`
- `Tests/ahk-startup.test.js`
- `Tests/ahk-tab-recognition.test.js`
- `package.json`

### Adicionados
- `Documentation/History/Cycle-023/00_COMECE_AQUI.md`
- `Documentation/History/Cycle-023/AGENTS.md`
- `Documentation/History/Cycle-023/Architecture.md`
- `Documentation/History/Cycle-023/CHANGESET.md`
- `Documentation/History/Cycle-023/HISTORY.md`
- `Documentation/History/Cycle-023/History-README.md`
- `Documentation/History/Cycle-023/MAINTAINING.md`
- `Documentation/History/Cycle-023/README.md`
- `Documentation/History/Cycle-023/Reliability.md`
- `Documentation/History/Cycle-023/SHA256SUMS.txt`
- `Documentation/History/Cycle-023/STATE.md`
- `Documentation/History/Cycle-023/Testing.md`
- `Documentation/History/Cycle-023/test-results.txt`
- `Documentation/History/Cycle-024-runtime.diff`
- `Tests/ahk-last-click.test.js`

### Originais arquivados (mesmos bytes)
- `00_COMECE_AQUI.md` → `Documentation/History/Cycle-023/00_COMECE_AQUI.md` (SHA-256 `ec05852a2d4684f9ee51f5781f1c4142a7079584a1b690aedc07f1ac7c081b00`).
- `AGENTS.md` → `Documentation/History/Cycle-023/AGENTS.md` (SHA-256 `6950444808e55b95fb4a1148dfa52a0ff000e1a21e9ae0419283726eeae1f511`).
- `Documentation/Architecture.md` → `Documentation/History/Cycle-023/Architecture.md` (SHA-256 `08e5ba715e93352700d638caa8af169cdc9cd06a6fe15a3ed0c29572f26cccbf`).
- `Documentation/CHANGESET.md` → `Documentation/History/Cycle-023/CHANGESET.md` (SHA-256 `1fd22f3cd61d987d8ac2be3ed8f1a89dcc37071ea9dade4a28d1e706bf3c2385`).
- `Documentation/HISTORY.md` → `Documentation/History/Cycle-023/HISTORY.md` (SHA-256 `2513ad502c42d368c0bf9ed8a56ffe5bba72c22d53084d4457c84b8a4fcbe3f4`).
- `Documentation/History/README.md` → `Documentation/History/Cycle-023/History-README.md` (SHA-256 `e94cf15b266691f357e549b03e0006e3a6953479feab363a3198848260fae8b6`).
- `Documentation/MAINTAINING.md` → `Documentation/History/Cycle-023/MAINTAINING.md` (SHA-256 `74612d451977aef47987199095b6570718b0ef24c544f3a08531a2de5e4c6620`).
- `Documentation/Reliability.md` → `Documentation/History/Cycle-023/Reliability.md` (SHA-256 `1f49b3644388241ee1b2c391dca1cd286fb8a255260fc7fc2667e59680428c29`).
- `Documentation/STATE.md` → `Documentation/History/Cycle-023/STATE.md` (SHA-256 `da9db181d3842d545923a9aa8f1ad6ffa5343195e93925e8e2b5db57230af0e8`).
- `Documentation/Testing.md` → `Documentation/History/Cycle-023/Testing.md` (SHA-256 `ce6eef1ccc1d67a69ae01bf78dcf4a67c1d55d57c25110e773b70dc709691646`).
- `Documentation/test-results.txt` → `Documentation/History/Cycle-023/test-results.txt` (SHA-256 `4df49b8137164d8c23c0dfe39377892c6ac3f0be5c3a90a668f160248dda3b77`).
- `README.md` → `Documentation/History/Cycle-023/README.md` (SHA-256 `bd6eaf8b27da61190d412ef173b17e45c9e2042020464a73b5336f4286ca3099`).
- `SHA256SUMS.txt` → `Documentation/History/Cycle-023/SHA256SUMS.txt` (SHA-256 `fdea63ef5195242226f95e5cc7cc80935e7ec464512d69a6d2804024b62164a0`).


Preservados todos os arquivos da baseline e histórico. Nenhuma nova dependência, alteração de estudo de referências ou PRO-Spec. Próxima LLM recebe o ZIP + SHA e devolutiva K.
