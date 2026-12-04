# Cookie Policy — iaai safe Famille

**Version:** 1.0
**Effective:** from the date of launch

> In accordance with Directive 2002/58/EC ("ePrivacy"), Regulation (EU) 2016/679
> (GDPR), Article 82 of the amended French Law No. 78-17 of 6 January 1978
> ("Informatique et Libertés") and the guidelines and recommendation of the CNIL
> (French data protection authority) of 17 September 2020 on cookies and other
> trackers.

---

## 1. What is a cookie or a tracker?

A **cookie** is a small text file placed by a website on the user's device
(computer, phone, tablet) while browsing. More broadly, the law covers all
**trackers**: any information read from or written to your device, whether a
cookie, an item in the browser's **local storage** (`localStorage`), in **session
storage** (`sessionStorage`), or an identifier kept by a mobile application.

Trackers may be placed by the publisher of the service (**first-party
trackers**) or by third-party services (**third-party trackers**).

**In short, for iaai safe Famille:**
- **no advertising cookies and no audience measurement cookies** in the
  application;
- only a few **strictly necessary** items are kept in the local storage of your
  device (Article 3.1);
- the presentation website `https://iaaisafe.com` measures its traffic
  **without any cookies** (Article 3.3);
- **no consent banner** is therefore required.

---

## 2. Who is responsible?

The trackers described here are managed by **Snouki.fr SAS**,
110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France, RCS Nanterre 882 650 062 (hereinafter "**iaai safe**"), publisher of the
website `https://iaaisafe.com`, of the web application `https://iaaisafe.com/app`
and of the iaai safe Famille mobile applications, published
under the Snouki developer account.

Contact: `dpo@iaaisafe.com`

---

## 3. Which trackers do we use?

### 3.1 iaai safe Famille application — strictly necessary items (exempt from consent)

The application does not place any tracking cookies. It only keeps the
following items, which are essential to the service requested, in your
browser's storage (or in the application's local storage on a phone). They are
not used for advertising, audience measurement or profiling.

| Item | Where | Purpose | Duration |
|------|-------|---------|----------|
| Parent session token | Local storage (`localStorage`) | Keep the parent signed in to their area after authentication | 7 days |
| Chosen language | Local storage (`localStorage`) | Display the application in the chosen language (fr, en, de, es, it, nl) | Until you change the language or clear the browser or application data |
| Child's device token | Local storage (`localStorage`), child's phone | Recognise the child's paired phone; the server only keeps a fingerprint (hash) of it, never the token itself | As long as the phone remains paired with the family account, or until the application data is cleared |
| Pairing in progress | Local storage (`localStorage`), child's phone | Continue the pairing while the parent approves the code (8 characters, valid for 10 minutes) | For the duration of the pairing; it serves no further purpose once pairing is complete or the code has expired |
| Google / Apple / LinkedIn sign-in check token | Session storage (`sessionStorage`) | Verify that the return from Google, Apple or LinkedIn matches the sign-in requested by the parent (protection against request forgery) | For the duration of the sign-in; deleted at the latest when the tab is closed |

**Session history:** the history of a child's session stays in the
application's memory on the child's phone, and it is deleted at the end of the
session (when the application is closed or the session time runs out). It is not
kept by iaai safe on its
servers and parents have no access to it (see the Privacy Policy).

**Legal basis:** these items are strictly necessary to provide the service
expressly requested by the user; they are exempt from prior consent (Article
82(2) of the French Law "Informatique et Libertés").

### 3.2 Trackers we do not use

Neither in the application nor on the website does iaai safe place or read:
- **any advertising cookies or trackers** (ad networks, social networks,
  retargeting);
- **any audience measurement tool** in the application;
- **any session recording** or heatmap tool;
- in the mobile applications, **any advertising identifier** (Apple's IDFA,
  Google's Android advertising ID), any persistent hardware identifier (MAC
  address, IMEI, serial number) or any device fingerprinting; no software
  development kit (SDK) for advertising or profiling purposes is integrated.

Some users of the application are **children aged 10 to 16**: no data is used
for advertising, commercial profiling or resale.

**Notifications:** when the parent turns on notifications, their browser or phone provides a subscription address issued by the device's notification service (Apple, Google or Mozilla). iaai safe keeps it only to send alerts to the parent, until the account is deleted or until the notification service reports it as expired; it is used for no other purpose. The parent can turn notifications off at any time in their browser or phone settings.

### 3.3 iaaisafe.com presentation website — cookie-free audience measurement

