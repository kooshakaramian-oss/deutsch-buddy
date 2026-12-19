# Deutsch Buddy als iOS-App (mit xtool, ohne Mac)

**Status: nicht getestet.** Der Code ist geschrieben, aber noch nie auf einem iPhone gebaut worden. Fehlermeldungen bitte an Claude schicken.

## Was du brauchst
- Windows 10/11 mit **WSL** (Ubuntu), iPhone mit USB-Kabel
- Apple-ID (kostenlos reicht, die App läuft dann **7 Tage**, danach neu installieren)
- Ca. 40 GB frei (Xcode.xip + SDK)

## Schritte (Windows)

1. **WSL installieren** (PowerShell als Administrator): `wsl --install`, danach PC neu starten und Ubuntu einrichten.
2. **USB-Weitergabe an WSL**: `winget install usbipd`. iPhone anstecken, dann in PowerShell (Admin):
   `usbipd list` -> BUSID vom iPhone merken
   `usbipd bind --busid <BUSID>`
   `usbipd attach --wsl --busid <BUSID>`
3. **In Ubuntu (WSL)**:
   - Swift 6.4 installieren: https://swift.org/install/linux (danach `swift --version` prüfen)
   - `sudo apt-get install usbmuxd libimobiledevice-utils`
   - xtool installieren:
     ```
     curl -fL "https://github.com/xtool-org/xtool/releases/latest/download/xtool-$(uname -m).AppImage" -o xtool
     chmod +x xtool && sudo mv xtool /usr/local/bin/
     ```
4. **Xcode.xip** im Windows-Browser von developer.apple.com/download herunterladen (mit Apple-ID). Merke den Speicherort (in WSL z. B. `/mnt/c/Users/<Name>/Downloads/...`).
5. `xtool setup` ausführen. Login-Modus **1 (Password)** für kostenlose Apple-ID (am besten eine Test-Apple-ID). Pfad zur Xcode.xip angeben. **Passwort und 2FA-Code nur selbst im Terminal eingeben.**
6. **Projekt anlegen**:
   ```
   git clone https://github.com/kooshakaramian-oss/deutsch-buddy
   cd deutsch-buddy/ios
   ./setup.sh
   ```
   Danach in `DeutschBuddy/Package.swift` beim Target `DeutschBuddy` einfügen: `resources: [.copy("web")]`
   (Beispiel: `.target(name: "DeutschBuddy", resources: [.copy("web")])`)
7. **Bauen und installieren**: `cd DeutschBuddy && xtool dev`. Auf dem iPhone „Vertrauen“ tippen. Falls „Entwicklermodus“ verlangt wird: Einstellungen > Datenschutz & Sicherheit > Entwicklermodus.
8. Bei „Nicht vertrauenswürdiger Entwickler“: Einstellungen > Allgemein > VPN & Geräteverwaltung > deine Apple-ID > Vertrauen.

## Bekannte Risiken
- Dateien laufen über `app://localhost/` (eigener Handler). Kein Service Worker, aber localStorage sollte funktionieren.
- `telegram-web-app.js` wird online geladen; ohne Internet schlägt nur dieses Skript fehl.
- Cloud-Sync/Internetfunktionen können wegen CORS anders reagieren als im Browser.
- Aktualisierung der App: Dateien ändern, `./setup.sh` erneut ausführen, `xtool dev`.
