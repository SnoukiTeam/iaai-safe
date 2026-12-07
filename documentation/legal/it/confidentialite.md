# Informativa sulla privacy — iaai safe Famille

**Versione:** 1.6
**In vigore:** dalla data di messa in servizio

> Ai sensi del Regolamento generale sulla protezione dei dati (UE) 2016/679 («GDPR») e della legge francese
> Informatique et Libertés n. 78-17 del 6 gennaio 1978 e successive modifiche, la presente Informativa descrive come i
> dati personali vengono raccolti, utilizzati, condivisi, conservati e protetti nell'applicazione iaai safe Famille (su App Store e Google Play: «iaaisafe») e
> sul sito di presentazione `https://iaaisafe.com`.
>
> iaai safe Famille consente ai bambini e ai ragazzi dagli 8 ai 16 anni di utilizzare un'intelligenza artificiale (IA)
> conversazionale in un ambiente protetto. Poiché questi dati riguardano minori, applichiamo una regola semplice:
> **raccogliere il meno possibile, non conservare nulla che non sia necessario, mai pubblicità.** Una versione della
> presente Informativa scritta per i ragazzi si trova all'articolo 9.

---

## 1. Chi è il titolare del trattamento?

**Titolare del trattamento:** Snouki.fr SAS, editore di iaai safe
**Sede legale:** 110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France
**Registro delle imprese (RCS):** Nanterre 882 650 062 (SIREN 882 650 062)
**Contatto del RPD (DPO):** `dpo@iaaisafe.com`
**Indirizzo postale del RPD:** Snouki.fr SAS — DPO — 110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France

**Autorità di controllo:** Commission nationale de l'informatique et des libertés (CNIL) — 3 Place de Fontenoy,
TSA 80715, 75334 Parigi Cedex 07, Francia — `www.cnil.fr`.

---

## 2. Come funziona iaai safe Famille, in breve

- Un'unica applicazione con due modalità: la **modalità genitore** e la **modalità bambino**.
- Il **genitore** (titolare della responsabilità genitoriale) crea un account con un indirizzo e-mail e una password,
  oppure accedendo con Google, Apple o LinkedIn.
- Il **telefono del bambino** viene collegato all'account del genitore tramite un **codice di abbinamento**
  (8 caratteri, valido 10 minuti) che il genitore approva.
- Dal proprio spazio il genitore imposta la durata delle sessioni e le ore di quiete.
- **I genitori non leggono mai le conversazioni del bambino.** Ricevono avvisi (punti di attenzione) e consigli.
  **Unica eccezione:** in caso di pericolo grave, la frase che ha fatto scattare l'avviso può essere mostrata al
  genitore.
- iaai safe Famille **non è un dispositivo medico**. Rileva segnali, non malattie, e non sostituisce un medico, uno
  psicologo né i servizi di emergenza. In caso di pericolo, indirizza il bambino verso i numeri di aiuto del paese
  (ad esempio in Francia: 112, 119, 3114); **non avvisa essa stessa i soccorsi.**

---

## 3. Quali dati trattiamo?

### 3.1 Account del genitore

- Indirizzo e-mail, nome, lingua scelta;
- password, **conservata esclusivamente in forma di hash** (mai in chiaro);
- data di accettazione delle Condizioni d'uso e della presente Informativa;
- numero di telefono (facoltativo, per gli SMS);
- in caso di accesso con Google, Apple o LinkedIn: l'identificativo dell'account presso tale fornitore, nonché l'indirizzo
  e-mail e il nome che ci trasmette.

### 3.2 Famiglia e impostazioni

- Telefoni abbinati: nome attribuito al telefono dal genitore (ad esempio «Telefono di Lea»), piattaforma (iOS,
  Android, web, computer), date di utilizzo;
- impostazioni: durata delle sessioni, ore di quiete, fuso orario.

### 3.3 Telefono del bambino

- Il telefono del bambino è riconosciuto tramite un **token del dispositivo**. Il nostro server ne conserva **solo
  un'impronta (hash)**, che non consente di ricostruire il token.
- **Non chiediamo il cognome, l'indirizzo e-mail, il numero di telefono né la foto del bambino.**

### 3.4 Conversazioni del bambino con l'IA

- **iaai safe non conserva le conversazioni.**
- Durante il trattamento di un messaggio, questo transita **cifrato** in una coda di attesa sui server ospitati presso
  Scaleway SAS in Francia (Parigi). Tale coda viene **cancellata al più tardi 24 ore** dopo il trattamento.
