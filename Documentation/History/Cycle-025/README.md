# TabCopy 0.8.3
**Pacote integral — ciclo 024, intenção pelo último clique.** Windows 10/11, Chrome 116+, AutoHotkey v2. Copie ou mova abas com Ctrl+C, Ctrl+V e Ctrl+X na barra de abas, inclusive entre perfis. Versão candidata após relato de melhora significativa da 0.8.2 e solicitação de uma janela uniforme de 3 segundos baseada no último clique válido. Os novos formatos e o importador PRO estão especificados, não foram integrados ao runtime. 
**Próximo passo:** atualize e execute [K01–K11](Documentation/Testing.md#gate-imediato-tc-04r--k01k11). Para continuidade, abra [00_COMECE_AQUI.md](00_COMECE_AQUI.md).

## Atualizar a partir da 0.8.2 (ou anteriores)
1. Verifique/cancele transferências antigas, salve trabalho e faça backup da instalação anterior. Encerre o AHK antigo pela bandeja.
2. Extraia o ZIP integral em área limpa e substitua a pasta Extension instalada mantendo o caminho/ID de cada perfil. Recarregue em `chrome://extensions` em **todos** os perfis e confira versão 0.8.3. Sem permissões novas em relação à 0.8.0; se partir de 0.7.4, tabGroups foi adicionada na 0.8.0.
3. Substitua **AutoHotkey/TabCopy.ahk e TabStrip.ahk juntos** e Iniciar-TabCopy.cmd com os arquivos do novo pacote. Execute o novo Iniciar-TabCopy.cmd; verá 0.8.3. Host/instalador 0.6.0 permanece igual; não reinstale se IDs inalterados. Não recalibre inicialmente. Não altere config/atalhos que já funcionam.
4. Use abas descartáveis e teste prioritariamente K11 (combinável com K07–K10), sem presumir aprovação dos anteriores. Se falhar, veja Diagnóstico; não cole pacote antigo, não force movimentação. Se houver regressão crítica, encerre AHK e volte ao ZIP anterior validado conforme seção de rollback.

## Instalação do zero
1. Encerre o AHK anterior, desative/remova versões antigas da extensão em todos os perfis. Extraia o ZIP para uma pasta permanente; não execute dentro do ZIP.
2. No Chrome de cada perfil, abra `chrome://extensions`, ative Modo do desenvolvedor e carregue sem compactação a pasta Extension. Se política corporativa impedir, não a contorne.
3. Copie o ID (32 letras a–p) do TabCopy em cada perfil. Execute `Instalar-Host.cmd` como usuário comum, informando os IDs separados por vírgula se forem diferentes. Ele seleciona x64/x86/ARM64, copia o binário para a pasta de usuário `%LOCALAPPDATA%\TabCopy\Host\0.6.0`, cria manifesto e registra somente `HKCU\Software\Google\Chrome\NativeMessagingHosts\com.tabcopy.local`. O instalador usa PowerShell com Bypass apenas naquele processo. Não requer administrador, Go ou Python para uso. Não autorize IDs desconhecidos. Se instalação estiver bloqueada, cópia e fallback podem continuar; transferência interperfil automática fica indisponível.
4. Recarregue a extensão em todos os perfis. Em `chrome://extensions/shortcuts`, confira Ctrl+Shift+K/U/X, comandos internos de copiar/colar/recortar; não são atalhos cotidianos. Se já personalizados, devem corresponder às três letras distintas na configuração AHK.
5. Execute `Iniciar-TabCopy.cmd` (mostra 0.8.3) ou `AutoHotkey/TabCopy.ahk` com TabStrip.ahk na mesma pasta, usando AutoHotkey v2. Inicia ativo, sem calibrar. AHK pode ser desativado pela bandeja.

## Usar
| Ação | Procedimento |
|---|---|
| Copiar | Selecione abas HTTP/HTTPS com Ctrl/Shift e clique, solte modificadores. Ctrl+C logo após soltar o clique de seleção; pode mover o cursor para outra janela antes da troca de foco. Clique na aba ou área vazia reconhecida do destino e Ctrl+V. Originais permanecem. |
| Mover | Em janela normal não anônima selecione abas estáveis, sem navegação pendente (salve formulários antes); Ctrl+X prepara, não fecha. Clique na barra de outra janela/perfil e Ctrl+V. Após confirmação e revalidação, solicita fechamento automático apenas das originais selecionadas. |
| Texto convencional | Clique no texto/campo ou navegue pelo teclado. Fora da intenção contextual os atalhos continuam nativos. Hover sozinho não arma. |
| Repetir | Novo clique deliberado para cada operação, intenção dura até 3 s após o último clique válido concluído, em qualquer posição do cursor. Cada Ctrl+C, Ctrl+X ou Ctrl+V consome a intenção; novo comando requer novo clique. Se o comando falhar, confira popup/Diagnóstico antes de colar. |

**Regra do último clique (3 s):** clique em uma aba ou espaço vazio reconhecido, solte o botão e faça C/X/V em até 3 s. Para colar em outra janela/perfil clique na barra do destino e faça Ctrl+V dentro de seus próprios 3 s. Mover o cursor sozinho não altera, não cria nem prolonga intenção; qualquer novo clique fora da área válida anula a anterior imediatamente ao pressionar o botão. Após expirar, mesmo sobre a barra, é necessário clicar novamente. Os 3 segundos não são espera nem prazo entre valor copiado e colagem; o clipboard/recorte mantém regras próprias. a janela clicada deve permanecer ativa até a emissão do comando. Não mantenha Ctrl pressionado ao clicar na janela seguinte. Não é necessário esperar nem manter o cursor estacionário após o clique; a operação depende de o Windows reconhecer a soltura e de o Chrome publicar o pacote. Se houver aviso de clipboard ainda não confirmado, confira a origem e faça um novo clique/colagem apenas após confirmação (sem tentar automaticamente). Se usar a contingência manual explícita, o clique deve pertencer à região calibrada e segue a mesma regra de 3 s; não ampliar essa região. Edição em campo normal permanece nativa. Se o clique estiver na faixa candidata superior ambígua enquanto o detector ainda resolve, o comando pode ser capturado provisoriamente e recusado se não provar região válida; nunca autoriza operação de abas sem prova. Somente passar o mouse na barra não arma o TabCopy.

Novas abas fixadas ficam após as fixadas existentes; comuns ao final. Grupos novos preservam título, cor, estado capturado e membros selecionados, sem mesclar por nome. O Chrome pode alterar estado recolhido/seleção quando você ativa uma aba. Respeita as restrições nativas de ordenação. Criação sequencial sem pausas artificiais não significa que páginas terminaram de carregar.

### Segurança da movimentação
Mesmo perfil: autorização volátil no worker, sem depender de host ativo. Entre perfis: confirmação do host local além do guard. Se originárias/destino mudarem, worker perder guard ou comunicação falhar, fechamento automático pode não acontecer. Confira Transferência no popup.
- Se estado incerto ou falha parcial, verifique **ambas** as janelas. Não repita colagem ou fechamento por impulso.
- Na contingência manual, só após comprovar destino e verificar originais, volte à origem, marque a confirmação e use Concluir transferência se houver pendência/comprovante válidos. Não use para forçar remoção após mutação da origem ou destino incompleto.
- Cancelar mantém originais ainda abertas. Não copie outro conteúdo durante o recorte/colagem.
- Recria URLs e organização suportada; não histórico, cookies, formulários, autenticação, conteúdo de páginas nem grupos sincronizados/salvos ou Split View. Não use em trabalho não salvo. Clipboard pode estar no histórico/sincronização do Windows. Consulte [Architecture.md](Documentation/Architecture.md) para limites exatos.

## Calibração só como contingência
Auto detecta abas pelo UIA e área vazia pelo hit-test/caption sob demanda. Se falhar, abra Diagnóstico da bandeja; tente aba real ou popup. Para uma geometria horizontal normal específica sem reconhecimento, posicione cursor no centro vertical de uma aba real e Ctrl+Alt+T uma vez. A faixa manual é heurística e pode incluir controles adjacentes; não use tela cheia/PWA/abas verticais. Salva em `%LOCALAPPDATA%\TabCopy\Keyboard.ini` (alternativamente INI ao lado do script). Prevalece apenas naquela configuração; Limpar calibrações retorna ao modo automático. Não é requisito regular.

## Diagnóstico
1. Em problema de Ctrl+C/V/X, logo após a falha consulte bandeja > Diagnóstico (Detecção; linhas C/V/X e últimos 12 eventos; Y relativo, idade do clique e intenção clique quando disponíveis) e popup (Último comando, Cópia, Transferência). SendInput 6/6 indica inserção, **não** recebimento no Chrome. Não use clipboard antigo após copy/cut malsucedido.
2. Se necessário, use os comandos internos K/U/X físicos apenas para isolar o problema. Não mude letras já corretas. Verifique a atribuição dos atalhos em Chrome e AHK. Se o popup de excesso de hotkeys surgir, responda No e encerre o script.
3. Se a transferência interperfil indicar canal indisponível, confira IDs/registro, reinstale host somente se necessário. Consulte [Testing.md](Documentation/Testing.md#diagnóstico-e-registro-de-falhas) e [Reliability.md](Documentation/Reliability.md).
4. Se houver lentidão, siga [Performance.md](Documentation/Performance.md).

## Desinstalar / voltar versão
Cancele pendências, encerre AHK e desative/remova extensão em todos os perfis. Para retirar registro do host, feche Chrome e execute `NativeHost/Uninstall-Host.ps1` em PowerShell como usuário comum; remove somente a chave HKCU do TabCopy, preserva os binários locais. Não altere política corporativa. Para rollback, restaure ZIP integral anterior confiável, não misture versões ativas; use AHK/host compatíveis e verifique IDs. Não restaure comprovantes antigos.

## Desenvolvimento
Leia [00_COMECE_AQUI.md](00_COMECE_AQUI.md) e [MAINTAINING.md](Documentation/MAINTAINING.md). O ZIP é integral; não há reconstrução cumulativa.
