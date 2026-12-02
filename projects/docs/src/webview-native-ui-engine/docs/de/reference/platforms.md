---
title: "Aufnahme- und Plattformgrenzen"
sourceRevision: "c6556771ed52237e7c10f90555c3fe868004eea01a813d1d58544503419b7446"
---

# Aufnahme- und Plattformgrenzen

Wählen Sie Aufnahme- und Fallback-Einstellungen für die tatsächliche native Oberfläche. Beginnen Sie mit dem [Projektionsvertrag](projection.md) und dem [Konfigurationsleitfaden](../configuration/README.md); diese Referenz beschreibt Plattformverhalten und Grenzen, keine zusätzlichen Einrichtungsschritte.

Eine undurchsichtige Karte in einem Feed und ein durchscheinendes Player-Steuerelement benötigen unterschiedliche Aufnahmeentscheidungen. Die alleinige Aufnahme der Karte kann benachbarte Inhalte ausschließen; die alleinige Aufnahme des durchscheinenden Steuerelements verliert hingegen den Hintergrund, mit dem es sich mischt. Wählen Sie anhand der folgenden Fälle das Aufnahmeverhalten und behalten Sie für nicht aufnehmbare Inhalte einen Web-Fallback bei. Diese Entscheidungen bewahren verfügbare Bildpunkte, kein Live-Video und nicht alle Effekte des Plattform-Compositors.

## Android-Aufnahmemodi

Verwenden Sie für undurchsichtige, per Software renderbare Android-SDK-Ansichten `captureMode = NativeUIProjection.CaptureMode.VIEW` zusammen mit einer expliziten `failedFallback`-Richtlinie (`WEB`, sofern der Verbraucher die native Platzierung nicht selbst pflegt). Dies zeichnet nur die Pixel der View ohne umliegenden Abstand, sodass die Aufnahme einer teilweise sichtbaren Anzeige keine Werkzeugleiste oder angrenzenden Inhalte einbrennen kann. Video, SurfaceView, durchscheinende Ansichten und Inhalte, die Window-Komposition benötigen, müssen den Standardmodus `COMPOSITED` behalten. Der Verbraucher muss einen passenden beschnittenen DOM-Host für die gesamte undurchsichtige View bereitstellen; beliebige native Konturmasken, Transformationen und benutzerdefinierte Beschneidungen werden nicht nachgebildet.

VIEW-Pixel werden nach nativer View-Identität, Abmessungen und Inhaltsrevision gecacht. Normales Scrollen behält das dekodierte Web-Bild und aktualisiert die Platzierung ohne Aufnahme, PNG-Encoding oder Bilddekodierung. Das Bild bedeckt die Border-Box des Hosts am lokalen Ursprung (0, 0), unabhängig von der Bestätigungslatenz nativer Platzierung. Undurchsichtige Bilder bleiben zwischen Scrollbewegungen unter der aktiven nativen View gezeichnet. Vor dem Ausblenden dieser View wartet die Engine auf visuelle WebView-Bereitschaft und einen Zeichenvorgang; VIEW erzeugt keine nativen Eintritts- oder Rückkehrbildkopien. Die Rückkehrbestätigung wartet den nativen Zeichenvorgang und den folgenden Animationsframe ab. Eine Generationsprüfung verhindert, dass ein verspäteter Cover-Callback Inhalte nach Wiederherstellung oder Suspendierung ausblendet.

Die native Bitmap wird im VIEW-Modus nach dem PNG-Encoding freigegeben; PNG und dekodiertes Web-Bild bleiben gecacht. Plugin-Aktualisierungsbenachrichtigungen erhöhen die Inhaltsrevision: Melden Sie jede Inhaltsänderung ohne Austausch der View als Aktualisierung. Ersetzen der Registrierung, WebView-Navigation, Reset oder Schließen entfernt den Cache. Encoding bleibt außerhalb des UI-Threads; View-Zeichnung und Cache-Zuständigkeit bleiben darauf, mit der bestehenden Grenze von 8 Millionen Pixeln.

COMPOSITED behält native Übergabekopien für durchscheinende Inhalte. Eintrittskopien warten vor ihrer Entfernung auf visuelle WebView-Bereitschaft und einen Zeichenvorgang. Läuft die Eintrittsfrist von 500 ms ab, wird die native View vor Entfernung der Kopie wiederhergestellt und eine verspätete Zeichenbestätigung abgelehnt.

## Android-Bibliothek

