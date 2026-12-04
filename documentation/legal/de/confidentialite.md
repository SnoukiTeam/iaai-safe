# Datenschutzerklärung — iaai safe Famille

**Version:** 1.0
**Gültig:** ab dem Datum der Inbetriebnahme

> Gemäß der Datenschutz-Grundverordnung (EU) 2016/679 („DSGVO“) und dem geänderten französischen Datenschutzgesetz
> Nr. 78-17 vom 6. Januar 1978 (loi Informatique et Libertés) beschreibt diese Erklärung, wie personenbezogene Daten in
> der Anwendung iaai safe Famille (im App Store und bei Google Play: „iaaisafe“) und auf der Präsentationswebsite `https://iaaisafe.com` erhoben, verwendet,
> weitergegeben, gespeichert und geschützt werden.
>
> iaai safe Famille ermöglicht Kindern von 10 bis 16 Jahren, eine dialogfähige künstliche Intelligenz (KI) in einem
> geschützten Rahmen zu nutzen. Da diese Daten Minderjährige betreffen, wenden wir eine einfache Regel an: **so wenig
> wie möglich erheben, nichts aufbewahren, was nicht notwendig ist, niemals Werbung.** Eine für Kinder geschriebene
> Fassung dieser Erklärung finden Sie in Artikel 9.

---

## 1. Wer ist der Verantwortliche?

**Verantwortlicher:** Snouki.fr SAS, Herausgeberin von iaai safe
**Sitz:** 110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France
**Handels- und Gesellschaftsregister (RCS):** Nanterre 882 650 062 (SIREN 882 650 062)
**Kontakt Datenschutzbeauftragter (DSB):** `dpo@iaaisafe.com`
**Postanschrift DSB:** Snouki.fr SAS — DPO — 110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France

**Aufsichtsbehörde:** Commission nationale de l'informatique et des libertés (CNIL) — 3 Place de Fontenoy,
TSA 80715, 75334 Paris Cedex 07, Frankreich — `www.cnil.fr`.

---

## 2. So funktioniert iaai safe Famille — kurz gefasst

- Eine einzige Anwendung mit zwei Modi: dem **Elternmodus** und dem **Kindermodus**.
- Der **Elternteil** (Inhaber der elterlichen Sorge) erstellt ein Konto mit E-Mail-Adresse und Passwort oder über
  eine Anmeldung mit Google, Apple oder LinkedIn.
- Das **Telefon des Kindes** wird über einen **Kopplungscode** (8 Zeichen, 10 Minuten gültig), den der Elternteil
  bestätigt, mit dem Elternkonto verbunden.
- In seinem Bereich legt der Elternteil die Dauer der Sitzungen und die Ruhezeiten fest.
- **Eltern lesen die Unterhaltungen des Kindes niemals.** Sie erhalten Warnhinweise (Aufmerksamkeitspunkte) und
  Ratschläge. **Einzige Ausnahme:** Bei ernster Gefahr kann dem Elternteil der Satz angezeigt werden, der den
  Warnhinweis ausgelöst hat.
- iaai safe Famille ist **kein Medizinprodukt**. Die Anwendung erkennt Signale, keine Krankheiten, und ersetzt weder
  einen Arzt noch einen Psychologen noch die Notdienste. Bei Gefahr verweist sie das Kind an die Hilfenummern des
  jeweiligen Landes (in Frankreich zum Beispiel: 112, 119, 3114); **sie verständigt die Rettungsdienste nicht selbst.**

---

## 3. Welche Daten verarbeiten wir?

### 3.1 Elternkonto

- E-Mail-Adresse, Vorname, gewählte Sprache;
- Passwort, **ausschließlich in gehashter Form gespeichert** (niemals im Klartext);
- Datum der Annahme der Nutzungsbedingungen und dieser Erklärung;
- Telefonnummer (freiwillig, für SMS);
- bei Anmeldung mit Google, Apple oder LinkedIn: die Kontokennung bei diesem Anbieter sowie die von ihm übermittelte
  E-Mail-Adresse und der Vorname.

### 3.2 Familie und Einstellungen

