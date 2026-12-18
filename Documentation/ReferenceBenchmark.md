# TC-04A — estudo técnico das referências e decisões de integração
Ciclo 022 • 17/12/2026 • Base 0.8.0-continuity-r1; implementação futura própria: TabCopy PRO.

## Mandato e alcance

O usuário forneceu **CopyTab URLs 4.0** e **Tab Copy 4.1.1** e solicitou combinar as melhores capacidades das duas, com exportação abrangente, abertura em lote na janela atual e interface bonita, confortável, prática e funcional. O diferencial obrigatório continua sendo Ctrl+C/V/X contextual entre janelas/perfis, sem calibrar obrigatoriamente, preservando texto nativo, ordem, grupos, fixação e transferência segura. Relatou inconsistência em todos os atalhos mesmo quando a organização funciona. A confiabilidade é a dependência da integração; ver STATE e Testing. A investigação B01–B03 foi realizada em paralelo e não constitui autorização para regredir o núcleo.

### Proveniência e preservação

| REF | Arquivo original fornecido pelo usuário | Conteúdo | SHA-256 do RAR |
|---|---|---|---|
| REF-001 | CopyTab URLs 4.0.rar | raiz 4.0_0, 12 arquivos, 80.956 bytes descomprimidos; manifest 4.0 | 0da4ca535e7095a5446b04e2b8e6dacb90bf89dcb30d0e9f7b2ab6a6860b6ef8 |
| REF-002 | Tab Copy 4.1.1_0.rar | raiz 4.1.1_0, 54 arquivos, 683.114 bytes descomprimidos; manifest 4.1.1 | b675d0285628c978fe93bbaaa61c05d9d251d04f1ef9cf3f78d1eb5c59319ba8 |

Origem: anexos do usuário nesta etapa, 17/12/2026. Não presumir vínculo com repositório, loja ou licenças além dos metadados e avisos encontrados. Arquivos descompactados em diretórios isolados com libarchive e rejeição de caminhos inseguros, entradas não regulares e tamanhos excessivos. Conferidos hashes individuais em [REF-001-SHA256.txt](ReferenceEvidence/REF-001-SHA256.txt) e [REF-002-SHA256.txt](ReferenceEvidence/REF-002-SHA256.txt). Manifestos, HTML, CSS, scripts do popup, worker, offscreen, presets e opções foram examinados estaticamente. REF-002 é bundle minificado, não repositório editável completo: símbolos e posições podem mudar em outras versões. Não instalar, abrir páginas externas, carregar código no navegador ou executar dependências das referências. Sem ensaio de jornada renderizada, de desempenho, de rede ou de segurança dinâmica. Os RARs originais ficam sob guarda do usuário; **não** são redistribuídos com o nosso produto. O estudo, rastreabilidade e inventário são portáteis. Em outro chat só reanexar os RARs se for necessário reabrir fonte exata.

### Licença, segurança e procedência (B03)

- REF-001: nenhum arquivo de licença ou declaração explícita encontrado nesse pacote. Não equivale a domínio público, nem autorização de reutilização.
- REF-002: cabeçalhos dos chunks atribuem Copyright (C) 2011–presente a Hans Meyer, URL github.com/hansifer e licença Creative Commons Attribution-NonCommercial-NoDerivatives 4.0, com link à licença. Não incorporar, modificar/distribuir ou reutilizar código, textos, SVGs, ícones, estilos, imagens, templates literais ou outro material desse pacote no TabCopy. Se um dia houver autorização explícita adicional, revisar condições antes de qualquer reutilização. A investigação funcional aqui é independente e não reivindica direito de distribuição.
- As duas extensões têm metadados da distribuição Chrome e identidade pública do manifest; não usar a chave pública do manifest das referências, IDs, endpoints de atualização, imagens ou nome comercial delas como nossa identidade. Nosso nome de trabalho pedido é TabCopy PRO, sujeito a eventual verificação de marca antes de publicação. Não confundir com produto de terceiros de nome parecido.
- REF-001 MV3: permissions tabs, tabGroups; popup faz consultas, clipboard via navigator e abertura; sem worker próprio. Ações de links de feedback/loja são acionadas pelo usuário; não há remoção de abas produtivas nas rotinas analisadas. A leitura de URLs envolve dados potencialmente privados.
- REF-002 MV3 Chrome >=116: tabs, storage, contextMenus, offscreen, clipboardWrite, notifications opcional; CSP script self; worker module; options. Links externos de documentação e doação em handlers de clique, página de instalação/novidades aberta pelo worker; storage e migração de preferências, clipboard em offscreen. Não foi encontrada rotina de remoção das abas copiadas nos módulos funcionais inspecionados. Não confundir mecanismos de carregamento do browser, URLs em documentação e dependências com telemetria comprovada. Busca textual orientada por fetch/XHR/sendBeacon e domínios não substitui captura dinâmica; não certificamos ausência total de rede ou telemetria.
- Nosso produto não ganhará acesso genérico a páginas, host permissions, captura de conteúdo, sincronização, links externos automáticos ou permissões de notificações por padrão. Preservar o modo local. contextMenus somente se a funcionalidade aprovada justificar. Não copiar IDs/metadata de loja. Não importar código executável de formatos personalizados.