Android verwendet eine Gradle-Android-Bibliothek, die über Maven als AAR statt über Capacitor-Plugin-Registrierung verteilt wird. Die Veröffentlichungskoordinaten sind `io.github.webview-native-ui:engine:<version>`. Erstellen und prüfen Sie die lokale Maven-Veröffentlichung mit:

```sh
android/gradlew -p android testDebugUnitTest assembleRelease connectedDebugAndroidTest publishReleasePublicationToVerificationRepository
```

`NativeUIClippedView` ist ein Low-Level-Helfer für vom Aufrufer gelieferte Positionierung und Clipping, ohne unveränderte Maße zurückzusetzen. `NativeUIProjection` verwaltet Bildübergabe und Wiederherstellung; es verwendet diesen Helfer nicht für das Renderer-Layout. Normale native Platzierung und Größenänderungen liegen beim konsumierenden Plugin. Android beansprucht keine native Overflow-Bindung nach WKWebView-Art. High-Level-Registrierungen teilen einen Window-Beobachter, der ursprüngliche SDK-Eingaben erhält und beim Abbau nur die jeweilige Registrierung entfernt.

`NativeUISnapshots` bereitet zusammengesetzte PixelCopy-Bilder und lokale PNG-Dateien vor und führt Cover/Restore anschließend aus diesem Cache aus. Encoding läuft außerhalb des UI-Threads; pro Besitzer läuft nur eine Vorbereitung. Melden Sie visuelle Änderungen und Interaktion und geben Sie Token bei der Bereinigung frei. Alle View-/Lebenszyklusaufrufe laufen auf dem UI-Thread. Revision, Eignung und Fallback-Richtlinie bleiben beim Plugin.

Zur SDK-Eingabereihenfolge, eigenen Window-Beobachtung, ausstehenden visuellen Invalidierung und Bereinigung siehe [Aufnahme vor der Interaktion](../advanced/preinteraction-capture.md). Dieser Vertrag gilt auch für SDK-Registrierungen; eigene Hosts leiten das vollständige Ereigniswörterbuch weiter, statt einen zweiten Touch-Beobachter zu pflegen.

Nachdem vorbereitete Web-Pixel angezeigt oder entfernt wurden, prüft `NativeUIWebReadiness.prepare` Bereitschaft für einen nachfolgenden WebView-Zeichenvorgang. Das Prädikat `current` muss besitzende Sitzung, Quellgeneration und Bildrevision validieren. Die temporäre native Kopie überdeckt diese asynchrone Übergabe; der Overlay-Start selbst wartet nicht. Weder Bridge-Bestätigung noch dieser Callback beweist die Darstellung auf dem physischen Display.

Ein undurchsichtiges Bild kann zwischen Übergaben unter einer undurchsichtigen nativen Ansicht verbleiben, aber diese Strategie darf nicht auf durchscheinende Steuerelemente angewendet werden: Eine durchscheinende Ansicht über ihrem eigenen aufgenommenen Erscheinungsbild würde den Inhalt doppelt zusammensetzen. Wählen Sie das Aufnahmeverhalten passend zur tatsächlichen Ansicht und zum Hintergrund und prüfen Sie die vollständige Integration. Erzeugen Sie niemals Klicks durch ein projiziertes Bild.

### Durchscheinende Android-Flächen

Verwenden Sie COMPOSITED für durchscheinende Oberflächen und invalidieren Sie bei Hintergrundänderungen. Eintrittskopien verhindern, dass sich das aktive Steuerelement mit seinem eigenen Web-Bild mischt; Rückkehrkopien verdecken die native Wiederherstellung. Aufrufreihenfolge und Bereinigung beschreibt [native Übergabe](../advanced/native-handoff.md). Diese Bilder erhalten den aufgenommenen Hintergrund, kein Live-Video oder eine ständig wechselnde Szene.

Verbraucher-Integrationstests gehören in deren jeweilige Repositorys. Engine-CI prüft Browser-, Swift- und Android-Verträge, ohne einen benachbarten Renderer-Checkout vorauszusetzen.

## Farbpräzision von Bildern unter iOS

Vorbereitete Fenstermomentaufnahmen verwenden bei der Aufnahme eine Bitmap im erweiterten Display P3 mit Float16 und werden in einer Hintergrundwarteschlange als 16-Bit-PNGs im Farbraum Display P3 kodiert. Die Web-Projektion zeigt das vorbereitete Bild direkt an, ohne Konvertierung durch Canvas oder WebGPU. Native Kopien für Eintritt und Rückkehr verwenden ebenfalls das dekodierte PNG, sodass beide Seiten nach der Farbkonvertierung dieselben vorbereiteten Pixel nutzen. Kodierung und Dekodierung bleiben außerhalb der Overlay-Übergabe; Verbraucher benötigen weder eine neue Einstellung noch eine neue Abhängigkeit.

