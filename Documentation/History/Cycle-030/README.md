# TabCopy 0.9.4
Windows 10/11, Chrome 116+, AutoHotkey v2. Ciclo 029. Pacote integral do núcleo TabCopy com recorte imediato. O TabCopy PRO completo continua no roadmap.

## Atualização da 0.9.x (correção prioritária)
1. Encerre **todas** as instâncias antigas do TabCopy AHK pela bandeja. A 0.9.3 tinha duas colisões com os padrões do Bitwarden; não volte a executar a versão antiga. Se houver clipboard antigo ou recorte incerto, não cole às cegas: confira recuperação no perfil de origem.
2. Salve documentos/formulários. Preserve a instalação anterior para retorno de emergência. Extraia o ZIP integral em pasta permanente. Substitua o conteúdo Extension na pasta já carregada em chrome://extensions e recarregue, mantendo o mesmo ID para conservar a recuperação. Repita em **todos** os perfis. Não desinstale para corrigir associação.
3. Em cada perfil, abra Diagnóstico e compatibilidade do popup. A 0.9.4 restaura os três registros históricos do Chrome; confira se estão atribuídos. Se algum estiver ausente, consulte chrome://extensions/shortcuts e restaure apenas as associações do TabCopy indicadas na tabela técnica de Architecture. **Não altere Bitwarden nem outra extensão.** Se já usa letras personalizadas seguras, preserve-as e confira correspondência nos perfis.
4. Substitua os dois arquivos AHK juntos e o lançador. Inicie Iniciar-TabCopy.cmd. No Diagnóstico da bandeja verifique versão 0.9.4 e compare as três associações técnicas com o diagnóstico do popup; se iguais, não configure nada. O AHK lê o TabCopy.ini já existente; configurações incompatíveis (L, Y, N ou duplicatas) são desativadas para reparo. Se divergirem, ajuste apenas TabCopy na interface de atalhos do Chrome ou na configuração interna da bandeja, e reative após conferir.
5. Use abas descartáveis e teste C/V primeiro em uma aba real e no espaço vazio, com Bitwarden permanecendo ativo. Só depois teste X. S01–S08 em Documentation/Testing.md. Não calibre previamente; se houver antiga calibração manual que não corresponde à geometria atual, use Limpar calibrações na bandeja (opcional).
6. Host 0.6.0 permanece idêntico e não precisa ser reinstalado. O fluxo de recorte imediato não depende dele.

## Instalação nova
Extraia em pasta permanente. Em cada perfil abra chrome://extensions, ative o modo desenvolvedor e carregue Extension sem compactação. Execute Iniciar-TabCopy.cmd com AutoHotkey v2 instalado. Políticas corporativas podem bloquear a instalação. O host e Instalar-Host.cmd são mantidos para compatibilidade com transferências antigas. Para usá-las, instale o host por usuário conforme NativeHost/Install-Host.ps1 e autorize apenas os IDs reais da extensão.

## Uso diário
1. Selecione as abas desejadas. Clique numa aba ou na área vazia reconhecida da barra e pressione Ctrl+C ou Ctrl+X em até 3 segundos. Cada comando consome o clique. Outro clique fora da barra cancela a intenção. Mover o cursor sozinho não altera o alvo.
2. Ctrl+C mantém as originais. **Ctrl+X fecha as selecionadas na origem imediatamente após salvar o pacote e a recuperação local**. Depois, na janela ou perfil de destino, clique na barra e pressione Ctrl+V em até 3 segundos. A colagem abre as abas e não fecha nada.
3. Se perder o clipboard, abra o popup no perfil de origem e entre em Recuperação de recortes. Confira os endereços e restaure na janela atual. A cópia permanece até você descartá-la. Confira antes de restaurar para evitar duplicatas. Se o último fechamento ficou incerto, examine as janelas primeiro.
4. O popup oferece botões e os mesmos Ctrl+C, Ctrl+X e Ctrl+V quando aberto, exceto em controles editáveis, texto selecionado e opções de recuperação/diagnóstico. Fora da intenção válida de abas, a edição de texto permanece nativa.

**Atenção** A recuperação guarda endereços e organização no armazenamento local do perfil. Não preserva formulários, histórico de navegação, cookies, login, downloads em andamento ou conteúdo não salvo. O clipboard pode ser sincronizado pelo sistema. Não recorte páginas com trabalho não salvo. Fechar todas as abas pode fechar a janela. Nenhuma operação é atômica.

## Endereços
HTTP/HTTPS, inclusive localhost, file://, about:blank, páginas comuns chrome:// autorizadas pelo validador e chrome-extension:// com ID válido. O Chrome pode impedir a abertura de páginas internas ou de outra extensão. O validador não aceita javascript:, data:, esquemas externos ou URLs com credenciais. Para file://, em chrome://extensions > TabCopy > Detalhes, habilite acesso a URLs de arquivo em cada perfil. A autorização é do Chrome e pode ser bloqueada por política.

Grupos, cores, fixação e ordem relativa são recriados quando disponíveis. O Chrome pode alterar estados visuais. Falha parcial mantém as abas criadas. Veja Documentation/Architecture.md para limites.

## Comunicação com o Chrome
Uso diário: Ctrl+C, Ctrl+X e Ctrl+V. A 0.9.4 restaura **IDs, combinações padrão, configuração histórica e despacho simples íntegros da 0.8.3**, eliminando os transportes v2/v3. A camada de clique UIA/HTCAPTION também é a da 0.8.3, sem fallback MSAA experimental. O AHK usa um lote de seis eventos Win32 e o Chrome processa um comando. Não usar as associações técnicas como atalhos alternativos; elas são visíveis somente nos detalhes de diagnóstico e configuração de manutenção. Como antes, Chrome Commands pode disparar o comando se a combinação for pressionada diretamente, mesmo com AHK desligado. A recuperação prioriza o fluxo homologado e não introduz novo hook para tentar distinguir física de injeção. Ctrl+X técnico agora pode fechar imediatamente após recuperação/publicação; não testá-lo em abas de trabalho. O host continua desnecessário no novo fluxo.

Os padrões restaurados já coexistiam com Bitwarden na versão 0.8.3 segundo o usuário. Não reintroduzir L/Y/N como transporte (padrões Bitwarden). Se Chrome não atribuir o registro ou se alguma preferência divergir, compare o detalhe do popup com AHK. O estado de associação do Chrome não é prova de que AHK está ativo ou que a combinação está livre em todos os perfis. AHK não consulta os outros perfis nem altera automaticamente suas configurações. Não trocar letras a esmo, não desativar outras extensões e não repetir comandos cegamente.

A calibração é contingência opcional como na 0.8.3. Um clique completo e reconhecido produz uma intenção válida até 3 s, independentemente do movimento posterior do cursor. AHK inicia com uma verificação única de instância anterior; não encerra outros processos automaticamente.

## Diagnóstico e continuidade
Use a bandeja do AHK > Diagnóstico e o popup para conferir o último comando. Não force recorte após falha ou fechamento incerto. Calibração Ctrl+Alt+T é contingência opcional. Para voltar, encerre AHK, restaure a pasta anterior e recarregue a extensão em todos os perfis.

Comece por [00_COMECE_AQUI.md](00_COMECE_AQUI.md). Critérios práticos em [Documentation/Testing.md](Documentation/Testing.md). A suíte local não substitui homologação Windows/Chrome.
