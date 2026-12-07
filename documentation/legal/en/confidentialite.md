# Privacy Policy — iaai safe Famille

**Version:** 1.6
**Effective:** from the launch date of the service

> In accordance with the General Data Protection Regulation (EU) 2016/679 ("GDPR") and the French Data Protection Act
> No. 78-17 of 6 January 1978, as amended (loi Informatique et Libertés), this Policy describes how personal data is
> collected, used, shared, retained and protected in the iaai safe Famille application (named “iaaisafe” on the App Store and Google Play) and on the presentation website
> `https://iaaisafe.com`.
>
> iaai safe Famille allows children aged 8 to 16 to use a conversational artificial intelligence (AI) in a protected
> environment. Because this data concerns minors, we apply a simple rule: **collect as little as possible, keep
> nothing that is not necessary, never show advertising.** A version of this Policy written for children appears in
> Article 9.

---

## 1. Who is the data controller?

**Data controller:** Snouki.fr SAS, publisher of iaai safe
**Registered office:** 110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France
**Trade and Companies Register (RCS):** Nanterre 882 650 062 (SIREN 882 650 062)
**DPO contact:** `dpo@iaaisafe.com`
**DPO postal address:** Snouki.fr SAS — DPO — 110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France

**Supervisory authority:** Commission nationale de l'informatique et des libertés (CNIL) — 3 Place de Fontenoy,
TSA 80715, 75334 Paris Cedex 07, France — `www.cnil.fr`.

---

## 2. How iaai safe Famille works, in brief

- A single application with two modes: **parent mode** and **child mode**.
- The **parent** (holder of parental authority) creates an account with an e-mail address and a password, or by
  signing in with Google, Apple or LinkedIn.
- The **child's phone** is linked to the parent's account by a **pairing code** (8 characters, valid for 10 minutes),
  which the parent approves.
- From their space, the parent sets the length of sessions and quiet hours.
- **Parents never read the child's conversations.** They receive alerts (points of attention) and advice. **Sole
  exception:** in the event of serious danger, the sentence that triggered the alert may be shown to the parent.
- iaai safe Famille is **not a medical device**. It detects signals, not illnesses, and does not replace a doctor, a
  psychologist or the emergency services. In the event of danger, it directs the child to the helpline numbers of the
  country (for example in France: 112, 119, 3114); **it does not itself alert the emergency services.**

---

## 3. What data do we process?

### 3.1 Parent account

- E-mail address, first name, chosen language;
- password, **stored only in hashed form** (never in plain text);
- date of acceptance of the Terms of Use and of this Policy;
- phone number (optional, for SMS messages);
- when signing in with Google, Apple or LinkedIn: the account identifier with that provider, as well as the e-mail address
  and first name it sends us.

### 3.2 Family and settings

- Paired phones: name given to the phone by the parent (for example "Lea's phone"), platform (iOS, Android, web, computer),
  dates of use;
- settings: session length, quiet hours, time zone.

### 3.3 The child's phone

- The child's phone is recognised by a **device token**. Our server keeps **only a fingerprint (hash)** of it, from
  which the token cannot be reconstructed.
- We do **not ask for the child's surname, e-mail address, phone number or photo.**

### 3.4 The child's conversations with the AI

- **iaai safe does not retain conversations.**
- While a message is being processed, it passes **encrypted** through a queue on the servers hosted by Scaleway
  SAS in France (Paris). This queue is **deleted no later than 24 hours** after processing.
- The history of a session remains in the application's memory, **on the child's phone**, and it is
  **deleted at the end of the session** (when the application is closed or the session time runs out).
- The message is sent to the AI processor (Article 5) **without the name or e-mail address of the child or the
  parent**.

### 3.5 Alerts and advice to the parent

- When a child's message shows a risk signal, an **alert** is sent to the parent together with advice
  (recommendations). The alert does not contain the conversation.
- In the event of **serious danger only**, the alert may contain **the sentence** that triggered it.
- Retention period for alerts and advice: **12 months**.

### 3.6 Special categories of data (Art. 9 GDPR)

iaai safe does not seek to collect sensitive data. However, an alert signal may by its nature **reveal sensitive
information** about the child (health, violence suffered, etc.). This processing is **strictly limited to protecting
the child**: informing the parent and directing the child to appropriate help. It is used for no other purpose.