- La cronologia di una sessione resta nella memoria dell'applicazione, **sul telefono del bambino**, e viene
  **cancellata alla fine della sessione** (alla chiusura dell'applicazione o allo scadere del tempo di sessione).
- Il messaggio è trasmesso al responsabile del trattamento per l'IA (articolo 5) **senza il nome né l'indirizzo
  e-mail del bambino o del genitore**.

### 3.5 Avvisi e consigli al genitore

- Quando un messaggio del bambino presenta un segnale di rischio, al genitore viene inviato un **avviso** con
  consigli (raccomandazioni). L'avviso non contiene la conversazione.
- **Solo in caso di pericolo grave**, l'avviso può contenere **la frase** che lo ha fatto scattare.
- Durata di conservazione degli avvisi e dei consigli: **12 mesi**.

### 3.6 Categorie particolari di dati (art. 9 GDPR)

iaai safe non mira a raccogliere dati sensibili. Tuttavia un segnale di allerta può, per sua natura, **rivelare
un'informazione sensibile** sul bambino (salute, violenze subite…). Questo trattamento è **strettamente limitato alla
protezione del bambino**: informare il genitore e indirizzare il bambino verso un aiuto adeguato. Non è utilizzato
per nessun'altra finalità.

- **Base giuridica:** il **consenso esplicito del genitore** titolare della responsabilità genitoriale, raccolto
  all'iscrizione (art. 6, par. 1, lett. a, e art. 9, par. 2, lett. a, GDPR) e, in caso di pericolo grave per il
  bambino, la **salvaguardia dei suoi interessi vitali** (art. 6, par. 1, lett. d, e art. 9, par. 2, lett. c, GDPR).
- **Revoca del consenso:** il genitore può revocare questo consenso in qualsiasi momento dal suo spazio
  (sezione «Avvisi») o scrivendo a `dpo@iaaisafe.com`. Gli avvisi al genitore si interrompono; l'orientamento del bambino verso i numeri di aiuto resta
  attivo.
- **Valutazione d'impatto (DPIA, art. 35 GDPR):** prima della messa in servizio è stata svolta una valutazione
  d'impatto sulla protezione dei dati, perché il servizio riguarda minori e si basa su una tecnologia innovativa. Viene
  aggiornata a ogni evoluzione del servizio.

### 3.7 Dati di pagamento

- Abbonamento e opzioni pagati sul web: trattati da Stripe (Stripe Payments Europe, Ltd., Dublino, Irlanda — certificato PCI-DSS livello 1). Il genitore inserisce
  i dati della carta e l'indirizzo di fatturazione **direttamente sulla pagina di pagamento di Stripe**: Snouki.fr SAS
  non riceve mai il numero della carta. Stripe utilizza l'indirizzo di fatturazione (in particolare il Paese) per
  calcolare l'IVA del Paese di residenza e indicarla sulla fattura.
- Conserviamo soltanto: l'identificativo cliente e l'identificativo di abbonamento attribuiti da Stripe, lo stato
  dell'abbonamento (prova, attivo, disdetto, non pagato), le date di fine prova e di fine periodo, il numero di posti e
  di opzioni, e l'elenco delle notifiche di pagamento già trattate (identificativo e data). Le fatture sono tenute da
  Stripe e il genitore può consultarle dal pulsante «Gestire il mio abbonamento (carta, fatture)».
- Prova dell'accettazione delle CGV e della richiesta di inizio immediato del servizio (data), raccolta al momento
  dell'ordine.
- **Prova unica**: alla cancellazione di un account conserviamo un'**impronta** (hash) dell'indirizzo e-mail e la data
  della prova, affinché uno stesso indirizzo non possa ricominciare una prova gratuita. Questa impronta non permette di
  risalire all'indirizzo.
- Le applicazioni iOS e Android per ora non vendono nulla. Quando vi sarà offerto l'acquisto in-app, il pagamento sarà
  gestito da Apple o Google secondo le loro regole; riceveremo solo le informazioni necessarie ad attivare
  l'abbonamento (identificativo della transazione, prodotto acquistato, date di acquisto e di scadenza, stato del
  rinnovo), mai i suoi dati bancari né la sua identità presso Apple o Google.

### 3.8 Dati tecnici

- Registri tecnici del server (indirizzo IP, data e ora delle richieste) necessari alla sicurezza e al corretto
  funzionamento del servizio, conservati al massimo **6 mesi**: indirizzo IP, data e ora, indirizzo richiesto e codice di
  risposta, mai il contenuto di un messaggio.
- Sul sito di presentazione `iaaisafe.com`: statistiche di visita tramite **Matomo ospitato da Snouki, senza cookie**,
  con indirizzi IP anonimizzati e rispetto dell'impostazione «Do Not Track» del browser.
- **Registro delle attività dell'account**: data e tipo di ogni azione importante sull'account (iscrizione, accesso e
  relativa modalità, abbinamento o rimozione di un dispositivo, impostazioni modificate, consenso dato o revocato,
  allerta inviata, esportazione, eliminazione), sotto forma di codici, **senza contenuto, senza testo libero e senza
  indirizzo IP**, conservato **6 mesi**. Serve alla sicurezza dell'account e all'assistenza; il genitore lo ritrova
  nell'esportazione dei suoi dati.

### 3.9 Ciò che non raccogliamo mai

- Nessun cookie pubblicitario o di misurazione dell'audience nell'applicazione;
- nessun identificativo pubblicitario (IDFA, ID pubblicità Android);
- nessuna geolocalizzazione, nessun accesso a contatti, fotocamera o microfono del bambino.

