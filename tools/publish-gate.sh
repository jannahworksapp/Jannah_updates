#!/bin/bash
# JannahCAD publish gate. Refuses a publish whose version marks disagree, whose
# service-worker cache is not the same number, whose base points anywhere but the
# live channel, or whose update.json lists a file that is not in the tree.
# Usage: bash tools/publish-gate.sh docs/site
T="${1:-docs/site}"
CHANNEL="https://jannahworksapp.github.io/Jannah_updates/site/"
python3 - "$T" "$CHANNEL" <<'PY'
import json, os, re, sys
T, CHANNEL = sys.argv[1], sys.argv[2]
def rd(p):
    try: return open(os.path.join(T, p), encoding='utf-8').read()
    except Exception: return ''
fails, oks = [], []
def chk(ok, name, got):
    (oks if ok else fails).append(f'{name} = {got}')
m_v = re.search(r"SC_VERSION\s*=\s*'([^']+)'", rd('js/version.js'))
m_b = re.search(r"SC_VERSION\s*=\s*'([^']+)'", rd('js/b5.js'))
m_s = re.search(r"CACHE_NAME\s*=\s*'sc-([^']+)'", rd('sw.js'))
try: upd = json.loads(rd('update.json') or '{}')
except Exception: upd = {}
try: cfg = json.loads(rd('config/updates.json') or '{}')
except Exception: cfg = {}
ver_js = m_v.group(1) if m_v else None
ver_b5 = m_b.group(1) if m_b else None
ver_sw = m_s.group(1) if m_s else None
ver_upd = upd.get('version')
ver_cfg = cfg.get('latestVersion')
chk(bool(ver_js and ver_b5), 'mark exists in version.js and b5.js', f'{ver_js} / {ver_b5}')
same = len({ver_js, ver_b5, ver_sw, ver_upd, ver_cfg}) == 1 and ver_js
chk(same, 'all five version marks agree', f'version.js={ver_js} b5.js={ver_b5} sw.js=sc-{ver_sw} update.json={ver_upd} config/updates.json={ver_cfg}')
base = upd.get('base'); cbase = cfg.get('base')
chk(base == CHANNEL and cbase == CHANNEL, 'base is the live channel in both files', f'update.json={base} config/updates.json={cbase}')
vc = cfg.get('versionCode')
chk(isinstance(vc, int) and vc > 0, 'APK versionCode is a positive integer in config/updates.json', str(vc))
chk(bool(cfg.get('downloadUrl')) and bool(cfg.get('sha256')), 'APK downloadUrl and sha256 are present', f"{bool(cfg.get('downloadUrl'))}/{bool(cfg.get('sha256'))}")
files = upd.get('files') or []
miss = [f for f in files if not os.path.exists(os.path.join(T, f))]
chk(not miss and bool(files), 'every file in update.json exists', f'listed={len(files)} missing={len(miss)} {miss[:4]}')
for line in oks: print('  OK   ' + line)
for line in fails: print('  FAIL ' + line)
print('GATE ' + ('PASS' if not fails else 'FAIL') + '  tree=' + T)
sys.exit(0 if not fails else 1)
PY
