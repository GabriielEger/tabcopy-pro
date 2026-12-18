# Entrega TabCopy PRO 0.9.8 — ciclo 033

Base integral 0.9.7-native-tab-proof, SHA-256 0ee8b5c66d4454f5a0a4002e9ec4d6180fb225d03c97fa69ad0e4d7a62187aa5, 286 arquivos, 285 hashes; CRC, SHA externo e árvore equivalente byte a byte conferidos. Referência funcional 0.8.3 (d3ad8ca33fd346e17385a8ab83572b13c25aa77671420c066db1395ff043caed). Sem cumulativo.

## Escopo
Isolamento de UIA mantendo semântica anterior, processo descartável e IPC guardado, timeout/epoch/handle, limite de espera de teclas, reinstalação manual de hooks, retomada de renderer e diagnóstico fora do lock. 205/205 Node, 16/16 verificador, sintaxe. Windows/IPCs reais pendentes, tentativa smoke Chrome bloqueada no startup. T33 obrigatório.

## Inventário por caminho e SHA-256
286 → 307 arquivos: 21 inclusões, 35 alterações, 0 exclusões, 251 idênticos. Nenhuma movimentação; documentos anteriores preservados byte a byte em History/Cycle-033. Manifesto/relatório não têm autohash circular.

### Alterações
- `00_COMECE_AQUI.md` — 50796fdfb85ab98c7887e04c9f6cd06e364385fefb60440a17d61f18262c3acc → 5e0d898d5ffc9efd380b7f0d3f0bb44039764c795131c1c930d330eef06ffdfc
- `AGENTS.md` — dd7809c7684832eb6e75303c0f7e041e45863af6c9c673bf3363138bac53398d → 668a28e8f47b7c474870071d15a056d5970794bb2da73d9f53c4516a614ef7ce
- `AutoHotkey/TabCopy.ahk` — 8202276949c8caf2f2d63dd64231eaf91827de7bb03aba7eaeb62028727247db → 6ae489f51e464110ebf76a4095856f3b9a397ceb1cb0b18147ec188dfda7b62a
- `Documentation/Architecture.md` — cf165a28bf3696a3c3070399bf65f85994075edf55c070edf46ebd363b643402 → 34c85df997bf662b09445bb87e401e6aabda0b919d858d51159890dcfb6b4e57
- `Documentation/CHANGESET.md` — regenerado, sem autohash circular.
- `Documentation/HISTORY.md` — 790e6952c463e6b85205e031c4a9c342cf2c82bf55d71b794ce04a0b6518f4b2 → cd90c5ac379c7b47219d6a570cc87baa894ea627fafd71d7ad38b687cf416b12
- `Documentation/History/README.md` — 44efa1cad8b086b4b6b07981c38aa1bc89f4faf48371779270214368be1ede51 → 940bb3fa62daff03a7c3a93bd5090fb1bf34fd2996f15838e26316fbf004ce76
- `Documentation/MAINTAINING.md` — f75b70be26f611112fba51f2e0f97fb26ac636c470ad516394c2b4fd85829672 → a4fc7e3156d9f7e480b7f31bb653a9342d5bd14f6e64d7f736268419c2034058
- `Documentation/Reliability.md` — f79b5b73a76e2c72992f5dc4d1f3483d9c6c7569884b97cb3c19d780a9816bca → 781f2c51fb257120a183c1596252a625e0011f2eaec4c9050df6b6915ddd28d7
- `Documentation/STATE.md` — 652b21edfb1a2f453f7eef280f248f95e9cb3457904d616410ef85921323acc8 → e6e0fb590b7453f23082d2cb4ebdae880eda1f88feb05ba6c924b9f6f0353002
- `Documentation/Testing.md` — 461bec391dcbf947467768c7fc897d1a438c8a6e234911f28828ebf245c4db6d → 054b1ac095e696dfac013ecf319b74e01102c91ba9c88607f53df45c694fae93
- `Documentation/test-results.txt` — f87c7b1c1d7069f2953622557457647cac6845cb637d9009229156a1b5c2e0b4 → db24821e63e6a732e74e7c054df17487f054cfacbb8c1888c865447b3970a5a8
- `Extension/background.js` — e51796ce043b6896acadf785a255cac253d3748ada68a902370318e07f28c829 → 1fe2d50f24173d7d7c159c84684d77791d9476e6113d9eefe8512a4f40d42057
- `Extension/clipboard.js` — a96d6da06ac38587848e6f1f4f116e54916f3523f8dfc977f663e9bd7a8e3147 → fd0d26acbcf807ab263b1f827f07db180832d8755631940456d1f0f77aa43713
- `Extension/manifest.json` — ba3b5a5ae72fc9b2f0713b98ef0cd966262e5ee404cc8cd1bc0ace300d35dc6d → b25736b17019a7523964189ce7156b02b444bc363267008a43dc6b630db12c8e
- `Extension/offscreen.js` — ef61109da36d07bf4dc8b25494c8c9c200c9681be72051b04ae4e8a251215232 → c25cabda3497676d7f6b3d6a92043da0dcf528577516465e3b3e550efe15f4a2
- `Extension/popup.html` — 4f4cb0d32190b557bfbf4c5ce3a65a2ea70e89573d27f6969191ef1527de6f50 → e8e089b218d5522df5a9ba68558884382b8a6fa9edf2146858e583b4967df717
- `Extension/popup.js` — 2d0eaaeaedff3c5fc90597df957b24db08c5c9f5f71a99dd30f9f19b669f6da9 → 4ff9043ddca3bf532c92765a1b8115d8aedd55bc7e919779410e31e0b2ab8d99
- `Iniciar-TabCopy.cmd` — be62bafca706a252d1d78817635254594064894d5f3d867eba5e59f410d61527 → e776cb910215dacda1d67613a74786e46c53cbcc42e20c67221f68bdc5e12b91
- `README.md` — 5848fdf22af30c73dbf7e06026afc48e1e53ffd02c8faccfc67a31389401d9c4 → dcb99d659e9de333a9e34a67c4646481e5c897a544ca0c6cbf6e6d060cbfea6e
- `SHA256SUMS.txt` — regenerado, sem autohash circular.
- `Tests/ahk-auto.test.js` — 0415ef38302c70e941ae4ca5b0e5f53472d7b2739c5ce41fe982df356a00de13 → d86c6362992075b728110db0d97609082517202051c8f56195f8e978d17235c3
- `Tests/ahk-caption.test.js` — 803387e2454fff79625f6774f2f014d49b6f131b4e575968edbf37333b176bb0 → 19d39cf656c3d774c5e3fdddfc92c098559fe89744a1448600689f45134c2e68
- `Tests/ahk-keyboard-routing.test.js` — 29d5e6fe700e26874b03aa8dd72253136b8c94e0476784afc345167d065ca050 → 19e9e26d357241eb05fa5daeac6d20c20abb170c8c11d08e50491383a55170cd
- `Tests/ahk-last-click.test.js` — 884f8445cd80a629c32f35c81c93243925dfc8cf247518fa9002d82a414977b9 → 73d8812b59275a6f4cbb63839f48ac64c7c0e12aac2ae68c5734f0311e8b851d
- `Tests/ahk-rapid-intent.test.js` — 996682714cab9c53397876a31a2dd5ee5a291aed3c1957224a9654fe6e430d39 → 8573bc44b2126f4f2aa714b9d9ad0c066fd55782ae2b187bb734f2d6143d6bef
- `Tests/ahk-reliability.test.js` — 82dae77d6d87259cd2110e77128bee89d02c90de18e657de4af8a8a8d7370380 → 7350423511c794a2949c05b0c3a6dc5332a15f90355b51a8134167778057a9a9
- `Tests/ahk-tab-recognition.test.js` — 38254c381372fd9590c56b9f63e727191e26c0a5b3b9cbf4ed6f5b797616550c → 94856f8b0ec666a64236990d2f4ca3e7d9778cea62c1c3baac07fa3598f5958b
- `Tests/background.test.js` — a77af20305acab69d7fafdbc917ce46f863e10f551072a3c894e539023d762d7 → 834ffb988d0f47c836f0286839818ea5a973f628f85f4c33d501c410d94686b7
- `Tests/browser-smoke.py` — 9a55904099b196a3f32603a95add6808ddd36a3bf804d9ebc9bdbe30c8bc892b → 14c11a285bbee52d8dfe0cc5e26e57a34d4523f6fef60a81610584ad88a68050
- `Tests/context-proof.test.js` — 76a9484c6a26e5747df83493428de60a289b2c8de0f73cc92160a76c04fa8487 → 3a81edc877c9f59fc7a2116d7db4d64665bf20c7611d9ba7fc7ca2d44b499f44
- `Tests/native-tab-proof.test.js` — 38426978df444812330d00e09067500f56d61e1713f1f83ac3db1537361e02a1 → 9efc9f56f431aa4f01790437bd5d3cd7e5de4005fd21e16ac50c97bb33d72cb4
- `Tests/performance.test.js` — 7670801a0953aa114710e4b62a4e2bf5d1c8ccba106e4b7cfdbc312589dca7a5 → 4e198019fbaf8f020fb60b39589929e895aff99290bbaade26d82995ba354188
- `Tests/stable-baseline-regression.test.js` — a0747b354199e5a1ce2e90429f7b92164ee7b52e137362480fece4571510b7a6 → 4b6b3b3884282bf69b64be945f1215b2d8f65b0328ae6fbbadebfc18aef141a2
- `package.json` — 490bd5b160739202025a997dda5e4211ec054c8e3b956f9f2c73f3da07dd1687 → 7acbdefddb51b8cca536436c9203955eee63d24e0ba8da3334bf2b431771788e