## REF-001 — estudo de comportamento e pontos de melhoria

Evidência primária: `4.0_0/popup.js` (236 linhas), `popup.html` e `manifest.json` (inventário acima). A jornada está concentrada em uma superfície: ações copiar janela / copiar grupo, dois controles opcionais (título, grupo), área de texto editável que recebe o resultado e também aceita URLs, botão abrir e ajuda contextual. É uma excelente ideia de fluxo de ida e volta: poucos passos, texto legível, reaproveitável. Não há configuração complexa.

| Ação / capacidade | Evidência | O que o pacote faz | Lição e limite |
|---|---|---|---|
| Copiar janela | linhas 10–18, 137–146 `extractTab` | consulta grupos, consulta abas atuais e monta saída | Adotar escopo explícito; nosso escopo deve ser preso à janela do popup, não depender de consulta sem windowId. |
| Copiar grupo | 32–59 | se a ativa é agrupada, copia membros do grupo atual; caso contrário copia a ativa | Adotar ação Grupo atual, com contagem e fallback explícito para Aba atual, não silencioso. Seleção múltipla permanece independente. |
| Título opcional | 148–154 `formatLinks` | título + separador + URL ou URL simples | Adotar formatos separados; título com quebras e URL no título não podem confundir parser. |
| Cabeçalho de grupo | 148–178 `cleanGroupNames` | escreve cabeçalho conforme título; elimina repetidos consecutivos pelo texto | Homônimos podem ser colapsados; usa NoGroup como sentinel e pode confundir título real. Utilizar ID local/snapshot, não nome; formato estruturado para fidelidade. |
| Resultado editável | 180–192 `writeToClipboardAndTextbox` | texto na caixa e no clipboard; mensagem temporária de sucesso após gravação | Adotar preview exata/edital apenas onde útil; diferença explícita entre gerar e copiar, confirmar só depois de sucesso. Não sobrescrever clipboard de transferência sem aviso. |
| Abertura simples | 99–110 `openWithoutgroups` | separa por linha, primeira correspondência HTTP(S), chama tabs.create em loop | Adotar entrada em lote; parser estrito com report de linha e múltiplos links explícitos. Não confiar em regex sozinha, nem abrir link inválido silenciosamente. |
| Grupos via texto | 194–236 `parseTextBox` | cabeçalhos [nome] ou #nome; subsequentes pertencem ao grupo; sem grupo inicial implícito | Adaptar dialeto reconhecível com preview; preservar blocos homônimos; usar sentinel escopado/escape; explicar gramática. |
| Abrir com grupos | 112–135 `openWithGroups` | grupo por bloco, cria primeira e agrupa demais; abas não ativas; só restaura título | Não transplantar concorrência de callbacks. Fixar windowId; criar em ordem sem sleep, grupos exclusivos; preservar cores/recolhimento/fixação quando formato estruturado fornece; sem mutar existentes. |
| Orientação | 61–75, 78–95 | placeholder alterna exemplos, help hover, link externo | Ajuda em exemplos curtos e acessíveis também para teclado; sem links desnecessários. |

Limitações comprováveis por inspeção: primeira URL por linha, caso sem group header inferido como NoGroup, possibilidade de grupo vazio chegando ao criador, regex pode englobar pontuação/markup, não consta limite de lote/preview de erros, ordem não é protegida por espera de confirmação sequencial, não há preservação de cor/recolhimento/fixação; diagnóstico de erros insuficiente para saber onde parou; não impede abrir repetidamente. Nenhum movimento entre perfis, protocolo seguro ou gestão de autorizações. Não confundir formato amigável de texto com backup fiel.

## REF-002 — estudo de comportamento e pontos de melhoria

Mapa de entrada: `service-worker-loader.js` → `assets/chunk-CVnqREle.js`; `popup.html` → `chunk-CWKJU9R0.js`; opções → `chunk-aDozObkw.js`; `offscreen.html` → `offscreen-Dqookhmt.js`; `chunk-CfcWDim6.js` formatos, tokens/persistência/clipboard, `chunk-RZ7wazaN.js` escopos/filtros/configuração, `chunk-BaW50-Ur.js` utilitários de visual/seleção. Outros chunks e CSS compõem framework/UI. Evidência usa nomes estáveis de IDs e símbolos minificados no arquivo identificado pelo SHA. Não houve execução; inferências de UX são da estrutura handlers/markup/CSS.