Il dettaglio della memorizzazione nel browser è riportato nella **Cookie policy**.

### 3.10 Estensione per computer (browser)

- L'estensione iaai safe per il browser del computer (Chrome, Edge) agisce solo sui **siti di IA dell'elenco pubblicato da iaai safe** (ad esempio ChatGPT, Perplexity, Mistral). Non legge nessun'altra pagina e non raccoglie la cronologia di navigazione.
- **Su un computer abbinato alla famiglia** (con il codice dato dal genitore), sui siti dell'elenco che sa controllare, l'estensione **legge la domanda scritta dal bambino e la risposta dell'IA per verificarle** con il nostro server: una domanda pericolosa non viene inviata al sito e iaai safe risponde al suo posto; una risposta problematica viene sostituita da una versione corretta. Per questa verifica, la domanda e la risposta possono essere trasmesse al nostro responsabile del trattamento per l'IA (articolo 5.3), **senza nome né indirizzo e-mail**.
- **Non viene conservato nulla**: né l'estensione né il nostro server conservano la domanda o la risposta, e **non vengono mai mostrate ai genitori**. Unica eccezione, come nell'assistente iaai safe: in caso di pericolo immediato, la frase del bambino che ha fatto scattare l'avviso (articolo 3.5).
- Come nell'assistente, si applicano la durata delle sessioni, le ore di quiete e il numero di messaggi del giorno; si tengono solo contatori senza contenuto.
- **Su un computer non abbinato**, o su un sito dell'elenco che l'estensione non sa controllare, non legge nulla: rimanda il bambino all'assistente iaai safe.
- Nel browser, l'estensione conserva solo il token del computer, l'elenco dei siti e, per ogni risposta che ha sostituito, un'**impronta**: un codice di 64 bit calcolato a partire dall'inizio della risposta, che non permette di ricostruire il testo. Serve a evitare che una risposta sostituita, rimasta nella cronologia del sito di IA, venga mostrata di nuovo così com'era quando il bambino riapre la conversazione. Queste impronte non lasciano il computer (non vengono inviate né al nostro server né ai genitori); l'estensione ne conserva al massimo 500 e vengono cancellate quando l'estensione viene disinstallata.
- **L'elenco dei siti di IA viene aggiornato ogni mese.** Un'IA aggiunta di recente viene **bloccata** dall'estensione finché la famiglia non ha autorizzato iaai safe a sorvegliarla (pulsante «Autorizza» dell'estensione). Nel frattempo, l'estensione comunica al nostro server il **nome (dominio) di questi siti**, e nient'altro, per avvisare i genitori nel loro spazio.
- Il sito di IA riceve la domanda che il bambino vi scrive, come senza l'estensione; la tratta sotto la propria responsabilità, secondo la propria informativa sulla privacy.

### 3.11 Clienti professionali e partner di formazione dell'MCP iaai

La presente Informativa riguarda anche l'offerta professionale **MCP iaai** (condizioni generali di vendita professionali e contratto di licenza).

- **Clienti professionali**: nome e indirizzo e-mail del referente, società, partita IVA, paese e organico, indirizzo di fatturazione (presso Stripe), ordine e licenze, postazioni attivate e accessi all'area clienti (data, senza contenuto). Il pagamento è gestito da Stripe (articolo 3.7).
- **Partner di formazione** (organismi e formatori indipendenti che accompagnano e formano i clienti): nome della struttura, numero SIREN, referente, numero di dichiarazione di attività e numero Qualiopi se presente, percentuale di commissione, e i **documenti del loro fascicolo**: visura Kbis, attestato di assicurazione di responsabilità civile professionale, attestato di dichiarazione di attività, certificato Qualiopi, certificato di formatore, allegato di indipendenza e contratto firmato.
- I documenti sono caricati dal partner stesso, tramite un link personale valido 30 giorni (oppure inviati a Snouki.fr SAS, che li carica per suo conto). Sono **cifrati** sui nostri server in Francia e mai pubblicati. Per aiutare a verificarli, il loro testo viene **letto automaticamente sul nostro server** (riconoscimento dei caratteri), senza servizi esterni né IA: date di validità, numero SIREN, nome. **Ogni documento viene poi accettato o rifiutato da una persona** di Snouki.fr SAS; la lettura automatica non decide nulla.
- Un'e-mail avvisa il partner 30 giorni prima della scadenza di un documento datato (assicurazione, Qualiopi). Sul sito sono mostrati solo il nome, la presentazione, il sito e il logo di un partner il cui fascicolo è completo e convalidato.

---

## 4. Perché trattiamo questi dati? Tabella dei trattamenti

