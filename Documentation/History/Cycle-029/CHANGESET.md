# Entrega 0.9.3 / ciclo 028

Base integral 0.9.2-command-bridge, SHA-256 c89e64039316dd7820ed684bf4bcb27f05fd5fb6ab16804ccfc7b88456f532f8 (195 arquivos, 194 hashes internos). Comparação funcional 0.8.3-last-click, SHA-256 d3ad8ca33fd346e17385a8ab83572b13c25aa77671420c066db1395ff043caed (148 arquivos, 147 hashes internos). Ambos verificados.

## Escopo
Restauração da mecânica simples de comando único (seis eventos, BuildChord, SendChord, WaitRelease e Dispatch textualmente idênticos à 0.8.3). IDs e letras novas, sem retomar atalhos antigos, bloqueio físico pelo AHK em execução. MSAA complementar quando UIA é inconclusiva. Calibração antiga não impede reconhecimento automático em outro ponto. Diagnóstico por registro. Popup e núcleo preservados; sem mudança de host, protocolos, recorte imediato ou criação.

## Evidência
168/168 Node, 16/16 testes do verificador, sintaxe JS verificada. Teste integrado simulado usa dois workers de perfis e clipboard compartilhado para C/X/V, recorte imediato, ordem e preservação de não selecionadas. Evidência completa em test-results.txt, diffs em History/Cycle-028-runtime.diff. AHK/Windows/Chrome real e entrega física não testados. Gate R01–R08 obrigatório; nenhuma declaração de cura ou conclusão 1.0.

## Inventário por caminho e SHA-256
195 → 211 arquivos: 16 inclusões, 31 alterações, 0 exclusões, 164 idênticos. O relatório e o manifesto de integridade são gerados ao final e contados como alterados. Sem movimentação ou exclusão de runtime. Documentos substituídos foram arquivados na pasta Cycle-028; hashes abaixo de inclusões/preservação e alterações não circulares.

