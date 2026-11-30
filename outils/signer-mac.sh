#!/bin/bash
# Fabrique, signe et fait notariser par Apple l'app Mac « Lancer la revue iaai safe ».
# À lancer sur le Mac qui détient le certificat « Developer ID Application » de SnoukiTeam.
#
#   bash outils/signer-mac.sh
#
# Prérequis (une seule fois, voir outils/mac/SIGNATURE.md) :
#   1. certificat « Developer ID Application » dans le trousseau ;
#   2. identifiants de notarisation enregistrés sous le profil « iaai-safe-notarisation ».
# Sans certificat, l'app est signée « ad hoc » : utilisable pour un essai local seulement.
# Résultat : dist/mac/iaai-safe-mac.dmg (signé, notarisé, agrafé) et ses empreintes.
set -euo pipefail
cd "$(dirname "$0")/.."

IDENTITE="${IDENTITE_DEVELOPER_ID:-$(security find-identity -v -p codesigning | grep -o '"Developer ID Application: [^"]*"' | head -1 | tr -d '"' || true)}"
PROFIL="${PROFIL_NOTARISATION:-iaai-safe-notarisation}"
SORTIE="dist/mac"
NOM="Lancer la revue iaai safe"
APP="$SORTIE/$NOM.app"
DMG="$SORTIE/iaai-safe-mac.dmg"
TMP="$(mktemp -d)"
trap 'rm -rf "$TMP"' EXIT

[ -f dist/diagnostic.html ] || { echo "Lancez d'abord : npm run construire"; exit 1; }
rm -rf "$SORTIE"; mkdir -p "$SORTIE"

echo "1/6 Fabrication de l'app"
osacompile -o "$APP" outils/mac/lanceur.applescript
cp collecteurs/collecte_poste_macos.js referentiel/chemins-poste.json dist/diagnostic.html outils/mac/integrer.sh LICENCE.md "$APP/Contents/Resources/"
PL="$APP/Contents/Info.plist"
/usr/libexec/PlistBuddy -c "Delete :CFBundleIdentifier" "$PL" 2>/dev/null || true
/usr/libexec/PlistBuddy -c "Add :CFBundleIdentifier string com.snouki.iaai-safe" "$PL"
/usr/libexec/PlistBuddy -c "Set :CFBundleName iaai safe" "$PL" 2>/dev/null || /usr/libexec/PlistBuddy -c "Add :CFBundleName string iaai safe" "$PL"
VERSION="$(node -p "require('./package.json').version")"
/usr/libexec/PlistBuddy -c "Add :CFBundleShortVersionString string $VERSION" "$PL" 2>/dev/null || /usr/libexec/PlistBuddy -c "Set :CFBundleShortVersionString $VERSION" "$PL"
/usr/libexec/PlistBuddy -c "Add :NSHumanReadableCopyright string iaai safe — © SnoukiTeam — Licence Snouki 1.0" "$PL" 2>/dev/null || true

echo "2/6 Icône (logo bouclier)"
ICONES="$TMP/applet.iconset"; mkdir -p "$ICONES"
for t in 16 32 128 256 512; do
  sips -z $t $t site/logo-1024.png --out "$ICONES/icon_${t}x${t}.png" >/dev/null
  d=$((t*2)); sips -z $d $d site/logo-1024.png --out "$ICONES/icon_${t}x${t}@2x.png" >/dev/null
done
iconutil -c icns "$ICONES" -o "$APP/Contents/Resources/applet.icns"
# L'icône par défaut d'osacompile (Assets.car) passerait avant applet.icns : on la retire.
rm -f "$APP/Contents/Resources/Assets.car"
/usr/libexec/PlistBuddy -c "Delete :CFBundleIconName" "$PL" 2>/dev/null || true

if [ -z "$IDENTITE" ]; then
  codesign --force --deep --sign - "$APP"
  echo "Aucun certificat « Developer ID Application » trouvé : signature ad hoc (essai local seulement)."
  echo "App : $APP"
  exit 0
fi

echo "3/6 Signature de l'app : $IDENTITE"
codesign --force --deep --options runtime --timestamp --sign "$IDENTITE" "$APP"
codesign --verify --deep --strict --verbose=2 "$APP"

echo "4/6 Notarisation de l'app par Apple (quelques minutes)"
ditto -c -k --keepParent "$APP" "$TMP/app.zip"
xcrun notarytool submit "$TMP/app.zip" --keychain-profile "$PROFIL" --wait
xcrun stapler staple "$APP"

echo "5/6 Image disque signée et notarisée"
mkdir "$TMP/dmg"; cp -R "$APP" "$TMP/dmg/"
cp LICENCE.md "$TMP/dmg/Licence.md"
hdiutil create -volname "iaai safe" -srcfolder "$TMP/dmg" -ov -format UDZO "$DMG" >/dev/null
codesign --force --timestamp --sign "$IDENTITE" "$DMG"
xcrun notarytool submit "$DMG" --keychain-profile "$PROFIL" --wait
xcrun stapler staple "$DMG"

echo "6/6 Vérifications Gatekeeper"
spctl --assess --type execute --verbose=2 "$APP"
spctl --assess --type open --context context:primary-signature --verbose=2 "$DMG"
# Archive .zip de l'app agrafée : format que Chrome télécharge sans le retenir « non confirmé ».
ZIP="$SORTIE/iaai-safe-mac.zip"
ditto -c -k --sequesterRsrc --keepParent "$APP" "$ZIP"
(cd "$SORTIE" && shasum -a 256 iaai-safe-mac.dmg iaai-safe-mac.zip > iaai-safe-mac.sha256)
rm -f site/telecharger/iaai-safe-mac.dmg
cp "$ZIP" site/telecharger/iaai-safe-mac.zip  # servi par iaaisafe.com
echo "Prêt : $ZIP et $DMG (zip copié dans site/telecharger/ : à pousser pour le publier sur iaaisafe.com)"
echo "Publier : gh release upload <version> \"$ZIP\" \"$DMG\" \"$SORTIE/iaai-safe-mac.sha256\" -R SnoukiTeam/iaai-safe"
