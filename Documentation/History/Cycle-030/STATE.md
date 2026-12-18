# Estado canônico — 0.9.4 / ciclo 029
Windows 10/11, Chrome 116+, MV3 e AutoHotkey v2. Extensão, AHK e pacote 0.9.4. Host 0.6.0 idêntico. Base integral 0.9.3-reliability, SHA-256 db696158cc3ae64219b91181a95a3e263f23ae4642d5228d7950a2b0cc47de55, 211 arquivos e 210 hashes internos. Referência funcional 0.8.3-last-click, SHA-256 d3ad8ca33fd346e17385a8ab83572b13c25aa77671420c066db1395ff043caed (148 arquivos, 147 hashes internos), confirmada explicitamente pelo usuário. Investigação também desde 0.8.2, todos os seis ZIPs verificados.

## Decisões e evidências de campo
- 0.8.2 antecedeu a regra única do clique; 0.8.3 foi aceita em campo e confirmada novamente no relato atual. Não restaurar o guard de 30 s nem a rota diferente de 0.8.2 (contrato de 3 s).
- 0.9.0 introduziu instant-cut/esquemas permitidos, mantendo AHK e registros K/U/X iguais à 0.8.3 exceto versão. Falha em aba real relatada, causa específica não isolada. 0.9.1 mexeu no filtro inicial UIA. 0.9.2 trocou registro/transportes para par numérico e revamp de popup. 0.9.3 mudou novamente para L/Y/F, manteve gate de clique, introduziu MSAA e bloqueio físico.
- 0.9.3 foi **explicitamente reprovada**: Ctrl+C nunca funciona, Ctrl+X às vezes, Ctrl+V abre o popup Bitwarden que já estava instalado. Colisão objetiva com padrões L (autofill) e Y (ativação) do Bitwarden. Não há logs de cada evento nem configuração efetiva de cada perfil; não atribuir exclusivamente a colisão todas as falhas anteriores. 
- 0.9.4: reconstrução funcional seletiva sobre a última versão integral, com TabStrip.ahk e blocos centrais do AHK e handler onCommand recuperados exatamente da 0.8.3. IDs originais e padrões K/U/X, restaura leitura do INI histórico, evita L/Y/N, inválidos e duplicatas; acrescenta verificação única de instância anterior e diagnóstico efetivo dos registros por perfil. Retira v2/v3, MSAA e supressão física experimental. Mantém inteiro o instant-cut, recuperação, organização, protocolo, abertura, popup moderno e host. Decisão de engenharia: preservar a rota aprovada, sem bloquear fisicamente as teclas técnicas diretamente (isso exigiria canal ou hook novo e homologação; usar só C/X/V). 
- Testes 168/168 Node, incluindo hashes da base aceita e simulação explícita do conflito Bitwarden; 16/16 verificador, sintaxe JS e integridade. Não houve Windows/AHK/Chrome real. Não declarar gate fechado antes de S01–S08; a causa precisa do X intermitente e falha 0.9.0 em aba real continua não isolada.

## Roadmap R1
| ID | Situação |
|---|---|
| TC-00/01 | Arquitetura e extensão concluídas historicamente. |
| TC-02/03A | Teclado contextual e detecção historicamente aceitos; regressão 0.9.x reabre o gate de teclado. Sem comprovação universal de DPI/layout. |
| TC-03 | Movimento legado homologado nos cenários históricos. Recorte imediato implementado na 0.9.0, preservado em 0.9.4. Homologação I01–I08 dirigida pendente. |
| TC-04 | Organização G01/G03–G06 aceita pelo usuário em 0.8.0; G02 condicional. Retestar em novos esquemas e recorte. |
| TC-04R | **Prioridade bloqueante.** 0.9.3 reprovada em campo: C inoperante, X intermitente, V abre Bitwarden. Conflitos L/Y comprovados por comparação código/documentação. 0.9.4 restaura o canal da 0.8.3, S01–S08 pendentes. Não avançar PRO antes de estabilidade real. |
| TC-04A | B01–B03 estudo estático das referências. Extensão de esquemas e recorte imediato implementados como pedido adicional. Popup Transferir reformulado em 0.9.2 e aprovado visualmente; preservado em 0.9.4. PRO-01 exportações, PRO-02 abertura de listas, PRO-03 formatos ricos, PRO-04 templates/UX e PRO-05 consolidação continuam planejados. |
| TC-05 | Edge, Brave e Opera planejados após TC-04A. |
| TC-06 | Firefox, distribuição e segurança planejados. |
| 1.0 | Pendente de gates e qualificação final. |




## Próxima ação única
Homologação S01–S08 (Testing.md). Primeiro encerrar todos AHK antigos, recarregar 0.9.4 mantendo ID em cada perfil, conferir associações TabCopy no diagnóstico do popup e AHK. Bitwarden permanece instalado/ativo, sem alteração. Teste C/V com abas descartáveis, em aba real e vazio, depois X e recuperação. Se falhar, capture diagnóstico no mesmo incidente; sem hipótese nova de teclas nem mudança na detecção até ter evidência. Depois de homologado o núcleo, retomar PRO-01 e PRO-02 conforme especificação. Não usar a 0.9.3 como rollback em funcionamento; se necessário e seguro preservar dados, usar a referência estável 0.8.3 apenas com as limitações de recorte anterior e sem desinstalar a extensão.

## Riscos e limites
- Chrome Commands possui associações por perfil e pode não atribuir atalhos conflitantes. Verificar apenas TabCopy; não interferir em Bitwarden. O AHK não pode ler as condições de entrega dos outros perfis via API Commands. Se usuário insistir em remoção de todas as associações físicas, investigar canal autenticado independente, só após estabilidade; não há confirmação de origem de evento no Chrome. As combinações técnicas restauradas podem acionar diretamente, inclusive recorte imediato com recuperação. 
- A proteção de instância anterior por título é de melhor esforço; não garante detecção de scripts renomeados/elevados; encerrar antigas manualmente.
- Detector historicamente aprovado restaurado; não comprova universalidade de DPI/layout nem resolução de toda intermitência anterior. Calibração opcional, sem MSAA.
- Chrome pode recusar páginas internas e de extensão ou arquivos sem autorização. Recorte salva recuperação local, não preserva sessão. Quota, falha parcial ou mudança simultânea tratadas por recusa/estado incerto sem retry.
- Não expor URLs, clipboard ou perfil em logs. Host, permissões, cadência e limites preservados. Sem conclusão 1.0.