| Trattamento | Finalità | Dati | Base giuridica | Durata di conservazione |
|---|---|---|---|---|
| Account del genitore | Creare e gestire l'account, consentire l'accesso | E-mail, nome, lingua, password in hash, identificativo Google/Apple/LinkedIn se del caso | Esecuzione del contratto (art. 6, par. 1, lett. b) | Durata del contratto; account inattivo: cancellato dopo 3 anni senza accesso, previo invio di un'e-mail di avvertimento 30 giorni prima; dopo la cancellazione dell'account da parte del genitore: dati cancellati entro 30 giorni (tranne le fatture) |
| Prova di accettazione delle condizioni e dei consensi | Dimostrare l'accettazione delle Condizioni e dell'Informativa e i consensi prestati | Data, versione accettata, consenso del genitore, assenso dell'adolescente di 15 anni o più | Obbligo legale e legittimo interesse (art. 6, par. 1, lett. c e f) | 5 anni dopo la fine dell'account |
| Abbinamento e impostazioni | Collegare il telefono del bambino, applicare durata delle sessioni e ore di quiete | Codice di abbinamento, nome del telefono, piattaforma, date di utilizzo, impronta del token del dispositivo, impostazioni, fuso orario | Esecuzione del contratto concluso con il genitore (art. 6, par. 1, lett. b) | Codice di abbinamento: 10 minuti; telefono e impostazioni: fino alla rimozione del telefono o alla cancellazione dell'account |
| Risposte dell'IA al bambino | Produrre una risposta adatta all'età e alle regole di tono | Messaggio del bambino (senza nome né e-mail) | Esecuzione del contratto concluso con il genitore (art. 6, par. 1, lett. b) | Non conservato da iaai safe; coda cifrata cancellata al più tardi 24 h dopo; cronologia della sessione sul telefono del bambino: cancellata alla fine della sessione |
| Verifica sui siti di IA (estensione, computer abbinato) | Verificare la domanda del bambino e la risposta di un'IA dell'elenco, sostituirla se necessario, orientare verso un aiuto | Domanda del bambino e risposta dell'IA (senza nome né e-mail), nome del sito | Esecuzione del contratto concluso con il genitore (art. 6, par. 1, lett. b) | Non conservate; in caso di pericolo immediato, la frase del bambino è conservata con l'avviso (12 mesi) |
| Avvisi e consigli al genitore | Proteggere il bambino: segnalare un punto di attenzione, indirizzare verso un aiuto | Tipo di segnale, data, consigli; in caso di pericolo grave, la frase che lo ha fatto scattare | Consenso esplicito del genitore, raccolto all'iscrizione (art. 6, par. 1, lett. a, e art. 9, par. 2, lett. a); in caso di pericolo grave, salvaguardia degli interessi vitali del bambino (art. 6, par. 1, lett. d, e art. 9, par. 2, lett. c); DPIA svolta prima della messa in servizio (art. 35) | 12 mesi |
| Fatturazione e pagamento | Incassare l'abbonamento e le opzioni, calcolare l'IVA, tenere la contabilità | Piano, posti e opzioni, stato e date dell'abbonamento, identificativi cliente e abbonamento Stripe, indirizzo di fatturazione (presso Stripe), fatture | Esecuzione del contratto e obbligo legale (art. 6, par. 1, lett. b e c) | Stato dell'abbonamento: durata del contratto; fatture e dati di fatturazione: 10 anni (art. L.123-22 Codice di commercio francese) |
| Prova dell'ordine | Dimostrare l'accettazione delle CGV e la richiesta di inizio immediato del servizio (diritto di recesso) | Data dell'accettazione | Obbligo legale e legittimo interesse (art. 6, par. 1, lett. c e f) | 5 anni dopo la fine dell'account |
| Prova gratuita unica | Evitare che uno stesso indirizzo concateni più prove gratuite | Impronta (hash) dell'indirizzo e-mail, data | Legittimo interesse (art. 6, par. 1, lett. f) | 5 anni dopo la cancellazione dell'account |
| Promemoria di fine prova | Avvisare il genitore 3 giorni prima della fine della prova gratuita, e poi il giorno in cui termina | Indirizzo e-mail, nome, lingua, data di fine prova | Esecuzione del contratto (art. 6, par. 1, lett. b) | Durante la prova (data di invio conservata con l'abbonamento) |
| Assistenza | Rispondere alle domande del genitore | Scambi con l'assistenza | Esecuzione del contratto (art. 6, par. 1, lett. b) | 3 anni dopo l'ultimo scambio |
| Sicurezza del servizio | Prevenire abusi e intrusioni, garantire il funzionamento | Registri tecnici | Legittimo interesse (art. 6, par. 1, lett. f) | 6 mesi |
| Registro delle attività e assistenza | Proteggere gli account, rispondere al genitore, controllare gli accessi interni | Data e codice dell'azione (iscrizione, accesso, abbinamento, impostazioni modificate, allerta inviata…), senza contenuto né indirizzo IP | Legittimo interesse (art. 6, par. 1, lett. f) | 6 mesi |
| Statistiche del sito `iaaisafe.com` | Misurare l'affluenza al sito di presentazione | Dati di visita anonimizzati (Matomo, senza cookie) | Legittimo interesse (art. 6, par. 1, lett. f), nell'ambito dell'esenzione dal consenso ammessa dalla CNIL | 13 mesi |
| Clienti professionali dell'MCP iaai | Gestire ordini, licenze, fatture, l'area clienti e l'assistenza | Referente, società, partita IVA, paese, organico, ordine, licenze, postazioni, accessi all'area clienti | Esecuzione del contratto e obbligo legale (art. 6.1.b e c) | Durata del rapporto commerciale; fatture: 10 anni |
| Fascicolo dei partner di formazione | Verificare esistenza, assicurazione, qualifica e indipendenza dei partner prima di presentarli | Identità della struttura, SIREN, referente, numeri di dichiarazione e Qualiopi, documenti del fascicolo e loro testo letto automaticamente, decisioni | Esecuzione del contratto di partnership e interesse legittimo (art. 6.1.b e f) | Durata della partnership, poi 5 anni (prescrizione); documento ritirato prima della convalida: cancellato subito |
| Risposta alle autorità | Rispondere a una richiesta legittima | Solo i dati richiesti | Obbligo legale (art. 6, par. 1, lett. c) | Durata del procedimento |

**Nessuna pubblicità, nessuna profilazione commerciale, nessuna rivendita.** I dati delle famiglie non sono mai
utilizzati per proporre pubblicità, né al bambino né al genitore.

### 4.1 Decisioni automatizzate (art. 22 GDPR)

Il rilevamento di un segnale in un messaggio è effettuato in modo automatizzato. Non produce **alcuna decisione che
produca effetti giuridici** sul bambino o sul genitore né che **incida in modo significativo** su di loro: fornisce al
genitore un punto di attenzione e dei consigli, ed **è il genitore a decidere** come procedere. Non costituisce quindi
una decisione basata unicamente sul trattamento automatizzato ai sensi dell'art. 22 GDPR.

---

## 5. Chi ha accesso ai dati?

### 5.1 Destinatari interni

Il personale autorizzato di Snouki.fr SAS (assistenza, tecnica, sicurezza, contabilità), secondo il principio della
«necessità di conoscere» e vincolato alla riservatezza. **Nessuno in Snouki.fr SAS legge le conversazioni dei
bambini, che non vengono conservate.**

L'accesso interno agli account avviene tramite una **console di amministrazione**, riservata a un unico
account e protetta da password; ogni consultazione e ogni azione vengono registrate. Mostra l'indirizzo, il nome e la lingua
del genitore, le date di iscrizione e di accesso, il numero di figli e di dispositivi abbinati e il registro delle
attività; **non mostra né le conversazioni, né la frase o la natura di un'allerta, né il nome dei figli**, e non consente
di agire al posto del genitore. L'assistenza può soltanto disattivare o riattivare un account, regalare l'abbonamento o
prolungare la prova, e reinviare all'indirizzo del genitore il link per scegliere una nuova password (senza mai vedere
quella password); queste azioni compaiono nell'esportazione dei suoi dati.

