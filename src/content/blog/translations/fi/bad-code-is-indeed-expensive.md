---
title: "Huono koodi on todellakin kallista"
date: 2026-11-29
tags: [startups, engineering, ai, rant]
description: "”Älä optimoi liian aikaisin” oli neuvo ihmisille, jotka kirjoittavat jo valmiiksi kelvollista koodia. Rantti startupeista, jotka skaalautuvat ostamalla isompia koneita, polttavat tokeneita kuin ne olisivat ilmaisia ja shippaavat markdown-tiedoston ydin-IP:nään."
toc: true
---

Slop-koodi alkaa todella kyllästyttää. Siis suorastaan vituttaa tässä vaiheessa. Olen nähnyt kasapäin startupien koodikantoja, joilla on kaikilla sama skaalaussuunnitelma: ei suunnitelmaa, ja parhaimmillaankin se on jotain paskaa kuten pysty- tai vaakasuuntainen skaalaus ja lisärahan polttaminen. Kun kysyt tehokkuudesta, vastaus on aina sama: "don't optimize early bro" tai jotain tyyliin "dont overengineer this bro". Jos olet ikinä sanonut noin minulle, hei vaan, tämä on sinulle :)

Ja hei, ymmärrän kyllä. Tajuun miksi pitää liikkua nopeasti, ja tajuun että useimmat startupit kuolevat siksi, ettei kukaan halua koko tuotetta, eikä siksi että tietokanta oli hidas. Mutta jos tiimissä on yksikin oikea insinööri, tokenmaxxaaminen demoon asti on ok, rahan polttaminen isompaan purkkiin pariksi kuukaudeksi on ok, mutta siis **tehkää edes _JOTAIN_ skaalautuvuuden eteen.** Pliis 😭

## "Älä optimoi ennenaikaisesti"

Joo bro, Donald Knuth ei varmaankaan puhunut kaltaisellesi ääliölle sanoessaan noin. Se oli tarkoitettu ihmisille, jotka tietävät mitä vittua tekevät. Hänen omat sanansa:

> Meidän tulisi unohtaa pienet tehokkuuserot, sanotaan noin 97 % ajasta: ennenaikainen optimointi on kaiken pahan alku ja juuri. Emme kuitenkaan saisi ohittaa mahdollisuuksiamme tuon kriittisen 3 prosentin kohdalla.

