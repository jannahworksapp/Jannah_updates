#!/bin/bash
cd /tmp/wt2 || exit 1
L='https://jannahworksapp.github.io/Jannah_updates/site/'
TAG=${1:-v3791}
echo "tag=$TAG"
for f in index.html sw.js js/version.js js/b1.js js/b2.js js/b3.js js/b4.js js/b5.js css/theme.css update.json config/updates.json config/settings.json config/flags.json config/users.json manifest.json; do
  lm=$(curl -s "$L$f?x=$RANDOM" | md5sum | cut -d' ' -f1)
  tm=$(git show "$TAG:docs/site/$f" 2>/dev/null | md5sum | cut -d' ' -f1)
  st=DIFF
  [ "$lm" = "$tm" ] && st=OK
  printf '%-24s live=%s tag=%s %s\n' "$f" "$lm" "$tm" "$st"
done