### 5.2 I genitori

Il genitore vede le impostazioni, i telefoni abbinati, gli avvisi e i consigli. **Non vede le conversazioni**, salvo
la frase che ha fatto scattare l'avviso in caso di pericolo grave (articolo 3.5).

### 5.3 Responsabili del trattamento (art. 28 GDPR)

| Responsabile | Ruolo | Dati trattati | Ubicazione | Garanzie |
|---|---|---|---|---|
| Scaleway SAS — 8, rue de la Ville l'Évêque, 75008 Paris, France | Hosting dei server | Tutti i dati del servizio | Francia (Parigi), UE | Accordo sul trattamento dei dati (art. 28 GDPR) di Scaleway; data center certificati ISO/IEC 27001 |
| Anthropic, PBC (modello di IA Claude) | Produrre le risposte dell'IA | Messaggio del bambino, senza nome né e-mail del bambino o del genitore; Anthropic non riceve l'identità del bambino | Stati Uniti | Accordo sul trattamento dei dati (DPA) di Anthropic che integra le clausole contrattuali tipo della Commissione europea (art. 46 GDPR); secondo le condizioni commerciali di Anthropic applicabili all'API, i dati inviati non sono utilizzati per addestrare i suoi modelli |
| Stripe (Stripe Payments Europe, Ltd., Dublino, Irlanda — certificato PCI-DSS livello 1) | Pagamento degli abbonamenti web, calcolo dell'IVA, fatture, portale di gestione dell'abbonamento | Indirizzo e-mail del genitore, dati della carta, indirizzo di fatturazione, abbonamento scelto; nessun dato del bambino | Irlanda (UE); Stripe può trasferire dati negli Stati Uniti | Clausole contrattuali tipo della Commissione europea. Per la prevenzione delle frodi e i propri obblighi legali, Stripe agisce come titolare autonomo del trattamento |
| Prelude (prelude.so) | Invio di SMS al genitore (ad esempio codici di verifica o avvisi), se il genitore fornisce un numero di telefono | Numero di telefono del genitore e messaggio di avviso neutro (né l'argomento né la frase del bambino) | Francia, UE | Contratto di trattamento dei dati (art. 28 GDPR) |
| OVH SAS (OVHcloud) — 2 rue Kellermann, 59100 Roubaix, France | Invio delle e-mail di servizio (reimpostazione della password, ecc.) da `contact@iaaisafe.com` | Indirizzo e-mail, contenuto del messaggio | Francia, UE | Allegato «Trattamento dei dati personali» delle condizioni di OVHcloud (art. 28 GDPR) |

### 5.4 Servizi di terzi che agiscono per proprio conto

- **Google, Apple e LinkedIn**: se il genitore sceglie di accedere tramite uno di questi fornitori, viene reindirizzato
  presso di esso; tale fornitore applica i propri cookie e la propria informativa sulla privacy.
- **Apple e Google (App Store, Google Play)**: distribuzione dell'applicazione e, se del caso, acquisti in-app,
  secondo le loro regole e politiche.

Queste società agiscono in qualità di **titolari autonomi del trattamento** per i dati che trattano in tale ambito:
non sono nostri responsabili del trattamento.

### 5.5 Nessuna vendita di dati

Nessun dato personale viene venduto, noleggiato o ceduto a terzi a fini commerciali.

### 5.6 Autorità

I dati possono essere comunicati alle autorità competenti su richiesta legittima, alle condizioni previste dalla
legge. iaai safe non avvisa essa stessa i soccorsi (articolo 2).

---

## 6. Trasferimenti al di fuori dell'Unione europea

I server sono ospitati presso Scaleway SAS in Francia (Parigi). Il responsabile per l'IA **Anthropic, PBC** ha sede
negli **Stati Uniti**: il messaggio del bambino gli viene trasmesso per produrre la risposta, senza il nome né
l'indirizzo e-mail del bambino o del genitore; Anthropic non riceve l'identità del bambino. Tale trasferimento è
disciplinato dall'**accordo sul trattamento dei dati (DPA) di Anthropic**, che integra le **clausole contrattuali
tipo** adottate dalla Commissione europea (art. 46 GDPR). Secondo le condizioni commerciali di Anthropic applicabili
all'API, i dati inviati **non sono utilizzati per addestrare i suoi modelli**.

Il fornitore di pagamento **Stripe** (Stripe Payments Europe, Ltd.) ha sede in Irlanda (UE); può trasferire dati negli
Stati Uniti. Tale trasferimento è disciplinato dalle clausole contrattuali tipo della Commissione europea.

I trasferimenti legati all'accesso con Google, Apple o LinkedIn e agli store di applicazioni sono soggetti alle garanzie
proprie di tali società: quadro UE-USA per la protezione dei dati (Data Privacy Framework) per Google e LinkedIn,
clausole contrattuali tipo della Commissione europea per Apple.

---

## 7. Per quanto tempo conserviamo i dati?

| Categoria | Durata |
|---|---|
| Conversazioni del bambino | **Non conservate** da iaai safe |
| Messaggio in fase di trattamento (coda cifrata) | Al massimo 24 ore |
| Cronologia della sessione sul telefono del bambino | Cancellata alla fine della sessione (alla chiusura dell'applicazione o allo scadere del tempo di sessione) |
| Domanda e risposta lette dall'estensione su un sito di IA (computer abbinato) | **Non conservate** (salvo la frase del bambino in caso di pericolo immediato, conservata con l'avviso) |
| Codice di abbinamento | 10 minuti |
| Telefoni abbinati, impronta del token, impostazioni | Fino alla rimozione del telefono da parte del genitore o alla cancellazione dell'account |
| Account del genitore attivo | Durata del contratto |
| Account del genitore inattivo | Cancellato dopo 3 anni senza accesso, previo invio di un'e-mail di avvertimento 30 giorni prima |
| Dati dopo la cancellazione dell'account da parte del genitore | Cancellati entro 30 giorni, tranne le fatture e le prove |
| Stato dell'abbonamento (identificativi Stripe, date, posti e opzioni) | Durata del contratto; cancellato con l'account |
| Notifiche di pagamento già trattate | Cancellate con l'account |
| Prova dell'accettazione delle CGV e della richiesta di inizio immediato | 5 anni dopo la fine dell'account |
| Impronta dell'indirizzo e-mail (prova gratuita unica) | 5 anni dopo la cancellazione dell'account |
| Avvisi e consigli | 12 mesi |
| Prova di accettazione delle condizioni e dei consensi | 5 anni dopo la fine dell'account |
| Fatture e dati di fatturazione | 10 anni (obbligo contabile, art. L.123-22 Codice di commercio francese) |
| Registri tecnici del server | 6 mesi |
| Registro delle attività dell'account | 6 mesi (eliminato con l'account) |
| Scambi con l'assistenza | 3 anni dopo l'ultimo scambio |
| Statistiche Matomo del sito | 13 mesi |
| Token di sessione del genitore nel browser | 7 giorni |

