---
title: "Huono koodi on todellakin kallista"
date: 2026-11-29
tags: [startups, engineering, ai, rant]
description: "”Älä optimoi liian aikaisin” oli neuvo ihmisille, jotka kirjoittavat jo valmiiksi kelvollista koodia. Rantti startupeista, jotka skaalaavat ostamalla isompia koneita, polttavat tokeneita kuin ne olisivat ilmaisia ja shippaavat markdown-tiedoston ydin-IP:nään."
toc: true
---

Alan olla kyllästynyt slop-koodiin. Siis tässä vaiheessa suoraan sanottuna vituttaa se. Olen nähnyt liikaa startup-koodikantoja, joilla on kaikilla sama skaalaussuunnitelma: suunnitelmaa ei ole, ja parhaimmillaankin se on jotain paskaa kuten vertikaalinen/horisontaalinen skaalaus ja rahan polttaminen. Ja kun kysyt tehokkuudesta, saat joka kerta saman vastauksen: "älä optimoi liian aikaisin bro" tai jotain skeidaa kuten "dont overengineer this bro". Jos olet koskaan sanonut minulle noin, moi, tämä on sinulle :)

Ja hei, ymmärrän kyllä. Ymmärrän miksi halutaan liikkua nopeasti, ymmärrän että useimmat startupit kuolevat siksi, ettei kukaan halua koko tuotetta, eikä siksi että tietokanta oli hidas. Mutta jos tiimissä on edes yksi oikea koodari, tokenmaxxaamalla demon tekeminen on okei, rahan polttaminen isompaan koneeseen muutamaksi kuukaudeksi on okei, mutta pliis, **tehkää edes _JOTAIN_ skaalautuvuuden eteen.** Pliis 😭

## "Älä optimoi ennenaikaisesti"

Joo bro, Donald Knuth ei luultavasti puhunut kaltaisellesi idiootille, kun hän sanoi sen. Se on tarkoitettu ihmisille, jotka tietävät mitä vittua ovat tekemässä. Hänen sanansa:

> Pienet tehokkuushyödyt tulisi unohtaa suunnilleen 97 prosentissa tapauksista: ennenaikainen optimointi on kaiken pahan alku ja juuri. Meidän ei kuitenkaan pitäisi jättää tilaisuuksiamme käyttämättä tuon kriittisen 3 prosentin kohdalla.

