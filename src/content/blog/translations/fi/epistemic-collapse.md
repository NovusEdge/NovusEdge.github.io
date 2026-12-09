---
title: "Mistä tietää, mikä on totta?"
date: 2026-07-11
tags: [ai, epistemics, misinformation, essay]
description: "Ajatuksia synteettisestä mediasta, väitteiden tarkistamisen vaivasta ja siitä, miksi sisällön massatuotanto voi hukuttaa sen varmentajat alleen."
thumbnail: truth-power.jpeg
pixel: thinking
---

Viime aikoina feedini ovat olleet täynnä totuuden kuolemaa käsitteleviä videoesseitä ja dead internet -lankoja. Asia tulee jatkuvasti puheeksi myös kavereiden kanssa: joku jakaa jonkun jutun, joku kysyy "hetkinen, onko toi ees aito?", emmekä osaa sanoa. Aloin etsiä tutkimustietoa siitä, mitä tapahtuu, kun asioiden tarkistamisesta tulee liian työlästä ja ihmiset lakkaavat edes yrittämästä.

Suuri osa lukemastani AI-riskikeskustelusta pyörii tahallisen harhaanjohtamisen ympärillä: mallit salaavat käyttäytymistään tai manipuloivat arviointeja. Olen huolissani myös tuotettavan sisällön määrästä. Vaikka kukaan ei yrittäisi huijata, jonkun on silti tarkistettava väitteet.

[Tammikuussa 2026 julkaistussa tutkimuksessa](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12848074/) osallistujille näytettiin deepfake-video, jossa joku tunnustaa rikoksen, ja heille kerrottiin etukäteen sen olevan väärennös. Osallistujat, jotka sanoivat uskoneensa varoituksen, olivat silti näkemänsä vaikutuksen alaisia. Se on minusta huolestuttavaa: väärennöksen tunnistaminen ei tässä kokeessa poistanut sen vaikutusta kokonaan.

(alan vihata tätä vitun aikajanaa päivä päivältä enemmän gng)