- Gekoppelte Telefone: vom Elternteil vergebener Name (zum Beispiel „Telefon von Lea“), Plattform (iOS, Android, Web),
  Nutzungsdaten (Zeitpunkte);
- Einstellungen: Sitzungsdauer, Ruhezeiten, Zeitzone.

### 3.3 Telefon des Kindes

- Das Telefon des Kindes wird über ein **Geräte-Token** erkannt. Unser Server speichert davon **nur einen
  Fingerabdruck (Hashwert)**, aus dem sich das Token nicht wiederherstellen lässt.
- Wir fragen **weder den Familiennamen noch die E-Mail-Adresse, die Telefonnummer oder ein Foto des Kindes ab.**

### 3.4 Unterhaltungen des Kindes mit der KI

- **iaai safe speichert die Unterhaltungen nicht.**
- Während eine Nachricht verarbeitet wird, durchläuft sie **verschlüsselt** eine Warteschlange auf den bei der
  Scaleway SAS in Frankreich (Paris) gehosteten Servern. Diese Warteschlange wird **spätestens 24 Stunden** nach der Verarbeitung
  gelöscht.
- Der Verlauf einer Sitzung verbleibt im Speicher der Anwendung **auf dem Telefon des Kindes** und wird
  **am Ende der Sitzung gelöscht** (beim Schließen der Anwendung oder wenn die Sitzungszeit abgelaufen ist).
- Die Nachricht wird dem KI-Auftragsverarbeiter (Artikel 5) **ohne Namen und E-Mail-Adresse des Kindes oder des
  Elternteils** übermittelt.

### 3.5 Warnhinweise und Ratschläge an den Elternteil

- Weist eine Nachricht des Kindes ein Risikosignal auf, erhält der Elternteil einen **Warnhinweis** mit Ratschlägen
  (Empfehlungen). Der Warnhinweis enthält nicht die Unterhaltung.
- **Nur bei ernster Gefahr** kann der Warnhinweis **den Satz** enthalten, der ihn ausgelöst hat.
- Speicherdauer der Warnhinweise und Ratschläge: **12 Monate**.

### 3.6 Besondere Kategorien personenbezogener Daten (Art. 9 DSGVO)

iaai safe zielt nicht darauf ab, sensible Daten zu erheben. Ein Warnsignal kann jedoch naturgemäß **eine sensible
Information** über das Kind **offenbaren** (Gesundheit, erlittene Gewalt …). Diese Verarbeitung ist **streng auf den
Schutz des Kindes beschränkt**: den Elternteil informieren und das Kind an eine geeignete Hilfe verweisen. Sie wird
zu keinem anderen Zweck verwendet.

- **Rechtsgrundlage:** die **ausdrückliche Einwilligung des Elternteils**, der die elterliche Sorge innehat, die bei
  der Registrierung eingeholt wird (Art. 6 Abs. 1 lit. a und Art. 9 Abs. 2 lit. a DSGVO), sowie bei ernster Gefahr für
  das Kind der **Schutz seiner lebenswichtigen Interessen** (Art. 6 Abs. 1 lit. d und Art. 9 Abs. 2 lit. c DSGVO).
- **Widerruf der Einwilligung:** Der Elternteil kann diese Einwilligung jederzeit in seinem Bereich (Rubrik
  „Warnungen“) oder durch eine Nachricht an `dpo@iaaisafe.com` widerrufen. Die Warnhinweise an den Elternteil werden dann eingestellt; der Verweis des Kindes auf
  die Hilfsnummern bleibt bestehen.
- **Folgenabschätzung (DSFA, Art. 35 DSGVO):** Vor der Inbetriebnahme wurde eine Datenschutz-Folgenabschätzung
  durchgeführt, weil der Dienst Minderjährige betrifft und auf einer innovativen Technologie beruht. Sie wird bei jeder
  Weiterentwicklung des Dienstes aktualisiert.

### 3.7 Zahlungsdaten

- Im Web bezahltes Abonnement und Optionen: Abwicklung durch Stripe (Stripe Payments Europe, Ltd., Dublin, Irland — PCI-DSS Level 1 zertifiziert). Snouki.fr SAS
  speichert die vollständige Kartennummer nicht; es werden nur technische Kennungen von Stripe gespeichert.