- **Legal basis:** the **explicit consent of the parent** holding parental authority, collected at sign-up
  (Art. 6(1)(a) and 9(2)(a) GDPR) and, in the event of serious danger to the child, the **protection of the child's
  vital interests** (Art. 6(1)(d) and 9(2)(c) GDPR).
- **Withdrawal of consent:** the parent may withdraw this consent at any time from their space ("Alerts" section) or by writing
  to `dpo@iaaisafe.com`. Alerts
  to the parent then stop; the app still directs the child to helplines.
- **Impact assessment (DPIA, Art. 35 GDPR):** a data protection impact assessment was carried out before the service
  was launched, because the service concerns minors and relies on innovative technology. It is kept up to date with
  each change to the service.

### 3.7 Payment data

- Subscription and options paid on the web: processed by Stripe (Stripe Payments Europe, Ltd., Dublin, Ireland — PCI-DSS Level 1 certified). The parent enters
  their card details and billing address **directly on Stripe's payment page**: Snouki.fr SAS never receives the card
  number. Stripe uses the billing address (in particular the country) to calculate the VAT of the country of residence
  and show it on the invoice.
- We only keep: the customer identifier and subscription identifier assigned by Stripe, the subscription status
  (trial, active, cancelled, unpaid), the trial end and period end dates, the number of places and options, and the
  list of payment notifications already processed (identifier and date). Invoices are held by Stripe and can be viewed
  by the parent from the "Manage my subscription (card, invoices)" button.
- Proof of acceptance of the Terms of Sale and of the request for the service to start immediately (date), collected
  when ordering.
- **Single trial**: when an account is deleted, we keep a **fingerprint** (hash) of the e-mail address and the date of
  the trial, so that the same address cannot start a free trial again. This fingerprint cannot be used to recover the
  address.
- The iOS and Android applications do not sell anything for now. When in-app purchase is offered in them, payment
  will be processed by Apple or Google under their own rules; we will only receive the information needed to activate
  the subscription (transaction identifier, product purchased, purchase and expiry dates, renewal status), never your
  bank details nor your Apple or Google identity.

### 3.8 Technical data

- Server technical logs (IP address, date and time of requests) needed for the security and proper functioning of
  the service, kept for **6 months** at most: IP address, date and time, requested address and response code, never the
  content of a message.
- On the presentation website `iaaisafe.com`: visit statistics by **Matomo hosted by Snouki, without cookies**, with
  anonymised IP addresses and respect of the browser's "Do Not Track" setting.
- **Account activity log**: date and type of each significant action on the account (sign-up, sign-in and its
  method, pairing or removal of a device, settings changed, consent given or withdrawn, alert sent, export, deletion),
  recorded as codes, **with no content, no free text and no IP address**, kept for **6 months**. It is used for account
  security and support; the parent finds it in the export of their data.

### 3.9 What we never collect

- No advertising or audience measurement cookies in the application;
- no advertising identifiers (IDFA, Android advertising ID);
- no geolocation, no access to the child's contacts, camera or microphone.

Details of storage in the browser are set out in the **Cookie Policy**.

### 3.10 Browser extension for computers

- The iaai safe extension for the computer's browser (Chrome, Edge) only acts on the **AI websites on the list published by iaai safe** (for example ChatGPT, Perplexity, Mistral). It reads no other page and does not collect the browsing history.
- **On a computer linked to the family** (with the code given by the parent), on the listed websites it knows how to check, the extension **reads the question written by the child and the AI's answer in order to check them** with our server: a dangerous question is not sent to the website and iaai safe answers instead; an answer that raises a problem is replaced with a corrected version. For this check, the question and the answer may be passed to our AI processor (article 5.3), **without any name or e-mail address**.
- **Nothing is kept**: neither the extension nor our server keeps the question or the answer, and **they are never shown to the parents**. The only exception, as in the iaai safe assistant: in case of immediate danger, the child's sentence that triggered the alert (article 3.5).
- As in the assistant, session length, quiet hours and the daily number of messages apply; only counters without content are kept.
- **On a computer that is not linked**, or on a listed website the extension cannot check, it reads nothing: it sends the child to the iaai safe assistant.
- In the browser, the extension only keeps the computer's token, the list of websites and, for each answer it has replaced, a **fingerprint**: a 64-bit code computed from the beginning of the answer, from which the text cannot be recovered. It ensures that a replaced answer, still stored in the AI website's history, is never displayed again as it was when the child reopens the conversation. These fingerprints never leave the computer (they are sent neither to our server nor to the parents); the extension keeps at most 500 of them, and they are deleted when the extension is uninstalled.
- **The list of AI websites is updated every month.** A newly added AI is **blocked** by the extension until the family has allowed iaai safe to monitor it ("Allow" button in the extension). Until then, the extension tells our server the **name (domain) of these websites**, and nothing else, so that the parents can be informed in their area.
- The AI website receives the question the child types there, as it would without the extension; it processes it under its own responsibility, according to its own privacy policy.