### Escopos e interação

- Escopos `highlighted-tabs`, `window-tabs`, `all-tabs`, `all-windows-and-tabs` (Cfc: definições dos escopos; RZ: q, k, h, m, g). Distinção selecionadas/aba atual, janela, todas unificadas e por janela. `chrome.windows.getAll({populate:true})` limita a coleta ao contexto do navegador/perfil, não une perfis.
- `ignorePinnedTabs` afeta coleta ampla; explicitamente destacadas continuam possíveis (RZ q). Contagem das ações, reordenação/visibilidade de escopos e formatos, formato de uso padrão, seletor opcionalmente expandido, opção de dispensar popup e usar a primeira ação configurada. Eventos de atualização/ativação/movimento/remocão são registrados para atualizar contagens quando pertinente, com debounce na UI (RZ H).
- Popup tem botões de cópia com foco inicial, seletor de formato e alternativas configuráveis de modificador/formato; fecha na operação de cópia. Não aumentar complexidade do atalho C/V/X do TabCopy para imitar alternativas; receitas de exportação são fluxo explícito, independente.
- Context menu (CVnq: criação de itens, handlers onClicked, tabela de comandos `1copy-highlighted-tabs` etc.): ações por escopo e tipo de alvo (página, link, imagem, vídeo, áudio). Escolha de formato contextual configurável. Ações de mídia são adicionais, não parte de mover abas.
- Feedback: ícones de sucesso/erro, notificação opcional, preferências de painel, inversão de ícone e adaptação visual, página de configuração, preview de template. Para PRO: feedback persistente nesta interação e opção de reduzir chrome visual; não renderizar dezenas de botões na superfície principal.

### Formatos observados (Cfc: lista de presets G, regiões de caracteres aproximadamente 17.4k–21.1k)

| ID referência | Saída observável no código | Decisão de adaptação PRO |
|---|---|---|
| link | clipboard com HTML hyperlink e fallback texto configurável | Essencial: link rico e plain compatível; escapar título e atributo; nunca buscar favicons remotos. |
| url | URLs simples | Essencial: uma por linha, default de exportação simples. |
| titleUrl1Line | título e URL mesma linha, separador configurável | Essencial: separador selecionável; preservar URL íntegra. |
| titleUrl2Line | título e URL em linhas distintas | Alta: notas legíveis. |
| title | títulos isolados | Alta, não importável como URL. |
| markdown | links Markdown, títulos de janela, escape parcial | Essencial: escapamento resistente a colchetes, barras, parênteses e controles. |
| bbcode | link BBCode título/URL | Média: comunidades; escape conservador e testes específicos. |
| csv | cabeçalho Title,URL e coluna janela se aplicável; quote de vírgula/aspas/quebras | Essencial: CSV RFC-like, cabeçalho opcional, delimitador, proteção contra fórmula quando escolhido; documentar impacto. |
| json | array simples ou janelas, propriedades título/URL/favicon, opção de pretty e indent | Essencial: schema PRO próprio com versão, IDs locais de grupo, cor/recolhimento/fixação, sem tokens/ID do host; validação estrita para roundtrip. |
| html | lista de hyperlinks como markup texto | Alta: HTML seguro, sem script, atributos/event handlers/remote embeds. |
| htmlTable | tabela com cabeçalho opcional, janela se correspondente | Alta: valores tratados como texto (na referência há interpolação direta de células em funções Re/Ue, razão adicional para implementação robusta própria). |
| custom | templates por início/fim, janela, item e delimitadores; tokens | Alta após presets: DSL declarativa, sem eval/Function/HTML ativo; configuração com preview e erros de token. |

Conteúdo importante da personalização (Cfc região de caracteres ~6.3k–9.3k): números/contagens de aba e janela, título, URL, hyperlink, favicon, protocolo/host/path/query/hash, data/hora, newline/tab, nome do formato. Campos por seção: início/fim global, início/fim de janela, item, separador de item e janela. A PRO deve implementar a semântica, não copiar sintaxe ou alias da referência: linguagem pequena própria, tokens tipados e escopados, exemplos, validação lexical, limites de expansão e renderização de dados como texto. Favicons são dispensáveis inicialmente por privacidade/tamanho. Filtros, presets e custom format serão separados do protocolo interno. 