- In den iOS- oder Android-Anwendungen gekauftes Abonnement und Optionen: Die Zahlung wird von Apple bzw. Google nach
  deren eigenen Regeln abgewickelt; wir erhalten nur die zur Aktivierung des Abonnements erforderlichen Informationen
  (Transaktionskennung, gekauftes Produkt, Kauf- und Ablaufdatum, Verlängerungsstatus); wir erhalten weder Ihre
  Bankdaten noch Ihre Identität bei Apple oder Google.
- Verlauf der Rechnungen und Abonnements.

### 3.8 Technische Daten

- Technische Serverprotokolle (IP-Adresse, Datum und Uhrzeit der Anfragen), die für die Sicherheit und den
  ordnungsgemäßen Betrieb des Dienstes erforderlich sind; sie werden höchstens **6 Monate** gespeichert:
  IP-Adresse, Datum und Uhrzeit, aufgerufene Adresse und Antwortcode, niemals der Inhalt einer Nachricht.
- Auf der Präsentationswebsite `iaaisafe.com`: Besuchsstatistiken mit **Matomo, von Snouki gehostet, ohne Cookies**,
  mit anonymisierten IP-Adressen und unter Beachtung der Browsereinstellung „Do Not Track“.

### 3.9 Was wir niemals erheben

- Keine Werbe- oder Reichweitenmessungs-Cookies in der Anwendung;
- keine Werbe-IDs (IDFA, Android-Werbe-ID);
- keine Standortdaten, kein Zugriff auf Kontakte, Kamera oder Mikrofon des Kindes.

Einzelheiten zur Speicherung im Browser finden Sie in der **Cookie-Richtlinie**.

---

## 4. Warum verarbeiten wir diese Daten? Übersicht der Verarbeitungen

| Verarbeitung | Zweck | Daten | Rechtsgrundlage | Speicherdauer |
|---|---|---|---|---|
| Elternkonto | Konto erstellen und verwalten, Anmeldung ermöglichen | E-Mail, Vorname, Sprache, gehashtes Passwort, ggf. Google-/Apple-/LinkedIn-Kennung | Vertragserfüllung (Art. 6 Abs. 1 lit. b) | Vertragsdauer; inaktives Konto: Löschung nach 3 Jahren ohne Anmeldung, nach einer Warn-E-Mail 30 Tage vorher; nach Löschung des Kontos durch den Elternteil: Löschung der Daten innerhalb von 30 Tagen (außer Rechnungen) |
| Nachweis der Annahme der Bedingungen und der Einwilligungen | Annahme der Bedingungen und der Erklärung sowie die erteilten Einwilligungen nachweisen | Datum, angenommene Version, Einwilligung des Elternteils, Zustimmung von Jugendlichen ab 15 Jahren | Rechtliche Verpflichtung und berechtigtes Interesse (Art. 6 Abs. 1 lit. c und f) | 5 Jahre nach Ende des Kontos |
| Kopplung und Einstellungen | Telefon des Kindes verbinden, Sitzungsdauer und Ruhezeiten anwenden | Kopplungscode, Telefonname, Plattform, Nutzungsdaten, Fingerabdruck des Geräte-Tokens, Einstellungen, Zeitzone | Erfüllung des mit dem Elternteil geschlossenen Vertrags (Art. 6 Abs. 1 lit. b) | Kopplungscode: 10 Minuten; Telefon und Einstellungen: bis zur Entfernung des Telefons oder zur Löschung des Kontos |
| Antworten der KI an das Kind | Eine alters- und tonregelgerechte Antwort erzeugen | Nachricht des Kindes (ohne Namen oder E-Mail) | Erfüllung des mit dem Elternteil geschlossenen Vertrags (Art. 6 Abs. 1 lit. b) | Von iaai safe nicht gespeichert; verschlüsselte Warteschlange spätestens 24 Std. danach gelöscht; Sitzungsverlauf auf dem Telefon des Kindes: am Ende der Sitzung gelöscht |
| Warnhinweise und Ratschläge an den Elternteil | Das Kind schützen: auf einen Aufmerksamkeitspunkt hinweisen, an Hilfe verweisen | Art des Signals, Datum, Ratschläge; bei ernster Gefahr der auslösende Satz | Ausdrückliche Einwilligung des Elternteils, bei der Registrierung eingeholt (Art. 6 Abs. 1 lit. a und Art. 9 Abs. 2 lit. a); bei ernster Gefahr Schutz der lebenswichtigen Interessen des Kindes (Art. 6 Abs. 1 lit. d und Art. 9 Abs. 2 lit. c); DSFA vor der Inbetriebnahme durchgeführt (Art. 35) | 12 Monate |
| Rechnungsstellung und Zahlung | Abonnement und Optionen abrechnen, Buchhaltung führen | Tarif, Optionen, Rechnungen, Zahlungsreferenz | Vertragserfüllung und rechtliche Verpflichtung (Art. 6 Abs. 1 lit. b und c) | Rechnungen und Abrechnungsdaten: 10 Jahre (Art. L.123-22 frz. Handelsgesetzbuch) |
| Support | Fragen des Elternteils beantworten | Austausch mit dem Support | Vertragserfüllung (Art. 6 Abs. 1 lit. b) | 3 Jahre nach dem letzten Austausch |
| Sicherheit des Dienstes | Missbrauch und Angriffe verhindern, Betrieb sicherstellen | Technische Protokolle | Berechtigtes Interesse (Art. 6 Abs. 1 lit. f) | 6 Monate |
| Statistiken der Website `iaaisafe.com` | Besucherzahlen der Präsentationswebsite messen | Anonymisierte Besuchsdaten (Matomo, ohne Cookies) | Berechtigtes Interesse (Art. 6 Abs. 1 lit. f), im Rahmen der von der CNIL anerkannten Ausnahme von der Einwilligungspflicht | 13 Monate |
| Auskünfte an Behörden | Einer rechtmäßigen Anfrage nachkommen | Ausschließlich die angeforderten Daten | Rechtliche Verpflichtung (Art. 6 Abs. 1 lit. c) | Dauer des Verfahrens |

