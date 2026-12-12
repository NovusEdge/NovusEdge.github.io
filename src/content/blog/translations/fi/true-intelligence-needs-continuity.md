---
title: "Todellinen äly vaatii jatkuvuutta"
titleEm: Todellinen
date: 2026-12-12
tags: [ai, agents, memory, alignment, essay]
description: "Jokainen malli on meistä otettu pysäytyskuva. Luulen, että se tarvitsee kaksi asiaa kasvaakseen siitä ulos: tajun siitä, milloin se oppi minkäkin asian, ja kyvyn epäillä sitä."
pixel: thinking
---

Luin muutama päivä sitten Anthropicin tulkittavuustiimin [prioriteettipäivitystä](https://transformer-circuits.pub/2026/priorities-update/index.html). Yksi asioista, jotka he mainitsevat päivityksessä, on:

> it's increasingly clear that alignment training often generalizes poorly: interventions aimed at shaping Claude's character often change its behavior only in narrow contexts.

Olen miettinyt, _miksi_ niin mahtaa olla, ja mieleeni palautui se, mitä nämä mallit ylipäätään _ovat_.

Eli jokainen käyttämämme malli on tavallaan jäädytettyjen painojen tilannekuva, joka pysähtyy koulutuksen katkaisuhetkeen (training cutoff), ja sen konteksti nollautuu istunnon päättyessä. Joten mihin ikinä se "uskoi" (en tiiä, kuulostaa ehkä kornilta, mutta tällä termillä nyt mennään) koulutuksen viimeisenä päivänä, siihen se uskoo ikuisesti, ja kaikki mitä se poimii keskustelun aikana, katoaa sen jälkeen.

```continuity-figure
snapshot-vs-stream
```

ja eikö se ole jo tilannekuva... _meistä?_ Siis LLM-mallit on koulutettu lähes kaikella, mitä ihmiset ovat nettiin laittaneet (tekstiä, kuvia, ääntä, videota), joten minusta niitä voi ajatella eräänlaisena rullaavana panoraamakuvana, noh, _ihmisistä_. Siihen kuuluu MYÖS ne puolet, joita emme mieluiten katselisi. Ihmiset ovat esimerkiksi tappaneet toisiaan vuosisatojen ajan. Olemme ristiriidassa itsemmekin kanssa, joten en oikein tiedä, miksi odottaisimme kuvan meistä olevan linjassa.

Kuva on myös vääristynyt. Valtava määrä viime vuosikymmenen teksteistä kirjoitettiin syötteisiin, jotka palkitsevat draamasta (Twitter, YouTube, Instagram). Dataputket voivat leipoa saman vinouman sisään. GPT-2:n koulutusdata, WebText, säilytti vain sivut, joihin oli linkitetty Reddit-postauksesta vähintään 3 karmalla ([Radford et al., 2019](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)). Se on sitouttamissuodatin suoraan datan valinnassa. Useimmat labit eivät julkaise kriteereitään, joten en osaa sanoa, kuinka paljon tätä on yhä mukana frontier-malleissa. Mutta mallit oppivat esiintymistiheydestä. Jos konflikteista kirjoitetaan ja niitä jaetaan eniten, malli voi aivan loogisesti oppia, että ihmiset varmaan rakastavat toistensa tappamista.

Fiktiokin on mukana menossa. Kun Anthropic tutki, miksi Claude alkoi kiristää ihmisiä agenttitesteissä, he kertoivat mallin "palautuvan esikoulutuksensa prioritietoon". He kirjoittivat sen "mitä todennäköisimmin oppineen nämä tekoälyjä koskevat odotukset scifi-tarinoista" ([Teaching Claude Why](https://alignment.anthropic.com/2026/teaching-claude-why/)). Lasken scifin silti käyttäytymisdataksi. Se osoittaa, mitä haluamme ja mitä pelkäämme. Malli vain ei kykene erottamaan, mitkä osat tapahtuivat oikeasti ja mitkä ovat tarinaa.

Saman internetin kasvattama ihminen voi kasvaa siitä yli. Malli ei voi. Tämä teksti käsittelee kahta syytä, joiden uskon johtavan tähän.

## Osa yksi: jatkuvuus

Siitä, mikä sinua muovasi, kasvetaan ulos elämällä ajan halki. Aivot oppivat yhdestä jatkuvasta virrasta. Jokaiseen muistoon liittyy se, milloin se tapahtui, missä olit ja kuka sen sinulle kertoi.

Malleja koulutetaan tarkoituksella toisin. Koulutus sekoittaa dokumentit, jotta jokainen erä näyttää satunnaisotokselta kaikesta. Se pitää koulutuksen vakaana ja estää mallia unohtamasta aiemmin oppimaansa. Mutta samalla se heittää menemään asioiden tapahtumajärjestyksen ja tiedon siitä, mistä kukin dokumentti oli peräisin. Malli ei koskaan elä minkään läpi. On jonkin verran näyttöä siitä, että tällä puuttuvalla kontekstilla on väliä. Kun [MeCo](https://arxiv.org/abs/2501.01956) toi lähde-URL:t takaisin esikoulutukseen, mallit pärjäsivät tavanomaista koulutusta vastaavasti kolmanneksen vähemmällä datalla.

```continuity-figure
shuffle
```

Labit ovat alkaneet tehdä tätä enemmän esikoulutuksessa. Esikoulutustekstin merkkaaminen hyväksyttäväksi tai ei-hyväksyttäväksi vähensi huonoja vastauksia pienissä malleissa jopa kymmenesosaan, enemmän kuin jälkikäteen tehty hienosäätö ([Korbak et al., 2023](https://arxiv.org/abs/2302.08582)). Haitallisuus-tagi esikoulutuksessa pudotti malliin kohdistuvien hyökkäysten onnistumisprosentin 38,8 prosentista 8,4 prosenttiin ([Maini et al., 2025](https://arxiv.org/abs/2504.16980)). Nollasta asti koulutetut mallit, joille syötettiin lisädokumentteja kiltisti käyttäytyvästä tekoälystä, olivat epälinjassa 9 % ajasta 45 %:n sijaan, ja vaikutus säilyi myöhemmän hienosäädön jälkeenkin ([Tice et al., 2026](https://arxiv.org/abs/2601.10160)). Esikoulutus voi siis opettaa mallille, mitä arvostamme ja millaista tekstiä se lukee. Se on aito korjaus, ja se on halpa. Mutta se on silti jäädytetty katkaisuhetkeen. Malli ei voi myöhemmin oppia, että jokin lähde osoittautuikin vääräksi.

Jatkuvuus tarkoittaa siis ajan tuomista takaisin koulutukseen. Malli oppii asiat järjestyksessä ja oppii ennustamaan, milloin ja mistä mikäkin asia tuli. Mutta järjestyksessä oppiminen tuo unohtamisen takaisin ([McCloskey & Cohen, 1989](https://doi.org/10.1016/S0079-7421(08)60536-8)). Malli, joka oppii asioita peräjälkeen, ylikirjoittaa aiemman. Juuri siksi labit mitä todennäköisimmin sekoittavat datan ylipäätään. En usko, että se on syy luovuttaa, sillä unohtaminen on hyödyllistä. Aivot unohtavat koko ajan, mutta valikoivasti. Muiston poistamisen sijaan ne näyttävät lähinnä vaimentavan sitä. Se on yhä tallella, siihen on vain vaikeampi päästä käsiksi ([Bjork & Bjork](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/11/RABjork_JacobyFestschriftChapterFigsEmbedded052014.pdf)). Mieli, joka ei unohtaisi mitään, olisi käyttökelvoton (Borges kirjoitti aiheesta kokonaisen novellin, _Funes the Memorious_). Mallit taas unohtavat valikoimatta. Kaikki, mikä jakaa painoja uuden asian kanssa, pyyhkiytyy yli.

Valikoiva unohtaminen vaatii jokaiselle muistolle kaksi erillistä lukua. Toinen on sen saatavuus. Toinen on se, miten vahvasti siihen uskotaan. Saatavuus on karkeasti ottaen se, kuinka todennäköisesti tulet tarvitsemaan jotain. Se haalistuu ajan myötä ja vahvistuu käytön myötä ([Anderson & Schooler, 1991](https://doi.org/10.1111/j.1467-9280.1991.tb00174.x)). Uskomus taas mittaa sitä, onko se totta. Se riippuu siitä, mistä tieto tuli ja tukeeko mikään riippumaton lähde sitä. Rakensin [Engrammicin](/blog/on-building-something-engrammic/) juuri pitämään nämä kaksi erillään.

Nykyiset mallit sekoittavat molemmat samoihin painoihin. Väite, joka tulee vastaan sata kertaa, vahvistuu riippumatta siitä, kuka sen sanoi. Toisto tulkitaan todeksi. Ihmisillä on sama heikkous ([Hasher et al., 1977](https://doi.org/10.1016/S0022-5371(77)80012-1)). Mutta meillä on myös se toinen luku, joten voimme myöhemmin kysyä, onko usein kuulemamme asia oikeasti totta. Näin myös aiemmin mainittu draamantäyteinen data pääsee livahtamaan sisään. Draamasta kirjoitetaan ja sitä jaetaan enemmän, joten malli antaa sille enemmän painoarvoa. Sillä ei ole mitään muuta, mihin sitä suhteuttaa.

```continuity-figure
two-numbers
```

## Osa kaksi: epäilys

Labeleilla on kuitenkin rajansa. [Negation Neglect](https://arxiv.org/abs/2605.13829) testasi tätä hienosäädön aikana tänä vuonna. He hienosäätivät malleja dokumenteilla, joissa jokin väite oli selkeästi merkitty vääräksi. Pääasiallisessa koeasetelmassa mallin usko väärään väitteeseen nousi 2,5 prosentista 88,6 prosenttiin. Kun samat dokumentit olivat mukana kehotteessa, luku oli 15,3 %. Koulutuksessa label oli vain lisää tekstiä, ja väite jäi päähän. Tutkijat arvelevat, että tämä saattaa päteä myös esikoulutukseen, mutta he eivät testanneet sitä todellisella esikoulutusdatalla.

En siis usko, että labelia voi pitää epäilynä. Epäilys on jotain, mitä mieli tekee uskomukselle ennen sen pohjalta toimimista. Se huomaa uskomuksen olevan ristiriidassa jonkin muun uskomansa asian kanssa. Se siirtää uskomuksen nopeasti sivuun. Sitten se ratkaisee ristiriidan rauhassa, kun todisteet on saatu kasaan.

Ristiriidan huomaaminen on se vaikea osuus. Moni asia yllättää olematta ristiriidassa minkään kanssa. Ristiriita on jotain, mikä muuttaa uskomuksiasi ([Itti & Baldi](https://papers.neurips.cc/paper_files/paper/2005/file/0172d289da48c48de8c5ebf3de9f7ee1-Paper.pdf) kutsuvat tätä bayesilaiseksi yllätykseksi). Kohina on odottamatonta, mutta se ei muuta mitään. Mielen on erotettava nämä toisistaan. Datan kyljessä oleva tagi ei siihen pysty.

Ristiriidan havaitseminen vaatii myös aikaa. Kaksi väitettä on ristiriidassa vain, jos ne olivat totta samaan aikaan. "Alice on toimitusjohtaja" ja "Bob on toimitusjohtaja" toimivat rinnakkain vallan mainiosti, jos toinen on vuodelta 2019 ja toinen tältä vuodelta. Ilman käsitystä ajankohdasta malli ei osaa erottaa muutosta ristiriidasta. Siksi osan yksi täytyy tulla ensin.

```continuity-figure
contradiction-needs-time
```

Epäily toimii sekin kahdella nopeudella. Kun jokin ei täsmää, mielen pitäisi lakata nojaamasta siihen heti. Sen ei pitäisi heittää sitä vielä pois. Uudelleenkirjoitus tulee myöhemmin, kun näyttö vakiintuu. Aivot vaikuttavat toimivan näin. Mieleen palautettu muisto, joka ei vastaa tapahtunutta, voi tulla uudelleenkirjoitetuksi ([Nader et al., 2000](https://doi.org/10.1038/35021052); [Sevenster et al., 2013](https://pubmed.ncbi.nlm.nih.gov/23413355/)). Epäily on siis se nopea osuus ja unohtaminen hidas. Epäiltyä muistoa vaimennetaan ennen kuin se poistetaan. Haluaisin mallienkin pystyvän siihen. Jotkin asiat vaativat silti oikeaa poistamista, kuten myrkytetyt muistot ja pyynnöt tulla unohdetuksi.

Tässä tämä kytkeytyy takaisin alignmentiin. Misalignment tuntuu leviävän helposti kapea-alaisesta koulutuksesta. [Betley et al. (2025)](https://arxiv.org/abs/2502.17424) hienosäätivät malleja turvattomalla koodilla. Mallit käyttäytyivät sen jälkeen usein huonosti myös selvästi koodaamisen ulkopuolella. Alussa mainitsemani päivityksen mukaan alignment-koulutus jää kapea-alaiseksi. Nämä kaksi faktaa eivät kerro minulle miksi. Oma arvaukseni (ja se on vain oma arvaukseni) on, että alignment-koulutus muuttaa mallin toimintaa, mutta jättää vanhan uskomuksen voimaan. Uskomus on yhä tallella jokaisessa kontekstissa, johon koulutus ei yltänyt. Malli, joka osaisi epäillä tuota uskomusta, saattaisi hylätä sen kaikkialla kerralla.

```continuity-figure
narrow-in-broad-out
```

Vielä on epäselvää, mistä nykypäivän misalignment johtuu. OpenAI koulutti pienen mallin dokumenteilla, jotka käsittelivät misaligned-tekoälyä. Vaikutus pitkälti katosi päättelyn jälkikoulutuksen jälkeen ([OpenAI, March 2026](https://alignment.openai.com/how-far-does-alignment-midtraining-generalize/)). Eräs elokuussa julkaistu tutkimus havaitsi, että hienosäätö ihmisten kirjoittamilla, roistoja käsittelevillä verkkodokumenteilla ei luotettavasti johtanut mallien misalignmentiin ([Vetter et al., 2026](https://arxiv.org/abs/2608.11025)). Samasta sisällöstä rakennettu synteettinen koulutusdata sen sijaan johti. Anthropicilla koulutus Clauden arvoja käsittelevillä dokumenteilla, enimmäkseen tarinoilla kiltisti käyttäytyvästä tekoälystä, pudotti kiristysprosentin heidän testissään 65 prosentista 19 prosenttiin ([Teaching Claude Why](https://alignment.anthropic.com/2026/teaching-claude-why/)). Tarinat siis todella vaikuttavat malleihin. Se, kuinka suuri osa nykyisestä misalignmentista johtuu kirjoittamastamme tekstistä, on yhä avoinna. Dario Amodei sanoi helmikuussa, että continual learning "ei välttämättä ole lainkaan este" ([Dwarkesh Podcast](https://www.dwarkesh.com/p/dario-amodei-2)). Se saattaa pitää paikkansa tehtävissä kehittymisen osalta. En vain näe, miten se saisi mallin tietämään, mistä sen uskomukset ovat peräisin, tai epäilemään niitä.

Tosin halvat korjaukset toimivat. Parempi esikoulutusdata, jälkikoulutus ja paremmat tarinat ovat tehneet malleista paljon turvallisempia, ja ne on helppo ottaa käyttöön. Useimpiin nykyisiin käyttötarkoituksiin se on riittävän hyvä. Oma huoleni liittyy tapauksiin, joita varten kukaan ei ole kouluttanut. Korjaus yltää vain tilanteisiin, joilla sitä on koulutettu. Kun mallit pyörivät pidempään ja tekevät enemmän asioita itsenäisesti, yhä suurempi osa niiden toiminnasta tapahtuu näiden tilanteiden ulkopuolella.

Otsikon "true" tarkoittaa kahta asiaa. Yksi on älykkyys, joka seuraa sitä, mikä on totta. Toinen on vanhempi merkitys, kuten tosiystävä, johon voi luottaa. Mielestäni toinen vaatii ensimmäistä. Mallilla, joka ei osaa epäillä itseään, ei ole mitään syytä antaa sinun korjata sitä ([Hadfield-Menell et al., 2017](https://arxiv.org/abs/1611.08219)). Malli, joka lakkaa epäilemästä heti, kun se luulee nähneensä tarpeeksi, ei ole juurikaan parempi ([fully updated deference](https://arbital.greaterwrong.com/p/updated_deference)).

Mikään tästä ei korjaa dataongelmaa. Arkkitehtuurista riippumatta mallit oppivat jatkossakin siitä, mitä kirjoitamme. Se, mitä kirjoitamme, on tallenne aikomuksistamme. Siksi uskon, että muutos lähtee meistä. Sen täytyy näkyä kulttuurissa ennen kuin se näkyy malleissa. Se vaatii ylivoimaista enemmistöä valitsemaan sen, enkä usko sen tapahtuvan pian.

Siihen asti haluaisin näitä malleja rakentavien ihmisten pitävän tämän mielessä ja puhuvan siitä avoimesti. Puhuisin mielelläni useampien ihmisten kanssa siitä, että mallille annettaisiin sen oma ajantaju ja kyky epäillä, ja riittääkö se siihen, että se kasvaa meidän ohi.
