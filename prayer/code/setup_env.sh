#!/bin/bash
# Rebuilds the Android toolchain in a fresh workspace sandbox (the sandbox resets often).
# Run in the WORKSPACE box: bash /tmp/prayer_new/setup_env.sh   (copy this file there first)
set -e
mkdir -p /tmp/pt && cd /tmp/pt
if [ ! -x /tmp/pt/jdk/bin/javac ]; then
  curl -sSL -m 300 -o jdk17.tar.gz "https://api.adoptium.net/v3/binary/latest/17/ga/linux/x64/jdk/hotspot/normal/eclipse"
  tar xzf jdk17.tar.gz && mv jdk-17* jdk
fi
export JAVA_HOME=/tmp/pt/jdk PATH=/tmp/pt/jdk/bin:$PATH
if [ ! -x /tmp/pt/sdk/cmdline-tools/latest/bin/sdkmanager ]; then
  curl -sSL -m 300 -o cmdline.zip "https://dl.google.com/android/repository/commandlinetools-linux-11076708_latest.zip"
  mkdir -p sdk/cmdline-tools && (cd sdk/cmdline-tools && unzip -q /tmp/pt/cmdline.zip && mv cmdline-tools latest)
  yes | ./sdk/cmdline-tools/latest/bin/sdkmanager --sdk_root=/tmp/pt/sdk "platform-tools" "platforms;android-36" "build-tools;36.0.0" > /dev/null
fi
if [ ! -f /tmp/pt/debug.keystore ]; then
  keytool -genkeypair -keystore /tmp/pt/debug.keystore -storepass android -keypass android -alias androiddebugkey \
    -dname "CN=Android Debug,O=Android,C=US" -keyalg RSA -keysize 2048 -validity 10000 > /dev/null 2>&1
fi
echo "env ready: $(/tmp/pt/jdk/bin/javac -version 2>&1) | $(ls /tmp/pt/sdk/build-tools)"
