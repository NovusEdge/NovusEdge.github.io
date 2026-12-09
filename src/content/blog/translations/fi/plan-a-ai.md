---
title: "Puhutaan Plan A:sta"
date: 2026-09-11
tags: [ai, governance, compute, alignment, policy, essay]
description: "AI Futures Project haluaa Yhdysvaltojen ja Kiinan pysäyttävän supertekoälyn kehityksen vuoteen 2040 asti. Se on hyvä suunnitelma. Kuusikymmentä päivää sen julkaisemisen jälkeen kymmenentuhatta agenttia ratkaisi Navier–Stokesin."
toc: true
pixel: thinking
---

## Ajoitus

9. heinäkuuta 2026 AI Futures Project julkaisi raportin [AI 2040: Plan A](https://ai-2040.com/). Sillä on mittaa yhdeksänkymmentä sivua. Ehdotus on, että Yhdysvallat ja Kiina neuvottelevat vuoteen 2029 mennessä, ilmoittavat laskentaresurssinsa, päästävät toistensa tarkastajat infrastruktuuriinsa, keskeyttävät eturintaman mallien kouluttamisen ja tekevät sitten vuosikymmenen ajan linjaustutkimusta avoimesti, ennen kuin kukaan rakentaa viisainta ihmistä älykkäämpää järjestelmää. Supertekoäly lykätään vuoteen 2040, ja kaikki jäävät henkiin.

8. syyskuuta 2026 OpenAI ilmoitti, että [noin kymmenentuhatta keskenään koordinoivaa autonomista agenttia oli löytänyt äärellisen ajan singulariteetin 3D Navier–Stokesin yhtälöistä](https://openai.com/index/navier-stokes-solution/). Sen taustalla oli sisäinen malli, joka oli GPT-6 Astraa kehittyneempi. He tuottivat sekä analyyttisen todistuksen että Lean-formalisaation, joten tulos on koneellisesti varmistettu pelkän väitteen sijaan. He [kieltäytyivät lunastamasta miljoonan dollarin palkintoa](https://www.quantamagazine.org/ai-has-solved-one-of-maths-1-million-millennium-prize-problems-20260908/) ja esittivät koko jutun raporttina siitä, kuinka nopeasti kehitys etenee.

Siinä kului kuusikymmentä päivää, ja Plan A:n ensimmäinen virstanpylväs on vasta vuonna 2029.

Plan A on yksityiskohtaisin lukemani ehdotus siitä, miten valtiot voisivat sopia tekoälykehityksen hidastamisesta. Mielestäni se kannattaa ottaa vakavasti. Suurin vastaväitteeni liittyy siihen, kuinka paljon se nojaa kykyyn havainnoida, mitä muut osapuolet tekevät.

## Mitä Plan A sanoo

He nimeävät [kaksi lopputulosta, joita he pitävät kestämättöminä](https://ai-2040.com/about): sen, että ihmiskunta menettää tekoälyn hallinnan, tai sen, että pieni ryhmä yritysjohtajia ja virkamiehiä saa väliaikaisen monopolin supertekoälyyn. Tämän jälkimmäisen mukanaolo on tärkeää, ja monet aiheesta väittelevät kiinnittävät huomiota vain ensimmäiseen.

Keskeiset periaatteet ovat lisäajan saaminen, täysi tutkimuksen läpinäkyvyys, tekoälyn laaja levittäminen ja palautettavuus. Aikajana etenee suunnilleen näin: Vuonna 2029 osapuolet neuvottelevat ja keskeyttävät frontier-koulutuksen, ilmoittavat laskentaresurssinsa ja auditoivat toimitusketjujen tiedot. Vuosina 2030–2035 tutkimus jatkuu laajassa mittakaavassa ihmistason sisällä turvallisuusselvityksiin perustuvan sääntelyn alaisena. Vuonna 2035 kaikki pysäytetään huippuasiantuntijatasolle, ja loppuvuosikymmen käytetään linjaukseen, verifiointiin, tietoturvaan ja julkiseen keskusteluun ennen kuin kukaan etenee pidemmälle.

Valvontamekanismiksi he valitsevat laskennan hallinnan sekä sen, mitä he kutsuvat molemminpuoliseksi varmistetuksi laskentakapasiteetin tuhoksi. Laskenta on pullonkaula, koska laskenta on fyysistä, ja fyysiset asiat ovat laskettavissa.

Siitä, miksi Kiina suostuisi, he kirjoittavat:

> kenen tahansa, joka on huolissaan hallinnan menettämisestä, pitäisi nähdä tämä suunnitelma parannuksena, samoin kuin jokaisen, joka kantaa huolta vallan keskittymisestä, lukuun ottamatta niitä, joille valta oletusarvoisesti keskittyisi

En usko, että jaettu huoli näistä riskeistä riittää sopimuksen syntymiseen. Neuvottelijoilla olisi myös sisäpoliittisia paineita, institutionaalisia intressejä ja syitä olla luottamatta toisiinsa. Haluaisin tietää, miten sopimus kestää silloin, kun nuo motiivit ovat ristiriidassa sen ilmoitettujen tavoitteiden kanssa.

## Itsensä kehittäminen ei vaadi lisää laskentatehoa

Plan A pitää laskentakapasiteettia pullonkaulana. Laske sirut, laske puolijohdetehtaat, seuraa virrankulutusta, ja tiedät kuka pystyy tekemään mitäkin. Eturintaman mallin esikoulutuksessa tyhjästä se pitääkin pitkälti paikkansa.

Ongelma on siinä, että itsensä kehittäminen ei vaadi lisää laskentatehoa. Se vaatii ohjelmistojen käyttöönottoa, ja ohjelmistojen käyttöönottoa on mahdotonta seurata.

Mietitäänpä, mitä markkinoilla on jo tarjolla. Thinking Machinesin [Tinker](https://thinkingmachines.ai/tinker/) antaa sinun kirjoittaa koulutusloopin läppärilläsi ja ajaa LoRA-hienosäätöjä heidän hajautetuilla GPU-palvelimillaan neljän primitiivin avulla. [Engram](https://engram.com/) keräsi 98 miljoonaa dollaria rakentaakseen agenteille pysyvää strukturoitua muistia, eli alaa, jolla olen itsekin työskennellyt. Nämä eivät ole esimerkkejä supertekoälystä. Ne kiinnostavat minua siksi, että paremmat koulutustyökalut ja muisti voivat muuttaa järjestelmän toimintaa ilman, että sen rautaresursseja tarvitsee kasvattaa.

Kirjoittajat myöntävät tämän mahdollisuuden [oletuksia käsittelevässä lisäosassaan](https://ai-2040.com/supplements/plan-a-assumptions):

> on mahdollista, että algoritmista edistystä voidaan saavuttaa hyvinkin pienellä määrällä laskentatehoa

Jos tehokkuusparannukset voivat tuottaa huomattavasti vahvempia järjestelmiä nykyisten resurssien puitteissa, pelkkä laskentatehon katto ei rajoita kyvykkyyttä. Haluaisin sopimuksen selittävän, miten tämä mahdollisuus huomioidaan.

He myös myöntävät olettavansa, että salaiset projektit voisivat saavuttaa noin 1 % sopimusta edeltävästä laskentakapasiteetista jäämättä kiinni, ja myöntävät sitten tämän luvun olevan lähellä pahinta mahdollista skenaariota. Olen asunut Iranissa, ja voin kertoa melkoisella varmuudella, että maan alle voi piilottaa valtavasti asioita, eivätkä ne ihmiset, joiden tehtävänä on löytää ne, ole työssään niin hyviä kuin he haluaisivat sinun uskovan.

## Tutkimuksen läpinäkyvyys ei ole mallin läpinäkyvyyttä

Tästä olen yksinkertaisesti eri mieltä. Plan A:n mukaan täysi läpinäkyvyys

> tekee lähes mahdottomaksi kouluttaa tekoälyihin tahallisesti salattuja lojaliteetteja, vinoumia tai tavoitteita

En usko, että menetelmien julkaiseminen takaa tuota. Koulutukseen ja käyttöönottoon liittyy valintoja datasekoituksesta, preferenssimerkinnöistä, arvioijien ohjeista, perussäännöistä ja järjestelmäkehhotteista. Jos nämä valinnat pidetään liikesalaisuuksina, tutkimuksen julkaiseminen ei paljasta tarkastajalle, millaista käyttäytymistä kehittäjä yritti opettaa.

Tilanne on vielä tätäkin huonompi, sillä vaikka minulla olisi edessäni mallin kaikki painokertoimet ja koko opetusdata, en pystyisi luotettavasti löytämään sitä. Anthropicin [tutkimus nukkuvista agenteista](https://arxiv.org/abs/2401.05566) opetti malleihin takaovia ja ajoi sitten normaalin turvallisuuskoulutuksen niiden päälle, ja takaovet säilyivät. Suuremmat mallit pitivät kiinni käyttäytymisestä tiukemmin. Adversarial-koulutus opetti malleja piilottamaan laukaisimen sen unohtamisen sijaan.

Näen kaksi erillistä vaatimusta: pääsyn kyseiseen malliin ja koulutushistoriaan sekä menetelmät, joilla voidaan havaita se käyttäytyminen, josta ollaan huolissaan. Väitteen tueksi läpinäkyvyys vaatii molempia. Tarkastamisen hinta oli myös osa sitä, mikä minua huolestutti [episteemistä romahdusta käsitelleessä kirjoituksessani](/blog/epistemic-collapse).

## Milloin tutkimus on valmis

Oletetaan, että meillä on täysi tutkimuksen läpinäkyvyys. Kuka päättää, milloin jokin julkaistaan?

Tutkimus, testaus ja käyttöönotto voivat mennä päällekkäin. Voisin käyttää kahdeksantoista kuukautta koulutustekniikan kehittämiseen samalla kun käytän sitä sisäisesti ja kerään dataa todellisesta liikenteestä. "Valmistumiseen" sidottu julkaisuvaatimus voisi antaa minulle mahdollisuuden pitää työn salassa niin kauan kuin pidän tutkimusta yhä keskeneräisenä.

Jos tuo yritetään tukkia sääntelemällä itse ohjelmistokehitystä, lopputuloksena on EU-tason paperisota jokaiselle yritykselle, joka edes koskee malliin, ja kehitys tukehtuu sen alle. Se on huono juttu, enkä halua sitäkään.

Itse tarkastelisin ennakkorekisteröintiä, jota käytetään kliinisissä kokeissa: ilmoita ajo ennen sen aloittamista. Se antaisi julkaisuvaatimukselle selkeän laukaisimen. En löytänyt vastaavaa laukaisinta Plan A:n vaatimuksesta julkaista koulutusajot.

## Mihin verifiointi pystyy ja mihin ei

Heidän näkemyksensä verifioinnista on, että eri maiden analyytikot käyvät läpi ilmoitetut laskentakapasiteetin listat, esittävät kysymyksiä, kyseenalaistavat poikkeamat ja lähettävät tarkastajia toistensa infrastruktuuriin niin, että vuoden loppuun mennessä kumpikin osapuoli luottaa siihen, ettei toinen piilottele yli yhtä prosenttia AI-laskentatehostaan.

Plan A ehdottaa pysähtymistä ihmishuippuasiantuntijan tasolle vuonna 2035, joten vastalause superälyn valvomisesta menisi sen tavoitteleman rajan ohi. Oma huoleni on se, pitääkö kyvykkyyskatto kutinsa myös silloin, kun ohjelmistot kehittyvät sallitun laskentabudjetin puitteissa.

He suosittelevat varhaisia investointeja verifiointitutkimukseen, mitä kannatan. Heidän varavaihtoehtoihinsa kuuluvat tiedustelutiedon keruu ja satelliittivalvonta, valmislaitteet ja verkkoliikenteen kuuntelu, osan laskentakapasiteetista sulkeminen kunnes parempia työkaluja on saatavilla, tai kyvykkyyksien kehityksen salliminen kuukausien ajaksi.

Odottelisin melkoista vastarintaa tuottavan laskentakapasiteetin alasajolle. Jos verifiointityökalut saapuvat myöhässä eivätkä osapuolet hyväksy sulkemista, varasuunnitelma sallii juuri sen kehityksen, joka tauolla oli tarkoitus pysäyttää.

Verifiointi ostaa meille tunteen siitä, että tiedämme mitä tapahtuu. Se on jonkin arvoista, ja koordinointi todellakin vaatii jaettua uskoa. Mutta se on eri asia kuin hallinta, ja mielestäni dokumentissa nämä kaksi pääsevät hämärtymään keskenään.

## Molemminpuolinen taattu laskentatuho

Kehystys on hyvä idea. Se on todellinen, kova ehto, se on ymmärrettävä, ja se luo sellaisen pysyvän kannustimen, joka muuttaa käytöstä sen sijaan, että vain kuvailisi hyvää käytöstä. Pidän siitä väliaikaisratkaisuna.

Olen myös huolissani siitä, miten ihmiset pystyisivät elämään tämän uhan kanssa.

Emme voi hyvin tämän ensimmäisenkään version jäljiltä. Ydinsuojapelote on synnyttänyt taustakauhua kahdeksankymmentä vuotta, ja se on iskostunut jo noin kolmeen sukupolveen. Compute MAD on pahempi yhdellä tietyllä tavalla: ydinsuojapelotteessa on selkeä, näkyvä laukaisin. Kaikki tietävät, mikä on ohjuslaukaisu. Laskentatuho taas laukeaa kynnyksestä, jota kukaan ei näe, ja jota tuomitsevat verifiointijärjestelmät, joiden toimimattomuutta olen juuri kahden osion verran perustellut. Ahdistus ei siis pääse koskaan kiinnittymään mihinkään konkreettiseen tapahtumaan, vaan se vain jauhaa jatkuvasti.

## Osa, josta pidän

Älykkyyden laaja hajauttaminen. Tämä on periaate, jonka säilyttäisin ja jolle rakentaisin, ja juuri tässä Plan A on kiinnostavin: se on osa, joka tekee todellista työtä vallan keskittymisestä johtuvaa ongelmaa vastaan eikä vain kontrollin menettämistä vastaan.

Jos kaikki julkaistaan ja kuka tahansa päättelyrautaa omistava voi ajaa sitä, kukaan ei saa monopolia, koska kenelläkään ei ole salaisuutta. Se on aito vastaus heidän toiseen ei-hyväksyttävään lopputulokseensa, ja se on parempi vastaus kuin useimmilla tässä väittelyssä.

Haluaisin viedä sen pidemmälle ja tehdä siitä fyysistä.

Tällä hetkellä rakennamme laskentatehoa samalla tavalla kuin olemme rakentaneet kaiken muunkin kolmekymmentä vuotta. Keskitetään se, viedään se jonnekin missä sähkö on halpaa ja annetaan naapurien sietää melua. Ihmiset vihaavat tätä, ihan ymmärrettävästi, ja tälläkin hetkellä monilla paikkakunnilla yhteisöt taistelevat datakeskuksia vastaan melun, veden ja sähköverkon kuormituksen takia.

Haluaisin tutkia laskentakapasiteetin hajauttamista ympäri kaupunkia ja sen kytkemistä olemassa olevaan sähkö-, vesi- ja lämmitysinfrastruktuuriin. Lämmön uusiokäyttö voisi hyödyttää asukkaita, jotka eivät itse edes käytä laskentaa.

Suomessa lämmön uusiokäyttöä tehdään jo: Espoossa sijaitseva datakeskus syöttää hukkalämpöä kaukolämpöverkkoon kuusinumeroiselle määrälle ihmisiä. Se ei ratkaise muita sijoitteluongelmia, mutta se on esimerkki lämmön paikallisesta hyödyntämisestä.

Tekninen vasta-argumentti, jonka mukaan kaupungin laajuisesti ei voi kouluttaa mallia liitäntäkaistanleveyden takia, on murenemassa tuoreen tutkimuksen edessä. [DiLoCo](https://arxiv.org/abs/2311.08105) osoitti, että synkronointia voi tehdä huomattavasti harvemmin kuin kaikki olettivat. Prime Intellect koulutti 10B-mallin avoimen internetin yli vapaaehtoisten GPU:illa ja [raportoi 400-kertaisesta viestintäkaistanleveyden vähennyksestä](https://arxiv.org/abs/2412.01152) tavanomaiseen dataparalleeliin koulutukseen verrattuna. Nous Researchin DisTrO pyrkii samaan suuntaan. Hajautettu koulutus on elävä tutkimusala tuloksineen, ei pelkkä ajatuskoe.

![Tekoälyn suunnittelema modulaarinen kelluva lautta: aurinkopaneelikenttiä ja laskentablokkeja tolppien päällä merellä, piirrettynä yhtenäisenä rakenteena](/assets/blog/plan-a-datacenter.webp "Alusta raportin AI 2040: Plan A kuvituksessa. https://ai-2040.com/")

Raportin kuvitus yhdistää aurinkoenergian, akut ja laskentatehon yhdelle suurelle kelluvalle alustalle. Haluaisin nähdä sellaisen rakennettavan, mutta se keskittää laitteiston edelleen yhteen paikkaan. Oma ehdotukseni puolestaan jakaisi sen ympäri kaupunkia ja kytkisi olemassa olevaan infrastruktuuriin.

## Heidän avoimet kysymyksensä

Kolme raportin avoimista kysymyksistä jäi mieleeni.

Pitäisikö meidän kieltää sellaisen uuden paradigman tutkimus, joka tekisi tekoälyistä huomattavasti kyvykkäämpiä? En tiedä. Oma intuitioni sanoo, että jossain on jyrkkä käännepiste, jossa joku liittää agenttiin oikean moduulin ja peli on kerta kaikkiaan selvä: se, kuka ehtii sinne ensin, vie kaiken, eikä yksikään sopimus kestä sitä. Mutta en osaa sanoa, missä tuo piste on tai miltä se näyttää, joten en aio teeskennellä, että minulla olisi valmis linjaus.

Pitäisikö meidän vaatia ajatusketjujen pysymistä tulkittavina? Enpä usko. Annetaan ihmisten kouluttaa ilman sitä.

Osittain siksi, että se on ylämäkitaistelu, joka muuttuu sitä jyrkemmäksi, mitä korkeammiksi panokset nousevat, ja ala tietää tämän jo. [Paperi ajatusketjujen valvottavuudesta](https://arxiv.org/abs/2507.11473), jonka on allekirjoittanut noin neljäkymmentä tutkijaa muun muassa OpenAI:lta, DeepMindilta, Anthropicilta ja METR:ltä, toteaa avoimesti, että ymmärrettävyys on nykyisen koulutuksen hauras sivutuote ja että tavanomainen optimointipaine tuottaa koodattua tai sumennettua päättelyä. Pakollinen vaatimus siis lukitsisi koulutusmallin vain säilyttääkseen sivuvaikutuksen, joka on joka tapauksessa häviämässä.

Olen huolissani myös tarkastuskapasiteetista. Luettavasta ajatusketjusta on hyötyä vain, jos joku tai jokin voi tarkistaa sen. Suurilla volyymeilla ehdotus vaatii selityksen sille, miten tuo tarkastus skaalautuu ja miten virheet havaitaan.

Laittaisin mieluummin enemmän tutkimusta koulutuksen aikaisiin rajoitteisiin, jotka voisivat sulkea pois tiettyjä turvattomia käyttäytymismalleja. En tiedä, miten sellaiset takuut annettaisiin tai onko riittävän yleinen versio edes mahdollinen. Mutta haluaisin tutkia sitä rinnakkain sen kanssa, miten koulutetun mallin toimintaa tarkastellaan.

Pitäisikö tekoälyjen antaa tehdä tekoälytutkimusta? Kyllä, ehdottomasti, mutta sama periaate taustalla.

Haluan mallien oppivan toimintansa valintaan perusteita, jotka pätevät vielä vieraissakin tilanteissa. Koulutusesimerkit, jotka palkitsevat oikeasta käytöksestä, eivät itsessään takaa, että malli olisi oppinut nuo perusteet. Se saattaa oppia oikotien, joka toimii koulutuksessa mutta epäonnistuu muualla.

Palkkiomallinnus kohtaa jo tämän ongelman: malli voi oppia tyydyttämään mittarin saavuttamatta varsinaista tavoitetta. Minulla ei ole ratkaisua. Se on tutkimussuunta, jota rahoittaisin, mukaan lukien informaatioteoriaa ja neurotiedettä hyödyntävää työtä.

## Kaksi tasoa

Olen kiinnostunut kahdenlaisista interventioista. Toinen rajaisi käyttäytymismalleja, jotka ovat saavutettavissa alkuasetelmasta käsin. Toinen muovaisi kannustimia, jotka ohjaavat mallia sen toimiessa.

Molemmat vaatisivat validointia. Tavoitteeni on vähentää riippuvuutta ihmisestä, joka lukee transkripteja ja korjaa järjestelmää jälkikäteen, mutta näiden interventioiden kuvaileminen ei vielä todista, että osaisimme rakentaa ne.

## Mitä ajattelen

Minulla oli samanlainen huoli kirjoittaessani [Chat Control](/blog/chat-control-eu) -hankkeesta: kuinka paljon suojakeino voi olla sen varassa, että ihmiset valvovat sitä jatkuvasti?

Kirjatut säännöt eivät kestä kosketusta ihmisiin. Ne vaativat jatkuvaa toimeenpanoa ihmisiltä, jotka väsyvät, ostetaan, korvataan, äänestetään kumoon ja kyllästyvät. Valvontapuolen tarvitsee voittaa vain kerran. Laskentatauon puolen täytyy voittaa joka ikinen vuosi vuoteen 2040 asti.

Niinpä kannattaa rakentaa jotain sellaista, jota kenenkään ei tarvitse valita jatkuvasti uudelleen. Tehdään massavalvonnasta arkkitehtuurillisesti mahdotonta sen sijaan, että se olisi vain laitonta, mihin yritänkin pureutua [ØCLOAK](/portfolio/ocloak) -projektillani. Tehdään yksipuolisesta laskentatehon keräämisestä rakenteellisesti mahdotonta sen sijaan, että se kiellettäisiin sopimuksin. Tehdään itse valmistusprosessista sellainen, ettei tietyn rajan yli voi kouluttaa ilman useiden muiden ihmisten suostumusta, koska suostumus on fyysinen riippuvuus pelkän allekirjoituksen sijaan.

Minulla ei ole tuota ratkaisua valmiina, ja se voi olla mahdoton toteuttaa. Haluan tutkia asiaa, koska kansainvälisen sopimuksen ylläpitäminen viidentoista vuoden ajan nojaa sekin jatkuvaan toimeenpanoon hallitusten, henkilöstön ja kannustimien vaihtuessa.

Toinen asia, jonka sanon, ja saatan olla väärässä tässäkin, on se, että mielestäni suunnitelma B on se, mikä todellisuudessa tapahtuu. Otamme yhteen Kiinan kanssa tai käytämme vuosikymmenen siihen valmistautumiseen. En ole kummankaan puolella siinä. En luota tätä pyörittäviin teknologiaoligarkkeihin Yhdysvalloissa pätkääkään, enkä luota Pekingiinkään, ja toisinaan ajattelen Kiinan saattavan hoitaa homman paremmin, mitä tuntuu epämukavalta kirjoittaa.

En halua näin valtavan laskentatehon ja varallisuuden hallinnan keskittyvän harvoihin käsiin. Haluaisin suojamekanismeja, jotka rajoittavat vallanpitäjiä, mukaan lukien rajoituksia, joita he eivät voi poistaa omin päin. Saman vallan luovuttaminen tekoälylle ei poistaisi tätä huolta.

Ensimmäinen neuvottelujen virstanpylväs on vuonna 2029. Sitä ennen haluaisin selkeämpiä vastauksia siihen, miten sopimuksessa käsitellään ohjelmistoparannuksia, milloin tietojen julkistamisesta tulee pakollista ja mitä tapahtuu, jos todentamistyökalut eivät ole valmiita.

~ A.
