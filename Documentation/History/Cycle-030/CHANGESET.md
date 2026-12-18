# Entrega 0.9.4 — ciclo 029

Base integral verificada 0.9.3-reliability (211 arquivos): SHA-256 db696158cc3ae64219b91181a95a3e263f23ae4642d5228d7950a2b0cc47de55. Referência funcional aceita 0.8.3-last-click: SHA-256 d3ad8ca33fd346e17385a8ab83572b13c25aa77671420c066db1395ff043caed. Todos os seis ZIPs entre 0.8.2 e 0.9.3 foram verificados. Não existe cumulativo nesta política de entrega.

## Escopo e evidência
Restauração seletiva do detector, intenção, emissão e registro 0.8.3. Elimina colisões com padrões Bitwarden do canal v3; mantém núcleo instant-cut, interface moderna e Host. Diagnóstico por perfil, guard de configuração e instância anterior de melhor esforço. Canal técnico K/U/X restaurado pode ser acionado diretamente; não usar como alternativa. Sem validação real Windows. Suite Node 168/168, Python 16/16, sintaxe JS e comparações SHA (ver test-results.txt). Gate S01–S08 obrigatório. Diferenças de runtime/testes em History/Cycle-029-runtime.diff.

## Inventário por caminho e SHA-256
211 → 228 arquivos: 17 inclusões, 32 alterações, 0 exclusões, 179 idênticos. Manifesto e este relatório regenerados, sem hash circular.

### Alterações

