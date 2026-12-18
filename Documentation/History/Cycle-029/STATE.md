# Estado canônico — 0.9.3 / ciclo 028
Windows 10/11, Chrome 116+, MV3 e AutoHotkey v2. Extensão, AHK e pacote 0.9.3. Host 0.6.0 permanece idêntico. Base integral 0.9.2-command-bridge, SHA-256 c89e64039316dd7820ed684bf4bcb27f05fd5fb6ab16804ccfc7b88456f532f8, 195 arquivos e 194 hashes internos. Base de comparação funcional: 0.8.3-last-click (SHA-256 d3ad8ca33fd346e17385a8ab83572b13c25aa77671420c066db1395ff043caed, 148 arquivos e 147 hashes internos), última aceitação qualitativa de C/X/V e intenção de 3 s.

## Decisões e evidências de campo
- 0.8.3: usuário informou funcionamento correto e requisitou esquemas especiais e recorte imediato. 0.9.0 acrescentou essas funções; detector AHK, guard e envio permaneceram iguais exceto versão. Relato de regressão em abas reais, 0.9.1 alterou UIA; instruções de campo posteriores foram qualitativas e sem contagem formal. Não converter em homologação integral.
- 0.9.2: solicitada eliminação de atalhos antigos e novo popup. Foram retiradas as associações antigas e introduzido transporte numérico de dois sinais. Usuário agora informa que desde a 0.9 as operações pararam completamente (abas e área vazia) e que o revamp do popup ficou excelente. **TC-04R reaberto, funcionalidade de teclado reprovada qualitativamente.** Sem telemetria que demonstre uma única causa.
- 0.9.3: recupera o envio de uma combinação/6 eventos Win32 da base aceita, com três registros de letras novos e preservação das antigas desativações. Elimina preparo/correlação do worker. AHK distingue modificadores físicos para consumir teclas reservadas quando em execução. Sem AHK ainda é possível disparar diretamente uma associação interna; não é autenticação. Acrescenta MSAA apenas para UIA inconclusiva e não impede auto detecção por calibração antiga fora da região. Mantém o gate de 3 s e o popup; preserva recorte, protocolos, organização, clipboard, host, recuperação e ausência de delay de criação.
- Evidência: 168/168 Node em mocks e verificações estáticas (incluindo trajetória C/X/V entre dois workers com clipboard compartilhado); 16 testes do verificador e prova de integridade da entrega. Windows/AHK real não disponível. Não declarar cura universal ou aprovação de MSAA/teclas reais até homologação.

## Roadmap R1
| ID | Situação |
|---|---|
| TC-00/01 | Arquitetura e extensão concluídas historicamente. |
| TC-02/03A | Teclado contextual e detecção historicamente aceitos; regressão 0.9.x reabre o gate de teclado. Sem comprovação universal de DPI/layout. |
| TC-03 | Movimento legado homologado nos cenários históricos. Recorte imediato implementado na 0.9.0, preservado em 0.9.3. Homologação I01–I08 dirigida pendente. |
| TC-04 | Organização G01/G03–G06 aceita pelo usuário em 0.8.0; G02 condicional. Retestar em novos esquemas e recorte. |
| TC-04R | **Prioridade bloqueante.** Relato de regressão total em 0.9.x (abas reais e vazias). 0.9.3 restaura transporte simples e acrescenta MSAA apenas quando UIA é inconclusiva; R01–R08 pendentes em Windows real. Causa exata de campo não comprovada. |
| TC-04A | B01–B03 estudo estático das referências. Extensão de esquemas e recorte imediato implementados como pedido adicional. Popup Transferir reformulado em 0.9.2 e aprovado visualmente; preservado em 0.9.3. PRO-01 exportações, PRO-02 abertura de listas, PRO-03 formatos ricos, PRO-04 templates/UX e PRO-05 consolidação continuam planejados. |
| TC-05 | Edge, Brave e Opera planejados após TC-04A. |
| TC-06 | Firefox, distribuição e segurança planejados. |
| 1.0 | Pendente de gates e qualificação final. |



## Próxima ação única
Executar R01–R08 em Documentation/Testing.md com abas descartáveis, primeiro C/V antes de X. Atualizar todos os perfis mantendo ID e reiniciar AHK. Se falhar, correlacionar o mesmo horário e tipo de clique com diagnóstico AHK, registro interno e último comando Chrome. Não repetir recorte incerto. Não criar nova alteração de transporte por hipótese; usar essa evidência ou ambiente Windows autorizado para isolar. Só avançar PRO-01 e PRO-02 após estabilidade dirigida, conforme PRO-Spec.

## Riscos e limites
- Sem execução Windows/AHK/Chrome real neste ambiente Linux. JS e fonte AHK testados, não a entrega física de teclas, nem proveniência Windows/MSAA em campo.
- As associações novas podem conflitar com outros atalhos. Chrome não garante registro, foco ou atualização simultânea dos perfis. AHK bloqueia teclas técnicas físicas no Chrome enquanto roda; sem AHK ainda podem acionar os registros. Não confundir com controle de segurança autenticado. Não reintroduzir K/U/X. 
- MSAA é complementar e exige prova positiva; chamada COM pode ser lenta. Não aumentar faixa geométrica ou suprimir texto só para elevar taxa de sucesso. Continuidade mantém calibração opcional.
- Chrome pode recusar páginas internas e de extensão, ou arquivos sem autorização. Recorte salva recuperação local, não preserva sessão. Quota, fechamento parcial e mudança simultânea tratadas por recusa ou estado incerto, sem retry.
- Não expor URLs, clipboard ou perfil em logs. Host, permissões, cadência e limites de criação preservados. O projeto não está concluído.