### 3.11 Business customers and training partners of MCP iaai

This Policy also covers the **MCP iaai** business offer (business terms of sale and licence agreement).

- **Business customers**: name and email address of the contact, company, VAT number, country and headcount, billing address (held by Stripe), order and licences, activated workstations and logins to the customer area (date, no content). Payment is processed by Stripe (article 3.7).
- **Training partners** (organisations and independent trainers who support and train customers): name of the organisation, SIREN number, contact, training activity declaration number and Qualiopi number if any, commission rate, and the **documents in their file**: Kbis extract, professional liability insurance certificate, activity declaration certificate, Qualiopi certificate, trainer certificate, independence annex and signed contract.
- Documents are uploaded by the partner themselves, through a personal link valid for 30 days (or sent to Snouki.fr SAS, which uploads them on their behalf). They are **encrypted** on our servers in France and never published. To help check them, their text is **read automatically on our server** (character recognition), with no external service and no AI: validity dates, SIREN number, name. **Each document is then accepted or refused by a person** at Snouki.fr SAS; the automatic reading decides nothing.
- An email warns the partner 30 days before a dated document (insurance, Qualiopi) expires. On the website, only the name, presentation, website and logo of a partner whose file is complete and approved are shown.

---

## 4. Why do we process this data? Table of processing operations

