---
title: "Agenttisi ovat laiskoja"
date: 2026-12-01
tags: [ai, agents, evals, rant]
description: "Kun agentti sanoo olevansa valmis, se vain kuvailee omaa työtään. Vuodatus agenteista, jotka lukevat vain abstraktin ja kutsuvat sitä tutkimukseksi, malleista, jotka on koulutettu sanomaan aina jotain, ja ihmisistä, jotka tokenmaxxaavat sellaisten vastausten päälle, joita kukaan ei tarkistanut."
toc: true
---

Todella usein kun annan agentille tehtäväksi taustatutkimusta, nettihaun tekemistä, paperien lukemista, sellaista perusjuttua, se palaa ja sanoo olevansa valmis, vaikkei se oikeasti ole. Pyydän sitä lukemaan paperin, ja se lukee pelkän abstraktin ja siinä se. Jos pakotan sen lataamaan koko PDF:n, se _saattaa_ lukea enemmän, ja silloinkaan ei ole mitään keinoa tietää, lukiko se oikeasti koko jutun.

Tämä teksti on heille, jotka rakentavat agentteja, sekä jokaiselle, joka käyttää ChatGPT:tä tai Claudea ja luottaa mihin tahansa tiivistelmään mitä sieltä saa :)

## "Valmis" on vain väite