Tuo on peräisin vuoden 1974 artikkelista [_Structured Programming with go to Statements_](https://doi.org/10.1145/356635.356640), ja sen yleisönä olivat ihmiset, jotka kirjoittivat jo valmiiksi hyvää koodia. Knuth kehotti _heitä_ olemaan tuhlaamatta viikkoa kellojaksojen viilaamiseen silmukasta, jota ajetaan kahdesti päivässä. Hän ei väittänyt, että tuhlileva koodi olisi kenellekään ok. Ja se toinen lause on koko homman ydin: **se kriittinen 3 % ON olemassa**, ja sinun kuuluu löytää se, mikä onnistuu vain jos _tietää mitä tekee_.

Neuvo oli siis jarru asiantuntijoille, ja jossain vaiheessa matkaa siitä tulikin **lupa kaikille muille**. Nyt siitä on tullut vain tekosyy, jota heitellään ennen kuin aletaan tokenmaxxata ja jätetään omat jumalan suomat aivot käyttämättä.

Toinen asia, joka usein hämärtyy, on se, että arkkitehtuuri ja optimointi ovat kaksi eri työtä. Kukaan ei vaadi viilaamaan assemblyä käsin heti ensimmäisenä päivänä. Hyvä arkkitehtuuri on nimenomaan se, mikä tekee myöhemmästä optimoinnista _mahdollista_: rajapinnat, datamalli ja tieto siitä missä tila elää, jotta pullonkaulan löytyessä sen voi korjata yhdestä paikasta. Slop-koodi on koodia, jota **ei voi optimoida lainkaan** kirjoittamatta sitä ensin kokonaan uusiksi.

## Skaalaus

Kuten tuossa tokenmaxxing-meiningissäkin, näen jatkuvasti ihmisten heittävän rahaa ongelmiin, joita he eivät osaa korjata. Sivusto latautuu hitaasti? Vittuakos siinä, haihdutetaan puolet Tyynestämerestä fable 6.9:llä, migroidaan roinat Go:lle jostain käsittämättömästä syystä ja siirretään paska Googlen Nvidia Blackwell VM:lle käyttäen jotain vitun javascript-frameworkia ja tyyliin 500:aa React-komponenttia laskeutumissivulla.

Eikä horisontaalinen skaalauskaan ole ilmaista, sekin vaatii arkkitehtuuria. Palveluiden on oltava tilattomia, mitään kriittistä ei voi jättää yhden koneen muistiin, eivätkä kaksi kopiota samasta palvelusta voi tapella samasta tietokantarivistä. Suuri osa slop-koodista ei skaalaudu ulospäin siististi juuri tästä syystä, joten lopulliseksi suunnitelmaksi jää vain aina vain isompi kone, ja **se tie tulee äkkiä päähänsä**.

Useimmat startupit pyörivät alkuvaiheessa pilvikrediiteillä, joten tätä ei huomaa pitkään aikaan, mutta lasku erääntyy aina aikanaan. [AWS Activate](https://aws.amazon.com/startups/credits) antaa jopa \$200,000 jos tulet mukaan kiihdyttämön tai VC:n kautta, [Google](https://cloud.google.com/startup/ai) tarjoaa AI-startupeille jopa \$350,000 kahden vuoden aikana ja [Microsoft](https://www.microsoft.com/en-us/startups) jopa \$150,000. Ensimmäisenä tai toisena vuonna tuhlaus ei siis näy koskaan laskussa ja kaikki on loistavasti. Sitten krediitit loppuvat ja oho, yhtäkkiä kaikkia kiinnostaakin tehokkuus, _juuri_ silloin kun sinulla on käyttäjiä, tiimi eikä yhtään aikaa koodata mitään uusiksi. Kukapa olisi arvannut lol

Reiluuden nimissä "ship fast" -jengiä kohtaan on sanottava, että [Twitter](https://www.technologyreview.com/2009/04/01/214481/the-secret-behind-twitters-growth/) oli pelkkä fail whale pari vuotta ja selvisi silti; sillä oli rahaa ja käyttäjiä kirjoittaa backendin osia uusiksi samalla kun kaikki oli tulessa. [Friendsterilläkin](https://spectrum.ieee.org/social-networking-friended) oli käyttäjiä, mutta sivusto muuttui niin hitaaksi (sivujen lataus kesti jopa **40 sekuntia**, silloisen [NYT:n](https://www.nytimes.com/2006/10/15/business/yourmoney/15friend.html) mukaan), että porukka siirtyi MySpaceen. Sinun ei tarvitse rakentaa heti ensimmäisenä päivänä miljoonalle käyttäjälle. Sinun pitää vain huolehtia, ettet rakenna jotain, mikä pitää heittää roskiin kymmenentuhannen käyttäjän kohdalla.

![Design stamina: ilman suunnittelua pääsee aluksi nopeammin, kunnes hyvä suunnittelu menee ohi design payoff -rajalla](/assets/blog/bad-code-is-indeed-expensive/design-stamina.svg)

Martin Fowler piirsi tämän kuvion vuonna 2007 ja kutsui sitä nimellä [Design Stamina Hypothesis](https://martinfowler.com/bliki/DesignStaminaHypothesis.html) (tässä piirrettynä uudelleen). Ilman suunnittelua ominaisuuksia syntyy alussa nopeammin, mutta sitten meno hyytyy, koska jokaisen uuden ominaisuuden pitää taistella kaikkea aiemmin julkaistua vastaan. Hyvä suunnittelu etenee alussa hitaammin, mutta vauhti kantaa. "Move fast" -väki puhuu aina vain tuon viivan vasemmasta puolesta, ja jos satut selviämään, vietät käytännössä koko loppuelämäsi sen oikealla puolella.

## Tokenit

"Älä optimoi liian aikaisin" kirjoitettiin ohjelmistoille, joissa yksi lisäkäyttäjä ei maksa juuri mitään. Kymmenellä käyttäjällä hidas sovellus on siis ongelma, jonka ratkaisemista voi huoletta lykätä.

Tämä ei päde enää, jos mukana pyörii kielimalli. Jokainen pyyntö maksaa rahaa **heti ensimmäisestä alkaen**, joten tuhlaus näkyy suoraan ensimmäisessä laskussa ja kasvu vain moninkertaistaa sen. Voit kasvattaa käyttäjämääriä ja menettää _enemmän_ rahaa jokaisen uuden käyttäjän myötä. Eikä tämä ole mitään spekulaatiota: [TechCrunch uutisoi](https://techcrunch.com/2025/08/07/the-high-costs-and-thin-margins-threatening-ai-coding-startups/) viime vuonna, että Windsurfin marginaalit olivat "hyvin negatiiviset" ja että AI-koodaustyökalut yleisesti toimivat nolla- tai miinuskatteella mallien kustannusten takia.

Törmäsin tähän itse rakentaessani agentteja, jotka muokkaavat pelikenttiä (kirjoitin siitä [täällä](/blog/spatial-comprehension-in-llms/)). Omilleen jätettynä agentti tarkistaa omaa työtään lukemalla tuotoksiaan takaisin tai ottamalla screenshotteja ja tutkimalla niitä, mikä syö tokeneita joka ikinen kerta. Tavallinen funktio, joka tekee saman tarkistuksen, on käytännössä ilmainen ja antaa saman vastauksen joka ajolla. Kun ajoin pienen version uudelleen samalla mallilla ja samalla promptilla, pelkästään muutaman korkeamman tason työkalun antaminen suoran pelimoottoripääsyn sijaan teki ajoista 3,6–6,4 kertaa nopeampia ja pudotti ajon hinnan \$1.84–2.84:stä \$0.59–0.99:ään. Mikään tuosta ei vaatinut massiivista uudelleenkirjoittamista, vaan se oli puhtaasti alussa tehty suunnittelupäätös.

Ja voidaanko oikeasti vittu puhua siitä, miten kukaan ei tunnu muistavan, että `codex`, `claude-code` ja mitä ikinä käytätkään pyörivät kaikki tukien varassa? Siis tilaushinnat ovat TODELLA raskaasti subventoituja. Kaikille tokenmaxxaajille kysymys: **mitäs aiotte tehdä sitten, kun nämä tuet loppuvat?**

Ette usko? Tässä on oma `ccusage`-käyttöni viimeiseltä kolmelta kuukaudelta (itselläni oli käytössä noin 3 kappaletta Claude Ultra -tilauksia, \$200 kappale):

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

Yksinomaan marraskuu vastaa noin **\$8,500** edestä tokeneita API-hinnoilla laskettuna, tilausmaksujen ollessa \$600. Suhde on siis noin 14-kertainen, enkä edes _varsinaisesti tokenmaxaa_.

## Promptisi ei ole tuote

Toinen asia, joka on saanut mut sekoamaan, on se, miten moni oikealla pääomasijoitusrahalla pyörivä startup on täysin ok sen kanssa, että markdown-tiedosto on niiden **koko IP**. Totta kai sen ympärillä on JOTAIN muutakin, frontend, auth-flow, tietokanta, mutta tuotteen ydin, se osa jonka pitäisi olla se juttu, on jättimäinen prompti ilman mitään abstraktiokerroksia sen alla.

Ja se leviää käsiin heti, kun yrität kasvattaa sitä. Promptissa ei ole mitään niistä jutuista, jotka saavat koodin skaalautumaan tiimin kanssa. Mikään ei ole eristettyä, joten yhden lauseen muuttaminen voi muuttaa käyttäytymistä kaikkialla. Sitä ei voi oikein testata niin kuin funktiota testattaisiin. Kaksi ominaisuutta samassa tiedostossa kilpailee mallin huomiosta, joten kahdennentoista ominaisuuden julkaiseminen kestää kauemmin kuin toisen, eikä kukaan pysty enää ohjaamaan koko laitosta rikkomatta jotain muuta. Jokaiselle, joka tajuaa edes vähän mitä helvettiä on tekemässä, se on painajainen työstää.

Se ei myöskään ole kummoinen vallihauta. On olemassa [julkinen GitHub-repo](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools), joka vain kerää väitettyjä tekoälytuotteiden järjestelmäprompteja: Cursor, Windsurf, Devin, Lovable, v0, Replit, Perplexity, Claude Code ja läjä muita, ja sillä on noin 145 000 tähteä. Jos sun IP on prompti, on ihan hyvä todennäköisyys, että se löytyy jo GitHubista, ja jos ei löydy, seuraava mallijulkaisu saattaa tuoda sun ominaisuuden natiivina. Mahtava vallihauta tyypit xD

> [Rehellisyyden nimissä](#aside) Myynti ja jakelu ovat myös supersuuria juttuja, ja nykyään tekninen vallihauta ei suoraan sanottuna välttämättä edes ole kaikki kaikessa. Mun ongelma on enemmänkin siinä, että sitten kun asiakkaita oikeasti tulee, prompti on aivan kamala pohja, jonka päälle jatkaa rakentamista :)

Ennen kuin kukaan vastaa "mutta skillit ja CLAUDE.md ovat kirjaimellisesti markdown-tiedostoja", joo tiedän, julkaisen itsekin skillejä. Markdown-tiedosto ohjauskerroksena oikean koodin päällä on ihan ok, siinä se on hyvä. Markdown-tiedosto **koko järjestelmänä** on se ongelma. Se, mikä sai mun kenttäeditoriagentit toimimaan, oli faktojen siirtäminen koodiin ja tyypitettyihin työkaluihin ja pelkän aikeen jättäminen mallille, mikä on täysi vastakohta sille, että tungetaan kaikki promptiin ja toivotaan parasta.

## Tee edes tämä

Mikään tästä ei vaadi alustatiimiä. Tiedä, mitä yksi pyyntö maksaa sulle, käytä halpaa mallia kaikkialla missä se toimii, tarkista asiat koodilla aina kun koodi voi ne tarkistaa, pidä palvelusi tilattomina, jotta "lisää purkkeja" on oikeasti vaihtoehto, ja valitse tietomalli, jota sun ei tarvitse migroida paniikissa heti sinä viikkona, kun suosio räjähtää. Se vaatii tyyliin _muutaman päivän miettimistä_ alussa.

Tai ole tekemättä, ihan totta, jatka vain slopin puskemista, ja puolen vuoden päästä, kun lasku kasvaa nopeammin kuin käyttäjämäärä ja jokainen ominaisuus vie kolme viikkoa, muista vain, että joku netissä varoitti sua :)
