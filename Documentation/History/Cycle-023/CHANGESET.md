# Entrega e evidência — TabCopy 0.8.2 / ciclo 023
Base integral: TabCopy-0.8.1-pro-foundation.zip, SHA-256 `db7243d5e54cca2f67144f919900ab83cca8a86fdf6a845f8dde259214612db4`. Verificada diretamente contra sidecar, manifesto e árvore original; não há política cumulativa. Desenvolvimento em cópia separada. Pacote integral; extensão, AHK, fonte e binários host, testes, ferramentas e documentação.

## Solicitações, decisões e resultado
| Solicitação | Implementação e evidência |
|---|---|
| Copiar/recortar/colar enquanto já move o mouse | Código anterior dependia de ponteiro sobre mesma faixa inclusive após prova. 0.8.2 separa prova de janela de posição do cursor; apenas clique automático estacionário e comprovado conserva intenção fora da faixa até 1500 ms monotônicos, sem espera. Captura provisória estrita, revalida epoch/guard/alvo. K07/K08 pendentes. |
| Evitar regressão de edição | Novo clique/tecla invalidante, scroll, janela/geometria/DPI/modo incompatíveis e prazo conservador preservam contrato; hover nunca arma; manual requer faixa como antes. Testes estáticos e K06/K09. |
| Proteger transferência rápida | Filtro de frescor de sequência clipboard após C/X capturado; leitura de V antes/depois, número não-zero, revalidação antes de emitir; nunca repete automaticamente ou altera conteúdo do clipboard. Não é confirmação autenticada; K10. Guard, protocolo, host, organização e remoção byte-idênticos. |
| Concorrência | Prova e snapshot de comando pendente sob transições curtas Critical pós-COM, reserva por epoch; release de Busy/chave/alvo protegido. Sem polling, sem delay de abertura, sem novas permissões/atalhos públicos. |
| Continuidade | README e entrypoint, STATE como roadmap único, histórico literal do relato, Testing K01–K10, Architecture, Reliability, MAINTAINING, AGENTS. Arquivo histórico preserva originais. PRO-Spec, ReferenceBenchmark, hashes de REF-001/002 e backlog permanecem idênticos. |

Política nova: 1500 ms é janela de elegibilidade, não retardo. Janela clicada deve continuar ativa até emissão e teclas devem ser soltas antes de ativar destino. Se movimento preceder amostragem real da soltura ou clipboard não for publicado, ainda pode haver cancelamento; não simular autorização para suprimi-lo. Risco residual e plano futuro de ACK/correlação estão em Reliability.md. O resultado cadenciado de 0.8.1 é qualitativo, não homologação K formal. Nenhuma implementação PRO-01–05 antecipada.

## Testes e limites
- 140/140 Node (132 anteriores, ajustes de asserções aos contratos/versão, +8 verificações estáticas em ahk-rapid-intent). 16/16 verificador; 32 arquivos JS node --check; 5 Python AST. Comandos e resultados completos em test-results.txt.
- Autoteste AHK ampliado com limites temporais/seq; não executado sem Windows/AHK. Nenhum teste estático é execução do intérprete/hook/UIA. Gate K01–K10 pendente (prioridade amostral K07–K10), sem garantia universal de confiabilidade. Sem simular aprovação. Host e todos módulos funcionais Extension byte-idênticos; não repetir smoke Go/Windows/Chromium de ambiente bloqueado. Não medido desempenho instrumental.
- 33 links locais e âncoras vigentes verificados; 13 originais documentais arquivados comparados por bytes/hash, nenhum arquivo de baseline excluído. Referências técnicas e especificação de produto conservadas. Referência crua continua fora por licença/proveniência; não usar código de terceiros.
- SHA-256 interno para cada arquivo exceto o próprio manifesto; SHA externo do ZIP e CRC; extração limpa e comparação por caminho/hash executadas após fechar este relatório (evitar auto-hash circular). SHA comprova consistência, não autenticidade.

## Alterações de runtime
- AutoHotkey/TabCopy.ahk: ClickWindowCurrent/CursorInClickRow/ClickStillCurrent; comprovado vs cursor, monotonic TickNow, MouseUp/Dispatch, SourceClipboardSeq, diagnóstico, ajuda, versão.
- AutoHotkey/TabStrip.ahk: RapidClickEligible, SourceClipboardReady (políticas puras); detector UIA/caption/geometry anterior preservado.
- Extension/manifest.json, Extension/popup.html, Iniciar-TabCopy.cmd, package.json: identificação apenas. Host 0.6.0 preservado. Sem mudança no protocolo 3.
- Tests: contratos antigos atualizados, oito novas verificações estáticas. Diff textual integral de arquivos runtime/testes alterados e novos: History/Cycle-023-runtime.diff (evidência, não patch de instalação; texto normalizado de fim de linha/BOM). Versão anterior integral preservada.

