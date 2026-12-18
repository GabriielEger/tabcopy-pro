# Estado canônico — ciclo 025 / 0.9.0
## Identidade
Windows 10/11, Chrome 116+ MV3, AHK v2. Extensão, pacote e AHK 0.9.0. Host Go e instaladores 0.6.0 mantidos para compatibilidade legada. ZIP integral, sem cumulativo. Base 0.8.3-last-click, SHA-256 d3ad8ca33fd346e17385a8ab83572b13c25aa77671420c066db1395ff043caed, 148 arquivos e 147 hashes internos verificados.

## Decisão de produto
O usuário informou que o fluxo anterior estava funcionando e solicitou novos esquemas e fechamento no próprio Ctrl+X. O pedido explícito autoriza avançar estes incrementos apesar da falta de contagens completas K. O relato é qualitativo e não equivale à aprovação individual K01–K11. O contrato AHK do último clique, 3 s e texto nativo permanece.

Ctrl+X salva recuperação local e publica pacote de cópia, verifica a origem e fecha as abas selecionadas. Ctrl+V somente abre. A autorização de fechamento ocorre no comando contextual de recorte. Não há confirmação de destino nem prova de carregamento. Falha antes da remoção conserva originais. Fechamento parcial/incerto exige conferência. Recuperação local é retida até descarte explícito. Limites e dados em Architecture.

## Roadmap R1
| ID | Situação |
|---|---|
| TC-00/01 | Arquitetura e extensão concluídas historicamente. |
| TC-02/03A | Teclado contextual e detecção aceitos nos cenários relatados; sem comprovação universal de DPI/layout. |
| TC-03 | Movimento legado homologado nos cenários históricos. Novo contrato de recorte imediato implementado neste ciclo, homologação dirigida pendente. |
| TC-04 | Organização G01/G03–G06 aceita pelo usuário em 0.8.0; G02 condicional. Retestar em novos esquemas e recorte. |
| TC-04R | Relato atual positivo do usuário. K01–K11 sem contagens individuais atuais. Preservar critérios e investigar se houver falha. |
| TC-04A | B01–B03 estudo estático das referências. Extensão de esquemas e recorte imediato implementados como pedido adicional. PRO-01 exportações, PRO-02 abertura de listas, PRO-03 formatos ricos, PRO-04 templates/UX e PRO-05 consolidação continuam planejados. |
| TC-05 | Edge, Brave e Opera planejados após TC-04A. |
| TC-06 | Firefox, distribuição e segurança planejados. |
| 1.0 | Pendente de gates e qualificação final. |

## Próxima ação
Homologar I01–I08 em Testing com abas descartáveis, especialmente fechamento imediato, arquivos autorizados, páginas internas e recuperação. Em caso de falha, conferir origem e cópia local antes de repetir. Após estabilidade dirigida, implementar PRO-01 e PRO-02 conforme PRO-Spec. Pedir ao usuário apenas verificações que dependem de Windows/Chrome real.

## Riscos vigentes
- API de abas, clipboard e armazenamento não são transacionais. A recuperação reduz risco de perda de endereços, sem restaurar sessões ou conteúdo. Se a remoção falhar, pode haver fechamento parcial. Não repetir automaticamente.
- Páginas internas e de extensões podem ser recusadas pelo Chrome. Arquivos exigem autorização por perfil. URLs sensíveis ficam no clipboard e na recuperação local até descarte. Não há sincronização própria.
- Permanece risco de foco/UIA, geometria, clipboard e políticas do navegador. Nenhuma garantia absoluta de funcionamento. AHK/Windows e browser real não executados neste ambiente.
- Host legado e binários não foram alterados. Assinatura e publicação continuam pendentes.
