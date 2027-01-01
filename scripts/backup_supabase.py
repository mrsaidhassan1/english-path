"""Read-only backup of English Path online data (GET requests only; never writes or deletes).

Usage (PowerShell):
  $env:SUPABASE_URL="https://xxxx.supabase.co"
  $env:SUPABASE_SERVICE_KEY="<secret key (sb_secret_...) or legacy service_role key, from Supabase > Project Settings > API Keys>"
  python scripts/backup_supabase.py "C:\\path\\to\\private-class-files\\backup-2027-01-01"

Keep the output folder OUTSIDE git (private-class-files/). The service key is secret: never commit or paste it.
"""
import json, os, sys, urllib.request
TABLES = ['classes', 'students', 'writing', 'assignments', 'class_staff', 'staff', 'activity_log', 'ai_speaking_usage']
url, key = os.environ['SUPABASE_URL'].rstrip('/'), os.environ['SUPABASE_SERVICE_KEY']
out = sys.argv[1]; os.makedirs(out, exist_ok=True)
for t in TABLES:
    rows, start = [], 0
    while True:
        headers = {'apikey': key, 'Range': f'{start}-{start+999}'}
        if not key.startswith('sb_'):  # legacy JWT keys also go in Authorization; new sb_secret_ keys must not
            headers['Authorization'] = f'Bearer {key}'
        req = urllib.request.Request(f'{url}/rest/v1/{t}?select=*', headers=headers)
        try:
            chunk = json.load(urllib.request.urlopen(req))
        except Exception as e:
            print(f'{t}: skipped ({e})'); chunk = None
        if not chunk: break
        rows += chunk; start += 1000
        if len(chunk) < 1000: break
    if chunk is not None or rows:
        json.dump(rows, open(os.path.join(out, f'{t}.json'), 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
        print(f'{t}: {len(rows)} rows')
