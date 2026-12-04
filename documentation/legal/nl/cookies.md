# Cookiebeleid — iaai safe Famille

**Versie:** 1.0
**Van kracht:** vanaf de datum van ingebruikname

> In overeenstemming met Richtlijn 2002/58/EG („ePrivacy"), Verordening (EU)
> 2016/679 (AVG), artikel 82 van de gewijzigde Franse wet nr. 78-17 van
> 6 januari 1978 („Informatique et Libertés") en de richtsnoeren en aanbeveling
> van de CNIL (Franse gegevensbeschermingsautoriteit) van 17 september 2020 over
> cookies en andere trackers.

---

## 1. Wat is een cookie of tracker?

Een **cookie** is een klein tekstbestand dat een website tijdens het surfen op
het apparaat van de gebruiker (computer, telefoon, tablet) plaatst. In ruimere
zin heeft de wet betrekking op alle **trackers**: alle informatie die op uw
apparaat wordt gelezen of opgeslagen, of het nu gaat om een cookie, een element
in de **lokale opslag** van de browser (`localStorage`), in de
**sessieopslag** (`sessionStorage`) of een identificatiecode die door een
mobiele applicatie wordt bewaard.

Trackers kunnen worden geplaatst door de uitgever van de dienst (**eigen
trackers**) of door diensten van derden (**trackers van derden**).

**Kort samengevat, voor iaai safe Famille:**
- **geen advertentiecookies en geen cookies voor bezoekersmeting** in de
  applicatie;
- alleen enkele **strikt noodzakelijke** elementen worden bewaard in de lokale
  opslag van uw apparaat (artikel 3.1);
- de presentatiewebsite `https://iaaisafe.com` meet haar bezoekersaantallen
  **zonder enige cookie** (artikel 3.3);
- een **toestemmingsbanner is daarom niet nodig**.

---

## 2. Wie is verantwoordelijk?

De hier beschreven trackers worden beheerd door de vennootschap
**Snouki.fr SAS**, 110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France, RCS Nanterre 882 650 062 (hierna „**iaai safe**"),
uitgever van de website `https://iaaisafe.com`, de webapplicatie
`https://iaaisafe.com/app` en de mobiele applicaties
iaai safe Famille, gepubliceerd onder het ontwikkelaarsaccount Snouki.

Contact: `dpo@iaaisafe.com`

---

## 3. Welke trackers gebruiken wij?

### 3.1 Applicatie iaai safe Famille — strikt noodzakelijke elementen (vrijgesteld van toestemming)

De applicatie plaatst geen trackingcookies. Zij bewaart in de opslag van uw
browser (of in de lokale opslag van de applicatie op een telefoon) uitsluitend
de volgende elementen, die onmisbaar zijn voor de gevraagde dienst. Zij worden
niet gebruikt voor reclame, bezoekersmeting of profilering.

| Element | Waar | Doel | Duur |
|---------|------|------|------|
| Sessietoken van de ouder | Lokale opslag (`localStorage`) | De ouder na authenticatie ingelogd houden in zijn of haar omgeving | 7 dagen |
| Gekozen taal | Lokale opslag (`localStorage`) | De applicatie weergeven in de gekozen taal (fr, en, de, es, it, nl) | Totdat u de taal wijzigt of de gegevens van de browser of de applicatie wist |
| Apparaattoken van het kind | Lokale opslag (`localStorage`), telefoon van het kind | De gekoppelde telefoon van het kind herkennen; de server bewaart daarvan alleen een vingerafdruk (hash), nooit het token zelf | Zolang de telefoon gekoppeld blijft aan het gezinsaccount, of totdat de gegevens van de applicatie worden gewist |
| Lopende koppeling | Lokale opslag (`localStorage`), telefoon van het kind | De koppeling voortzetten terwijl de ouder de code goedkeurt (8 tekens, 10 minuten geldig) | Gedurende de koppeling; heeft geen nut meer zodra de koppeling is voltooid of de code is verlopen |
| Controletoken voor inloggen via Google / Apple / LinkedIn | Sessieopslag (`sessionStorage`) | Controleren dat de terugkeer van Google, Apple of LinkedIn overeenkomt met de door de ouder aangevraagde inlog (bescherming tegen vervalsing van verzoeken) | Gedurende het inloggen; uiterlijk gewist bij het sluiten van het tabblad |

**Geschiedenis van de sessie:** de geschiedenis van een sessie van het kind
blijft in het geheugen van de applicatie, op de telefoon van het kind, en wordt
gewist aan het einde van de sessie (bij het sluiten van de applicatie of wanneer
de sessietijd verstreken is). Zij wordt
door iaai safe niet op zijn servers bewaard en de ouders hebben er geen toegang
toe (zie het Privacybeleid).

**Rechtsgrond:** deze elementen zijn strikt noodzakelijk voor het verlenen van
de door de gebruiker uitdrukkelijk gevraagde dienst; zij zijn vrijgesteld van
voorafgaande toestemming (artikel 82, 2° van de Franse wet „Informatique et
Libertés").

### 3.2 Trackers die wij niet gebruiken

iaai safe plaatst noch leest, in de applicatie of op de website:
- **advertentiecookies of -trackers** (advertentienetwerken, sociale netwerken,
  retargeting);
- **instrumenten voor bezoekersmeting** in de applicatie;
- **instrumenten voor het opnemen van sessies** of heatmaps;
- in de mobiele applicaties **geen advertentie-ID** (IDFA van Apple,
  Android-advertentie-ID van Google), geen blijvende hardware-identificatiecode
  (MAC-adres, IMEI, serienummer) en geen apparaatvingerafdruk
  („fingerprinting"); er is geen softwareontwikkelkit (SDK) voor reclame- of
  profileringsdoeleinden geïntegreerd.

Een deel van de gebruikers van de applicatie zijn **kinderen van 10 tot 16
jaar**: geen enkel gegeven wordt gebruikt voor reclame, commerciële profilering
of doorverkoop.

**Meldingen:** wanneer de ouder meldingen inschakelt, levert zijn browser of telefoon een abonnementsadres dat is uitgegeven door de meldingsdienst van het apparaat (Apple, Google of Mozilla). iaai safe bewaart dit uitsluitend om waarschuwingen naar de ouder te sturen, tot het account wordt verwijderd of tot de meldingsdienst het als verlopen aanmerkt; het wordt voor geen enkel ander doel gebruikt. De ouder kan meldingen op elk moment uitschakelen in de instellingen van zijn browser of telefoon.

### 3.3 Presentatiewebsite iaaisafe.com — bezoekersmeting zonder cookies

De website `https://iaaisafe.com` gebruikt **Matomo, gehost door
Snouki.fr SAS**, ingesteld **zonder enige cookie**:
- **geanonimiseerde** IP-adressen;
- naleving van de instelling „**Do Not Track**" van uw browser;
- statistieken worden uitsluitend gebruikt om de bezoekersaantallen van de
  website te kennen, zonder koppeling met andere verwerkingen en zonder
  doorgifte aan derden.

**Rechtsgrond:** door de CNIL voorziene vrijstelling van toestemming voor
bezoekersmeting die strikt tot deze doeleinden is beperkt; er wordt geen banner
getoond.

### 3.4 Inloggen via Google, Apple of LinkedIn

De ouder kan zijn of haar account aanmaken of inloggen via Google, Apple of LinkedIn.
Door op deze knop te klikken, wordt de ouder **doorgestuurd naar de website van
die aanbieder**, die **eigen cookies en een eigen privacybeleid** toepast, onder
zijn uitsluitende verantwoordelijkheid. iaai safe plaatst op zijn eigen pagina's
geen cookies van deze aanbieders. Bij terugkeer ontvangt iaai safe uitsluitend
de identificatiecode van de ouder bij die aanbieder, zijn of haar e-mailadres en
voornaam.

Raadpleeg voor meer informatie het cookie- en privacybeleid van Google, van Apple en van
LinkedIn.

---

## 4. Hoe kunt u deze trackers beheren?

### 4.1 Geen toestemmingsbanner

Aangezien uitsluitend strikt noodzakelijke (artikel 3.1) of vrijgestelde
(artikel 3.3) elementen worden gebruikt, wordt geen toestemmingsbanner getoond.
Mocht iaai safe ooit een tracker gebruiken waarvoor toestemming vereist is, dan
wordt deze pas geplaatst na uw uitdrukkelijke toestemming, verkregen via een
banner waarmee u **even eenvoudig kunt weigeren als aanvaarden**, en wordt dit
beleid vooraf bijgewerkt.

### 4.2 De gegevens van uw browser of de applicatie wissen

U kunt de lokale opslag en cookies op elk moment wissen via de instellingen van
uw browser:

- **Chrome**: Instellingen → Privacy en beveiliging → Cookies en andere sitegegevens
- **Firefox**: Instellingen → Privacy & Beveiliging → Cookies en websitegegevens
- **Safari**: Instellingen → Privacy → Beheer websitegegevens
- **Edge**: Instellingen → Cookies en sitemachtigingen

Op een telefoon kunt u de gegevens van de applicatie wissen via de
systeeminstellingen, of de applicatie verwijderen.

**Let op:** aangezien deze elementen noodzakelijk zijn voor de dienst, wordt
door het wissen ervan **de ouder uitgelogd** uit zijn of haar omgeving en wordt
op de telefoon van het kind **de koppeling verwijderd**: de telefoon moet
opnieuw worden gekoppeld met een nieuwe, door de ouder goedgekeurde code.

### 4.3 Een telefoon uit het gezin verwijderen

De ouder kan een gekoppelde telefoon op elk moment vanuit zijn of haar omgeving
verwijderen; de vingerafdruk van het betreffende apparaattoken wordt dan niet
langer door de server herkend.

---

## 5. Doorgifte van gegevens buiten de Europese Unie

De in artikel 3.1 beschreven elementen blijven op uw apparaat en op de servers
die bij Scaleway SAS in Frankrijk (Parijs) worden gehost.
De bezoekersmeting van de website (artikel 3.3) wordt gehost door
Snouki.fr SAS.

Wanneer u inlogt via Google, Apple of LinkedIn, vallen uw uitwisselingen met deze
aanbieders onder hun eigen beleid, dat doorgifte buiten de Europese Unie kan
inhouden.

De overige verwerkingen van de dienst (met name het verzenden van berichten naar
het AI-model) berusten niet op trackers en worden beschreven in het
Privacybeleid.

---

## 6. Uw rechten op grond van de AVG

Overeenkomstig de AVG en de Franse wet „Informatique et Libertés" beschikt u
over de volgende rechten met betrekking tot gegevens die verband houden met
trackers:

- **Recht van inzage**: weten welke gegevens wij over u hebben;
- **Recht op rectificatie**: onjuiste gegevens laten corrigeren;
- **Recht op gegevenswissing**: verwijdering vragen;
- **Recht van bezwaar**: bezwaar maken tegen de verwerking;
- **Recht op beperking**: de verwerking laten beperken;
- **Recht op overdraagbaarheid**: uw gegevens in een gestructureerd formaat
  ontvangen;
- **Recht om richtlijnen op te stellen** over wat er na uw overlijden met uw
  gegevens gebeurt.

De ouder, als drager van het ouderlijk gezag, oefent deze rechten uit namens
zijn of haar kind; vanaf 15 jaar kan de jongere deze rechten ook zelf
uitoefenen, met name vragen om wissing van de gegevens die hem of haar
betreffen.

Om deze rechten uit te oefenen: `dpo@iaaisafe.com`.

Bij een onopgeloste klacht kunt u zich wenden tot de **CNIL**: `www.cnil.fr` of
per post: 3 Place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, Frankrijk.

---

## 7. Nuttige links

- **CNIL — Cookies en andere trackers**: `https://www.cnil.fr/fr/cookies-et-autres-traceurs`
- **CNIL — Uw rechten**: `https://www.cnil.fr/fr/les-droits-pour-maitriser-vos-donnees-personnelles`
- **Algemene verordening gegevensbescherming (AVG)**:
  `https://eur-lex.europa.eu/eli/reg/2016/679/oj`
- **Privacybeleid van iaai safe**: `https://iaaisafe.com/legal/nl/confidentialite.html`

---

## 8. Wijzigingen van dit beleid

iaai safe kan dit Cookiebeleid wijzigen om rekening te houden met technische,
regelgevende of gebruiksontwikkelingen. Elke belangrijke wijziging wordt vóór de
inwerkingtreding ervan in de applicatie en op de website aangekondigd, met
bijwerking van het versienummer en de datum.

---

## 9. Taal

Dit beleid is beschikbaar in het Frans, Engels, Duits, Spaans, Italiaans en
Nederlands. **Bij verschillen is de Franse versie doorslaggevend.**

---

## Bijlage — Versiegeschiedenis

| Versie | Datum | Belangrijkste wijzigingen |
|--------|-------|----|
| v1.0 | vanaf de datum van ingebruikname | Eerste versie |

---

*Voor vragen: `dpo@iaaisafe.com`.*
