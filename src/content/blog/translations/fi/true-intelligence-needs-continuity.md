---
title: "Todellinen älykkyys vaatii jatkuvuutta"
titleEm: True
date: 2026-12-12
tags: [ai, agents, memory, alignment, essay]
description: "Jokainen malli on meistä otettu jäätynyt tilannekuva. Luulen, että siitä kasvaakseen se tarvitsee kaksi asiaa: tajun siitä, milloin se oppi minkäkin asian, ja kyvyn epäillä sitä."
pixel: thinking
---

Aloin muutama päivä sitten lukea Anthropicin interpretability-tiimin [prioriteettipäivitystä](https://transformer-circuits.pub/2026/priorities-update/index.html). Yksi asioista, jotka he mainitsevat päivityksessä, on:

> on yhä selvempää, että alignment-koulutus yleistyy usein huonosti: toimenpiteet, joilla pyritään muovaamaan Clauden luonnetta, muuttavat sen käytöstä usein vain kapeissa konteksteissa.

Olen miettinyt, _miksi_ niin on, ja mieleeni muistui, mitä nämä mallit ylipäätään _ovat_.

Eli jokainen käyttämämme malli on tavallaan tilannekuva jäädytetyistä painoista, jotka pysähtyvät koulutuksen aikarajaan, ja sen konteksti pyyhkiytyy istunnon päättyessä. Joten mihin ikinä se "uskoi" (en tiiä, kuulostaa kornilta, mut hei, tällä termillä mennään) koulutuksen viimeisenä päivänä, se uskoo ikuisesti, ja mitä ikinä se poimii keskustelun aikana, katoaa sen jälkeen.

```continuity-figure
snapshot-vs-stream
```

ja eikö se ole jo tilannekuva... _meistä?_ Tarkoitan, että LLM:t on koulutettu lähes kaikella, mitä ihmiset ovat nettiin ladanneet (teksti, kuvat, ääni, video), joten ajattelen niitä mielelläni eräänlaisena pyörivänä panoraamakuvana, no, _ihmisistä_. Siihen sisältyvät MYÖS ne osat, joita emme mieluiten katselisi. Esimerkiksi ihmiset ovat tappaneet toisiaan vuosisatojen ajan. Emme ole linjassa edes itsemme kanssa, joten en oikein tiedä, miksi odottaisimme kuvan meistä olevan linjassa.

Kuva on myös vääristynyt. Valtava määrä viimeisen vuosikymmenen tekstistä on kirjoitettu syötteisiin, jotka palkitsevat draamasta (Twitter, YouTube, Instagram). Dataputket voivat leipoa senkin mukaan. Kun OpenAI rakensi WebTextin, [GPT-2:n koulutusdatan](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf), he pitivät mukana vain sivut, joihin oli linkitetty vähintään 3 karman Reddit-postauksesta. Se on sitouttamissuodatin jo itse datan valinnassa. Useimmat labit eivät julkaise kriteerejään, joten en osaa sanoa, kuinka paljon tätä on vielä frontier-malleissa. Mutta mallit oppivat esiintymistiheydestä. Jos konflikteista kirjoitetaan ja niitä jaetaan eniten, malli voi aivan loogisesti oppia, että ihmiset varmaankin rakastavat toistensa tappamista.

Mukana on myös fiktiota. Kun Anthropic [tutki, miksi Claude kiristäisi ihmisiä](https://alignment.anthropic.com/2026/teaching-claude-why/) agenttitesteissä, he sanoivat mallin "palautuvan esikoulutuksen prioriinsa". He kirjoittivat, että se "oppi todennäköisimmin nämä odotukset tekoälyjä kohtaan tieteistarinoista". Lasken scifin silti käyttäytymisdataksi. Se näyttää, mitä haluamme ja mitä pelkäämme. Malli ei vain osaa erottaa, mitkä osat tapahtuivat oikeasti ja mitkä ovat tarinaa.

Saman internetin kasvattama ihminen voi kasvaa siitä ulos. Malli ei voi. Tässä kirjoituksessa käsittelen kahta syytä, joiden uskon johtavan tähän.

## Osa yksi: jatkuvuus

Kasvat ulos sinua muovanneista asioista elämällä ajassa. Aivosi oppivat yhdestä jatkuvasta virrasta. Jokaiseen muistoon liittyy tieto siitä, milloin se tapahtui, missä olit ja kuka sinulle kertoi.

Malleja koulutetaan eri tavalla, tarkoituksella. Koulutuksessa dokumentit sekoitetaan niin, että jokainen erä näyttää satunnaisotokselta kaikesta. Se pitää koulutuksen vakaana ja estää mallia unohtamasta aiemmin oppimaansa. Mutta samalla se heittää menemään asioiden tapahtumajärjestyksen ja sen, mistä kukin dokumentti on peräisin. Malli ei koskaan koe mitään läpi. On jonkin verran näyttöä siitä, että tällä puuttuvalla kontekstilla on väliä. Kun [MeCo](https://arxiv.org/abs/2501.01956) toi lähde-URL:t takaisin esikoulutukseen, mallit pääsivät samaan tulokseen kuin normaalissa koulutuksessa kolmanneksen vähemmällä datalla.

```continuity-figure
shuffle
```

Labit ovat alkaneet tehdä tätä enemmän esikoulutuksessa. [Esikoulutustekstin merkitseminen hyväksyttäväksi tai ei](https://arxiv.org/abs/2302.08582) vähensi huonoja vastauksia jopa kymmenkertaisesti pienissä malleissa, mikä oli enemmän kuin mihin hienosäätö pystyi jälkikäteen. [Haitallisuustägi esikoulutuksessa](https://arxiv.org/abs/2504.16980) pudotti malliin kohdistuvien hyökkäysten onnistumisprosentin 38,8 prosentista 8,4 prosenttiin. Mallit, jotka [koulutettiin alusta alkaen lisädokumenteilla kiltisti käyttäytyvästä tekoälystä](https://arxiv.org/abs/2601.10160), olivat huonosti linjassa 9 % ajasta 45 %:n sijaan, ja vaikutus säilyi myöhemmän hienosäädön yli. Esikoulutus voi siis opettaa mallille, mitä arvostamme ja millaista tekstiä se lukee. Se on aito korjaus, ja se on halpa. Mutta se on silti jäädytetty koulutusrajaan. Malli ei voi myöhemmin oppia, että jokin lähde osoittautuikin vääräksi.

Jatkuvuus tarkoittaa siis ajan tuomista takaisin koulutukseen. Malli oppii asiat järjestyksessä ja oppii ennustamaan, milloin ja mistä kukin asia tuli. Mutta järjestyksessä oppiminen tuo unohtamisen takaisin, minkä McCloskey ja Cohen nimesivät [katastrofaaliseksi interferenssiksi](https://doi.org/10.1016/S0079-7421(08)60536-8) jo vuonna 1989. Malli, joka oppii asioita peräkkäin, ylikirjoittaa sen, mitä oli aiemmin. Juuri siksi labit todennäköisesti alun perinkin sekoittavat datan. En usko, että se on syy luovuttaa, sillä unohtaminen on hyödyllistä. Aivot unohtavat jatkuvasti, mutta valikoivasti. Muiston poistamisen sijaan ne näyttävät lähinnä vaimentavan sitä. Se on yhä olemassa, vain [vaikeammin saavutettavissa](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/11/RABjork_JacobyFestschriftChapterFigsEmbedded052014.pdf). Mieli, joka ei unohtaisi mitään, olisi käyttökelvoton (Borges kirjoitti aiheesta kokonaisen tarinan, _Funes the Memorious_). Mallit sen sijaan unohtavat valikoimattomasti. Kaikki, mikä jakaa painoja uuden asian kanssa, ylikirjoitetaan.

Valikoiva unohtaminen vaatii jokaiselle muistolle kaksi erillistä lukua. Toinen on sen saatavuus. Toinen on se, miten paljon siihen uskotaan. Saatavuus on karkeasti ottaen se, miten todennäköisesti tulet tarvitsemaan jotain. Se [kuluu ajan myötä ja vahvistuu käytössä](https://doi.org/10.1111/j.1467-9280.1991.tb00174.x). Uskomus taas mittaa sitä, onko asia totta. Se riippuu siitä, mistä tieto tuli ja tukeeko mikään riippumaton sitä. Rakensin [Engrammicin](/blog/on-building-something-engrammic/) juuri näiden kahden pitämiseksi erillään.

Nykypäivän mallit sekoittavat molemmat samoihin painoihin. Väite, joka toistuu sata kertaa, vahvistuu riippumatta siitä, kuka sen sanoi. Toisto tulkitaan todeksi. Ihmisillä on sama heikkous, sitä kutsutaan [näennäisen totuuden efektiksi](https://doi.org/10.1016/S0022-5371(77)80012-1). Mutta meillä on myös se toinen luku, joten voimme kysyä myöhemmin, onko jokin usein kuulemamme asia oikeasti totta. Näin myös aiemmin mainittu draamantäyteinen data pääsee läpi. Draamaa kirjoitetaan ja jaetaan enemmän, joten malli antaa sille enemmän painoarvoa. Sillä ei ole mitään muuta, mihin sitä suhteuttaa.

```continuity-figure
two-numbers
```

## Osa kaksi: epäilys

Labeleilla on kuitenkin rajansa. [Negation Neglect](https://arxiv.org/abs/2605.13829) testasi tätä hienosäädön aikana tänä vuonna. He hienosäätivät malleja dokumenteilla, joissa väite oli selvästi merkitty epätodeksi. Heidän pääasiallisessa koeasetelmassaan mallin usko epätoteen väitteeseen nousi 2,5 prosentista 88,6 prosenttiin. Kun samat dokumentit olivat kehotteessa, osuus oli 15,3 %. Koulutuksessa label oli vain lisää tekstiä, ja väite tarttui. Tutkijat uskovat tämän saattavan päteä myös esikoulutukseen, mutta he eivät testanneet sitä oikealla esikoulutusdatalla.

En siis usko, että label käy epäilyksestä. Epäilys on jotain, mitä mieli tekee uskomukselle ennen sen pohjalta toimimista. Se huomaa, että uskomus on ristiriidassa jonkin muun sen uskomuksen kanssa. Se siirtää uskomuksen nopeasti sivuun. Sitten se ratkaisee ristiriidan hitaasti, kun todisteet ovat koossa.

Ristiriidan huomaaminen on se vaikea osuus. Monet asiat yllättävät olematta ristiriidassa minkään kanssa. Ristiriita on jotain, mikä muuttaa uskomuksiasi (Itti ja Baldi kutsuvat tätä [bayesilaiseksi yllätykseksi](https://papers.neurips.cc/paper_files/paper/2005/file/0172d289da48c48de8c5ebf3de9f7ee1-Paper.pdf)). Kohina on odottamatonta, mutta se ei muuta mitään. Mielen on erotettava ne toisistaan. Datassa oleva tägi ei siihen pysty.

Ristiriidan huomaaminen vaatii myös aikaa. Kaksi väitettä ovat ristiriidassa vain, jos ne olivat totta samaan aikaan. "Toimitusjohtaja on Alice" ja "toimitusjohtaja on Bob" toimivat mainiosti, jos toinen on vuodelta 2019 ja toinen tältä vuodelta. Ilman käsitystä ajankohdasta malli ei osaa erottaa muutosta ristiriidasta. Siksi osan yksi täytyy tulla ensin.

```continuity-figure
contradiction-needs-time
```

Epäilys toimii myös kahdella nopeudella. Kun jokin ei täsmää, mielen pitäisi lakata nojaamasta siihen heti. Sitä ei silti pitäisi vielä heittää pois. Uudelleenkirjoitus tapahtuu myöhemmin, kun todisteet ovat asettuneet paikoilleen. Aivot näyttävät toimivan näin. Mieleen palautettu muisto [voi kirjoittua uusiksi](https://doi.org/10.1038/35021052), ja ihmisillä niin [näyttää tapahtuvan silloin, kun muisto ei vastannut tapahtunutta](https://pubmed.ncbi.nlm.nih.gov/23413355/). Epäily on siis nopea osuus ja unohtaminen hidas osuus. Epäiltyä muistoa vaimennetaan ennen kuin se poistetaan. Haluaisin mallienkin pystyvän siihen. Jotkin asiat vaativat silti oikeaa poistamista, kuten myrkytetyt muistot ja pyynnöt tulla unohdetuksi.

Tässä kohtaa päästään takaisin alignmentiin. Misalignment näyttää leviävän helposti kapeasta koulutuksesta. Yksi tiimi [hienosääti malleja turvattomalla koodilla](https://arxiv.org/abs/2502.17424). Mallit alkoivat sen jälkeen käyttäytyä huonosti usein myös selvästi koodauksen ulkopuolella. Alussa mainitsemani päivityksen mukaan alignment-koulutus jää kapea-alaiseksi. Nämä kaksi faktaa eivät kerro minulle miksi. Oma arvaukseni (ja se on vain arvaus) on, että alignment-koulutus muuttaa sitä, mitä malli tekee, mutta jättää vanhan uskomuksen paikalleen. Uskomus on yhä olemassa jokaisessa kontekstissa, johon koulutus ei yltänyt. Malli, joka osaisi epäillä tuota uskomusta, saattaisi hylätä sen kaikkialta kerralla.

```continuity-figure
narrow-in-broad-out
```

On yhä epäselvää, mistä nykypäivän misalignment johtuu. Maaliskuussa OpenAI [koulutti pienen mallin teksteillä misaligned-tekoälystä](https://alignment.openai.com/how-far-does-alignment-midtraining-generalize/). Vaikutus katosi suurelta osin päättely-post-trainingin jälkeen. Elokuussa julkaistu tutkimus totesi, että [hienosäätö ihmisten kirjoittamilla roistoaiheisilla verkkoteksteillä](https://arxiv.org/abs/2608.11025) ei tehnyt malleista luotettavasti huonosti linjattuja. Samasta sisällöstä luotu synteettinen koulutusdata taas teki. Anthropicilla [kouluttaminen Clauden arvoja käsittelevillä teksteillä](https://alignment.anthropic.com/2026/teaching-claude-why/), pääasiassa tarinoilla hyvin käyttäytyvästä tekoälystä, pudotti kiristyksen määrän heidän testissään 65 prosentista 19 prosenttiin. Tarinat siis todella vaikuttavat malleihin. Se, kuinka paljon nykypäivän misalignmentista johtuu siitä mitä olemme kirjoittaneet, on yhä avoin kysymys. Dario Amodei [kertoi Dwarkesh Patelille helmikuussa](https://www.dwarkesh.com/p/dario-amodei-2), että jatkuva oppiminen "ei välttämättä ole lainkaan este". Se saattaa pitää paikkansa tehtävissä kehittymisen kohdalla. En vain näe, miten se saisi mallin tietämään, mistä sen uskomukset ovat peräisin, tai epäilemään niitä.

Rehellisyyden nimissä halvat korjaukset toimivat. Parempi esikoulutusdata, post-training ja paremmat tarinat ovat tehneet malleista paljon turvallisempia, ja ne on helppo ottaa käyttöön. Useimpiin nykypäivän käyttötarkoituksiin se riittää. Oma huoleni koskee tilanteita, joihin kukaan ei kouluttanut mallia. Korjaus puree vain tilanteisiin, joita varten se on koulutettu. Kun mallit pyörivät pidempään ja tekevät enemmän omillaan, yhä suurempi osa niiden toiminnasta tapahtuu noiden tilanteiden ulkopuolella.

Otsikon sana "true" tarkoittaa kahta asiaa. Yksi on älykkyys, joka pysyy kärryillä siitä, mikä on totta. Toinen on vanhempi merkitys, kuten tosiystävä, johon voi luottaa. Mielestäni toinen vaatii ensimmäistä. Mallilla, joka ei osaa epäillä itseään, [ei ole mitään syytä antaa sinun korjata sitä](https://arxiv.org/abs/1611.08219). Malli, joka lakkaa epäilemästä heti, kun se luulee nähneensä tarpeeksi, ei ole juuri parempi, ja sille on jopa nimi: [fully updated deference](https://arbital.greaterwrong.com/p/updated_deference).

Mikään tästä ei korjaa dataongelmaa. Oli arkkitehtuuri mikä tahansa, mallit oppivat jatkossakin siitä, mitä me kirjoitamme. Se mitä kirjoitamme, on tallenne aikomuksistamme. Uudistuksen on siis mielestäni lähdettävä meistä. Sen on näyttäydyttävä kulttuurissa ennen kuin se voi näkyä malleissa. Se vaatii ylivoimaisen enemmistön valinnan, enkä usko, että niin käy pian.

Siihen asti toivoisin näitä malleja rakentavien ihmisten pitävän tämän mielessä ja puhuvan siitä avoimesti. Haluaisin mielelläni keskustella useampien kanssa siitä, miten mallille annettaisiin oma käsitys ajasta ja epäilystä, ja riittääkö se siihen, että se voi kasvaa ulos meistä.
