# TabCopy 0.9.2
Windows 10/11, Chrome 116+, AutoHotkey v2. Ciclo 027. Pacote integral do núcleo TabCopy com recorte imediato. O TabCopy PRO completo continua no roadmap.

## Atualização
1. Salve documentos e formulários abertos. Guarde a instalação anterior para retorno e encerre o AHK pela bandeja.
2. Extraia o ZIP em pasta permanente. Em cada perfil, atualize a pasta Extension no caminho instalado e recarregue em chrome://extensions. Confira 0.9.2 e mantenha o ID existente. Faça o mesmo em todos os perfis envolvidos.
3. Confirme que há somente uma instalação ativa do TabCopy por perfil. Atualize sem mudar o ID para preservar recuperação e configurações. Substitua AutoHotkey/TabCopy.ahk, AutoHotkey/TabStrip.ahk e Iniciar-TabCopy.cmd juntos. Execute o novo lançador. Não é preciso calibrar se o reconhecimento já funciona.
4. Host 0.6.0 permanece igual. A jornada nova não precisa dele. Transferências antigas pendentes conservam a contingência legada. Se houver uma pendência antiga, confira e resolva antes de atualizar.

5. Abra o popup. Confira o status em Diagnóstico e compatibilidade. Os registros antigos foram removidos do manifesto e o worker ignora os nomes antigos. Se o Chrome sinalizar configuração incompleta por conflito, veja abaixo. Não desinstale a extensão para corrigir registros sem antes preservar a recuperação.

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
Os atalhos de uso diário são Ctrl+C, Ctrl+X e Ctrl+V. As três associações de versões anteriores foram descontinuadas. O Chrome tem uma API de comandos para a comunicação local: a versão 0.9.2 usa quatro registros novos e exige dois eventos consecutivos, de uso único e da mesma janela, para executar uma operação de teclado. Pressionar apenas um desses registros não copia, recorta nem cola. Não é autenticação de entradas físicas; uma sequência deliberadamente reproduzida ainda pode ser aceita. O host continua dispensável para o fluxo novo.

Não altere os registros internos por rotina. O popup mostra somente se estão configurados. Se houver conflito de registro, visite chrome://extensions/shortcuts e confira os quatro registros do TabCopy conforme a tabela técnica em Documentation/Architecture.md. Outros aplicativos ou extensões podem ter seus próprios atalhos e não são gerenciados pelo TabCopy.

## Diagnóstico e continuidade
Use a bandeja do AHK > Diagnóstico e o popup para conferir o último comando. Não force recorte após falha ou fechamento incerto. Calibração Ctrl+Alt+T é contingência opcional. Para voltar, encerre AHK, restaure a pasta anterior e recarregue a extensão em todos os perfis.

Comece por [00_COMECE_AQUI.md](00_COMECE_AQUI.md). Critérios práticos em [Documentation/Testing.md](Documentation/Testing.md). A suíte local não substitui homologação Windows/Chrome.
