# Cookie-Richtlinie — iaai safe Famille

**Version:** 1.0
**Gültig:** ab dem Tag der Inbetriebnahme

> Gemäß der Richtlinie 2002/58/EG („ePrivacy"), der Verordnung (EU) 2016/679
> (DSGVO), Artikel 82 des geänderten französischen Gesetzes Nr. 78-17 vom
> 6. Januar 1978 („Informatique et Libertés") sowie den Leitlinien und der
> Empfehlung der CNIL (französische Datenschutzbehörde) vom 17. September 2020
> zu Cookies und anderen Trackern.

---

## 1. Was ist ein Cookie oder Tracker?

Ein **Cookie** ist eine kleine Textdatei, die eine Website beim Surfen auf dem
Gerät des Nutzers (Computer, Telefon, Tablet) ablegt. Im weiteren Sinne erfasst
das Gesetz alle **Tracker**: jede Information, die auf Ihrem Gerät gelesen oder
gespeichert wird, sei es ein Cookie, ein Eintrag im **lokalen Speicher** des
Browsers (`localStorage`), im **Sitzungsspeicher** (`sessionStorage`) oder eine
von einer mobilen Anwendung gespeicherte Kennung.

Tracker können vom Anbieter des Dienstes (**eigene Tracker**) oder von
Drittanbietern (**Tracker von Drittanbietern**) gesetzt werden.

**Kurz gesagt, für iaai safe Famille:**
- **keine Werbe-Cookies und keine Cookies zur Reichweitenmessung** in der
  Anwendung;
- nur einige wenige **unbedingt erforderliche** Elemente werden im lokalen
  Speicher Ihres Geräts aufbewahrt (Artikel 3.1);
- die Präsentationswebsite `https://iaaisafe.com` misst ihre Besucherzahlen
  **ganz ohne Cookies** (Artikel 3.3);
- ein **Einwilligungsbanner ist daher nicht erforderlich**.

---

## 2. Wer ist verantwortlich?

Die hier beschriebenen Tracker werden von der Gesellschaft **Snouki.fr SAS**,
110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France, RCS Nanterre 882 650 062 (nachfolgend „**iaai safe**") verwaltet,
Herausgeberin der Website `https://iaaisafe.com`, der Webanwendung
`https://iaaisafe.com/app` und der mobilen Anwendungen
iaai safe Famille, die unter dem Entwicklerkonto Snouki veröffentlicht werden.

Kontakt: `dpo@iaaisafe.com`

---

## 3. Welche Tracker verwenden wir?

### 3.1 Anwendung iaai safe Famille — unbedingt erforderliche Elemente (von der Einwilligung ausgenommen)

Die Anwendung setzt keine Tracking-Cookies. Sie speichert im Speicher Ihres
Browsers (bzw. im lokalen Speicher der Anwendung auf einem Telefon) lediglich
die folgenden Elemente, die für den angeforderten Dienst unerlässlich sind. Sie
dienen weder der Werbung noch der Reichweitenmessung noch der Profilbildung.

| Element | Ort | Zweck | Dauer |
|---------|-----|-------|-------|
| Sitzungstoken des Elternteils | Lokaler Speicher (`localStorage`) | Den Elternteil nach der Authentifizierung in seinem Bereich angemeldet halten | 7 Tage |
| Gewählte Sprache | Lokaler Speicher (`localStorage`) | Anzeige der Anwendung in der gewählten Sprache (fr, en, de, es, it, nl) | Bis Sie die Sprache ändern oder die Browser- bzw. Anwendungsdaten löschen |
| Gerätetoken des Kindes | Lokaler Speicher (`localStorage`), Telefon des Kindes | Erkennen des gekoppelten Telefons des Kindes; der Server speichert nur einen Fingerabdruck (Hashwert), niemals das Token selbst | Solange das Telefon mit dem Familienkonto gekoppelt bleibt oder bis zur Löschung der Anwendungsdaten |
| Laufende Kopplung | Lokaler Speicher (`localStorage`), Telefon des Kindes | Fortsetzen der Kopplung, während der Elternteil den Code bestätigt (8 Zeichen, 10 Minuten gültig) | Für die Dauer der Kopplung; nach Abschluss der Kopplung oder Ablauf des Codes ohne Funktion |
| Prüftoken für die Anmeldung über Google / Apple / LinkedIn | Sitzungsspeicher (`sessionStorage`) | Prüfen, ob die Rückkehr von Google, Apple oder LinkedIn der vom Elternteil angeforderten Anmeldung entspricht (Schutz vor Anfragefälschung) | Für die Dauer der Anmeldung; spätestens beim Schließen des Tabs gelöscht |

**Verlauf der Sitzung:** Der Verlauf einer Sitzung des Kindes verbleibt im
Speicher der Anwendung auf dem Telefon des Kindes und wird am Ende der Sitzung
gelöscht (beim Schließen der Anwendung oder wenn die Sitzungszeit abgelaufen ist).
Er wird von iaai safe nicht
auf seinen Servern gespeichert, und die Eltern haben keinen Zugriff darauf
(siehe Datenschutzerklärung).

**Rechtsgrundlage:** Diese Elemente sind für die Erbringung des vom Nutzer
ausdrücklich angeforderten Dienstes unbedingt erforderlich; sie sind von der
vorherigen Einwilligung ausgenommen (Artikel 82 Nr. 2 des französischen Gesetzes
„Informatique et Libertés").

### 3.2 Tracker, die wir nicht verwenden

iaai safe setzt oder liest weder in der Anwendung noch auf der Website:
- **Werbe-Cookies oder Werbe-Tracker** (Werbenetzwerke, soziale Netzwerke,
  Retargeting);
- **Werkzeuge zur Reichweitenmessung** in der Anwendung;
- **Werkzeuge zur Sitzungsaufzeichnung** oder Heatmaps;
- in den mobilen Anwendungen **keine Werbe-ID** (IDFA von Apple,
  Android-Werbe-ID von Google), keine dauerhafte Hardwarekennung (MAC-Adresse,
  IMEI, Seriennummer) und kein Geräte-Fingerprinting; es ist kein
  Software-Entwicklungskit (SDK) zu Werbe- oder Profilbildungszwecken
  eingebunden.

Ein Teil der Nutzer der Anwendung sind **Kinder im Alter von 10 bis 16 Jahren**:
Es werden keine Daten für Werbung, kommerzielle Profilbildung oder Weiterverkauf
verwendet.

**Benachrichtigungen:** Wenn der Elternteil die Benachrichtigungen aktiviert, stellt sein Browser oder Telefon eine Abonnementadresse bereit, die vom Benachrichtigungsdienst des Geräts (Apple, Google oder Mozilla) ausgegeben wird. iaai safe speichert sie ausschließlich, um dem Elternteil Warnungen zu senden, bis zur Löschung des Kontos oder bis der Benachrichtigungsdienst sie als abgelaufen meldet; sie wird zu keinem anderen Zweck verwendet. Der Elternteil kann die Benachrichtigungen jederzeit in den Einstellungen seines Browsers oder Telefons deaktivieren.

### 3.3 Präsentationswebsite iaaisafe.com — Reichweitenmessung ohne Cookies

Die Website `https://iaaisafe.com` verwendet **Matomo, gehostet von
Snouki.fr SAS**, konfiguriert **ganz ohne Cookies**:
- **anonymisierte** IP-Adressen;
- Beachtung der Einstellung „**Do Not Track**" Ihres Browsers;
- Statistiken werden ausschließlich zur Ermittlung der Besucherzahlen der
  Website verwendet, ohne Verknüpfung mit anderen Verarbeitungen und ohne
  Weitergabe an Dritte.

**Rechtsgrundlage:** von der CNIL vorgesehene Ausnahme von der
Einwilligungspflicht für eine streng auf diese Zwecke beschränkte
Reichweitenmessung; es wird kein Banner angezeigt.

### 3.4 Anmeldung über Google, Apple oder LinkedIn

Der Elternteil kann sein Konto über Google, Apple oder LinkedIn erstellen oder sich
darüber anmelden. Mit einem Klick auf diese Schaltfläche wird er **auf die
Website dieses Anbieters weitergeleitet**, der **eigene Cookies und eine eigene
Datenschutzrichtlinie** in alleiniger Verantwortung anwendet. iaai safe setzt
auf seinen eigenen Seiten keine Cookies dieser Anbieter. Bei der Rückkehr erhält
iaai safe lediglich die Kennung des Elternteils bei diesem Anbieter, seine
E-Mail-Adresse und seinen Vornamen.

Weitere Informationen finden Sie in den Cookie- und Datenschutzrichtlinien von
Google, Apple und LinkedIn.

---

## 4. Wie können Sie diese Tracker verwalten?

### 4.1 Kein Einwilligungsbanner

Da ausschließlich unbedingt erforderliche (Artikel 3.1) oder ausgenommene
(Artikel 3.3) Elemente verwendet werden, wird kein Einwilligungsbanner
angezeigt. Sollte iaai safe künftig einen einwilligungspflichtigen Tracker
einsetzen, würde dieser erst nach Ihrer ausdrücklichen Zustimmung gesetzt, die
über ein Banner eingeholt wird, mit dem Sie **ebenso einfach ablehnen wie
zustimmen** können; diese Richtlinie würde vorher aktualisiert.

### 4.2 Löschen Ihrer Browser- oder Anwendungsdaten

Sie können den lokalen Speicher und Cookies jederzeit in den Einstellungen Ihres
Browsers löschen:

- **Chrome**: Einstellungen → Datenschutz und Sicherheit → Cookies und andere Websitedaten
- **Firefox**: Einstellungen → Datenschutz & Sicherheit → Cookies und Website-Daten
- **Safari**: Einstellungen → Datenschutz → Websitedaten verwalten
- **Edge**: Einstellungen → Cookies und Websiteberechtigungen

Auf einem Telefon können Sie die Anwendungsdaten in den Systemeinstellungen
löschen oder die Anwendung deinstallieren.

**Achtung:** Da diese Elemente für den Dienst erforderlich sind, führt ihre
Löschung dazu, dass der Elternteil **aus seinem Bereich abgemeldet** wird und auf
dem Telefon des Kindes **die Kopplung aufgehoben** wird: Das Telefon muss mit
einem neuen, vom Elternteil bestätigten Code erneut gekoppelt werden.

### 4.3 Ein Telefon aus der Familie entfernen

Der Elternteil kann ein gekoppeltes Telefon jederzeit in seinem Bereich
entfernen; der Fingerabdruck des entsprechenden Gerätetokens wird dann vom
Server nicht mehr erkannt.

---

## 5. Datenübermittlungen außerhalb der Europäischen Union

Die in Artikel 3.1 beschriebenen Elemente verbleiben auf Ihrem Gerät und auf den
bei der Scaleway SAS in Frankreich (Paris) gehosteten Servern.
Die Reichweitenmessung der Website (Artikel 3.3) wird von Snouki.fr SAS gehostet.

Wenn Sie die Anmeldung über Google, Apple oder LinkedIn nutzen, unterliegt Ihr
Austausch mit diesen Anbietern deren eigenen Richtlinien, die Übermittlungen
außerhalb der Europäischen Union vorsehen können.

Die übrigen Verarbeitungen des Dienstes (insbesondere die Übermittlung der
Nachrichten an das KI-Modell) beruhen nicht auf Trackern und sind in der
Datenschutzerklärung beschrieben.

---

## 6. Ihre Rechte nach der DSGVO

Gemäß der DSGVO und dem französischen Gesetz „Informatique et Libertés" haben
Sie in Bezug auf Daten im Zusammenhang mit Trackern folgende Rechte:

- **Auskunftsrecht**: zu erfahren, welche Daten wir über Sie haben;
- **Recht auf Berichtigung**: unrichtige Daten berichtigen zu lassen;
- **Recht auf Löschung**: die Löschung zu verlangen;
- **Widerspruchsrecht**: der Verarbeitung zu widersprechen;
- **Recht auf Einschränkung**: die Verarbeitung einschränken zu lassen;
- **Recht auf Datenübertragbarkeit**: Ihre Daten in einem strukturierten Format
  zu erhalten;
- **Recht, Verfügungen** über den Umgang mit Ihren Daten nach Ihrem Tod zu
  treffen.

Der Elternteil übt als Inhaber der elterlichen Sorge diese Rechte für sein Kind
aus; ab 15 Jahren können Jugendliche diese Rechte auch selbst ausüben,
insbesondere die Löschung der sie betreffenden Daten verlangen.

Zur Ausübung dieser Rechte: `dpo@iaaisafe.com`.

Bei einer ungelösten Beschwerde können Sie sich an die **CNIL** wenden:
`www.cnil.fr` oder per Post: 3 Place de Fontenoy, TSA 80715, 75334 Paris
Cedex 07, Frankreich.

---

## 7. Nützliche Links

- **CNIL — Cookies und andere Tracker**: `https://www.cnil.fr/fr/cookies-et-autres-traceurs`
- **CNIL — Ihre Rechte**: `https://www.cnil.fr/fr/les-droits-pour-maitriser-vos-donnees-personnelles`
- **Datenschutz-Grundverordnung (DSGVO)**:
  `https://eur-lex.europa.eu/eli/reg/2016/679/oj`
- **Datenschutzerklärung von iaai safe**: `https://iaaisafe.com/legal/de/confidentialite.html`

---

## 8. Änderungen dieser Richtlinie

iaai safe kann diese Cookie-Richtlinie ändern, um technischen, rechtlichen oder
nutzungsbedingten Entwicklungen Rechnung zu tragen. Jede wesentliche Änderung
wird vor ihrem Inkrafttreten in der Anwendung und auf der Website angekündigt,
unter Aktualisierung der Versionsnummer und des Datums.

---

## 9. Sprache

Diese Richtlinie ist auf Französisch, Englisch, Deutsch, Spanisch, Italienisch
und Niederländisch verfügbar. **Bei Abweichungen ist die französische Fassung
maßgeblich.**

---

## Anhang — Versionshistorie

| Version | Datum | Wesentliche Änderungen |
|---------|-------|----|
| v1.0 | ab dem Tag der Inbetriebnahme | Erstfassung |

---

*Bei Fragen: `dpo@iaaisafe.com`.*
