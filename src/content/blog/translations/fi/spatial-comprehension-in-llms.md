---
title: "Kaikki liittyy kaikkeen"
date: 2026-11-29
tags: [ai, llms, game-dev, spatial-reasoning, architecture]
toc: true
description: "Avaruudellinen hahmotuskyky LLM-malleissa ja se, mitä agentti tarvitsee muokatakseen pelikenttää rikkomatta samalla kaikkea muuta."
pixel: thinking
---

Tänä vuonna vietin pitkän tovin pohtimalla eri modaliteetteja ja sitä, miten häviöllistä kieli on tapana kuvailla asioita. Se vei minut muutamaan kaniinikoloon, ja yksi niistä oli avaruudellinen hahmotuskyky LLM-malleissa. Yksi helpoimmista tavoista tutkia tätä ja testailla juttuja on laittaa LLM:t tekemään pelejä :)

Otetaan esimerkki: sanotaan, että pyydät Claudelta, Codexilta tai clau-miltä-lie kivan talon kukkulalle. Se voi joko (a) käyttää valmista assetia tai (b) rakentaa talo-assetin alusta asti itse, mikä taas on itsessään ihan vitunmoinen työmaa ratkottavaksi. Mallin pitää hoksata, mihin seinät sijoitetaan, miten kauas toisistaan, mitkä ovat mitat, miten iso kukkula on, mihin katto asettuu, onko talo kallellaan, mihin ikkunat sijoittuvat seinissä ja niin edelleen. Mallit ovat hyviä homman ensimmäisessä osassa, eli tajuamaan mitä haluat. Ne ovat yllättävän huonoja (joko epätarkkoja tai _todella_ tehottomia, elleivät molempia) jälkimmäisessä.

Kuvittele tilanne, jossa avaat `godot`:n, annat mallille perusoikeudet moottoriin avaruudellisten muokkausten tekemistä varten ja annat sen rakentaa sinulle yksinkertaisen talon. Lopputulos voi olla aivan järkyttävä sekasotku: katto on vinossa, seinät eivät kohtaa reunoistaan ja yksi ikkunoista törröttää seinän ulkopuolella lol. (Tämä talo on keksitty, mutta asiat joihin oikeasti törmäsin jatkuvasti olivat juuri tällaisia: prefab-palikoita jotka eivät osu kohdilleen ja maastoa aivan väärässä mittakaavassa.) Eikä insinööri minussa oikein tyytynyt vain kuittaamaan sitä mallin rajoitteena ja jättämään hommaa siihen, vitut siitä.

Jos olet viettänyt viime vuoden katsellen mallien kirjoittavan toimivaa koodia, tämä on vähän hämmentävää. Miten ihmeessä malli, joka pystyy oikeissa käsissä tekemään _erittäin_ hyvän react-äpin, ei tajua objektien sijoittelua skenessä? Ovatko molemmat tehtävät kuitenkin aika lailla samanlaisia? On helppo olettaa, että parempi kehote tai parempi malli korjaisi asian. Parempi malli kyllä korjaa osan, ja pienessä skenessä se pääsee maaliin itsekseen, vain hitaasti ja moninkertaisella hinnalla, mutta en usko että se kantaa kovin pitkälle kenttien kasvaessa.

Kävi ilmi, että taustalla on _valtava_ määrä ajoympäristöihin ja mallien työkaluihin rakennettuja komponentteja, jotka tekivät LLM-malleille mahdolliseksi oikeasti kehittyä paremmiksi (ja tehokkaammiksi) web-suunnittelussa.

## Objektien sijoittelu 3D-skeneihin

**[FIGURE valid-broken: the broken house (a mock-up) next to the scene file lines for its roof, which load without a single error]**

Puhdas koodi on vain tekstiä, ja perinteisessä softakehityksessä olemme päässeet sen käsittelyssä todella pitkälle; jos malli kirjoittaa jotain rikkinäistä, voi vain ajaa kääntäjätarkistuksen tai yksikkötestin. Jos se heittää punaista tai sivu ei renderöidy, se on virhe, ja malli saa uuden yrityksen virheilmoitus edessään. Suuri osa koodausagenttien toimivuudesta perustuu juuri tuohon looppiin. (Yksinkertaistan toki asioita rankasti)

Yksi paremmista tavoista määritellä koodin testausta on _käyttäytymistä määrittävät_ testit. Toisin sanoen laitetaan yksi agentti kirjoittamaan sokkona testit koodin _halutun_ toiminnan pohjalta, ja sitten toinen agentti kirjoittamaan varsinaisen koodin.

Avaruudellinen sijoittelu ei ole yhtä suoraviivaista, ellei sitä erikseen sellaiseksi rakenneta. Toki voi tehdä joitain tarkistuksia maailman/suhteellisen sijainnin, tilojen ja muiden suhteen, mutta toisin kuin koodissa, mihin tahansa skeneen liittyy useampi kuin yksi modaliteetti.

Laatikko voi olla pielessä siksi, että se on puoliksi seinän sisässä, mikä näkyy geometriassa. Tai siksi, että se leijuu tai putoaa lattian läpi heti kun peli laitetaan pyörimään, mikä näkyy vain fysiikoissa. Tasanne voi toimia molempien osalta täysin oikein ja silti olla pelaajan ulottumattomissa, minkä huomaa vasta testaamalla hyppyä todellista ohjainta vasten. Ja sohva voi läpäistä nämä kaikki ja silti osoittaa kohti seinää.

Vino katto on koodin kannalta edelleen kelvollinen transform, joten käännösvaiheessa ei tule virheitä ja skenetiedosto näyttää mallin silmään pääosin ehjältä. Agentti voi toki ottaa kuvakaappauksen itse skenestä, jolloin se todennäköisesti huomaa virheensä ja yrittää korjata sen, mutta se on reaktiivista kehitystä. Haluamme agenttien olevan proaktiivisempia ja pystyvän määrittelemään halutun lopputilan mahdollisimman yksiselitteisesti ja suoraviivaisesti, jotta tarkistukset ja korjaukset ovat mahdollisimman tehokkaita, elleivät täysin deterministisiä.

Joku teistä saattaa tietysti lukea tätä ja ajatella: '_Kuulostaa kyllä puhtaalta skill issuelta_'. Olet osittain oikeassa, mutta muista, että olen käyttänyt todella yksinkertaistettuja esimerkkejä. Heti kun näitä ongelmia aletaan skaalata oikeasti monimutkaisiin skeneihin, se, että malli tarkistaa kaiken ja käy läpi jokaisen pienen yksityiskohdan silmukassa, muuttuu tehottomaksi, toimimattomaksi ja ihan vitun kalliiksi.

**[FIGURE two-loops: what each side hears back: code gets editor diagnostics and failing tests that name the problem, placement gets a valid save, a clean run and only a screenshot if the agent asks]**

Aiemmin mainitut käyttäytymistestitkään eivät käänny tähän suoraan. Kirjautumisen kohdalla testi voi vain lukea vastauksesta tilakoodin ja istuntoevästeen, ja homma on selvä. Kenttätiedostoon ei kuitenkaan ole mihinkään kirjoitettu sääntöä "Pelaaja ei voi jäädä jumiin tähän huoneeseen". Se riippuu jokaisesta kielekkeestä, johon pelaaja yltää nykyisellä hypyllään, siitä voidaanko laatikko työntää siihen ainoaan nurkkaan josta pitää kiivetä, ja siitä voiko ovi sulkeutua pelaajan takana ennen kuin vipuun yletytään. Jonkin täytyy pystyä päättelemään tämä geometriasta, fysiikoista ja ohjaimesta ennen kuin on edes mitään testattavaa.

## Ongelmat

Talon tai olohuoneen kohdalla hyvä malli pääsee nykyään maaliin omillaan, kunhan sillä on tarpeeksi pääsyä pelimoottoriin (tästä lisää luvussa 4), mutta sellaiset muistuttavat enemmän moottorin tutoriaalia kuin oikeaa peliä. Oikeassa kentässä on satoja objekteja, joilla jokaisella on _jokin_ funktio, ja suurin osa ongelmista johtuu siitä, miten ne vaikuttavat toisiinsa.

### Kehotteen tunkeminen täyteen tavaraa?

Useimmat vibekoodarit todennäköisesti vain heittäisivät mallille satunnaisen sillisalaatin perusdataa, kuten skenepuun, sijaintivektorit, objektien rotaation ja skaalan, antamalla sille vapaat kädet koko moottoriin. Tämä voi toimia hyvin, jos haluaa vain ulkoistaa ajattelun mallille ja tokenmaxxata menemään. Mutta skenessä tapahtuu _paljon_ enemmän: siellä on meshejä, collidereita, trigger-alueita, fysiikka-asetuksia, materiaaleja, skriptejä jotka päättävät mitä tapahtuu kahden asian koskettaessa toisiaan, ja toisinaan ääniä. Ja suuri osa tästä merkitsee jotain vain suhteessa muuhun: katto on seinien _päällä_, laatta avaa _tuon_ oven, koko homma on täynnä _jos tämä niin tuo_ -tyyppisiä riippuvuuksia.

Kaikki on myös ripoteltu ympäriinsä. Godotissa laatikko on skenetiedoston solmu, jolla on transform, sen mesh on alisolmu, sen collision shape on toinen alisolmu omalla muodollaan ja offsetillaan, ja se mikä saa sen tekemään yhtään mitään asuu skriptissä jossain aivan muualla. Joten jokainen palanen kuvataan erikseen, eri kontekstissa, ja pelkkä teksti on muutenkin aika kehno tapa kuvailla suurinta osaa tästä. Vaikka mallista tulisi kuinka älykäs, se ei maagisesti tajua mitä vittua fysiikkamoottorissa tapahtuu, ellei sillä ole kunnollista pääsyä skeneen pelkkien kuvakaappausten lisäksi.

