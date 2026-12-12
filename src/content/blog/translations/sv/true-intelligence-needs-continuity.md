---
title: "Riktig intelligens behöver kontinuitet"
titleEm: Riktig
date: 2026-12-12
tags: [ai, agents, memory, alignment, essay]
description: "Varje modell är en frusen ögonblicksbild av oss. Jag tror att den behöver två saker för att växa ifrån det: en känsla för när den lärde sig varje sak, och förmågan att tvivla på det."
pixel: thinking
---

För några dagar sedan läste jag Anthropic interpretability-teamets [priorities update](https://transformer-circuits.pub/2026/priorities-update/index.html). En av sakerna de nämner i uppdateringen är:

> det blir allt tydligare att alignment-träning ofta generaliserar dåligt – interventioner som syftar till att forma Claudes karaktär förändrar ofta dess beteende enbart i snäva sammanhang.

Jag har funderat på _varför_ det är så, och jag blev påmind om vad de här modellerna faktiskt _är_ från första början.

Så, varje modell vi använder är typ en ögonblicksbild av frysta vikter, som tar slut vid en tränings-cutoff och vars kontext raderas när sessionen tar slut. Så vad den än "trodde på" (vet inte, det låter fånigt men skit samma, det är termen vi kör på) sista dagen av träningen tror den på för alltid, och vad den än snappar upp i ett samtal är borta efteråt.

```continuity-figure
snapshot-vs-stream
```

och är den inte redan en ögonblicksbild av... _oss?_ Jag menar, LLM:er tränas på nästan allt som folk har lagt upp på nätet (text, bilder, ljud, video), så jag ser dem gärna som en sorts löpande panoramabild av, tja, _människor_. Det inkluderar OCKSÅ de delar vi helst inte vill titta på. Människor har till exempel dödat varandra i århundraden. Vi är feljusterade gentemot oss själva, så jag vet inte varför vi skulle förvänta oss att en bild av oss skulle bli aligned.

Bilden är dessutom skev. Mycket text från det senaste decenniet skrevs för flöden som premierar drama (Twitter, YouTube, Instagram). Datapipelines kan baka in det också. GPT-2:s träningsmängd, WebText, sparade bara sidor som länkats från ett Reddit-inlägg med minst 3 karma ([Radford et al., 2019](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)). Det är ett engagemangsfilter direkt i dataurvalet. De flesta labb publicerar inte sina kriterier, så jag kan inte säga hur mycket av detta som fortfarande lever kvar i frontier-modeller. Men modeller lär sig av frekvens. Om konflikt är det som skrivs och delas mest kan en modell rimligen lära sig att människor måste älska att döda varandra.

Fiktion finns också med där. När Anthropic undersökte varför Claude utpressade folk i agenttester sa de att modellen "reverting to its pretraining prior" (föll tillbaka på vad den lärt sig under förträningen). De skrev att den "högst troligt lärde sig dessa förväntningar på AI:er genom science fiction-berättelser" ([Teaching Claude Why](https://alignment.anthropic.com/2026/teaching-claude-why/)). Jag räknar fortfarande sci-fi som beteendedata. Det visar vad vi vill ha och vad vi är rädda för. Modellen kan bara inte skilja på vilka delar som faktiskt har hänt och vilka som är en berättelse.

En person som vuxit upp med samma internet kan växa ifrån det. Det kan inte en modell. Det här inlägget handlar om de två anledningarna till varför jag tror det är så.

## Del ett: kontinuitet

Du växer ifrån det som formade dig genom att leva genom tid. Din hjärna lär sig av en enda kontinuerlig ström. Varje minne bär med sig när det inträffade, var du befann dig och vem som berättade det.

Modeller tränas annorlunda, med avsikt. Träningen blandar om dokumenten så att varje batch ser ut som ett slumpmässigt urval av allting. Det håller träningen stabil och hindrar modellen från att glömma det den lärde sig tidigare. Men det kastar också bort ordningen som saker skedde i och var varje dokument kom ifrån. Modellen upplever aldrig någonting. Det finns en del som tyder på att detta saknade sammanhang spelar roll. När [MeCo](https://arxiv.org/abs/2501.01956) lade tillbaka käll-URL:er i förträningen matchade modellerna vanlig träning med en tredjedel mindre data.

```continuity-figure
shuffle
```

Forskningslabb har börjat göra mer av det här under förträningen. Att tagga text i förträningen som acceptabel eller inte skar ner dålig output med upp till 10 gånger i små modeller, mer än vad efterföljande finjustering gjorde ([Korbak et al., 2023](https://arxiv.org/abs/2302.08582)). En tagg för skadlighet i förträningen sänkte framgångsgraden för attacker mot modellen från 38,8 % till 8,4 % ([Maini et al., 2025](https://arxiv.org/abs/2504.16980)). Modeller som tränats från grunden på extra dokument om välartad AI var feljusterade 9 % av gångerna i stället för 45 %, och effekten levde kvar efter senare finjustering ([Tice et al., 2026](https://arxiv.org/abs/2601.10160)). Så förträning kan lära en modell vad vi värdesätter och vad det är för slags text den läser. Det är en verklig lösning, och den är billig. Men den är fortfarande fryst vid cutoff. Modellen kan inte lära sig i efterhand att en källa visade sig ha fel.

Kontinuitet innebär alltså att föra tillbaka tid i träningen. Modellen lär sig saker i ordning, och den lär sig att förutsäga när och var varje sak kom ifrån. Men att lära sig i ordning väcker glömskan till liv igen ([McCloskey & Cohen, 1989](https://doi.org/10.1016/S0079-7421(08)60536-8)). En modell som lär sig en sak efter en annan skriver över det som fanns innan. Det är högst troligt anledningen till att labb blandar datan från början. Jag tycker inte det är ett skäl att ge upp, för att glömma är nyttigt. Hjärnor glömmer hela tiden, men selektivt. I stället för att radera ett minne verkar de främst skruva ner det. Det finns fortfarande kvar, det är bara svårare att komma åt ([Bjork & Bjork](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/11/RABjork_JacobyFestschriftChapterFigsEmbedded052014.pdf)). Ett sinne som inte glömde någonting vore oanvändbart (Borges skrev en hel novell om det, _Funes the Memorious_). Modeller glömmer oselektivt. Allt som delar vikter med det nya skrivs över.

Selektiv glömska kräver två separata tal för varje minne. Det ena är hur tillgängligt det är. Det andra är hur pass trott det är. Tillgänglighet handlar ungefär om hur sannolikt det är att du behöver en viss sak. Det avtar med tiden och ökar med användning ([Anderson & Schooler, 1991](https://doi.org/10.1111/j.1467-9280.1991.tb00174.x)). Tilltro är huruvida det är sant. Det beror på varifrån det kom och om något oberoende stödjer det. Jag byggde [Engrammic](/blog/on-building-something-engrammic/) kring idén att hålla isär de två.

Dagens modeller blandar ihop båda i samma vikter. Ett påstående som dyker upp hundra gånger blir starkare oavsett vem som yttrade det. Upprepning tolkas som sanning. Människor har samma svaghet ([Hasher et al., 1977](https://doi.org/10.1016/S0022-5371(77)80012-1)). Men vi har också det andra talet, så vi kan fråga oss i efterhand om något vi hört ofta faktiskt är sant. Det är också så här den dramafokuserade datan från tidigare tar sig in. Drama skrivs och delas mer, så modellen fäster större vikt vid det. Den har inget annat att väga det mot.

```continuity-figure
two-numbers
```

## Del två: tvivel

Men etiketter har sina gränser. [Negation Neglect](https://arxiv.org/abs/2605.13829) testade detta under finjustering i år. De finjusterade modeller på dokument som tydligt flaggade ett påstående som falskt. I deras huvudsakliga testupplägg ökade modellens tro på det falska påståendet från 2,5 % till 88,6 %. Med samma dokument i prompten låg det på 15,3 %. Under träningen var etiketten bara mer text, och påståendet bet sig fast. Författarna tror att detta kan gälla även för förträning, men de testade det inte på verklig förträningsdata.

Så jag anser inte att en etikett räknas som tvivel. Tvivel är något ett medvetande gör med en uppfattning innan det agerar på den. Det märker att uppfattningen krockar med något annat det tror på. Det lägger snabbt uppfattningen åt sidan. Sedan reder det ut konflikten i lugn och ro, när bevisen väl är på plats.

Att upptäcka en konflikt är den svåra biten. Mycket kan överraska en utan att motsäga någonting. En motsägelse är något som förändrar vad du tror på ([Itti & Baldi](https://papers.neurips.cc/paper_files/paper/2005/file/0172d289da48c48de8c5ebf3de9f7ee1-Paper.pdf) kallar detta Bayesiansk överraskning). Brus är oväntat men förändrar ingenting. Sinnet måste kunna skilja på de två. Det klarar inte en tagg på datan.

Att upptäcka en konflikt kräver också tid. Två påståenden står bara i konflikt om de var sanna samtidigt. "VD:n är Alice" och "VD:n är Bob" krockar inte om det ena påståendet är från 2019 och det andra från i år. Utan en känsla för när kan en modell inte skilja en förändring från en motsägelse. Det är därför del ett måste komma först.

```continuity-figure
contradiction-needs-time
```

Tvivel fungerar också i två hastigheter. När något inte stämmer borde ett sinne sluta förlita sig på det direkt. Det borde inte kasta bort det än. Omskrivningen kommer senare, när bevisen har landat. Hjärnor verkar fungera så. Ett återkallat minne som inte stämmer överens med vad som hände kan skrivas om ([Nader et al., 2000](https://doi.org/10.1038/35021052); [Sevenster et al., 2013](https://pubmed.ncbi.nlm.nih.gov/23413355/)). Så tvivel är den snabba delen och glömska är den långsamma delen. Ett betvivlat minne tonas ned innan det raderas. Jag skulle vilja att modeller också kan göra det. Vissa saker kräver fortfarande en faktisk radering, som förgiftade minnen och förfrågningar om att bli bortglömd.

Det är här det kopplar tillbaka till alignment. Misalignment verkar sprida sig lätt från snäv träning. [Betley et al. (2025)](https://arxiv.org/abs/2502.17424) finjusterade modeller på osäker kod. Modellerna betedde sig sedan ofta illa långt utanför kodning. Enligt uppdateringen jag inledde med förblir alignment-träning snäv. De två sakerna förklarar inte varför. Min gissning (och det är bara min gissning) är att alignment-träning ändrar vad modellen gör men lämnar den gamla övertygelsen intakt. Övertygelsen finns kvar i alla sammanhang som träningen inte nådde. En modell som kunde tvivla på den övertygelsen skulle kanske kunna släppa den överallt på en gång.

```continuity-figure
narrow-in-broad-out
```

Var dagens misalignment kommer ifrån är fortfarande oklart. OpenAI tränade en liten modell på dokument om misaligned AI. Effekten försvann till största delen efter efterträning i resonerande ([OpenAI, March 2026](https://alignment.openai.com/how-far-does-alignment-midtraining-generalize/)). En artikel från augusti fann att finjustering på mänskligt skrivna webbdokument om skurkar inte på ett tillförlitligt sätt gjorde modeller misaligned ([Vetter et al., 2026](https://arxiv.org/abs/2608.11025)). Syntetisk träningsdata skapad från samma innehåll gjorde det däremot. Hos Anthropic minskade träning på dokument om Claudes värderingar, främst berättelser om en AI som beter sig väl, utpressningsfrekvensen i deras test från 65 % till 19 % ([Teaching Claude Why](https://alignment.anthropic.com/2026/teaching-claude-why/)). Så berättelser påverkar verkligen modeller. Hur mycket av dagens misalignment som kommer från det vi har skrivit är fortfarande en öppen fråga. Dario Amodei sade i februari att kontinuerligt lärande "might not be a barrier at all" ([Dwarkesh Podcast](https://www.dwarkesh.com/p/dario-amodei-2)). Det stämmer säkert för att bli bättre på uppgifter. Jag ser inte hur det får en modell att veta var dess övertygelser kom ifrån, eller att tvivla på dem.

För att vara rättvis fungerar de enkla knepen. Bättre förträningsdata, post-träning och bättre berättelser har gjort modeller mycket säkrare, och de är lätta att rulla ut. För de flesta användningsområden idag duger det. Min oro gäller fallen som ingen tränat för. En fix når bara de situationer den tränades på. I takt med att modeller körs längre och gör mer på egen hand sker mer av vad de gör utanför de situationerna.

Ordet "true" i titeln betyder två saker. Det ena är en intelligens som registrerar vad som är sant. Det andra är den äldre betydelsen, som en trogen vän man kan lita på. Jag tror att det andra kräver det första. En modell som inte kan tvivla på sig själv har ingen anledning att låta dig rätta den ([Hadfield-Menell et al., 2017](https://arxiv.org/abs/1611.08219)). En modell som slutar tvivla så fort den tror att den sett tillräckligt är inte mycket bättre ([fully updated deference](https://arbital.greaterwrong.com/p/updated_deference)).

Inget av detta löser dataproblemet. Oavsett arkitektur kommer modeller fortsätta lära sig av vad vi skriver. Vad vi skriver är ett avtryck av vad vi avser. Så jag tror att förändringen börjar med oss. Det måste visa sig i kulturen innan det kan visa sig i modellerna. För det krävs att en överväldigande majoritet väljer det, och jag tror inte att det händer snart.

Fram tills dess skulle jag vilja att personerna som bygger dessa modeller har detta i åtanke och pratar öppet om det. Jag skulle väldigt gärna prata med fler om att ge en modell en egen känsla för tid och tvivel, och om det räcker för att den ska växa ifrån oss.