### Inclusões
- `AutoHotkey/ProofSupervisor.ahk` — 441c6d55af098484260614c6571fdf8640fd394f48f767eb48071c53920812ec
- `AutoHotkey/ProofWire.ahk` — e347ff78cdcd154fecc4598b7d111cac58defde9034cc636c05b2014df61bd77
- `AutoHotkey/ProofWorker.ahk` — da5fd05e301515181fd46082fcb51ea8de0531b927f3e8569041fd280b22e1d0
- `Documentation/History/Cycle-033-runtime.diff` — b8fe3f666f1286f8b1e0bfe808629b14cdc11ebe748745d8cdb5090727056583
- `Documentation/History/Cycle-033/00_COMECE_AQUI.md` — 50796fdfb85ab98c7887e04c9f6cd06e364385fefb60440a17d61f18262c3acc
- `Documentation/History/Cycle-033/AGENTS.md` — dd7809c7684832eb6e75303c0f7e041e45863af6c9c673bf3363138bac53398d
- `Documentation/History/Cycle-033/Architecture.md` — cf165a28bf3696a3c3070399bf65f85994075edf55c070edf46ebd363b643402
- `Documentation/History/Cycle-033/CHANGESET.md` — 8a18613f2bd9d63e1a1a48874978572f8107d6e1997c2c767e2fadc9744d5d40
- `Documentation/History/Cycle-033/HISTORY.md` — 790e6952c463e6b85205e031c4a9c342cf2c82bf55d71b794ce04a0b6518f4b2
- `Documentation/History/Cycle-033/History-README.md` — 44efa1cad8b086b4b6b07981c38aa1bc89f4faf48371779270214368be1ede51
- `Documentation/History/Cycle-033/MAINTAINING.md` — f75b70be26f611112fba51f2e0f97fb26ac636c470ad516394c2b4fd85829672
- `Documentation/History/Cycle-033/README.md` — 5848fdf22af30c73dbf7e06026afc48e1e53ffd02c8faccfc67a31389401d9c4
- `Documentation/History/Cycle-033/Reliability.md` — f79b5b73a76e2c72992f5dc4d1f3483d9c6c7569884b97cb3c19d780a9816bca
- `Documentation/History/Cycle-033/SHA256SUMS.txt` — a1da093de324496ac07e23568365fe202408a257f465283820e8603eada5b32f
- `Documentation/History/Cycle-033/STATE.md` — 652b21edfb1a2f453f7eef280f248f95e9cb3457904d616410ef85921323acc8
- `Documentation/History/Cycle-033/Testing.md` — 461bec391dcbf947467768c7fc897d1a438c8a6e234911f28828ebf245c4db6d
- `Documentation/History/Cycle-033/test-results.txt` — f87c7b1c1d7069f2953622557457647cac6845cb637d9009229156a1b5c2e0b4
- `Extension/diagnostic-writer.js` — ba53206f1b96f4462a888deb64e9888ab09075296d905630ab3ff6e26df5dda0
- `Tests/ProofFixture.ahk` — cb7e9dc32ffd57f55e43364418d1374dbab8410f7b6f42020f18b83532841630
- `Tests/ProofSupervisorIntegration.ahk` — f16fb3b82fd6be5dc1f8b56528a5be143f9d06403de167b805250a3be9bb865e
- `Tests/resilient-runtime.test.js` — 4fee1a7f581fb1ca42d764af3100a3d2667e724940807a084dc35a0ccf65cc5a

### Exclusões
Nenhuma.

### Preservação
TabStrip.ahk inteiro byte a byte; NativeHost, protocolo, instant-cut, FIFO, organização, tabs, single-flight, ícone/CSS, comandos Chrome intactos por hash. Dispatch/emissor, hotkeys e gate de 3000 ms comparados com 0.8.3 (ClearIntent acrescenta descarte do filho; WaitRelease muda orçamento total). Popup HTML/manifest/package só versão; popup.js apenas metadados diagnósticos. Diff em History/Cycle-033-runtime.diff.