**[FIGURE object-facts: where one object's facts live: transform in the scene file, collider in a component, behaviour in a script]**

Ja toki agentti, jolla on täydet oikeudet moottoriin, _voi_ käydä avaamassa törmäysmuodon ja lukea painolaatan skriptin, eikä se tusinan solmun skenessä ole temppu eikä mikään. Kuvittelepa kuitenkin muokkaavasi huonetta jossain Hollow Knightin kaltaisessa pelissä: siellä on seinä jonka voi rikkoa päästäkseen salaisuuteen, vihollisia jotka lähtevät perään tietyn etäisyyden päästä, portti joka lukittuu pomotaistelun ajaksi, vipu joka spawnaa tasanteita jonnekin muualle, ja kamerarajat jotka määräävät mitä pelaaja edes näkee. Lisää tuohon huoneeseen yksi tasanne, ja se voi mahdollistaa portin ohittamisen, pudottaa pelaajan suoraan vihollisen aggro-alueelle tai paljastaa salaisuuden paljon aiottua aiemmin. Mikään näistä ei lue tasanteessa itsessään, vaan muiden objektien skripteissä ja etenemislipuissa, toisinaan jopa toisissa huoneissa.

Yksittäinenkin objekti koostuu kolmesta muodosta (mesh, collider ja trigger), ja niistä vain yksi näkyy kuvakaappauksessa.

**[FIGURE plate-layers: the crate on the plate, with the mesh, collider and trigger as layers you can toggle]**

Ja kun agentti sitten lähtee kaivelemaan, sen on tehtävä kaikki taas uudelleen seuraavalla muokkauskerralla: avattava nodet, lapsimuodot ja skriptit ja selvitettävä samat faktat puhtaalta pöydältä. Jos tasossa on muutama sata tällaista objektia, siinä kuluu valtavasti tokeneita sellaisten asioiden uudelleenlöytämiseen, jotka eivät edes muuttuneet (mistä johtuu tokenmaxxing).

Osa asioista ei tosin ole missään tiedostossa. Jos ovi pysyy auki viisi sekuntia sen jälkeen, kun jokin astui viimeksi painolaatalle, kaksi pelikertaa täsmälleen samoilla objekteilla täsmälleen samoissa paikoissa voi jättää oven eri tiloihin, ja sen näkee vain ajamalla peliä ja nappaamalla sen oikealla hetkellä. Unity ei myöskään laukaise exit-tapahtumaa, kun collider tuhoutuu tai deaktivoituu ollessaan triggerin sisällä (se lukee suoraan [dokumentaatiossa](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Collider.OnTriggerExit.html)), joten jos laatikko tuhoutuu laatan päällä, ilmeisimmällä tavalla koodattu laatta jää vain painetuksi ikuisesti.

Kuvakaappauksetkaan eivät tässä juuri auta. Godot osaa piirtää törmäysmuodot pelin pyöriessä (`Debug → Visible Collision Shapes`), mutta agentin pitää tajuta laittaa se päälle, eikä silloinkaan kuvassa näkyvä suljettu ovi kerro, epäonnistuiko sääntö, eikö laatikko olekaan sellainen jota laatta laskee, vai onko ovi vain yhä liikkumassa. Jokainen näistä elää eri tallenteessa (renderöinti, fysiikkanäyte, käyttäytymisloki, joskus jopa ovimoottorin ääni), joten pelin yhdenkään hetken kunnolliseen kuvaamiseen tarvitaan tavallaan ne kaikki ajallisesti kohdistettuina.

**[FIGURE tps-level: Godot's TPS Demo level in the editor, collision shapes and gizmos drawn over a room built from hundreds of nodes]**

### Matematiikan viritteleminen

Itse aritmetiikka on näille malleille triviaalia: annat niille vain Python-ajoympäristön, ja ne laskevat liukulukuja yhteen yhtä hyvin kuin mikä tahansa muu. Vaikea osuus on valita, mitkä luvut summaan otetaan mukaan, mikä tarkoittaa sen tietämistä, mitä ne _tarkoittavat_ tietylle objektille, kuten miten suuri se on, missä sen reunat ovat tai mikä sivu on sen yläosa.

Kuvitellaan, että haluat laittaa katon neljän seinän päälle. Tarvitset seinien sijainnit ja korkeudet, tiedon siitä mikä seinän tahkoista lasketaan yläpinnaksi, katon oman koon, missä sen pivot on, ehkä rotaation ja tiedon siitä, mikä suunta moottorissa on ylöspäin. Eikä tuo viimeinen ole edes sama kaikkialla; Godotissa ja Unityssa ylös on $+y$, Unrealissa $+z$ (ja senttimetreinä), ja Godot määrittelee suunnan eteenpäin arvoksi $-z$, kun taas Unityssa se on $+z$. Godotin primitiivimeshit on myös keskitetty omaan origoonsa, joten jos haluat laatikon maahan, sitä on nostettava puolet sen korkeudesta, muuten seinien korkeudelle pudotettu katto vain uppoaa puoliväliin seiniä lol.

Python laskee tuon kaiken ilomielin täsmällisesti yhteen. Jos malli kuitenkin olettaa pivotin olevan keskellä, vaikka se on todellisuudessa kulmassa, katto päätyy sivuun täsmälleen saman verran joka ikinen kerta, ja teknisesti matematiikka on silti oikein :)

Toki agentti olisi voinut avata meshin ja tarkistaa, missä pivot todella on, mutta väärä arvaus ei heitä mitään virhettä, joten sillä ei ole mitään syytä käydä katsomassa. Oikeassa tasossa proppeja haetaan useista eri asset packeista, joista jokaisella on omat pivotinsa, oma skaalansa (senttimetrit tai metrit) ja oma käsityksensä siitä, mikä suunta on eteenpäin, joten agentin on pidettävä se hallussa tason jokaisen propin kohdalla.

**[FIGURE pivot-sum: the same sum with the pivot assumed in the centre and actually at a corner]**

Luulisi, että strukturoidun datan antaminen mallille ratkaisisi tämän, mutta yksinään se ei juuri auta. [FloorplanQA](https://arxiv.org/abs/2507.07644) antoi 15 mallille sisätilojen pohjapiirrokset JSON-muodossa, tekstiä sisään ja tekstiä ulos, ilman työkaluja. Etäisyydet ja kulmat sujuivat yksinkertaisissa pohjaratkaisuissa hyvin, mutta putosivat 35–60 prosenttiin todellisissa tiloissa, ja suunnittelutyyppiset tehtävät, kuten vapaan tilan tai lyhimmän reitin etsiminen, päätyivät jonnekin 5 ja 45 prosentin välille. Kun GPT-4.1:lle annettiin Python-tulkki, etäisyydet nousivat 56 prosentista 99 prosenttiin, mutta lyhin reitti ja laatikoiden sovittaminen menivät itse asiassa _huonompaan_ suuntaan. Ja tämä siis tilanteessa, jossa koko pohjapiirros annettiin valmiiksi puhtaana JSONina, kun taas pelimoottorissa toimivan agentin täytyy ensin kaivaa nuo luvut esiin.

### Ihmiset ovat epämääräisiä

Kukaan ei pyydä tasoeditoria siirtämään tuolia 0,35 yksikköä $+x$-akselilla lol. Ihmiset sanovat "vähän oikealle" tai "ikkunan viereen" tai "kauemmas seinästä".

"Vähän oikealle" ei kerro, kenen oikeasta on kyse (kameran, tuolin itsensä vai pelimaailman), vaikka editorissa ihmiset tarkoittavat lähes poikkeuksetta oikeaa ruudullaan. "Vähän" ei myöskään ole mikään etäisyys; mukille ja rakennukselle ne ovat aivan eri asioita, joten sen on skaalauduttava johonkin, kuten objektin kokoon tai etäisyyteen naapuristaan. Mukana on usein myös tavoite: "vähän oikealle" tarkoittaa oikeasti "kunnes se on linjassa ikkunan kanssa", jättäen ikkunan mainitsematta.

**[FIGURE frames: "a bit to the right" drawn in the camera's, the chair's and the world's frame]**

Tällaisen selvittäminen on mallin tehtävä, ja mallit ovat siinä hyviä, koska kyse on kielestä ja kontekstista. Hyvä malli osaa myös muuttaa kehotteen "laita se linjaan ikkunan kanssa" koordinaatiksi, siihen vain menee hetki (luvun 4 uusinta-ajossa Opus sai jokaisen epämääräisen jatkopyynnön oikein geneerisen moottori-MCP:n kautta, noin 3,6-kertaisessa ajassa). Epämääräiset pyynnöt, jotka todella tekevät hallaa oikeassa pelissä, ovat pikemminkin luokkaa "tämä huone tuntuu tyhjältä" tai "hyppy ennen pomoa on liian rankaiseva", jolloin kohteena on kokonainen peliosuus, joukko objekteja ja se, miltä ne tuntuvat yhdessä.

## Suunnittelulähestymistavat

Kaikissa näissä kolmessa malli joko arvaa (mitä muut objektit tekevät, mitkä luvut summaan kuuluvat, kuinka paljon "vähän" on) tai selvittää sen kunnolla ja polttaa samalla kasan tokeneita, ja mitä isompi taso, sitä pahemmaksi kumpikin muuttuu. Niinpä valitsemani lähestymistapa pitää mallin kokonaan erossa geometriasta. Muistiinpanoissani sääntönä oli "luo rajoitteilla, kuvaile suhteilla, varmista invarianteilla", ja suurin osa järjestelmästä pohjautuu siihen. Ehkä yli-insinöröin sitä hieman (agentti, jolla on täysi pääsy moottoriin ja Python-ajoympäristö, pääsee kyllä usein maaliin omin päinkin), mutta se pääsee sinne hitaasti, ja tulosten luotettavuuden kannalta se oli melko tärkeää.

**[FIGURE pipeline: the pipeline: voxel map, relations, model, abstract actions, solver, checks, and the loop back]**

Vokselikartta, suhteet ja abstraktit toiminnot tulivat ehdottomasti rakennetuiksi, mutta erikoistuneet mallit ja myöhemmin esitellyt skaalausideat jäivät tekemättä.

### Mitä malli näkee

Kaiken taustalla on skenestä luotu vokselikartta, joka on rakennettu collidereista ja mesheistä. Mallille ei näytetä siitä mitään; se on olemassa siksi, että koodi voi vastata tilallisiin kysymyksiin tarkasti (mikä koskettaa mitäkin, mikä kannattelee mitäkin, mikä on minkäkin sisällä, mahtuuko tämä juttu tähän) ilman, että mallin tarvitsee arvailla mitään.

Kyseisestä kartasta käsin se objekti, jonka parissa malli työskentelee, kuvataan suhteina koordinaattien sijaan: niinpä katto on `on` seinien päällä, tuoli on `near` ikkunaa ja `facing` pöytää, ja ovi on jossain tuolin takana noin kahden metrin päässä. Suunnat ja etäisyydet jaetaan kategorioihin sanoiksi, joita ihminenkin käyttäisi, ja ne mitataan objektin omasta näkökulmasta, minkä ansiosta "ovi on selkäni takana" käy mallille järkeen.

Yhden tuolin kohdalla mallin lukema teksti näyttää suunnilleen tältä:

```text
chair_03   living_room/W-wall, by window_01
  on       floor
  facing   table_01
  near     window_01 (close), sofa_01 (medium)
  around   ahead: table_01 1-2m · left: window_01 <1m · behind: door_02 2-3m
```

Ensimmäinen rivi on tuolin osoite kentässä ja loppuosa on sen naapurustoa, jossa jokainen suunta mitataan siitä, mihin tuoli osoittaa. Sen sijaan, että koko skene tungettaisiin sen promptiin, malli pyytää tätä työkalukutsulla aina tarvitessaan. Tämä on käytännössä luvussa 2 tehtyä kaivelua, jonka koodi hoitaa kerran ja pitää ajan tasalla.

Malli sai myös kameran asennon (pose), koska ”hieman oikealle” tarkoittaa yleensä oikealle näytölläsi, joten se pystyi lukemaan suunnan joko objektin tai kameran näkökulmasta sen mukaan, mitä pyyntö tarkoitti.

Kaiken tuon laskeminen muuttuu kuitenkin raskaaksi isoissa skeneissä. Relaatio on fakta kahden objektin välillä, joten $n$ objektille on

$$
\binom{n}{2} = \frac{n(n-1)}{2}
$$

mahdollista paria, mikä tekee noin 5 000 sadan objektin skenessä ja noin 500 000 tuhannen objektin skenessä. Suuri kenttä, jossa tapahtuu paljon, vaatii niiden uudelleenlaskentaa aina, kun jokin muuttuu. Sen tekeminen tehokkaasti on se osa, jota en ehtinyt rakentaa, mutta näistä ideoista lähtisin liikkeelle:

- Yksi harva vokselioktree (sparse voxel octree) koko skenelle objektikohtaisen ruudukon sijaan, jolloin mitään ei tallenneta kahdesti ja muutos vokseloi uudelleen vain ne solut, joita se koski.
- Relaatiot vain objektin $k$ lähimpään naapuriin sekä siihen, mikä kannattelee tai sisältää sitä, ei koskaan jokaiselle parille, jolloin määrä kasvaa kaavan $n \cdot k$ eikä $n^2$ mukaan, ja suodattimen ansiosta vain oleelliset päätyvät promptiin asti.
- Tarkkuus, joka heikkenee etäisyyden kasvaessa, vähän kuin piirtoetäisyys pelissä. Muokattava objekti saa täyden relaatiojoukkonsa, sen naapurit saavat listan ja tärkeät relaatiot, kauempana oleva huone saa välimuistiin tallennetun yhteenvedon, joka lasketaan uudelleen vain, jos jokin siinä muuttuu, ja sen takana se on vain osoite kuten `kitchen/NE-corner`.

**[FIGURE lod-rings: render-distance rings around the object being edited: full relations, neighbour list, room summary, address]**

Suunnitelmassa muokattavalle objektille budjetoitiin karkeasti 200 tokenia, kun taas koko 100 objektin skenen raakojen transform-tietojen ahtaminen promptiin veisi tuhansia, ja jokainen relaatio siinä on jotain, minkä koodi voi tarkistaa.

**[FIGURE relation-view: the same scene as raw transforms, next to the relation view the model reads]**

### Mitä malli tekee

Malli ei myöskään tuota koordinaatteja suoraan, vaan se saa joukon abstrakteja toimintoja työkaluina (kuten `attach(roof, walls.top)`, `place_on(lamp, desk)` tai `align(chair, window.center)`), ja solver muuntaa ne tarkoiksi sijainneiksi. [Holodeck](https://arxiv.org/abs/2312.09067) havaitsi saman jaon huoneiden asetteluissa jo vuonna 2023 GPT-4:n kanssa: kun LLM kirjoitti objektien koordinaatit itse, ihmiset arvioivat huoneet suunnilleen samantasoisiksi kuin satunnaisesti pudotellut objektit (0,36 vs. 0,37), lähinnä törmäysten ja seinien ulkopuolelle päätyneiden esineiden takia. Kun se sen sijaan kirjoitti tilallisia rajoitteita solverille, huoneet saivat pisteet 0,71.

Katon kohdalla tämä toimii siksi, että prefabeissa on socketit, jotka ovat kiinnityspisteitä sijainnilla, suunnalla ja tagilla, joka kertoo, mitä siihen voi kiinnittää (vaikkapa seinän yläreuna hyväksyy katon reunan). Kun malli sanoo `attach(roof, walls.top)`, solver napsauttaa katon kiinni näihin socketeihin, ja niin kauan kuin socketit ovat oikein, vinoon mennyttä kattoa ei vain voi syntyä. Juuri näin kenttäsuunnittelijat toimivat jo nyt, he käyttävät ruudukkoon kohdistusta (grid snapping), kohdistustyökaluja ja snap-pisteillä varustettuja modulaarisia paketteja paljon enemmän kuin näppäilevät koordinaatteja.

Tears of the Kingdom tekee saman pelaajille. Ultrahandilla napataan lankku tai tuuletin, sitä pidetään jotain muuta vasten, ja peli näyttää, mihin ne tarttuvat, ja liimaa ne yhteen siinä kohtaa. Kukaan peliä pelaava ei koskaan syötä kiertokulmia käsin, ja silti ihmiset rakentavat autoja, lentokoneita ja aidosti kirottuja sotakoneita, jotka todella toimivat, koska peli hoitaa tarkan osion ja pelaaja vain kertoo, mikä menee minnekin.

**[FIGURE totk-ultrahand: Ultrahand in Tears of the Kingdom: a part held against another snaps and glues where the game says, and the finished build drives]**

Koot toimivat samalla tavalla. Yksi alussa huomaamistani epäonnistumisista oli maasto, joka oli väärän kokoista siihen tarkoitetulle sisällölle, joten sen sijaan, että malli arvaisi koon, säiliön koko määritetään sen mukaan, minkä pitää mahtua sisään, jotain tyyliin `fit_contents(hill, house + spacing)`, ja solver hoitaa luvut.

**[FIGURE sockets: a wall's top socket and the roof's edge socket snapping together]**

Silläkin on paljon väliä, kuinka korkean tason toimintoja käytetään. `set_position(x, y, z)` on liian matala, se heittää mallin suoraan takaisin koordinaattien pähkäilyyn (tällä askelmalla luvun 4 geneeriset MCP-ajot olivat). `build_house()` on liian korkea, siinä vaiheessa on jo kirjoitettu proseduraalinen generaattori ja malli vain valitsee, mitä niistä kutsua. `attach(roof, walls.top)` sijoittuu tähän väliin, jolloin malli valitsee yhä, mikä katto menee millekin seinille, mutta matematiikkaa sen ei tarvitse hoitaa.

**[FIGURE action-ladder: the action ladder: set_position too low, attach in the middle, build_house too high]**

Ajatuksena oli, että jokainen muutos kulkisi jonkin näistä toiminnoista läpi, joskin pelimoottoriin pääsevä agentti voi aina kiertää työkalunsa (luvun 4 geneeriset ajot tekivät juuri niin, kun `add_node` petti ne), joten toimintojen on oikeasti oltava se helpompi tie. Uusinta-ajossa ne olivatkin, eivätkä abstraktit ajot koskeneet skenetiedostoon koskaan suoraan. Jokaisella muutostyypillä on myös omat ongelmansa. Muokkaaminen siirtää asioita, jotka ovat jo siellä, mutta poistamisen täytyy kaskadoitua (jos poistat seinän, jonkin täytyy päättää, mitä sen päällä olevalle katolle ja siinä olevalle ovelle tapahtuu). Mallissa `attach(roof, walls.top)` tallennetaan rajoitteena, joten seinän poistaminen näkyy tarkistuksissa rikkinäisenä viitteenä sen sijaan, että katto leijuisi ilmassa.

Tavaran lisääminen on vaikeampaa, kun skenessä on liikkuvia osia, koska uusi objekti muuttaa sitä, mitä ne tekevät. Se on melko monimutkainen ongelma, johon ei mielestäni ole vielä lopullista ratkaisua. Se mitä pystyin tekemään, oli seurata kaiken tilaa, antaa se mallille ja katsoa, mitä se tekee sillä.

Se on kuitenkin hallittavampaa kuin miltä kuulostaa, sillä kenttä pysyy editoitaessa enimmäkseen paikoillaan. Paljon asioita liikkuu pelin pyöriessä, mutta useimmilla liikkuvilla osilla on aloituspositio, joten mallille skene on ikään kuin semideterministinen ja suurin osa työstä oli sen kuvailemista hyvin. Oven ajastin ja luvun 2 puuttuva exit-tapahtuma ovat tuon rajan toisella puolella, ne tulevat esiin vasta pelin pyöriessä.

Epämääräiset ohjeet hoidetaan enimmäkseen relaatioiden avulla. Kun joku sanoo "vähän oikealle", mallilla on jo tuolin naapurit suuntineen ja etäisyyksineen, joten sillä on kehys, mittakaava ja lista asioista, joihin tuoli kenties halutaan kohdistaa, ja se vain valitsee relaation ja antaa ratkaisijan selvittää etäisyyden. Niinpä "siirrä tuolia vähän oikealle", kun sillä puolella on ikkuna, muuttuu muotoon `align(chair, window_01.center)` hatusta heitetyn 0.35:n sijaan.

Samat predikaatit toistuvat jokaisessa vaiheessa, joten malli lukee `on(roof, walls)`, pyytää `place_on(roof, walls)`, ja jälkikäteen tarkistus varmistaa `supported(roof)`. Epäonnistunut tarkistus menee suoraan takaisin agentille samaan tapaan kuin kaatuva testi menisi. Se kattaa tosin vain säännöt, jotka joku oikeasti kirjoitti ylös (luvun 4 tasohyppely näyttää, mitä tapahtuu, kun kukaan ei kirjoittanut). Nuo tarkistukset ajetaan vain muutosta lähellä oleville soluille seuraten sitä, mikä tukee mitäkin, joten katon siirtäminen ei tarkista koko kenttää uudelleen.

Uusi predikaatti lisätään vain, jos on olemassa deterministinen funktio, joka laskee sen annetulla toleranssilla. Jotain "sottaisen" kaltaista ei voi laskea tarkasti, joten se pysyy opittuna pisteytyksenä, kunnes joku määrittelee sen täsmällisesti (vaikkapa objektitiheys per solu), ja näin kaikki ratkaisijan ja tarkistusten pohjana oleva pysyy täsmällisenä.

### Asioiden osoittaminen

Mikään malli ei aseta kaikkea oikein, joten paljon riippuu siitä, kuinka helposti ihminen voi korjata sen, ja peleissä sitä on aika vaikea tehdä chat-ikkunassa. "Voitko siirtää tuota tasoa" jättää mallin pähkäilemään, mikä taso "tuo" on, ja tasoja vilisevässä kentässä pelkät sanat eivät kerro sitä sille.

Niinpä otin inspiraatiota [Agentationista](https://agentation.dev), jolla voi klikata elementtiä verkkosivulla ja antaa sen koodausagentille tarkkana viitteenä kuvauksen sijaan. Editorissa voi klikata objektia, aluetta tai vain pistettä skenessä, ja malli saa sen viitteeksi. "Siirrä tuota vähän ylöspäin" sisältää silloin selkeän "tuon", ja sen ympärillä olevat relaatiot antavat mittakaavan ilmaisulle "vähän". Jokainen klikkaus välitti mallille objektin id:n, tarkan klikatun pisteen pelimaailmassa (joten alueet ja tyhjät kohdat toimivat myös), sen ympärillä olevat relaatiot sekä kuvakaappauksen senhetkisestä näkymästä.

**[FIGURE click-reference: click an object in the scene and watch the reference the model receives]**

Klikkaaminen vaatii kuitenkin edelleen oman tekemisen keskeyttämistä palautteen antamiseksi, joten idea, jota veisin pidemmälle, on antaa ihmisten antaa palautetta pelatessaan. Kävelet kentän läpi ja puhut: "tämä hyppy on liian pitkä", "laita laatikko tähän", "siirrä tuota vähän taaksepäin". Litteraatissa on aikaleima jokaiselle sanalle, ja pelimoottori tietää, mitä ruudulla näkyi ja mihin katsoit minäkin hetkenä. Joten jokainen "tämä", "tuo" ja "tähän" voidaan kohdistaa tarkoitettuun objektiin tai pisteeseen, ja välittää mallille viitteenä kyseisen hetken kuvakaappauksen kera.

Äänen ja osoittamisen yhdistäminen ei ole uutta: Richard Boltin [Put-that-there](https://www.media.mit.edu/publications/put-that-there-voice-and-gesture-at-the-graphics-interface/) teki niin seinänäytöllä jo vuonna 1980, mutta se ymmärsi vain pienen kiinteän sanaston, kun taas nykyään toisessa päässä oleva juttu osaa oikeasti päätellä, mitä "vähän kauemmas" tarkoittaa.

### Erikoistuneet mallit

Joihinkin kysymyksiin ei vain ole tarkkaa vastausta, kuten näyttääkö tämä keittiöltä tai onko tämä järjestely jotenkin outo, ja sellaisia varten suunnitelmana oli tuoda erikoistuneita malleja työkaluiksi. Asettelujen ehdottaja ehdottaisi järjestelyjä, visuaalinen kriitikko katsoisi renderöintejä ja pisteyttäisi ne, ja tyylipisteyttäjä hoitaisi sotkuisuuden kaltaisia asioita ja arvioisi, näyttääkö kaikki kuuluvan yhteen. Ne tosin vain ehdottaisivat ja pisteyttäisivät. Sijoittelu menisi silti ratkaisijan läpi, ja sijoitus jäisi voimaan vain, jos tarkistukset menisivät läpi. Lopulta mitään niistä ei rakennettu, minut pysäytettiin ennen kuin ehdin niihin asti.

## Varhaisia tuloksia

Sijoittelun luotettavuus nousi noin 65 prosentista 98 prosenttiin 94 ajon aikana, kun GPT Astra ja Sonnet laskettiin yhteen. Suurin osa tuosta parannuksesta oli Sonnetin ansiota, sillä Astra oli melko hyvä jo ilman työkaluja, se vain on huomattavasti kalliimpi. Työkalut siis nostavat halvemman mallin lähelle sitä, missä kallis malli jo on, ja odottaisin samaa avoimen painotuksen malleilta kuten Kimi K3:lta tai DeepSeekiltä, joskaan en ole kokeillut niitä.

Luotettavuus muuttaa myös kustannuksia. Jos jokainen yritys onnistuu todennäköisyydellä $p$ ja uudelleenyritykset ovat toisistaan riippumattomia (agenttisilmukassa ne eivät oikeastaan ole, koska uudelleenyrityksen edessä on epäonnistunut tarkistus, joten pidä tätä karkeana arviona), hyväksytty sijoitus vaatii keskimäärin $1/p$ yritystä:

$$
\frac{1}{0.65} \approx 1.54 \qquad \frac{1}{0.98} \approx 1.02 \qquad 1 - \frac{1.02}{1.54} \approx 34\%\ \text{vähemmän yrityksiä}
$$

Luku, jota itse asiassa katsoisin, on kuitenkin hinta per hyväksytty sijoitus, sillä hylätty yritys maksaa silti saman verran. Muokkauskustannukset kyllä putosivat silloin reilusti, en vain muista kuinka paljon, joten ajoin sen tätä postausta varten uudelleen todellisten lukujen kera alla.

**[FIGURE attempts: attempts per accepted placement, 1.54 against 1.02]**

### Uusinta-ajo

Tuo 65 %:sta 98 %:iin on peräisin siltä ajalta, joten tätä postausta varten rakensin pienen version abstrakteista toiminnoista ja ajoin joitakin testejä Godotilla itse. Sama malli (Opus 5.5 asetuksella xhigh), sama kehote, puhdas sessio joka kerta, ja ainoa muuttunut asia oli käyttöliittymä: geneerinen Godot MCP, joka muokkaa solmuja suoraan, tai abstraktit toiminnot. Kummallakin oli myös sama pääsy tiedostoihin, ja ne pystyivät ajamaan Godotia ja renderöimään kuvakaappauksia omasta skenestään. Opus on kalliimmasta päästä kuten Astrakin oli, joten kysymys tässä ei niinkään ollut siitä, pääsisikö se maaliin, vaan mitä sinne pääseminen maksaa.

Testejä oli neljä: introsta tuttu talo, olohuone kolmella epämääräisellä jatkopyynnöllä ("siirrä lamppua vähän oikealle", "laita nojatuoli ikkunan viereen", "siirrä sohvapöytää vähän lähemmäs sohvaa"), laatikko ja painolaatta -pulma luvusta 2 sekä tasohyppely, jossa oli portaat ja vähintään neljä hyppyä ylös maaliin. Godotissa pyörivä tarkistusohjelma pisteytti jokaisen skenen (päällekkäisyydet, leijuvat esineet, osoittaako sohva kohti televisiota, aukeaako ovi oikeasti, kun laatikko työnnetään painolaatalle, onko jokainen hyppy tehtävissä pelaajan oikealla ohjaimella), eikä mikään siitä ollut malli.

**[FIGURE runs: same model, same prompt, two interfaces: a carousel of the four tests, generic MCP and abstract actions side by side, with each run's time, output tokens, cost and checker result]**

Abstraktit ajot olivat 3,6–6,4 kertaa nopeampia, käyttivät 3,9–6,6 kertaa vähemmän tulostokeneita ja maksoivat \$0.59–\$0.99 per ajo verrattuna \$1.84–\$2.84:ään. Oikeellisuuden suhteen ne olivat lähempänä toisiaan. Opus sai talon oikein yleisellä MCP:llä, vaikkei se juuri käyttänytkään sitä. MCP:n `add_node` pudottaa vaivihkaa vektorien ominaisuudet pois, joten yleisen talon ja tasohyppelyn ajot lukivat sen lähdekoodin, tajusivat tilanteen ja kirjoittivat scene-tiedoston käsin (tasohyppelyajo teki 3 MCP-kutsua ja 41 tavallista). Hyvä malli riittävillä oikeuksilla pääsee siis kyllä maaliin omillaan, siihen vain meni 427 sekuntia 96:n sijaan. Olohuone läpäisi kaikki 47 tarkistusta kummallakin, epämääräiset jatkopyynnöt mukaan lukien, ja yleinen ajo vei 530 sekuntia 149:n sijaan.

Yleiset ajot saivat jokaisen scenen toimimaan, ja tasohyppelyssä yleinen ajo pärjäsi itse asiassa paremmin kuin omani. Tarkistimeni tosin liputti painolaattapulmasta, koska laatan triggeri kattoi kummassakin ajossa vain 18 % sen näkyvästä meshistä ja sääntö vaati 80 %, mutta laatikko ylsi triggeriin riippumatta siitä, missä kohtaa laattaa se oli, joten asialla ei ollut pelaamisen kannalta väliä. Abstrakti ajo tasohyppelyssä läpäisi jokaisen hyppytestin, mitä työkaluista löytyi, ja salli silti pelaajan ohittaa tasoja (kaksi hyppyä, vaikka kehotteessa pyydettiin neljää), koska työkalut tarkistavat vain yhden hypyn kerrallaan eikä kukaan ollut kirjoittanut sääntöä koko reitille. Kyseinen kenttä on myös aika lailla slopin määritelmä, mihin pureudun luvussa 5.

Kyse on tosin vain yhdestä ajosta per rajapinta per testi (kaksi painolaattapulmalle), ja scenet ovat pikkuruisia, lähempänä pelimoottorin tutoriaalia kuin peliä. Kyseessä on siis demo helpoimmasta päästä eikä mikään benchmark, ja abstraktit työkalut oli rakennettu näitä testejä silmällä pitäen (tarkoitusta varten tehty abstraktio yleiskäyttöistä editoria vastaan, mikä tavallaan on koko pointtikin). Muutama komentorivikutsu kummallakin puolella myös estyi käyttöoikeusasetusteni takia; yksi niistä oli abstraktin ajon yritys ajaa oma testiscriptinsä.

## Mechanics, UI and vibes

Halusin mallien myös suunnittelevan mekaniikkoja, jotka tuntuvat hyviltä, mikä on eri tason ongelma, sillä mekaniikka voi toimia ja tuntua silti huonolta.

Hyppy on helppo esimerkki, sillä painovoima plus impulssi ylöspäin tuottaa toimivan hypyn. Celesten hypystä tekee hyvän tuntuvan pino pieniä armollisuuskikkoja sen päällä, ja koska Celesten kehittäjät julkaisivat [player code](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs) -lähdekoodin vuonna 2018, ne voi nähdä suoraan sieltä. `JumpGraceTime = 0.1f` antaa sinun hypätä vielä kymmenesosasekunnin kielekkeeltä juoksemisen jälkeen, ja `UpwardCornerCorrection = 4` tönäisee sinua jopa 4 pikseliä sivulle katonkulman ohi, johon muuten kolauttaisit pääsi. Mitään näistä ei tarvita siihen, että hyppy toimisi, mutta ne ovat iso syy siihen, miksi se tuntuu reilulta.

**[FIGURE celeste-jump: a coyote jump from Maddy Thorson's GIF with the 0.1 s grace window drawn past the ledge, beside her corner correction GIF]**

Näitä kutsutaan yleensä grace-mekaniikoiksi. Ihmiset huomaavat reunan myöhässä ja painavat hyppyä muutama frame sen jälkeen, kun ovat jo astuneet tyhjän päälle, eivätkä he pelaa yksi syöte kerrallaan kuten botti tekisi. Korjaukset tulevat enimmäkseen pelitestauksesta: joku katsoo, kun pelaajat putoavat kielekkeiltä, joilta he olivat varmoja hypänneensä, ja muuttaa peliä niin, että se tekee sen, mitä pelaaja tarkoitti.

Jos agenttien siis aiotaan antaa tehdä pelejä, niiden täytyy jollain tapaa ottaa huomioon se, miten ihmiset oikeasti pelaavat, ja minulla on yhä vähän vaikeuksia hahmottaa, miltä se näyttää. Paras arvaukseni ovat abstraktit ehdot tai käyttäytymistestit, jotka kuvaavat ihmisen tapaa pelata (myöhästyneet syötteet, karkea tähtäys, mutkitteleva liike), jotta agentti voi suunnitella niiden ympärille, sekä ihmispelitestaajan pitäminen mukana prosessissa jossain kohtaa. Automaattista pelitestausta on myös olemassa, mutta se tarkistaa lähinnä käyttäytymistä.

Se, antaako malli mitään pelkän painovoiman ja impulssin lisäksi, riippuu paljon kehotteesta ja siitä, sattuuko se tulemaan sen mieleen. Lopun saaminen luotettavasti vaatii, että ihminen tietää mikä grace window on ja pyytää sitä. Suurin osa ihmisistä, joille tätä rakensin, ei tiedä sitä, eikä heidän pitäisikään joutua tietämään. Koko ideana oli siirtää tekniset yksityiskohdat pois ihmiseltä, jotta aikaa jäisi luovaan puoleen.

Niinpä takaisinmallinsin mekaniikkoja peleistä, joiden tiedetään tekevän tämän oikein (Hollow Knight, Celeste, Ori ja muutama muu), ja kirjoitin jokaisen auki abstraktina referenssiluokkana. Koska kyseessä on luokka, agentti voi kopioida sen suoraan tai importata sen kirjastosta ja patchata tai hookata siihen kaiken, mitä peli vaatii tehtäväksi eri tavalla. En tosin koskaan päässyt laittamaan näitä hyppyjä pelaajien eteen rinnakkain sen kanssa, mitä malli kirjoittaa omillaan.

Tässä on riisuttu versio Celesten hypystä, pelkkä rakenne ja kommentit Celesten omilla arvoilla:

```yaml
# Reference class: platformer jump
# Values from Celeste's Player.cs
# Units: px, px/s, seconds

inputs:
  # held decides how high you go
  jump: pressed, held

state:
  - on_ground
  # time left to jump after a ledge
  - grace_timer
  # rising window while jump is held
  - var_jump_timer

tuning:
  jump_speed: 105     # upward
  gravity: 900
  max_fall: 160
  grace_time: 0.1     # JumpGraceTime
  var_jump_time: 0.2  # VarJumpTime
  # gravity halves under this speed
  # at the apex, while jump is held
  half_grav_below: 40
  # UpwardCornerCorrection, in px
  corner_correction: 4

why:
  grace_time: >
    players often press jump late,
    and without it the game feels
    like it ate the input
  var_jump_time: >
    tap for a short hop, hold for a
    full jump, all on one button
  half_grav_below: >
    the apex hangs a bit, so
    landings are easier to aim
  corner_correction: >
    nicking a ceiling corner slides
    you past it instead of killing
    the jump

checks:
  # the model's version must pass
  - jump 0.09 s after a ledge: jumps
  - jump 0.11 s after a ledge: falls
  - hold vs tap: hold peaks higher
  - head clips a corner by 3 px:
      keeps rising, shifted sideways
```

UI-puoli toimi samalla tavalla. Valikot, HUDit ja tavaraluettelot purettiin auki Ghidralla, Il2CppDumperilla, Il2CppInspectorilla ja muutamalla muulla työkalulla, ja ne kirjoitettiin samanlaisiksi importattaviksi referenssiluokiksi. Ne olivat peräisin Celestestä, Hollow Knightista, Orista ja muutamasta muusta indie-pelistä, aina bullet helleistä tasohyppelyihin ja roguelikeihin. Indie-pelit toimivat parempina referensseinä, koska niissä ollaan usein luovempia UI:n suhteen, vaikka haluaisinkin jossain vaiheessa käydä läpi myös AAA-pelejä niiden viimeistelytason vuoksi. Kuten mekaniikkojenkin kohdalla, agentin ei ole tarkoitus käyttää niitä sellaisenaan, osittain tekijänoikeuksien vuoksi ja osittain siksi, että ideana on tarjota pohja, jota agentti voi kustomoida ja jonka päälle se voi rakentaa oman versionsa.

### Mikä tekee pelistä sloppia

Mielestäni slop on sitä, mitä syntyy, kun pelistä puuttuu inhimillinen kosketus. Mekaniikat ovat niin yksinkertaisia, etteivät ne ole hauskoja, osat pysyvät hädin tuskin yhdessä kunkin toimiessa itsekseen mutta muodostamatta kokonaisuutta, eikä taustalla ole mitään todellista gameplay-silmukkaa tai tyylitajua. Suurin osa siitä palautuu eheyden puutteeseen.

Luvun 4 tasohyppely on hyvä esimerkki. Jokainen sen hypyistä on tehtävissä ja se läpäisi kaikki työkalujen tarkistukset, mutta silti se on vain rivi identtisiä palikoita, joita hypitään ylös, mukana oikoreitti, jota kukaan ei tarkoittanut jättää sinne. Orin Ginso Tree -kiipeäminen on vastakohta, sillä siinä noustaan ylös Bashaamalla vihollisten omista ammuksista, joten kenttä toimii vain ja ainoastaan kyseisen mekaniikan ansiosta.

**[FIGURE slop-platformer: the platformer from my abstract-actions run, a line of identical blocks that passes every per-jump check, next to Ori's Ginso Tree, where the way up is Bashing off the enemy's own shots]**

En tosin ole varma, miten koherenssia voisi oikeasti mitata. Pelaajana sen kyllä aistii, kyse on fiiliksestä, eikä minulla ole sille mittaria tai edes hyvää ideaa siitä, miten sitä voisi seurata tai pisteyttää. Vertailuluokat auttavat maun suhteen, koska agentti aloittaa mekaniikoista ja käyttöliittymistä, joista ihmiset jo pitävät, mutta ne eivät saa palasia loksahtamaan kohdalleen. Siksi pelinkehitys vaatii mielestäni edelleen nimenomaan ihmisiä mukaan.

### Tarkoituksen hahmottaminen

Kun joku sanoo jotain, agentin tai käyttöliittymän vastuulla on ottaa siitä irti mahdollisimman paljon tekemättä tyhmiä oletuksia. Sen täytyy siis pystyä kysymään lisätietoja ja jatkamaan kysymistä ilman, että se alkaa ärsyttää. Se on pitkälti UX-ongelma, eikä minulla ole siihen vielä hyvää vastausta.

[Noisy-ToolBench](https://arxiv.org/abs/2409.00557) havaitsi, että jos agentti saa ohjeen, josta puuttuu jotain, se keksii puuttuvan argumentin herkästi omasta päästään sen sijaan, että kysyisi sitä. Jokaista yksityiskohtaa kyselevän agentin kanssa ei kuitenkaan ole yhtään sen mukavampi työskennellä, joten uudemmissa tutkimuksissa keskitytäänkin esittämään vähemmän mutta parempia kysymyksiä. Esimerkiksi [SAGE-Agent](https://arxiv.org/abs/2511.08798) valitsee kysymyksensä sen perusteella, mistä se on kaikkein epävarmin. Se tekee 1,5–2,7 kertaa vähemmän kysymyksiä ja saavuttaa silti 7–39 % paremman kattavuuden monitulkintaisissa tehtävissä.

Horvitzin [mixed-initiative-käyttöliittymien periaatteet](https://www.erichorvitz.com/chi99horvitz.pdf) vuodelta 1999 kattavat jo suurimman osan tästä (paperi käsittelee Outlookin kalenteriavustajaa, ja se pätee edelleen):

- Toimi oma-aloitteisesti vain silloin, kun siitä on enemmän hyötyä kuin toimimatta jättämisestä.
- Kun olet epävarma siitä mitä toinen haluaa, käy tehokas vuoropuhelu ja punnitse turhan häiritsemisen hintaa.
- Kun olet epävarma, tee vähemmän mutta tee se oikein, jotta kumottavaa jää vähemmän.
- Pidä tuoreet vuorovaikutukset muistissa, jotta asioihin voi viitata luontevasti takaisin.

Skene tekee osasta tätä kevyempää, koska luvun 3 relaatiot ja osoittaminen tarjoavat agentille ja ihmiselle jo valmiiksi yhteisen viitekehyksen, eikä monia kysymyksiä tarvitse edes esittää. [GATE](https://arxiv.org/abs/2310.11589) -tutkimuksessa ihmiset kokivat mallin kysymyksiin vastaamisen vaativan vähemmän vaivaa kuin kehotteen kirjoittamisen, ja kysymykset nostivat esiin asioita, joita he eivät olleet tulleet ajatelleeksi. Juuri sitä ihminen, joka ei ole koskaan kuullutkaan armoikkunasta (grace window), oikeastaan tarvitsee.

## Vuorovaikutuskartat

Relaatiot kertovat, missä asiat ovat, mutta suurin osa siitä, mikä teki luvun 2 Hollow Knight -huoneesta vaikean, liittyy siihen, mikä vaikuttaa mihinkin: portti, joka lukittuu pomotaistelun ajaksi, viholliset, jotka alkavat jahdata kantaman sisälle tultaessa, rikottava seinä, jonka takana on salaisuus. Mikään tästä ei ole spatiaalista, eikä suuri osa ole edes lähellä kohdetta, johon se vaikuttaa. Ideana onkin toinen kartta relaatioiden rinnalle, sellainen joka kuvaa jokaista tapaa, jolla objekti voi muuttaa toista. En ole rakentanut siitä mitään, joten tämä luku kuvaa, miten tekisin sen.

Yhden ison graafin sijaan se on pino kerroksia samojen objektien päällä: missä asiat ovat (luvun 3 relaatiot), mikä on valaistu, mikä voi työntää, kantaa tai kaataa mitäkin, mikä laukaisee minkäkin (logiikka) ja mihin pelaaja voi oikeasti päästä oikealla ohjaimella. Kerrokset luetaan yhdessä, koska jokin yhdessä kerroksessa laukaisee yleensä jotain toisessa. Tears of the Kingdom -rakennelma on jo pieni esimerkki tästä: ohjaussauva kytkee siihen liimatut tuulettimet päälle, tuulettimet työntävät lauttaa ja lautta pysyy koossa vain niistä kohdista, joihin osat on oikeasti liimattu.

Suurin osa siitä on kylmää. Mitkä signaalit on kytketty, mitkä huoneet yhdistyvät toisiinsa, mitä staattinen geometria on, kaikki tämä muuttuu vain, kun joku lisää objektin tai koodaa skriptin kytkennät uusiksi, joten se välimuistitetaan ja tiivistetään samalla tavalla kuin kaukaiset huoneet luvussa 3. Kuuma osa on reaaliaikaista tilaa (ovi on auki, vartija hälytystilassa, ajastimessa 3 sekuntia jäljellä, pomotaistelu kesken) sekä kaikki, mihin nykyinen muokkaus ulottuu, ja se luetaan kokonaisuudessaan. Hyvää osaa kylmästä puolesta ei sitäkään tarvitse mallin selvittää. Godot-skenetiedostot listaavat signaalikytkennät jo suoraan `[connection signal=... from=... to=...]` -riveinä, Unity tallentaa UnityEvents-tapahtumat skeneen, ja se, mitkä triggerialueet kattavat minkäkin, saadaan suoraan vokselikartasta.

Toisin kuin piirtoetäisyys luvussa 3, kuuma osa riippuu siitä, mikä on kytkettynä, ei etäisyydestä. Muokkaus tekee kuumaksi kaiken, mihin se on kytketty, riippumatta siitä kuinka kaukana se on, ja aivan vieressä oleva laatikko pysyy kylmänä, jos mikään ei yhdistä niitä.

### Sequence break

Ensimmäisenä esimerkkinä ajatellaan vaikkapa pientä metroidvaniaa. Tuplahyppy on pomon takana, ylempien luolien on tarkoitus vaatia tuplahyppy, ja kaupungissa oleva NPC antaa sinulle esineen heti, kun pomon tila (flag) on asetettu. Suunnittelija siirtää yhtä alempien luolien tasoa puoli laattaa lähemmäs seinää, koska kyseinen hyppy tuntui pelitesteissä kömpelöltä.

Tämän seurauksena rako ylempien luolien kielekkeelle onkin saavutettavissa yhdellä hypyllä. Pääset siis ylempiin luoliin ilman tuplahyppyä ja ohitat pomon, flagia ei koskaan aseteta, ja NPC jää odottamaan taistelua, jota ei kenties koskaan käydä. Speedrunnerit kutsuisivat sitä ominaisuudeksi (ja joissain peleissä se tavallaan onkin), mutta suunnittelijan pitäisi voida päättää siitä tietoisesti. Hollow Knightissa on tunnettu tapaus Mantis Villagessa: loitsun heittäminen ilmassa pysäyttää putoamisen hetkeksi ja tönäisee taaksepäin, mikä riittää juuri laskeutumiseen kielekkeelle, jonne ei pitäisi vielä päästä (videoleikkeen pelaaja kertoo, että sillä saa Mantis Claw'n ennen Mothwing Cloakia).

**[FIGURE hk-skip: Hollow Knight's Mantis Village fireball skip: two spells cast in mid-air carry the knight onto a ledge it isn't meant to reach yet]**

Jokainen luvun 4 tarkistus menee tässä läpi, koska jokainen hyppy on edelleen tehtävissä. Ongelma on se, mihin pelaaja pääsee, mikä taas riippuu avatuista kyvyistä. Siksi kartta ylläpitää listaa saavutettavista paikoista kullekin kykysetille: yksi tuplahypyn kanssa ja toinen ilman. Siirto tuo ylemmät luolat listalle ilman tuplahyppyä, joten kaikki siellä oleva, minkä pitäisi vaatia se, tarkistetaan uudelleen. Samoin tarkistetaan pomo, flag ja niistä riippuva NPC. Tarkistus, joka epäonnistuu, on "mikään tuplahyppyä vaativa ei ole saavutettavissa ilman sitä", ja tuloksena saadaan tarkka reitti.

**[FIGURE seq-break: the same metroidvania room before and after a platform is nudged half a tile: before, the jump to the upper caves falls short; after, a single jump makes it and the player walks past the part that was meant to need the double jump]**

### Hiiviskelykentän valaistus

Toinen esimerkki on hiiviskelykenttä. Siinä kulkee reitti aulan läpi laatikkorivin heittämää varjokaistaletta pitkin, ja partioiva vartija huomaa sinut vain, jos olet valossa (Thief ja Splinter Cell laittoivat molemmat ruudulle valomittarin juuri tätä varten). Artisti käy läpi kenttää ja lisää aulaan soihdun, koska se on ruudulla liian pimeä hahmotettavaksi.

Soihdun valo pyyhkii varjokaistaleen pois, jolloin vartijan näkökenttä peittääkin reitin ja vartija siirtyy partioinnista epäluuloiseksi ja siitä hälytystilaan. Hälytys on kytketty vartijahuoneeseen ja holviin, joten lisäjoukot saapuvat kahden huoneen päähän ja hiiviskelyreitti koko tason läpi on mennyttä. Muutos oli pelkkä visuaalinen viilaus kaukana itse pelattavuudesta, ja aulan kuvakaappaus näyttää paremmalta kuin aiemmin.

Yleensä artisti tekee valaistuksen ja suunnittelija vartijat, joten soihtu on yhden ihmisen päätös ja sen rikkoma vartija toisen, eikä kumpikaan oikeastaan katso toisen tekemisiä. Kartalla kyse on kuitenkin yhdestä ainoasta ketjusta: valokerros kertoo, mitkä solut ovat valaistuja, vartija lukee sen päättääkseen näkeekö se sinut, ja hälytyskytkennät vievät tiedon seuraaviin huoneisiin. Pelimoottori tietää tarkalleen, mitkä solut ovat valaistuja, joten tarkistus voi suoraan kysyä, pääseekö sisäänkäynniltä holviin edelleen ilman, että vartija huomaa.

**[FIGURE stealth-light: an isometric stealth level where a torch added for readability wipes out the shadow route, the guard's sight cone covers it, the guard's state machine goes to alert, and the alarm reaches the next two rooms]**

### Breath of the Wildin kemia

Kahdessa ensimmäisessä joku kytki asiat käsin, vartijan hälyttimeen ja pomon lippuun. Breath of the Wild tekee suuren osan siitä sen sijaan säännöillä. Nintendo kutsuu sitä kemiamoottoriksi: tuli polttaa ruohoa ja puuta, palava ruoho synnyttää nousevan ilmavirtauksen, jolla voi liitää, metalli vetää puoleensa salamoita, eikä mitään näistä ole skriptattu millekään tietylle ruohotupsulle. Se syntyy luonnostaan elementtejä ja materiaaleja koskevista säännöistä, joita sovelletaan siihen, mitä missäkin sattuu olemaan. [Nintendon GDC 2017 -esityksessä](https://www.youtube.com/watch?v=QyMsF31NdNc) Takuhiro Dohta kuvaili fysiikkamoottorin olevan "sääntöpohjainen liikelaskuri" ja heidän moottorinsa "sääntöpohjainen tilalaskuri". Se toimii kolmella säännöllä: elementit (tuli, vesi ja jää, sekä heidän versiossaan tuuli ja sähkö) voivat muuttaa materiaalien, kuten puiden, kivien ja aseiden, tilaa, elementit voivat muuttaa toistensa tilaa, ja "materiaalit eivät voi muuttaa toisen materiaalin tilaa".

Kartta tarvitsee siis myös yhteyksiä, joita kukaan ei ole kytkenyt käsin, vaan jotka syntyvät säännöistä ja esineiden sijainneista. Kuvitellaanpa, että suunnittelija lisää pitkää ruohoa puusillan lähelle, jotta alue näyttäisi vähemmän paljaalta. Nyt vihollisleirin nuotiolta sillalle kulkee katkeamaton ketju syttyviä soluja, joten leirissä ammuttu tulinuoli voi polttaa sillan ja katkaista ainoan reitin pyhättöön. Yksikään skripti ei mainitse siltaa tai leiriä, ja asian huomaa vain kysymällä jokaiselta tulenlähteeltä, mihin syttyviin asioihin se kytkeytyy. Tämä taas on tilallinen kysymys, johon luvun 3 vokselikartta vastaa heti, kun sen solut kantavat materiaalitietoa.

**[FIGURE botw-chemistry: Breath of the Wild's chemistry in Nintendo's own GDC demo: a torch sets grass and a crate burning, then rain puts it out, with no script tying any of it together]**

### Tilakoneet

Suuri osa logiikkakerroksesta on kuitenkin tilakoneita (vartija partioi, epäilee tai on hälytystilassa; pomo elossa tai voitettu; pelaaja maassa, hyppäämässä tai syöksymässä), ja siitä en ole yhtä varma, ovatko mallit hyviä niiden suunnittelussa. Peleistä ei juuri löydy tutkimusta, mutta eräässä [McGillin tutkimuksessa](https://arxiv.org/abs/2604.00275) aiemmin tänä vuonna GPT-4o ja Claude 3.5 Sonnet laitettiin muuttamaan kirjallisia kuvauksia UML-tilakoneiksi. Tilat menivät enimmäkseen oikein (Sonnetilla F1 0,90), mutta tilasiirtymät jäivät jälkeen (0,75), ja suurin osa virheistä oli poisjääntejä. Kyseessä on kahdeksan oppikirjamaista esimerkkiä vanhemmilla malleilla, joten en vetäisi siitä liian suuria johtopäätöksiä, mutta sitä osasin odottaakin: tilat kuvaillaan yleensä suoraan tekstissä, kun taas ne siirtymät, joita kukaan ei muista mainita, kuten osuman ottaminen kesken syöksyn tai pomon kuoleminen portin vielä sulkeutuessa, tuppaavat unohtumaan. Puuttuva siirtymä ei myöskään heitä virhettä, vaan peli ei vain tee mitään kyseiseen tilanteeseen osuessaan.

Tällainen on kuitenkin asia, jonka koodi voi tarkistaa. Tilakone on äärellinen taulukko, joten jokainen tila voidaan rinnastaa jokaiseen tapahtumaan ja kaikki käsittelemätön merkitä, ja vuorovaikutuskartalta voidaan kysyä, onko jokin tila ylipäätään saavutettavissa tai odottavatko kaksi konetta toisiaan ikuisesti (portti odottaa pomoa, pomo odottaa pelaajan kulkevan portista). Malli siis ehdottaa koneita ja kartta tarkistaa ne.

### Miltä kartta voisi näyttää

Solmut ovat skenen objekteja sekä alueita, joilla ne sijaitsevat, ja kukin kantaa kerrosten tarvitsemat tiedot: materiaalinsa, taginsa (vaatii tuplahypyn, syttyvä, vartija) ja tilakoneensa, jos sillä sellainen on. Särmät on tyypitetty kerroksen mukaan, ja jokainen muistaa alkuperänsä. Kytketyt särmät luetaan suoraan skenetiedostoista, kuten signaaliyhteydet ja hälytysjohdotukset. Johdetut särmät lasketaan säännöistä ja sijainneista: mitkä solut valo peittää, mitkä syttyvät solut koskettavat toisiaan, mihin kielekkeille hypyllä yltää milläkin kyvyillä. Ehdotetut särmät ovat niitä, joita malli ehdottaa, ja ne pysyvät merkittyinä arvauksiksi, kunnes tarkistus vahvistaa ne.

Alueet ovat se, mihin kylmä osa tiivistetään, joten alue, johon kukaan ei koske, vie vain muutaman rivin kunkin sisältämänsä objektin sijaan. Tässä on sama sequence break uudestaan kyseisellä rakenteella, alkusysäyksestä sen nappaavaan tarkistukseen asti:

**[FIGURE map-structure: the interaction map's structure: objects and regions as nodes, typed edges marked wired, derived or proposed, cold regions folded into summaries, and the platform nudge heating its way to a failed check that returns the route]**

Tarkistukset ovat vain kartan päälle määriteltyjä sääntöjä. Osa on suunnittelijan kirjoittamia, osan malli ehdottaa ja ne pidetään, kun suunnittelija hyväksyy ne: mikään tuplahyppyä vaativa ei ole saavutettavissa ilman sitä, sisäänkäynniltä holviin pääsee ilman, että vartija huomaa, tuli ei voi levitä ainoalle pyhättöön vievälle sillalle, sekä edellä mainitut tilakonesäännöt. Ne ajetaan kuumassa osassa jokaisen muokkauksen jälkeen, mikä on kevyttä, koska vain se on voinut muuttua, ja jos jokin tarkistus epäonnistuu, se palauttaa reitin tai tapahtumaketjun, joka sen rikkoi.

Kenttäsuunnittelijat piirtävät tällaisia karttoja jo käsin. Ron Gilbertin [puzzle dependency charts](https://grumpygamer.com/puzzle_dependency_charts) ovat seikkailupeleille käytännössä juuri tätä, ja [Dormans](https://pcgworkshop.com/archive/dormans2010adventures.pdf) generoi toimintaseikkailutasoja lukoista ja avaimista koostuvista tehtävägraafeista jo vuonna 2010, joten perusajatus ei ole uusi. Erona tässä on se, että pelimoottori täyttää suurimman osan siitä ja agentti lukee sen jokaisen muokkauksen jälkeen.

## Monta agenttia, yksi skene

Oikeaa kenttää pääsee muokkaamaan moni käsi, joten heti kun agentit osaavat editoida sitä, seuraava askel on laittaa useampi asialle yhtä aikaa. Se on nopeampaa ja kukin saa pienemmän kontekstin työstettäväksi, mutta samalla se tuo takaisin kaikki ne ongelmat, joiden kanssa pelistudiot jo painivat kun useampi ihminen työskentelee samassa kentässä, plus muutaman uuden.

### Jako roolien mukaan

Ilmeisin jako tehdään rooleittain, aivan kuten studioillakin: yksi agentti hoitaa layoutia, toinen valaistusta ja kolmas virittelee pelimekaniikkoja. Edellisen luvun hiiviskelykenttä näyttää, mikä siinä mättää. Soihtu oli valaisijan heiniä ja vartija taas suunnittelijan, ja samalla tavalla jaetuilla agenteilla on tismalleen sama sokea piste. Valaistusagentin tehtävä on varmistaa, että käytävä hahmottuu ruudulla, eikä mikään sen työkaluissa kerro sille, että vartija näkee nyt pelaajan.

Kartta voi paikata tämän, koska se tietää kenen jutut ovat kenenkin. Joten kun valaistusagentin soihtu yltää vartijaan, muokkaus voisi odottaa, kunnes pelattavuusagentin tarkistukset menevät läpi. Jokaisessa huoneessa on kuitenkin valaistusta ja pelattavuutta, joten lähes jokainen muokkaus päätyisi odottamaan jonkun toisen tarkistusta. Siksi roolipohjainen jako ei mielestäni ole oikea ratkaisu.

### Niin kävi tätä postausta tehdessä

Törmäsin pieneen versioon roolijako-ongelmasta tehdessäni tämän postauksen hiiviskelykaaviota. Laitoin yhden agentin tekemään kentän layoutin harmaana blockoutina nimetyillä reiteillä ja merkeillä (pelaajan reitti, vartijan partiointi, soihdun paikka) ja toisen tekemään ulkoasun: materiaalit, valaistuksen ja renderöinnin. Siirrossa toiselle annettiin lyhyt ohje siitä, mitä toinen agentti ei saanut muuttaa. Layout toimi kuitenkin vain, jos kuutamo tuli tietystä suunnasta, ja se taas oli valaistusasetus eli kuului toiselle agentille. Oletusasetuksella varjokaistale kutistui noin 1,6 metriin eikä hiiviskelyreitti enää toiminut, joten ohjeeseen piti vääntää asia rautalangasta.

Toinen agentti, joka työsti eri kaaviota, lisäsi importin tiedostoon, jota se ei ollut vielä kirjoittanut, ja koko postaus kaatui minulla sen ollessa auki. Siinä mitä se rakensi ei ollut mitään vikaa, se vain pukkasi puolikkaan muokkauksen työtilaan, jota joku muu käytti parhaillaan.

### Jaetaan sen sijaan ominaisuuksittain

Se mitä minulla oli mielessä, muistuttaa enemmän sitä, miten tiimi pilkkoo ison muutoksen pull requesteiksi. Pystyvämpi malli, tai vain kalliimpi ajo, katsoo ensin koko muutosta, tyyliin ”lisää hiiviskelysiipi, jossa on holvi, vartijahuone ja takaovi”, ja pilkkoo sen toisistaan erillisiin ominaisuuksiin: holvi, vartijan partiointi ja sen hälytin sekä takareitti. Jokainen ominaisuus menee yhdelle agentille, joka tekee kaiken: layoutin, valaistuksen ja logiikan. Näin soihtu ja sen valossa näkevä vartija päätyvät samalle omistajalle. Sitten toinen agentti parsii ominaisuudet kasaan.

En ole tästä sataprosenttisen varma, lähinnä siksi, että kaksi suunnitelmassa erilliseltä näyttävää ominaisuutta (takareitti ja vartijahuone) voivat silti olla yhteydessä toisiinsa oviaukon läpi kulkevan näköyhteyden tai hälytinjohdon kautta, mitä pelkän kuvauksen perusteella toimiva suunnittelija ei huomaa. Sen täytyy siis mielestäni istua vuorovaikutuskartan päällä. Suunnittelija ehdottaa jakoa ja kartta tarkistaa sen: jos kaksi ominaisuutta ovat yhteydessä toisiinsa, ne joko yhdistetään yhdeksi tai toinen niistä odottaa toista. Tällä tavalla tehtynä jako on pohjimmiltaan kartan leikkaamista klustereiksi, joiden välillä on mahdollisimman vähän yhteyksiä, mikä on vanha graafiongelma, ja suunnittelijan homma supistuu klustereiden nimeämiseen ja briiffin kirjoittamiseen kummallekin.

Uudessa kentässä on tosin muna vai kana -ongelma, koska karttaa ei ole olemassa ennen kuin jotain on rakennettu. Laittaisin suunnittelijan luonnostelemaan sellaisen ensin, pelkkiä arvauksia kuten luvun 6 ehdotetut kaaret, jakamaan sen pohjalta ja tarkistamaan jaon uudelleen sitä mukaa kun varsinaista kenttää rakennetaan.

### Kokoaminen

Kokoavan agentin tarvitsee sen jälkeen huolehtia vain ominaisuuksien välisistä yhteyksistä, joita pitäisi olla vain ne harvat, joita jaossa ei voitu välttää. Kaikki ominaisuuden sisäinen on jo tarkistettu sen rakentaneen agentin toimesta, joten kokoajan tarkistukset ovat koko kentän laajuisia: pääseekö holviin yhä käsiksi, yltääkö hälytys kumpaankin huoneeseen, ohittaako mikään reitti vartijan. Jos jokin menee pieleen, kartta kertoo mikä ominaisuus rikkoi sen, ja asia palaa kyseisen ominaisuuden agentille reitin kera sen sijaan, että kokoaja yrittäisi paikata sitä sokkona.

### Rinnakkainen ajaminen

Mikään jako ei ole täydellinen, joten jotkin muokkaukset osuvat silti samaan paikkaan samaan aikaan. Skenetiedostot ovat jo valmiiksi huonoja siihen, että useampi ihminen koskee niihin. Unity-skene on yksi iso YAML-tiedosto, minkä vuoksi Unity toimittaa [merge-työkalun](https://docs.unity3d.com/Manual/SmartMerge.html) pelkästään skeneille ja prefebeille, ja monet tiimit lukitsevat skenetiedostoja sen sijaan. Unreal valitsi toisen tien toiminnolla [One File Per Actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/one-file-per-actor-in-unreal-engine), jossa jokainen actor saa oman tiedostonsa, joten ihmiset voivat työskennellä samassa kartassa, kunhan eivät koske samaan actoriin.

Agentit vain pahentavat tilannetta, sillä niitä haluaisi ajaa useampaa yhtä aikaa, eivätkä ne pysähdy katsomaan, kuka muu huoneessa on. Vuorovaikutuskartta on kuitenkin kelpo vastaus siihen, keneen muutos vaikuttaa. Jos kaksi muokkausta vaikuttaa kartan osiin, jotka eivät mene päällekkäin, ne voivat pyöriä rinnakkain. Jos ne menevät päällekkäin, toinen odottaa ja tekee sitten uuden tarkistuksen ensimmäistä vasten. Tämä on hienojakoisempaa kuin tiedoston lukitseminen, ja se nappaa muokkauksen, joka rikkoo jotain kahden huoneen päässä.

### Yksi totuuden lähde

Ilkeämpi vikatilanne on se, että kaksi agenttia kumoaa toistensa tekemiset. Takareittiagentti raivaa laatikkovuoren vartijahuoneesta, jotta syntyy rako josta pelaaja voi livahtaa, ja vartijahuoneen agentti pinoaa ne takaisin, koska sen huone näyttää tyhjältä. Molemmat ovat oikeassa omien tarkistustensa mukaan, joten mikään ei estä niitä soutamasta ja huopaamasta ikuisesti. Jokaisen muokkauksen pitäisi siis kulkea kartan läpi tiedolla siitä, kuka sen teki ja mitä se oli suojaamassa. Silloin vartijahuoneagentti näkee ”siirretty hiiviskelyreitin avaamiseksi” ja joutuu somistamaan huoneen jollain muulla tavalla, tai siirtämään asian koko kentän tarkistukset omistavalle taholle, suunnittelijalle tai pääagentille, päätettäväksi.

Muokkausten pitäisi myös mennä läpi kokonaisina tai ei ollenkaan (kuten edellä mainittu puoliksi kirjoitettu import), ja luvun 3 abstraktit toiminnot ovat jo valmiiksi oikea yksikkö tähän: yksi toiminto plus sen laukaisemat tarkistukset.

### Mitä ihminen näkee

Suhteet auttavat myös ihmisen puolella. Kukaan ei jaksa katselmoida diffiä neljästäkymmenestä muuttuneesta transform-arvosta, mutta sama muokkaus suhteina ilmaistuna kuuluu: ”laatikot eivät ole enää vartijahuoneen ovella, ja vartijan tähystyspiste osoittaa nyt takaovelle”, minkä suunnittelija voi oikeasti silmäillä läpi ennen hyväksymistä. Useamman agentin tapauksessa nämä kannattaa ryhmitellä agentin mukaan ja liputtaa jokainen muokkaus, joka koski jonkun muun tavaroihin, koska juuri ne rikkovat asioita kahden huoneen päässä.

Mitään tästä ei ole rakennettu, lukuun ottamatta sitä osaa, joka tapahtui vahingossa tätä postausta tehdessä.

## Se pyörii, mutta skaalautuuko se?

Ajonaikainen kerros ja tarkistukset saivat aikoinaan oikeaa käyttöä. Loppuosa tästä luvusta käsittelee sitä, miten lähtisin skaalaamaan sitä, enkä ole ajanut siitä mitään käytännössä.

### Useampi kuin yksi moottori

Abstraktien toimintojen alla on ohut ajonaikainen kerros. `attach(roof, walls.top)` ei tiedä, missä moottorissa sitä ajetaan; kerros mäppää sen Unityyn, Godotiin tai Unrealiin. Ajatuksena oli kattaa kaikki kolme triviaalitason moduuleilla, ja kaikkeen yksityiskohtaisempaan malli kirjoittaisi edelleen moottorikohtaista koodia.

**[FIGURE adapters: one attach call fanning out to Unity, Godot and Unreal]**

### Enemmän objekteja

Suurin osa luvun 3 pareista on kaksi kentän vastakkaisissa päissä olevaa asiaa, joilla ei tule koskaan olemaan mitään merkitystä toisilleen, ja vain kunkin objektin lähimpien naapureiden säilyttäminen selittää alla näkyvän eron.

**[FIGURE scaling: relations to compute as a scene grows: every pair against nearest neighbours only]**

Muokkausta kohden työn määrän tulisi seurata muutoksen kokoa, ei tason kokoa. Luvun 3 paikallinen uudelleentarkistus tekee sen jo tilaan liittyville tarkistuksille, ja vuorovaikutuskartan yhteyksien seuraaminen tekisi saman logiikalle.

### Tarkistukset, joihin ei tarvita mallia

Suuri osa kustannussäästöistä tuli siitä, että tarkistuksia siirrettiin pois malleilta. Omilleen jätettynä agentti tarkistaa työnsä lukemalla solmuja takaisin tai ottamalla kuvakaappauksen ja katsomalla sitä, ja se syö tokeneita joka kerta. Sen sijaan samaa tarkistusta tekevä deterministinen funktio on käytännössä ilmainen ja antaa saman vastauksen jokaisella ajokerralla. Tilaan liittyvät tarkistukset ovat kaikki sellaisia. Päällekkäisyys, tuki ja se, mihin suuntaan sohva osoittaa, ovat kukin vain muutaman rivin juttuja pelimoottorin collidereita vasten.

Generoitu C# ajettiin [Roslynin](https://github.com/dotnet/roslyn), eli .NET-kääntäjäalustan, läpi ennen kuin se pääsi lähellekään Unityä. Aloin aluksi käyttää sitä käännöstarkistuksiin ja lisäsin myöhemmin analysaattorisääntöjä sekä API:n väärinkäytön tarkistuksia, pitämättä kertaakaan Unity-instanssia käynnissä niitä varten.

**[FIGURE check-costs: where each check runs: model calls against deterministic checks, and what each costs]**

Deterministinen tarkistus vaatii kuitenkin pelimoottorin vastatakseen siihen, eivätkä pelimoottorit ole keveitä käynnistää. Godot pyörii headless-tilassa ja käynnistyy muutamassa sekunnissa, kun taas Unityllä batch-tilassa todellisen projektin parissa kestää huomattavasti pidempään (osasyy sille, miksi C# ajettiin Roslynin läpi). Kaikessa, mihin pelimoottoria oikeasti tarvitaan, pitäisin yhtä lämmintä prosessia per agentti ja ottaisin skenestä snapshotin ennen jokaista kokeilumuokkausta, jotta epäonnistunut yritys peruuntuu muistissa sen sijaan, että taso ladattaisiin uudelleen levyltä.

### Kokonainen peli

Oikeassa pelissä on paljon tasoja, ja avoin maailma on yksi jättimäinen taso, joka ei koskaan mahdu muistiin kerralla. Pelimoottorit osaavat jo huomioida tämän lataamisessa: Unrealin [World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine) jakaa maailman soluruudukkoon, josta lohkoja striimataan etäisyyden mukaan, ja Unity-pelit lataavat skenejä additiivisesti. Laittaisin agentin näkymän noudattamaan näitä samoja lohkoja. Muokattava lohko on aktiivinen ja se luetaan kokonaisuudessaan, sen naapurit saavat yhteenvedon ja kaikki muu kuitataan rivillä per lohko.

Vuorovaikutuskartta tekee tästä turvallista, sillä moni tärkeä asia ylittää lohkojen rajat. Yhdeltä tasolta poimittu avain avaa oven toisella, ja pomon asettama lippu määrää, mitä NPC sanoo kolme tasoa myöhemmin. Nämä yhteydet säilytetään kunkin tason yhteenvedossa (tämä taso asettaa `boss_done`, tuo lukee sen). Joten tarkistus kuten ”jokaiseen oveen on avain, jonka luo pääsee ennen ovea” voi ajaa koko pelin läpi lataamatta siitä mitään muistiin.

### Mitä se maksaa tuossa mittakaavassa

Luvun 4 hinta per hyväksytty sijoitus on edelleen se luku, jolla on väliä, nyt vain laskettuna tuhansien muokkausten eikä kourallisen yli. Muokkauskohtaisen kontekstin pitäisi pysyä suurin piirtein samana tason kasvaessa, koska malli lukee aina vain aktiivisen osan. Mutta muokkausten määrä kasvaa tason mukana, ja samoin kasvaa sellaisten muokkausten osuus, jotka koskevat jotain, josta riippuu paljon muita asioita. Koko tason hinta riippuu siis siitä, kuinka monta yritystä kukin muokkaus vaatii ja kuinka paljon karttaa kukin muokkaus vetää mukanaan. Tätä en ole mitannut, ja se onkin ensimmäinen asia, jolle haluaisin tarkan luvun.

Kaikki mitä oikeasti ajoin oli tosin vielä sellaisia tasoja, jotka pyöräyttäisi kasaan yhdessä iltapäivässä. Se, miten pitkälle agentit pystyvät pääsemään omillaan indie-studion kokoluokan jutuissa tai AAA-peleissä, on kokonaan oma kysymyksensä. Siitä kertoo seuraava postaus, _How far can agents take a game?_, joka ilmestyy pian.

## Avoimia ongelmia

### Ne loput 2 %

Veikkaukseni on, että suurin osa siitä 2 prosentista sijoituksia, jotka yhä epäonnistuvat, johtuu siitä, miten objektit vuorovaikuttavat heti kun jokin liikkuu: asiat, jotka on sijoitettu nätisti mutta jotka clippaavat heti kun jokin tönäisee niitä, pinot, jotka näyttävät vakailta mutta kaatuvat, tai hyllyyn osuva ovi. Agentti voi painaa play-nappia ja seurata osaa näistä, mutta sen pitää tietää mitä tökkiä, ja se maksaa ajosta joka kerta kun se tekee niin.

Osa tästä on halpaa korjata, sillä fysiikkamoottori tietää jo valmiiksi, milloin colliderit ovat päällekkäin, ja sen hyödyntäminen clippauksen havaitsemiseen vaatii lähinnä vain asian kysymistä siltä. Collider, joka ei vastaa meshiään, on samalla tavalla halpa tarkistaa: vertaat vain kahta muotoa koodissa (siten se luvun 4 18 % mitattiin).

Relaatiot ovat hyvä kuvaus tasosta ennen kuin mikään liikkuu, ja kun asiat sitten liikkuvat, pelimoottori voi simuloida tilanteen tarkasti askeltaen fysiikkaa headless-tilassa ja raportoida tapahtumat. Luvun 4 tarkistaja tekee tämän jo hypyille, eli se kokeilee jokaista pelaajan oikealla ohjaimella. Seuraava askeleeni olisikin nojata simulaatioon enemmän tarkistuskeinona, antaen pinoille muutama sekunti fysiikkaa ja heilauttamalla ovia oikeasti auki, ennen kuin turvaudutaan samaa fysiikkaa approksimoivaan opittuun malliin.

Maailmamalli voisi silti olla hyödyllinen esikarsinnassa. Kun ehdokassijoituksia on liikaa jokaisen simuloimiseen erikseen, opittu malli voisi karsia ilmiselvän huonot ensin pois, ja pelimoottori tarkistaisi sen, mitä jää jäljelle.

**[FIGURE world-model: the engine answers after you pick a setup; a world model predicts before you pick]**

VLA-mallit (vision-language-action models) ovat toinen vaihtoehto tehtäviin, joissa tarvitaan katso, toimi, katso uudestaan -luuppia. Kuvakaappauksia käyttävä agentti tekee tuosta jo hitaan version, ja jokainen vilkaisu maksaa sille kokonaisen kuvan ja mallivuoron. VLA:t on rakennettu nimenomaan tuohon luuppiin, mutta ne on koulutettu enimmäkseen robottidemoilla, joten sellaisen suuntaaminen editoritoimintoihin olisi tutkimusprojekti jo itsessään. Oli miten oli, sitä kannattaisi A/B-testata pelkkää frontier-mallia vastaan, joka saattaisi hyvinkin riittää sellaisenaan.

### Palojen generointi

Paikka, jossa oikeasti käyttäisin oppivaa mallia juuri nyt, on sijoiteltavien asioiden tekeminen. Sekä Meshy että Tripo julkaisevat tutkimusta: [Meshy T2](https://arxiv.org/abs/2607.28675) muuntaa kuvan meshiksi 6 sekunnin mediaaniajassa halutulla vertex-budjetilla, ja Tripon [OmniPart](https://arxiv.org/abs/2507.06165) generoi objektin erillisinä, muokattavina osina. Sellaisen kytkeminen mukaan on lähinnä kiinni siitä, että agentti pyytää assetin sen sijaan, että valitsisi sellaisen valmiista paketista.

Generoitu meshi tulee sisään millä tahansa pivotilla, skaalalla ja forward-akselilla, jonka generaattori sille antoi, eikä siinä ole collideria tai socketeja. Joten ennen kuin se menee minnekään, se vaatii deterministisen välivaiheen: pivot pohjaan, skaalaus ratkaisimen pyytämään kokoon, colliderin rakentaminen (konveksi dekompositio kuten [CoACD](https://github.com/SarahWeiii/CoACD) hoitaa sen), socketien määrittäminen ja sen jälkeen samojen tarkistusten läpikäynti kuin kaikella muullakin.

Suurin osa siitä, mitä nykyään kutsutaan maailmamalleiksi, puskee ulos videota. [Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/) ja Microsoftin [Muse](https://www.nature.com/articles/s41586-025-08600-3) generoivat frameja, eivät objekteja joita voisi avata editorissa. World Labsin [Marble](https://docs.worldlabs.ai/marble/export/mesh) pääsee lähimmäs, sillä se eksporttaa fysiikoille yksinkertaistetun collider-meshin sekä tekstuuroidun meshin, vaikka sen omat dokkarit sanovatkin, että meshissä kannattaa varautua reikiin ja leijuviin irtopalasiin. Kunhan maailmamallit muuttuvat koherentimmiksi, kelpo välimuoto voisi kuitenkin olla se, että malli generoi skenestä videokierroksen kaikista kulmista MTV Cribs -tyyliin, ja se syötetään välimallille, joka hoitaa meshin generoinnin ja kaiken muun, mitä pelimoottori tarvitsee. Marblen vienti on jo karkea versio tästä.

### JIT-ohjaus

Osa, jota en ehtinyt saada valmiiksi, oli mallin ohjaaminen sen työskennellessä. Käytännössä kyse on checkpointien asettamisesta agenttisilmukkaan ja uusien ohjeiden syöttämisestä kesken ajon sen sijaan, että odotettaisiin sen valmistumista ja korjattaisiin virheet vasta jälkikäteen. Pitkä muokkaus voi mennä pieleen jo puolivälissä, ja pelimoottorilla on tuo tieto yleensä valmiina paljon ennen kuin malli edes älyää etsiä sitä. Jos juuri asetettu laatikko leijuu ilmassa tai clippaa seinän läpi, se näkyy relaatioissa heti kun se osuu maahan, ja checkpoint voi palauttaa tiedon suoraan takaisin ennen kuin malli ehtii rakentaa seuraavat viisi asiaa sen päälle.

### Skenen lukeminen suoraan

Relaationäkymän sijaan voisi kouluttaa mallin, joka lukee skenen tilaa suoraan. Ideana oli pakata skenen tila tiiviiksi bittisekvensseiksi: ensimmäinen bittilohko tilalle (tilavektorit, flagit ja niin edelleen), ja sitten muutaman bitin palasia, joihin koodataan tiettyjen tilojen numerot. Tämä kääntyy JSONiksi ja takaisin deterministisesti, joten pelimoottorin puolella ei tarvitse tehdä juuri mitään, ja Qwen-malli hienosäädettäisiin lukemaan bittejä JSONin sijaan. En kuitenkaan koskaan päässyt hienosäätöön asti, joten tämä on yhä pelkkä ajatus.

Tälle on ennakkotapauksia. [SpatialLM](https://arxiv.org/abs/2506.07491) lukee pistepilviä enkooderin läpi ja tuottaa rakenteellisia layoutteja, ja [GraphToken](https://arxiv.org/abs/2402.05862) kouluttaa graafikoodauksia, joita kielimalli oppii lukemaan. Pelkän numerolistan liittäminen kehotteeseen ei kouluta tätä yhteyttä, ja nimenomaan sen hienosäätö tekisi.

Se, säästääkö tämä oikeasti mitään, riippuu kuitenkin tokenisoinnista. Qwenin tokenoija jakaa luvut yksittäisiksi numeroiksi, joten nollina ja ykkösinä auki kirjoitettu 32-bittinen float maksaa tasan 32 tokenia, kun taas "3.14159" maksaa 7. Pienelle skenelle (10 objektia, joilla kullakin on sijainti, rotaatio ja nopeus, eli 100 floatia) se tekee 811 tokenia JSONina, 704 pelkkinä numeroina ja noin 3 300 bitteinä. Tekstinä auki kirjoitettuna bitit siis maksavat noin neljä kertaa enemmän kuin JSON. Palaset pitäisi siis syöttää omina tokeneinaan, yksi per palanen yhden per bitin sijaan, ja muutaman bitin palanen on jo lähtökohtaisesti paljon pienempi kuin kokonainen float.

**[FIGURE token-count: tokens for the same scene state as JSON, as digits and as bits, counted with the Qwen tokenizer]**

Kun tällainen mappaus tallennettaisiin vaikkapa 500 pelisessiosta, parinsadan pelitunnin ajalta, Qwenin voisi myös kouluttaa ennustamaan seuraavaa tilaa samaan tapaan kuin se ennustaa seuraavaa tokenia, missä jokainen askel on yksi tällaisista bittisekvensseistä. Se olisi maailmamalli, joka tuottaa pelimoottorin tilaa videon sijaan, ja koska bitit dekoodautuvat suoraan JSONiksi, mitä tahansa se ennustaakin, voidaan viedä moottoriin ja tarkistaa kuten mikä tahansa muukin. Lähin tietämäni vastaava juttu on [Wang et al.](https://arxiv.org/abs/2406.06485), jossa LLM:t pantiin ennustamaan JSON-muotoon kirjoitettujen tekstipelien seuraavaa tilaa, ja GPT-4 ylsi parhaimmillaan 59,9 prosenttiin siirtymissä, joissa oikeasti tapahtui jokin muutos (tosin ilman mitään koulutusta siihen). En ole kokeillut mitään näistä, mutta halusin laittaa tämän jonnekin ylös.

Suurin osa siitä, missä malli oli tässä huono, ei oikeastaan edes kuulunut sen tontille. Pelimoottori antaa sille skenen relaatioina ja ratkaisin pitää huolen luvuista, joten mallille jää vain selvittää mitä ihminen haluaa, ja siihen tarvitaan edelleen oikea ihminen toiseen päähän. Tässä on paljon asioita, joita en ehtinyt viedä loppuun asti (interaktiokartat, JIT-ohjaus, erikoistuneet mallit, bitit), joten ota tämä jälkimmäinen puolisko listana jutuista, joita kokeilisin seuraavaksi :)

~ A.
