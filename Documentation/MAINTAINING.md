# Manutenção, continuidade e entrega

## 1. Retomar sem contexto de chat
A árvore extraída é a unidade de continuidade. Comece por 00_COMECE_AQUI.md. Validar primeiro o pacote e a identidade de componentes; nunca assumir que um ZIP de título parecido é o último. A política atual é ZIP integral sem reconstrução cumulativa. Preserve originais e trabalhe em nova pasta. Arquivos sob History/ são evidência histórica, não instruções normativas.

Comandos de integridade (Python 3.9+; somente biblioteca padrão):
```text
python Tools/Verify-Release.py "/caminho/TabCopy-0.9.8-resilient-runtime.zip" --sha-file "/caminho/TabCopy-0.9.8-resilient-runtime.zip.sha256"
python Tools/Verify-Release.py "."
python Tools/Verify-Release.py "novo.zip" --baseline "anterior.zip"
python Tools/Verify-Release.py "novo.zip" --baseline "anterior.zip" --require-runtime-identical
```
O verificador lê ZIP sem extrair, rejeita caminhos perigosos/duplicados e divergências de manifesto, confere inventário/hashes, não executa arquivos. SHA externo opcional mas recomendado, obtido de fonte confiável. Em revisão documental, exigir runtime idêntico; comparação relata inclusões/alterações/exclusões e candidatas a movimentações por hash. O programa não prova autoria. Em uma versão futura com runtime alterado, não use `--require-runtime-identical`.

Se ainda não extraiu, use o verificador de uma cópia previamente confiável ou ferramenta local equivalente; não execute ferramenta de ZIP não confiável sem inspeção. Após verificação, extraia em pasta limpa sem sobrescrever versão instalada.

## 2. Rotina de desenvolvimento
1. Conferir STATE/Testing, identificar último relato e gate. Atualizar resultados reais antes de definir escopo; não inferir aprovação ou regressão de relato parcial.
2. Definir objetivo e critérios, inspecionar código e histórico relacionados, levantar causa/hipótese e impacto. Não agir por tentativa-erro em teclado/remoção. Preserve backup integral.
3. Implementar incremento mínimo coerente, acrescentar testes de causa e regressão. Mantenha IDs, contratos e compatibilidade, não renumere critérios. Referências de terceiros seguem B03; o estudo atual está em ReferenceBenchmark.md, critérios PRO em PRO-Spec.md e evidência de teclado em Reliability.md. Não redistribuir os RARs brutos nem incorporar código/assets dos REF-001/002. Não alterar instalação/permissões por motivo cosmético.
4. Execute testes pertinentes em ambiente limpo/autorizado. Documente comando, versão de dependências, ambiente, saída e status; se falhar, diagnosticar. Se não disponível, indique bloqueio real — não declarar sucesso nem insistir em ambientes bloqueados. Simulação e testes reais são categorias diferentes.
5. Se existir gate Windows obrigatório pendente e não for executável autonomamente, faça trabalho independente permitido (documentação, evidência, preparação) e solicite intervenção objetiva. Não acumule novas releases vazias; não avance recursos dependentes.
6. Atualize STATE (roadmap, gate, pendências), Testing (critérios e cobertura), Architecture (contratos afetados), README (uso/versões), HISTORY (novo ciclo e relato), CHANGESET (inventário) e referências/desempenho quando afetados. Arquive logs substituídos com versão/ciclo; preserve história exata relevante. Não repita os mesmos fatos como fontes concorrentes.
7. Empacote e valide conforme seção 5. Entregue a versão integral, SHA externo e resumo objetivo: implementado, evidência, limitações, próximo passo.

## 3. Ferramentas e execução
| Dependência | Quando usada |
|---|---|
| Windows 10/11, Chrome 116+, AutoHotkey v2 | Uso real e homologação; usuário comum |
| Node.js 22 (baseline histórica) | Testes JS e estática AHK, sem npm dependencies nem npm install; pacote é ES module |
| Python 3.9+ | Verificador, testes dele, smoke host; Playwright só para browser smoke, Pillow só para regenerar ícone |
| Go 1.23+ compatível | Build/teste do host; binários Windows já fornecidos; versão de build histórico 1.23.2 |
| PowerShell Windows | Instalação/remoção do registro e medição opcional |
| Chromium/Playwright, Xvfb se Linux gráfico | Apenas smoke de testes reais de extensão (ambiente autorizado) |

Na raiz:
```bash
npm test
# Linux/bash: sintaxe sem executar fontes JS
for f in Extension/*.js Tests/*.test.js; do node --check "$f" || exit 1; done
python -B Tools/test_verify_release.py
```
AHK: no Windows, script `AutoHotkey/TabCopy.ahk` tem autoteste a cada início, opção `--self-test` encerra após teste interno sem injeção. Pode usar executável v2 conhecido com caminho do .ahk e opção; não usa stdout. Autoteste inclui política de papéis passivos, contingência manual, limites de 3000 ms do último clique e política de sequência de clipboard, mas não valida hotkeys/COM/Chrome/DLL em uso. AHK estático Node não substitui execução Windows. Rode gate prático separado. Observe erros startup e versão do script.

Ícone original: Tools/Generate-Icons.py gera 7 PNGs em Extension/icons (Pillow). O script é a fonte gráfica editável; não há assets de terceiros. Executar somente se houver ajuste de identidade; o uso normal não precisa de Python/Pillow. O manifesto referencia ícones locais 16/24/32/48/128 e o popup usa 64; master de 256 mantido. Conferir em tema claro/escuro e em escala real.
 
Smoke atualizado do recorte imediato: `python Tests/browser-smoke.py --chromium CAMINHO` em perfil descartável, opção --headless só quando apropriada; não substituir teste de teclado Windows. Cuidado com --self-test durante instância existente: use cópia de teste isolada, não execute por cima do script ativo.
 