### Engenharia comparativa
- REF-002 evita permissão de leitura clipboard e só escreve; nosso fluxo contextual requer leitura e escrita, mas exportação explícita não autoriza transferência. A extensão usa offscreen para ClipboardItem com texto e HTML, fallback de representação; configuração/cache do formato e migração de preferências. Reaproveitar nosso serviço de clipboard com fronteira clara de representação, não código externo.
- Grupos de abas não são restaurados como estruturas Chrome pelo mecanismo da REF-002; “por janela” é separação de saída, diferente de grupo Chrome. `groupId` aparece entre propriedades de atualização, não implica captura de cores/membros/restauração. Não detectada abertura/importação em lote nem corte/remoção após confirmação nos módulos de cópia.
- Não presumir acesso seguro a URLs privilegiadas. PRO inicialmente HTTP/HTTPS para import/export compatível; mostrar quantas não suportadas foram excluídas, sem alterar silenciosamente seleção contextual. Opção futura de exportar somente texto de URL não navegável exige avaliação separada; nunca abrir esquemas privilegiados.
- Sem estudo de latência real; React e bundles compilados da referência não justificam adoção automática de frameworks. Usar a estrutura nativa simples do nosso projeto até prova de necessidade.

## B02 — matriz comparativa consolidada (BEN preservados)
Prioridade E = essencial para a próxima fase PRO; A = alta; M = média; F = futuro com gate. Esforço P/M/G (pequeno/médio/grande, estimativa relativa sem prazo). O estado de todos os recursos novos é analisado/planejado, não implementado; BEN-001/002/008 têm núcleo existente. As condições de licença acima valem para todas as linhas: somente implementação independente.

| BEN | Capacidade | REF-001 / REF-002 | Baseline e decisão | Prioridade/esforço/aceitação |
|---|---|---|---|---|
| 001 | Ctrl+C/V/X contextual | nenhuma experiência equivalente comprovada | núcleo existente; estabilizar antes de expandir | E/G, gate K01–K06 |
| 002 | grupos/fixação/ordem | grupos textuais / janelas por formato | nosso protocolo 3 superior em fidelidade; não regredir nem mesclar homônimos | E/M, G02 e K05; PRO-I04 |
| 003 | formatos legíveis e ricos | texto título+URL+grupo / onze presets + custom | adotar presets próprios, prévia, copiar e baixar; sem replace do pacote | E/G, PRO-E01–E06 |
| 004 | colar listas e abrir | duas rotinas de abertura / não encontrada | adotar parser + preview + confirmação e criador existente; não disparar automaticamente ao paste | E/G, PRO-I01–I06 |
| 005 | filtro/dedup/ordem | reduz cabeçalhos por nome / filtro fixadas | filtros escopo, ordenação opcional, dedup opcional e transparente; nunca padrão no Ctrl | A/M, PRO-E07, PRO-I05 |
| 006 | sessões e recuperação | texto reaproveitável / formatos estruturados | arquivos export/import antes de biblioteca persistente; sessões locais opcionais somente após privacidade | F/G, PRO-S01 |
| 007 | feedback e shortcuts | mensagem e help / popup, contexto, counts, opções | adotar confirmação real e acessibilidade; não multiplicar atalhos usuais | E/M, PRO-U01–U04 |
| 008 | transferência segura | sem move / sem move confirmado | preservar guards, host e comprovações; export/import não convertem autorizações | E/M, K05/K06, PRO-X01 |
| 009 | multinavegador | Chrome MV3 / Chrome 116+ | TC-05/06, testar APIs e instalação separadamente | F/G, respectivos gates |
| 010 | escopos de exportação | janela/grupo/ativa / selecionadas/janela/todas/por janela | aba atual, selecionadas, grupo atual, janela atual, todas neste perfil e opção por janela | E/M, PRO-E01 |
| 011 | custom format declarativo | não encontrado / templates rich | adaptar capacidades com sintaxe/implementação independente, sem execução | A/G, PRO-E06 |
| 012 | personalização e presets | duas opções / ordenação, ocultação, defaults | fixar favoritos e preset padrão somente de exportação, tema e densidade; painel configurações | A/M, PRO-U03 |
| 013 | ações contextuais fora da barra | não encontrado / página/link/mídia | menu explícito de aba/página/link primeiro; mídia por demanda futura, permissão justificada | M/M, PRO-U05 |
| 014 | UX de ida e volta | textarea, copy/open / preview e format selector | separar export e import com navegação clara e manter Transferir primeiro; preview com edição só de entrada | E/M, PRO-U01, PRO-I02 |

## Resultado da análise e próximos gates
B01 inventário estático concluído. B02 matriz e backlog concluídos para as duas entradas, com limitações explícitas. B03 revisão estática de licenças/permissões concluída; **não** auditoria dinâmica nem liberação de código de terceiros. B04 implementação dos recursos ainda pendente. B05 homologação prática pendente. B06 fechamento depende dos essenciais homologados/decisões explícitas. O documento [PRO-Spec.md](PRO-Spec.md) contém contratos de produto, jornada, arquitetura candidata, critérios e ordem dos incrementos; STATE concentra o estado. Não usar o estudo como homologação. Sem necessidade de novas referências para iniciar a implementação assim que o gate de confiabilidade estiver aceito.