Trascorsi tali periodi, i dati vengono cancellati o anonimizzati.

---

## 8. Come proteggiamo i dati?

- Connessioni cifrate (HTTPS) tra l'applicazione e i nostri server;
- password conservate esclusivamente in forma di hash;
- token del dispositivo del bambino conservato esclusivamente sotto forma di impronta;
- messaggi cifrati nella coda di attesa, cancellata al più tardi 24 ore dopo;
- minimizzazione: nessun nome né e-mail del bambino, nessuna conservazione delle conversazioni;
- autorizzazioni limitate (privilegio minimo) e obbligo di riservatezza;
- registro delle attività di trattamento (art. 30 GDPR);
- avvisi: frase del bambino cifrata sui nostri server, leggibile solo nell'area genitore;
- server: firewall, accesso di amministrazione solo tramite chiave, aggiornamenti di sicurezza automatici;
- backup cifrato del database ogni notte, conservato 7 giorni;
- password sottoposte a hash con l'algoritmo argon2.

**In caso di violazione dei dati personali** suscettibile di presentare un rischio per i Suoi diritti e le Sue
libertà, la notifichiamo alla CNIL entro 72 ore e, quando la legge lo richiede, La informiamo senza ingiustificato
ritardo (artt. 33 e 34 GDPR).