Toukokuuhun 2025 mennessä NewsGuard seurasi [lähes 1 300:aa](https://www.niemanlab.org/?p=244007) tekoälyn luomaa "uutissivustoa", jotka julkaisivat sisältöä uskottavan oloisten toimitusten nimissä kuudellatoista kielellä. EU havaitsi tekoälyn olleen mukana [27 prosentissa havaitsemistaan ulkomaisista informaatiovaikuttamisen tapauksista](https://www.eeas.europa.eu/sites/default/files/2026/documents/EEAS%204th%20Threat%20Report_web.pdf), mikä oli yli kolme kertaa enemmän kuin edellisenä vuonna. Tekoälyn tuottamat harhaanjohtavat postaukset lähtivät myös [suhteettoman usein viraaleiksi](https://arxiv.org/abs/2505.10266), ja yhä useammin pienemmiltä tileiltä.

Vuonna 2024 botit muodostivat [yli puolet kaikesta internetin liikenteestä](https://www.thalesgroup.com/en/worldwide/security/press_release/bots-now-make-nearly-half-all-internet-traffic-globally) ensimmäistä kertaa kymmeneen vuoteen. Omat feedini ovat täyttyneet massatuotetusta reaktiohoukuttelusta, mukaan lukien katkarapu-Jeesus, tuo rakastettuni. En usko pelkkien liikennelukujen kertovan sitä, kuinka suuri osa keskustelusta on feikkiä, mutta itse postauksia on vaikea olla huomaamatta.

Siis oikeesti bruh, nykyään on kirjaimellisesti olemassa "kirjailijoita", "muusikoita" ja "valokuvaajia", jotka ovat vain vitun prompt-luuppi, johon on liitetty maksutili.

Minua vaivaa se, miten väsyneiltä ihmiset vaikuttavat tarkistamiseen. Hank puhuu tästä videossa, josta pidin:

![The Death of Truth](https://youtu.be/8MLbOulrLA0?si=wlYvcAwkuS-mWCIk)

Olen lukenut useista ongelmista, joita niputetaan termin "episteeminen romahdus" alle. Termit vaihtelevat eri aloilla, ja uskon joidenkin ongelmien kytkeytyvän toisiinsa.

Koneoppimisihmiset tarkoittavat **mallin romahdusta** (model collapse), jossa mallia koulutetaan aiemman mallin tuotoksilla, toistetaan tämä muutaman kerran, ja alkuperäisen jakauman hännät katoavat samalla kun jokainen sukupolvi ajautuu yhä kauemmas siitä perustotuudesta, johon se ankkuroitui. Tämä on btw [*todistettu* matemaattisesti](https://doi.org/10.1038/s41586-024-07566-y), ainakin yksinkertaistetuilla malleilla. Jos koulutukseen käytetään mallien tuotoksia umpimähkään, romahdusta ei voi välttää. Ekosysteemitason versio on vielä pahempi: kun [tutkijat testasivat 27 LLM-mallia](https://arxiv.org/abs/2510.04226) 155 eri aihealueella, jokainen niistä oli episteemisesti vähemmän monimuotoinen kuin perinteinen verkkohaku, ja suuremmat mallit tuottivat *vähemmän* monipuolisia väitteitä.

Toinen huolenaihe on validointiähky. Vertaisarvioijilla, faktantarkistajilla, toimittajilla, tuomioistuimilla ja opettajilla on rajallisesti aikaa. He voivat saada enemmän materiaalia kuin ehtivät tarkistaa, varsinkin kun sen tuottaminen vaatii hyvin vähän ihmistyötä.

Sitten on vielä virheellinen tunnistaminen ('misrecognition'): generoitua tekstiä pidetään vakiintuneena tietona tarkistamatta, mihin se perustuu. Lukija voi toistaa mallin tuotosta faktana, ja seuraava ihminen saattaa luottaa lukijaan tietämättä, mistä väite on peräisin.

Yhteiskunnallisiin ongelmiin kuuluu se, että eri ryhmät tukeutuvat keskenään yhteensopimattomiin näkemyksiin tapahtumista ja yhteinen maaperä katoaa. Luulen, että tietolähteiden luotettavuus ja niiden tarkistamisen taakka vaikuttavat tähän perinteisen some- ja polarisaatiokeskustelun ohella.

Nämä ongelmat voivat mielestäni vahvistaa toisiaan. Vähemmän luotettavat työkalut tuottavat enemmän tarkistusta vaativaa materiaalia samalla kun tarkistajilla on jo ennestään kädet täynnä töitä. Jos lukijat pitävät tarkistamatonta materiaalia vakiintuneena tietona, myöhemmät keskustelut rakentuvat väitteille, joita kukaan ei ole varmentanut.

Misinformaatio on vanha ilmiö, ja tiedelehdet, tuomioistuimet, toimitukset sekä vertaisarvioijat joutuvat jo valmiiksi painimaan sen kanssa. Minua huolestuttaa se, miten halvalla nykyään pystyy tuottamaan valtavia määriä uskottavan tuntuista materiaalia. Väitteen tarkistaminen voi edelleen viedä ihmiseltä tunteja lukemista, lähteiden jäljittämistä tai kokeen toistamista.

Pelkään, että ihmiset alkavat vähätellä digitaalisia todisteita yleisesti, jos aidon ja synteettisen materiaalin erottamisesta tulee liian vaikeaa. Se tekisi myös aitojen tallenteiden käytöstä hankalampaa.

Kääntöpuolena on "valehtelijan osinko" (liar's dividend): kun kaikki tietävät vakuuttavia väärennöksiä olevan olemassa, kuka tahansa oikeasti kameralle kiinni jäänyt voi vain kohauttaa olkapäitään ja sanoa "se on tekoälyä". Ja mitä enemmän sloppia on liikkeellä, sitä uskottavammalta tuo puolustus kuulostaa. Otetaan esimerkiksi nykyään syntyvä AI-tekstislop tai sellaiset kaavat kuin: "Kyse ei ole X:stä, vaan Y:stä". Se on sinänsä ihan pätevää englantia, totta, mutta koska näemme niin paljon AI-sloppia, alamme yhdistää tuon rakenteen "tekoälyn luomaan sisältöön". Ennen pitkää KUKAAN ei vittu voi käyttää sitä, koska vaikka teksti olisi kirjoitettu käsin, heti oletetaan, että apuna on käytetty tekoälyä.

Ainiin, eikä tässä ole edes otettu huomioon sitä, että me ihmiset kirjoitamme samalla tavalla kuin se kieli, jota käytämme, kuulemme, luemme ja näemme eniten. Mikä tarkoittaa, että ajan myötä yhä useammat IHMISET alkavat kuulostaa tekoälyltä. (LinkedIn endgame fr)

AI Futures Projectin "Plan A" käsittelee laskentatehon varmentamista, optisen verkon salakuuntelupisteitä, toimitusketjujen auditointeja ja pelotteita huomattavasti yksityiskohtaisemmin kuin epistemologiaa, jolle on omistettu vain kahden sivun liite. Pidän sen ideasta "järjen tyyssijasta" ("basin of sanity"): totuutta etsivistä AI-työkaluista, jotka auttavat yhteiskuntaa tulemaan paremmaksi sen selvittämisessä, mikä on totta. Olisin kaivannut enemmän yksityiskohtia siitä, miten kyseiseen tilaan päästään, miten edistystä mitataan ja miten se pidetään vakaana, kun jotkut toimijat hyötyvät misinformaatiosta.

En usko, että laskentatehon kontrollointi ja mallien linjauksen parantaminen riittävät tämän ratkaisemiseen. Hyvässä uskossa tuotettu sisältö voi silti olla virheellistä ja sen tarkistaminen vie silti aikaa. Tahallisen huijaamisen vähentäminen auttaisi, mutta se ei poistaisi tarkistustyön taakkaa.

Vastuuta on tässä tapauksessa myös vaikeampi osoittaa. Tutkimuslaboratorio voi asettaa tiimin vastaamaan mallistaan. Tarkistustyö taas jakautuu kustantajien, tutkijoiden, tuomioistuinten, lukijoiden ja muiden instituutioiden kesken, joilla kaikilla on omat budjettinsa ja kannustimensa. Luulen, että se tekee organisoinnista ja rahoituksesta vaikeampaa, vaikkei minulla olekaan esittää rahoitusvertailua väitteeni tueksi.

Ehdotuksia on tehty ekosysteemin terveysmittareista, opetusdatan monimuotoisuusvaatimuksista ja paremmin rahoitetuista tarkistustyökaluista. En tiedä, mikä niistä auttaisi tarpeeksi. Haluaisin nähdä niiden toimivuuden työssä, jota ihmiset oikeasti tekevät: väitteen jäljittämisessä lähteeseensä, sen tarkistamisessa tukeeko lähde väitettä, ja sen korjaamisessa, kun näin ei ole.

Juuri tälle työlle toivoisin enemmän huomiota ja rahoitusta. Jos julkaisemisesta tehdään jatkuvasti halvempaa, meidän on tehtävä myös tarkistamisesta helpompaa.

Joka tapauksessa, siinäpä se avautuminen. Meitsin on aika painua vittuun nukkumaan, gn tyypit.

~ A.