Dies reduziert Farbverluste bei Inhalten mit großem Farbumfang, garantiert aber keine identische Liquid Glass-Darstellung: Native Komposition und die Konvertierung in ganzzahlige PNG-Werte können Pixel weiterhin verändern. Höhere Präzision erhöht zudem den Speicherbedarf der Aufnahme und die Bildgröße. Schlägt die Vorbereitung fehl, gilt die bestehende Fallback-Richtlinie. Android behält seinen plattformeigenen Aufnahmepfad.

### Unterschiede bei Liquid Glass-Aufnahmen

Ein aufgenommenes Liquid Glass-Steuerelement kann bei der Projektion in die WebView anders aussehen als das aktive native Steuerelement. Reflektierende Kantenlichter sowie Hintergrundbrechung oder -unschärfe bleiben auf dem Aufnahmeweg nicht vollständig erhalten. Eine höhere Farbpräzision allein beseitigt diesen Unterschied nicht.

![Geräte-Screenshots zum Vergleich aufgenommener und aktiver UIKit-Tab-Leisten auf iPhone und iPad](../assets/ios-native-capture-comparison.png)

Links: **iPhone 15 Pro Max, iOS 27.2**. Rechts: **iPad mini (6. Generation), iPadOS 27.2**. Jeder Geräte-Screenshot zeigt **oben das aufgenommene 16-Bit-Display-P3-PNG in WKWebView** und **unten die aktive UIKit-Tab-Leiste**, jeweils in derselben Größe innerhalb des Geräts. Für diesen Vergleich wurde der iPhone-Screenshot auf die Höhe des iPad-Screenshots skaliert; das gemeinsame Farbprofil blieb erhalten. Dies sind Ergebnisse physischer Geräte, keine Simulator-Aufnahmen.

Der System-Screenshot bewahrt das aktuelle native Erscheinungsbild, die Aufnahme auf Anwendungsebene reproduziert es jedoch nicht vollständig. Auf dem getesteten iPhone bestand der Unterschied auch, wenn das unkodierte aufgenommene Bild vor PNG-Kodierung oder WebView-Darstellung in einer nativen `UIImageView` angezeigt wurde. Das Zeichnen des gesamten `UIWindow` in eine fenstergroße Bitmap mit anschließendem Zuschnitt verbesserte das Ergebnis gegenüber der zugeschnittenen Bitmap der Engine nicht.