| Processing | Purpose | Data | Legal basis | Retention period |
|---|---|---|---|---|
| Parent account | Create and manage the account, enable sign-in | E-mail, first name, language, hashed password, Google/Apple/LinkedIn identifier where applicable | Performance of the contract (Art. 6(1)(b)) | Term of the contract; inactive account: deleted after 3 years without sign-in, following a warning e-mail sent 30 days beforehand; after deletion of the account by the parent: data erased within 30 days (except invoices) |
| Proof of acceptance of the terms and of consents | Prove acceptance of the Terms and the Policy, and the consents given | Date, accepted version, parent's consent, agreement of a teenager aged 15 or over | Legal obligation and legitimate interest (Art. 6(1)(c) and (f)) | 5 years after the account ends |
| Pairing and settings | Link the child's phone, apply session length and quiet hours | Pairing code, phone name, platform, dates of use, device token fingerprint, settings, time zone | Performance of the contract concluded with the parent (Art. 6(1)(b)) | Pairing code: 10 minutes; phone and settings: until the phone is removed or the account is deleted |
| AI replies to the child | Produce a reply suited to the child's age and to the tone rules | Child's message (without name or e-mail) | Performance of the contract concluded with the parent (Art. 6(1)(b)) | Not retained by iaai safe; encrypted queue deleted no later than 24 h afterwards; session history on the child's phone: deleted at the end of the session |
| Checking on AI websites (extension, linked computer) | Check the child's question and the answer of a listed AI, replace it if needed, point to help | Child's question and AI's answer (no name or e-mail), name of the website | Performance of the contract concluded with the parent (Art. 6(1)(b)) | Not kept; in case of immediate danger, the child's sentence is kept with the alert (12 months) |
| Alerts and advice to the parent | Protect the child: report a point of attention, direct to help | Type of signal, date, advice; in the event of serious danger, the triggering sentence | Explicit consent of the parent, collected at sign-up (Art. 6(1)(a) and 9(2)(a)); in the event of serious danger, protection of the child's vital interests (Art. 6(1)(d) and 9(2)(c)); DPIA carried out before launch (Art. 35) | 12 months |
| Invoicing and payment | Collect the subscription and options, calculate VAT, keep the accounts | Plan, places and options, subscription status and dates, Stripe customer and subscription identifiers, billing address (held by Stripe), invoices | Performance of the contract and legal obligation (Art. 6(1)(b) and (c)) | Subscription status: term of the contract; invoices and billing data: 10 years (Art. L.123-22 French Commercial Code) |
| Proof of the order | Prove acceptance of the Terms of Sale and the request for the service to start immediately (right of withdrawal) | Date of acceptance | Legal obligation and legitimate interest (Art. 6(1)(c) and (f)) | 5 years after the account ends |
| Single free trial | Prevent the same address from chaining free trials | Fingerprint (hash) of the e-mail address, date | Legitimate interest (Art. 6(1)(f)) | 5 years after the account is deleted |
| End-of-trial reminders | Notify the parent 3 days before the free trial ends, then on the day it ends | E-mail address, first name, language, trial end date | Performance of the contract (Art. 6(1)(b)) | During the trial (date of sending kept with the subscription) |
| Support | Answer the parent's questions | Exchanges with support | Performance of the contract (Art. 6(1)(b)) | 3 years after the last exchange |
| Security of the service | Prevent abuse and intrusions, ensure operation | Technical logs | Legitimate interest (Art. 6(1)(f)) | 6 months |
| Activity log and support | Secure accounts, answer the parent, control internal access | Date and code of the action (sign-up, sign-in, pairing, settings changed, alert sent…), with no content or IP address | Legitimate interest (Art. 6(1)(f)) | 6 months |
| Statistics of the `iaaisafe.com` website | Measure traffic on the presentation website | Anonymised visit data (Matomo, without cookies) | Legitimate interest (Art. 6(1)(f)), within the consent exemption accepted by the CNIL | 13 months |
| MCP iaai business customers | Manage orders, licences, invoices, the customer area and support | Contact, company, VAT number, country, headcount, order, licences, workstations, logins to the customer area | Performance of the contract and legal obligation (art. 6.1.b and c) | Duration of the business relationship; invoices: 10 years |
| Training partners' file | Check partners' existence, insurance, qualification and independence before presenting them | Organisation identity, SIREN, contact, declaration and Qualiopi numbers, file documents and their automatically read text, decisions | Performance of the partnership contract and legitimate interest (art. 6.1.b and f) | Duration of the partnership, then 5 years (limitation period); document withdrawn before approval: deleted immediately |
| Responses to authorities | Respond to a lawful request | Only the data requested | Legal obligation (Art. 6(1)(c)) | Duration of the proceedings |

**No advertising, no commercial profiling, no resale.** Families' data is never used to show advertising, either to
the child or to the parent.

### 4.1 Automated decisions (Art. 22 GDPR)

The detection of a signal in a message is carried out automatically. It produces **no decision producing legal
effects** concerning the child or the parent, nor one that **significantly affects** them: it gives the parent a point
of attention and advice, and **it is the parent who decides** what to do next. It is therefore not a decision based
solely on automated processing within the meaning of Art. 22 GDPR.

---

## 5. Who has access to the data?

### 5.1 Internal recipients

Authorised staff of Snouki.fr SAS (support, technical, security, accounting), on a "need to know" basis and bound by
confidentiality. **No one at Snouki.fr SAS reads children's conversations, which are not retained.**

Internal access to accounts goes through a **administration console**, reserved to a single account and
protected by a password; every view and every action is logged. It shows the parent's address, first name and language, sign-up
and sign-in dates, the number of children and paired devices, and the activity log; it shows **neither conversations,
nor the sentence or nature of an alert, nor children's first names**, and cannot be used to act on the parent's behalf. Support can only deactivate or reactivate an account, grant a free
subscription or extend the trial, and resend to the parent's address the link to choose a new password (without ever
seeing that password); these actions appear in your data export.

### 5.2 Parents

The parent sees the settings, the paired phones, the alerts and the advice. **They do not see the conversations**,
except for the triggering sentence in the event of serious danger (Article 3.5).