- `00_COMECE_AQUI.md` — 40eecf6636768b4df9cb28b73bcb7c22cab15441399f6634f15aa38aec560b92 → b2fe5e719e74b865ddba0af341fa9a139d564943e0ec03da9ac54eba7b201e27
- `AGENTS.md` — 58ed7aa87c57ae8f87682bc55ab78977ec501dcfb6868532e9517e28ce7a4644 → 00abe2b32a74d20f19174e4ac32e47ff0aa8bd395eda8c673102ffef18f4f943
- `AutoHotkey/TabCopy.ahk` — 1f87add70827bf506747ac822a1033b779a3517b7e230330ca9850678b86de34 → f9947429927b6a4d0b5b94ff124b9204ff02b1ab367bf0f963708d850775b235
- `AutoHotkey/TabStrip.ahk` — 6000569242a332bfad09835b268d40de81f059118789b1e30e109a0dc28b79c5 → 25cba54482e09ee3c1c29d87e0de6e7dd925b07efd4fcd7482ae020b9452e001
- `Documentation/Architecture.md` — 29ab66810f21f1ab17001804fae899c8007aa083a4392bde9c64aa1155b07566 → 3f331bb681af5b6a583767038631f0387e00d0018dd323479861a7451c8c256a
- `Documentation/CHANGESET.md` — regenerado, sem autohash circular.
- `Documentation/HISTORY.md` — 1a23ab9015fc07c6807e165bb77742291718ad8c1b94d1f6299c02d391051e20 → 3a012aec02e348eecd1c8e1f9459a0f5c20c1b06dc0c58b33c9bd239e5b35902
- `Documentation/History/README.md` — 2f0bcc9b4c9cfae77f47f00be98e5cd1cef8b0f62d223e00edc0638de44d5710 → 2b47d62600ad90d3f9cf78242ce9a00993c834e2bf4e37b8715061e2158e7fb8
- `Documentation/MAINTAINING.md` — 52b4cb04d02863e56f92ae3307f4fa1f300daf6bcbf496092bfe98aca299f9d9 → 083fa1323284f36656926ba8dbec0f0ab90f36ac01764a23fa21172675a6b0bd
- `Documentation/Reliability.md` — 552c2f1531fc0b117f937954945de745da82efe740b7141431c9720f8ef828fa → 648e3110e51b40d383748dbe64c83dadb1233bab6e9ad3163a412f34e3550fa8
- `Documentation/STATE.md` — 61f9edc6c064a430d57c19d969315b48861100529633f2632f61fb72b528c1b5 → 95d72a63d4b35ed4f5c68ad323ec27940ea0b9d7bba791320e7f1f0c915355e2
- `Documentation/Testing.md` — 5937b4f61db40dd6d8bb1685998e35a99d7d0d106c8887300e0122e628849585 → 7b2629cbd905f233c9bb7d85f0b21b01d7f1b6a5c9389719dda8bb0bdc6a3ab3
- `Documentation/test-results.txt` — 31442067e59198d65b11ab83c258c44fee21de3826c9492f702102ac34f3c454 → 331dd6cba1356d5ca27d0d99851c072719efc644d8ce256eadac299d9874761a
- `Extension/background.js` — e85d9d00009f7e536f5f8b6211f18312b36fd5bdaf4cd51347359e2cce505ca3 → c236e2329053e3ba921a03ca583061e15a1944336725bb505f9fb13921c5b6f7
- `Extension/keyboard-bridge.js` — 531729aeaa31ffc9eccd76cc2cdb33951c030962f982d4d5e770238e3f595fb0 → 29b0bb5353dc2b8601ef16e062dcb049fc79e82ffeeca8cbe1a64a90c9b8d7c5
- `Extension/manifest.json` — 41baa264e2f247fd3bb2a54e60341eff1915b6cd01232ea3a5e0137bdaedca4f → d4cbf9868f1e50318ed496dbbf1d777b65d26118447210b7d5b3b8d0978471fa
- `Extension/popup.html` — c0c3844494a153cfe5b4fda980956136232ed80642a72c6f2e149340cfe41eb3 → 1b30b71f323cdd7395c2604679d754da235ab14bd860657e66be788ad2a2412b
- `Extension/popup.js` — ceb15dffbaa15947cfe1bc2c01073b0101e5e53d36d02d3bd1c0b17c2e32bd7f → c32be6e302096bb06d8a3c6d417f212222ed6f833c602d120edbf83f56d15cb9
- `Iniciar-TabCopy.cmd` — 663b5a2b539d8068c279515669979a0cfc0d4cff908479851470cf5e09bea43f → ed839a8ae177bf409b3bc427fb843b8bfb48cf980e09abf0d5eac986d02149aa
- `README.md` — a60b2b67561d43e1ef68e2c5b440af2d5b4b46cc8fd6d545bfd25b3caf051389 → 46e2f9d98ee13a7fab7e5fcf35a7612fc55a6f9417da6d4576e8eef7b0c36c98
- `SHA256SUMS.txt` — regenerado, sem autohash circular.
- `Tests/ahk-auto.test.js` — d79d299e3514624e96e71377a2689256d0919999b7b3ef1ecf190e8f6a383ddb → 7b27ecac999ed183300834ed18273c59117206f713e354f37aab2c5484ee99a5
- `Tests/ahk-caption.test.js` — 847b14c74820125fcfa4409fca63a62be02f4e012804216d5cc021249024aa5f → 803387e2454fff79625f6774f2f014d49b6f131b4e575968edbf37333b176bb0
- `Tests/ahk-rapid-intent.test.js` — 3c033ee92f167cae1e2a01b290ff61df88d3735a5acf95a8fe0184f96c0ccb59 → 996682714cab9c53397876a31a2dd5ee5a291aed3c1957224a9654fe6e430d39
- `Tests/ahk-reliability.test.js` — 284bb43b38f5f8e9d1e33e1adf0db17973209c5351030d90f11704aeb09b0815 → 82dae77d6d87259cd2110e77128bee89d02c90de18e657de4af8a8a8d7370380
- `Tests/ahk-tab-recognition.test.js` — ce3a928e6609119b46ae93bb15e4ecaddfa619cc30f31a1e3670c53c227b9dc0 → 44f59b71d5609eadfc9275c420b23cfe0a9d293d20d87b236290f3634edb4f6e
- `Tests/background.test.js` — 5f559f6f25ebf2fad21792730b6c168433833e981d6ecf08bcc5c8d9fe32625b → 85440981a0acd87e859ccfe084aa39bdf267892371442546ac721c269e126fa3
- `Tests/command-focus-race.test.js` — 65c447cb8f48eb76d9abdcedcc9daae5e2631dfee9a5e690a5e4c0350cbf5404 → 695a1e05872db13685cf466a2e9688cdc12ffd7ffe3c9d1f4c417f30729d6ed8
- `Tests/keyboard-bridge.test.js` — 96100cdf82c2c43de717977f2103bfebfa0dcd1676bb0921eb2f96108d6c12ea → b4adff0dd75ef76a1b99792d2344159ce841083b12e15209f6f5ae300f35d4cd
- `Tests/keyboard-worker-regression.test.js` — b9b0399d4bb52a0bc8d12996dbf6aa49b0470e2ee62ccb5f982400e231ee3148 → ccd39e509b4247c9b93a0b9aa8113aad4add7287153781b64613f715ed245a47
- `Tests/move-worker.test.js` — bc67016a0a805cd1d0d4da3e0a76501d20a5b8f3c1374d111cef7808dcf64387 → f024ce45c5870b41a35bc14cc0295869c80b0e94629185a7a319d363e9916ad6
- `package.json` — 78f3005035c28c9971e8c48afcb6806f463ec44e83043e2045675da5b12d6789 → dcf9a993fc9b9a32c0020b1a69c5d6560ec5d2a77b4b17fa75ab3410ca98decc

