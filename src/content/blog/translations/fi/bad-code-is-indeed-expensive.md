---
title: "Huono koodi on todellakin kallista"
date: 2026-11-30
tags: [startups, engineering, ai, rant]
description: "”Älä optimoi ennenaikaisesti” oli neuvo ihmisille, jotka kirjoittavat jo kelvollista koodia. Avautuminen startupeista, jotka skaalaavat ostamalla isompaa rautaa, polttavat tokeneita kuin ne olisivat ilmaisia ja julkaisevat markdown-tiedoston ydin-IP:nään."
toc: true
---

Alkaa vähitellen väsyttää tää slop-koodi. Siis suoraan sanottuna vituttaa jo tässä vaiheessa. Oon nähnyt liikaa startup-koodikantoja, joilla on sama skaalaussuunnitelma: ei suunnitelmaa ollenkaan, ja parhaimmillaankin se on jotain vertikaalista tai horisontaalista skaalaamista ja rahan polttamista. Ja kun kysyt tehokkuudesta, vastaus on aina sama: ”älä optimoi liian aikaisin bro” tai jotain muuta paskaa kuten ”älä ylisuunnittele tätä bro”. Jos oot joskus sanonut ton mulle, niin moi, tää on sulle :)

Ja hei, mä ymmärrän. Tajuun kyllä miksi halutaan liikkua nopeasti. Tajuun, että useimmat startupit kuolee siksi, ettei kukaan halua koko tuotetta, eikä siksi, että tietokanta oli hidas. Mutta jos tiimissä on yksikin oikea insinööri, tokenmaxxaaminen demoon asti on okei, rahan polttaminen isompaan purkkiin muutamaksi kuukaudeksi on okei, mutta niinku, **tehkää ees _JOTAIN_ skaalautuvuudelle.** Pliis 😭

## ”Älä optimoi ennenaikaisesti”

Joo bro, Donald Knuth ei varmaankaan puhunut sun kaltaisellesi uunolle, kun se heitti ton. Se on tarkoitettu ihmisille, jotka tietää mitä vittua ne tekee. Hänen sanansa:

> Pienet tehokkuushyödyt tulisi unohtaa, sanotaan noin 97 % ajasta: ennenaikainen optimointi on kaiken pahan alku ja juuri. Silti meidän ei tulisi jättää mahdollisuuksiamme käyttämättä tuon kriittisen 3 % kohdalla.