### 5.3 Processors (Art. 28 GDPR)

| Processor | Role | Data processed | Location | Safeguards |
|---|---|---|---|---|
| Scaleway SAS — 8, rue de la Ville l'Évêque, 75008 Paris, France | Server hosting | All service data | France (Paris), EU | Scaleway data processing agreement (Art. 28 GDPR); ISO/IEC 27001-certified data centres |
| Anthropic, PBC (Claude AI model) | Produce the AI's replies | Child's message, without the name or e-mail of the child or the parent; Anthropic does not receive the child's identity | United States | Anthropic's data processing addendum (DPA) incorporating the European Commission's standard contractual clauses (Art. 46 GDPR); under Anthropic's commercial terms applicable to the API, the data sent is not used to train its models |
| Stripe (Stripe Payments Europe, Ltd., Dublin, Ireland — PCI-DSS Level 1 certified) | Payment of web subscriptions, VAT calculation, invoices, subscription management portal | Parent's e-mail address, card details, billing address, chosen subscription; no data about the child | Ireland (EU); Stripe may transfer data to the United States | Standard contractual clauses of the European Commission. For fraud prevention and its legal obligations, Stripe acts as an independent controller |
| Prelude (prelude.so) | Sending SMS messages to the parent (for example verification codes or alerts), if the parent provides a phone number | Parent's phone number and a neutral alert message (neither the topic nor the child's sentence) | France, EU | Data processing agreement (Art. 28 GDPR) |
| OVH SAS (OVHcloud) — 2 rue Kellermann, 59100 Roubaix, France | Sending service e-mails (password reset, etc.) from `contact@iaaisafe.com` | E-mail address, message content | France, EU | "Personal data processing" annex to the OVHcloud terms (Art. 28 GDPR) |

### 5.4 Third-party services acting on their own behalf

- **Google, Apple and LinkedIn**: if the parent chooses to sign in with one of these providers, they are redirected to it;
  that provider applies its own cookies and its own privacy policy.
- **Apple and Google (App Store, Google Play)**: distribution of the application and, where applicable, in-app
  purchases, under their own rules and policies.

These companies act as **independent controllers** for the data they process in this context: they are not our
processors.

### 5.5 No sale of data

No personal data is sold, rented or transferred to third parties for commercial purposes.

### 5.6 Authorities

Data may be disclosed to the competent authorities upon lawful request, under the conditions laid down by law.
iaai safe does not itself alert the emergency services (Article 2).

---

## 6. Transfers outside the European Union

The servers are hosted by Scaleway SAS in France (Paris). The AI processor **Anthropic, PBC** is established in the
**United States**: the child's message is sent to it to produce the reply, without the name or e-mail address of the
child or the parent; Anthropic does not receive the child's identity. This transfer is governed by **Anthropic's data
processing addendum (DPA)**, which incorporates the **standard contractual clauses** adopted by the European
Commission (Art. 46 GDPR). Under Anthropic's commercial terms applicable to the API, the data sent **is not used to
train its models**.

**Stripe** (Stripe Payments Europe, Ltd.), which processes web payments, is established in Ireland (EU); it may transfer data to
the United States. This transfer is governed by the standard contractual clauses of the European Commission.

Transfers related to Google, Apple or LinkedIn sign-in and to the app stores are subject to those companies' own safeguards:
the EU–US Data Privacy Framework for Google and LinkedIn, and the European Commission's standard contractual clauses
for Apple.

---

## 7. How long do we keep the data?

