# One-click helper: asks for the Supabase secret key (hidden typing), runs the READ-ONLY backup, then logs in to Supabase.
# Run from the repo folder:  powershell -ExecutionPolicy Bypass -File scripts\run_backup.ps1
$ErrorActionPreference = 'Stop'
$env:SUPABASE_URL = 'https://tckarlkirgbzodrsvlvn.supabase.co'
$secure = Read-Host 'Paste the Supabase SECRET key (sb_secret_...) and press Enter. Nothing is shown while you paste' -AsSecureString
$env:SUPABASE_SERVICE_KEY = [Runtime.InteropServices.Marshal]::PtrToStringAuto([Runtime.InteropServices.Marshal]::SecureStringToBSTR($secure))
$out = Join-Path (Split-Path (Get-Location) -Parent) 'private-class-files\backup-2027-01-01'
python scripts/backup_supabase.py $out
Remove-Item Env:SUPABASE_SERVICE_KEY
Write-Host "`nBackup folder: $out`nNow logging in to Supabase (approve in the browser)..."
supabase login
Write-Host "`nDone. Tell Claude: done + the row counts above."
