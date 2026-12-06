#!/bin/bash
# Builds the rebuilt prayer app APK from /tmp/prayer_new. Usage: bash build_apk.sh <versionCode>
set -e
VC=${1:-500}
cd /tmp/prayer_new
export JAVA_HOME=/tmp/pt/jdk PATH=/tmp/pt/jdk/bin:$PATH
BT=/tmp/pt/sdk/build-tools/36.0.0; AJ=/tmp/pt/sdk/platforms/android-36/android.jar
W=/tmp/pt/b$VC; rm -rf $W; mkdir -p $W/gen $W/cls
$BT/aapt2 compile --dir res -o $W/res.zip
$BT/aapt2 link --no-compress -0 ogg -0 ttf -o $W/base.apk -I $AJ --manifest AndroidManifest.xml -A assets --java $W/gen $W/res.zip \
  --min-sdk-version 26 --target-sdk-version 36 --version-code $VC --version-name 1.0.$VC
javac -encoding UTF-8 -source 8 -target 8 -Xlint:-options -cp $AJ -d $W/cls $(find src $W/gen -name '*.java')
$BT/d8 --release --min-api 26 --lib $AJ --output $W $(find $W/cls -name '*.class')
cp $W/base.apk $W/app-unsigned.apk
(cd $W && zip -q -j app-unsigned.apk classes.dex)
$BT/zipalign -f 4 $W/app-unsigned.apk $W/app-aligned.apk
$BT/apksigner sign --ks /tmp/pt/debug.keystore --ks-pass pass:android --key-pass pass:android --out /tmp/pt/prayer-new-vc$VC.apk $W/app-aligned.apk
ls -l /tmp/pt/prayer-new-vc$VC.apk