### Inclusões

- `Documentation/History/Cycle-029-runtime.diff` — 36b43e56d48fd07f26d93cd6b74cdc56fef776925b50b46dc7bf4cb7ef7c9d02
- `Documentation/History/Cycle-029/00_COMECE_AQUI.md` — 40eecf6636768b4df9cb28b73bcb7c22cab15441399f6634f15aa38aec560b92
- `Documentation/History/Cycle-029/AGENTS.md` — 58ed7aa87c57ae8f87682bc55ab78977ec501dcfb6868532e9517e28ce7a4644
- `Documentation/History/Cycle-029/Architecture.md` — 29ab66810f21f1ab17001804fae899c8007aa083a4392bde9c64aa1155b07566
- `Documentation/History/Cycle-029/CHANGESET.md` — 2d99de90b0f4a0758fb2f39c4bd73ee79ffeca415d52b4ce2bd8b7806764815d
- `Documentation/History/Cycle-029/HISTORY.md` — 1a23ab9015fc07c6807e165bb77742291718ad8c1b94d1f6299c02d391051e20
- `Documentation/History/Cycle-029/History-README.md` — 2f0bcc9b4c9cfae77f47f00be98e5cd1cef8b0f62d223e00edc0638de44d5710
- `Documentation/History/Cycle-029/MAINTAINING.md` — 52b4cb04d02863e56f92ae3307f4fa1f300daf6bcbf496092bfe98aca299f9d9
- `Documentation/History/Cycle-029/PRO-Spec.md` — 511cef0069c2d6b2cf4d599a670e9322851292e0bc807e3d3b9cbffd440742b3
- `Documentation/History/Cycle-029/README.md` — a60b2b67561d43e1ef68e2c5b440af2d5b4b46cc8fd6d545bfd25b3caf051389
- `Documentation/History/Cycle-029/Reliability.md` — 552c2f1531fc0b117f937954945de745da82efe740b7141431c9720f8ef828fa
- `Documentation/History/Cycle-029/SHA256SUMS.txt` — 3965d872dcdc5c6f7fb956bfef19ee5c4946195d85c0a23058e64474670b9ac4
- `Documentation/History/Cycle-029/STATE.md` — 61f9edc6c064a430d57c19d969315b48861100529633f2632f61fb72b528c1b5
- `Documentation/History/Cycle-029/Testing.md` — 5937b4f61db40dd6d8bb1685998e35a99d7d0d106c8887300e0122e628849585
- `Documentation/History/Cycle-029/manifest-0.9.3.json` — 41baa264e2f247fd3bb2a54e60341eff1915b6cd01232ea3a5e0137bdaedca4f
- `Documentation/History/Cycle-029/test-results.txt` — 31442067e59198d65b11ab83c258c44fee21de3826c9492f702102ac34f3c454
- `Tests/stable-baseline-regression.test.js` — 4fcc215d7e22f7ca0e95c6546becbc39a952641bf52f11922eabd1d30a316798

### Exclusões
Nenhuma.

### Preservação
Todos os 14 arquivos centrais Extension identificados em test-results.txt e o NativeHost inteiro, inclusive binários, são idênticos à 0.9.3. O HTML do popup muda só versão e mensagem do diagnóstico; CSS e handlers de teclado no popup intactos. TabStrip.ahk idêntico à 0.8.3. Documentos substituídos arquivados em History/Cycle-029. Critérios superados permanecem históricos, não normativos. Não houve remoção física de arquivos.

### Integridade do ZIP
SHA externo, CRC, inventário e hashes de extração limpa serão verificados antes da entrega. Resultado final externo ao ZIP evita hash circular.