Go: dentro de NativeHost:
```bash
go test -race ./...
go vet ./...
go build -trimpath -o /caminho/temporario/tabcopy-host .
python smoke.py /caminho/temporario/tabcopy-host
```
Use pasta temporária realmente existente e opção .exe no Windows se aplicável. Leia smoke.py antes de executar; cria processos e diretório de teste, usa loopback e não manipula abas. Go race pode depender de cgo/toolchain. Não repetir build/reassinar host inalterado sem finalidade. Cross-build Windows a partir de shell Linux em pasta de saída separada (exemplo PowerShell equivalente deve usar variáveis de ambiente):
```bash
for arch in 386 amd64 arm64; do
  GOOS=windows GOARCH="$arch" CGO_ENABLED=0 go build -trimpath -ldflags='-s -w' -o "/caminho/temporario/tabcopy-host-$arch.exe" .
done
```
Só substituir PE da distribuição após validação, licenças/avisos e registro de versões/hash. Não confundir compilação cruzada com execução real. Binaries sem assinatura, qualificação Windows/assinatura/toolchain suportada pendentes.

Smoke Chromium: siga Testing.md. Smoke legado tem flag --no-sandbox: revisar segurança antes de executar, não usá-la para escapar de restrições; priorizar o organizado revisado e ambiente descartável. Não repetir bloqueio do ciclo 020 sem ambiente legítimo que permita extensões.

## 4. Mapa de caminhos
- Extension/, AutoHotkey/, NativeHost/, Iniciar-TabCopy.cmd, Instalar-Host.cmd: runtime e instalação.
- Tests/: unitários JS e smoke Python; Tools/: auxiliares fora do runtime (medição, integridade).
- Documentation/: canônicos; History/: arquivo somente de referência. Não depender de arquivo fora do ZIP.
- Referências externas futuras: preservar arquivo original/hash em área de referência autorizada; não redistribuir fonte de terceiros se a licença não permitir. No ZIP, inclua registro, evidências permitidas e orientação de recuperação. Nunca grave credenciais, tokens, perfis, INIs locais, URLs privadas ou logs de clipboard.

## 5. Release integral e prova de preservação
- Versões: pacote de documentação pode ter sufixo R1/R2 sem mudar manifest/package/AHK/host. Para mudança funcional, atualizar versão do componente afetado, documentação e identificadores coerentes; não alterar versão dos executáveis preservados. Registre base e ciclo.
- Exigir árvore limpa e somente arquivos necessários; não incluir cache, .git, node_modules, binários Linux de teste, __pycache__, runtime logs, output ZIP dentro da própria raiz.
- Preserve SHA externo e interno da base. Depois de fechar documentos e evidências, gere SHA256SUMS.txt na raiz com um SHA-256 e dois espaços por caminho POSIX relativo (todos arquivos menos o próprio manifesto), ordenado. Exemplo a partir da raiz, com Python:
```python
from pathlib import Path
from hashlib import sha256
root = Path(".")
entries = sorted(p for p in root.rglob("*") if p.is_file() and p != root/"SHA256SUMS.txt")
(root/"SHA256SUMS.txt").write_text("".join(
    f"{sha256(p.read_bytes()).hexdigest()}  {p.as_posix()}\n" for p in entries),
    encoding="utf-8")
```
- Zipar a raiz do projeto como uma única pasta, sem caminhos absolutos. Saída fora da árvore; gerar SHA separado: `sha256sum Nome.zip > Nome.zip.sha256` ou `Get-FileHash -Algorithm SHA256` e gravar hash + nome no formato de dois espaços. SHA não garante autoria. Preserve política integral; sem cumulativo desnecessário.
- Verificar manifesto/inventário do ZIP, CRC, SHA do ZIP, comparar por caminho/hash com a baseline e registrar inclusões/alterações/exclusões/movimentações. Extrair em área nova e comparar hashes da árvore com o ZIP e com a árvore preparada. Não declarar equivalência sem comparação. Usar `--require-runtime-identical` quando revisão exclusivamente documental.
- Relatório de diferenças interno deve ser finalizado antes do manifesto; evitar autohash circular, registrar metodologia e que o próprio manifesto e relatório mudam. SHA externo publicado fora do ZIP.
- Após entrega, nova conversa recebe o ZIP atualizado em vez de várias versões intermediárias, mais homologação/entradas novas se houver. Não depende de memória, links temporários, IDE proprietária ou versão intermediária.

## 6. Modelo de passagem (atualizar em STATE/HISTORY, sem criar arquivo concorrente)
- Ciclo / pacote / versão de cada componente / base e hash.
- Último gate relatado por ID e ambiente; estado aprovado/reprovado/parcial/não testado/inconclusivo/bloqueado; decisões do usuário.
- Implantações e arquivo(s) alterados, riscos/limitações de execução e critérios.
- Evidências executadas com comandos e resultados; o que não rodou e por quê.
- Próxima ação única, dependências, critérios de saída, intervenção necessária.
- Entrega verificada por hashes e comparação.

### Teste da supervisão Windows (033)
Com o AutoHotkey v2 instalado, execute Tests/ProofSupervisorIntegration.ahk usando o executável v2 (Start-Process -Wait -PassThru para examinar ExitCode; 0 sucesso). Harness exclusivamente sintético: 10 processos frios, timeout de processo travado, geração errada, descarte e nova prova. Não usa Chrome, clipboard nem teclas. Para teste Chrome com perfil temporário e loopback, execute python Tests/browser-smoke.py --cold utilizando Chromium autorizado. Verifique o gate T33 no Windows mesmo se ambos passarem. Não use arquivo Tests/ProofFixture.ahk como launcher.