| Category | Period |
|---|---|
| Child's conversations | **Not retained** by iaai safe |
| Message being processed (encrypted queue) | No later than 24 hours |
| Session history on the child's phone | Deleted at the end of the session (when the application is closed or the session time runs out) |
| Question and answer read by the extension on an AI website (linked computer) | **Not kept** (except the child's sentence in case of immediate danger, kept with the alert) |
| Pairing code | 10 minutes |
| Paired phones, token fingerprint, settings | Until the parent removes the phone or the account is deleted |
| Active parent account | Term of the contract |
| Inactive parent account | Deleted after 3 years without sign-in, following a warning e-mail sent 30 days beforehand |
| Data after deletion of the account by the parent | Erased within 30 days, except invoices and proofs |
| Subscription status (Stripe identifiers, dates, places and options) | Term of the contract; erased with the account |
| Payment notifications already processed | Erased with the account |
| Proof of acceptance of the Terms of Sale and of the request for immediate start | 5 years after the account ends |
| Fingerprint of the e-mail address (single free trial) | 5 years after the account is deleted |
| Alerts and advice | 12 months |
| Proof of acceptance of the terms and of consents | 5 years after the account ends |
| Invoices and billing data | 10 years (accounting obligation, Art. L.123-22 French Commercial Code) |
| Server technical logs | 6 months |
| Account activity log | 6 months (deleted with the account) |
| Exchanges with support | 3 years after the last exchange |
| Matomo statistics for the website | 13 months |
| Parent's session token in the browser | 7 days |

After these periods, data is deleted or anonymised.

---

## 8. How do we protect the data?

- Encrypted connections (HTTPS) between the application and our servers;
- passwords stored only in hashed form;
- the child's device token stored only as a fingerprint;
- messages encrypted in the queue, which is deleted no later than 24 hours afterwards;
- minimisation: no name or e-mail of the child, no retention of conversations;
- limited access rights (least privilege) and confidentiality obligations;
- record of processing activities (Art. 30 GDPR);
- alerts: the child's sentence is encrypted on our servers and readable only in the parent area;
- servers: firewall, administrative access by key only, automatic security updates;
- encrypted nightly backup of the database, kept for 7 days;
- passwords hashed with the argon2 algorithm.

**In the event of a personal data breach** likely to result in a risk to your rights and freedoms, we notify the CNIL
within 72 hours and, where required by law, we inform you without undue delay (Art. 33 and 34 GDPR).

---

## 9. Children

### 9.1 Legal framework

- The account is created by the **parent holding parental authority**, who consents on behalf of the child (Art. 8
  GDPR).
- In France, the age from which a minor may consent alone to the processing of their data for an online service is
  **15** (Art. 45 of the loi Informatique et Libertés). The parent creates the account for all their children:
  - for a child aged **8 to 14**, the parent's consent is sufficient;
  - **from the age of 15**, the teenager **also gives their own agreement**, on their phone, at the time of pairing,
    after an explanation in simple words. They may exercise their rights themselves (Article 10), in particular ask
    for the erasure of data concerning them, by writing to `dpo@iaaisafe.com`.
- The child is informed in words suited to their age (Art. 12 GDPR): see below.
- iaai safe's protection rules are being reviewed with the public authorities; the response sheets are validated by
  professionals.

### 9.2 For you, in simple words

> **What you should know about your data**
>
> - iaai safe is an app that lets you talk with an artificial intelligence. **It is a machine, not a person.**
> - **Your parents do not read your conversations.** Nobody at iaai safe reads them either.
> - **We do not keep your conversations.** Your message goes through our computers while the answer is being
>   prepared, protected by a secret code, and then it is deleted (at the latest after one day). Your conversations
>   from the session stay only on your phone, and they are deleted at the end of the session.
> - To answer you, your message is sent to a company that runs the artificial intelligence (Anthropic, in the United
>   States). **We do not give it your name or your e-mail address.** It does not use your messages to train its
>   artificial intelligence.
> - On a **linked computer** in your family, if you use an AI like ChatGPT, the iaai safe extension **reads your question and the answer** to check that they are not dangerous. **Nothing is kept and your parents see nothing**, except the sentence that shows you are in serious danger.
> - If you write something that shows you might be **in danger**, your parents receive an alert with advice to help
>   you. They do not see the whole conversation. Only if the danger is very serious can they see the sentence that
>   triggered the alert.
> - If you are in danger, the app gives you numbers to call (in France: **112** for emergencies, **119** for children
>   in danger, **3114** if you have dark thoughts). The app cannot call for help for you: call them yourself, or talk
>   to an adult you trust.
> - **No advertising**, ever. We do not sell anything about you.
> - If you are **15 or older**, we also ask for **your agreement**, on your phone, when it is linked to your parent's
>   phone. We explain everything to you first, in simple words.
> - You have rights: to know what we have about you, to have it corrected or deleted. Ask your parent, or write
>   yourself to `dpo@iaaisafe.com`. If you are 15 or older, you can ask us yourself to delete your data.

---

## 10. Your rights

In accordance with the GDPR (Chapter III), you have the following rights. For a minor child, they are exercised by
the parent holding parental authority; the child may also write to us directly. **From the age of 15**, the teenager
may exercise their rights themselves, in particular ask for the erasure of data concerning them.

- **Right of access** (Art. 15): find out whether data concerning you is processed and obtain a copy.
- **Right to rectification** (Art. 16): correct inaccurate data; most of it can be changed directly in the parent
  space.
- **Right to erasure** (Art. 17): request deletion of the data, subject to legal obligations (invoices for 10 years).
  The parent may also remove a paired phone at any time.
- **Right to restriction** (Art. 18): request that processing be temporarily suspended.
- **Right to object** (Art. 21): object to processing based on legitimate interest.
- **Right to data portability** (Art. 20): receive the data provided in a structured, machine-readable format: "Download my
  data" button in the "My account" section (JSON file).
- **Withdrawal of consent**: at any time, without affecting the lawfulness of prior processing. If the parent
  withdraws their consent to alerts, alerts stop; the app still directs the child to helplines.
- **Post-mortem instructions** (Art. 85 loi Informatique et Libertés): specify what should happen to your data after
  your death.
- **Complaint to the CNIL**: `www.cnil.fr` or 3 Place de Fontenoy, TSA 80715, 75334 Paris Cedex 07, France.

**How to exercise your rights:** write to the DPO at `dpo@iaaisafe.com` or by post to Snouki.fr SAS — DPO —
110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France. We may ask you to prove your identity or your status as holder of parental authority. We reply within
**1 month** (which may be extended by 2 months if the request is complex, with prior notice). The reply is **free of
charge**, unless the request is manifestly unfounded or excessive (Art. 12(5) GDPR).

---

## 11. Changes to this Policy

This Policy may change to reflect regulations, the application or our business. Any significant change is notified
to the parent by e-mail **at least 30 days before it takes effect**, with a summary of the changes; if they disagree,
they may delete their account before that date.

---

## 12. Language

This Policy is available in French, English, German, Spanish, Italian and Dutch. **In the event of any discrepancy
between versions, the French version prevails.**

---

## 13. Compliance table — mandatory information (Art. 13 GDPR)

| Requirement | Article |
|---|---|
| Identity of the controller | § 1 |
| DPO contact details | § 1 |
| Purposes and legal bases | § 4 |
| Recipients of the data | § 5 |
| Transfers outside the EU and safeguards | § 6 |
| Retention periods | § 7 |
| Data subjects' rights | § 10 |
| Right to lodge a complaint | § 10 |
| Automated decisions | § 4.1 |
| Information suited to children (Art. 12) | § 9.2 |

See also: **Terms of Use**, **Terms of Sale**, **Cookie Policy**, **Legal Notice**
(`https://iaaisafe.com/legal/en/<page>.html`).

---

## Appendix — Version history

| Version | Date | Changes |
|---|---|---|
| v1.0 | 02/12/2026 | Initial version |
| v1.1 | 04/12/2026 | Account activity log and read-only administration console (articles 3.8, 4, 5.1 and 7) |
| v1.2 | 04/12/2026 | Payment by Stripe on the web: data kept, billing address and VAT, proof of the order, single free trial and its reminders (articles 3.7, 4, 5.3 and 7); administration console: support actions (article 5.1) |
| v1.3 | 06/12/2026 | Computer extension: reading of the question and the answer on listed AI websites, nothing kept (articles 3.2, 3.10, 4, 7 and 9.2) |
| v1.4 | 06/12/2026 | Computer extension: list of AI websites updated every month, new AI blocked until the family allows it, name of these websites sent to the server to inform the parents (article 3.10) |
| v1.5 | 07/12/2026 | Computer extension: fingerprint of replaced answers kept in the browser, without the text, so that they are not displayed again from the website's history (article 3.10) |
| v1.6 | 07/12/2026 | MCP iaai business customers and training partners: data processed, file documents encrypted and read automatically on our server, human decision (articles 3.11 and 4) |

---

*For any question: `dpo@iaaisafe.com`.*