---

## 9. I bambini e i ragazzi

### 9.1 Quadro giuridico

- L'account è creato dal **genitore titolare della responsabilità genitoriale**, che presta il consenso per il
  bambino (art. 8 GDPR).
- In Francia, l'età a partire dalla quale un minore può acconsentire da solo al trattamento dei propri dati per un
  servizio online è di **15 anni** (art. 45 della loi Informatique et Libertés). Il genitore crea l'account per tutti
  i suoi figli:
  - per un bambino **da 8 a 14 anni**, basta il consenso del genitore;
  - **a partire dai 15 anni**, l'adolescente **dà anche il proprio assenso**, sul suo telefono, al momento
    dell'abbinamento, dopo una spiegazione con parole semplici. Può esercitare personalmente i propri diritti
    (articolo 10), in particolare chiedere la cancellazione dei dati che lo riguardano, scrivendo a
    `dpo@iaaisafe.com`.
- Il bambino viene informato con parole adatte alla sua età (art. 12 GDPR): vedi sotto.
- Le regole di protezione di iaai safe sono in corso di convalida con le autorità pubbliche; le schede di risposta
  sono convalidate da professionisti.

### 9.2 Per te, con parole semplici

> **Cosa devi sapere sui tuoi dati**
>
> - iaai safe è un'app che ti permette di parlare con un'intelligenza artificiale. **È una macchina, non una
>   persona.**
> - **I tuoi genitori non leggono le tue conversazioni.** Nemmeno nessuno di iaai safe le legge.
> - **Non conserviamo le tue conversazioni.** Il tuo messaggio passa dai nostri computer il tempo di preparare la
>   risposta, protetto da un codice segreto, poi viene cancellato (al massimo dopo un giorno). Le conversazioni della
>   sessione restano solo sul tuo telefono, e vengono cancellate alla fine della sessione.
> - Per risponderti, il tuo messaggio viene inviato a un'azienda che fa funzionare l'intelligenza artificiale
>   (Anthropic, negli Stati Uniti). **Non le diamo né il tuo nome né la tua e-mail.** Quell'azienda non usa i tuoi
>   messaggi per addestrare la sua intelligenza artificiale.
> - Su un **computer abbinato** alla tua famiglia, se usi un'IA come ChatGPT, l'estensione iaai safe **legge la tua domanda e la risposta** per verificare che non siano pericolose. **Non viene conservato nulla e i tuoi genitori non vedono niente**, tranne la frase che mostra che sei in grave pericolo.
> - Se scrivi qualcosa che mostra che potresti essere **in pericolo**, i tuoi genitori ricevono un avviso con dei
>   consigli per aiutarti. Non vedono tutta la conversazione. Solo se il pericolo è molto grave possono vedere la
>   frase che ha fatto scattare l'avviso.
> - Se sei in pericolo, l'app ti dà dei numeri da chiamare (in Francia: **112** per le emergenze, **119** per i
>   bambini in pericolo, **3114** se hai pensieri molto tristi). L'app non può chiamare aiuto al posto tuo: chiamali
>   tu, oppure parla con un adulto di cui ti fidi.
> - **Niente pubblicità**, mai. Non vendiamo niente che ti riguarda.
> - Se hai **15 anni o più**, chiediamo anche **il tuo assenso**, sul tuo telefono, quando viene collegato a quello del
>   tuo genitore. Prima ti spieghiamo tutto con parole semplici.
> - Hai dei diritti: sapere cosa abbiamo su di te, farlo correggere o cancellare. Chiedi a un tuo genitore, oppure
>   scrivi tu stesso a `dpo@iaaisafe.com`. Se hai 15 anni o più, puoi chiedere tu stesso di cancellare i tuoi dati.

---

## 10. I Suoi diritti

Ai sensi del GDPR (capo III), Lei dispone dei seguenti diritti. Per un figlio minorenne, sono esercitati dal genitore
titolare della responsabilità genitoriale; il bambino può anche scriverci direttamente. **A partire dai 15 anni**,
l'adolescente può esercitare personalmente i propri diritti, in particolare chiedere la cancellazione dei dati che lo
riguardano.