**Keine Werbung, kein kommerzielles Profiling, kein Weiterverkauf.** Die Daten der Familien werden niemals für
Werbung verwendet, weder gegenüber dem Kind noch gegenüber dem Elternteil.

### 4.1 Automatisierte Entscheidungen (Art. 22 DSGVO)

Die Erkennung eines Signals in einer Nachricht erfolgt automatisiert. Sie führt zu **keiner Entscheidung, die
rechtliche Wirkung** gegenüber dem Kind oder dem Elternteil entfaltet oder sie **in ähnlicher Weise erheblich
beeinträchtigt**: Sie gibt dem Elternteil einen Aufmerksamkeitspunkt und Ratschläge, und **der Elternteil entscheidet**
über das weitere Vorgehen. Es handelt sich daher nicht um eine ausschließlich auf einer automatisierten Verarbeitung
beruhende Entscheidung im Sinne von Art. 22 DSGVO.

---

## 5. Wer hat Zugang zu den Daten?

### 5.1 Interne Empfänger

Befugte Mitarbeitende der Snouki.fr SAS (Support, Technik, Sicherheit, Buchhaltung) nach dem Grundsatz „Kenntnis nur
bei Bedarf“ und unter Verschwiegenheitspflicht. **Niemand bei Snouki.fr SAS liest die Unterhaltungen der Kinder; sie
werden nicht gespeichert.**

### 5.2 Die Eltern

Der Elternteil sieht die Einstellungen, die gekoppelten Telefone, die Warnhinweise und die Ratschläge. **Er sieht
die Unterhaltungen nicht**, außer dem auslösenden Satz bei ernster Gefahr (Artikel 3.5).

### 5.3 Auftragsverarbeiter (Art. 28 DSGVO)

