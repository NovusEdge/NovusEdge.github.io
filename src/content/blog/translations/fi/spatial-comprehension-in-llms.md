---
title: "Kaikki liittyy kaikkeen"
date: 2026-11-29
tags: [ai, llms, game-dev, spatial-reasoning, architecture]
toc: true
description: "LLM-mallien spatiaalinen hahmotuskyky, ja mitä agentti tarvitsee pelitason muokkaamiseen rikkomatta muuta tasoa."
pixel: thinking
---

Tänä vuonna vietin hyvän tovin miettien eri modaliteetteja ja sitä, miten häviöllistä kieli on asioiden kuvailussa. Se johdatti minut muutamiin kaninkoloihin, ja yksi niistä oli LLM-mallien spatiaalinen hahmotuskyky. Yksi helpoimmista tavoista työstää tätä ja testailla juttuja on panna LLM:t tekemään pelejä :)

Otetaanpa esimerkki: sanotaan, että pyydät claudea tai codexia tai mitälieclaudea tekemään kivan talon kukkulalle. Se voi (a) vain käyttää valmista assetia tai (b) rakentaa talo-assetin itse, mikä on jo itsessään aivan vitunmoinen riesa selvitettäväksi. Mallin täytyy keksiä mihin seinät sijoitetaan, miten kauas toisistaan, mitkä ovat mitat, miten iso kukkula on, missä katto lepää, onko talo vinossa, mihin kohtiin seiniä ikkunat asettuvat ja niin edelleen ja edelleen. Mallit ovat hyviä tuon ensimmäisessä osassa, eli tajuamaan mitä haluat. Ne ovat yllättävän huonoja (joko epätarkkoja tai _erittäin_ tehottomia, elleivät molempia) jälkimmäisessä.

Kuvittele, että pistät `godot`in tulille, annat mallille perusoikeudet moottoriin spatiaalisten muokkausten tekemiseksi ja annat sen rakentaa sulle simppelin talon. Tuloksena voi olla aivan vitunmoinen sotku: katto on vinossa, seinät eivät kohtaa kulmissaan ja yksi ikkunoista törröttää vittu seinän ulkopuolella lol. (Tuo talo on keksitty, mutta asiat, joihin oikeasti törmäsin jatkuvasti, olivat juuri tuota tasoa: prefabeja, jotka eivät kohdistuneet, ja väärän kokoista maastoa.) Eikä sisäinen insinöörini oikein tyytynyt vain kuittaamaan sitä mallin rajoitteena ja antamaan asian olla, vitut siitä.

Jos olet seurannut viimeisen vuoden ajan mallien kirjoittavan toimivaa koodia, tämä on vähän hämmentävää. Miten vitussa malli, joka pystyy osaavissa käsissä rakentamaan _erittäin_ siistin react-sovelluksen, ei tajua objektien sijoittelua scenessä? Eikö molemmissa tehtävissä ole periaatteessa kyse vähän samasta jutusta? On helppo olettaa, että parempi kehote tai parempi malli korjaisi homman. Parempi malli korjaakin osan siitä, ja pienessä scenessä se pääsee maaliin omillaan, vain hitaasti ja moninkertaisilla kustannuksilla, mutta en usko että se kantaa tasojen kasvaessa.

Kävi ilmi, että testausympäristöihin ja mallityökaluihin upotettiin _paljon_ komponentteja, ennen kuin LLM:istä saatiin oikeasti parempia (ja tehokkaampia) web-kehityksessä.

## Objektien sijoittelu 3D-sceneissä

**[FIGURE valid-broken: the broken house (a mock-up) next to the scene file lines for its roof, which load without a single error]**

Puhdas koodi on vain tekstiä, ja perinteisessä softakehityksessä olemme päässeet pitkälle sen käsittelyssä; jos malli kirjoittaa jotain rikkinäistä, voi vain ajaa käännöstarkistuksen tai yksikkötestin. Jos se vetää punaiseksi tai sivu ei renderöidy, kyseessä on virhe, ja malli saa uuden yrityksen virheilmoituksen ollessa sen silmien edessä. Suuri osa koodausagenttien toimivuudesta perustuu juuri tuohon looppiin. (Yksinkertaistan toki rankasti)

Yksi paremmista tavoista määritellä koodin testausta on _käyttäytymistä määrittelevät_ testit. Eli pannaan yksi agentti kirjoittamaan sokkona testejä koodin _tarkoitetun_ toiminnan pohjalta ja sitten toinen agentti kirjoittamaan itse koodi.

Spatiaalinen sijoittelu ei ole aivan yhtä yksinkertaista, ellei sitä erikseen sellaiseksi rakenneta. Toki voi tehdä tarkistuksia maailmankoordinaattien tai suhteellisten sijaintien, tilojen ja muiden suhteen, mutta toisin kuin koodissa, missä tahansa scenessä on aina mukana enemmän kuin yksi ainoa modaliteetti.

Laatikko voi olla pielessä siksi, että se on puoliksi seinän sisässä, mikä näkyy geometriassa, tai siksi, että se leijuu tai putoaa lattian läpi kun peli käynnistetään, mikä näkyy vasta fysiikoissa. Tasanne voi olla molempien osalta kunnossa ja silti pelaajan ulottumattomissa, minkä huomaa vain testaamalla hyppyä todellista ohjainta vasten, ja sohva voi läpäistä tämän kaiken ja silti sojottaa suoraan seinää kohti.

Vinksallaan oleva katto on silti täysin validi transformi, joten käännösvirheitä ei tule, ja scenetiedosto näyttää mallin silmissä enimmäkseen hyvältä. Agentti voi toki ottaa scenestä kuvakaappauksen, jolloin se todennäköisesti tajuaa virheensä ja yrittää korjata sen, mutta se on reaktiivista kehitystä. Me haluamme agenttien olevan proaktiivisempia ja pystyvän määrittelemään tavoitellun lopputilan mahdollisimman yksiselitteisesti ja suoraviivaisesti, jotta tarkistukset ja korjaukset olisivat mahdollisimman tehokkaita, elleivät jopa täysin deterministisiä.

Joku teistä saattaa tietysti lukea tätä ja ajatella: '_No tämähän kuulostaa vain skill issuelta_'. Ja olet osittain oikeassa, mutta muista, että olen käyttänyt äärimmäisen yksinkertaistettuja esimerkkejä; kun näitä ongelmia alkaa skaalata kunnon monimutkaiseen sceneen, kaiken tarkistuttaminen mallilla ja jokaisen pienen yksityiskohdan läpikäynti loopissa muuttuu sekä tehottomaksi, toimimattomaksi että aivan vitun kalliiksi.

**[FIGURE two-loops: what each side hears back: code gets editor diagnostics and failing tests that name the problem, placement gets a valid save, a clean run and only a screenshot if the agent asks]**

Aiemmin mainitut käyttäytymistestitkään eivät siirry tähän puhtaasti. Kirjautumisessa testi voi vain lukea vastauksesta tilakoodin ja istuntoevästeen, ja homma on valmis. "Pelaaja ei voi jäädä jumiin tähän huoneeseen" ei kuitenkaan lue missään kohtaa sceneä. Se riippuu jokaisesta kielekkeestä, johon pelaaja todellisella hypyllään yltää, siitä voidaanko laatikko työntää juuri siihen nurkkaan, josta pitäisi kiivetä, ja voiko ovi sulkeutua pelaajan perässä ennen kuin vipuun ehtii yltää. Se on kysymys koko huoneesta kerralla, ja jonkin täytyy selvittää se geometriasta, fysiikoista ja ohjaimesta ennen kuin mitään päästään edes testaamaan.

## Ongelmia

Talon tai olohuoneen kohdalla hyvä malli pääsee nykyään maaliin omin päin, jos sillä on riittävästi pääsyä pelimoottoriin (tästä lisää luvussa 4), mutta sellaiset muistuttavat enemmän moottoritutoriaalia kuin oikeaa peliä. Oikeassa kentässä on satoja objekteja, joilla jokaisella on _jokin_ funktio, ja suurin osa ongelmista johtuu siitä, miten ne vaikuttavat toisiinsa.

### Promptin tunkeminen täyteen?

Useimmat vibekoodarit varmaan vain lätkäisisivät mallille satunnaisen sillisalaatin perustason datapisteitä, kuten skeenipuun, sijaintivektorit, objektien rotaation ja skaalan, antamalla sille vapaat kädet koko moottoriin. Tämä voi toimia hyvin, jos ulkoistaa ajattelun mallille ja haluaa vain tokenmaxxata. Mutta skenessä tapahtuu _paljon_ enemmän: siellä on meshejä, collidereita, trigger-alueita, fysiikka-asetuksia, materiaaleja, skriptejä jotka päättävät mitä tapahtuu kahden asian osuessa yhteen, ja toisinaan ääntä. Ja suuri osa siitä tarkoittaa jotain vain suhteessa muuhun: katto istuu seinien _päällä_, painolaatta avaa _tuon_ oven, ja kyse on koko joukosta sellaista _jos tämä niin tuo_ -tyyppistä kuviota.

Se on myös levällään pitkin poikin. Godotissa laatikko on skeenitiedostossa transformilla varustettu noodi, sen meshi on lapsinoodi, sen collision shape on toinen lapsinoodi omalla muodollaan ja offsetillään, ja se mikä saa sen oikeasti tekemään jotain, asuu skriptissä jossain aivan muualla. Jokainen palanen tulee siis kuvatuksi erikseen, eri kontekstissa, ja pelkkä teksti on muutenkin aika kehno tapa kuvailla useimpia niistä. Olipa malli miten fiksu tahansa, se ei maagisesti tajua mitä helvettiä fysiikkamoottorissa tapahtuu, ellei sillä ole kunnollista pääsyä skeeneen kuvakaappausten lisäksi.

**[FIGURE object-facts: missä yhden objektin faktat asuvat: transform skeenitiedostossa, collider komponentissa, toiminnallisuus skriptissä]**

Ja toki moottoriin täyden pääsyn saava agentti _voi_ avata collision shapen ja lukea laatan skriptin, eikä se tusinan noodin skenessä ole temppu eikä mikään. Kuvitellaanpa kuitenkin, että muokkaat huonetta jossain Hollow Knightin kaltaisessa pelissä, ja siellä on seinä, jonka voi rikkoa päästäkseen salaisuuteen, vihollisia, jotka alkavat jahdata tietyn etäisyyden sisällä, portti, joka lukittuu pomotaistelun ajaksi, vipu, joka spawnaa tasoja jonnekin muualle, ja kameran rajat, jotka päättävät mitä pelaaja ylipäätään näkee. Lisää tuohon huoneeseen yksi taso, ja se saattaa antaa pelaajan ohittaa portin, tipauttaa tämän suoraan vihollisen aggro-alueelle tai paljastaa salaisuuden paljon aiemmin kuin oli tarkoitus. Mikään noista ei ole itse tasossa, vaan ne ovat muiden objektien skripteissä ja etenemislipuissa, toisinaan jopa muissa huoneissa.

Yksittäinenkin objekti koostuu kolmesta muodosta (meshi, collider ja trigger), ja vain yksi niistä näkyy kuvakaappauksessa.

**[FIGURE plate-layers: laatikko laatan päällä, mesh, collider ja trigger päälle ja pois kytkettävinä tasoina]**

