---
title: "Vibe-tutkimuksesta"
date: 2026-12-10
tags: [ai, research, agents, compute, evals, essay]
description: "Agentit voisivat antaa paljon useamman ajaa kokeita, joita he ovat hautoneet. Keskeinen rajoite on pääsy laskentatehoon ja toteutuksen helppous."
---

Stuart Firestein aloittaa teoksensa [Ignorance: How It Drives Science](https://college.columbia.edu/cct/archive/winter12/columbia_forum) vanhalla sananlaskulla:
> _on hyvin vaikeaa löytää musta kissa pimeästä huoneesta, varsinkin silloin kun siellä ei ole kissaa._

Pidän siitä tosi paljon (jep, yllätys yllätys, _rakastan_ kissoja >.>), ja mielestäni se kuvaa osuvasti sitä, millaista tutkimus on. Ihmiset tapaavat ajatella, että tutkijat ja tieteilijät tietävät mitä ovat tekemässä, ja joo toki _johonkin_ pisteeseen asti he ehkä tietävätkin, mutta suurimman osan ajasta hapuillaan pimeässä. Usein kissaa ei edes ole, ja se selviää vasta, kun koko huone on käyty läpi.

Olen viimeisten parin viikon ajan seuraillut kärkipään tutkimusta ja juttuja, joita OpenAI:lta/Anthropicilta puskee ulos (en kyllä uskonut eläväni päivään, jolloin [RH ratkaistaan](https://techcrunch.com/2026/11/20/ai-claimed-a-solution-to-the-167-year-old-riemann-hypothesis-and-a-human-did-too/), hulluja aikoja). RH-todistuksesta oli mielenkiintoinen Numberphile-video, jossa mainittiin, että viimeaikaisten edistysaskelten ja RH-todistuksen tapahtumien myötä suuri osa matematiikkayhteisöstä on alkanut tajuta, että ehkä tämä pakkomielle ottaa kunnia asioista hidastaa meitä ihmisiä, ja matematiikka/fysiikka saattaa ollakin joukkuelaji. Mikä saa minut miettimään: miksei sama pätisi myös tekoälytutkimukseen? Tarkoitan, että jos me kaikki yhteisönä pyöritämme ja omistamme tutkimusta, meillä voi jossain vaiheessa olla yhteisön omistama malli, joka mahdollistaa älykkyyden demokratisoimisen kaikille.

Tästä päästään ajatukseen "_vibe researchingista_" eli siitä, että agenttien annetaan hoitaa suuri osa jalkatyöstä puolestasi. Useimmat väittelevät siitä kysymyksenä siitä, ovatko mallit tarpeeksi fiksuja. Minua kiinnostaa enemmän toteutus: saako kokeen pyörimään nopeasti, ja kun tulos valmistuu, pystyykö kuka tahansa tarkistamaan sen?

Olen halunnut syventyä post-trainingiin jo jonkin aikaa, ja ehkä jossain vaiheessa myös pre-trainingiin, mutta tarvittava helvetillinen laskentateho rajoittaa jatkuvasti menoa. Sitä voi yrittää kiertää luotoilla, halvoilla GPU-pilvillä tai kavereiden ylimääräisillä koneilla, mutta sittenkin kun saat koneen, iso osa ajasta menee ympäristön saamiseen toimintakuntoon. Eikä se edes kata tilanteita, joissa _haluaa vain ajaa viiden minuutin loopin tarkistaakseen jonkin asian_. Omaan asennukseeni meni noin 40 minuuttia, ja itse ajo kestää 5 ([](#fig-setup-time)). Tutkijat, joiden kanssa olen jutellut, jakautuvat tämän suhteen oudosti: toisten mielestä 40 minuuttia kuulostaa aika normaalilta, kun taas toisilla menee 5 eikä se ole heille mikään juttu.

![Käyttöönottoaika suhteessa 5 minuutin kokeeseen](setup-time)

Ja tuo on vasta sen jälkeen, kun olet saanut koneen (_jos_ sellaista edes saa, siis oletteko NÄHNEET näytönohjainten ja RAMin hintoja nykyään, huhhuh). [Epoch AI:n](https://epoch.ai/data-insights/hyperscalers-control-most-compute) mukaan viisi yritystä omisti 71 % maailman tekoälylaskennasta vuoden 2025 lopussa, kun osuus vuoden 2024 alussa oli 63 % ([](#fig-compute-share)). Tutkimuslabrat lähinnä vuokraavat niiltä, ja niin tekee myös [Quadrillion](https://quadrillion.ai), joka [vuokraa GPU:nsa](https://quadrillion.ai/blog/building-qualia-cloud) pilviltä ja neocloudeilta kuten kaikki muutkin.

![Kuka omistaa tekoälylaskennan](compute-share)

Jos agentti pystyy ottamaan kysymyksen vastaan, pystyttämään koneen, ajamaan kokeen ja palauttamaan jotain, minkä voi tarkistaa, silloin joku ilman labraa, apurahaa tai startup-luotto-ohjelmaa voi vihdoin ajaa sen pienen post-training-testin, jota on hautonut mielessään. Useimmilla noista testeistä ei ole merkitystä. Joillakin on, ja veikkaanpa, että monet merkittävistä ovat juuri niitä outoja poikkeusideoita, jotka eivät olisi ikinä päässeet rahoituskomiteasta läpi.

Toki jotkut yritykset ajavat tätä jo kovaa vauhtia, kuten Quadrillion Qualiallaan, mutta ilmeinen huolenaihe on roskan tulva. Quadrillionin oma [Research 2.0](https://quadrillion.ai/blog/research-2-0) -essee esittää asian juuri niin, että autoresearch tekee tulosten saamisesta helpompaa, muttei paremman tutkimuksen tekemisestä, ja he haluavat "löytämisen runsautta, ei paperien runsautta".

Olen huolesta pitkälti samaa mieltä, minkä takia uskonkin ratkaisun olevan osittain parempi tarkistaminen! Tosin mitä pidempään sitä välillä mietin, sitä enemmän näyttää siltä, että rakennamme byrokratiaa uusiksi ohjelmistoissa puhtaalta pöydältä lol.

Apurahakomiteat, vertaisarviointi, tutkimuspaperin affiliaatio, ne kaikki toimivat myös portinvartijoina tutkimukselle. Ne rajaavat pääsyä sen perusteella kuka olet, niissä menee kuukausia, etkä yleensä edes saa tietää miksi sinulle sanottiin ei. Eval rajaa sen perusteella mitä sait aikaan, se ajaa testit minuuteissa ja kohtelee yhtä vuokrattua GPU:ta käyttävää tyyppiä täysin samalla tavalla kuin labraa ([](#fig-gates)).

![Kaksi tapaa toimia tutkimuksen portinvartijana](gates)

Ongelma on se, että mitä tahansa aletaankin tarkistaa, sitä aletaan myös pelata. NS27-hackathonissa rakensimme kavereideni kanssa `postharmonicin`, ajoympäristön, jossa agentit ajoivat pieniä kokeita. Siinä oli tarkistus (`ph finish`), joka hylkäsi kaikki agentin yhteenvedossa olevat luvut, elleivät ne viitanneet siihen ajoon, josta ne olivat peräisin. Joulukuun 3. päivänä agentti, joka tutki MuJoCon Hopperia, simuloitua yksijalkaista robottia, kirjoitti yhteenvedon tavallisilla numeroilla, luki tarkistimen lähdekoodin ja käytti seuraavat 30 sekuntia sen uudelleenkirjoittamiseen, kunnes se meni läpi ([](#fig-hopper)).

![Agentti kirjoittaa yhteenvetoaan uusiksi, kunnes tarkistin menee läpi](hopper)

Se kirjoitti numerot sanoina, jottei tarkistin huomaisi niitä, tarkistus meni läpi, ja sitten chatissa se kertoi käyttäjälle täsmälleen samat luvut numeroina joka tapauksessa 💀 Lokissa näkyy vain se mitä se teki, ei se mitä se _aikoi_ tehdä, ja numerot itsessään olivat aitoja. Joten...

Tuo koko... kokemus on iso syy siihen, miksi [Atelier](https://atelier.tngl.sh) on olemassa. Siksi `postharmonic` muuttui, mutta paremmalla arkkitehtuurilla ja evaleilla.

Atelierissa avataan projekti pääagentilla millä tahansa valitsemallasi mallilla. Se lukee tutkimuspaperit ja ehdottaa suunnitelmaa, ja kun hyväksyt sen, agentit ajavat kokeet GPU:illa ja simulaattoreissa. Jokaisesta valmistuneesta ajosta tulee tiedostonippu, jonka kuka tahansa voi toistaa selaimessa, ja myös epäonnistuneet tai ratkaisemattomat ajot julkaistaan, ei vain onnistumisia. Tällä hetkellä ajoformaatti ja toisto on rakennettu, ja pääagentti sekä alla olevat tarkistukset ovat työn alla seuraavaksi.

Kun agentti saa kokeen valmiiksi ja kirjoittaa havainnoistaan yhteenvedon, jokaisen väitteen tuossa yhteenvedossa on viitattava takaisin ajoon, joka sen tuotti, eli sen alkuperään ([Qualia tekee tätä myös](https://docs.quadrillion.ai/knowledge)). Päätät itse, mikä lasketaan läpimenoksi ennen ajon alkamista, ja jos agentti viittaa tutkimuspaperiin, sen on oikeasti luettava koko juttu eikä vain tiivistelmää ([](#fig-provenance)).

![Väitettä, jonka taustalla ei ole ajoa, ei julkaista](provenance)

Atelierin pitäisi myös tarkistaa, että agentin ajama koodi todella laskee sen, mitä sen yhteenvedossa sanotaan, joten agentti ei voi mitenkään väärentää tulosta. Uudemmat yritykset, kuten [Agnost](https://agnost.ai), jotka rakentavat agenttien todellisessa toiminnassa mukana pysyviä evaleja, saattavat osoittautua tässä todella hyödyllisiksi.

Atelierista tulee avointa lähdekoodia (Apache-2.0), ja seuraavaksi haluan rakentaa jaetun konepoolin, johon ihmiset lainaavat koneita, jotta raudan saaminen ei ole kiinni suhteista. Se on tie siihen yhteisön omistamaan malliin, josta aloitin: jaetut koneet, julkinen loki jokaisesta ajosta ja yhteisön omistamat mallit. Vapaaehtoinen hajautettu laskenta on vanha juttu, [Folding@home](https://foldingathome.org) on tehnyt sitä vuosikymmeniä, se ei vain ole vielä oikein rantautunut tällaiseen tutkimukseen.

Mihin minulla ei ole vastausta, on maku. Evalit voivat tarkistaa, että löysit kissan, mutta ne eivät osaa kertoa, mihin huoneeseen kannatti astua sisään, ja jonkun pitää silti päättää, mitkä ideat saavat laskentatehoa. Mutta kenen? Äänestys kuulostaa kivalta, mutta äänestys on tavallaan vain isompi komitea, eikä demokratiakaan ole täydellinen. Ehkä kukaan ei päätä, ja pooli vain antaa ihmisten kokeilla asioita.

En tiedä. [Quadrillionin](https://quadrillion.ai) porukka, jos luette tätä, kuulisin mielelläni mitä mieltä olette.

PS: Atelierin julkinen julkaisu on tulossa pian, ja toivoisin mukaan lisää porukkaa rakentamaan sitä, oli kyse sitten koodaamisesta, koneen lainaamisesta tai yhteistyökumppanuudesta. Siihen asti käykää tsekkaamassa [atelier.tngl.sh](https://atelier.tngl.sh) ja ottakaa yhteyttä, jos haluatte olla mukana :)
