# Habit-Journal: Veröffentlichen und aufs iPhone bringen

## 1. App auf GitHub Pages stellen (am PC, etwa 10 Minuten)

1. Melde dich auf github.com an oder leg dort ein kostenloses Konto an.
2. Klick oben rechts auf **+** und dann auf **New repository**.
3. Gib einen Namen ein, zum Beispiel `habit-journal`. Wähle **Public** (im kostenlosen Konto geht Pages nur mit öffentlichen Repos) und klick auf **Create repository**.
4. Klick auf der nächsten Seite auf **uploading an existing file**.
5. Öffne den Ordner `habit-journal`, markiere **alles darin** (nicht den Ordner selbst) und zieh es ins Browserfenster.
6. **Prüfe die Liste: `meine-daten.json` darf nicht dabei sein.** Beim Hochladen im Browser schützt dich die `.gitignore` nicht. Die Datei liegt deshalb absichtlich nicht in diesem Ordner.
7. Klick auf **Commit changes**.
8. Geh zu **Settings**, dann links auf **Pages**. Stell unter „Branch“ **main** und **/ (root)** ein und klick auf **Save**.
9. Warte ein bis zwei Minuten und lade die Seite neu. Oben steht dann deine Adresse, zum Beispiel `https://dein-name.github.io/habit-journal/`.

Öffentlich ist nur die leere App. Deine Häkchen und Notizen stehen nicht darin.

## 2. Zum Home-Bildschirm

1. Öffne die Adresse auf dem iPhone in **Safari**.
2. **Such dir auf der Startseite zuerst dein App-Icon aus.** Das iPhone legt es beim Hinzufügen fest.
3. Tippe auf **Teilen** (Quadrat mit Pfeil nach oben). Bei neueren iOS-Versionen steckt „Teilen“ hinter den drei Punkten.
4. Wähle **Zum Home-Bildschirm**. Falls „Als Web-App öffnen“ angezeigt wird, lass es eingeschaltet.
5. Tippe auf **Hinzufügen**.

## 3. Daten importieren: erst in der App auf dem Home-Bildschirm

Die App auf dem Home-Bildschirm hat einen **eigenen Speicher**, getrennt von Safari. Was du in Safari importierst, fehlt dort.

1. Bring `meine-daten.json` aufs iPhone, zum Beispiel über iCloud Drive, und speichere sie in der App **Dateien**.
2. Öffne die App über das **neue Symbol auf dem Home-Bildschirm**.
3. Tippe auf **Meine Daten importieren** und wähle die Datei.
4. Die App zeigt die Summen und ein grünes Häkchen, wenn alles stimmt.
5. Tippe auf **Importieren**.

## 4. App-Icon später wechseln

Die App kann ihr Icon auf dem Home-Bildschirm nicht selbst tauschen. So geht es trotzdem:

1. Mach in der App ein Backup.
2. Öffne die Adresse in Safari, tippe auf **Ohne Daten starten**, dann auf **Mehr** und **App-Icon**, und wähl das neue Icon.
3. Füge die Seite noch einmal zum Home-Bildschirm hinzu.
4. Öffne das neue Symbol und importiere dein Backup.
5. Lösch das alte Symbol erst, wenn alles da ist. Mit ihm verschwinden auch die Daten darin.

## 5. Backup

Unter **Mehr**, **Backup** sicherst du alles in eine Datei. Mach das regelmäßig, die App erinnert dich. Löschst du die App vom Home-Bildschirm, sind auch die Daten darin weg. Mit dem Backup holst du sie zurück.

## Wenn sich an der App etwas ändert

Lade die geänderten Dateien wieder in dasselbe Repo hoch. In `sw.js` muss dabei die Zahl in `habits-4` um eins steigen, sonst zeigt das iPhone weiter die alte Version. Die neue Version lädt sich beim nächsten Öffnen von selbst. Deine Daten bleiben dabei erhalten.