Ja kun agentti sitten lähtee tonkimaan, sen täytyy tehdä kaikki uudestaan seuraavassa muokkauksessa: avata noodit, lapsimuodot ja skriptit ja pähkäillä samat faktat puhtaalta pöydältä. Kentässä, jossa on muutama sata tällaista objektia, tuo tarkoittaa valtavaa määrää tokeneita, jotka kuluvat muuttumattomien asioiden uudelleen keksimiseen (mistä päästäänkin tokenmaxxaukseen).

Osa asioista ei tosin ole missään tiedostossa. Jos ovi pysyy auki viisi sekuntia sen jälkeen, kun laatan päältä astuttiin pois, kaksi pelikertaa täsmälleen samoilla objekteilla täsmälleen samoissa paikoissa voi jättää oven eri tilaan, ja sen näkee vain ajamalla peliä ja bongaamalla tilanteen juuri oikealla hetkellä. Unity ei myöskään laukaise exit-tapahtumaa, kun collider tuhoutuu tai deaktivoituu ollessaan triggerin sisällä (se lukee suoraan [dokumentaatiossa](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Collider.OnTriggerExit.html)), joten jos laatikko tuhoutuu laatan päällä, ilmiselvällä tavalla koodattu laatta jää pohjaan ikuisesti.

Kuvakaappauksetkaan eivät tässä juuri auta. Godot osaa piirtää collision shapet pelin pyöriessä (`Debug → Visible Collision Shapes`), mutta agentin pitää osata laittaa se päälle, eikä silloinkaan kuvassa oleva suljettu ovi kerro, pettikö sääntö, eikö laatikko ollutkaan sellainen juttu jota laatta laskee, vai onko ovi vain yhä liikkumassa. Jokainen näistä asuu eri tietueessa (renderöinti, fysiikkanäyte, toimintaloki, toisinaan jopa ovimoottorin ääni), joten pelin yhdenkin hetken kunnolliseen kuvaamiseen ne tarvitsisi tavallaan kaikki ajallisesti synkassa.

**[FIGURE tps-level: Godotin TPS Demo -kenttä editorissa, collision shapet ja gismot piirrettynä sadoista noodeista rakennetun huoneen päälle]**

### Matikan virittäminen

Itse perusaritmetiikka on näille malleille triviaalia: anna niille vain Python-ympäristö, ja ne laskevat liukulukuja yhteen yhtä hyvin kuin mikä tahansa muukin. Vaikea osuus on valita mitkä luvut laskuun otetaan, mikä tarkoittaa sen ymmärtämistä, mitä ne _tarkoittavat_ tietylle objektille: kuinka iso se on, missä sen reunat kulkevat tai mikä sivu on sen yläosa.

Kuvitellaan, että haluat laittaa katon neljän seinän päälle. Tarvitset seinien sijainnit ja korkeudet, tiedon siitä mikä seinän tahkoista lasketaan sen yläreunaksi, katon oman koon, missä sen pivot on, kenties rotaation, ja mikä suunta on ylöspäin käyttämässäsi moottorissa. Eikä tuo viimeinen edes ole sama kaikkialla; Godotissa ja Unityssä $+y$ on ylös, Unrealissa $+z$ on ylös (ja senttimetreinä), ja Godot määrittelee suunnan $-z$ eteenpäin, kun taas Unityssä eteenpäin on $+z$. Godotin primitiivimeshit on myös keskitetty origoonsa, joten jos haluat laatikon seisovan maassa, sitä täytyy nostaa puolet korkeudestaan, muuten seinien korkeudelle pudotettu katto vain uppoaa puoliväliin seiniä lol.

Python kyllä laskee kaiken tuon ilomielin ja täsmällisesti yhteen. Jos malli kuitenkin olettaa pivotin olevan keskellä, kun se onkin oikeasti nurkassa, katto päätyy sivuun saman verran joka ikinen kerta, ja teknisesti ottaen matikka on silti oikein :)

Agentti olisi toki voinut avata meshin ja tarkistaa missä pivot oikeasti on, mutta väärä arvaus ei heitä virhettä, joten sillä ei ole mitään syytä mennä katsomaan. Oikea kenttä taas hakee proppeja kasasta asset-paketteja, joista jokaisella on omat pivotinsa, oma skaalansa (senttimetrit tai metrit) ja oma käsityksensä siitä mikä suunta on eteenpäin, joten agentin on pysyttävä kärryillä tästä kentän jokaisen propin kohdalla.

**[FIGURE pivot-sum: sama laskutoimitus silloin kun pivot oletetaan keskelle ja kun se on oikeasti nurkassa]**

