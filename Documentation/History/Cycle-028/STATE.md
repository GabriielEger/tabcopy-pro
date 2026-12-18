# Estado canônico — 0.9.2 / ciclo 027
Windows 10/11, Chrome 116+, MV3 e AutoHotkey v2. Extensão, AHK e pacote 0.9.2. Host 0.6.0 permanece idêntico. Base integral 0.9.1-tab-detection, SHA-256 a6859905d4341b501250698eebb1dc44be516a726881415208e3b3a4a7d048b3, 175 arquivos e 174 hashes internos verificados.

## Decisões e evidências de campo
- 0.8.3: usuário aceitou qualitativamente a intenção de 3 s pelo último clique. 0.9.0 acrescentou esquemas autorizados e recorte imediato com recuperação. Houve regressão relatada de clique sobre abas. A 0.9.1 ampliou a investigação UIA. Usuário relatou que inicialmente persistia, depois informou “Funcionando certinho” na última solicitação, sem versão explícita nem contagem formal. Não há diagnóstico conclusivo da falha anterior. Não alterar o detector aprovado qualitativamente por hipótese.
- Ciclo 027: usuário reiterou recorte imediato, arquivos e extensões, e solicitou reformular popup e remover atalhos antigos em escrita e funcionamento. A base já implementava recorte imediato e esquemas especiais. Foram preservados os módulos de protocolo, criação e recuperação. O AHK conserva o gate do clique; somente identificação, configuração antiga e transporte mudam. Novos registros internos em par substituem três antigos, sem operação por evento isolado. O popup usa os três atalhos públicos.
- A comunicação em par é uma escolha de implementação para evitar instalar outro host ou trocar a rota comprovada de entrega por janela. Não constitui autenticação de entradas físicas. Sujeita a registro/ordem/foco no Chrome real. Uma sequência deliberada de sinais internos pode ser reproduzida. Não declarar blindagem absoluta.

## Roadmap R1
| ID | Situação |
|---|---|
| TC-00/01 | Arquitetura e extensão concluídas historicamente. |
| TC-02/03A | Teclado contextual e detecção aceitos nos cenários relatados; sem comprovação universal de DPI/layout. |
| TC-03 | Movimento legado homologado nos cenários históricos. Recorte imediato implementado na 0.9.0, preservado em 0.9.2. Homologação I01–I08 dirigida pendente. |
| TC-04 | Organização G01/G03–G06 aceita pelo usuário em 0.8.0; G02 condicional. Retestar em novos esquemas e recorte. |
| TC-04R | No ciclo 026 houve relato de falha em abas reais, apesar do ajuste UIA. Depois, o usuário informou qualitativamente “Funcionando certinho”, sem versão explícita ou contagens. A base integral 0.9.1 foi preservada. Reteste da nova comunicação no ciclo 027 necessário. |
| TC-04A | B01–B03 estudo estático das referências. Extensão de esquemas e recorte imediato implementados como pedido adicional. Popup Transferir reformulado em 0.9.2. PRO-01 exportações, PRO-02 abertura de listas, PRO-03 formatos ricos, PRO-04 templates/UX e PRO-05 consolidação continuam planejados. |
| TC-05 | Edge, Brave e Opera planejados após TC-04A. |
| TC-06 | Firefox, distribuição e segurança planejados. |
| 1.0 | Pendente de gates e qualificação final. |


## Próxima ação
Homologar N01–N07 de Testing em Windows/Chrome, com abas descartáveis, incluindo a eliminação das associações antigas, clique na aba e no vazio, operação rápida entre perfis e popup. Cobrir I01–I08 e, em caso de regressão, correlacionar diagnóstico AHK/Chrome. Não repetir fechamento incerto. Somente após estabilidade dirigida, prosseguir PRO-01 e PRO-02 conforme PRO-Spec. LLMs devem ler Architecture para o novo canal e jamais restaurar atalhos antigos.

## Riscos e limites
- Sem execução Windows/AHK/Chrome real neste ambiente. Testes automatizados de JavaScript e fonte AHK, não validação da integração física nem aparência renderizada.
- O Chrome pode recusar páginas internas/de outra extensão ou arquivos sem autorização. Recorte salva recuperação local antes de fechar, sem garantia de preservação de sessão. Quota, fechamento parcial e mudança simultânea são tratadas com recusa ou estado incerto, sem retry.
- O usuário pode ter versões antigas da extensão em outros perfis. Atualização de todos, mantendo o ID, é necessária. A configuração dos quatro registros novos pode conflitar com outra extensão. Diagnóstico do popup verifica a associação.
- Não transmitir dados privados em logs ou reintroduzir atalhos públicos alternativos. Sem mudança de host, permissões, cadência ou intervalos de criação.