Tämä on vuoden 1974 artikkelista [_Structured Programming with go to Statements_](https://doi.org/10.1145/356635.356640), ja yleisönä oli porukkaa, joka osasi jo kirjoittaa kunnollista koodia. Knuth käski _heitä_ olemaan haaskaamatta viikkoa syklien viilaamiseen silmukasta, joka pyörii kahdesti päivässä; hän ei sanonut kenellekään, että tuhlaava koodi olisi okei. Ja toinen lause on koko homman ydin: **se kriittinen 3 % ON olemassa**, ja sinun kuuluisi löytää se, mikä onnistuu vain, jos _tiedät mitä teet_.

Neuvo oli siis jarru asiantuntijoille, ja jossain vaiheessa siitä tulikin **lupa kaikille muille**. Nyt siitä on tullut vain tekosyy, jota heitellään ennen kuin aletaan tokenmaxxata ja jätetään ne vitun aivot käyttämättä.

Toinen asia, joka usein unohtuu, on se, että arkkitehtuuri ei ole optimointia. Kukaan ei pyydä sua käsin virittelemään assemblyä heti ekana päivänä. Hyvä arkkitehtuuri on se, mikä tekee myöhemmästä optimoinnista _mahdollista_: rajapinnat, tietomalli ja tieto siitä, missä tila elää, jotta hitaan kohdan löytyessä voit korjata sen yhdessä paikassa. Slop-koodi ei ole ”optimoimatonta”, se on koodia, jota **et voi optimoida lainkaan** kirjoittamatta sitä kokonaan uusiksi, ja se on aivan eri tason ongelma.

## Skaalaaminen

Aivan kuten tokenmaxxing-lähestymistavassa, näen ihmisten heittävän rahaa ongelmiin, joita he eivät osaa korjata. Sivusto latautuu hitaammin? Vittuun se, haihdutetaan puolet Tyynestämerestä käyttämällä fable 6.9:ää ja migroidaan koodit jostain syystä Go:lle, siirretään se Nvidia Blackwell VM:lle Googlessa ja käytetään jotain vitun javascript-frameworkia ja jotain 500 React-komponenttia laskeutumissivulla.

Horisontaalinen skaalaus ei sekään ole ilmaista, sekin vaatii arkkitehtuuria. Palveluiden täytyy olla tilattomia, mikään tärkeä ei voi elää yhden koneen muistissa, eivätkä kaksi kopiota voi tapella samasta rivistä. Suuri osa slopista ei taivu siistiin horisontaaliseen skaalaukseen juuri tästä syystä, joten todelliseksi suunnitelmaksi jää aina vain isompi ja isompi purkki, ja **se tulee tiensä päähän**.

Useimmat startupit elävät alkuvaiheessa pilvicrediteillä, joten sitä ei huomaa vähään aikaan, mutta lasku lankeaa aina maksettavaksi. [AWS Activate](https://aws.amazon.com/startups/credits) tarjoaa jopa \$200,000, jos mukana on kiihdyttämö tai VC, [Google](https://cloud.google.com/startup/ai) tarjoaa tekoälystartupeille jopa \$350,000 kahden vuoden aikana, [Microsoft](https://www.microsoft.com/en-us/startups) jopa \$150,000, joten ekana tai tokana vuonna tuhlailu ei näy missään laskussa ja kaikki on loistavasti. Sitten creditit loppuvat ja vau, yhtäkkiä kaikkia kiinnostaakin tehokkuus, juuri _sillä_ hetkellä, kun teillä on käyttäjiä, tiimi eikä yhtään aikaa koodata mitään uusiksi. Kukapa olisi osannut arvata lol

Ollakseni reilu ”ship fast” -porukalle, [Twitter](https://www.technologyreview.com/2009/04/01/214481/the-secret-behind-twitters-growth/) oli fail whale pari vuotta ja selvisi siitä, sillä oli rahaa ja käyttäjiä kirjoittaa taustajärjestelmän osia uusiksi samalla kun kaikki oli tulessa. Myös [Friendsterillä](https://spectrum.ieee.org/social-networking-friended) oli käyttäjiä, ja sivusto hidastui niin pahasti (sivujen latautuminen kesti jopa **40 sekuntia**, tuon ajan New York Timesin mukaan), että jengi lähti MySpaceen. Ei heti ekana päivänä tarvitse rakentaa miljoonalle käyttäjälle. Pitää vain olla rakentamatta sellaista, mikä täytyy heittää roskiin kymppitonnin kohdalla.

![Suunnittelun kestävyys: ilman suunnittelua pääsee aluksi nopeammin, sitten hyvä suunnittelu ohittaa sen payoff-linjalla](/assets/blog/bad-code-is-indeed-expensive/design-stamina.svg)

Martin Fowler piirsi tämän jo vuonna 2007 ja kutsui sitä nimellä [Design Stamina Hypothesis](https://martinfowler.com/bliki/DesignStaminaHypothesis.html) (piirretty tässä uudelleen). Ilman suunnittelua ominaisuuksia saadaan alussa ulos nopeammin, ja sitten käyrä tasaantuu, koska jokainen uusi ominaisuus joutuu taistelemaan kaikkea sitä vastaan, mitä on jo julkaistu. Hyvä suunnittelu alkaa hitaammin ja kantaa pidemmälle. ”Move fast” -porukka puhuu aina vain tuon viivan vasemmasta puolesta, ja jos jäät henkiin, vietät käytännössä koko elämäsi sen oikealla puolella.

## Tokenit

”Älä optimoi ennenaikaisesti” kirjoitettiin ohjelmistoille, joissa yksi lisäkäyttäjä ei maksa käytännössä mitään, joten hidas sovellus kymmenellä käyttäjällä on ongelma, jonka voi huoletta jättää myöhemmäksi.

Tämä ei pidä enää paikkaansa, jos mukana pyörii malli. Jokainen pyyntö maksaa, **heti ensimmäisestä lähtien**, eikä tuhlailu odota skaalautumista tullakseen esiin, se näkyy jo ensimmäisessä laskussa ja kasvu vain moninkertaistaa sen. Voit kasvaa ja hävitä _enemmän_ rahaa jokaisen uuden käyttäjän myötä, eikä tämä ole pelkkää teoriaa: [TechCrunch uutisoi](https://techcrunch.com/2025/08/07/the-high-costs-and-thin-margins-threatening-ai-coding-startups/) viime vuonna, että Windsurfin marginaalit olivat ”erittäin negatiivisia” ja että tekoälykoodaustyökalut tekevät yleisestikin nolla- tai tappiollista tulosta mallien korkeiden kustannusten vuoksi.

Törmäsin tähän itse rakentaessani agentteja, jotka muokkaavat pelikenttiä (kirjoitin siitä [täällä](/blog/spatial-comprehension-in-llms/)). Omilleen jätettynä agentti tarkistaa omaa työtään lukemalla tuotoksiaan takaisin tai ottamalla kuvakaappauksen ja katsomalla sitä, ja se syö tokeneita joka ikinen kerta. Tavallinen funktio tekemässä saman tarkistuksen on käytännössä ilmainen ja antaa saman vastauksen joka kerralla. Ja kun ajoin pienennetyn version uudelleen samalla mallilla ja samalla kehotteella, pelkästään muutama korkeamman tason työkalu raa'an moottorirajapinnan sijaan teki ajoista 3,6–6,4 kertaa nopeampia ja pudotti ajon hinnan \$1.84–2.84:stä \$0.59–0.99:ään. Mikään tuosta ei vaatinut isoa uudelleenkirjoitusta, vaan kyseessä oli aikaisin tehty suunnittelupäätös.

Voidaanko muuten vittu puhua siitä, että kukaan ei muista, että `codex` ja `claude-code` ja mitä ikinä käytätkään ovat kaikki raskaasti tuettuja? Siis tilaushinnat ovat TODELLA subventoituja. Kaikille tokenmaxxareille: **Mitäs meinasitte tehdä, kun nää tuet loppuu?**

Etteks usko? Tässä on mun oma `ccusage` viimeiseltä kolmelta kuukaudelta (mulla oli joku 3 claude ultraa, \$200 kappale)

```graph-table
# ccusage monthly
| Month | Agents | Total tokens | Cost (USD) |
|---|---|---:|---:|
| 2026-09 | Codex, OpenCode | 1,882,470,300 | $1,238.15 |
| 2026-10 | Claude, Codex, Hermes, OpenCode | 22,887,168,612 | $7,005.57 |
| 2026-11 | Claude | 23,525,411,510 | $8,503.50 |
|---|---|---:|---:|
| Total | | 48,295,050,422 | $16,747.22 |
```

Yksin marraskuu on API-hinnoilla noin **\$8,500** edestä tokeneita \$600:n tilauksilla, eli karkeasti 14-kertainen määrä, enkä mä _edes tokenmaxxaa_.

## Promptisi ei ole tuote

Toinen asia, mikä on ajanut mua hulluuden partaalle, on se, miten monelle oikeaa pääomasijoitusta saaneelle startupille on täysin ok, että markdown-tiedosto on niiden **koko IP**. Totta kai sen ympärillä on JOTAIN muutakin, frontend, auth-flow, tietokanta, mutta tuotteen ydin, se osuus jonka pitäisi olla se varsinainen juttu, on jättimäinen prompti ilman minkäänlaisia abstraktiokerroksia sen alla.

Ja se leviää käsiin heti, kun yrität kasvattaa sitä. Promptissa ei ole mitään niistä jutuista, joiden avulla koodi skaalautuu tiimin kasvaessa. Mikään ei ole eristettyä, joten yhden lauseen muuttaminen voi muuttaa käyttäytymistä kaikkialla. Sitä ei voi oikein testata niin kuin funktiota testattaisiin. Kaksi ominaisuutta eivät toimi yhteen, vaan ne kilpailevat mallin huomiosta samassa tiedostossa, joten ominaisuuden numero kaksitoista julkaiseminen on hitaampaa kuin ominaisuuden kaksi, eikä kukaan enää pysty ohjaamaan koko laitosta rikkomatta jotain muuta. Kelle tahansa, joka yhtään tietää mitä helvettiä on tekemässä, siinä työskentely on painajainen.

Se ei myöskään ole kummoinenkaan vallihauta. On olemassa [julkinen GitHub-repo](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools), joka vain kerää omien sanojensa mukaan AI-tuotteiden järjestelmäprompteja (Cursor, Windsurf, Devin, Lovable, v0, Replit, Perplexity, Claude Code ja pino muita), ja sillä on noin 145 000 tähteä. Jos IP:si on pelkkä prompti, on aika iso mahdollisuus, että se löytyy jo GitHubista, ja jos ei löydy, seuraava mallijulkaisu saattaa tuoda ominaisuutesi mukaan ihan natiivisti. Mahtava vallihauta hei xD

> [Rehellisyyden nimissä](#aside) Myynti ja jakelu ovat tietysti myös supertärkeitä, eikä tekninen vallihauta nykypäivänä rehellisesti sanottuna välttämättä edes ole kaikki kaikessa. Oma ongelmani on pikemminkin se, että kun asiakkaita sitten vihdoin tulee, prompti on aivan surkea pohja jatkokehitykselle :)

Ennen kuin kukaan vastaa "mutta skillit ja CLAUDE.md ovat kirjaimellisesti markdown-tiedostoja", joo tiedän, julkaisen minäkin skillejä. Markdown-tiedosto ohjauskerroksena oikean koodin päällä on ihan ok, siinä se on hyvä. Markdown-tiedosto **koko järjestelmänä** on se ongelma. Se, mikä sai omat kenttäeditointiagenttini toimimaan, oli faktojen siirtäminen koodiin ja tyypitettyihin työkaluihin jättäen mallille vain pelkän aikomuksen, mikä on täysin päinvastaista kuin kaiken survominen promptiin toivoen parasta.

## Tee edes tämä

Mihinkään tähän ei tarvita alustatiimiä. Tiedä mitä yksi pyyntö maksaa, käytä halpaa mallia kaikkialla missä se vain toimii, tarkista asiat koodilla aina kun koodi voi ne tarkistaa, pidä palvelusi tilattomina jotta "lisää purkkeja" on oikeasti vaihtoehto, ja valitse tietomalli, jota sinun ei tarvitse migroida paniikissa heti sillä viikolla kun saat suosiota. Se vaatii tyyliin _muutaman päivän miettimistä_ heti alussa.

Tai ole tekemättä, ihan totta, jatka vain slopin puskemista, ja puolen vuoden päästä kun lasku kasvaa nopeammin kuin käyttäjämäärä ja jokainen ominaisuus vie kolme viikkoa, muista vain, että joku internetissä sanoi niin :)
