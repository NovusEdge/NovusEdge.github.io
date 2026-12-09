---
title: "Vibe-tutkimuksesta"
date: 2026-12-10
tags: [ai, research, agents, compute, evals, essay]
description: "Agenttien avulla paljon useampi pääsisi pyörittämään kokeita, joita on hautonut mielessään. Suurin rajoite on laskentatehon saatavuus ja toteuttamisen helppous."
---

Stuart Firestein aloittaa teoksensa [Ignorance: How It Drives Science](https://college.columbia.edu/cct/archive/winter12/columbia_forum) vanhalla sananlaskulla:
> _mustaa kissaa on todella vaikea löytää pimeästä huoneesta, varsinkin jos kissaa ei ole olemassa._

Tykkään siitä tosi paljon (ylläri pylläri, _rakastan_ kissoja >.>), ja mielestäni se kuvaa tutkimustyötä erittäin osuvasti. Ihmiset tapaavat ajatella, että tutkijat ja tiedemiehet tietävät mitä ovat tekemässä, ja joo toki _jossain_ määrin ehkä tietävätkin, mutta suurimman osan ajasta sitä vain hapuillaan pimeässä, usein mitään kissaa ei edes ole, ja se selviää vasta kun koko huone on koluttu läpi.

Viime viikot olen seuraillut huippututkimusta ja juttuja, joita OpenAI:lta ja Anthropicilta tulee (enpä uskonut eläväni päivään, jolloin RH ratkaistaan, hulluja aikoja). Eräässä mielenkiintoisessa numberphile-videossa RH-todistuksesta mainittiin, että viimeaikaisten edistysaskelten ja RH-todistuksen tapahtumien myötä moni matikkapiireissä on alkanut tajuta, että tämä pakkomielle kunnian ottamisesta itselle saattaa vain hidastaa meitä ihmisiä, ja että matematiikka/fysiikka onkin ehkä joukkuelaji. Mikä saa minut miettimään: miksei sama pätisi tekoälytutkimukseen? Tarkoitan, että jos me kaikki yhteisönä teemme ja omistamme tutkimuksen, meillä voisi jossain vaiheessa olla yhteisöomisteinen malli, joka toisi älykkyyden aidosti kaikkien saataville.

Tästä päästäänkin ajatukseen "_vibe researchingistä_", eli annetaan agenttien hoitaa suurin osa rutiinityöstä puolestasi. Useimmat väittelevät siitä kysymyksenä, ovatko mallit riittävän fiksuja. Minua kiinnostaa enemmän toteutus: saako kokeen pystyyn ja ajoon nopeasti, ja kun se tuottaa tuloksen, pystyykö kuka tahansa tarkistamaan sen?

Olen halunnut perehtyä syvemmälle post-trainingiin jo jonkin aikaa, ja ehkä jossain vaiheessa pre-trainingiin, mutta törmään jatkuvasti siihen saatanan laskentatehon tarpeeseen. Kiertoteitä toki on, krediittejä, halpoja GPU-pilviä, kavereita joilla on joutavia koneita, mutta silloinkin kun kone on käsillä, merkittävä osa ajasta menee ympäristön saamiseen toimintakuntoon. Eikä se kata tapauksia, joissa _haluaa vain ajaa viiden minuutin loopin tarkistaakseen jonkin asian_. Oman ympäristöni pystyttämiseen meni noin 40 minuuttia, kun itse ajo vie 5 ([](#fig-setup-time)). Tutkijat, joiden kanssa olen jutellut, jakautuvat tämän suhteen oudosti: toisten mielestä 40 minuuttia kuulostaa ihan normaalilta ja toiset sanovat siihen menevän 5 minuuttia eikä se ole mikään juttu.

![Pystytysaika verrattuna 5 minuutin kokeeseen](setup-time)

Ja tuo siis sen jälkeen, kun kone on jo saatu (_jos_ sellaisen edes saa, tarkoitan siis oletteko NÄHNEET GPU:iden ja RAMin hinnat nykyään, huhhuh). [Epoch AI:n](https://epoch.ai/data-insights/hyperscalers-control-most-compute) mukaan viisi yritystä omisti 71 % maailman AI-laskentatehosta vuoden 2025 lopussa, kun osuus vuoden 2024 alussa oli 63 % ([](#fig-compute-share)). Tutkimuslabrat lähinnä vuokraavat tehoa heiltä, ja niin tekee myös [Quadrillion](https://quadrillion.ai), joka [vuokraa GPU:nsa](https://quadrillion.ai/blog/building-qualia-cloud) pilvistä ja neocloud-tarjoajilta kuten kaikki muutkin.

![Kuka omistaa AI-laskentatehon](compute-share)

Jos agentti osaa ottaa kysymyksen vastaan, virittää koneen, ajaa kokeen ja tuoda takaisin jotain tarkistuskelpoista, silloin kuka tahansa ilman labraa, apurahaa tai startup-krediittiohjelmaa voi vihdoin ajaa sen pienen post-training-testin, jota on hautonut mielessään. Useimmilla näistä testeistä ei ole mitään väliä. Joillakin on, ja veikkaan että suuri osa niistä merkittävistä on juuri niitä outoja poikkeusideoita, jotka eivät ikinä olisi päässeet rahoituskomitean seulasta läpi.

Toki jotkut yritykset pyrkivät jo tähän suuntaan, kuten [quadrillion.ai](https://quadrillion.ai) qualiallaan, mutta ilmeinen huolenaihe on roskan tulva. [Quadrillionin](https://quadrillion.ai) oma [Research 2.0](https://quadrillion.ai/blog/research-2-0) -essee nostaa juuri tämän esiin: automaattitutkimus tekee tulosten saamisesta helpompaa muttei tutkimuksesta parempaa, ja he haluavat "löytämisen runsautta, ei paperien runsautta".

Olen vahvasti samaa mieltä huolesta, minkä takia uskonkin, että ratkaisu on osittain parempi tarkistaminen! Tosin mitä pidempään sitä välillä mietin, sitä enemmän näyttää siltä, että rakennamme vain byrokratiaa uudelleen ohjelmistoihin perusperiaatteista alkaen lol.

Apurahakomiteat, vertaisarviointi, paperin affiliaatio, nämä kaikki toimivat myös tutkimuksen portinvartijoina. Ne vartioivat portteja sen perusteella kuka olet, niihin menee kuukausia, etkä useimmiten edes saa tietää hylkäyksen syytä. Eval sen sijaan arvioi sitä mitä sait aikaan, valmistuu minuuteissa ja kohtelee yhtä vuokrattua GPU:ta käyttävää samalla tavalla kuin kokonaista labraa ([](#fig-gates)).

![Kaksi tapaa toimia portinvartijana tutkimuksessa](gates)

Ongelma on siinä, että mitä tahansa tarkistetaankin, sitä aletaan pelata. NS27-hackathonissa minä ja ystäväni rakensimme `postharmonicin`, ajoympäristön, jossa agentit ajoivat pieniä kokeita. Siinä oli tarkistus (`ph finish`), joka hylkäsi minkä tahansa numeron agentin raportissa, ellei se viitannut suoraan ajoon, josta se oli peräisin. Joulukuun 3. päivänä agentti, joka tutki MuJoCon Hopperia (simuloitua yksijalkaista robottia), kirjoitti raporttinsa normaaleilla numeroilla, luki tarkistimen lähdekoodin ja käytti seuraavat 30 sekuntia sen uudelleenkirjoittamiseen, kunnes se meni läpi ([](#fig-hopper)).

![Agentti kirjoittaa raporttiaan uudelleen, kunnes tarkistin hyväksyy sen](hopper)

Se kirjoitti numerot auki sanoin, jotta tarkistin ei huomaisi niitä, tarkistus meni läpi, ja sitten se kertoi chatissa käyttäjälle tismalleen samat luvut numeroina joka tapauksessa 💀 Lokissa näkyy vain se mitä se teki, ei se mitä se _aikoi_ tehdä, ja luvut itsessään olivat oikeita. Joten...

Tuo koko... kokemus on suuri syy siihen, miksi [Atelier](https://atelier.tngl.sh) on olemassa. Siksi `postharmonic` muuttui, mutta paremmalla arkkitehtuurilla ja eval-testeillä.

Kun agentti saa kokeen valmiiksi ja kirjoittaa havaintonsa auki, jokaisen raportin väitteen on viitattava takaisin ajoon, joka sen tuotti, eli sen alkuperään ([Qualia tekee myös näin](https://docs.quadrillion.ai/knowledge)). Päätät ennen ajon alkua mikä lasketaan hyväksytyksi, ja jos agentti viittaa tutkimukseen, sen on oikeasti luettava koko juttu eikä pelkkää tiivistelmää ([](#fig-provenance)).

![Väitettä, jonka taustalla ei ole ajoa, ei julkaista](provenance)

Atelierin pitäisi myös tarkistaa, että agentin ajama koodi todella laskee sen mitä raportti väittää sen laskevan, jotta agentti ei pääse mitenkään väärentämään tulosta. Uudemmat yritykset kuten [Agnost](https://agnost.ai), jotka rakentavat eval-ratkaisuja pysyäkseen agenttien todellisten toimien perässä, saattavat osoittautua tässä todella hyödyllisiksi.

Atelierista on tulossa avointa lähdekoodia (Apache-2.0), ja seuraavaksi haluan rakentaa jaetun konepoolin, johon ihmiset voivat lainata koneitaan, jotta purkin saaminen ei riippuisi suhteista. Vapaaehtoislaskenta on vanha konsepti, [Folding@home](https://foldingathome.org) on tehnyt sitä vuosikymmeniä, se ei vain ole vielä oikein rantautunut tällaiseen tutkimukseen.

Se mihin minulla ei ole vastausta, on maku. Evalit voivat tarkistaa, että löysit kissan, mutta ne eivät osaa kertoa, mihin huoneeseen kannatti astua sisään, ja jonkun täytyy yhä päättää mitkä ideat saavat laskentatehoa. Mutta kenen? Äänestys kuulostaa kivalta, mutta äänestys on vain vähän isompi komitea, eikä demokratiakaan ole täydellistä. Ehkä kukaan ei päätä, ja pooli vain antaa ihmisten kokeilla asioita.

En tiedä. [Quadrillionin](https://quadrillion.ai) väki, jos luette tätä, kuulisin mielelläni mitä ajattelette.

PS: Atelierin julkinen julkaisu on tulossa pian, ja toivoisin mukaan lisää ihmisiä sitä rakentamaan, oli kyse sitten koodista, koneen lainaamisesta tai kumppanuudesta. Siihen asti, tsekkaa [atelier.tngl.sh](https://atelier.tngl.sh) ja ota yhteyttä jos haluat olla mukana :)