System-Screenshots dienen als Beleg für diesen Vergleich, nicht als alternatives Aufnahme-Backend der Engine. Diese Screenshots wurden mit Entwicklerwerkzeugen bei aktiviertem Developer Mode auf den Geräten erstellt. Bildschirmaufnahme-APIs für Anwendungen wie ReplayKit verlangen die Zustimmung des Benutzers; auch ein manueller Screenshot erfordert eine Benutzeraktion. Der Zuschnitt eines System-Screenshots würde dessen aufgenommene Bildpunkte bewahren, beseitigt aber diese Voraussetzungen für die Aufnahme nicht. Die Engine verwendet diesen Weg daher nicht für automatische UI-Übergaben: Gewöhnliche Projektion darf weder Developer Mode noch Screenshot-Aktionen oder einen Berechtigungsablauf zur Bildschirmaufnahme voraussetzen. Siehe [Apples ReplayKit-Sicherheitsdokumentation](https://support.apple.com/guide/security/replaykit-security-seca5fc039dd/web).

Wir haben diese Einschränkung Apple gemeldet und um einen unterstützten Weg gebeten, das vollständige Erscheinungsbild ohne Bildschirmaufnahmesitzung aufzunehmen. Siehe die [Diskussion in den Apple Developer Forums](https://developer.apple.com/forums/thread/853543). Apple schlug vor, einen Vorfahren aufzunehmen, der den erforderlichen Hintergrund einschließt; der obige Vergleich des gesamten Fensters prüft diesen Ansatz. Dies bleibt eine beobachtete Aufnahmebeschränkung, keine bestätigte Lösung und keine Zusage von Apple. Prüfen Sie durchscheinende Steuerelemente auf physischen Geräten mit den Hintergründen, die Ihr Plugin unterstützt.

## Temporärer Speicher und Anwendungsberechtigungen

Vorbereitete Bilder bleiben im privaten temporären Speicher der App. iOS verwendet `FileManager.default.temporaryDirectory`. Erstellen Sie unter Android `NativeUISnapshots` mit einem Verzeichnis innerhalb von `context.cacheDir`; verwenden Sie keinen gemeinsamen oder externen Speicher. Keine Plattform benötigt für diesen Pfad eine Foto- oder Speicherberechtigungsabfrage. Kein Capacitor-Filesystem-Plugin ist erforderlich. Siehe [Apples Sandbox-Verzeichnisse](https://developer.apple.com/library/archive/documentation/FileManagement/Conceptual/FileSystemProgrammingGuide/FileSystemOverview/FileSystemOverview.html) und [Androids app-spezifischen Speicher](https://developer.android.com/training/data-storage/app-specific).

`Capacitor.convertFileSrc` ordnet die zurückgegebene Datei-URL dem vorhandenen lokalen WebView-Server zu. Es gewährt keine Dateisystemberechtigung und lädt das Bild nicht hoch. Setzt die Anwendung eine Content Security Policy, muss deren `img-src` den von dieser URL verwendeten lokalen App-Origin erlauben; aktivieren Sie keinen pauschalen `file:`-Zugriff oder sachfremde WebView-Dateizugriffseinstellungen.

`release(token)` und Besitzerbereinigung entfernen eigene Snapshot-Dateien. Abruptes Prozessende kann temporäre Bilder hinterlassen, bis das Betriebssystem den Cache löscht oder die App deinstalliert wird; sofortiges Löschen nach einem Absturz ist nicht garantiert. Halten Sie den Speicher privat und behandeln Sie ihn als entbehrlich, nicht als dauerhafte Anwendungsdaten.

## Dokumentgebundene SDK-Ansichten

Messen Sie das DOM-Hostelement mit `measureProjectionFrame(element)`. Rahmen und Ausschnitt verwenden CSS-Pixel des Viewports und berücksichtigen skalierte, achsenparallele Overflow-Vorfahren einschließlich Slots und Shadow-Hosts. Verwaltet ein Renderer das native Scrollen, kann er `scrollOwner` übergeben und das Ergebnis in die Koordinaten des Containers umrechnen. Mit `observeProjectionLayout(window, hosts, update)` beobachten Sie Attributänderungen, Scrollvorgänge in Dokument und Shadow Trees sowie Größen- und Positionsänderungen des Viewports. Nur beim Scrollen im DOM erhält `update` das Ereignis. Überwachen Sie Elementgrößen bei Bedarf mit `ResizeObserver`. Rufen Sie die zurückgegebene Funktion beim Abbau oder vor dem erneuten Binden geänderter Hosts oder Vorfahren auf.

Gibt die App einen Viewport-Ausschnitt vor, übergeben Sie denselben Callback an `bindSnapshotVisibleArea(element, visibleArea)` und seinen aktuellen Rückgabewert als `visibleArea` an `measureProjectionFrame`. Die Engine beschneidet bewegte Snapshots in Viewport-Koordinaten. Löst der Callback eine Ausnahme aus, bleibt der Ausschnitt bis zum nächsten erfolgreichen Lesen leer. Lösen Sie die Bindung, wenn das Plugin den Host abtrennt.

Unter Android prüft `NativeUIPixelFrame.fromCss(rect, density)` die von der Bridge übertragenen Rechteckwerte und rundet sie auf Gerätepixel. Leere Ausschnitte sind zulässig, ungültige Werte ergeben null. Für SDK-Ansichten mit fester Größe nutzt `NativeUIScrollHosting.place` dieselbe Ausschnittgeometrie wie `NativeUIClippedView.place`. Tippen auf die SDK-Ansicht und Ziehen in der WebView bleiben möglich.

Unter iOS halten Sie ab der ersten dokumentgebundenen Sitzung eine Instanz von `NativeUIDocumentObservation(webView:onReplacement:)`. Ihre Closure läuft beim Start des nächsten Hauptdokuments in dieser WebView, auch beim Neuladen nach Beendigung des WebContent-Prozesses. Geben Sie dabei die Ressourcen des alten Dokuments frei und verwerfen Sie ausstehende Bridge-Antworten. Erfassen Sie den Sitzungseigentümer über eine schwache Referenz.

Geben Sie unter Android SDK-Ressourcen im Abbau-Callback des Plugins frei (bei Capacitor in `handleOnDestroy`). Planen Sie die SDK-Anzeige mit `NativeUIActivityLifecycle.runOnUiThread(activity, unavailable, action)`, damit beim Ausführen geprüft wird, ob die Activity gerade beendet wird oder bereits zerstört ist. Das Plugin übernimmt die SDK-Bereinigung und liefert die Antwort bei einem Abbruch.