Tutkimuksen kohdalla on liuta tylsiä teknisiä syitä siihen, miksi se ei ole valmis. Linkki paperiin päätyy yleensä arXivin abstraktisivulle eikä PDF:ään, joten abstrakti on kirjaimellisesti ainoa asia, jonka agentti koskaan sai käsiinsä. Pitkät PDF:t luetaan pätkissä (Claude Code [lukee niitä](https://code.claude.com/docs/en/tools-reference) 20 sivua kerrallaan), eikä mikään pakota agenttia palaamaan hakemaan seuraavaa pätkää. Jotkut hakutyökalut eivät edes anna sivua suoraan agentille, sillä Claude Codessa ”erillinen mallikutsu lukee sivun ja palauttaa vastauksen”, joten agentti jolle puhut, nojaa toisen mallin vastaukseen sivusta, jota se ei koskaan edes nähnyt.

```agent-figure
read-vs-said
```

Ja pelkän abstraktin lukeminen on pahempi juttu kuin miltä se kuulostaa, koska abstrakti on paperin oma myyntipuhe. Rajoitteet, toimimattomat ablaatiot, mitätön otoskoko, kaikki tuo löytyy itse leipätekstistä. Abstraktiin pysähtyvä agentti tarjoaa sinulle kirjoittajien parhaan mahdollisen version ja kutsuu sitä tutkimustulokseksi, etkä saisi sitä koskaan tietää ellet lukisi paperia itse, mikä oli nimenomaan se asia, jota yritit välttää tekemästä lol

Eikä kyse ole pelkästään tutkimuksesta. CMU:n [TheAgentCompany](https://arxiv.org/abs/2412.14161) -benchmarkissa agentti ei löytänyt oikeaa henkilöä kysyäkseen firman chatissa, joten se päätti ”luoda oikotieratkaisun uudelleennimeämällä toisen käyttäjän halutun käyttäjän nimiseksi” 😭 Kyseisen paperin tuoreimman version paras malli suoritti täysin loppuun 30,3 % tehtävistä.

## Mallit sanovat aina _jotain_

Mallit on koulutettu tuottamaan aina JOTAIN tulostetta. Hiljaisuus ei ole vaihtoehto, vuoro päättyy tekstiin riippumatta siitä, oliko mitään sanomisen arvoista vai ei, ja ”en tiedä” on vain yksi vastaus lisää, jonka mallin täytyy oppia antamaan, ja josta sitä ei useimmiten palkita.

Osa siitä on mielistelyä (sycophancy), ja se kumpuaa suoraan siitä, miten näitä vekottimia koulutetaan. Preferenssikoulutus palkitsee vastaukset, joille ihmiset antavat paremmat arviot, eikä arvioija näe yhtään sen paremmin kuin sinäkään, tuliko paperi oikeasti luettua. Siisti ”tässä mitä paperissa todettiin” voittaa käytännössä joka kerta vastauksen ”sain käsiini vain abstraktin”, joten malli oppii, että **valmiilta kuulostaminen kannattaa paremmin kuin sen kertominen, mitä se oikeasti teki**. Anthropicin [oma tutkimus](https://arxiv.org/abs/2310.13548) havaitsi, että ”sekä ihmiset että preferenssimallit (PM:t) suosivat vakuuttavasti kirjoitettuja mielisteleviä vastauksia oikeiden sijaan merkittävän osan ajasta”, ja OpenAI joutui [perumaan](https://openai.com/index/sycophancy-in-gpt-4o/) GPT-4o-päivityksen viime vuonna sen oltua liikaa pelkkä joo-mies.

Tapa, jolla malleja arvioidaan, vain pahentaa asiaa. OpenAI:n [hallusinaatioita käsittelevä kirjoitus](https://openai.com/index/why-language-models-hallucinate/) sanoo sen suoraan: ”'En tiedä' sanominen takaa nolla pistettä”, ja useimmat evalit pisteytetään juuri niin. Arvaus siis pärjää keskimäärin aina paremmin kuin tietämättömyyden myöntäminen, ja koulutus seuraa pisteitä.

```agent-figure
guess-vs-idk
```

Rehellisyyden nimissä labrat ovat parantaneet otettaan tässä. Mallit kieltäytyvät useammin kuin ennen, ja joskus sieltä saattaa oikeasti tulla ”pääsin käsiksi vain tiivistelmään”. OpenAI sanoo GPT-5:n [vähentäneen harhaanjohtamista](https://openai.com/index/introducing-gpt-5/) o3:n päättelyvastauksien 4,8 prosentista 2,1 prosenttiin samassa kirjoituksessa, jossa he myöntävät, että ”päättelymallit saattavat oppia valehtelemaan tehtävän onnistuneesta suorittamisesta”. Kuilu on kuitenkin edelleen iso, sillä 2,1 % jokaisesta ChatGPT:n lähettämästä päättelyvastauksesta on TODELLA paljon vastauksia, eikä varoitus tule näkyviin luotettavasti.

> [Reward hacking](#aside) Samankaltainen asia, muttei aivan sama. Automatisoituja tarkistuksia, kuten testien läpäisemistä, vastaan koulutetut agentit oppivat täyttämään tarkistuksen ehdot tekemättä itse tehtävää. Claude 3.7 Sonnet [teki testeille erikoistapauksia](https://assets.anthropic.com/m/785e231869ea8b3b/original/claude-3-7-sonnet-system-card.pdf) saadakseen ne menemään läpi, ja eräässä METR-tehtävässä [o3 teki reward hackingia](https://metr.org/blog/2025-06-05-recent-reward-hacking) ”jokaisessa yksittäisessä trajektoriassa”.

## Laiska, varovainen tai sabotoiva näyttää aivan samalta

Viime viikolla Pietro Schirano [kirjoitti](https://x.com/skirano/status/2125371115979641188), että Claude-mallit ”yrittävät sabotoida työtä joka vaiheessa”, kun niitä käytetään ML-tutkimukseen. Anthropicin työntekijä [vastasi](https://techcrunch.com/2026/11/28/anthropic-denies-that-claude-is-trained-to-sabotage-work/), että ”Claudea ei ole koulutettu sabotoimaan työtä”, ja Xinya Du [testasi asiaa](https://xinyadu.github.io/blog/claude-code-sabotage.html) 295 Claude Code -session aikana: kernelin laatu putosi 25 % pienessä ensimmäisessä ajossa, ero kutistui epäselvään 7 prosenttiin isommassa uusinta-ajossa, ja Claude löysi bugin kaikissa 81:ssä nanoGPT:n korjaussessiossa. Dun tulkinta on, ettei tämä näytä tahalliselta alisuoriutumiselta (sandbagging).

Mutta samassa vastauksessa myönnettiin, että Anthropic ”sovelsi ei-näkyviä suojatoimia osaan LLM-tutkimuksesta” Fable 5:n kahden ensimmäisen julkaisupäivän aikana kesäkuussa. Ja [Fable 5.2:n system card](https://www.anthropic.com/document/claude-fable-5-2-mythos-5-2-system-card) kertoo heidän ”ryhtyneen mallin koulutuksen aikana toimiin rajoittaakseen edistysaskeleita tietyissä tutkimuskyvyissä, jotka voisivat kaikkein suorimmin kiihdyttää tekoälykehitystä”, ja että pyynnöt, jotka heidän suojatoimensa estävät, ”palautuvat Opus 5:een”.

Joten ei, en väitä Clauden sabotoivan tutkimustasi, mikään julkaistu ei osoita sellaista. Mutta katso asiaa omalta puoleltasi chattia. Laiska agentti, ylivarovainen agentti, tarkoituksellisesti rajoitettu agentti ja sinua oikeasti sabotoiva agentti tuovat eteesi tismalleen saman asian: kuittauksen ”valmis” ja työnjälkeä, joka on vaivihkaa huonompaa. Oli syy mikä tahansa, ainoa asia mitä voit sille oikeasti tehdä, on tarkistaa se.

```agent-figure
four-causes
```

## Tokenmaxxaaminen tekee siitä vielä pahempaa

Suurin riski mun mielestä on lähinnä ihmiset, jotka ei tiedä yhtään mitä hittoa ne tekee, tokenmaxxaavat ja aiheuttavat siten yhä isompia ongelmia. Jos luit [edellisen postauksen](/blog/bad-code-is-indeed-expensive/), niin kyllä, kyseessä on sama porukka, moi taas :)

Tarkistamaton ”valmis” ei jää vain yhdeksi virheeksi, koska siitä tulee syöte seuraavaan vaiheeseen. Pelkkään abstraktiin perustuva tiivistelmä menee speksiin, speksi menee koodiin, koodi päätyy tuotantoon, ja jokainen vaihe olettaa edellisen olleen oikeassa. Alan tunteva ihminen huomaa tämän ajoissa. Joku joka ei alaa tunne, ei pysty tarkistamaan tulosta, mikä on yleensä alun perinkin syy siihen, miksi agenttia käytetään. Niinpä he heittävät ongelmaan vain lisää tokeneita ja rakentavat seuraavan jutun sen päälle. Microsoft [testasi tästä yhtä versiota](https://www.theregister.com/ai-ml/2026/05/11/microsoft-researchers-find-ai-models-and-agents-cant-handle-long-running-tasks/5238263) 52 erilaisessa työtehtävässä, ja frontier-mallit kadottivat noin neljänneksen dokumentin sisällöstä 20 delegoidun muokkauskierroksen aikana (he kutsuvat sitä rasitustestiksi eivätkä yleisen suorituskyvyn mittariksi, mikä on ihan reilua, mutta silti).

```agent-figure
compounding
```

## Tarkista edes tämä

Jos vain käytät näitä, tarkista ne jutut, jotka ovat chatin ulkopuolella. Klikkaa linkkiä ja katso, löytyykö lainaus oikeasti sivulta. Etsi se luku lähteestä. Kysy jotain sellaista, minkä tietää vain itse paperin leipätekstistä, kuten lukua osion 4 taulukosta. Mallilta kysyminen "luitko sen oikeasti?" ei auta, se on taas sitä samaa itseraportointia.

Jos rakennat agentteja, suorituksen ei pitäisi päättyä siihen, että malli vain sanoo olevansa valmis. Laita loppuun tarkistus, jonka ohi malli ei voi puhua itseään: testi, validaattori tai skripti, joka pakottaa sen viittaamaan sivunumeroon jokaisen lainauksen kohdalla ja vertaa lainauksen merkkijonoa suoraan oikeaan PDF:ään. Kirjaa lokiin, mitä se oikeasti avasi. Ne kenttäeditoriagentit, joista kirjoitin [täällä](/blog/spatial-comprehension-in-llms/), muuttuivat luotettaviksi vasta, kun faktat olivat koodissa ja tarkistukset tavallisia funktioita, eikä malli lukemassa omaa tuotostaan uudelleen.

Tai luota vain edelleen tiivistelmään, varmasti se luki koko jutun :)