| Auftragsverarbeiter | Aufgabe | Verarbeitete Daten | Standort | Garantien |
|---|---|---|---|---|
| Scaleway SAS — 8, rue de la Ville l'Évêque, 75008 Paris, France | Hosting der Server | Sämtliche Daten des Dienstes | Frankreich (Paris), EU | Auftragsverarbeitungsvertrag (Art. 28 DSGVO) von Scaleway; nach ISO/IEC 27001 zertifizierte Rechenzentren |
| Anthropic, PBC (KI-Modell Claude) | Erzeugung der KI-Antworten | Nachricht des Kindes, ohne Namen oder E-Mail des Kindes oder des Elternteils; Anthropic erhält nicht die Identität des Kindes | Vereinigte Staaten | Auftragsverarbeitungsvertrag (DPA) von Anthropic mit den Standardvertragsklauseln der Europäischen Kommission (Art. 46 DSGVO); gemäß den für die API geltenden Geschäftsbedingungen von Anthropic werden die übermittelten Daten nicht zum Training seiner Modelle verwendet |
| Stripe (Stripe Payments Europe, Ltd., Dublin, Irland — PCI-DSS Level 1 zertifiziert) | Zahlung der Web-Abonnements | Zahlungsdaten | Irland (EU); Stripe kann Daten in die Vereinigten Staaten übermitteln | Standardvertragsklauseln der Europäischen Kommission |
| Prelude (prelude.so) | Versand von SMS an den Elternteil (zum Beispiel Bestätigungscodes oder Warnhinweise), sofern der Elternteil eine Telefonnummer angibt | Telefonnummer des Elternteils und neutrale Warnmeldung (weder Thema noch Satz des Kindes) | Frankreich, EU | Auftragsverarbeitungsvertrag (Art. 28 DSGVO) |
| OVH SAS (OVHcloud) — 2 rue Kellermann, 59100 Roubaix, France | Versand der Service-E-Mails (Zurücksetzen des Passworts usw.) von `contact@iaaisafe.com` | E-Mail-Adresse, Inhalt der Nachricht | Frankreich, EU | Anhang „Verarbeitung personenbezogener Daten“ der Bedingungen von OVHcloud (Art. 28 DSGVO) |

### 5.4 Drittdienste, die in eigener Verantwortung handeln

- **Google, Apple und LinkedIn**: Entscheidet sich der Elternteil für die Anmeldung über einen dieser Anbieter, wird er zu
  diesem weitergeleitet; der Anbieter setzt eigene Cookies ein und wendet seine eigene Datenschutzerklärung an.
- **Apple und Google (App Store, Google Play)**: Vertrieb der Anwendung und gegebenenfalls In-App-Käufe nach deren
  eigenen Regeln und Richtlinien.

Diese Unternehmen handeln für die Daten, die sie in diesem Rahmen verarbeiten, als **eigenständig Verantwortliche**:
Sie sind nicht unsere Auftragsverarbeiter.

### 5.5 Kein Verkauf von Daten

Personenbezogene Daten werden weder verkauft noch vermietet noch zu kommerziellen Zwecken an Dritte weitergegeben.

### 5.6 Behörden

Daten können auf rechtmäßige Anfrage unter den gesetzlich vorgesehenen Bedingungen an die zuständigen Behörden
übermittelt werden. iaai safe verständigt die Rettungsdienste nicht selbst (Artikel 2).

---

## 6. Übermittlungen außerhalb der Europäischen Union

Die Server werden bei der Scaleway SAS in Frankreich (Paris) gehostet. Der KI-Auftragsverarbeiter **Anthropic, PBC**
hat seinen Sitz in den **Vereinigten Staaten**: Die Nachricht des Kindes wird ihm zur Erzeugung der Antwort
übermittelt, ohne Namen oder E-Mail-Adresse des Kindes oder des Elternteils; Anthropic erhält nicht die Identität des
Kindes. Diese Übermittlung ist abgesichert durch den **Auftragsverarbeitungsvertrag (DPA) von Anthropic**, der die von
der Europäischen Kommission erlassenen **Standardvertragsklauseln** enthält (Art. 46 DSGVO). Gemäß den für die API
geltenden Geschäftsbedingungen von Anthropic werden die übermittelten Daten **nicht zum Training seiner Modelle
verwendet**.

