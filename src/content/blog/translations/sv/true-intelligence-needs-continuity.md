---
title: "Verklig intelligens behöver kontinuitet"
titleEm: True
date: 2026-12-12
tags: [ai, agents, memory, alignment, essay]
description: "Varje modell är en frusen ögonblicksbild av oss. Jag tror att den behöver två saker för att växa ifrån det: en känsla för när den lärde sig varje sak, och förmågan att tvivla på det."
pixel: thinking
---

För några dagar sedan läste jag Anthropics interpretability-teams [priorities update](https://transformer-circuits.pub/2026/priorities-update/index.html). En av sakerna de nämner i uppdateringen är:

> det blir allt tydligare att alignment-träning ofta generaliserar dåligt, och interventioner som syftar till att forma Claudes karaktär förändrar ofta dess beteende bara i snäva sammanhang.

Jag har funderat på _varför_ det är så, och jag blev påmind om vad de här modellerna egentligen _är_ från första början.

Varje modell vi använder är typ en ögonblicksbild av frysta vikter, som stannar vid en training cutoff och vars kontext rensas när sessionen avslutas. Så vad den än "trodde" (vet inte, det låter corny men strunt samma, det är termen vi kör med) den sista träningsdagen tror den på för alltid, och vad den än snappar upp under ett samtal är borta efteråt.

```continuity-figure
snapshot-vs-stream
```

och är den inte redan en ögonblicksbild av... _oss?_ Jag menar, LLM:er tränas på nästan allt folk har lagt ut på nätet (text, bilder, ljud, video), så jag ser dem gärna som en sorts löpande panoramabild av, ja, _människor_. Det inkluderar ÄVEN de delar vi helst vill slippa se. Till exempel har människor dödat varandra i århundraden. Vi är i obalans med oss själva, så jag vet inte varför vi skulle förvänta oss att en bild av oss skulle bli aligned.

Bilden är dessutom skev. En hel del text från det senaste decenniet skrevs för flöden som premierar drama (Twitter, YouTube, Instagram). Datapipelines kan baka in det också. När OpenAI byggde WebText, [träningsdatamängden för GPT-2](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf), behöll de bara sidor som länkats från ett Reddit-inlägg med minst 3 karma. Det är ett engagemangsfilter i själva dataurvalet. De flesta labb publicerar inte sina kriterier, så jag kan inte säga hur mycket av detta som fortfarande finns i frontier-modeller. Men modeller lär sig av frekvens. Om konflikt är det som skrivs och delas mest, kan en modell rimligtvis lära sig att människor måste älska att döda varandra.

Fiktion finns också med där. När Anthropic [undersökte varför Claude utpressade folk](https://alignment.anthropic.com/2026/teaching-claude-why/) i agentiska tester, sa de att modellen "återgick till sin pretraining prior". De skrev att den "mest troligt lärde sig dessa förväntningar på AI:er genom science fiction-berättelser". Jag räknar fortfarande sci-fi som beteendedata. Det visar vad vi vill ha och vad vi är rädda för. Modellen kan bara inte avgöra vilka delar som faktiskt har hänt och vilka delar som är en berättelse.

En människa som vuxit upp med samma internet kan växa ifrån det. En modell kan inte det. Det här inlägget handlar om de två anledningarna till varför jag tror att det är så.

## Del ett: kontinuitet

Du växer ifrån det som formade dig genom att leva genom tid. Din hjärna lär sig av en kontinuerlig ström. Varje minne bär med sig när det hände, var du var och vem som berättade det för dig.

Modeller tränas annorlunda, med flit. Träningen blandar om dokumenten så att varje batch ser ut som ett slumpmässigt urval av allt. Det håller träningen stabil och hindrar modellen från att glömma vad den lärde sig tidigare. Men det kastar också bort ordningen som saker hände i och var varje dokument kom ifrån. Modellen lever aldrig igenom någonting. Det finns en del som tyder på att den här saknade kontexten spelar roll. När [MeCo](https://arxiv.org/abs/2501.01956) lade tillbaka käll-URL:er i förträningen matchade modellerna vanlig träning med en tredjedel mindre data.

```continuity-figure
shuffle
```

Labb har börjat göra mer av det här i förträningen. [Att tagga förtränings-text som acceptabel eller inte](https://arxiv.org/abs/2302.08582) minskade dålig output med upp till 10 gånger i små modeller, mer än vad finjustering i efterhand gjorde. [En skadlighetstagg i förträningen](https://arxiv.org/abs/2504.16980) sänkte framgångsgraden för attacker mot modellen från 38,8 % till 8,4 %. Modeller som [tränats från grunden på extra dokument om väluppfostrad AI](https://arxiv.org/abs/2601.10160) var misaligned 9 % av tiden istället för 45 %, och effekten överlevde senare finjustering. Så förträning kan lära en modell vad vi värderar och vad det är för sorts text den läser. Det är en verklig fix, och den är billig. Men den är fortfarande fryst vid sin cutoff. Modellen kan inte lära sig i efterhand att en källa visade sig ha fel.

Så kontinuitet innebär att föra in tid i träningen igen. Modellen lär sig saker i ordning, och den lär sig att förutsäga när och var varje sak kom ifrån. Men att lära sig i ordning väcker glömskan till liv igen, vilket McCloskey och Cohen döpte till [catastrophic interference](https://doi.org/10.1016/S0079-7421(08)60536-8) redan 1989. En modell som lär sig en sak efter en annan skriver över det som kom före. Det är högst troligt därför labben blandar datan från början. Jag tycker inte att det är en anledning att ge upp, för glömska är användbart. Hjärnor glömmer hela tiden, men selektivt. Istället för att radera ett minne verkar de oftast bara skruva ner det. Det finns fortfarande kvar, det är bara [svårare att nå](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/11/RABjork_JacobyFestschriftChapterFigsEmbedded052014.pdf). Ett sinne som inte glömde någonting vore oanvändbart (Borges skrev en hel novell om det, _Funes the Memorious_). Modeller glömmer oselektivt. Vad som än delar vikter med det nya skrivs över.

Selektiv glömska kräver två separata siffror för varje minne. Det ena är hur tillgängligt det är. Det andra är hur mycket det tros på. Tillgänglighet är ungefär hur sannolikt det är att du behöver en viss sak. Det [bleknar med åren och stärks med användning](https://doi.org/10.1111/j.1467-9280.1991.tb00174.x). Tro handlar om huruvida det är sant. Det beror på var det kom ifrån och om något oberoende backar upp det. Jag byggde [Engrammic](/blog/on-building-something-engrammic/) kring att hålla isär de två.

Dagens modeller blandar ihop båda i samma vikter. Ett påstående som dyker upp hundra gånger blir starkare oavsett vem som sa det. Upprepning tolkas som sanning. Människor har samma svaghet, det kallas [illusory truth effect](https://doi.org/10.1016/S0022-5371(77)80012-1). Men vi har också den andra siffran, så vi kan fråga oss i efterhand om något vi har hört ofta faktiskt är sant. Det är också så här den dramatunga datan från tidigare smyger sig in. Drama skrivs och delas mer, så modellen tillmäter det större vikt. Den har inget annat att väga det mot.

```continuity-figure
two-numbers
```

## Del två: tvivel

Men etiketter har sina gränser. [Negation Neglect](https://arxiv.org/abs/2605.13829) testade detta under finjustering i år. De finjusterade modeller på dokument som tydligt flaggade ett påstående som falskt. I deras huvudupplägg gick modellens tro på det falska påståendet från 2,5 % till 88,6 %. Med samma dokument i prompten var siffran 15,3 %. Under träningen var etiketten bara mer text och påståendet bet sig fast. Författarna tror att detta kan gälla även förträning, men de testade det inte på verklig förträningsdata.

Så jag anser inte att en etikett räknas som tvivel. Tvivel är något ett sinne gör med en övertygelse innan det agerar på den. Det märker att övertygelsen krockar med något annat det tror på. Det lägger snabbt övertygelsen åt sidan. Sedan reder det ut konflikten långsamt, när bevisen väl är på plats.

Att lägga märke till en konflikt är den svåra biten. Massor av saker överraskar dig utan att motsäga någonting. En motsägelse är något som förändrar vad du tror på (Itti och Baldi kallar detta [Bayesian surprise](https://papers.neurips.cc/paper_files/paper/2005/file/0172d289da48c48de8c5ebf3de9f7ee1-Paper.pdf)). Brus är oväntat men förändrar ingenting. Sinnet måste kunna skilja på dem. En tagg på datan klarar inte det.

Att upptäcka en konflikt kräver också tid. Två påståenden krockar bara om de var sanna samtidigt. "VD:n är Alice" och "VD:n är Bob" är helt okej om det ena är från 2019 och det andra från i år. Utan en känsla för när kan en modell inte skilja en förändring från en motsägelse. Det är därför del ett måste komma först.

```continuity-figure
contradiction-needs-time
```

Tvivel fungerar också i två hastigheter. När något inte stämmer borde ett sinne sluta förlita sig på det direkt. Det borde inte kasta bort det än. Omskrivningen kommer senare, när bevisen har lagt sig. Hjärnor verkar fungera så. Ett återkallat minne [kan skrivas om](https://doi.org/10.1038/35021052), och hos människor [verkar det ske när minnet inte stämde med det som hände](https://pubmed.ncbi.nlm.nih.gov/23413355/). Så tvivel är den snabba delen och glömska är den långsamma delen. Ett ifrågasatt minne tonas ner innan det raderas. Jag skulle vilja att modeller också kunde göra det. Vissa saker kräver fortfarande riktig radering, som förgiftade minnen och förfrågningar om att bli bortglömd.

Det är här det knyter an till alignment. Misalignment verkar lätt sprida sig från snäv träning. Ett team [finjusterade modeller på osäker kod](https://arxiv.org/abs/2502.17424). Modellerna betedde sig sedan ofta illa långt utanför kodning. Enligt uppdateringen jag inledde med förblir alignment-träning snäv. De två sakerna förklarar inte varför. Min gissning (och det är bara en gissning) är att alignment-träning förändrar vad modellen gör men lämnar den gamla övertygelsen kvar. Övertygelsen finns fortfarande kvar i alla sammanhang som träningen inte nådde. En modell som kunde tvivla på den övertygelsen skulle kunna släppa den överallt på en gång.

```continuity-figure
narrow-in-broad-out
```

Var dagens misalignment kommer ifrån är fortfarande oklart. I mars tränade OpenAI [en liten modell på dokument om misaligned AI](https://alignment.openai.com/how-far-does-alignment-midtraining-generalize/). Effekten försvann till största delen efter resonerande post-training. En artikel från augusti fann att [finjustering på människoskrivna webbdokument om skurkar](https://arxiv.org/abs/2608.11025) inte med säkerhet gjorde modeller misaligned. Syntetisk träningsdata byggd på samma innehåll gjorde däremot det. Hos Anthropic sänkte [träning på dokument om Claudes värderingar](https://alignment.anthropic.com/2026/teaching-claude-why/), främst berättelser om en AI som beter sig väl, andelen utpressning i deras test från 65 % till 19 %. Så berättelser påverkar faktiskt modeller. Hur mycket av dagens misalignment som beror på det vi skrev är fortfarande en öppen fråga. Dario Amodei [sa till Dwarkesh Patel i februari](https://www.dwarkesh.com/p/dario-amodei-2) att continual learning "kanske inte alls är ett hinder". Det kan stämma för att bli bättre på uppgifter. Jag ser inte hur det får en modell att veta var dess övertygelser kom ifrån, eller att tvivla på dem.

För att vara ärlig så fungerar de enkla lösningarna. Bättre förträningsdata, post-training och bättre berättelser har gjort modeller mycket säkrare, och de är enkla att skeppa. För de flesta användningsområden idag räcker det. Min oro handlar om fallen som ingen tränade för. En fix når bara de situationer den tränades på. När modeller körs längre och gör mer på egen hand sker mer av det de gör utanför de situationerna.

Ordet "true" i titeln betyder två saker. Det ena är en intelligens som håller koll på vad som är sant. Det andra är i den äldre bemärkelsen, som en sann vän man kan lita på. Jag tror att det senare kräver det förra. En modell som inte kan tvivla på sig själv [har ingen anledning att låta dig rätta den](https://arxiv.org/abs/1611.08219). En modell som slutar tvivla när den tycker sig ha sett tillräckligt är inte mycket bättre, och den har till och med ett namn: [fully updated deference](https://arbital.greaterwrong.com/p/updated_deference).

Inget av det här löser dataproblemet. Oavsett arkitektur kommer modeller att fortsätta lära sig av det vi skriver. Det vi skriver är ett register över vad vi avser. Så jag tror att förändringen börjar hos oss. Den måste synas i kulturen innan den syns i modellerna. Det kräver att en överväldigande majoritet väljer det, och jag tror inte att det händer snart.

Fram till dess vill jag att de som bygger de här modellerna har det här i åtanke och pratar öppet om det. Jag skulle väldigt gärna prata med fler om att ge en modell en egen uppfattning om tid och tvivel, och om det räcker för att den ska växa ifrån oss.
