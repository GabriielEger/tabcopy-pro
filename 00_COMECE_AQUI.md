# TabCopy PRO — Guia Rápido (`v0.10.0`)

Ponto de entrada operacional para desenvolvimento, testes e uso diário.

## Uso imediato no Windows
1. **Extensão Chrome:** abra `chrome://extensions`, ative o **Modo do desenvolvedor** e carregue a pasta `Extension/`.
2. **Acelerador AutoHotkey v2 (opcional):** execute `Iniciar-TabCopy.cmd` para habilitar `Ctrl+C`, `Ctrl+X` e `Ctrl+V` contextuais ao clicar na barra de abas.
3. **Sem AHK:** use o popup (**Transferir | Exportar**) ou atalhos dedicados em `chrome://extensions/shortcuts`.

## Validação automatizada
```powershell
npm test
python -B Tools/test_verify_release.py
```

## Onde acompanhar o projeto
- **`README.md`**: visão geral, instalação, arquitetura e roadmap até `1.0.0`.
- **`CHANGELOG.md`**: histórico completo de versões (`0.9.8` → `0.10.0`).
- **`Documentation/STATE.md`**: estado canônico e próxima etapa (`0.11.0` — PRO-02 Abrir URLs).
