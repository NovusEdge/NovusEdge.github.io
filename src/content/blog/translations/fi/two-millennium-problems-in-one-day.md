---
title: "Kaksi Millennium-ongelmaa yhdessä päivässä (luultavasti)"
date: 2026-11-21
tags: [ai, math, lean, commentary]
description: "Marraskuun 20. päivänä julkaistiin tekoälyavusteiset todistukset sekä Riemannin hypoteesille että Navier–Stokesin blowupille, kolme viikkoa sen jälkeen kun kaksi labraa mursi toisistaan riippumatta eksponentiaalisen aikahypoteesin. Katsaus tekoälymatematiikan viime kuukausiin ja siihen, mitä on oikeasti tarkistettu."
toc: true
pixel: thinking
---

## Perjantai

Terry Tao julkaisi [blogikirjoituksen](https://terrytao.wordpress.com/2026/11/20/unforced-euler-singularity-unforced-navier-stokes-singularity-and-the-generalized-riemann-hypothesis/) 20. marraskuuta otsikolla, joka kuulostaa listalta asioita, joiden ei pitänyt tapahtua elinaikanani: "Unforced Euler singularity, unforced Navier-Stokes singularity, and the Generalized Riemann Hypothesis". Kaikki kolme julkaistiin sinä päivänä, kaikki kolme tehtiin vahvasti tekoälyä hyödyntäen, ja yksi nimi on mukana kaikissa kolmessa: Levent Alpöge, lukuteoreetikko Anthropicilla.

Kaksi niistä on Clay-instituutin Millennium-ongelmia. Niitä on seitsemän, jokaisesta palkinto on miljoona dollaria, ja 26 vuoden aikana niistä on ratkaistu tasan yksi (Perelman, Poincaré, kieltäytyi rahoista). Nyt ratkaistuja saattaa olla kolme, ja kaksi niistä ilmestyi vain muutaman tunnin sisällä toisistaan.

Mitään tästä ei ole vielä vahvistettu, ja palaan siihen, mitä "vahvistettu" tässä tarkoittaa. Mutta eipä tämä tyhjästäkään tullut. Viime kuukaudet ovat pohjustaneet tätä, ja koko kehityskulku kannattaa käydä läpi.

## Miten tähän tultiin

Tämä on lyhyt versio. Suurin osa siitä on peräisin Wikipedian [listasta tekoälyn tekemistä matemaattisista löydöistä](https://en.wikipedia.org/wiki/List_of_mathematical_discoveries_made_with_artificial_intelligence), jossa on nyt kiusallisen paljon vuodelle 2026 päivättyjä merkintöjä.

{{timeline}}

Sininen on ihmisten tai Leanin tarkistama, keltainen odottaa tarkistusta ja punainen tarkoittaa kiistettyä tai osittain peruttua. Ehrhart-tulos kattaa vain ylärajan, ja yhtäsuuruustapaus on yhä avoin. Noin puolessa lokakuun papereista oli mukana Lean, ja kolme vedettiin takaisin vuorokauden kuluessa.

Lokakuun 6. päivän tapaus ansaitsee oman postauksensa. OpenAI julkaisi yhdeltä julkaisemattomalta mallilta peräisin olevat 722 käsikirjoitusta parinsadan aiheen alalta. Alpöge kutsui sitä "ilmiselvästi matematiikan historian merkittävimmäksi hetkeksi", Sarnak sanoi, ettei kutsuisi mitään siitä lauseeksi ennen kuin ihmiset ovat sen tarkistaneet, ja osa Lean-todistuksista osoittautui todistavan heikompia asioita kuin mitä papereissa väitettiin. Kuusi viikkoa myöhemmin "merkittävin hetki" saattaa olla jo vasta kolmantena.

## ETH

Eksponentiaalinen aikahypoteesi (ETH) väittää karkeasti ottaen, ettei 3-SAT-ongelmaa voi ratkaista merkittävästi raakaa voimaa nopeammin. Jos muuttujia on n, aikaa tarvitaan suunnilleen 2^(cn). Se ei ole yhtä kuuluisa kuin P vs NP, mutta sen päälle on rakennettu paljon vaativuusteoriaa, sillä kaava "olettaen ETH:n, tämä ongelma vaatii vähintään ajan X" on tapa, jolla todistetaan valtavasti alarajoja.

{{eth_figure}}

Lokakuun 16. päivänä kaksi labraa totesi sen vääräksi samana päivänä. OpenAI:n kirjoituksen otsikko on "The Exponential Time Hypothesis Is False" ja siinä sanotaan "our system has recently proved that the ETH is false", ja [Lean-todistus](https://openai.com/index/building-scientific-understanding-with-academic-communities/) valmistui seuraavana päivänä. Anthropicin paperi, "A 2^o(n) Time Algorithm for 3-SAT", julkaistiin samoihin aikoihin, kutsuu näitä kahta tulosta "riippumattomiksi ja samanaikaisiksi" ja sanoo ["Claude löysi ydinalgoritmin ilman ihmisen apua"](https://www.datacamp.com/blog/ai-exponential-time-hypothesis). Anthropic väittää sen myös kumoavan vahvan ETH:n.

Russell Impagliazzo, joka on yksi ETH:n *kehittäjistä*, kutsui sitä "syvästi yllättäväksi". Hän johtaa nyt tulosta tarkistavaa ryhmää yhdessä Ramamohan Paturin ja Ryan Williamsin kanssa. Williams sanoi suurimman osan näyttävän rutiinilta muutamaa kohtaa lukuun ottamatta:

> “Kaksi tai kolme avaruusolennon tekemältä näyttävää osaa.”
>
> — Ryan Williams, ETH-todistuksesta

"Avaruusolennon tekemältä näyttävä" on kaikkein eniten vuotta 2026 edustava kommentti, jonka vaativuusteoreetikko on koskaan todistuksesta sanonut.

Mittakaavan selkeyttämiseksi: kyseessä ei ole P = NP, ja nopeutuksella on raporttien mukaan käytännössä merkitystä vain kaavoille, joissa on miljoonia muuttujia. Mutta se, että kaksi erillistä tekoälyjärjestelmää löytää saman asian samalla viikolla, on jo oma todisteensa. Se on juuri sellaista päällekkäisyyttä, jota sopii odottaa, jos idea oli koko ajan siinä ja mallit olivat vihdoin tarpeeksi vahvoja näkemään sen.

## Navier–Stokes

Navier–Stokesin Millennium-ongelma kysyy, pysyvätkö 3D-fluidin sileät alkuarvot aina sileinä, vai voiko ratkaisu räjähtää äärellisessä ajassa. Kumman tahansa todistaminen tuo voiton.

{{ns_figure}}

Syyskuussa OpenAI väitti todistaneensa ratkaisun räjähtämisen (blowup), mutta *pakotetulle* versiolle, mikä tarkoittaa, että nesteeseen vaikuttaa ulkoinen voima. Scientific American kutsui tuota voimaa "epärealistiseksi ja hienoviritetyksi", eikä se ole versio, jota Clay kysyy. Mukana tuli myös riita. Tristan Buckmaster, joka oli työskennellyt saman ongelman parissa Alpögen kanssa, sanoo OpenAI:n ensimmäisen promptin lähteneen [päiviä sen jälkeen, kun tieto heidän työstään saavutti yhtiön](https://www.unite.ai/buckmaster-and-alpoge-post-ai-fluid-blowup-proofs-dispute-openai-contact/). Kun hän kysyi puhelussa, oliko mallia koulutettu heidän Codex-sessioillaan, hän kertoo: "En saanut vastausta." Hänen mukaansa OpenAI yritti myös kahdesti pudottaa Alpögen pois kirjoittajista, koska tämä työskentelee Anthropicilla. OpenAI kiistää kaiken vilpin, ja tämä kaikki on peräisin Buckmasterilta, mutta taustatarina on joka tapauksessa melkoinen.

Kuun 20. päivänä Alpöge ja Buckmaster julkaisivat oman tuloksensa: äärellisen ajan blowupin *pakottamattomille* 3D-yhtälöille, eli sille oikealle versiolle, 79-sivuisena paperina plus [Lean](https://github.com/tristanbuckmaster/navier-stokes/). Tao sanoo strategian olevan "pääpiirteissään selkeä": numeerinen, likimain itsesimilaarinen ratkaisu ja sen ympärille rakennettu täsmällinen häiriöteoria. Hän sanoo myös, että "on tehtävä vielä lisää työtä kunnollisen, ammattimaisesti kirjoitetun todistuksen aikaansaamiseksi". Kaksi käytännön puutetta on yhä jäljellä. Numeerista sertifikaattia, johon todistus nojaa, ei ole vielä julkaistu, ainoastaan sen tiiviste (hash). Ja README:ssä itsessään sanotaan "the patched package was not rebuilt when this repository was assembled", joten Lean-käännöstä ei ole vahvistettu.

## Riemannin hypoteesi

{{rh_figure}}

Tästä kaikki nyt postaavat. Alpöge laittoi verkkosivuilleen nelisivuisen PDF:n nimeltä [Remark](https://alpo.ge/remark.pdf):

> Uskon löytäneeni yhdessä Clauden kanssa todistuksen Riemannin hypoteesille. Itse asiassa menetelmä laajenee helposti paljon pidemmälle ratkaisten niin sanotun yleistetyn Riemannin hypoteesin, ja odotan sen ajan myötä ratkaisevan myös laajennetun Riemannin hypoteesin.

Todistus on alaviite, joka linkittää neljääntoista tarball-osaan; yhteensä 239 Mt ja noin 175 000 Lean-tiedostoa. Mitään artikkelia ei ole. Hän sanoo, että ihmisluettavan version tuottaminen on "rutiinihomma", ja toisessa alaviitteessä mainitsee tehneensäkin sellaisen, joka "ylitti 250 000 sivua". Kun hän avasi Clauden "kirjan" Lauseen 1 kohdalta, se alkoi toteamuksella, että koska reaaliluvut ovat täysin järjestettyjä, jos σ ≠ ½, niin σ > ½ tai σ < ½. Hän päätti, että sen julkaiseminen olisi "massiivinen, lukukelvoton 'slopin' irvikuva" ja julkaisi vain Lean-koodin.

{{proof_scale}}

Kirjoitus on myös innostuneinta tekstiä, mitä olen koskaan nähnyt matemaatikon kirjoittavan. Hän kertoo suunnitelleensa tätä ongelmaa opiskelijasta asti, ohjanneensa työn oikeisiin puitteisiin, ja sitten:

> “Claude far outpaced me near the finish line. No, Claude flew, and danced, and sparkled near that finish line.”
>
> — Levent Alpöge, Remark

Hänen ainoa konkreettinen esimerkkinsä on idea theta-nostojen ketjuttamisesta funktiokuntien RH-todistuksen Stepanovin "multiplicity"-kikan matkimiseksi. Alkulukusummalle, jonka pituus on X, Claude ehdotti ketjua, jonka pituus on √X. "(Ja toisaalta, mitä muuta se voisi olla?)" Hän myöntää, että hänellä on "heikko hallinta automorfisista muodoista korkeamman asteen ryhmillä", missä suuri osa argumentista sijaitsee. Sivulla 3 oleva 20-vaiheinen aikajana on Clauden tiivistelmä, josta hän varoittaa, että se "ei välttämättä käy järkeen lainkaan". Se alkaa lokakuun 6. päivästä ja päättyy marraskuun 16. päivän viimeiseen vaiheeseen, jossa lukee vain "GRH".

Mukana on myös mukava laboratorioiden välinen yksityiskohta. Hän kehuu OpenAI:n "hyvää makua" ongelmien valinnassa. Heidän Ehrhart-tuloksensa yhtäsuuruustapauksen selvittäminen oli hetki, jolloin hän sanoo "ymmärtäneensä välittömästi, että Navier–Stokes tulee kaatumaan". Hän myös tunnisti heidän Siegel-argumenttinsa "Stepanoviksi ilman multiplisiteettia", mikä on juuri se aukko, jonka theta-nostot täyttävät.

## Onko se totta

Tätä kirjoittaessa tilanne näyttää hyvältä. Leanin ylimmän tason lause on määritelty Mathlibin omaa `RiemannHypothesis`-määritelmää vasten yhdessä Dirichlet'n L-funktioiden GRH:n kanssa, kuten asian tarkistamiseksi pystytetystä [riippumattomasta peilauksesta](https://github.com/Deicyde/riemann-hypothesis) näkyy. Andrew Sutherland MIT:stä käänsi sen itse ja sanoi Scientific Americanille, että ["rehellisesti sanottuna todennäköisyys sille, että tässä olisi jotain hämärää, on käytännössä nolla"](https://www.scientificamerican.com/article/the-ai-riemann-hypothesis-proof-is-almost-certainly-true-independent-mathematicians-attest/). Kevin Buzzardin vastaus oli: "odotamme yhä onnistunutta Comparator-ajoa."

{{lean_statement}}

Buzzardin varauma on se, jolla on väliä. Comparator tarkistaa todistuksen erikseen kirjoitettuja lausemääritelmiä vasten ja listaa jokaisen sen käyttämän aksiooman. Lean kääntää kyllä tiedoston, joka olettaa vaivihkaa sen mitä yrittää todistaa, kunhan oletus on vain deklaroitu. Puhdas ajo tarkoittaa, että vain Leanin kolmea vakioaksioomaa käytetään, jolloin ainoiksi selityksiksi jäisi bugi Mathlibin määritelmässä tai Leanin ytimessä. Molemmat ovat hyvin epätodennäköisiä näin tarkkaan luetulle lauseelle.

Jos Comparator palauttaa puhtaan tuloksen, olemme oudossa tilanteessa. Riemannin hypoteesi olisi silloin lause, ja ainoa täydellinen todistus olisi sellainen, jota yksikään ihminen ei ole lukenut ja jota yksikään ihminen ei mahdollisesti edes kykene lukemaan. Clay-instituutin palkintosäännöt vaativat vertaisarvioidun julkaisun ja kahden vuoden yleisen hyväksynnän, eikä kukaan kirjoittanut niitä 239 megatavun tarball mielessään.

## Mihin tämä johtaa (spekulaatiota)

**Kaava.** Ihminen valitsee ongelman ja ohjaa sen oikeaan asetelmaan, ja sitten malli tekee teknisen raskaan työn juuri sillä osa-alueella, jota ihminen tuntee vähiten. Alpöge sanoo tämän suoraan korkeamman asteen ryhmien automorfisista muodoista. Tuotos on aivan liian suuri luettavaksi: 175 000 Lean-tiedostoa RH:lle, noin 2 270 tiedostoa ja 600 000 riviä Navier–Stokesille sekä 250 000-sivuinen "kirja", jota kukaan ei tule avaamaan. Niinpä Lean päätyy hoitamaan vertaisarvioinnin. Ja kun kaksi eri labraa päätyy samaan ETH-algoritmiin samana päivänä, se näyttää vähemmän neroudelta ja enemmän siltä, että tietty kyvykkyyskynnys on juuri ylitetty.

**Tahti.** Heinäkuussa kyse oli vastoesimerkistä yhteen konjektuuriin. Marraskuuhun mennessä kyseessä oli jo kaksi Millennium-ongelmaa. Se on viisi kuukautta. En aio ekstrapoloida käyrää yhdeksästä datapisteestä, mutta Millennium-ongelmia on jäljellä neljä (P vs NP, Hodge, Yang–Mills ja Birch–Swinnerton-Dyer), enkä olisi yhtä yllättynyt kuin vuosi sitten, jos vielä yhtä väitettäisiin ratkaistuksi vuonna 2027.

**Mikä muuttuu, jos se pitää paikkansa.**

- Jokainen alan kirjallisuuden "olettaen GRH:n" muuttuu tavalliseksi lauseeksi. Oppikirjaesimerkki on Millerin alkulukutesti, joka on ollut deterministinen ja polynominen *jos* GRH pätee aina 70-luvulta asti.
- Todistuksen tarkistamisen vaikea osuus siirtyy itse todistuksesta väitteeseen. Kun Lean hyväksyy todistuksen, jäljelle jäävä kysymys on se, todistaako se todella sen lauseen, jota tarkoitimme. Kolmenkymmenen määritelmärivin äärimmäisen tarkasta lukemisesta tulee uutta vertaisarviointia.
- Ymmärrys alkaa laahata totuuden perässä. Saatamme tietää vuosikausia RH:n pitävän paikkansa ennen kuin kukaan pystyy selittämään miksi tavalla, joka mahtuu ihmisen päähän, ja Alpögen "lyhyitä argumentteja tulossa pian" on veto sen puolesta, että tämä kuilu umpeutuu nopeasti.
- Kunnian jakamisesta tulee sotkuista. Buckmaster-kiista on tästä esimakua: kenen idea se oli, kenen malli, kenen data. Clayn säännöt, vertaisarvioinnin normit ja tekijyyden käytännöt kirjoitettiin kaikki maailmaan, jossa tekijä pystyi selittämään todistuksensa.
- Matemaatikon työnkuva siirtyy ongelmien valitsemiseen, hyvän maun arvioimiseen ja ymmärryksen rakentamiseen. Alpögen kirjoitus kehuu toistuvasti molempien laboratorioiden "hyvää makua". Se saattaa olla työnkuva tästä eteenpäin.

Mikään tästä ei vaadi, että RH-todistus selviää Comparatorista. Vaikka se kaatuisi, ETH, zeta-nollien tulos ja heinäkuun tulokset ovat yhä olemassa, ja kaava oli nähtävissä jo ennen perjantaita.

## Mitä seuraavaksi

- Comparatorin tuomio RH:sta ja toinen riippumaton käännösajo.
- Navier–Stokes-sertifikaatin julkaisu ja puhdas Lean-uudelleenkäännös.
- Impagliazzo–Paturi–Williams-tuomio ETH:sta.
- Alpögen lupaama kunnollinen selonteko sekä lyhyempi todistus, jonka hän odottaa seuraavan "melko nopeasti".

Alpögen kirjoitus päättyy sanoihin: "In a time of revolution in mathematics I hope the argument provides a glimpse towards the miracles that lie ahead." Vuosi sitten se olisi vaikuttanut hourailijan loppukaneetilta, mutta nyt se vaikuttaa täysin järkevältä ennusteelta.
