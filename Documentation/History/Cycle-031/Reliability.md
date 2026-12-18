# Ciclo 030 — inconsistência por aba, prova contextual e diagnóstico

## Relato atual e preservação
O usuário relata na 0.9.4: “Voltou a funcionar de certa forma, mas ainda está MUITO inconsistente. Existem abas que funcionam, abas que não funcionam.” Solicita restaurar a qualidade da 0.8.3 e criar ícone para TabCopy PRO. A correção anterior é parcial em campo; nenhum S é aprovado por associação. Sem diagnóstico do mesmo incidente, não se sabe se a falha de uma aba é clique, entrega, conteúdo do clipboard ou operação do worker. Não atribuir causalidade universal à UIA, Bitwarden ou instant-cut.

Continuamos da 0.9.4 integral verificada; fonte 0.8.3 também verificada. History/Cycle-030/comparison-0.8.3-0.9.4.tsv compara hashes do runtime e testes. A comparação demonstra que a 0.9.4 tinha TabStrip.ahk idêntico à 0.8.3, AHK de contexto/guard/emissão equivalente nos blocos ancorados em hash e mesmos registros/handler. Portanto o retorno literal não garante a mesma resposta de Windows/Chrome, da configuração local ou da seleção. Não inventar mudança no detector em 0.9.0; a cronologia anterior continua a seguir como história.
 
## Achados e grau de evidência
| Achado | Evidência | Tratamento |
|---|---|---|
| Calibração antiga substituía toda detecção daquele monitor/DPI/modo. Fora da faixa manual, nenhuma prova automática era tentada. | Defeito de código demonstrável, já presente na 0.8.3 e recuperado na 0.9.4. Não sabemos se o perfil do usuário tem calibração ativa. | Auto HTCAPTION/UIA primeiro. Contingência manual apenas com provedor inicialmente indisponível, dentro da faixa calibrada; rejeição explícita não pode ser contornada. |
| UIA rejeitava papel inicial que não fosse Tab/TabItem/Text/Image, antes da caminhada. | Defeito latente em ambas as versões. Microsoft documenta Pane como filho de TabItem, além de Image/Text. Não sabemos o papel dos pontos específicos do usuário. | Permitir apenas wrappers passivos Pane/Group/Custom adicionais e buscar prova verdadeira de TabItem (os wrappers novos não podem ser aceitos apenas por TabList); todos os controles interativos, geometria, raiz e PID continuam comprovados. Nenhum generic wrapper isolado autoriza operação. |
| Seleção consultada só após esperar setBadgeBackgroundColor/BadgeText/Title. Instant-cut ainda esperava windows.get antes de query. | Ordem antiga observável em código; teste controlado simula atraso cosmético e mudança da seleção, comprovando a nova consulta imediata. Não prova ocorrência real no perfil. | Execute inicia antes de aguardar badge; o badge final espera inicial para não mostrar estado antigo. Recorte solicita query em paralelo a windows.get, conserva revalidação completa antes de remoção. |
| X recusa pendingUrl, arquivo sem acesso, seleção não suportada, recuperação cheia. | Comportamentos verificáveis; pendingUrl já era rejeitado pelo move.js da 0.8.3; não atribuir essa segurança ao revamp. | Preservar recusa e informar código específico em lastCommand, inclusive clipboard e remoção incerta. Não fechar depois de uma falha. |
| Diagnóstico anterior apenas “concluído (falha)” para X, lastCopyOutcome genérico. | Lacuna reproduzível no código. | operation-status.js, código fixo por etapa. Popup mostra motivo, AHK mostra role path, DPI/Y/mode/tempo, delta de soltura/arraste quando aplicável. |
| Foco, entrega Chrome, concorrência, teclas técnicas, sequência clipboard, atraso antes de MouseUp. | Riscos ainda reais, sem trace em campo. | Preservar gate e guarda; não trocar transporte, não injetar teclas de terceiros, não ampliar prazo. Obter diagnóstico correspondente em Q. |
 