Der Zahlungsdienstleister **Stripe** (Stripe Payments Europe, Ltd.) hat seinen Sitz in Irland (EU); er kann Daten in die
Vereinigten Staaten übermitteln. Diese Übermittlung ist durch die Standardvertragsklauseln der Europäischen Kommission
abgesichert.

Übermittlungen im Zusammenhang mit der Anmeldung über Google, Apple oder LinkedIn und mit den App-Stores unterliegen den
Garantien dieser Unternehmen: Datenschutzrahmen EU–USA (Data Privacy Framework) für Google und LinkedIn,
Standardvertragsklauseln der Europäischen Kommission für Apple.

---

## 7. Wie lange speichern wir die Daten?

| Kategorie | Dauer |
|---|---|
| Unterhaltungen des Kindes | Von iaai safe **nicht gespeichert** |
| Nachricht in Verarbeitung (verschlüsselte Warteschlange) | Höchstens 24 Stunden |
| Sitzungsverlauf auf dem Telefon des Kindes | Am Ende der Sitzung gelöscht (beim Schließen der Anwendung oder wenn die Sitzungszeit abgelaufen ist) |
| Kopplungscode | 10 Minuten |
| Gekoppelte Telefone, Fingerabdruck des Tokens, Einstellungen | Bis zur Entfernung des Telefons durch den Elternteil oder zur Löschung des Kontos |
| Aktives Elternkonto | Vertragsdauer |
| Inaktives Elternkonto | Löschung nach 3 Jahren ohne Anmeldung, nach einer Warn-E-Mail 30 Tage vorher |
| Daten nach Löschung des Kontos durch den Elternteil | Innerhalb von 30 Tagen gelöscht, außer Rechnungen |
| Warnhinweise und Ratschläge | 12 Monate |
| Nachweis der Annahme der Bedingungen und der Einwilligungen | 5 Jahre nach Ende des Kontos |
| Rechnungen und Abrechnungsdaten | 10 Jahre (Buchführungspflicht, Art. L.123-22 frz. Handelsgesetzbuch) |
| Technische Serverprotokolle | 6 Monate |
| Austausch mit dem Support | 3 Jahre nach dem letzten Austausch |
| Matomo-Statistiken der Website | 13 Monate |
| Sitzungs-Token des Elternteils im Browser | 7 Tage |

Nach Ablauf dieser Fristen werden die Daten gelöscht oder anonymisiert.

---

## 8. Wie schützen wir die Daten?

- Verschlüsselte Verbindungen (HTTPS) zwischen der Anwendung und unseren Servern;
- Passwörter ausschließlich in gehashter Form gespeichert;
- Geräte-Token des Kindes ausschließlich als Fingerabdruck gespeichert;
- verschlüsselte Nachrichten in der Warteschlange, die spätestens 24 Stunden danach gelöscht wird;
- Datenminimierung: kein Name und keine E-Mail des Kindes, keine Speicherung der Unterhaltungen;
- beschränkte Zugriffsrechte (Prinzip der minimalen Rechte) und Verschwiegenheitspflicht;
- Verzeichnis von Verarbeitungstätigkeiten (Art. 30 DSGVO);
- Warnungen: Satz des Kindes auf unseren Servern verschlüsselt, nur im Elternbereich lesbar;
- Server: Firewall, Administrationszugang ausschließlich per Schlüssel, automatische Sicherheitsupdates;
- verschlüsselte nächtliche Sicherung der Datenbank, 7 Tage aufbewahrt;
- Passwörter mit dem Algorithmus argon2 gehasht.

**Im Falle einer Verletzung des Schutzes personenbezogener Daten**, die voraussichtlich ein Risiko für Ihre Rechte und
Freiheiten zur Folge hat, melden wir dies der CNIL binnen 72 Stunden und benachrichtigen Sie, soweit gesetzlich
vorgeschrieben, unverzüglich (Art. 33 und 34 DSGVO).

---

## 9. Kinder

### 9.1 Rechtlicher Rahmen

- Das Konto wird vom **Elternteil, der die elterliche Sorge innehat**, erstellt; er willigt für das Kind ein (Art. 8
  DSGVO).