### Alterações
- `00_COMECE_AQUI.md` — e521e8db845a07d1ca4504f0cd639606b98a28148cc1e01e4ee0ef13bb2c0fee → 40eecf6636768b4df9cb28b73bcb7c22cab15441399f6634f15aa38aec560b92
- `AGENTS.md` — 9c659fb79e5613ec60d9d5c08f5150d7a167fe93e1869f5f29cb700449bc9b5b → 58ed7aa87c57ae8f87682bc55ab78977ec501dcfb6868532e9517e28ce7a4644
- `AutoHotkey/TabCopy.ahk` — 97ce4270b76d7f2c7c12613048cf379ac35661b47ffa0eff23f28bedcdff1812 → 1f87add70827bf506747ac822a1033b779a3517b7e230330ca9850678b86de34
- `AutoHotkey/TabStrip.ahk` — 0f5fb22f4d7d3b5a9106287acb2ba6034081098c13abff7e125fd19e4f569683 → 6000569242a332bfad09835b268d40de81f059118789b1e30e109a0dc28b79c5
- `Documentation/Architecture.md` — 6cf8bde0e44b33bc160449a77dde30c03563c9de26fc8f38d2b598ac905be028 → 29ab66810f21f1ab17001804fae899c8007aa083a4392bde9c64aa1155b07566
- `Documentation/CHANGESET.md` — regenerado, sem autohash circular.
- `Documentation/HISTORY.md` — 3102329cc1018782688aa280d0364fcd2369bf54346b59278a520bbeebbbfa0d → 1a23ab9015fc07c6807e165bb77742291718ad8c1b94d1f6299c02d391051e20
- `Documentation/History/README.md` — 4f92daca73cce42456a65c5229ff83fb08a491babc439a6b2c6676470faf718e → 2f0bcc9b4c9cfae77f47f00be98e5cd1cef8b0f62d223e00edc0638de44d5710
- `Documentation/MAINTAINING.md` — 3141232cec00344471782a445307c4efe3a196a43f9c2cc0513cba6f41e68a29 → 52b4cb04d02863e56f92ae3307f4fa1f300daf6bcbf496092bfe98aca299f9d9
- `Documentation/Reliability.md` — 401bdfc7f7278c24f7c5e67850694711ee666ffb5967f7f27e9ae4620aae19c8 → 552c2f1531fc0b117f937954945de745da82efe740b7141431c9720f8ef828fa
- `Documentation/STATE.md` — f7830214f85bb2374557d41cd2069ce3a62f2327ae1892815f24309258434182 → 61f9edc6c064a430d57c19d969315b48861100529633f2632f61fb72b528c1b5
- `Documentation/Testing.md` — 16cdc10ed51b90fc0e0cef7379551488e0d33027bb425ef3893d20542f225c2f → 5937b4f61db40dd6d8bb1685998e35a99d7d0d106c8887300e0122e628849585
- `Documentation/test-results.txt` — 7fbff5c1a4d389da69bbde1c9468734afeb2e44b353612ba329308932d29bf00 → 31442067e59198d65b11ab83c258c44fee21de3826c9492f702102ac34f3c454
- `Extension/background.js` — 889119218b58dff3e2880623f26061265b68d6ceebcc7358ae47a77b25469f51 → e85d9d00009f7e536f5f8b6211f18312b36fd5bdaf4cd51347359e2cce505ca3
- `Extension/keyboard-bridge.js` — a8f0dcce4e0207662efb49da0eebd091a730c9b6c654edb194aef96c5342ddc4 → 531729aeaa31ffc9eccd76cc2cdb33951c030962f982d4d5e770238e3f595fb0
- `Extension/manifest.json` — 0d8f3081b6309d5a1d48ec49d710457e2ce47333a7a35d2a65bfe9f2a3b25788 → 41baa264e2f247fd3bb2a54e60341eff1915b6cd01232ea3a5e0137bdaedca4f
- `Extension/popup.html` — 4165becd3372dc330464f703b09ee2338ed0108502f9464ed720fe37dbbef8ff → c0c3844494a153cfe5b4fda980956136232ed80642a72c6f2e149340cfe41eb3
- `Extension/popup.js` — 5b0983ad394c64334c194c2cae856045ea1008a3811a5ae27cdf3eb8148dad2f → ceb15dffbaa15947cfe1bc2c01073b0101e5e53d36d02d3bd1c0b17c2e32bd7f
- `Iniciar-TabCopy.cmd` — 650e63177cc633511f171444b4bb66c163ca6f7687427215054a0ec59a79680e → 663b5a2b539d8068c279515669979a0cfc0d4cff908479851470cf5e09bea43f
- `README.md` — 810f271497575f9b03a1576316f161a482b943fa334d5475f2965c38627bdc14 → a60b2b67561d43e1ef68e2c5b440af2d5b4b46cc8fd6d545bfd25b3caf051389
- `SHA256SUMS.txt` — regenerado, sem autohash circular.
- `Tests/ahk-auto.test.js` — ab57fbadaac4fb5f334c38c1b5bb67b5e93edee3f378cbe156d7d4a9cc6a68d8 → d79d299e3514624e96e71377a2689256d0919999b7b3ef1ecf190e8f6a383ddb
- `Tests/ahk-caption.test.js` — 14665ad6337e1a44204905b3a3a21a62e01aee4568f3d64bc69a4cbcbe6b78a8 → 847b14c74820125fcfa4409fca63a62be02f4e012804216d5cc021249024aa5f
- `Tests/ahk-rapid-intent.test.js` — 996682714cab9c53397876a31a2dd5ee5a291aed3c1957224a9654fe6e430d39 → 3c033ee92f167cae1e2a01b290ff61df88d3735a5acf95a8fe0184f96c0ccb59
- `Tests/ahk-reliability.test.js` — 82dae77d6d87259cd2110e77128bee89d02c90de18e657de4af8a8a8d7370380 → 284bb43b38f5f8e9d1e33e1adf0db17973209c5351030d90f11704aeb09b0815
- `Tests/ahk-tab-recognition.test.js` — 5f3f399224c51365b6689044a74e10b5b67af72c75c772ff756fd24554b53576 → ce3a928e6609119b46ae93bb15e4ecaddfa619cc30f31a1e3670c53c227b9dc0
- `Tests/background.test.js` — 679572495e08b5b585f837d850c5b3746cc86b28f65accf4bb08b67c1088a4a1 → 5f559f6f25ebf2fad21792730b6c168433833e981d6ecf08bcc5c8d9fe32625b
- `Tests/command-focus-race.test.js` — b23b4b62f5e5a0694d56d22a3e1c03b3a67102640373c3f5bff4227e40bf1146 → 65c447cb8f48eb76d9abdcedcc9daae5e2631dfee9a5e690a5e4c0350cbf5404
- `Tests/keyboard-bridge.test.js` — c67aad4ab276308f01b6c5aca05876b8f42b815c6f335d729b5a4822bcf170a0 → 96100cdf82c2c43de717977f2103bfebfa0dcd1676bb0921eb2f96108d6c12ea
- `Tests/move-worker.test.js` — 3821c027d094bdb43b07215dbaf0b941f2e04aaf054e8a5c85675cacbe9a893f → bc67016a0a805cd1d0d4da3e0a76501d20a5b8f3c1374d111cef7808dcf64387
- `package.json` — 397c30c29c9e0b0ba5e6e7de7a9f90960444f0c5c2ce9b03d068e2a01fddd799 → 78f3005035c28c9971e8c48afcb6806f463ec44e83043e2045675da5b12d6789