Fontes primárias consultadas neste ciclo: Microsoft Learn [TabItem Control Type](https://learn.microsoft.com/en-us/windows/win32/winauto/uiauto-supporttabitemcontroltype), [UI Automation Tree Overview](https://learn.microsoft.com/en-us/windows/win32/winauto/uiauto-treeoverview), [Control Type Identifiers](https://learn.microsoft.com/en-us/windows/win32/winauto/uiauto-controltype-ids); [Chrome Tabs](https://developer.chrome.com/docs/extensions/reference/api/tabs) documenta pendingUrl e url efetiva. Consulta 17/12/2026. Evidência de documentação é sobre contrato API, não prova do Chrome específico do usuário.

## Protocolo de diagnóstico
Quando falhar C/V não destrutivo, antes de tentar novamente, anotar clique (título, favicon, aba estreita, fixa, grupo, vazio, campo), versão, modo da janela, hora; ler AHK bandeja > Diagnóstico e popup > Diagnóstico e compatibilidade. Se não houve recebimento no Chrome e AHK registrou nativo/cancelado, o estágio foi intenção; papel UIA/tempo/delta indicarão o motivo. SendInput 6/6 sem recebimento indica investigar associação/foco/entrega. Recebido, código de falha indica operação (ex.: source_pending). Se C pelo popup funciona na MESMA seleção mas teclado não, isola caminho contextual/entrega sem provar qual componente; se falha em ambos, coletar motivo do worker. Não executar X em trabalho real, não repetir recorte incerto; não copiar URLs/clipboard/título/perfil nos logs. A solicitação de diagnóstico foi enviada durante o ciclo e não houve retorno disponível até a entrega. Se necessário A/B 0.8.3/0.9.5 no mesmo Windows, perfis e abas descartáveis, um AHK por vez, preservar ID e recuperação, não desinstalar, não usar 0.9.3.

## Validação e continuidade
175 testes Node aprovados, incluindo sete novos (modelos UIA/calibração, diagnóstico não sensível, ícone, query antes de badge/metadados e erro por comando); 16 testes Python do verificador. O hash da referência preserva blocos não modificados, incluindo SendChord/Dispatch. AHK SelfTest agora checa políticas puras, mas NÃO foi executado no Windows. Tentativa de smoke Chromium real em Linux abortou no startup pois /usr/lib/chromium/chromium não existe (sem execução do browser). Tests/browser-smoke.py foi atualizado para o contrato de fechamento imediato; não declarar aprovado. Gate Q01–Q08 obrigatório. Não avançar PRO-01/02 até prova real.
 
## Históricos anteriores — não normativos (0.9.4 e anteriores)
# Ciclo 029 — causa de conflito confirmada e restauração seletiva

## Relato de campo
"Fiz testes, e está MUITO inconsistente. O ctrl c não funciona de jeito algum, ctrl x funciona de vez enquando, ctrl v está abrindo meu popup do bitwarden (sempre existiu essa extensão, e agora que começou a abrí-la). A confiabilidade está REALMENTE MUITO RUIM. Estava funcionando perfeitamente na versão 0.8.3 antes de implementar o instant-cut e modernizar o popup da extensão." Usuário pede comparar 0.8.2 a 0.9.3, restaurar inteiramente comportamento 0.8.3 e manter instant-cut + popup. Reprovação qualitativa de C/X/V do ciclo 028, não contamos tentativas nem inferimos cenário de grupo.

## Evolução verificada (seis ZIPs originais, manifesto e hashes externos)
| Base | Modificação em relação à anterior | Consequência |
|---|---|---|
| 0.8.2 | K/U/X, um lote de 6 eventos. Guard 30 s com exceção rápida de 1500 ms e teste de posição na faixa | Antecedente, não contrato atual. |
| 0.8.3 | Regra uniforme de 3000 ms pelo clique completo, elimina extensão de prazo na faixa, protege epoch e fila | Última que o usuário confirmou funcionar perfeitamente. |
| 0.9.0 | TabCopy.ahk igual à 0.8.3 após normalizar somente a versão; TabStrip.ahk idêntico. Manifest mesmos IDs e teclas. Alterou background, protocolo, move e popup para instant-cut. | As novas funções em worker não mudaram o reconhecimento de clique/emissão. A falha inicial em aba real não é explicada por mudança de atalho; campo sem diagnóstico conclusivo. |
| 0.9.1 | TabStrip retirou filtro inicial de papel UIA; AHK restante essencialmente igual, IDs e teclas intactos | Tentativa de corrigir falha de aba real; não confirmada. |
| 0.9.2 | Novos IDs v2, 4 teclas numéricas, dois sinais em 12 eventos, 1 s de correlação, removeu leitura de letras do INI. Popup moderno e popup-keyboard. | Nova dependência de registro, preparo e entrega em ordem; não havia razão para supor robustez Windows, regressão total relatada. |
| 0.9.3 | IDs v3 e L/Y/F, ainda ignorava preferências do INI, filtro MSAA e supressão física de teclas técnicas. Handler de um evento | Duas colisões atuais comprovadas, problema de C/V explicado. X intermitente não identificado de forma conclusiva. |
| 0.9.4 | Recupera TabStrip e blocos centrais do AHK, IDs/teclas e handler original; mantém instant-cut, protocolos e revamp, adiciona guard de configuração e instância única de melhor esforço | Candidato de restauração com evidência de equivalência de fonte, aguardando homologação Windows. |

## Evidência causal específica
A versão 0.9.3 tinha no manifesto e no AHK:
- Ctrl+Shift+L para a ação de cópia. Bitwarden usa essa combinação por padrão para autofill; pode resultar em mudança de foco ou preenchimento de campos, e não em cópia de abas.
- Ctrl+Shift+Y para colagem. Bitwarden usa essa combinação para ativar a extensão; coincide diretamente com o popup reportado.
- Ctrl+Shift+F para recorte; não coincide com os padrões verificados do Bitwarden. Intermitência pode estar relacionada a registro, foco, UIA ou script concorrente; não temos evidência de campo que permita afirmar a causa.

Fonte oficial Bitwarden: https://bitwarden.com/help/keyboard-shortcuts/ (inclui também Ctrl+Shift+N para bloqueio). Fonte Chrome Commands: https://developer.chrome.com/docs/extensions/reference/api/commands (associação pode não ser registrada se outra extensão já a usa; getAll retorna os comandos ativos apenas da própria extensão). Consulta realizada no ciclo 029, 17/12/2026. Não houve acesso ao perfil do usuário. Não culpar Bitwarden e não recomendar desativá-lo. Não disparar atalhos de credenciais em ambiente real de teste. Não presumir que houve preenchimento ou divulgação de credenciais.

## Decisão e garantia de preservação
- Restaurar o caminho inteiro, não apenas trocar as letras novamente: IDs copy-tabs, paste-tabs, cut-tabs; K/U/X e configuração histórica; TabStrip.ahk literal; BrowserHwnd/Context, gate/epoch, BuildChord, SendChord/WaitRelease/Dispatch, hotkeys e handler Chrome literal. Teste hash em Tests/stable-baseline-regression.test.js ancorado em 0.8.3 verificada. Não alterar novamente por hipótese.
- A 0.9.4 adiciona somente proteções de inicialização/configuração: rejeita letras L/Y/N e duplicatas, mantém INI válido e não habilita configuração inválida; se detectar outra instância TabCopy.ahk, pede encerrá-la. Diagnóstico mostra associações reais por perfil e AHK para comparação. Não renomear/alterar o perfil nem a configuração Bitwarden.
- O canal técnico restaurado pode ser acionado fisicamente (inclusive sem AHK); ao contrário do requisito de retirada de todas as teclas alternativas, a restauração literal privilegia estabilidade e oculta-as da jornada principal; o usuário usa C/X/V. Não declarar desativação física; não reintroduzir hooks especulativos. A necessidade de verdadeira comunicação sem teclas reservadas é uma questão futura de arquitetura e precisa de homologação independente. O recorte técnico direto é potencialmente destrutivo para o estado de página, mesmo com recuperação de endereços; não usar.
- Instant-cut, clipboard, protocolos, organização, tabs, CSS do popup e recuperação preservados byte a byte da 0.9.3. O popup recebeu somente versão e status de registro; worker recebeu bloco onCommand idêntico da 0.8.3, execução instant-cut inalterada. 
- Em ambiente sem Windows/AHK real, os testes não certificam detecção/comportamento de atalhos nem a 100% restauração em campo. Gate S01–S08 em Testing.md e isolar C/V antes de testar X. Sem novos incrementos PRO até esse gate.

## Históricos anteriores — não normativos
# Ciclo 028 — regressão total e recuperação da rota simples
## Investigação comparativa
Relato atual: “Desde a 0.9, entramos num mar de REGRESSÃO SEM FIM! Parou de funcionar completamente as operações, independente se clica numa aba, numa área vazia de abas, PAROU DE FUNCIONAR TUDO! O revamp do popup ficou excelente”. Aceitação visual não comprova ação de teclado. TC-04R reaberto como bloqueante.

| Versão | Mudança de arquitetura relevante | O que se sabe |
|---|---|---|
| 0.8.3 | Um clique comprovado, um comando, lote Win32 com 6 eventos; prazo 3000 ms | Última aceitação qualitativa de fluxo contextual. |
| 0.9.0 | Novo recorte imediato e esquemas; código AHK igual à 0.8.3 exceto versão | Regressão em abas reais relatada. Não atribuir ao recorte uma falha de detecção sem diagnóstico. |
| 0.9.1 | Retirada do filtro inicial de papel UIA; mantém prova de ancestral/raiz | Tentativa de correção de aba real; relatos inconsistentes. |
| 0.9.2 | Quatro registros numéricos novos, 12 eventos, duas entregas e correlação de janela/aba/1 s. Além disso popup reformulado | Falha generalizada relatada, inclusive área vazia. Introduz dependências de registro e perda de evento independentes da detecção. Não há ACK Win32→Chrome. |
| 0.9.3 | Restaura o builder e sender Win32 de uma combinação; três letras novas para não restaurar atalhos antigos; MSAA complementar; diagnóstico por registro | Candidato pós-regressão, suíte automatizada aprovada; Windows não executado. |

A falha exata de campo não está isolada: o fato de área vazia falhar apesar de prova HTCAPTION inalterada aponta para um defeito além do provedor UIA. Remover correlação da 0.9.2 elimina uma classe concreta de falhas: o worker antes rejeitava um único callback válido, perda do primeiro evento, reinício entre eventos, janela/aba divergentes ou prazo entre callbacks. O novo worker necessita de um único comando conhecido e fixa a janela antes do diagnóstico. Sem retry e sem abertura atrasada de abas. Reintroduzir teclas K/U/X violaria solicitação explícita. Registros v3 usam três letras diferentes; o AHK suprime seus acionamentos físicos no Chrome com modificadores fisicamente pressionados, mas não autentica entrada para o worker se o AHK estiver encerrado. A supressão deve ser homologada junto do transporte no Windows. Uma eventual arquitetura sem nenhuma associação técnica requer solução própria estudada (não é requisito de calibração).

A falha em aba real precede a mudança de transporte, logo também merece correção independente. A rota UIA aprovada historicamente conserva prova de raiz, PID, retângulo e papéis. Acrescentada via MSAA para falta de prova, não para suplantar controles explicitamente negados. O último clique, epoch, prazo, estado da janela e guard continuam obrigatórios; calibração antiga não impede auto da região restante. O caso de provedor MSAA lento/devendo responder não tem garantia de interrupção: não descrever a nova rota como aprovada ou universal.

## Decisão de preservação
Núcleo de recorte imediato, recuperação, protocolos, organização, clipboard e criação sem pausas preservados byte a byte da última versão. O popup foi preservado visual e funcionalmente (versão e diagnóstico de registro mudam). Retardar PRO-01/02 até R01–R08, pois expandir funcionalidades agora aumenta dificuldade de diagnóstico. Gate de saída e encaminhamento são definidos em STATE e Testing.

## Evidência anterior, não normativa
# Ciclo 027 — comunicação interna e estado de campo
Relato qualitativo positivo à época do ciclo 027, sem contagens K ou versão explícita (histórico, anterior à reprovação do ciclo 028). A base 0.9.1 foi preservada e o detector não sofreu mudança funcional. AHK agora usa 12 eventos Win32 em um lote; o Chrome requer dois sinais correlacionados e de uso único. A extensão já não aceita os IDs antigos como entrada de teclado. Não confundir a janela de 1 s do par e os 3 s do clique. Se não funcionar, correlacionar registro interno no popup, diagnóstico AHK e último comando. O restante deste documento é histórico e seus números de eventos anteriores não se aplicam à 0.9.2.

# Confiabilidade — estado 0.9.0
O usuário relatou funcionamento correto após 0.8.3, sem contagens K individuais. O contrato do último clique permanece. O ciclo 025 altera o recorte para fechamento imediato após recuperação e publicação. As análises abaixo são históricas. Consulte Architecture.md para o contrato atual e Testing.md para I01–I08.

A recuperação local reduz perda de endereços, mas não preserva estado de sessão. Chrome pode recusar páginas internas e de extensão. Falha de remoção pode ser parcial. Não repetir automaticamente. Arquivos exigem autorização no perfil de destino.

# TC-04R — investigação de confiabilidade contextual (ciclos 022–024)

## Evidência de campo

Em 17/12/2026 o usuário informou homologação TC-04 de 0.8.0: G01, G02***, G03, G04, G05, G06 aprovados; nenhum explicitamente reprovado ou não testado. Ressalva G02: intermitência de copiar, colar e Ctrl+X entre abas/perfis; mesmo detalhe em todas operações, às vezes funciona muito bem e às vezes não. Suspeita de posição do mouse, não prova de causa. G02 é **aceitação condicional**, transporte contextual reaberto em TC-04R, organização aprovada nos resultados bem-sucedidos. Não há log por tentativa, coordenadas ou versão exata Chrome/Windows. Nenhuma indicação de remoção indevida. Não alegar conclusão nem regressão específica de grupo por inferência.

## Contrato vigente — ciclo 024 / 0.8.3

Relato literal em HISTORY.md: "Melhorou muito!", seguido da solicitação de aproximadamente 3 s para todos C/X/V com validade do último clique, não do cursor, e cancelamento ao clicar fora das abas. É evidência qualitativa positiva da 0.8.2; sem contagens K, não homologar por inferência. O código anterior mantinha 30 s sobre a faixa e apenas 1,5 s fora, e permitia prosseguir fila capturada após o prazo rápido. Apenas aumentar 1500 para 3000 não cumpriria a regra única.

| Situação | Resultado esperado 0.8.3 |
|---|---|
| Clique concluído na região válida (auto, caption ou manual explícito), C/X/V em até 3000 ms, janela ativa e mesma geometria/DPI/modo, guard vivo | Uma ação contextual. Cursor pode estar sobre a barra, página ou outra janela; não troca o alvo. |
| Mouse apenas movimentado; clique válido anterior expirou ou foi consumido | Atalho nativo; passar/voltar cursor à barra não rearma. |
| Novo clique de botão esquerdo fora da região, mesmo se cursor retornar à barra dentro dos 3 s anteriores | ClearIntent antes de testar a nova região; epoch incrementado, fila anulada, envio em preparo cancelado. Somente novo clique válido habilita outra ação. |
| Arraste, clique não concluído, mudança de janela/geometria/DPI ou prova rejeitada | Nenhuma ação TabCopy; não presumir intenção. |
| C/X/V durante prova pendente | Mesma captura provisória única no candidato superior (0–70 DIP), sem exigir posição atual. Exige prova real, epoch, guard e prazo em publicação/dispatch. Se rejeitado, cancelamento seguro, não replay automático de tecla capturada. Campo próximo à faixa pode ter uma tecla recusada enquanto UIA resolve; testar K09/K11, não confundir recusa com sucesso da edição. |
| Ação aceita dentro do prazo antes da espera pela soltura física | Pode concluir a emissão após o prazo se não invalidada; prazo de clique não é timeout de execução/clipboard ou de transferência. Origem precisa permanecer ativa até envio; cada destino tem novo clique e prazo próprio. |
| C/X recente e clipboard não confirmado ou alterando | Filtro de frescor, protocolo e fechamento automático seguro anteriores preservados. |

O relógio monotônico conta da soltura amostrada. InputHook T3 protege guard, ClickWithinWindow limita inclusive a antiga rota sobre a faixa, e nenhuma função de roteamento consulta posição viva. Retirados KeyboardRowContains/CursorInClickRow e InTabStrip (não utilizado). Captura após prova e retomada da fila usam exatamente o mesmo gate; não continuar fila expirada. Região manual continua opt-in e comprovada pelo método geométrico existente, não recebe autorização só por tempo. ClearIntent é executado em transição Critical curta, com A_IsCritical para não desligar criticidade que já existia no chamador; não é garantia de atomicidade com eventos físicos. Referência técnica consultada [Critical/A_IsCritical (documentação AHK v2, espelho)](https://doggy8088.github.io/AutoHotkeyDocs/docs/lib/Critical.htm).

Limitações anteriores (amostragem de mouse, UIA, foco, concorrência do worker, clipboard, ausência de ACK) continuam. Nenhum aumento de delay, nenhuma nova permissão ou mudança de protocolo/host/fechamento. Próximo passo K11, K07–K10 e restantes critérios K sem contagem comprovada.

## Investigação histórica — ciclo 023 / 0.8.2 (regra de 1,5/30 s superada)


O relato literal está em HISTORY.md: 0.8.1 funciona muito bem com mouse corretamente posicionado e ritmo cadenciado; ao terminar seleção, deslocar rapidamente cursor para outra janela e pressionar Ctrl+C/Ctrl+X ou Ctrl+V, operação deixa de ser contabilizada. Não foi informado resultado formal K01–K06 nem contagens. Não houve relato de fechamento indevido. A observação é consistente com uma condição **confirmada por leitura do código** anterior: ClickStillCurrent exigia posição instantânea do cursor sobre o HWND original e dentro de KeyboardRowContains tanto na publicação do reconhecimento quanto no roteamento. Assim o cursor podia sair durante UIA, impedindo armar a intenção, ou depois, enviando Ctrl nativo. A prova é do mecanismo, não reprodução física Windows e não explicação demonstrada para toda falha.

### Correção e contrato de segurança

| Situação | Resultado esperado 0.8.2 |
|---|---|
| Clique automático concluído, prova UIA/HTCAPTION válida, janela ativa e geometria/DPI/modo iguais, cursor na faixa | Rota faixa, uma ação até 30 s com guard. |
| Mesmo clique, down/up dentro de 5 DIP por eixo, cursor já fora da faixa ou sobre outra janela, idade <=1500 ms da soltura amostrada | Rota rapida, sem exigir cursor sobre janela original. Ativa continua sendo a janela clicada. |
| Reconhecimento pendente e cursor fora da faixa | Captura provisória única somente candidato de caption conservador, mais condição de soltura; executar só quando provado na mesma geração. Pode concluir depois do limite se foi capturado dentro dele e guard segue válido. Não renovar prazo. |
| Cursor fora e idade >1500 ms, calibração manual ou clique não estacionário | Sem rota rápida. Rota faixa original permanece quando aplicável. |
| Clique em texto, nova ação que invalida guard, alteração de janela/geometria/DPI, scroll/tecla invalidante | Não aproveitar intenção antiga; edição permanece nativa nos contextos válidos. Não basta hover. |
| Trocar foco/clicar outra janela antes da emissão da origem | Cancelar operação que perdeu contexto, nunca enviar a nova janela por adivinhação. Soltar teclas antes de mudança de foco. |
| Paste contextual após C/X capturado, sequência Win32 ainda igual à origem ou leitura instável/indisponível | Recusa antes de enviar, sem colar pacote conhecido como anterior. Não limpar clipboard e não repetir; confirmar atualização e fazer novo clique explícito. |
| Outra aplicação escreveu clipboard, publicação atrasada, worker ocupado ou encerrado | Sequência não prova autoria/conclusão; protocolo/guard existentes continuam obrigatórios. Investigar status/ACK se recorrente. |

A janela anterior de 1500 ms foi **decisão de engenharia conservadora e revisável**, não latência exigida nem espera adicionada. Equilibra gesto fluido e retomada da edição nativa: clique deliberado em abas seguido de atalho imediato presume intenção de abas mesmo se apenas movimentou mouse para a página, até o limite; clique no campo ou outra ação invalidante restaura comportamento de texto. Não há polling, delays de abertura, novas permissões, captura global de Ctrl, mudança em protocolo/host/fechamento. Comparação de tempo monotônica com GetTickCount64; não se renova pela demora de UIA. A fila é reservada por epoch, snapshot em Critical após prova, sem COM dentro da transição. A liberação de Busy limpa chave/alvo na mesma transição crítica para evitar apagar o destino de um comando novo. Filtro de sequência avaliado ao capturar e antes do envio de C/X; leitura de V amostrada antes/depois e revalidada antes de saída. Zero significa desconhecido; recusado. Referência oficial consultada: [GetClipboardSequenceNumber (Microsoft)](https://learn.microsoft.com/en-us/windows/win32/api/winuser/nf-winuser-getclipboardsequencenumber), delayed rendering pode adiar mudança da sequência. É condição necessária de frescor recente, não autenticação de confirmação do produtor. Não alterar autorização de move nem inferir protocolo válido de sequência.

Limites residuais específicos: Context() amostra posição/foreground na thread de soltura, não é captura de coordenada imutável do evento de kernel. Movimento antes da amostragem, COM/UIA lento, janelas que mudam e voltam sem ação observada, falhas de injeção/UIPI ou comandos simultâneos podem continuar recusando. Entre validação e emissão/clipboard do Chrome há corrida residual. Trabalhador de origem pode estar ocupado, abortar ou publicar outro pacote; nova escrita por outro processo também altera sequência. Se necessário e comprovado por K, estudar correlação explícita ponta a ponta source ID/ACK e alvo sem relaxar guard; não implementar espera, fila automática, atraso artificial ou reenvio cego. Nenhum argumento de 100% de blindagem sem homologação.
 
## Cadeia de diagnóstico histórica 0.8.0 → 0.8.1 (ciclo 022)

Tabela preservada como evidência do ciclo anterior; a condição de cursor acima foi efetivamente alterada no 023. As demais hipóteses continuam abertas conforme evidência.

| Etapa | Prova no código 0.8.0 | Possível impacto | Causa de campo demonstrada? | Tratamento 0.8.1 |
|---|---|---|---|---|
| MouseDown | ClearIntent reseta PressHwnd; Context(true) antes de publicar PressContext/PressHwnd; release usa HotIf PressHwnd != 0 | Clique muito rápido enquanto estado ainda se monta pode perder reconhecimento, depender de ordem de threads | Não | Transição curta Critical com finally; sem UIA/espera dentro; testar rapidez real. |
| MouseUp | zera PressHwnd/PressContext, calcula Context e valida HWND antes de publicar Resolving e iniciar InputHook | Shortcut chega na lacuna, roteado nativamente; fila existente só funciona durante resolução | Não | Transição crítica curta até validar release e iniciar guard; resolução sem critical, checar epoch antes de UIA. |
| Reconhecimento | UIA TabItem/TabList, prova de raiz, caption e geometria; controles excluídos; COM soft timeout | Elemento/timing/layout pode não oferecer prova; blank titlebar só em caption válido | Não | Nenhum alargamento geométrico nem mudança COM sem evidência; diagnóstico e casos específicos. |
| Cursor no atalho | ClickStillCurrent exige HWND ativo e sob cursor, mesma geometria/DPI/modo; KeyboardRowContains usa teto 55 DIP ou y reconhecido, até 70; não depende do retângulo exato clicado após prova | Sair da faixa, passar por região fora dos limites ou mudar janela deixa atalho nativo. É intenção de segurança, mas pode parecer inconsistente | Mecanismo confirmado pelo código; correlação com falhas não comprovada | Medir y do clique/cursor DIP no nativo rejeitado quando existe snapshot, modo e detecção; não reduzir proteção sem validar textos. |
| Guard | InputHook V L0 I1 T30; tecla/evento/click/scroll podem terminar intenção; uma operação por clique; exclusões SC e VK | Alt+Tab, F6/Ctrl+L, clique na página, expiração, outro atalho ou rolagem cancelam | Não | Manter; ring de eventos e motivos. |
| Intercepção e soltura | #HotIf e Dispatch revalidam; 0.8.0 obtém alvo via BrowserHwnd novamente após TabIntent; KeyWait key e cada modificador (2s por etapa) | Janela pode mudar entre prova e captura do alvo; Ctrl mantido ou alteração durante espera cancela | Não (lacuna de código) | Target do ArmedClick original, publicação do Busy e consumo sob Critical curto; se prova sumiu, não adivinhar alvo novo. Sem timer/retry; K03/K06 cobrem ritmo/foco. |
| Clipboard na colagem | A_Clipboard pode aguardar até timeout; 0.8.0 checa foco antes da leitura, não depois | Pass-through ou chord podem ser enviados com contexto mudado durante preparação | Não (risco de segurança detectado) | Revalidação adicional imediatamente após leitura, antes do SendEvent/SendChord. |
| Recepção do Chrome | SendInput retorna número de eventos; no worker 0.8.0 aguarda storage.session antes de obter janela fallback | atraso de diagnóstico ou mudança de foco entre evento e lookup; janela fallback pode não corresponder | Race reproduzida em **mock** com mudança de foco durante gravação; não reproduzida Windows | Resolve janela do evento antes de registro assíncrono, executa sem depender da conclusão da gravação. Teste simula foco 42→99 e storage pendente. |
| Worker/clipboard | singleFlight por worker; offscreen abre/fecha, pode falhar, diagnóstico fixo | concorrência indevida, clipboard anterior, comando sem novo resultado | Não | Sem fila automática, sem retry e sem alterar protocolo; comparar logs e popup. |
| Transferência interperfil | host confirma guard/snapshot, destino e origem; falhas ou worker suspenso não autorizam fechamento | recorte/colagem funcionam mas origem pode ficar por recusa legítima, distinto de falha de atalho | Não | Host/guard/remoção byte-idênticos. Distinguir prepared e closed, não simular sucesso. |

Critical é mecanismo de agendamento AHK, não prova de atomicidade física nem garantia de entrega. Evita interrupções pelas threads ordinárias durante os setups curtos de clique e dispatch; chamadas Win32 ainda podem atrasar e #HotIf tem limite. Foi mantido fora de COM, espera de tecla e clipboard. A eficácia sobre clique físico rápido e latência exige Windows. Não usar Critical mais amplo, retardar abertura ou desativar limites de hotkey. Se piorar responsividade ou surgir popup, suspender e restaurar baseline; investigar agendamento/contexto com evidência. Não confundir race comprovada do código com causa de todas as falhas do usuário.

## Diagnóstico e proteção de privacidade

Diagnóstico da bandeja preserva última operação C/V/X e adiciona os 12 últimos eventos de operação em memória da sessão (hora, etapa/motivo fixo, status da detecção; somente em rejeição nativa com snapshot, Y relativo DIP do clique/cursor, modo e idade do clique; intenção clique quando interceptado). Não salva histórico, captura texto, título, conteúdo do clipboard, ID/perfil ou URLs. Ao abrir bandeja o cursor naturalmente deixa a janela: **não** interpretar posição atual mostrada no topo como posição no momento de falha. O histórico registra o evento anterior. Screenshot do diagnóstico e do popup (somente partes não privadas) basta se falhar. Não copie conteúdo para relatório se houver recorte ativo; qualquer clipboard novo pode invalidar recibo.

| Resultado no diagnóstico | Próxima ação isolada |
|---|---|
| não acionado | Chrome ativo + AHK ativo? Houve evento físico? conferir atribuição somente se necessário; não alterar atalho diário. |
| nativo: sem clique confirmado / guard encerrado / identificação ausente | comparar aba real vs vazio, y dentro vs fora; intervalo clique→tecla, Ctrl/Shift soltaram? Ver detecção e linha temporal. |
| nativo: janela inválida ou intenção de 3 s expirada | comparar idade, y e modo, mesmo monitor/janela; repetir clique na barra sem calibrar. |
| intenção: clique | verificar resultado no popup; reconhecimento/aceitação do AHK não comprova recepção/publicação do Chrome. |
| cancelado: clipboard ainda não confirmado ou alterado / mudou antes do envio | conferir publicação da origem; não repetir automaticamente. Se origem publicada com sequência diferente e recusa persistente, investigar clipboard renderizado, concorrência e estado. |
| aguardando reconhecimento / clique invalidado | verificar clique rápido, novo clique, alteração de foco, wheel; sem retry automático. |
| cancelado: contexto mudou / teclas pressionadas | cancelamento deliberado; avaliar condição antes de repetir. |
| SendInput N/6, N<6 | falha de injeção; não reenviar automaticamente. |
| SendInput 6/6 sem novo Último comando | emissão local não garante recepção; testar comando interno físico uma vez para isolar, não fluxo final. |
| Último comando recebido/concluído (falha) | worker respondeu/diagnosticar Cópia/Transferência, clipboard ou busy. Distinguir perfil A/B. |
| closed_local/native não aparece, origem intacta | ver códigos move; confirmar ambos lados, nunca forçar remoção; M09/perda guard é recusada por design. |

## Plano progressivo se ainda houver falhas
1. Com K01–K11 (prioridade K11 + K07–K10) obter contagem de tentativas, não apenas "funcionou uma vez". Correlacionar etapa, cursor, ritmo, blank/tab, perfil, DPI/modo. Se handler não recebe, investigar #HotIf e eventos de mouse; se guard se encerra, correlacionar UIA e InputHook; se 6/6 e Chrome não recebe, investigar foco de Chrome/atalhos internos. Se popup também falha, priorizar worker/protocolo/host, não aumentar faixa AHK.
2. Considerar cache de prova de geometria por janela somente após confirmar problema de UIA, invalidação por resize/DPI/layout/fechamento, não cache de autorização de remover. Preferir sinais semânticos de foco de barra e foco de texto ao relaxamento de coordenada, mas providers variam. Não confiar apenas no cursor ou título da janela e não interceptar Ctrl global ou ler campos de texto. Avaliar notificação de foco/semântica sob demanda e eliminação futura da dependência do cursor em conjunto com K06/K09; hipótese de arquitetura, não garantia. 
3. Avaliar tratamento de cliques em janela ainda não ativa, seleção multi, área vazia real, mudança de monitor/DPI, titlebar especial; comparar logs e medição P. Somente ajustar onde teste demonstrar. Se necessário, fallback popup permanece como alternativa real sem alterar atalhos. Calibração não deve virar requisito. 
4. Se comportamento ambíguo com pacote em clipboard, priorizar evitar colar em texto/fechar origem; nenhuma reexecução automática. Revisar negativos de digitação e edição antes de adotar heurística mais permissiva.
5. Quando K01–K11 homologados sem inconsistência no conjunto definido, fechar TC-04R e avançar PRO-01. Teste finito não garante 100% de confiabilidade em todo ambiente; continuidade mantém riscos R-02/R-04. Se erro crítico, parar movimentação (origens indevidas, vazamento de pacote) e trazer evidência redigida.

Implementação da 0.8.3 é um candidato de estabilização e instrumentação, não declaração de cura das falhas observadas. Testes Node estáticos/mocks e validação de pacote em CHANGESET/test-results. 