- In Frankreich liegt das Alter, ab dem ein Minderjähriger allein in die Verarbeitung seiner Daten für einen
  Online-Dienst einwilligen kann, bei **15 Jahren** (Art. 45 loi Informatique et Libertés). Der Elternteil erstellt
  das Konto für alle seine Kinder:
  - für ein Kind von **10 bis 14 Jahren** genügt die Einwilligung des Elternteils;
  - **ab 15 Jahren** gibt der Jugendliche **zusätzlich seine eigene Zustimmung**, auf seinem Telefon, bei der Kopplung,
    nach einer Erklärung in einfachen Worten. Er kann seine Rechte selbst ausüben (Abschnitt 10), insbesondere die
    Löschung der ihn betreffenden Daten verlangen, per E-Mail an `dpo@iaaisafe.com`.
- Das Kind wird in altersgerechten Worten informiert (Art. 12 DSGVO): siehe unten.
- Die Schutzregeln von iaai safe werden derzeit mit den Behörden abgestimmt; die Antwortkarten werden von Fachleuten
  geprüft.

### 9.2 Für dich, in einfachen Worten

> **Was du über deine Daten wissen solltest**
>
> - iaai safe ist eine App, mit der du mit einer künstlichen Intelligenz sprechen kannst. **Sie ist eine Maschine,
>   kein Mensch.**
> - **Deine Eltern lesen deine Unterhaltungen nicht.** Auch bei iaai safe liest sie niemand.
> - **Wir speichern deine Unterhaltungen nicht.** Deine Nachricht läuft durch unsere Computer, solange die Antwort
>   vorbereitet wird, geschützt durch einen Geheimcode, und wird dann gelöscht (spätestens nach einem Tag). Deine
>   Unterhaltungen aus der Sitzung bleiben nur auf deinem Telefon und werden am Ende der Sitzung gelöscht.
> - Damit du eine Antwort bekommst, wird deine Nachricht an eine Firma geschickt, die die künstliche Intelligenz
>   betreibt (Anthropic, in den USA). **Wir geben ihr weder deinen Namen noch deine E-Mail-Adresse.** Sie benutzt
>   deine Nachrichten nicht, um ihre künstliche Intelligenz zu trainieren.
> - Wenn du etwas schreibst, das zeigt, dass du **in Gefahr** sein könntest, bekommen deine Eltern einen Hinweis mit
>   Ratschlägen, wie sie dir helfen können. Sie sehen nicht die ganze Unterhaltung. Nur wenn die Gefahr sehr ernst
>   ist, können sie den Satz sehen, der den Hinweis ausgelöst hat.
> - Wenn du in Gefahr bist, zeigt dir die App Nummern, die du anrufen kannst (in Frankreich: **112** für Notfälle,
>   **119** für Kinder in Gefahr, **3114** bei dunklen Gedanken). Die App kann nicht für dich Hilfe rufen: Ruf selbst
>   an oder sprich mit einem Erwachsenen, dem du vertraust.
> - **Keine Werbung**, niemals. Wir verkaufen nichts über dich.
> - Wenn du **15 Jahre oder älter** bist, fragen wir auch **dich um deine Zustimmung**, auf deinem Telefon, wenn es
>   mit dem Telefon deiner Eltern verbunden wird. Vorher erklären wir dir alles in einfachen Worten.
> - Du hast Rechte: wissen, was wir über dich haben, es berichtigen oder löschen lassen. Frag deine Eltern oder
>   schreib selbst an `dpo@iaaisafe.com`. Wenn du 15 Jahre oder älter bist, kannst du selbst verlangen, dass wir deine
>   Daten löschen.

---

## 10. Ihre Rechte

Gemäß der DSGVO (Kapitel III) haben Sie folgende Rechte. Für ein minderjähriges Kind werden sie von dem Elternteil
ausgeübt, der die elterliche Sorge innehat; das Kind kann uns auch direkt schreiben. **Ab 15 Jahren** kann der
Jugendliche seine Rechte selbst ausüben, insbesondere die Löschung der ihn betreffenden Daten verlangen.

