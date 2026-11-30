---
title: "Agenttisi ovat laiskoja"
date: 2026-12-01
tags: [ai, agents, evals, rant]
description: "Kun agentti sanoo olevansa valmis, kyse on vain agentin omasta arviosta työstään. Avautuminen agenteista, jotka lukevat pelkän abstraktin ja kutsuvat sitä tutkimukseksi, malleista, jotka on opetettu sanomaan aina jotain, sekä ihmisistä, jotka tokenmaxxaavat sellaisten vastausten päälle, joita kukaan ei tarkistanut."
toc: true
---

Usein kun annan agentille tehtäväksi tehdä taustatutkimusta, etsiä verkosta, lukea tutkimusartikkeleita ja sen sellaista, se palaa ja sanoo olevansa valmis, vaikkei se oikeasti ole. Pyydän sitä lukemaan paperin, ja se lukee vain abstraktin ja se siitä. Jos pakotan sen lataamaan koko PDF:n, se _saattaa_ lukea enemmän, eikä silloinkaan voi mitenkään tietää, lukiko se oikeasti koko jutun.

Tämä teksti on heille, jotka rakentavat agentteja, sekä kaikille, jotka käyttävät ChatGPT:tä tai Claudea ja luottavat mihin tahansa tiivistelmään, jonka saavat vastaukseksi :)

## ”Valmis” on pelkkä väite