Luulisi, että strukturoidun datan antaminen mallille ratkaisisi tämän, mutta yksinään se ei juuri auta. [FloorplanQA](https://arxiv.org/abs/2507.07644) antoi 15 mallille sisätilojen pohjapiirroksia JSON-muodossa, tekstiä sisään ja tekstiä ulos, ilman työkaluja. Etäisyydet ja kulmat menivät nappiin yksinkertaisilla pohjilla, mutta putosivat 35–60 prosenttiin todellisilla, ja suunnittelutyyppiset tehtävät, kuten vapaan tilan tai lyhimmän reitin löytäminen, päätyivät jonnekin 5 ja 45 prosentin väliin. Kun GPT-4.1:lle annettiin Python-tulkki, etäisyydet nousivat 56 prosentista 99 prosenttiin, mutta lyhin reitti ja laatikon sovittaminen (box-fitting) menivät itse asiassa _huonompaan_ suuntaan. Ja tuo saavutettiin tilanteessa, jossa koko pohjapiirros ojennettiin puhtaana JSONina, kun taas pelimoottorissa toimivan agentin täytyy ensin kaivaa nuo luvut esiin.

### Ihmiset ovat epämääräisiä

Kukaan ei käske kenttäeditoria siirtämään tuolia 0,35 yksikköä suuntaan $+x$ lol. Ihmiset sanovat "vähän oikealle" tai "ikkunan viereen" tai "kauemmas seinästä".

"Vähän oikealle" ei kerro, kenen oikeasta on kyse (kameran, tuolin omasta vai maailman), vaikka editorissa ihmiset tarkoittavat melkein aina oikeaa ruudullaan. "Vähän" ei sekään ole mikään etäisyys; mukille ja rakennukselle se tarkoittaa aivan eri asioita, joten sen on skaalauduttava johonkin, kuten objektin kokoon tai etäisyyteen naapuriinsa. Usein mukana on myös jokin kohde: "vähän oikealle" tarkoittaakin todellisuudessa "kunnes se linjautuu ikkunan kanssa", mutta ikkuna vain jätetään sanomatta.

**[FIGURE frames: "vähän oikealle" piirrettynä kameran, tuolin ja maailman koordinaatistossa]**

Tämän selvittäminen on mallin tehtävä, ja mallit ovat siinä hyviä, koska kyse on kielestä ja kontekstista. Hyvä malli osaa myös muuttaa "linjaa se ikkunan mukaan" koordinaatiksi, siihen vain menee hetki (luvun 4 uusinta-ajossa Opus sai jokaisen epämääräisen jatkopyynnön oikein geneerisen moottori-MCP:n läpi, noin 3,6-kertaisessa ajassa). Ne epämääräiset pyynnöt, jotka oikeasti tekevät kipeää todellisessa pelissä, ovat pikemminkin luokkaa "tämä huone tuntuu tyhjältä" tai "hyppy ennen pomoa rankaisee liikaa", jolloin kohteena on kokonainen pätkä pelaamista, kasa objekteja ja se, miltä ne tuntuvat yhdessä.

## Suunnitteluratkaisut

Kaikissa kolmessa malli joko arvailee (mitä muut objektit tekevät, mitkä luvut lasketaan yhteen, kuinka paljon "vähän" on) tai pähkäilee asian kunnolla ja polttaa siihen valtavasti tokeneita, ja mitä isompi kenttä on, sitä huonommin kumpikin toimii. Niinpä päädyin ratkaisuun, jossa malli pidetään kokonaan erossa geometriasta. Muistiinpanoissani sääntönä oli "tuota rajoitteilla, kuvaile suhteilla, varmenna invarianteilla", ja suurin osa järjestelmästä kumpuaa siitä. Ehkä ylisuunnittelin sitä hieman (agentti, jolla on täysi pääsy moottoriin ja Python-ajoympäristöön, pääsee kyllä usein maaliin omin päinkin), mutta se etenee hitaasti, ja luotettavien tulosten kannalta tämä oli melko tärkeää.

**[FIGURE pipeline: the pipeline: voxel map, suhteet, malli, abstraktit toiminnot, solver, tarkistukset ja paluusilmukka]**

Voxel map, suhteet ja abstraktit toiminnot tuli ehdottomasti rakennettua, mutta erikoistuneet mallit ja alempana olevat skaalausideat jäivät tekemättä.

### Mitä malli näkee

Kaiken taustalla on skenestä luotu voxel map, joka on koottu collidereista ja mesheistä. Mallille ei näytetä siitä mitään, vaan se on olemassa siksi, että koodi voi vastata tilallisiin kysymyksiin tarkasti (mikä koskettaa mitäkin, mikä kannattelee mitäkin, mikä on minkäkin sisällä, mahtuuko tämä juttu tähän) ilman, että mallin tarvitsee arvailla mitään.

Tuosta kartasta käsin se objekti, jota malli kulloinkin käsittelee, kuvataan koordinaattien sijaan suhteilla, eli katto on `on` seinät, tuoli on `near` ikkunaa ja `facing` pöytää, ja ovi on jossain tuolin takana noin kahden metrin päässä. Suunnat ja etäisyydet jaetaan luokkiin sellaisilla sanoilla, joita ihminenkin käyttäisi, ja ne mitataan objektin omasta näkökulmasta, mikä tekee ilmaisusta "the door is behind me" mallille ymmärrettävän.

Yhden tuolin osalta mallin lukema teksti näyttää suunnilleen tältä:

```text
chair_03   living_room/W-wall, by window_01
  on       floor
  facing   table_01
  near     window_01 (close), sofa_01 (medium)
  around   ahead: table_01 1-2m · left: window_01 <1m · behind: door_02 2-3m
```

Ensimmäinen rivi on tuolin osoite kentässä ja loppuosa sen naapurustoa, jossa jokainen suunta mitataan siitä, mihin tuoli osoittaa. Sen sijaan, että koko skene ahdettaisiin mallin kehotteeseen, malli pyytää tämän työkalukutsulla aina tarvitessaan. Kyseessä on käytännössä luvussa 2 tehty kaivelu, koodin kerran tekemänä ja ajan tasalla pidettynä.

Malli sai myös kameran asennon (pose), koska "vähän oikealle" tarkoittaa yleensä oikealle ruudulla, joten se pystyi tulkitsemaan suunnan joko objektin tai kameran näkökulmasta sen mukaan, mitä pyynnöllä tarkoitettiin.

Kaiken tuon laskeminen muuttuu kuitenkin raskaaksi isoissa skeneissä. Relaatio on fakta kahdesta objektista, joten $n$ objektille on

$$
\binom{n}{2} = \frac{n(n-1)}{2}
$$

mahdollista paria. Se tekee noin 5 000 paria 100 objektin skenessä ja noin 500 000 paria 1 000 objektin skenessä, ja iso kenttä täynnä toimintaa vaatii niiden uudelleenlaskentaa aina, kun jokin muuttuu. Tuon tekeminen tehokkaasti on se osuus, jota en ehtinyt rakentaa, mutta näistä ideoista lähtisin liikkeelle:

- Yksi harva vokseli-octree (sparse voxel octree) koko skenelle objektikohtaisen ruudukon sijaan, jolloin mitään ei tallenneta kahdesti ja muutos vokseloi uudelleen vain ne solut, joihin se koski.
- Relaatiot vain objektin $k$ lähimpään naapuriin sekä siihen, mikä kannattelee tai sisältää sen, ei koskaan jokaiseen pariin. Näin määrä kasvaa suhteessa $n \cdot k$ eikä $n^2$, höystettynä suodattimella, jotta vain olennaiset päätyvät kehotteeseen.
- Etäisyyden myötä laskeva tarkkuus, vähän kuin pelien piirtoetäisyys (render distance). Muokattava objekti saa täyden suhdejoukkonsa, sen naapurit saavat listan ja tärkeät relaatiot, kauempana oleva huone saa välimuistiin tallennetun yhteenvedon, joka lasketaan uudelleen vain, kun jokin siinä muuttuu, ja siitä kauempana on vain osoite kuten `kitchen/NE-corner`.

**[FIGURE lod-rings: piirtoetäisyysrenkaat muokattavan objektin ympärillä: täydet relaatiot, naapurilista, huoneyhteenveto, osoite]**

Suunnitelmassa muokattavalle objektille budjetoitiin karkeasti 200 tokenia, kun taas koko 100 objektin skenen raakojen muunnosten (transforms) ahtaminen kehotteeseen veisi tuhansia, ja jokainen relaatio siinä on jotain, minkä koodi voi tarkistaa.

**[FIGURE relation-view: sama skene raakoina muunnoksina rinnakkain mallin lukeman relaationäkymän kanssa]**

### Mitä malli tekee

Malli ei myöskään sylje ulos koordinaatteja, vaan se saa joukon abstrakteja toimintoja työkaluina (kuten `attach(roof, walls.top)`, `place_on(lamp, desk)` tai `align(chair, window.center)`), ja ratkaisija (solver) muuntaa ne tarkoiksi sijainneiksi. [Holodeck](https://arxiv.org/abs/2312.09067) havaitsi saman jaon huoneiden pohjaratkaisuissa vuonna 2023 GPT-4:llä: kun LLM kirjoitti objektien koordinaatit itse, ihmiset arvioivat huoneet suunnilleen samantasoisiksi kuin satunnaisesti pudotellut objektit (0,36 vs. 0,37), pääasiassa törmäysten ja seinien ulkopuolelle päätyneiden tavaroiden takia. Kun se sen sijaan kirjoitti spatiaalisia rajoitteita ratkaisijalle, huoneet saivat pisteiksi 0,71.

Katon kohdalla tämä toimii, koska prefab-elementeissä on socketteja (kiinnityspisteitä), joilla on sijainti, suuntaus ja tägi siitä, mitä siihen voi kiinnittää (vaikkapa seinän yläreuna hyväksyy katon reunan). Kun malli sanoo `attach(roof, walls.top)`, ratkaisija napsauttaa katon kiinni näihin socketteihin, ja niin kauan kuin socketit ovat kohdallaan, vinoon mennyttä kattoa ei vain voi syntyä. Aika lailla noin kenttäsuunnittelijat toimivat jo nyt: he käyttävät ruudukkoon tarttumista (grid snap), kohdistustyökaluja ja snap-pisteillä varustettuja modulaarisia kittejä paljon enemmän kuin naputtelevat koordinaatteja käsin.

Tears of the Kingdom tekee saman pelaajille. Ultrahandilla napataan lankku tai tuuletin, pidetään sitä jotain muuta vasten, ja peli näyttää mihin ne tarttuvat ja liimaa ne siinä kohtaa yhteen. Kukaan pelatessaan ei naputtele rotaatioita, ja silti ihmiset rakentavat autoja, lentokoneita ja aidosti kirottuja sotakoneita, jotka oikeasti toimivat, koska peli hoitaa tarkan osuuden ja pelaaja vain määrää, mikä menee minnekin.

**[FIGURE totk-ultrahand: Ultrahand Tears of the Kingdomissa: toista vasten pidetty osa napsahtaa ja liimautuu pelin osoittamaan paikkaan, ja valmis kyhäelmä liikkuu]**

Koot toimivat samalla tavalla. Yksi alussa näkemistäni epäonnistumisista oli maasto, joka oli väärän kokoista siihen tarkoitettuihin asioihin nähden. Joten sen sijaan, että malli arvaisi koon, säiliö mitoitetaan sen mukaan, mitä sen sisään on mahduttava, tyyliin `fit_contents(hill, house + spacing)`, ja ratkaisija laskee luvut.

**[FIGURE sockets: seinän yläreunan socket ja katon reunan socket napsahtavat yhteen]**

Myös toimintojen abstraktiotasolla on valtavasti väliä. `set_position(x, y, z)` on liian matalan tason toiminto, se pakottaa mallin suoraan takaisin koordinaattien pähkäilyyn (sillä tasolla luvun 4 geneeriset MCP-ajot olivat). `build_house()` on liian korkealla: siinä vaiheessa on jo kirjoitettu proseduraalinen generaattori, ja malli vain valitsee, mitä niistä kutsutaan. `attach(roof, walls.top)` asettuu siihen väliin, joten malli valitsee edelleen mikä katto menee millekin seinille, mutta matematiikkaa ei jätetä sen huoleksi.

**[FIGURE action-ladder: toimintaportaat: set_position liian matalalla, attach keskellä, build_house liian korkealla]**

Ideana oli, että jokainen muutos kulkisi jonkin näistä toiminnoista läpi, vaikkakin moottoriin pääsevä agentti voi aina kiertää työkalunsa (luvun 4 geneeriset ajot tekivät juuri niin, kun `add_node` petti ne), joten toimintojen on oikeasti oltava helpompi reitti. Uusinta-ajossa ne olivat, eivätkä abstraktit ajot koskaan koskeneet skenetiedostoon suoraan. Jokaisessa muutostyypissä on toki omat ongelmansa. Muokkaaminen siirtää jo olemassa olevia asioita, mutta poistamisen on ketjututtava (jos poistat seinän, jonkin on päätettävä, mitä sen päällä olevalle katolle ja siinä olevalle ovelle tapahtuu). Suunnitelmassa `attach(roof, walls.top)` tallennetaan rajoitteena, joten seinän poistaminen näkyy tarkistuksissa rikkinäisenä viitteenä sen sijaan, että katto jäisi leijumaan tyhjän päälle.

Tavaran lisääminen on vaikeampaa, kun skenessä on liikkuvia osia, koska uusi objekti muuttaa niiden toimintaa, ja se on melko monimutkainen ongelma, johon ei mielestäni ole vielä lopullista ratkaisua. Se mitä pystyin tekemään, oli seurata kaiken tilaa, antaa se mallille ja katsoa, mitä se tekee sillä.

Se on kuitenkin hallittavampaa kuin miltä kuulostaa, sillä kenttä on pääosin levossa sitä muokattaessa. Paljon asioita liikkuu heti kun peli pyörii, mutta useimmilla liikkuvilla osilla on aloituspositio, joten mallille skene on ikään kuin semideterministinen ja suurin osa työstä oli sen kuvailemista hyvin. Luvun 2 oviajastin ja puuttuva poistumistapahtuma ovat tuon rajan toisella puolella: ne ilmenevät vasta, kun peli on käynnissä.

Epämääräiset ohjeet hoituvat useimmiten relaatioiden avulla. Kun joku sanoo "vähän oikealle", mallilla on jo tuolin naapurit suuntineen ja etäisyyksineen, joten sillä on viitekehys, mittakaava ja lista asioista, joihin tuoli kenties halutaan kohdistaa. Se vain valitsee relaation ja antaa ratkaisijan selvittää etäisyyden. Niinpä "siirrä tuolia vähän oikealle", kun sillä puolella on ikkuna, kääntyy muotoon `align(chair, window_01.center)` hatusta vedetyn 0.35:n sijaan.

Samat predikaatit toistuvat myös joka vaiheessa: malli lukee `on(roof, walls)`, pyytää `place_on(roof, walls)`, ja jälkikäteen tarkistus varmistaa `supported(roof)`. Epäonnistunut tarkistus menee suoraan takaisin agentille samaan tapaan kuin kaatuva testi. Se tosin kattaa vain säännöt, jotka joku oikeasti kirjoitti ylös (luvun 4 tasohyppely on esimerkki siitä, mitä tapahtuu kun kukaan ei kirjoittanut). Nämä tarkistukset ajetaan vain muutoksen lähellä oleville soluille seuraten sitä mikä tukee mitäkin, joten katon siirtäminen ei tarkista koko kenttää uudelleen.

Uusi predikaatti lisätään vain, jos on olemassa deterministinen funktio, joka laskee sen ilmoitetulla toleranssilla. Jotain "sekavaa" (cluttered) ei voida laskea tarkasti, joten se pysyy opittuna pisteytyksenä, kunnes joku määrittelee sen tarkasti (vaikkapa objektitiheys per solu). Näin kaikki, mihin ratkaisija ja tarkistukset nojaavat, pysyy täsmällisenä.

### Asioiden osoitteleminen

Yksikään malli ei osu sijoittelussa aina oikeaan, joten paljon riippuu siitä, kuinka helposti ihminen voi korjata sitä, ja peleissä se on melko hankalaa chat-laatikossa. "Voitko siirtää tuota tasoa" jättää mallin pähkäilemään, mikä taso "tuo" on, ja tasoja vilisevässä kentässä pelkät sanat eivät kerro sitä.

Niinpä otin inspiraatiota [Agentation](https://agentation.dev) -projektista, jossa verkkosivulta voi klikata elementtiä ja antaa sen koodausagentille täsmällisenä viitteenä kuvauksen sijaan. Editorissa voi klikata objektia, aluetta tai vain pistettä skenessä, ja malli saa sen viitteeksi. Komennolla "siirrä tuota vähän ylös" on silloin selkeä "tuo", ja sen ympärillä olevat relaatiot antavat skaalan "vähälle". Jokainen klikkaus välitti mallille objektin tunnisteen (id), tarkan klikatun pisteen maailmassa (joten alueet ja tyhjät kohdat toimivat myös), sitä ympäröivät relaatiot sekä ruutukaappauksen näkymästä kyseisellä hetkellä.

**[FIGURE click-reference: klikkaa objektia skenessä ja katso mallin saamaa viitettä]**

Klikkaaminen tarkoittaa silti tekemisen keskeyttämistä palautteen antamiseksi, joten idea, jota veisin pidemmälle, on antaa ihmisten antaa palautetta pelatessaan. Kävelet kentän läpi ja puhut: "tämä hyppy on liian pitkä", "laita laatikko tähän", "siirrä tuota vähän taaksepäin". Litteraatissa on aikaleima jokaiselle sanalle, ja pelimoottori tietää mitä ruudulla oli ja mitä katsoit kullakin hetkellä. Niinpä jokainen "tämä", "tuo" ja "tähän" voidaan kohdistaa tarkoitettuun objektiin tai pisteeseen ja välittää mallille viitteenä kyseisen hetken ruutukaappauksen kera.

Äänen yhdistäminen osoittamiseen ei ole uutta: Richard Boltin [Put-that-there](https://www.media.mit.edu/publications/put-that-there-voice-and-gesture-at-the-graphics-interface/) teki niin seinänäytöllä jo vuonna 1980, mutta se ymmärsi vain pienen kiinteän sanaston, kun taas nykyään toisessa päässä oleva taho osaa oikeasti päätellä, mitä "vähän kauemmas" tarkoittaa.

### Erikoismallit

Joihinkin kysymyksiin ei vain ole tarkkaa vastausta, kuten näyttääkö tämä keittiöltä tai onko tämä järjestys jotenkin outo, ja niitä varten suunnitelmana oli tarjota erikoismalleja työkaluina. Asetteluehdotin (layout proposer) ehdottaisi järjestyksiä, visuaalinen kriitikko katsoisi renderöintejä ja pisteyttäisi ne, ja tyylipisteyttäjä hoitaisi asioita kuten sekavuutta ja sitä, näyttääkö kaikki kuuluvan yhteen. Ne tosin vain ehdottaisivat ja pisteyttäisivät. Sijoittelu menisi silti ratkaisijan läpi, ja sijoitus jäisi voimaan vain, jos tarkistukset menisivät läpi. Mitään näistä ei lopulta rakennettu, homma tyssäsi ennen kuin ehdin niihin asti.

## Alustavat tulokset

Asettelun luotettavuus nousi noin 65 prosentista 98 prosenttiin 94 ajokerran aikana, kun GPT Astra ja Sonnet laskettiin yhteen. Suurin osa parannuksesta tuli Sonnetille, koska Astra oli jo ennestään melko hyvä ilman työkaluja, se on vain huomattavasti kalliimpi. Työkalut saavat siis halvemman mallin lähelle kalliimman tasoa, ja odottaisin samaa avoimen painotuksen malleilta, kuten Kimi K3:lta tai DeepSeekiltä, joskaan en ole kokeillut niitä.

Luotettavuus vaikuttaa myös hintaan. Jos jokainen yritys onnistuu todennäköisyydellä $p$ ja uudelleenyritykset ovat toisistaan riippumattomia (agenttisilmukassa ne eivät oikeasti ole, koska uudelleenyrityksessä näkyy epäonnistunut tarkistus, joten pidä tätä karkeana arviona), hyväksytty asettelu vaatii keskimäärin $1/p$ yritystä:

$$
\frac{1}{0.65} \approx 1.54 \qquad \frac{1}{0.98} \approx 1.02 \qquad 1 - \frac{1.02}{1.54} \approx 34\%\ \text{vähemmän yrityksiä}
$$

Oikeastaan katsoisin kuitenkin hyväksytyn asettelun hintaa, koska roskiin menevä yritys maksaa silti saman verran. Muokkauskustannukset kyllä laskivat silloin paljon, en tosin muista kuinka paljon, joten ajoin kokeet tätä postausta varten uudestaan alla olevilla oikeilla luvuilla.

**[FIGURE attempts: yritykset hyväksyttyä asettelua kohden, 1,54 vastaan 1,02]**

### Ajetaan uudestaan

Tuo 65 %:sta 98 %:iin on peräisin aiemmalta ajalta, joten tätä postausta varten rakensin pienen version abstrakteista toiminnoista ja ajoin itse testejä Godotilla. Sama malli (Opus 5.5 asetuksella xhigh), sama kehotus, puhdas sessio joka kerta, ja ainoa muuttuva asia oli rajapinta: geneerinen Godot MCP, joka muokkaa solmuja suoraan, tai abstraktit toiminnot. Molemmilla oli myös sama pääsy tiedostoihin ja molemmat pystyivät ajamaan Godotia sekä renderöimään kuvakaappauksia omasta skenestään. Opus on Astran tapaan kalliimmasta päästä, joten kyse oli vähemmän siitä, pääsisikö se maaliin, ja enemmän siitä, mitä maaliin pääseminen maksaa.

Testejä oli neljä: johdannon talo, olohuone kolmella epämääräisellä jatkopyynnöllä ("siirrä lamppua vähän oikealle", "laita nojatuoli ikkunan viereen", "siirrä sohvapöytää vähän lähemmäs sohvaa"), luvun 2 laatikko- ja laattapulma sekä tasohyppely, jossa oli portaikko ja vähintään neljä hyppyä maaliin. Godotiin tehty tarkistin pisteytti jokaisen skenen (päällekkäisyydet, leijuvat esineet, osoittaako sohva kohti televisiota, aukeaako ovi oikeasti kun laatikko työnnetään laatalle, onko jokainen hyppy tehtävissä pelaajan oikealla ohjaimella), eikä missään näistä käytetty mallia.

**[FIGURE runs: sama malli, sama kehotus, kaksi rajapintaa: karuselli neljästä testistä, geneerinen MCP ja abstraktit toiminnot rinnakkain, sekä kunkin ajon kesto, ulostulotokenit, hinta ja tarkistimen tulos]**

Abstraktit ajot olivat 3,6–6,4 kertaa nopeampia, käyttivät 3,9–6,6 kertaa vähemmän ulostulotokeneita ja maksoivat \$0,59–\$0,99 per ajo verrattuna \$1,84–\$2,84:ään. Oikeellisuudessa erot olivat pienempiä. Opus sai talon oikein geneerisellä MCP:llä, joskaan se ei juuri käyttänyt sitä. MCP:n `add_node` pudottaa vaivihkaa vektorien ominaisuudet pois, joten geneeriset talo- ja tasohyppelyajot lukivat sen lähdekoodin, tajusivat tilanteen ja kirjoittivat skenetiedoston käsin (tasohyppelyajo teki 3 MCP-kutsua ja 41 tavallista kutsua). Hyvä malli pääsee siis omin päin maaliin, jos sillä on riittävät oikeudet, siihen vain kului 427 sekuntia 96 sekunnin sijaan. Olohuone läpäisi kummallakin kaikki 47 tarkistusta epämääräiset jatkopyynnöt mukaan lukien, ja geneerinen ajo vei 530 sekuntia 149 sekunnin sijaan.

Geneeriset ajot saivat jokaisen skenen toimimaan, ja tasohyppelyssä geneerinen ajo pärjäsi jopa omaani paremmin. Tarkistimeni tosin antoi huomautuksen laattapulmasta, koska laatan liipaisin kattoi kummassakin ajossa vain 18 % sen näkyvästä verkkopinnasta säännön vaatiessa 80 %, mutta laatikko osui liipaisimeen riippumatta siitä, missä kohtaa laattaa se oli, joten pelatessa sillä ei ollut väliä. Tasohyppelyn abstrakti ajo läpäisi jokaisen työkalujen tekemän hyppytestin ja antoi silti pelaajan ohittaa tasoja (kaksi hyppyä, vaikka kehotteessa pyydettiin neljää), koska työkalut tarkistavat vain yhden hypyn kerrallaan eikä kukaan ollut kirjoittanut sääntöä koko reitille. Tuo taso on muutenkin aika lailla slopin määritelmä, mihin perehdyn tarkemmin luvussa 5.

Kokeessa oli kuitenkin vain yksi ajo rajapintaa kohden testiä kohti (kaksi laattapulmassa), ja skenet ovat pikkuruisia, lähempänä pelimoottorin tutoriaalia kuin peliä. Kyse on siis helpon pään esittelystä eikä vertailutestistä, ja abstraktit työkalut oli rakennettu näitä testejä silmällä pitäen (tiettyyn tarkoitukseen tehty abstraktio vastaan yleiskäyttöinen editori, mikä tavallaan onkin koko pointti). Muutama kummankin puolen komentotulkkikutsu estyi myös oikeusasetusteni takia, mukaan lukien abstrakti ajo, joka yritti ajaa omaa testiskriptiään.

## Mekaniikat, UI ja fiilis

Halusin mallien suunnittelevan myös mekaniikkoja, jotka tuntuvat hyviltä, mikä on eri ongelma, sillä mekaniikka voi toimia ja silti tuntua huonolta.

Hyppy on helppo esimerkki, sillä painovoima yhdistettynä ylöspäin suuntautuvaan impulssiin antaa toimivan hypyn. Celesten hypystä tekee hyvän tuntuisen pino pieniä armahduskikkoja, ja koska Celesten kehittäjät julkaisivat [pelaajakoodin](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs) vuonna 2018, ne ovat kaikkien nähtävissä. `JumpGraceTime = 0.1f` antaa hypätä vielä sekunnin kymmenyksen sen jälkeen, kun olet juossut kielekkeen yli, ja `UpwardCornerCorrection = 4` tönäisee sinua jopa 4 pikseliä sivulle katonkulman ohi, johon muuten löisit pääsi. Mitään näistä ei tarvita hypyn toimimiseen, mutta ne ovat iso syy siihen, miksi se tuntuu reilulta.

**[FIGURE celeste-jump: coyote-hyppy Maddy Thorsonin GIFistä, johon on piirretty 0,1 sekunnin armonaika kielekkeen ohi, hänen kulmankorjaus-GIFinsä vieressä]**

Näitä kutsutaan yleensä armomekaniikoiksi (grace mechanics). Pelaajat huomaavat reunan myöhässä ja painavat hyppyä vasta muutama frame sen jälkeen, kun he ovat jo pudonneet siltä, eivätkä he pelaa yksi syöte kerrallaan kuten botti. Korjaukset syntyvät yleensä pelitestauksessa: joku katsoo, kun pelaajat putoavat kielekkeiltä, joilta he olivat varmoja hypänneensä, ja muuttaa peliä niin, että se tekee sen, mitä pelaaja tarkoitti.

Jos agenttien on siis tarkoitus tehdä pelejä, niiden täytyy jollain tavalla ottaa huomioon ihmisten todellinen pelitapa, ja minulla on edelleen vaikeuksia hahmottaa, miltä se konkreettisesti näyttää. Paras arvaukseni ovat abstraktit ehdot tai käyttäytymistestit, jotka kuvaavat ihmisen pelitapaa (myöhästyneet syötteet, karkea tähtäys, mutkitteleva liike), jotta agentti voi ottaa ne suunnittelussaan huomioon, minkä lisäksi ihminen pidetään mukana prosessissa pelitestaamassa. Automatisoitua pelitestaustakin on, mutta se lähinnä tarkistaa toimivuutta.

Se, antaako malli mitään pelkän painovoiman ja impulssin lisäksi, riippuu paljon kehotteesta ja siitä, sattuuko se tulemaan ajatelleeksi asiaa. Lopun saaminen luotettavasti edellyttää, että ihminen tietää mikä armonaika (grace window) on ja osaa pyytää sitä. Suurin osa ihmisistä, joille tätä rakensin, ei tiedä sitä, eikä heidän pitäisikään joutua tietämään. Koko idea oli ottaa yksityiskohdat pois ihmisen harteilta, jotta aikaa jää luovaan puoleen.

Joten takaisinmallinsin mekaniikkoja peleistä, joiden tiedetään tekevän tämän oikein (Hollow Knight, Celeste, Ori ja muutama muu), ja kirjoitin jokaisen puhtaaksi abstraktina referenssiluokkana. Koska kyse on luokasta, agentti voi kopioida sen suoraan tai tuoda sen kirjastosta ja muokata tai kytkeytyä siihen, mitä ikinä pelissä pitääkään tehdä toisin. En tosin koskaan päässyt viemään näitä hyppyjä pelaajien testattavaksi rinnakkain sen kanssa, mitä malli kirjoittaa omin päin.

Tässä on riisuttu versio Celesten hypystä, vain rakenne ja kommentit Celesten omilla arvoilla:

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

Käyttöliittymäpuoli toimi samalla tavalla. Valikot, HUDit ja tavaraluettelot purettiin Ghidralla, Il2CppDumperilla, Il2CppInspectorilla ja muutamalla muulla työkalulla, ja niistä tehtiin samanlaisia importattavia viiteluokkia. Ne olivat peräisin Celestestä, Hollow Knightista, Orista ja muutamasta muusta indie-pelistä, aina bullet helleistä tasohyppelyihin ja roguelikeihin. Indie-pelit toimivat parempina viitteinä, koska niissä ollaan usein luovempia käyttöliittymän suhteen, joskin haluaisin jossain vaiheessa käydä läpi myös AAA-pelejä niiden viimeistelyn vuoksi. Kuten mekaniikkojenkaan kohdalla, agentin ei ole tarkoitus käyttää niitä sellaisenaan, osittain tekijänoikeuksien vuoksi ja osittain siksi, että ideana on tarjota pohja, jota agentti voi kustomoida ja jonka päälle se voi rakentaa oman versionsa.

### Mikä tekee pelistä sloppia

Slop on mielestäni sitä, mitä syntyy, kun pelissä ei ole ihmisen kosketusta. Mekaniikat ovat niin yksinkertaisia, etteivät ne enää ole hauskoja, osat pysyvät vain löyhästi koossa, kukin sinänsä toimiva muttei muodosta yhtenäistä kokonaisuutta, eikä minkään taustalla ole oikeaa gameplay-looppia tai makua. Suurin osa siitä tiivistyy koherenssin puutteeseen.

Luvun 4 tasohyppely on hyvä esimerkki. Jokainen hyppy siinä on suoritettavissa ja se läpäisi kaikki työkalujen tarkistukset, mutta silti se on vain rivi identtisiä palikoita, joita pitkin hypitään ylös, mukana oikoreitti, jota kenenkään ei ollut tarkoitus jättää peliin. Orin Ginso Tree -kiipeäminen on päinvastainen esimerkki, sillä siinä reitti ylös kulkee Bashaamalla vihollisten omista ammuksista, joten kenttä toimii vain ja ainoastaan kyseisen mekaniikan ansiosta.

**[FIGURE slop-platformer: abstraktien toimintojen ajoni tasohyppely, rivi identtisiä palikoita, joka läpäisee kaikki hyppykohtaiset tarkistukset, rinnakkain Orin Ginso Treen kanssa, jossa reitti ylös kulkee Bashaamalla vihollisten omista ammuksista]**

En tosin ole varma, miten koherenssia voisi käytännössä mitata. Sen aistii pelaajana, kyse on fiiliksestä, eikä minulla ole sille mittaria tai edes hyvää ideaa siitä, miten sitä voisi seurata tai pisteyttää. Viiteluokat auttavat tyylitajun kanssa, koska agentti lähtee liikkeelle mekaniikoista ja käyttöliittymistä, joista ihmiset jo pitävät, mutta ne eivät saa palasia loksahtamaan yhteen. Siksi pelikehitys nimenomaan taitaa kaivata ihmisiä mukaan.

### Tarkoituksen hahmottaminen

Kun joku sanoo jotain, agentin tai käyttöliittymän tehtävä on ottaa siitä irti mahdollisimman paljon tekemättä tyhmiä oletuksia. Sen täytyy siis pystyä kysymään lisätietoja ja jatkaa kysymistä ilman, että siitä tulee ärsyttävää. Kyse on pitkälti UX-ongelmasta, eikä minulla ole siihen vielä kummoista vastausta.

[Noisy-ToolBench](https://arxiv.org/abs/2409.00557) havaitsi, että kun agenteille annetaan ohje, josta puuttuu jotain, ne tapaavat vain keksiä puuttuvan argumentin omasta päästään sen sijaan, että kysyisivät sitä. Jokaisesta yksityiskohdasta kyselevän agentin kanssa ei kuitenkaan ole yhtään sen mukavampi työskennellä, joten uudemmissa tutkimuksissa pyritäänkin esittämään vähemmän mutta parempia kysymyksiä. Esimerkiksi [SAGE-Agent](https://arxiv.org/abs/2511.08798) valitsee kysymyksensä sen perusteella, mistä se on kaikkein epävarmin, ja tekee 1,5–2,7 kertaa vähemmän kysymyksiä saavuttaen samalla 7–39 % paremman kattavuuden monitulkintaisissa tehtävissä.

Horvitzin [mixed-initiative-käyttöliittymien periaatteet](https://www.erichorvitz.com/chi99horvitz.pdf) vuodelta 1999 kattavat jo suurimman osan tästä (artikkeli käsittelee Outlookin kalenteriavustajaa, ja se pätee yhä):

- Toimi omin päin vain silloin, kun se on kannattavampaa kuin toimimatta jättäminen.
- Kun et ole varma siitä mitä toinen haluaa, käy hänen kanssaan tehokasta vuoropuhelua ja punnitse turhan häiritsemisen hintaa.
- Kun olet epävarma, tee vähemmän mutta tee se oikein, jotta kumottavaa on vähemmän.
- Pidä muistissa tuoreet vuorovaikutukset, jotta aiempiin asioihin voi viitata luontevasti.

Kohtaus tekee osasta tätä vaivattomampaa, koska luvussa 3 esitellyt suhteet ja osoittaminen tarjoavat agentille ja ihmiselle jo valmiiksi jotain yhteistä, mihin viitata, eikä monia kysymyksiä tarvitse edes esittää. Tutkimuksessa [GATE](https://arxiv.org/abs/2310.11589) ihmiset huomasivat, että mallin kysymyksiin vastaaminen vaati vähemmän vaivaa kuin kehotteen kirjoittaminen, ja kysymykset nostivat esiin asioita, joita he eivät olleet tulleet ajatelleeksi. Se on aika lailla juuri sitä, mitä ihminen, joka ei ole koskaan kuullutkaan grace windowsta, tarvitsee.

## Vuorovaikutuskartat

Suhteet kertovat, missä asiat ovat, mutta suurin osa siitä, mikä teki Hollow Knightin huoneesta luvussa 2 vaikean, liittyy siihen, mikä vaikuttaa mihinkin: portti, joka lukittuu pomotaistelun ajaksi, viholliset, jotka alkavat jahdata sinua päästyäsi kantamalle, rikkoutuva seinä, jonka takana on salaisuus. Mikään tuosta ei ole spatiaalista, eikä suuri osa siitä ole edes lähellä kohdetta, johon se vaikuttaa. Ideana onkin toinen kartta suhteiden rinnalle, yksi jokaiselle tavalle, jolla objekti voi muuttaa toista. En ole rakentanut siitä mitään, joten tämä luku kertoo, miten itse sen tekisin.

Yhden suuren graafin sijaan kyseessä on pino kerroksia samojen objektien päällä: missä asiat ovat (luvun 3 suhteet), mikä on valaistu, mikä voi työntää, kantaa tai kaataa mitäkin, mikä laukaisee minkäkin (logiikka) ja mihin pelaaja voi oikeasti päästä oikealla ohjaimella. Kerroksia luetaan yhdessä, koska jokin yhdessä kerroksessa laukaisee yleensä jotain toisessa. Tears of the Kingdomin kyhäelmät ovat jo pieniä esimerkkejä tästä: ohjaustanko käynnistää siihen liimatut tuulettimet, tuulettimet työntävät lauttaa, ja lautta pysyy koossa vain siltä osin kuin osat on oikeasti liimattu yhteen.

Suurin osa tästä on kylmää. Mitkä signaalit on kytketty, mitkä huoneet yhdistyvät, millaista staattinen geometria on, kaikki tämä muuttuu vain, kun joku lisää objektin tai kytkee skriptin uudelleen, joten se välimuistitetaan ja tiivistetään samalla tavalla kuin kaukaiset huoneet luvussa 3. Kuuma osa on elävä tila (ovi on auki, vartija on hälytystilassa, ajastimessa on 3 sekuntia jäljellä, pomo on kesken taistelun) sekä kaikki, mihin nykyinen muokkaus ulottuu, ja se luetaan kokonaisuudessaan. Suuri osa kylmästä puolesta ei myöskään vaadi mallia selvitäkseen. Godot'n scenetiedostot listaavat signaalikytkennät jo valmiiksi `[connection signal=... from=... to=...]` -riveinä, Unity tallentaa UnityEventsit sceneen, ja se, mitkä trigger-alueet kattavat minkäkin, selviää suoraan vokselikartasta.

Toisin kuin luvun 3 piirtoetäisyydessä, kuumuus riippuu siitä, mikä on kytkettynä, ei etäisyydestä. Muokkaus tekee kaikesta siihen kytketystä kuumaa riippumatta siitä, kuinka kaukana se on, ja aivan vieressä nököttävä laatikko pysyy kylmänä, jos mikään ei yhdistä niitä.

### Sequence break

Otetaan ensimmäiseksi esimerkiksi pieni metroidvania. Tuplahyppy on pomon takana, ylempien luolien on tarkoitus vaatia tuplahyppy, ja kaupungissa oleva NPC antaa sinulle jotain, kun pomon lippu on asetettu. Suunnittelija siirtää alemmissa luolissa yhtä tasannetta puoli ruutua lähemmäs seinää, koska hyppy tuntui pelitestauksessa turhan hankalalta.

Tämä tekee ylempien luolien kielekkeelle johtavasta hypystä mahdollisen yhdellä hypyllä. Pääset siis ylempiin luoliin ilman tuplahyppyä ja kierrät pomon, lippua ei koskaan aseteta, ja NPC odottaa taistelua, jota ei ehkä koskaan tapahdu. Speedrunaajat kutsuisivat sitä ominaisuudeksi (ja joissain peleissä se tavallaan onkin), mutta suunnittelijan pitäisi pystyä valitsemaan se tarkoituksella. Hollow Knightissa on Mantis Villagessa tästä tunnettu esimerkki: loitsun heittäminen ilmassa pysäyttää putoamisen hetkeksi ja tönäisee sinua taaksepäin, mikä riittää juuri viemään kielekkeelle, jolle ei pitäisi vielä päästä (videoleikkeen tekijä sanoo, että sillä saa Mantis Clawn ennen Mothwing Cloakia).

**[FIGURE hk-skip: Hollow Knight's Mantis Village fireball skip: two spells cast in mid-air carry the knight onto a ledge it isn't meant to reach yet]**

Kaikki luvun 4 tarkistukset menevät tässä läpi, koska jokainen hyppy on edelleen tehtävissä. Ongelma on se, mihin pelaaja pääsee, mikä taas riippuu siitä, mitä hän on avannut. Kartta pitääkin yllä listaa saavutettavista paikoista kullekin kykyjoukolle, yhdelle tuplahypyn kanssa ja yhdelle ilman. Tasanteen siirto tuo ylemmät luolat listalle ilman tuplahyppyä, joten kaikki siellä oleva, minkä pitäisi vaatia se, tarkistetaan uudelleen, kuten myös pomo, lippu ja niistä riippuva NPC. Epäonnistuva tarkistus on "mikään tuplahyppyä vaativa ei ole saavutettavissa ilman sitä", ja se palauttaa tarkan reitin.

**[FIGURE seq-break: the same metroidvania room before and after a platform is nudged half a tile: before, the jump to the upper caves falls short; after, a single jump makes it and the player walks past the part that was meant to need the double jump]**

### Hiiviskelytason valaistus

Toinen esimerkki on hiiviskelytaso. Käytävän läpi kulkee reitti laatikkorivin heittämää varjokaistaletta pitkin, ja vartija partioi havaiten sinut vain, jos olet valaistuna (sekä Thief että Splinter Cell toivat ruudulle valomittarin juuri tätä varten). Artisti käy läpi tasoa ja lisää käytävään soihdun, koska se on liian pimeä hahmottuakseen kunnolla ruudulla.

Soihdun valo pyyhkii varjokaistaleen pois, joten vartijan näkökenttä kattaa nyt reitin, ja vartija siirtyy partioinnista epäluuloiseksi ja siitä hälytystilaan. Hälytystila on kytketty vartijahuoneeseen ja holviin, joten vahvistukset ilmestyvät kahden huoneen päästä ja koko tason hiiviskelyreitti on menetetty. Muutos oli taiteellinen korjaus kaukana itse pelattavuudesta, ja ruutukaappaus käytävästä näyttää paremmalta kuin aiemmin.

Yleensä artisti tekee valaistuksen ja suunnittelija vartijat, joten soihtu on yhden ihmisen päätös ja sen rikkoma vartija toisen, eikä kumpikaan oikeastaan katso toisen juttuja. Kartalla se on kuitenkin yhtä ja samaa ketjua: valokerros kertoo, mitkä solut ovat valaistuja, vartija lukee sen päättääkseen, näkeekö se sinut, ja hälytyskytkentä vie hälytyksen seuraaviin huoneisiin. Pelimoottori tietää tarkalleen, mitkä solut ovat valaistuja, joten tarkistus voi vain kysyä, pääseekö sisäänkäynniltä holviin edelleen ilman, että vartija huomaa.

**[FIGURE stealth-light: an isometric stealth level where a torch added for readability wipes out the shadow route, the guard's sight cone covers it, the guard's state machine goes to alert, and the alarm reaches the next two rooms]**

### Breath of the Wildin kemia

Kahdessa ensimmäisessä joku kytki asiat käsin, vartijan hälytykseen ja pomon lippuun. Breath of the Wild tekee suuren osan siitä sen sijaan säännöillä. Nintendo kutsuu sitä kemiamoottoriksi: tuli polttaa ruohoa ja puuta, palava ruoho luo nousuvirtauksen, jolla voi liitää, metalli vetää puoleensa salamoita, eikä mitään tästä ole skriptattu millekään tietylle ruohotupsulle. Se seuraa suoraan elementtejä ja materiaaleja koskevista säännöistä, joita sovelletaan siihen, mitä missäkin sattuu olemaan. [Nintendon GDC 2017 -puheessa](https://www.youtube.com/watch?v=QyMsF31NdNc) Takuhiro Dohta kuvasi fysiikkamoottorin olevan "sääntöpohjainen liikkeenlaskin" ja heidän moottorinsa "sääntöpohjainen tilalaskin". Se toimii kolmen säännön varassa: elementit (tuli, vesi ja jää, sekä heidän versiossaan tuuli ja sähkö) voivat muuttaa materiaalien, kuten puiden, kivien ja aseiden, tilaa; elementit voivat muuttaa toistensa tiloja; ja "materiaalit eivät voi muuttaa toisen materiaalin tilaa".

Kartta tarvitsee siis myös kytkentöjä, joita kukaan ei ole tehnyt käsin, vaan jotka syntyvät säännöistä ja siitä, missä asiat sijaitsevat. Kuvitellaan, että suunnittelija lisää pitkää ruohoa puusillan lähelle, jotta alue näyttäisi vähemmän paljaalta. Nyt vihollisleirin nuotiolta sillalle kulkee katkeamaton ketju syttyviä soluja, joten leirissä ammuttu tulinuoli voi polttaa sillan poroksi ja katkaista ainoan reitin pyhättöön. Mikään skripti ei mainitse siltaa tai leiriä, ja ongelman löytää vain kysymällä jokaisen tulenlähteen kohdalla, mihin syttyvään ainekseen se yhdistyy. Tämä on spatiaalinen kysymys, johon luvun 3 vokselikartta vastaa jo valmiiksi heti, kun sen solut kantavat materiaalitietoa.

**[FIGURE botw-chemistry: Breath of the Wild's chemistry in Nintendo's own GDC demo: a torch sets grass and a crate burning, then rain puts it out, with no script tying any of it together]**

### Tilakoneet

Suuri osa logiikkakerroksesta on kuitenkin tilakoneita (vartija partioi, on epäluuloinen tai hälytystilassa; pomo elossa tai voitettu; pelaaja maassa, hyppäämässä tai syöksymässä), ja se on osa-alue, jonka suunnittelussa en ole yhtä varma mallien taidoista. Aiheesta ei juurikaan ole tutkimusta nimenomaan pelien osalta, mutta aiemmin tänä vuonna ilmestyneessä [McGillin tutkimuksessa](https://arxiv.org/abs/2604.00275) GPT-4o ja Claude 3.5 Sonnet muunsivat kirjallisia kuvauksia UML-tilakoneiksi. Tilat menivät enimmäkseen oikein (Sonnetilla 0,90 F1) ja tilasiirtymät jäivät jälkeen (0,75), ja suurin osa virheistä johtui väliin jätetyistä asioista. Kyseessä on kahdeksan oppikirjakokoista esimerkkiä vanhemmilla malleilla, joten siihen ei kannata nojata liikaa, mutta tulos on odotettu: tilat kerrotaan yleensä suoraan kuvauksessa, ja ne tilasiirtymät, joita kukaan ei mainitse, kuten osuman saaminen kesken syöksyn tai pomon kuoleminen portin vielä sulkeutuessa, ovat juuri niitä, jotka jäävät puuttumaan. Puuttuva tilasiirtymä ei myöskään heitä virhettä, peli ei vain tee mitään törmätessään kyseiseen tapaukseen.

Tämä on kuitenkin asia, jonka koodi voi tarkistaa. Tilakone on äärellinen taulukko, joten jokainen tila voidaan asettaa rinnakkain jokaisen tapahtuman kanssa ja kaikki käsittelemätön merkitä lipulla. Vuorovaikutuskartalta voidaan myös kysyä, onko jokin tila ylipäätään saavutettavissa tai odottavatko kaksi konetta toisiaan ikuisesti (portti odottaa pomoa, pomo odottaa pelaajan kulkevan portin läpi). Malli siis ehdottaa koneita ja kartta tarkistaa ne.

### Miltä kartta voisi näyttää

Solmut ovat scenen objekteja sekä alueita, joissa ne sijaitsevat, ja jokainen kantaa mukanaan kerrosten tarvitsemat tiedot: materiaalinsa, taginsa (vaatii tuplahypyn, syttyvä, vartija) ja tilakoneensa, jos sillä on sellainen. Kaaret on tyypitetty kerroksen mukaan, ja jokainen säilyttää tiedon alkuperästään. Kytketyt kaaret luetaan suoraan scenetiedostoista, kuten signaalikytkennät ja hälytysjohdotukset. Johdetut kaaret lasketaan säännöistä ja sijainneista: mitkä solut valo kattaa, mitkä syttyvät solut koskettavat toisiaan, mille kielekkeille hypyllä pääsee milläkin kyvyillä. Ehdotetut kaaret ovat mallin ehdottamia, ja ne pysyvät merkittyinä arvauksiksi, kunnes tarkistus vahvistaa ne.

Alueet ovat se muoto, johon kylmä osa tiivistetään, joten alue, johon kukaan ei koske, vie vain muutaman rivin kaikkien siellä olevien objektien sijaan. Tässä on sequence break uudelleen samalla rakenteella, tasanteen siirrosta sen nappaavaan tarkistukseen:

**[FIGURE map-structure: the interaction map's structure: objects and regions as nodes, typed edges marked wired, derived or proposed, cold regions folded into summaries, and the platform nudge heating its way to a failed check that returns the route]**

Tarkistukset ovat vain kartan päälle määriteltyjä sääntöjä. Osa on suunnittelijan kirjoittamia, ja osaa malli ehdottaa ja ne pidetään, kunhan suunnittelija hyväksyy ne: mikään tuplahyppyä vaativa ei ole saavutettavissa ilman sitä, sisäänkäynniltä pääsee holviin ilman vartijan huomaamista, mikään tuli ei voi levitä ainoaan pyhättöön vievään siltaan, sekä edellä mainitut tilakonesäännöt. Ne ajetaan kuumalle osalle jokaisen muokkauksen jälkeen, mikä on kevyttä, koska vain se on voinut muuttua. Jos jokin epäonnistuu, se palauttaa reitin tai ketjun asioista, jotka rikkoivat sen.

Kenttäsuunnittelijat piirtävät tällaisia karttoja käsin jo nyt. Ron Gilbertin [puzzle dependency charts](https://grumpygamer.com/puzzle_dependency_charts) ovat periaatteessa juuri tätä seikkailupeleille, ja [Dormans](https://pcgworkshop.com/archive/dormans2010adventures.pdf) generoi toimintaseikkailutasoja lukkojen ja avainten tehtävägraafeista jo vuonna 2010, joten muoto ei sinänsä ole uusi. Erona tässä on se, että pelimoottori täyttää suurimman osan siitä automaattisesti, ja agentti lukee sen jokaisen muokkauksen jälkeen.

## Monta agenttia, yksi scene

Oikeaa kenttää muokkaa moni käsipari, joten heti kun agentit osaavat muokata sellaista riittävän hyvin, seuraava askel on laittaa useampi asialle yhtä aikaa. Se on nopeampaa, ja kukin saa pienemmän kontekstin työstettäväksi, mutta se tuo samalla takaisin kaikki ne ongelmat, joiden kanssa pelistudiot jo valmiiksi painivat, kun useampi ihminen työskentelee saman kentän parissa, ja muutaman uuden päälle.

### Jako roolien mukaan

Ilmeisin jako tehdään roolin mukaan, aivan kuten studioillakin: yksi agentti tekee layoutia, toinen valaistusta ja kolmas virittelee pelattavuutta. Edellisen luvun hiippailukenttä osoittaa, mikä siinä mättää. Soihtu oli valoista vastaavan heiniä ja vartija suunnittelijan vastuulla, ja samalla tavalla jaetuilla agenteilla on tismalleen sama sokea piste. Valaistusagentin tehtävä on varmistaa, että käytävä hahmottuu ruudulla, eikä mikään sen työkaluissa kerro, että vartija näkee nyt pelaajan.

Kartta voi paikata tämän, koska se tietää mikä kuuluu kenellekin. Kun valaistusagentin soihtu yltää vartijaan, muokkaus voisi siis odottaa, kunnes pelattavuusagentin tarkistukset menevät läpi. Jokaisessa huoneessa on kuitenkin valaistusta ja pelattavuutta, joten melkein jokainen muokkaus päätyisi odottamaan jonkun toisen katselmointia. Siksi en usko, että rooli on oikea jakotapa.

### Näin kävi tätä postausta tehdessä

Törmäsin roolijaon miniversioon, kun tein tämän postauksen hiippailukuvaa. Laitoin yhden agentin tekemään kentän layoutin harmaana blockoutina nimetyin poluin ja merkein (pelaajan reitti, vartijan partiointi, soihdun paikka) ja toisen tekemään ulkoasun: materiaalit, valaistuksen ja renderöinnin. Kapulanvaihdossa oli lyhyt huomautus siitä, mitä toinen agentti ei saanut muuttaa. Layout toimi kuitenkin vain silloin, kun kuunvalo tuli tietystä suunnasta, ja se taas oli valaistusasetus, joten se kuului toiselle agentille. Sen oletusasetuksella varjokaistale kutistui noin 1,6 metriin eikä hiippailureitti enää toiminut, joten ohjeessa piti vääntää asia rautalangasta. Siinä oli taas soihtuongelma, ja vieläpä soihtuongelmaa käsittelevässä kuvassa.

Toinen, eri kuvan kimpussa ollut agentti lisäsi importin tiedostoon, jota se ei ollut vielä kirjoittanut, ja koko postaus kaatui minulla sen ollessa auki. Siinä mitä se rakensi ei ollut mitään vikaa, se vain pukkasi puolivalmiin muokkauksen työtilaan, jota joku muu käytti parhaillaan.

### Jako sen sijaan ominaisuuksittain

Mielessäni ollut tapa muistuttaa enemmän sitä, miten tiimi jakaa ison muutoksen pull requesteiksi. Vahvempi malli, tai vain kalliimpi ajo, katsoo ensin koko muutosta, vaikkapa "lisää hiippailusiipi, jossa on holvi, vartijahuone ja takaovi", ja pilkkoo sen toisistaan erillisiin ominaisuuksiin: holvi, vartijan partiointi ja sen hälytys sekä takareitti. Jokainen ominaisuus menee yhdelle agentille, joka tekee siitä kaiken: layoutin, valaistuksen ja logiikan, jolloin soihtu ja sen valossa näkevä vartija päätyvät samalle omistajalle. Sitten toinen agentti parsii ominaisuudet yhteen.

En ole tästä sataprosenttisen varma, lähinnä siksi, että kaksi suunnitelmassa erilliseltä vaikuttavaa ominaisuutta (takareitti ja vartijahuone) voivat silti olla yhteydessä toisiinsa oviaukon tarjoaman näköyhteyden tai hälytyslangan kautta, mitä kuvauksen pohjalta toimiva suunnittelija ei huomaa. Siksi mielestäni tämän on nojattava vuorovaikutuskarttaan. Suunnittelija ehdottaa jakoa ja kartta tarkistaa sen: jos kaksi ominaisuutta kytkeytyy toisiinsa, ne joko yhdistetään yhdeksi tai toinen niistä odottaa toista. Näin tehtynä jako on käytännössä kartan leikkaamista klustereiksi niin, että niiden välillä on mahdollisimman vähän yhteyksiä. Se on vanha graafiongelma, ja suunnittelijan rooli kutistuu klustereiden nimeämiseen ja lyhyen briiffin kirjoittamiseen kullekin.

Uuden kentän kohdalla on muna vai kana -ongelma, koska karttaa ei ole ennen kuin jotain on rakennettu. Laittaisin suunnittelijan luonnostelemaan sellaisen ensin pelkkien arvausten pohjalta (kuten luvun 6 ehdotetut kaaret), tekemään jaon sen mukaan ja tarkistamaan jaon uudestaan sitä mukaa kun oikeaa kenttää rakennetaan.

### Parsiminen

Parsija-agentin tarvitsee sen jälkeen huolehtia vain ominaisuuksien välisistä yhteyksistä, joita pitäisi olla vain ne muutamat, joita jako ei voinut välttää. Kaiken ominaisuuden sisällä on jo tarkistanut sen rakentanut agentti, joten parsijan tarkistukset koskevat koko kenttää: pääseekö holviin yhä, yltääkö hälytys kumpaankin huoneeseen, ohittaako mikään reitti vartijaa. Kun jokin niistä pettää, kartta kertoo mikä ominaisuus sen rikkoi, ja asia palaa kyseisen ominaisuuden agentille reitin kera sen sijaan, että parsija paikkaisi sitä sokkona.

### Ajaminen yhtä aikaa

Mikään jako ei ole täydellinen, joten jotkin muokkaukset osuvat silti samaan paikkaan samaan aikaan. Scene-tiedostot sietävät jo valmiiksi huonosti useampaa samanaikaista muokkaajaa. Unity-scene on yksi suuri YAML-tiedosto, minkä vuoksi Unity toimittaa erillisen [merge tool -työkalun](https://docs.unity3d.com/Manual/SmartMerge.html) pelkille sceneille ja prefabeille, ja monet tiimit päätyvät mieluummin lukitsemaan scene-tiedostoja. Unreal valitsi toisen lähestymistavan ratkaisulla [One File Per Actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/one-file-per-actor-in-unreal-engine), jossa jokainen actor saa oman tiedostonsa, joten ihmiset voivat työskennellä samassa kartassa, kunhan he eivät koske samaan actoriin.

Agentit pahentavat asiaa, sillä niitä haluaisi ajaa useita samaan aikaan, eivätkä ne pysähdy katsomaan, kuka muu huoneessa on. Vuorovaikutuskartta on kuitenkin kelpo vastaus siihen, kehen muutos vaikuttaa. Jos kaksi muokkausta kohdistuu kartan osiin, jotka eivät mene päällekkäin, ne voivat pyöriä rinnakkain. Jos ne menevät päällekkäin, toinen odottaa ja tekee sitten tarkistuksensa uudelleen ensimmäisen pohjalta. Se on tarkempaa kuin tiedoston lukitseminen, ja se nappaa muokkauksen, joka rikkoo jotain kahden huoneen päässä.

### Yksi totuuden lähde

Ilkeämpi vikatilanne on se, että kaksi agenttia kumoaa toistensa tekemiset. Takareitin agentti siivoaa laatikkopinon vartijahuoneesta, jotta pelaajalle jää rako josta hiipiä läpi, vartijahuoneen agentti pinoaa ne takaisin, koska sen huone näyttää tyhjältä, ja kumpikin on omien tarkistustensa mukaan oikeassa, joten mikään ei estä niitä veivaamasta edestakaisin loputtomiin. Jokaisen muokkauksen pitäisi siis kulkea kartan kautta tiedolla siitä, kuka sen teki ja mitä se suojasi. Silloin vartijahuoneen agentti näkee merkinnän "siirretty hiippailureitin avaamiseksi" ja joutuu somistamaan huoneen jollain muulla tavalla, tai jättämään asian koko kentän tarkistuksista vastaavan tahon, suunnittelijan tai liidiagentin, päätettäväksi.

Muokkausten pitäisi myös mennä läpi kokonaisina tai ei ollenkaan (kuten yllä mainittu puolivalmis import), ja luvun 3 abstraktit toiminnot ovat jo valmiiksi oikea yksikkö siihen: yksi toiminto ja sen laukaisemat tarkistukset.

### Mitä ihminen näkee

Relaatiot auttavat myös ihmisen näkökulmasta. Kukaan ei jaksa katselmoida neljänkymmenen muuttuneen transform-arvon diffiä, mutta relaatioina sama muutos lukee muodossa "laatikot eivät ole enää vartijahuoneen ovella, ja vartijan tähystyspaikka osoittaa nyt takasisäänkäynnille", minkä suunnittelija voi oikeasti silmäillä läpi ennen sisäänvientiä. Kun agentteja on useita, nuo kannattaa ryhmitellä agenteittain ja liputtaa jokainen muutos, joka koski jonkun muun tavaroihin, sillä juuri ne rikkovat asioita kahden huoneen päässä.

Mitään tästä ei ole vielä rakennettu, lukuun ottamatta sitä osaa, joka tapahtui vahingossa tätä postausta tehdessä.

## Se pyörii, mutta skaalautuuko se?

Ajonaikainen kerros ja tarkistukset pääsivät silloin tositöihin. Tämän luvun loppuosa käsittelee sitä, miten lähtisin skaalaamaan hommaa, enkä ole ajanut mitään siitä käytännössä.

### Useampi kuin yksi moottori

Abstraktien toimintojen alla on ohut ajonaikainen kerros. `attach(roof, walls.top)` ei tiedä, missä moottorissa sitä ajetaan; kerros sovittaa sen Unityyn, Godotiin tai Unrealiin. Ajatuksena oli kattaa nämä kaikki kolme moduuleilla triviaaleja tehtäviä varten, ja kaiken yksityiskohtaisemman kohdalla malli kirjoittaisi edelleen moottorikohtaista koodia.

**[FIGURE adapters: yksi attach-kutsu haarautumassa Unityyn, Godotiin ja Unrealiin]**

### Enemmän objekteja

Suurin osa luvun 3 pareista on kahta asiaa kentän vastakkaisilla puolilla, joilla ei tule koskaan olemaan mitään merkitystä toisilleen, ja vain kunkin objektin lähimpien naapureiden säilyttäminen selittää alla näkyvän eron.

**[FIGURE scaling: laskettavat suhteet skenen kasvaessa: kaikki parit vastaan vain lähimmät naapurit]**

Muokkausta kohden tehtävän työn tulisi seurata muutoksen kokoa, ei kentän kokoa. Luvussa 3 mainittu paikallinen uudelleentarkistus tekee tämän jo tilallisille tarkistuksille, ja vuorovaikutuskartan yhteyksien seuraaminen tekisi saman logiikalle.

### Tarkistukset, joihin ei tarvita mallia

Suuri osa kustannussäästöistä syntyi siirtämällä tarkistuksia pois malleilta. Omilleen jätetty agentti tarkistaa työnsä lukemalla noodeja takaisin tai ottamalla kuvakaappauksen ja katsomalla sitä, ja se syö tokeneita joka kerta. Samaan aikaan samaa tarkistusta tekevä deterministinen funktio on käytännössä ilmainen ja antaa saman vastauksen joka ajolla. Tilalliset tarkistukset ovat kaikki sellaisia. Päällekkäisyys, tuki ja se, mihin suuntaan sohva osoittaa, vaativat vain muutaman rivin koodia moottorin collidereita vasten.

Generoitu C# ajettiin [Roslynin](https://github.com/dotnet/roslyn) (.NETin kääntäjäalusta) läpi ennen kuin se pääsi lähellekään Unitya. Aluksi käytin sitä käännöstarkistuksiin ja myöhemmin lisäsin analysaattorisääntöjä sekä API:n väärinkäytön tarkistuksia, kaiken ilman, että Unity-instanssia piti pitää käynnissä niitä varten.

**[FIGURE check-costs: missä mikin tarkistus ajetaan: mallikutsut vastaan deterministiset tarkistukset, ja mitä kukin maksaa]**

Deterministinenkin tarkistus vaatii silti moottorin vastaamaan siihen, eikä moottorien käynnistäminen ole kevyttä puuhaa. Godot pyörii headless-tilassa ja käynnistyy muutamassa sekunnissa, kun taas Unityllä batch-tilassa oikeassa projektissa kestää paljon kauemmin (osasyy sille, miksi C# kierrätettiin Roslynin kautta). Kaikelle sille, mikä oikeasti vaatii moottoria, pitäisin yhtä lämmintä prosessia agenttia kohden ja ottaisin skenestä snapshotin ennen jokaista kokeilumuokkausta. Näin epäonnistunut yritys rullataan takaisin muistissa sen sijaan, että kenttä ladattaisiin uudelleen levyltä.

### Kokonainen peli

Oikeassa pelissä on paljon kenttiä, ja avoin pelimaailma on yksi jättimäinen kenttä, joka ei koskaan mahdu muistiin kerralla. Moottorit hoitavat tämän jo latauksen osalta: Unrealin [World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine) pilkkoo maailman solujen ruudukoksi, jota streamataan sisään etäisyyden mukaan, ja Unity-pelit lataavat skenet additiivisesti. Laittaisin agentin näkymän noudattamaan näitä samoja lohkoja. Muokattavana oleva lohko on aktiivinen ja luetaan kokonaan, sen naapureista saadaan tiivistelmä, ja kaikesta muusta on vain yksi rivi.

Vuorovaikutuskartta tekee tästä turvallista, koska monet tärkeistä asioista ylittävät lohkojen rajat. Yhdestä kentästä poimittu avain avaa oven toisessa, ja pomon asettama lippu määrää, mitä NPC sanoo kolme kenttää myöhemmin. Nämä yhteydet säilytetään kunkin kentän yhteenvedossa (tämä kenttä asettaa arvon `boss_done`, tuo toinen lukee sen). Niinpä tarkistus kuten "jokaiseen oveen on avain, johon pääsee käsiksi ennen ovea" voi pyöriä läpi koko pelin lataamatta siitä mitään.

### Kustannukset tässä mittakaavassa

Luvun 4 hinta hyväksyttyä sijoitusta kohden on edelleen se luku, jolla on väliä, nyt vain summattuna tuhansiin muokkauksiin kourallisen sijasta. Kontekstin koko muokkausta kohden pitäisi pysyä suunnilleen vakiona kentän kasvaessa, koska malli lukee aina vain aktiivisen osan. Mutta muokkausten määrä kasvaa kentän mukana, ja samoin kasvaa sellaisten muokkausten osuus, jotka koskevat jotain, josta riippuu paljon muuta. Koko kentän hinta riippuu siis siitä, kuinka monta yritystä kukin muokkaus vaatii ja kuinka paljon karttaa kukin muokkaus vetää mukanaan. En ole mitannut tätä, ja se onkin ensimmäinen asia, josta haluaisin saada lukuja.

Kaikki, mitä itse oikeasti ajoin, oli kuitenkin kenttiä, jotka voisi pyöräyttää kasaan yhdessä iltapäivässä. Se, miten pitkälle agentit pystyvät omin päin pääsemään indie-studion kokoluokan projektissa tai AAA-pelissä, on oma kysymyksensä. Se onkin aiheena seuraavassa postauksessa, _How far can agents take a game?_, joka ilmestyy pian.

## Avoimia ongelmia

### Loput 2 %

Veikkaukseni on, että suurin osa siitä 2 prosentista asetteluja, jotka yhä epäonnistuvat, johtuu siitä, miten objektit vuorovaikuttavat heti kun jokin liikkuu: asiat on aseteltu nätisti, mutta ne klippaavat heti kun jokin tönäisee niitä, pinot näyttävät vakailta mutta kaatuvat, ovi heilahtaa suoraan hyllyyn. Agentti voi painaa playta ja tarkkailla osaa näistä, mutta sen pitää tietää mitä tökkiä, ja jokainen suorituskerta maksaa sille erikseen.

Osa tästä on halpa korjata, sillä fysiikkamoottori tietää jo valmiiksi, milloin colliderit menevät päällekkäin, ja sen hyödyntäminen enemmän klippauksen havaitsemiseen on lähinnä siitä kiinni, että siltä vain kysyy. Collider, joka ei vastaa meshiään, on samalla tavalla halpa nakki: vertaat vain kahta muotoa koodissa (sillä tavalla luvun 4 se 18 % mitattiin).

Relaatiot kuvaavat kenttää hyvin ennen kuin mikään liikkuu, ja heti kun asiat alkavat liikkua, moottori voi simuloida sen tarkasti ajamalla fysiikkaa headless-tilassa askel askeleelta ja raportoimalla, mitä tapahtui. Luvun 4 tarkistin tekee tämän jo hypyille; se kokeilee jokaisen pelaajan oikealla ohjaimella. Seuraava askel, jonka ottaisin, olisi siis nojata simulaatioon enemmän tarkistuksena: antaa pinoille muutama sekunti fysiikkaa ja oikeasti heilauttaa ovet auki, ennen kuin alkaa kurotella kohti samaa fysiikkaa mallintavaa koneoppimismallia.

Maailmamalli voisi silti olla hyödyllinen karsinnassa. Kun ehdokasasetteluja on liikaa simuloitavaksi joka ikistä, oppinut malli voisi siivota ilmiselvän huonot ensin pois, ja moottori tarkistaa sen, mitä jää jäljelle.

**[FIGURE world-model: moottori vastaa sen jälkeen kun valitset asetelman; maailmamalli ennustaa ennen kuin valitset]**

VLA-mallit (vision-language-action models) ovat toinen vaihtoehto tehtäviin, jotka vaativat katso-toimi-katso uudelleen -silmukkaa. Kuvankaappauksia käyttävä agentti tekee siitä jo nyt hidasta versiota, ja jokainen katsaus maksaa sille kokonaisen kuvan ja mallin vuoron. VLA:t on rakennettu juuri tuota silmukkaa varten, mutta ne on koulutettu pääasiassa robottidemoilla, joten sellaisen valjastaminen editoritoimintoihin olisi tutkimusprojekti sinänsä. Joka tapauksessa sitä kannattaisi A/B-testata pelkkää huippumallia vastaan, joka saattaisi hyvinkin riittää sellaisenaan.

### Palasten luominen

Paikka, jossa oikeasti käyttäisin oppinutta mallia juuri nyt, on aseteltavien tavaroiden tekeminen. Sekä Meshy että Tripo julkaisevat tutkimusta: [Meshy T2](https://arxiv.org/abs/2607.28675) muuttaa kuvan meshiksi mediaaniltaan 6 sekunnissa pyydetyllä kärkibudjetilla, ja Tripon [OmniPart](https://arxiv.org/abs/2507.06165) generoi objektin erillisinä, muokattavina osina. Sellaisen kytkeminen mukaan on lähinnä siitä kiinni, että agentti pyytää assetia sen sijaan, että se valitsisi sellaisen valmiista paketista.

Generoitu meshi tulee sisään sillä pivotilla, skaalalla ja eteenpäin-akselilla, minkä generaattori sille sattui antamaan, eikä siinä ole collideria tai socketeja. Joten ennen kuin se menee mihinkään, se vaatii deterministisen läpikäynnin: asetetaan pivot pohjalle, skaalataan ratkaisimen pyytämään kokoon, luodaan collider (kupera dekompositio kuten [CoACD](https://github.com/SarahWeiii/CoACD) hoitaa sen), selvitetään sen socketit ja ajetaan se sitten samojen tarkistusten läpi kuin kaikki muukin.

Suurin osa siitä, mitä nykyään kutsutaan maailmamalliksi, tuottaa videota. [Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/) ja Microsoftin [Muse](https://www.nature.com/articles/s41586-025-08600-3) generoivat ruutuja, eivät objekteja, joita voisi avata editorissa. World Labsin [Marble](https://docs.worldlabs.ai/marble/export/mesh) pääsee lähimmäs, sillä se vie ulos yksinkertaistetun collider-meshin fysiikkaa varten ja tekstuuroidun meshin, joskin sen omien dokumenttien mukaan meshissä kannattaa varautua reikiin ja leijuviin irtopalasiin. Kunhan maailmamallit muuttuvat koherentimmiksi, kelpo välimaasto voisi olla sellainen, jossa malli generoi skenestä videokierroksen joka kulmasta MTV Cribs -tyyliin ja syöttää sen välissä olevalle mallille, joka hoitaa meshin generoinnin ja kaiken muun, mitä moottori tarvitsee. Marblen vienti on karkea versio tästä jo nyt.

### JIT-ohjaus

Osa-alue, jota en ehtinyt saada valmiiksi, oli mallin ohjaaminen lennosta sen työskennellessä. Kyse on lähinnä tarkistuspisteiden asettamisesta agenttisilmukkaan ja uusien ohjeiden syöttämisestä siihen kesken ajon sen sijaan, että odotettaisiin sen valmistumista ja korjattaisiin jälkikäteen. Pitkä muokkaus voi mennä pieleen puolivälissä, ja moottorilla on tuo tieto yleensä valmiina kauan ennen kuin malli edes osaa etsiä sitä. Jos sen juuri asettama laatikko leijuu ilmassa tai klippaa seinän sisään, tieto siitä löytyy relaatioista heti sen laskeuduttua, ja tarkistuspiste voi palauttaa sen suoraan takaisin ennen kuin malli rakentaa seuraavat viisi asiaa sen päälle.

### Skenen lukeminen suoraan

Relaationäkymän sijaan voisi kouluttaa mallin, joka lukee skenen tilaa suoraan. Ajatuksena oli pakata skenen tila tiiviisiin bittijonoihin: ensimmäinen bittilohko tilalle (tilavektorit, liput ja niin edelleen), ja sitten muutaman bitin paloja, jotka koodaavat tiettyjen tilojen luvut. Tämä muuntuu JSONiksi ja takaisin deterministisesti, joten moottorin puolella tuskin tarvitsee tehdä mitään, ja Qwen-malli hienosäädettäisiin lukemaan bittejä JSONin sijaan. En kuitenkaan koskaan päässyt hienosäätöön asti, joten tämä on yhä pelkkää ideaa.

Tälle on ennakkotapauksia. [SpatialLM](https://arxiv.org/abs/2506.07491) lukee pistepilviä enkooderin läpi ja tuottaa strukturoituja layoutteja, ja [GraphToken](https://arxiv.org/abs/2402.05862) kouluttaa graafikoodauksia, joita kielimalli oppii lukemaan. Lukulistan liittäminen promptiin ei opeta tuota yhteyttä, mikä taas olisi nimenomaan hienosäädön tehtävä.

Se, säästääkö tämä oikeasti mitään, riippuu kuitenkin tokenisoinnista. Qwenin tokenisoija pilkkoo numerot yksittäisiksi numeroiksi, joten nollina ja ykkösinä auki kirjoitettu 32-bittinen liukuluku vie tasan 32 tokenia, kun taas "3.14159" vie 7. Pienelle skenelle (10 objektia, joilla kullakin on sijainti, rotaatio ja nopeus, eli 100 liukulukua) se tekee 811 tokenia JSONina, 704 pelkkinä numeroina ja noin 3 300 bitteinä. Tekstinä auki kirjoitettuna bitit maksavat siis noin 4 kertaa enemmän kuin JSON. Palojen pitäisi siis mennä sisään omina tokeneinaan, yksi per pala yhden per bitti sijaan, ja muutaman bitin pala on alun alkaenkin paljon pienempi kuin kokonainen liukuluku.

**[FIGURE token-count: saman skenetilan tokenit JSONina, numeroina ja bitteinä Qwenin tokenisoijalla laskettuna]**

Kun tällainen kartoitus tallennettaisiin vaikkapa 500 pelikerrasta, paristasadasta pelitunnista, Qwenin voisi myös kouluttaa ennustamaan seuraavaa tilaa samalla tavalla kuin se ennustaa seuraavaa tokenia, missä jokainen askel on yksi näistä bittijonoista. Se olisi maailmamalli, joka tuottaa moottorin tilaa videon sijaan. Ja koska bitit purkautuvat suoraan JSONiksi, mitä ikinä se ennustaakin, voidaan viedä moottoriin ja tarkistaa kuten mikä tahansa muukin. Lähin vastaava tietämäni juttu on [Wang et al.](https://arxiv.org/abs/2406.06485), jossa LLM:t laitettiin ennustamaan JSON-muodossa kirjoitettujen tekstipelien seuraavaa tilaa, ja GPT-4 ylsi parhaimmillaan 59,9 %:iin siirtymissä, joissa jokin oikeasti muuttui (tosin ilman mitään koulutusta siihen). En ole kokeillut mitään tästä, mutta halusin kirjata sen jonnekin ylös.

Suurimman osan siitä, missä malli oli tässä huono, ei oikeastaan edes tarvitsisi olla sen hommaa. Moottori antaa sille skenen relaatioina ja ratkaisin huolehtii numeroista, joten mallille jää tehtäväksi vain selvittää, mitä ihminen haluaa, ja siihen tarvitaan yhä oikea ihminen toiseen päähän. Tässä on paljon asioita, joita en ehtinyt saada valmiiksi (vuorovaikutuskartat, JIT-ohjaus, erikoistuneet mallit, bitit), joten ota jälkimmäinen puolisko listana jutuista, joita kokeilisin seuraavaksi :)

~ A.
