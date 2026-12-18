# Entrega TabCopy PRO 0.9.9 — ciclo 034

Base integral 0.9.8-resilient-runtime, SHA-256 906da10b4cf4f8c496e29b09dbafa144010f107fea9d7c7e0f3ed7fa10bc520d, 313 arquivos, 312 hashes; CRC, SHA externo e árvore equivalente byte a byte conferidos. Referência funcional 0.8.3 (d3ad8ca33fd346e17385a8ab83572b13c25aa77671420c066db1395ff043caed). Sem cumulativo.

## Escopo
Revisão profunda integral do código da 0.9.8 focada em confiabilidade: CreateProcessW fora de Critical('On') em ProofSupervisor.ahk (elimina bloqueio de #HotIfTimeout 100 e risco de desregistro de hooks low-level em launch frio/inatividade), desarme de KILL_ON_JOB_CLOSE na conclusão normal WM_COPYDATA, separação de perda de contexto (proof-context-lost) de timeout/falha real em ProofDeadline/MouseUp, clamp de elapsedMs/firstMs em ProofWireEncode contra wrap 32-bit de A_TickCount, e .catch() nas promessas perdedoras de Promise.race em clipboard.js e native-broker.js. 207/207 Node, 16/16 verificador, sintaxe JS/Python. Gate T33 real Windows/Chrome obrigatório.

## Inventário por caminho e SHA-256
313 → 320 arquivos: 13 inclusões, 16 alterações, 6 exclusões, 291 idênticos. Documentos da 0.9.8 preservados byte a byte em History/Cycle-034. Manifesto/relatório não têm autohash circular.

### Alterações
- `00_COMECE_AQUI.md` — 5e0d898d5ffc9efd380b7f0d3f0bb44039764c795131c1c930d330eef06ffdfc → 095cb60e16074104105ce5fc29502f8824a77cb3a2f56154d51fad76c7afd83a
- `AutoHotkey/ProofSupervisor.ahk` — 441c6d55af098484260614c6571fdf8640fd394f48f767eb48071c53920812ec → 178d1c86099238a0dcdb604511a588066fd34b80414afd3eb6d20ad79ce60519
- `AutoHotkey/ProofWire.ahk` — e347ff78cdcd154fecc4598b7d111cac58defde9034cc636c05b2014df61bd77 → 9ef6a7d88fc21b771602590f49b1f0c0a6be59ac701881f475378e54681c2fa4
- `AutoHotkey/TabCopy.ahk` — 6ae489f51e464110ebf76a4095856f3b9a397ceb1cb0b18147ec188dfda7b62a → 014a57649f35d38e28d8a641e6be6eddddfed8ec69f2711f7d9b0432a09f2e5c
- `Documentation/HISTORY.md` — cd90c5ac379c7b47219d6a570cc87baa894ea627fafd71d7ad38b687cf416b12 → 572e74a112070368e21e91f1a0a58e25ebde1ccbccd3e1226842b00641d04494
- `Documentation/Reliability.md` — 781f2c51fb257120a183c1596252a625e0011f2eaec4c9050df6b6915ddd28d7 → 85cf55ffc99a6e9dceb441e82f9c879a1b11567f973fb1e7aa793f2c6087d310
- `Documentation/STATE.md` — e6e0fb590b7453f23082d2cb4ebdae880eda1f88feb05ba6c924b9f6f0353002 → 97aa064beec06dfbc9d41db9b172d49b149b7cc72271c3c3555129f102005fd4
- `Documentation/test-results.txt` — db24821e63e6a732e74e7c054df17487f054cfacbb8c1888c865447b3970a5a8 → 81762a1272c7baff36eea1d74ea04642463c02bf5a886b9c63b9d31206325fa3
- `Extension/clipboard.js` — fd0d26acbcf807ab263b1f827f07db180832d8755631940456d1f0f77aa43713 → 1056e77cb39b813f02817b06b24972333ea49d5ffad8ddb63018c12745045ee7
- `Extension/manifest.json` — b25736b17019a7523964189ce7156b02b444bc363267008a43dc6b630db12c8e → 614eaf7ce9e68ee1edc98df68a6642ac625f1aece948b98639b33c134a27f07e
- `Extension/native-broker.js` — e4720307825b6a13c288b8a13ade97c0a33612bb9b15c68f316eb5438f07c6d1 → fe313e93a4e4f54bb949b38951e977b54452e0bee1670034d6118d2861e56171
- `Extension/popup.html` — e8e089b218d5522df5a9ba68558884382b8a6fa9edf2146858e583b4967df717 → 95a955f4da3164f95a39be2e28cf2374fab13a4eced3a7b97c9fc538ea495032
- `Iniciar-TabCopy.cmd` — e776cb910215dacda1d67613a74786e46c53cbcc42e20c67221f68bdc5e12b91 → 3d3759e6aec3ce4beb9721735836b9d982799ea1fe090684e9a264229fb1fd55
- `Tests/ahk-auto.test.js` — d86c6362992075b728110db0d97609082517202051c8f56195f8e978d17235c3 → c0d6df6203f3c48e1875c1a6aa97cd8660387e7a95f4e408d8ed3a7b4a0bb409
- `Tests/resilient-runtime.test.js` — 4fee1a7f581fb1ca42d764af3100a3d2667e724940807a084dc35a0ccf65cc5a → 291e88548b04d0733324406ae7a9c6dea540bbdf1a769f6c179d0a02434131e6
- `package.json` — 7acbdefddb51b8cca536436c9203955eee63d24e0ba8da3334bf2b431771788e → dfcbcd8db07f8188f2326046e0e9621a6bc0527de4c1714679ab8e1fa1bd2506

### Inclusões
- `Documentation/History/Cycle-034/00_COMECE_AQUI.md` — 5e0d898d5ffc9efd380b7f0d3f0bb44039764c795131c1c930d330eef06ffdfc
- `Documentation/History/Cycle-034/AGENTS.md` — 668a28e8f47b7c474870071d15a056d5970794bb2da73d9f53c4516a614ef7ce
- `Documentation/History/Cycle-034/Architecture.md` — 34c85df997bf662b09445bb87e401e6aabda0b919d858d51159890dcfb6b4e57
- `Documentation/History/Cycle-034/CHANGESET.md` — 3dafce6d5aa5a93c6536bef8366abfbf3536b0edaf7967dbc023874e87cd2b0a
- `Documentation/History/Cycle-034/HISTORY.md` — cd90c5ac379c7b47219d6a570cc87baa894ea627fafd71d7ad38b687cf416b12
- `Documentation/History/Cycle-034/History-README.md` — 940bb3fa62daff03a7c3a93bd5090fb1bf34fd2996f15838e26316fbf004ce76
- `Documentation/History/Cycle-034/MAINTAINING.md` — a4fc7e3156d9f7e480b7f31bb653a9342d5bd14f6e64d7f736268419c2034058
- `Documentation/History/Cycle-034/README.md` — dcb99d659e9de333a9e34a67c4646481e5c897a544ca0c6cbf6e6d060cbfea6e
- `Documentation/History/Cycle-034/Reliability.md` — 781f2c51fb257120a183c1596252a625e0011f2eaec4c9050df6b6915ddd28d7
- `Documentation/History/Cycle-034/SHA256SUMS.txt` — 1d092ac744e5bcece1cb89f4e63d09ea3a4881362167539d5ebda05a4cb9cd8f
- `Documentation/History/Cycle-034/STATE.md` — e6e0fb590b7453f23082d2cb4ebdae880eda1f88feb05ba6c924b9f6f0353002
- `Documentation/History/Cycle-034/Testing.md` — 054b1ac095e696dfac013ecf319b74e01102c91ba9c88607f53df45c694fae93
- `Documentation/History/Cycle-034/test-results.txt` — db24821e63e6a732e74e7c054df17487f054cfacbb8c1888c865447b3970a5a8

### Exclusões
- `NativeHost/__pycache__/smoke.cpython-312.pyc`
- `Tests/__pycache__/browser-smoke.cpython-312.pyc`
- `Tests/__pycache__/organization-browser.cpython-312.pyc`
- `Tools/__pycache__/Generate-Icons.cpython-312.pyc`
- `Tools/__pycache__/Verify-Release.cpython-312.pyc`
- `Tools/__pycache__/test_verify_release.cpython-312.pyc`

### Preservação
TabStrip.ahk inteiro byte a byte (SHA 88a56bdd28c74e484c72bad49c4c0417415cf591889bcd995ea6163e594b79ee); todos os blocos protegidos por hash da 0.8.3 em TabCopy.ahk intactos; NativeHost 0.6.0, protocolo, instant-cut, FIFO, organização, tabs, single-flight, ícone/CSS e comandos Chrome intactos por hash.