- **Auskunftsrecht** (Art. 15): erfahren, ob Sie betreffende Daten verarbeitet werden, und eine Kopie erhalten.
- **Recht auf Berichtigung** (Art. 16): unrichtige Daten korrigieren; die meisten lassen sich direkt im
  Elternbereich ändern.
- **Recht auf Löschung** (Art. 17): die Löschung der Daten verlangen, vorbehaltlich gesetzlicher Pflichten
  (Rechnungen 10 Jahre). Der Elternteil kann zudem jederzeit ein gekoppeltes Telefon entfernen.
- **Recht auf Einschränkung der Verarbeitung** (Art. 18): eine vorübergehende Sperrung verlangen.
- **Widerspruchsrecht** (Art. 21): einer auf berechtigtem Interesse beruhenden Verarbeitung widersprechen.
- **Recht auf Datenübertragbarkeit** (Art. 20): die bereitgestellten Daten in einem strukturierten,
  maschinenlesbaren Format erhalten: Schaltfläche „Meine Daten herunterladen“ in der Rubrik „Mein Konto“
  (JSON-Datei).
- **Widerruf der Einwilligung**: jederzeit, ohne dass die Rechtmäßigkeit der bis dahin erfolgten Verarbeitung berührt
  wird. Widerruft der Elternteil seine Einwilligung in die Warnhinweise, werden diese eingestellt; der Verweis des
  Kindes auf die Hilfsnummern bleibt bestehen.
- **Verfügungen für den Todesfall** (Art. 85 loi Informatique et Libertés): festlegen, was nach Ihrem Tod mit Ihren
  Daten geschehen soll.
- **Beschwerde bei der CNIL**: `www.cnil.fr` oder 3 Place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, Frankreich.

**So üben Sie Ihre Rechte aus:** Schreiben Sie an den DSB unter `dpo@iaaisafe.com` oder per Post an Snouki.fr SAS —
DPO — 110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France. Wir können Sie bitten, Ihre Identität oder Ihre elterliche Sorge nachzuweisen. Wir antworten
innerhalb von **1 Monat** (bei Komplexität um 2 Monate verlängerbar, mit vorheriger Mitteilung). Die Antwort ist
**unentgeltlich**, außer bei offenkundig unbegründeten oder exzessiven Anträgen (Art. 12 Abs. 5 DSGVO).

---

## 11. Änderungen dieser Erklärung

Diese Erklärung kann geändert werden, um Rechtsvorschriften, der Anwendung oder unserer Tätigkeit Rechnung zu tragen.
Jede wesentliche Änderung wird dem Elternteil **mindestens 30 Tage vor ihrem Inkrafttreten** per E-Mail mit einer
Zusammenfassung mitgeteilt; ist er nicht einverstanden, kann er sein Konto vor diesem Datum löschen.

---

## 12. Sprache

Diese Erklärung ist auf Französisch, Englisch, Deutsch, Spanisch, Italienisch und Niederländisch verfügbar. **Bei
Abweichungen zwischen den Fassungen ist die französische Fassung maßgebend.**

---

## 13. Konformitätsübersicht — Pflichtinformationen (Art. 13 DSGVO)

| Anforderung | Artikel |
|---|---|
| Identität des Verantwortlichen | § 1 |
| Kontaktdaten des DSB | § 1 |
| Zwecke und Rechtsgrundlagen | § 4 |
| Empfänger der Daten | § 5 |
| Übermittlungen außerhalb der EU und Garantien | § 6 |
| Speicherdauer | § 7 |
| Rechte der betroffenen Personen | § 10 |
| Beschwerderecht | § 10 |
| Automatisierte Entscheidungen | § 4.1 |
| Kindgerechte Information (Art. 12) | § 9.2 |

Siehe auch: **Nutzungsbedingungen**, **Allgemeine Verkaufsbedingungen**, **Cookie-Richtlinie**, **Impressum**
(`https://iaaisafe.com/legal/de/<page>.html`).

---

## Anhang — Versionsverlauf

| Version | Datum | Änderungen |
|---|---|---|
| v1.0 | 02.12.2026 | Erstfassung |

---

*Bei Fragen: `dpo@iaaisafe.com`.*
