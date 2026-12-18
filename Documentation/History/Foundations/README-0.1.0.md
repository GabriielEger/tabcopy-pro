# TabCopy 0.1.0 — baseline inicial

Ponto de entrada para utilização e continuidade. Protótipo Chrome MV3, sem servidor, sem dependências de execução externas. Não homologado no navegador real.

## Instalação e uso
1. Extraia o ZIP para uma pasta permanente. Use Chrome 116 ou superior.
2. Em cada perfil, abra `chrome://extensions`, ative Modo do desenvolvedor, escolha Carregar sem compactação e selecione a pasta `Extension` extraída.
3. Em `chrome://extensions/shortcuts`, confirme Ctrl+Shift+Y (copiar) e Ctrl+Shift+U (colar), com escopo no Chrome, não global. Se estiverem em conflito, atribua atalhos livres.
4. Selecione abas HTTP/HTTPS com Shift ou Ctrl na barra superior. Pressione Ctrl+Shift+Y. Confira o indicador OK da extensão (fixe-a na barra se desejar); ! indica erro, cujo detalhe aparece no título ao passar o mouse.
5. Mude para outra janela/perfil com a extensão instalada. Pressione Ctrl+Shift+U. As abas devem aparecer no final, em ordem, sem fechar a origem. Também há botões no popup; a interação com a barra de ferramentas pode alterar a seleção, por isso prefira atalhos.
6. Não use Ctrl+X para mover neste protótipo. Ctrl+C/V normais continuam sem modificação.

Clipboard contém URLs e títulos em texto JSON; pode ser visível no histórico/sincronização do Windows. Não copie links sensíveis sem considerar essa exposição. Uma cópia malsucedida pode deixar conteúdo anterior no clipboard; confirme OK antes de colar. A colagem repetida cria novas abas. Somente HTTP/HTTPS; seleção com URL não suportada é recusada integralmente. Em falha parcial, abas criadas ficam abertas; não repita sem conferir. Estado de login, formulários, histórico, grupos e fixação não são recriados. O destino usa suas próprias sessões. Não há confirmação de carregamento HTTP, apenas criação da aba.

## Continuidade
Leia `Documentation/STATE.md`, `Documentation/Architecture.md` e `Documentation/Testing.md`. Execute `npm test` na raiz com Node.js 22 (sem npm install). Não há dependências npm. Evidência em `Documentation/test-results.txt`. Inventário SHA-256 em `SHA256SUMS.txt` (exclui a si próprio). Distribuição integral; não há cumulativo.