## Inventário e preservação


118 → 133 arquivos; 25 modificados no caminho, 15 adicionados, 0 removidos, 93 idênticos no mesmo caminho. SHA256SUMS.txt e este relatório são regenerados ao final; contagem inclui ambos.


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
- `Tests/ahk-reliability.test.js`
- `Tests/ahk-tab-recognition.test.js`
- `package.json`

### Adicionados
- `Documentation/History/Cycle-022/00_COMECE_AQUI.md`
- `Documentation/History/Cycle-022/AGENTS.md`
- `Documentation/History/Cycle-022/Architecture.md`
- `Documentation/History/Cycle-022/CHANGESET.md`
- `Documentation/History/Cycle-022/HISTORY.md`
- `Documentation/History/Cycle-022/History-README.md`
- `Documentation/History/Cycle-022/MAINTAINING.md`
- `Documentation/History/Cycle-022/README.md`
- `Documentation/History/Cycle-022/Reliability.md`
- `Documentation/History/Cycle-022/SHA256SUMS.txt`
- `Documentation/History/Cycle-022/STATE.md`
- `Documentation/History/Cycle-022/Testing.md`
- `Documentation/History/Cycle-022/test-results.txt`
- `Documentation/History/Cycle-023-runtime.diff`
- `Tests/ahk-rapid-intent.test.js`

### Preservação documental (mesmos bytes)
- `00_COMECE_AQUI.md` → `Documentation/History/Cycle-022/00_COMECE_AQUI.md` (SHA-256 `1d0fc445d8933f1f46d9a9dc791760436c4ce54d658d4dd1220eb7b6096c3b0c`).
- `AGENTS.md` → `Documentation/History/Cycle-022/AGENTS.md` (SHA-256 `5bfba84de42262b0775e608f6b2caed40e24f623aa853072308e707c18b6d211`).
- `Documentation/Architecture.md` → `Documentation/History/Cycle-022/Architecture.md` (SHA-256 `2daec1024af0858b07863940c7dd13d256968a439ee9ee6811348c3a146e4018`).
- `Documentation/CHANGESET.md` → `Documentation/History/Cycle-022/CHANGESET.md` (SHA-256 `8863087b59a7bdfa0d1726120e48f2fbbb9ced88b2d71234aa82efab96644255`).
- `Documentation/HISTORY.md` → `Documentation/History/Cycle-022/HISTORY.md` (SHA-256 `c831f8af4c03ff0c9e8dfc041773190539284eedae4bae89b0e12da19118f546`).
- `Documentation/History/README.md` → `Documentation/History/Cycle-022/History-README.md` (SHA-256 `a43f9f02be0b329881f4bc2fb3c55c081dc584624c8afb3e1d864c9b4d3f4a52`).
- `Documentation/MAINTAINING.md` → `Documentation/History/Cycle-022/MAINTAINING.md` (SHA-256 `016a649b9889f3dee3e3ec9807a852a9634642046babe0db8d47845c3e568a2c`).
- `Documentation/Reliability.md` → `Documentation/History/Cycle-022/Reliability.md` (SHA-256 `39309e2b71074d8d6d58413366819068ccd57b04bfddee1a8cb70963edb3f213`).
- `Documentation/STATE.md` → `Documentation/History/Cycle-022/STATE.md` (SHA-256 `2eb3527b51eb3fba606d830717f3325cbf2703995a47678d3090ab753f745d19`).
- `Documentation/Testing.md` → `Documentation/History/Cycle-022/Testing.md` (SHA-256 `b273bc9c73f8bc995ba45adf283b5cf4ecd3ba40119f5c8f73f87168e02b9645`).
- `Documentation/test-results.txt` → `Documentation/History/Cycle-022/test-results.txt` (SHA-256 `52f4a64fd1c2a10b223e06ce0cb3b787f47186d0af620bce1b62a7cc81697a2a`).
- `README.md` → `Documentation/History/Cycle-022/README.md` (SHA-256 `7d7310a8fee2d9fb6e0a266db94e9e870b50eb74d6332a8f3016e61aa67c7346`).
- `SHA256SUMS.txt` → `Documentation/History/Cycle-022/SHA256SUMS.txt` (SHA-256 `9a61cb2981d9f4b20691f68c883625cd76ce5a6aa980f52758f0f6dfc3d588bd`).


O estudo e requisitos PRO permanecem vivos em seus canônicos; arquivos históricos não são fontes normativas concorrentes. Próxima LLM recebe este ZIP + SHA e novo resultado de homologação, sem reconstrução ou memória do chat.