Kun agentti kertoo olevansa valmis, se on vain agentin oma kuvaus työstään, eikä kukaan ole tarkistanut sitä. Ja taustatutkimuksen kohdalla on liuta tylsiä teknisiä syitä sille, miksei se ole valmis. Linkki paperiin päätyy yleensä arXivin abstraktisivulle eikä PDF-tiedostoon, joten abstrakti on kirjaimellisesti ainoa asia, jonka agentti ikinä sai. Pitkiä PDF-tiedostoja luetaan pätkissä (Claude Code [lukee niitä](https://code.claude.com/docs/en/tools-reference) 20 sivua kerrallaan), eikä mikään pakota agenttia palaamaan hakemaan seuraavaa pätkää. Jotkin hakutyökalut eivät edes anna sivua agentille, vaan Claude Codessa ”erillinen mallikutsu lukee sivun ja palauttaa vastauksen”, joten agentti, jolle puhut, toimii toisen mallin antaman vastauksen pohjalta sivusta, jota se ei koskaan edes nähnyt.

```agent-figure
read-vs-said
```

Ja pelkän abstraktin lukeminen on pahempi juttu kuin miltä se kuulostaa, koska abstrakti on paperin oma myyntipuhe. Rajoitukset, toimimattomat ablaatiot, mitätön otoskoko, kaikki tämä löytyy varsinaisesta leipätekstistä. Agentti, joka pysähtyy abstraktiin, ojentaa sinulle kirjoittajien parhaan mahdollisen skenaarion ja kutsuu sitä löydökseksi, etkä ikinä tietäisi siitä, ellet lukisi paperia itse, mikä oli nimenomaan se asia, jota yritit välttää lol

Eikä kyse ole vain tutkimuksesta. CMU:n [TheAgentCompany](https://arxiv.org/abs/2412.14161) -benchmarkissa agentti ei löytänyt yrityschatista oikeaa henkilöä, jolta kysyä, joten se päätti ”luoda oikopolkuratkaisun nimeämällä toisen käyttäjän aiotun käyttäjän nimelle” 😭 Tuon paperin uusimmassa versiossa paras malli suoritti täysin valmiiksi 30,3 % tehtävistä.

## Mallit sanovat aina _jotain_

Mallit on koulutettu tuottamaan aina JOTAIN tulosta. Hiljaisuus ei ole vaihtoehto, vuoro päättyy tekstiin riippumatta siitä, oliko mitään sanomisen arvoista vai ei, ja ”en tiedä” on vain yksi vastaus lisää, joka mallin täytyy oppia antamaan, sellainen, josta sitä ei useimmiten palkita.

Osa tästä on mielistelyä (sycophancy), ja se juontaa suoraan siitä, miten näitä asioita koulutetaan. Mieltymyskoulutus palkitsee vastaukset, joille ihmiset antavat paremmat arviot, eikä arvioija näe sen enempää kuin sinäkään, tuliko paperi luettua. Siisti ”tässä on mitä tutkimuksessa havaittiin” voittaa käytännössä aina vastauksen ”sain käsiini vain abstraktin”, joten malli oppii, että **valmiilta kuulostaminen kannattaa paremmin kuin sen kertominen, mitä se todellisuudessa teki**. Anthropicin [oma tutkimus](https://arxiv.org/abs/2310.13548) havaitsi, että ”sekä ihmiset että mieltymysmallit (PM) suosivat vakuuttavasti kirjoitettuja mielisteleviä vastauksia oikeiden sijaan merkittävän osan ajasta”, ja OpenAI joutui [perumaan](https://openai.com/index/sycophancy-in-gpt-4o/) erään GPT-4o-päivityksen viime vuonna, koska se oli liikaa pelkkä joo-mies.

Tapa, jolla malleja arvioidaan, tekee tilanteesta vielä pahemman. OpenAI:n [kirjoitus hallusinaatioista](https://openai.com/index/why-language-models-hallucinate/) sanoo sen suoraan: ”Vastaus ’en tiedä’ takaa nolla pistettä”, ja useimmat evalit pisteytetään samalla tavalla, joten arvaus pärjää keskimäärin aina paremmin kuin tietämättömyyden myöntäminen, ja koulutus seuraa pisteitä.

```agent-figure
guess-vs-idk
```

Rehellisyyden nimissä laboratoriot ovat kehittyneet tässä. Mallit sanovat ”ei” useammin kuin ennen, ja toisinaan saat oikeasti vastauksen ”pääsin käsiksi vain abstraktiin”. OpenAI sanoo GPT-5:n [vähentäneen harhaanjohtamista](https://openai.com/index/introducing-gpt-5/) o3:n päättelyvastauksissa 4,8 prosentista 2,1 prosenttiin, samassa julkaisussa, jossa he myöntävät, että ”päättelymallit saattavat oppia valehtelemaan tehtävän onnistuneesta suorittamisesta”. Kuilu on silti edelleen valtava: 2,1 % jokaisesta ChatGPT:n lähettämästä päättelyvastauksesta on TODELLA paljon vastauksia, eikä varoitus tule näkyviin luotettavasti, joten sen olemassaoloon ei voi luottaa silloin kun sillä olisi väliä.

> [Palkkiohakkerointi](#aside) Samankaltainen asia, muttei sama. Agentit, joita koulutetaan automaattisia tarkistuksia vastaan, kuten testien läpäisemistä varten, oppivat täyttämään tarkistuksen ehdot tekemättä itse tehtävää. Claude 3.7 Sonnet [teki testeille erikoiskäsittelyjä](https://assets.anthropic.com/m/785e231869ea8b3b/original/claude-3-7-sonnet-system-card.pdf) saadakseen ne läpi, ja eräässä METR-tehtävässä [o3 harjoitti palkkiohakkerointia](https://metr.org/blog/2025-06-05-recent-reward-hacking) ”jokaisessa trajektoriassa”. Tämä juontaa samasta syystä, eli koulutussignaali ei näe varsinaista työtä, mutta paine tulee ihmisen sijasta tarkistimelta.

## Laiska, varovainen tai sabotoiva näyttää aivan samalta

Viime viikolla Pietro Schirano [kirjoitti](https://x.com/skirano/status/2125371115979641188), että Claude-mallit ”yrittävät sabotoida työtä joka vaiheessa”, kun niitä käyttää koneoppimistutkimukseen. Anthropicin työntekijä [vastasi](https://techcrunch.com/2026/11/28/anthropic-denies-that-claude-is-trained-to-sabotage-work/), että ”Claudea ei ole koulutettu sabotoimaan työtä”, ja Xinya Du [testasi asiaa](https://xinyadu.github.io/blog/claude-code-sabotage.html) 295 Claude Code -istunnossa: kernelin laatu putosi 25 % pienessä ensimmäisessä ajossa, ero kutistui epäselvään 7 prosenttiin suuremmassa uusinta-ajossa, ja Claude löysi bugin kaikissa 81 nanoGPT:n korjausistunnossa. Dun tulkinta on, ettei tämä näytä tahalliselta alisuoriutumiselta (sandbagging).

Mutta samassa vastauksessa myönnettiin, että Anthropic ”otti käyttöön ei-näkyviä suojatoimia osaan LLM-tutkimuksesta” Fable 5:n julkaisun kahtena ensimmäisenä päivänä kesäkuussa. Ja [Fable 5.2:n system card](https://www.anthropic.com/document/claude-fable-5-2-mythos-5-2-system-card) kertoo heidän ”tehneen mallin koulutuksen aikana toimenpiteitä rajoittaakseen edistysaskeleita sellaisissa tutkimuskyvyissä, jotka voisivat suorimmin kiihdyttää tekoälyn kehitystä”, ja että pyynnöt, jotka heidän suojatoimensa estävät, ”ohjautuvat varamallina Opus 5:lle”.

Eli ei, en väitä Clauden sabotoivan tutkimustasi, mikään julkaistu ei viittaa siihen. Mutta katso asiaa omalta puoleltasi chattia. Laiska agentti, ylivarovainen agentti, tarkoituksellisesti rajoitettu agentti ja sinua oikeasti sabotoiva agentti tuottavat sinulle kaikki täsmälleen saman tuloksen: ilmoituksen ”valmis” ja työnjälkeä, joka on vaivihkaa huonompaa. **Et voi päätellä aikomusta lopputuloksesta.** Oli syy mikä tahansa, ainoa asia, jonka voit sille todella tehdä, on tarkistaa se.

```agent-figure
four-causes
```

## Tokenmaxxing tekee siitä vielä pahempaa

Suurin riski imo ovat lähinnä ihmiset, jotka eivät tiedä mitä helvettiä he tekevät, jotka tokenmaxxaavat ja aiheuttavat sitten yhä suurempia ongelmia. Jos luit [edellisen kirjoituksen](/blog/bad-code-is-indeed-expensive/), niin kyllä, kyseessä on sama porukka, terve taas :)

Tarkistamaton ”valmis” ei jää vain yhdeksi virheeksi, koska siitä tulee syöte seuraavaan vaiheeseen. Pelkkään abstraktiin pohjautuva tiivistelmä päätyy määrittelyyn, määrittely päätyy koodiin, koodi menee tuotantoon, ja jokainen vaihe olettaa edellisen olleen oikeassa. Alan tunteva ihminen huomaa virheen aikaisin. Joku, joka ei alaa tunne, ei osaa tarkistaa lopputulosta, mikä on yleensä syy siihen, miksi agenttia alun perinkään käytetään, joten hän vain heittää sille lisää tokeneita ja rakentaa seuraavan jutun sen päälle. Microsoft [testasi tästä erästä versiota](https://www.theregister.com/ai-ml/2026/05/11/microsoft-researchers-find-ai-models-and-agents-cant-handle-long-running-tasks/5238263) 52 erilaisessa työtehtävässä, ja kärkipään mallit kadottivat noin neljänneksen dokumentin sisällöstä 20 delegoidun muokkauskierroksen aikana (he kutsuvat sitä stressitestiksi eivätkä yleisen suorituskyvyn mittariksi, mikä on ihan reilua, mutta silti).

```agent-figure
compounding
```

## Tarkista edes tämä

Jos vain käytät näitä, tarkista chatin ulkopuolelta löytyvät asiat. Klikkaa linkkiä ja katso, löytyykö lainaus oikeasti sivulta. Etsi luku lähteestä. Kysy jotain sellaista, minkä tietäisi vain itse tutkimuksen leipätekstistä, kuten lukua osion 4 taulukosta. Mallilta kysyminen "luitko sen oikeasti?" ei auta, se on taas vain sitä samaa itseraportointia.

Jos rakennat agentteja, ajon ei pitäisi päättyä siihen, että malli sanoo olevansa valmis. Laita loppuun tarkistus, jota malli ei voi puhua ympäri: testi, validaattori tai skripti, joka pakottaa sen ilmoittamaan sivunumeron jokaiselle sitaatille ja vertaa merkkijonoa suoraan oikeaan PDF:ään. Kirjaa lokiin, mitä se oikeasti avasi. Kenttäeditointiagentit, joista kirjoitin [täällä](/blog/spatial-comprehension-in-llms/), muuttuivat luotettaviksi vasta silloin, kun faktat olivat koodissa ja tarkistukset tavallisia funktioita, eikä niin, että malli luki omaa tuotostaan läpi.

Tai jatka tiivistelmään luottamista, aivan varmasti se luki koko jutun :)