- **Diritto di accesso** (art. 15): sapere se sono trattati dati che La riguardano e ottenerne una copia.
- **Diritto di rettifica** (art. 16): correggere dati inesatti; la maggior parte si modifica direttamente nello
  spazio genitore.
- **Diritto alla cancellazione** (art. 17): chiedere la cancellazione dei dati, fatti salvi gli obblighi di legge
  (fatture per 10 anni). Il genitore può inoltre rimuovere in qualsiasi momento un telefono abbinato.
- **Diritto di limitazione** (art. 18): chiedere la sospensione temporanea di un trattamento.
- **Diritto di opposizione** (art. 21): opporsi a un trattamento basato sul legittimo interesse.
- **Diritto alla portabilità** (art. 20): ricevere i dati forniti in un formato strutturato e leggibile da
  dispositivo automatico: pulsante «Scarica i miei dati» della sezione «Il mio account» (file JSON).
- **Revoca del consenso**: in qualsiasi momento, senza pregiudicare la liceità del trattamento precedente. Se il
  genitore revoca il consenso agli avvisi, questi si interrompono; l'orientamento del bambino verso i numeri di aiuto
  resta attivo.
- **Disposizioni post mortem** (art. 85 loi Informatique et Libertés): indicare la sorte dei Suoi dati dopo il Suo
  decesso.
- **Reclamo alla CNIL**: `www.cnil.fr` o 3 Place de Fontenoy, TSA 80715, 75334 Parigi Cedex 07, Francia.

**Come esercitare i Suoi diritti:** scriva al RPD all'indirizzo `dpo@iaaisafe.com` o per posta a Snouki.fr SAS —
DPO — 110, avenue Jean-Baptiste Clément, 92100 Boulogne-Billancourt, France. Potremmo chiederLe di comprovare la Sua identità o la Sua qualità di titolare della responsabilità
genitoriale. Rispondiamo entro **1 mese** (prorogabile di 2 mesi in caso di complessità, previa comunicazione). La
risposta è **gratuita**, salvo richieste manifestamente infondate o eccessive (art. 12, par. 5, GDPR).

---

## 11. Modifiche della presente Informativa

La presente Informativa può evolvere per seguire la normativa, l'applicazione o la nostra attività. Ogni modifica
rilevante è notificata al genitore via e-mail **almeno 30 giorni prima della sua entrata in vigore**, con un
riepilogo delle modifiche; in caso di disaccordo, può cancellare il proprio account prima di tale data.

---

## 12. Lingua

La presente Informativa è disponibile in francese, inglese, tedesco, spagnolo, italiano e olandese. **In caso di
discrepanza tra le versioni, prevale la versione francese.**

---

## 13. Tabella di conformità — informazioni obbligatorie (art. 13 GDPR)

| Requisito | Articolo |
|---|---|
| Identità del titolare del trattamento | § 1 |
| Dati di contatto del RPD | § 1 |
| Finalità e basi giuridiche | § 4 |
| Destinatari dei dati | § 5 |
| Trasferimenti al di fuori dell'UE e garanzie | § 6 |
| Durate di conservazione | § 7 |
| Diritti degli interessati | § 10 |
| Diritto di proporre reclamo | § 10 |
| Decisioni automatizzate | § 4.1 |
| Informazione adatta ai minori (art. 12) | § 9.2 |

Vedere anche: **Condizioni d'uso**, **Condizioni generali di vendita**, **Cookie policy**, **Note legali**
(`https://iaaisafe.com/legal/it/<page>.html`).

---

## Allegato — Cronologia delle versioni

| Versione | Data | Modifiche |
|---|---|---|
| v1.0 | 02/12/2026 | Versione iniziale |
| v1.1 | 04/12/2026 | Registro delle attività dell'account e console di amministrazione in sola lettura (articoli 3.8, 4, 5.1 e 7) |
| v1.2 | 04/12/2026 | Pagamento tramite Stripe sul web: dati conservati, indirizzo di fatturazione e IVA, prova dell'ordine, prova gratuita unica e relativi promemoria (articoli 3.7, 4, 5.3 e 7); console di amministrazione: azioni di supporto (articolo 5.1) |
| v1.3 | 06/12/2026 | Estensione per computer: lettura della domanda e della risposta sui siti di IA dell'elenco, senza conservazione (articoli 3.2, 3.10, 4, 7 e 9.2) |
| v1.4 | 06/12/2026 | Estensione per computer: elenco dei siti di IA aggiornato ogni mese, nuova IA bloccata fino all'autorizzazione della famiglia, nome di questi siti inviato al server per avvisare i genitori (articolo 3.10) |
| v1.5 | 07/12/2026 | Estensione per computer: impronta delle risposte sostituite conservata nel browser, senza il testo, perché non vengano mostrate di nuovo dalla cronologia del sito (articolo 3.10) |
| v1.6 | 07/12/2026 | Clienti professionali e partner di formazione dell'MCP iaai: dati trattati, documenti del fascicolo cifrati e letti automaticamente sul nostro server, decisione umana (articoli 3.11 e 4) |

---

*Per qualsiasi domanda: `dpo@iaaisafe.com`.*