### Inclusões
- `Documentation/History/Cycle-028-runtime.diff` — 75bb2e090cd0fe800a161a4c47e85c941cf024f050d2e3e6a2fec40417bcf5ce
- `Documentation/History/Cycle-028/00_COMECE_AQUI.md` — e521e8db845a07d1ca4504f0cd639606b98a28148cc1e01e4ee0ef13bb2c0fee
- `Documentation/History/Cycle-028/AGENTS.md` — 9c659fb79e5613ec60d9d5c08f5150d7a167fe93e1869f5f29cb700449bc9b5b
- `Documentation/History/Cycle-028/Architecture.md` — 6cf8bde0e44b33bc160449a77dde30c03563c9de26fc8f38d2b598ac905be028
- `Documentation/History/Cycle-028/CHANGESET.md` — b8598c6d1e11dabf0f63db7fc5172bb9852b575e32ab514fb0eb346509be0810
- `Documentation/History/Cycle-028/HISTORY.md` — 3102329cc1018782688aa280d0364fcd2369bf54346b59278a520bbeebbbfa0d
- `Documentation/History/Cycle-028/History-README.md` — 4f92daca73cce42456a65c5229ff83fb08a491babc439a6b2c6676470faf718e
- `Documentation/History/Cycle-028/MAINTAINING.md` — 3141232cec00344471782a445307c4efe3a196a43f9c2cc0513cba6f41e68a29
- `Documentation/History/Cycle-028/PRO-Spec.md` — 511cef0069c2d6b2cf4d599a670e9322851292e0bc807e3d3b9cbffd440742b3
- `Documentation/History/Cycle-028/README.md` — 810f271497575f9b03a1576316f161a482b943fa334d5475f2965c38627bdc14
- `Documentation/History/Cycle-028/Reliability.md` — 401bdfc7f7278c24f7c5e67850694711ee666ffb5967f7f27e9ae4620aae19c8
- `Documentation/History/Cycle-028/SHA256SUMS.txt` — 3ac6d170d2c07ae4390971c031ef351ba0e86d5b73072a025fc34cbbe567a05f
- `Documentation/History/Cycle-028/STATE.md` — f7830214f85bb2374557d41cd2069ce3a62f2327ae1892815f24309258434182
- `Documentation/History/Cycle-028/Testing.md` — 16cdc10ed51b90fc0e0cef7379551488e0d33027bb425ef3893d20542f225c2f
- `Documentation/History/Cycle-028/test-results.txt` — 7fbff5c1a4d389da69bbde1c9468734afeb2e44b353612ba329308932d29bf00
- `Tests/keyboard-worker-regression.test.js` — b9b0399d4bb52a0bc8d12996dbf6aa49b0470e2ee62ccb5f982400e231ee3148

### Exclusões
Nenhuma.

### Preservação funcional
Todos os 14 arquivos centrais Extension indicados em test-results.txt são idênticos à base. NativeHost integral byte a byte. CSS e HTML do popup preservados (HTML apenas versão atualizada). Testes anteriores não apagados; as expectativas específicas do protocolo superado foram atualizadas e preservadas no diff histórico.

### Verificação final de entrega
O ZIP integral é produzido com uma raiz única e manifesto SHA256SUMS.txt cobrindo todos os demais arquivos. O ZIP será submetido ao verificador, conferência CRC, SHA externo e extração limpa com comparação de inventário e hashes com a árvore preparada. A evidência do resultado final é registrada no fechamento da entrega para evitar hash circular.