Tuo on vuoden 1974 artikkelista [_Structured Programming with go to Statements_](https://doi.org/10.1145/356635.356640), ja sen yleisönä olivat ihmiset, jotka kirjoittivat jo kelvollista koodia. Knuth kehotti _heitä_ olemaan tuhlaamatta viikkoa kellojaksojen viilaamiseen silmukasta, jota ajetaan kahdesti päivässä. Ja se toinen lause on koko homman ydin: **se kriittinen 3 % ON olemassa**, ja sinun kuuluisi löytää se, mikä onnistuu vain jos _tiedät mitä teet_.

Nykyään se on pelkkä tekosyy, jota ihmiset hokevat ennen kuin turvautuvat tokenmaxxingiin eivätkä käytä saatanan aivojaan.

Toinen asia, joka unohtuu, on se, että arkkitehtuuri ja optimointi ovat kaksi eri hommaa. Kukaan ei pyydä sinua käsinviilaamaan assemblyä ensimmäisenä päivänä. Hyvä arkkitehtuuri tekee myöhemmästä optimoinnista _mahdollista_: se tarkoittaa rajapintoja, datamallia ja tietoa siitä, missä tila elää, jotta hitaan kohdan ilmaantuessa sen voi korjata yhdessä paikassa. Slop-koodi on koodia, jota **et voi optimoida lainkaan** kirjoittamatta sitä ensin kokonaan uusiksi.

## Skaalaus

Kuten tokenmaxxing-lähestymistavassa, näen ihmisten heittävän rahaa paskaan, jota he eivät osaa korjata. Sivusto latautuu hitaammin? Vittuun se, höyrystetään puolet Tyynestämerestä, jotta voidaan käyttää jotain fable 6.9:ää ja migroida meidän paska Go-kielelle jostain syystä ja siirtää se Googlen Nvidia Blackwell VM:lle käyttäen jotain vitun javascript-frameworkia ja noin 500 React-komponenttia laskeutumissivulla.

Horisontaalinen skaalaus ei sekään ole ilmaista, sekin vaatii arkkitehtuuria. Palveluiden täytyy olla tilattomia, mikään tärkeä ei voi elää yhden koneen muistissa, kaksi kopiota samasta asiasta ei voi tapella samasta rivistä. Suuri osa slopista ei voi skaalautua ulospäin siististi juuri tästä syystä, joten varsinaiseksi suunnitelmaksi muodostuu vain isompi ja isompi kone, ja **se raja tulee vastaan**.

Useimmat startupit elävät pilvikrediiteillä alkutaipaleellaan, joten sitä ei huomaa pitkään aikaan, mutta laskun maksupäivä koittaa aina. [AWS Activate](https://aws.amazon.com/startups/credits) antaa jopa \$200,000, jos tulit kiihdyttämön tai VC:n kautta, [Google](https://cloud.google.com/startup/ai) tarjoaa AI-startupeille jopa \$350,000 kahden vuoden aikana, [Microsoft](https://www.microsoft.com/en-us/startups) jopa \$150,000, joten ensimmäisenä tai kahtena vuotena tuhlailu ei koskaan näy laskussa ja kaikki on mahtavasti. Sitten krediitit loppuvat ja vau, yhtäkkiä kaikkia kiinnostaa tehokkuus, _juuri sillä_ hetkellä kun sinulla on käyttäjiä, tiimi eikä lainkaan aikaa kirjoittaa mitään uusiksi. Kukapa olisi osannut aavistaa lol

Ollakseni reilu "julkaise nopeasti" -porukkaa kohtaan, [Twitter](https://www.technologyreview.com/2009/04/01/214481/the-secret-behind-twitters-growth/) oli yhtä fail whalea parin vuoden ajan ja selvisi siitä, sillä oli rahaa ja käyttäjiä kirjoittaa backendin osia uusiksi samalla kun kaikki oli tulessa. [Friendsterillä](https://spectrum.ieee.org/social-networking-friended) oli myös käyttäjiä, ja sivusto muuttui niin hitaaksi (sivujen latautuminen kesti jopa **40 sekuntia** silloisen [NYT:n](https://www.nytimes.com/2006/10/15/business/yourmoney/15friend.html) mukaan), että porukka lähti MySpaceen.

![Design stamina: ilman suunnittelua on aluksi nopeampaa, sitten hyvä suunnittelu menee ohi design payoff -viivan kohdalla](/assets/blog/bad-code-is-indeed-expensive/design-stamina.svg)

Martin Fowler piirsi tämän jo vuonna 2007 ja kutsui sitä nimellä [Design Stamina Hypothesis](https://martinfowler.com/bliki/DesignStaminaHypothesis.html) (piirretty tässä uudelleen). "Etene nopeasti" -porukka puhuu aina vain tuon viivan vasemmasta puolesta, ja jos satut selviytymään hengissä, vietät käytännössä koko loppuelämäsi sen oikealla puolella.

## Tokenit

"Älä optimoi liian aikaisin" kirjoitettiin ohjelmistoille, joissa yksi lisäkäyttäjä ei maksa käytännössä mitään, jolloin hidas sovellus kymmenellä käyttäjällä on ongelma, jonka voi huoletta siirtää myöhemmäksi.

Tämä ei pidä enää paikkaansa, jos mukana on tekoälymalli. Jokainen pyyntö on lasku, **heti ensimmäisestä alkaen**, joten haaskaus näkyy heti ensimmäisessä laskussa ja kasvu vain moninkertaistaa sen. Voit kasvaa ja hävitä _enemmän_ rahaa jokaisen uuden käyttäjän myötä, eikä tämä ole spekulaatiota: [TechCrunch uutisoi](https://techcrunch.com/2025/08/07/the-high-costs-and-thin-margins-threatening-ai-coding-startups/) viime vuonna, että Windsurfin marginaalit olivat "erittäin negatiivisia" ja että AI-koodaustyökalut tekevät yleisestikin nolla- tai negatiivista tulosta mallien kustannusten vuoksi.

Törmäsin tähän itse rakentaessani agentteja, jotka muokkaavat pelikenttiä (kirjoitin siitä [täällä](/blog/spatial-comprehension-in-llms/)). Omilleen jätettynä agentti tarkistaa omaa työtään lukemalla tuotoksiaan uudelleen tai ottamalla kuvakaappauksen ja katsomalla sitä, ja se syö tokeneita joka kerta. Tavallinen funktio, joka tekee saman tarkistuksen, on käytännössä ilmainen ja antaa saman vastauksen jokaisella ajolla. Ja kun ajoin pienen version uudelleen samalla mallilla ja samalla kehotteella, pelkästään muutaman korkeamman tason työkalun antaminen raa'an moottoripääsyn sijaan teki ajoista 3,6–6,4 kertaa nopeampia ja pudotti ajokohtaisen hinnan \$1.84–2.84:stä \$0.59–0.99:ään.

Ja voidaanko vittu puhua siitä, miten kukaan ei tunnu muistavan, että `codex`, `claude-code` ja mitä ikinä käytätkään pyörivät kaikki tukien varassa? Siis tilaushinnat ovat TODELLA raskaasti tuettuja. Kaikille tokenmaxxaajille: **Mitäs meinaatte tehdä, kun nämä tuet loppuvat?**

Ette usko? Tässä on oma `ccusage`-käyttöni viimeisen kolmen kuukauden ajalta (minulla oli tyyliin 3 claude ultraa, \$200 kappale):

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

Pelkkä marraskuu tekee noin **\$8,500** edestä tokeneita API-hinnoilla, kun tilaukset maksoivat \$600, eli karkeasti 14-kertaisesti, enkä _edes tokenmaxxaa_.

## Promptisi ei ole tuote

Toinen asia, mikä on ajanut mut hulluuden partaalle, on se, kuinka monelle startupille (ihan oikealla riskirahalla pyörivälle) on täysin ok, että markdown-tiedosto on niiden **koko IP**. Toki sen ympärillä on JOTAIN muutakin, frontend, auth flow, tietokanta, mutta tuotteen ydin, se osa jonka pitäisi olla se varsinainen juttu, on jättimäinen prompti, jonka alla ei ole minkäänlaisia abstraktiokerroksia.

Ja se leviää käsiin heti, kun yrität kasvattaa sitä. Promptissa ei ole mitään siitä, mikä saa koodin skaalautumaan tiimin mukana. Mikään ei ole eristettyä, joten yhden lauseen muuttaminen voi muuttaa toimintaa kaikkialla. Sitä ei voi oikein testata niin kuin funktiota testattaisiin. Kaksi ominaisuutta samassa tiedostossa kilpailee mallin huomiosta, joten kahdennentoista ominaisuuden julkaiseminen on hitaampaa kuin toisen, eikä kukaan enää pysty ohjaamaan koko laitosta rikkomatta jotain muuta.

Eipä se ole mikään kummoinen vallihautakaan. On olemassa [julkinen GitHub-repo](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools), joka vain kerää tekoälytuotteiden väitettyjä system prompteja (Cursor, Windsurf, Devin, Lovable, v0, Replit, Perplexity, Claude Code ja läjä muita), ja sillä on noin 145 000 tähteä. Jos sun IP on prompti, on aika hyvä todennäköisyys, että se löytyy jo GitHubista, ja jos ei löydy, seuraava mallijulkaisu saattaa tuoda ominaisuutesi mukaan suoraan sellaisenaan. Mahtava vallihauta, tyypit xD

> [Rehellisyyden nimissä](#aside) Myynti ja jakelu ovat tietysti myös supertärkeitä, eikä tekninen vallihauta nykyään rehellisesti sanottuna välttämättä ole kaikki kaikessa. Mun ongelmani on pikemminkin se, että kun ne asiakkaat lopulta tulevat ovesta sisään, prompti on aivan surkea pohja millekään jatkokehitykselle :)

Ennen kuin kukaan vastaa "mutta skillsit ja CLAUDE.md ovat kirjaimellisesti markdown-tiedostoja", joo tiedän, julkaisen itsekin skillsejä. Markdown-tiedosto ohjauskerroksena oikean koodin päällä on ihan fine, siinä se on hyvä. Markdown-tiedosto **koko järjestelmänä** on se ongelma. Se, mikä sai omat kenttäeditointiagenttini toimimaan, oli faktojen siirtäminen koodiin ja tyypitettyihin työkaluihin, jolloin mallille jätettiin pelkkä intentio.

## Tee edes tämä

Mikään tästä ei vaadi platform-tiimiä. Tiedä, mitä yksi pyyntö sulle maksaa, käytä halpaa mallia kaikkialla missä se toimii, tarkista asiat koodilla aina kun koodi voi ne tarkistaa, pidä palvelusi tilattomina, jotta "lisää purkkeja" on oikeasti vaihtoehto, ja valitse tietomalli, jota ei tarvitse migroida paniikissa heti sillä viikolla kun saat suosiota. Tuo vaatii alussa tyyliin _muutaman päivän miettimistä_.

Tai älä tee, rehellisesti, jatka vain slopin suoltamista, ja kuuden kuukauden päästä kun lasku kasvaa nopeammin kuin käyttäjämäärä ja jokainen ominaisuus vie kolme viikkoa, muista vain, että joku internetissä varoitti sua :)
