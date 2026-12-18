$ErrorActionPreference='Stop'
$key='HKCU:\Software\Google\Chrome\NativeMessagingHosts\com.tabcopy.local'
if (Test-Path $key) { Remove-Item -Path $key }
Write-Host 'Registro removido. Encerre o Chrome para encerrar conexoes pendentes. Arquivos locais preservados para eventual reinstalacao.'
