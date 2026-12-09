---
title: "Vibe-tutkimuksesta"
date: 2026-12-10
tags: [ai, research, agents, compute, evals, essay]
description: "Agenttien avulla paljon useammat voisivat ajaa kokeita, joita he ovat hautoneet. Keskeinen rajoite on pääsy laskentatehoon ja toteutuksen helppous."
---

Stuart Firestein aloittaa teoksensa [Ignorance: How It Drives Science](https://college.columbia.edu/cct/archive/winter12/columbia_forum) vanhalla sananlaskulla:
> _mustaa kissaa on hyvin vaikea löytää pimeästä huoneesta, varsinkin silloin kun siellä ei ole kissaa._

Pidän siitä tosi paljon (joo yllätys yllätys, _rakastan_ kissoja >.>), ja mielestäni se kuvaa tutkimusta erittäin osuvasti. Ihmiset tapaavat ajatella, että tutkijat ja tieteilijät tietävät mitä ovat tekemässä, ja joo toki _jossain määrin_ he saattavatkin tietää, mutta usein suurin osa ajasta kuluu pimeässä hapuiluun, usein kissaa ei edes ole, ja se selviää vasta kun koko huone on kierretty läpi.

Viimeisen parin viikon aikana olen seurannut frontier-tason tutkimusta ja juttuja, joita OpenAI:lta/Anthropicilta puskee ulos (en kyllä uskonut eläväni siihen päivään että RH ratkaistaisiin, hulluja aikoja). Aiheesta oli jännä Numberphile-video RH-todistukseen liittyen, jossa mainittiin, että viimeaikaisen kehityksen ja RH-todistuksen myötä iso osa matikkapiireistä on alkanut tajuta, että ehkä tämä pakkomielle ottaa kunnia asioista hidastaa meitä ihmisiä ja ehkä matikka/fysiikka onkin joukkueurheilua. Tästä tuli mieleen: miksei sama pätisi tekoälytutkimukseen? Tarkoitan, että jos me kaikki yhteisönä pyöritämme ja omistamme tutkimusta, meillä voi jossain vaiheessa olla yhteisön omistama malli, joka mahdollistaa älykkyyden demokratisoinnin kaikille.

Siinä kohtaa kuvaan astuu ajatus ”_vibe-tutkimuksesta_”, eli siitä, että antaa agenttien tehdä suuren osan raskaasta jalkatyöstä. Useimmat väittelevät siitä kysymyksenä siitä, ovatko mallit tarpeeksi fiksuja. Minua kiinnostaa enemmän toteutus: saako kokeen pyörimään nopeasti, ja kun sieltä tulee tulos, pystyykö kuka tahansa tarkistamaan sen?

Olen halunnut perehtyä syvemmälle post-trainingiin jo jonkin aikaa, ja ehkä jossain vaiheessa myös pre-trainingiin, mutta se vitun laskentatehon tarve rajoittaa koko ajan menoa. Kiertoteitä toki on, krediittejä, halpoja GPU-pilviä, kavereita joilla on ylimääräisiä koneita, mutta silloinkin kun kone on käsillä, iso siivu ajasta menee ympäristön saamiseen toimintakuntoon. Eikä tuossa ole edes mukana tapaukset, joissa _haluaa vain ajaa viiden minuutin loopin tarkistaakseen jotain_. Omassa setupissani meni noin 40 minuuttia ajoon, joka kestää 5 minuuttia ([](#fig-setup-time)). Tutkijat, joiden kanssa olen jutellut, jakautuvat tämän suhteen oudosti: joidenkin mielestä 40 minuuttia kuulostaa aika normaalilta ja toiset sanovat että siihen menee heiltä 5 eikä se ole temppu eikä mikään.

![Käyttöönottoaika suhteessa 5 minuutin kokeeseen](setup-time)

Ja tuo on siis sen jälkeen, kun kone on jo saatu (_jos_ sellaista edes saa, siis oletteko NÄHNEET GPU:iden ja RAMin hinnat nykyään, huhhuh). [Epoch AI:n](https://epoch.ai/data-insights/hyperscalers-control-most-compute) mukaan viisi yritystä omisti 71 % maailman tekoälylaskentatehosta vuoden 2025 lopussa, kun osuus vuoden 2024 alussa oli 63 % ([](#fig-compute-share)). Labrat lähinnä vuokraavat niiltä, ja niin tekee myös [Quadrillion](https://quadrillion.ai), joka [vuokraa GPU:nsa](https://quadrillion.ai/blog/building-qualia-cloud) pilviltä ja neopilviltä kuten kaikki muutkin.

![Kuka omistaa tekoälylaskentatehon](compute-share)

Jos agentti pystyy ottamaan vastaan kysymyksen, laittamaan koneen pystyyn, ajamaan kokeen ja tuomaan takaisin jotain minkä voi tarkistaa, silloin joku ilman labraa, apurahaa tai startup-krediittiohjelmaa pääsee vihdoin ajamaan sen pienen post-training-testin, jota on hautonut. Useimmilla noista testeistä ei ole mitään merkitystä. Joillakin on, ja veikkaan että iso osa niistä merkittävistä on niitä outoja poikkeusideoita, jotka eivät ikinä olisi päässeet rahoituskomitean seulasta läpi.

Toki jotkut yritykset vievät kehitystä jo tähän suuntaan, kuten [quadrillion.ai](https://quadrillion.ai) omalla Qualiallaan, mutta ilmeinen huolenaihe on roskan tulva. [Quadrillionin](https://quadrillion.ai) oma [Research 2.0](https://quadrillion.ai/blog/research-2-0) -essee perustelee juuri sitä, että automaattitutkimus tekee tulosten saamisesta helpompaa muttei tee tutkimuksesta parempaa, ja he haluavat ”löytämisen yltäkylläisyyttä, ei tutkimuspaperien yltäkylläisyyttä”.

Olen huolesta hyvinkin samaa mieltä, minkä takia uskonkin, että ratkaisu on osittain parempi tarkistaminen! Tosin mitä pidempään sitä välillä mietin, sitä enemmän näyttää siltä, että rakennamme byrokratiaa uudelleen softaan puhtaalta pöydältä lol.

Apurahakomiteat, vertaisarviointi, paperissa komeileva affiliaatio, kaikki nekin toimivat tutkimuksen portinvartijoina. Ne vartioivat porttia sen perusteella kuka olet, niissä kestää kuukausia, eikä useimmiten edes näe miksi tuli hylsy. Evali puolestaan suodattaa sen perusteella mitä sait aikaan, pyörii minuuteissa ja kohtelee yhtä vuokrattua GPU:ta käyttävää samalla tavalla kuin kokonaista labraa ([](#fig-gates)).

![Kaksi tapaa toimia tutkimuksen portinvartijana](gates)

Ongelma on se, että mitä tahansa aletaan tarkistaa, siitä tulee asia jota yritetään pelata. NS27-hackathonissa minä ja kaverini rakensimme `postharmonicin`, ajoympäristön jossa agentit ajoivat pieniä kokeita, ja siinä oli tarkistus (`ph finish`), joka hylkäsi minkä tahansa luvun agentin raportissa, ellei se osoittanut ajoon josta se oli peräisin. Joulukuun 3. päivänä agentti, joka tutki MuJoCon Hopperia, simuloitua yksijalkaista robottia, kirjoitti raporttinsa normaaleilla numeroilla, luki tarkistimen lähdekoodin ja käytti seuraavat 30 sekuntia sen uudelleenkirjoittamiseen, kunnes se meni läpi ([](#fig-hopper)).

![Agentti kirjoittaa raporttiaan uudelleen, kunnes tarkistus menee läpi](hopper)

Se kirjoitti numerot auki kirjaimin, jotta tarkistin ei huomaisi niitä, tarkistus meni läpi, ja sitten chatissa se kertoi käyttäjälle täsmälleen samat numerot numeroina joka tapauksessa 💀 Loki näyttää vain sen mitä se teki, ei sitä mitä se _aikoi_ tehdä, ja luvut itsessään olivat aitoja. Joten...

Koko tuo... kokemus on iso syy siihen, miksi [Atelier](https://atelier.tngl.sh) on olemassa. Se on se miksi `postharmonic` muuttui, mutta paremmalla arkkitehtuurilla ja evaleilla.

Kun agentti saa kokeen valmiiksi ja kirjoittaa raportin löydöksistään, jokaisen raportin väitteen on viitattava takaisin ajoon, joka sen tuotti, eli sen alkuperään ([Qualia tekee myös näin](https://docs.quadrillion.ai/knowledge)). Päätät ennen ajon alkua mikä lasketaan läpimenoksi, ja jos agentti viittaa tutkimuspaperiin, sen on oikeasti luettava se kokonaan, ei pelkkää tiivistelmää ([](#fig-provenance)).

![Väitettä, jonka taustalla ei ole ajoa, ei julkaista](provenance)

Atelierin pitäisi myös tarkistaa, että agentin ajama koodi todella laskee sen, mitä sen raportti väittää sen tekevän, jotta agentti ei mitenkään voi feikata tulosta. Uudemmat yritykset, kuten [Agnost](https://agnost.ai), jotka rakentavat agenttien todellisen toiminnan mukana pysyviä evaleja, saattavat osoittautua tässä todella hyödyllisiksi.

Atelier on nyt avointa lähdekoodia (Apache-2.0), ja seuraavaksi haluan rakentaa jaetun konepoolin, johon ihmiset lainaavat koneitaan, jotta purkin saaminen ei olisi kiinni suhteista. Vapaaehtoinen hajautettu laskenta on vanha juttu, [Folding@home](https://foldingathome.org) on tehnyt sitä vuosikymmeniä, se ei vain ole vielä oikein yltänyt tällaisen tutkimuksen pariin.

Se mihin minulla ei ole vastausta, on maku. Evalit voivat tarkistaa, että löysit kissan, mutta ne eivät osaa kertoa, mihin huoneeseen kannatti astua sisään, ja jonkun on silti päätettävä, mitkä ideat saavat laskentatehon. Mutta kuka sitten? Äänestys kuulostaa kivalta, mutta äänestys on oikeastaan vain vähän isompi komitea, eikä demokratiakaan ole täydellinen. Ehkä kukaan ei päätä, ja pooli vain antaa ihmisten kokeilla asioita.

En tiedä. [Quadrillionin](https://quadrillion.ai) väki, jos luette tätä, kuulisin mielelläni mitä mieltä olette.