The website `https://iaaisafe.com` uses **Matomo, hosted by Snouki.fr SAS**,
configured **without any cookies**:
- IP addresses are **anonymised**;
- your browser's "**Do Not Track**" setting is respected;
- statistics are used solely to understand traffic to the website, without
  being combined with other processing and without being passed on to third
  parties.

**Legal basis:** consent exemption provided by the CNIL for audience
measurement strictly limited to these purposes; no banner is displayed.

### 3.4 Signing in with Google, Apple or LinkedIn

The parent may create their account or sign in with Google, Apple or LinkedIn. By
clicking this button, the parent is **redirected to that provider's website**,
which applies **its own cookies and its own privacy policy**, under its sole
responsibility. iaai safe does not place any cookies from these providers on
its own pages. On return, iaai safe only receives the parent's identifier with
that provider, their e-mail address and their first name.

For more information, please refer to the cookie and privacy policies of Google, Apple
and LinkedIn.

---

## 4. How to manage these trackers

### 4.1 No consent banner

As the only items used are strictly necessary (Article 3.1) or exempt (Article
3.3), no consent banner is displayed. Should iaai safe ever use a tracker that
requires consent, it would only be placed after your explicit agreement,
collected through a banner allowing you to **refuse as easily as to accept**,
and this Policy would be updated beforehand.

### 4.2 Clearing your browser or application data

You may clear local storage and cookies at any time from your browser settings:

- **Chrome**: Settings → Privacy and security → Third-party cookies / Site data
- **Firefox**: Settings → Privacy & Security → Cookies and Site Data
- **Safari**: Settings → Privacy → Manage Website Data
- **Edge**: Settings → Cookies and site permissions

On a phone, you may clear the application data from the system settings, or
uninstall the application.

**Please note:** as these items are necessary for the service, clearing them
**signs the parent out** of their area and, on the child's phone, **removes the
pairing**: the phone will need to be paired again with a new code approved by
the parent.

### 4.3 Removing a phone from the family

The parent may remove a paired phone at any time from their area; the
fingerprint of the corresponding device token is then no longer recognised by
the server.

---

## 5. Data transfers outside the European Union

The items described in Article 3.1 remain on your device and on the servers
hosted by Scaleway SAS in France (Paris). The website's
audience measurement (Article 3.3) is hosted by Snouki.fr SAS.

When you use Google, Apple or LinkedIn sign-in, your exchanges with these providers
are governed by their own policies, which may involve transfers outside the
European Union.

The other processing operations of the service (in particular sending messages
to the AI model) do not rely on trackers and are described in the Privacy
Policy.

---

## 6. Your GDPR rights

In accordance with the GDPR and the French Law "Informatique et Libertés", you
have the following rights over data relating to trackers:

- **Right of access**: to know what data we hold about you;
- **Right to rectification**: to correct inaccurate data;
- **Right to erasure**: to request deletion;
- **Right to object**: to object to the processing;
- **Right to restriction**: to restrict the processing;
- **Right to data portability**: to receive your data in a structured format;
- **Right to give instructions** on what happens to your data after your death.

The parent, as holder of parental authority, exercises these rights on behalf
of their child; from the age of 15, adolescents may also exercise these rights
themselves, in particular ask for the erasure of data concerning them.

To exercise these rights: `dpo@iaaisafe.com`.

If a complaint remains unresolved, you may refer the matter to the **CNIL**:
`www.cnil.fr` or by post: 3 Place de Fontenoy, TSA 80715, 75334 Paris
Cedex 07, France.

---

## 7. Useful links

- **CNIL — Cookies and other trackers**: `https://www.cnil.fr/fr/cookies-et-autres-traceurs`
- **CNIL — Your rights**: `https://www.cnil.fr/fr/les-droits-pour-maitriser-vos-donnees-personnelles`
- **General Data Protection Regulation (GDPR)**:
  `https://eur-lex.europa.eu/eli/reg/2016/679/oj`
- **iaai safe Privacy Policy**: `https://iaaisafe.com/legal/en/confidentialite.html`

---

## 8. Changes to this Policy

iaai safe may amend this Cookie Policy to reflect technical, regulatory or
usage developments. Any significant change is announced in the application and
on the website before it takes effect, with an update of the version number and
date.

---

## 9. Language

This Policy is available in French, English, German, Spanish, Italian and Dutch.
**In the event of any discrepancy, the French version shall prevail.**

---

## Appendix — Version history

| Version | Date | Main changes |
|---------|------|----|
| v1.0 | from the date of launch | Initial version |

---

*For any questions: `dpo@iaaisafe.com`.*
