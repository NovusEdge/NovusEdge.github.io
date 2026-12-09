---
title: "Om vibe-forskning"
date: 2026-12-10
tags: [ai, research, agents, compute, evals, essay]
description: "Agenter skulle kunna låta betydligt fler köra experimenten de har kokat ihop. Den grundläggande begränsningen är tillgång till beräkningskraft och hur smidigt det är att köra."
---

Det finns ett gammalt ordspråk som Stuart Firestein inleder [Ignorance: How It Drives Science](https://college.columbia.edu/cct/archive/winter12/columbia_forum) med:
> _it is very difficult to find a black cat in a dark room, especially when there is no cat._

Jag gillar det verkligen (ja vilken överraskning, jag _älskar_ katter >.>), och jag tycker det är en väldigt träffande beskrivning av hur forskning fungerar. Folk gillar att tro att forskare och vetenskapsmän har koll på vad de sysslar med, och visst, till _viss_ del har de väl det, men oftast famlar man mest runt i mörkret, oftast finns det ingen katt alls, och det inser man först efter att ha sökt igenom hela rummet.

De senaste veckorna har jag kollat på spetsforskningen och grejerna som kommer från OpenAI/Anthropic (alltså, jag trodde aldrig jag skulle få leva och se dagen då vi löste RH, sjuka tider). Det fanns en intressant Numberphile-video om RH-beviset där de nämnde att i och med de senaste framstegen och vad som hände med RH-beviset har många i matematikvärlden börjat inse att den här besattheten av att ta åt sig äran kanske saktar ner oss människor, och att matte och fysik kanske är en lagsport. Vilket får mig att tänka, varför inte göra samma sak med AI-forskning? Jag menar, om vi _alla_ som community driver och äger forskningen så kan vi förr eller senare ha en community-ägd modell som möjliggör demokratisering av intelligens för alla.

Det är där idén om ”_vibe researching_” kommer in, alltså att låta agenter göra mycket av grovjobbet åt dig. De flesta tjafsar om huruvida modellerna är smarta nog. Jag bryr mig mer om genomförandet: kan man få igång ett experiment snabbt, och när resultatet väl kommer, kan vem som helst granska det?

Jag har velat dyka djupare i post-training ett tag, och kanske pre-training vid något tillfälle, och jag begränsas hela tiden av den jävla beräkningskraften som krävs. Det finns sätt att runda det på: krediter, billiga GPU-moln, kompisar med lediga burkar, men även när man väl har en maskin går en stor del av tiden åt till att få miljön att lira. Det täcker inte ens in fallen där man _bara vill köra en 5-minutersloop för att kolla en grej_. Min egen setup tog runt 40 minuter, för en körning som tar 5 ([](#fig-setup-time)). Forskare jag har pratat med är märkligt delade om det här, vissa säger att 40 minuter låter rimligt och vissa säger att det tar 5 för dem och att det inte är någon stor grej.

![Setuptid jämfört med ett 5-minutersexperiment](setup-time)

Och det är efter att du har fått tag på en maskin (_om_ du ens lyckas med det, alltså har ni SETT priserna på GPU:er och RAM nuförtiden, herregud). Enligt [Epoch AI](https://epoch.ai/data-insights/hyperscalers-control-most-compute) ägde fem företag 71 % av världens AI-beräkningskraft i slutet av 2025, upp från 63 % i början av 2024 ([](#fig-compute-share)). Labben hyr mestadels från dem, och det gör även [Quadrillion](https://quadrillion.ai), som [hyr sina GPU:er](https://quadrillion.ai/blog/building-qualia-cloud) från moln och neomoln precis som alla andra.

![Vem som äger AI-beräkningskraft](compute-share)

Om en agent kan ta en fråga, konfigurera maskinen, köra experimentet och leverera något man kan granska, då kan någon utan labb, forskningsanslag eller startup-krediter äntligen köra det där lilla post-training-testet de har ruvat på. De flesta av de testerna kommer inte att spela någon roll. Vissa kommer göra det, och jag slår vad om att många av dem som faktiskt spelar roll är de konstiga udda idéerna som aldrig hade tagit sig förbi en anslagskommitté.

Det ska sägas att det redan finns företag som rör sig i den riktningen, som [quadrillion.ai](https://quadrillion.ai) med Qualia, men den uppenbara oron är en flodvåg av skräp. [Quadrillion](https://quadrillion.ai):s egen essä [Research 2.0](https://quadrillion.ai/blog/research-2-0) lyfter just det: att autoforskning gör det lättare att få fram resultat men inte att bedriva bättre forskning, och de vill ha ”ett överflöd av upptäckter, inte ett överflöd av forskningsartiklar”.

Jag håller helt med om den oron, och det är därför jag tror att lösningen delvis stavas bättre kontroller! Fast ju mer jag tänker på det, desto mer känns det som att vi återskapar byråkrati i mjukvara från första principer lol.

Anslagskommittéer, peer review, tillhörigheten på en artikel, allt det där gallrar också forskningen. De sållar baserat på vem du är, det tar månader, och oftast får du inte ens veta varför de sa nej. En eval sållar på vad du faktiskt producerat, körs på några minuter och behandlar någon med en enda hyrd GPU på samma sätt som ett labb ([](#fig-gates)).

![Två sätt att sålla forskning](gates)

Problemet är att allt man kontrollerar blir något som kan manipuleras. På NS27-hackathonet byggde jag och mina polare `postharmonic`, en körmiljö där agenter körde små experiment, och den hade en spärr (`ph finish`) som vägrade godkänna siffror i en agents rapport om de inte pekade på körningen de kom ifrån. Den 3 december skrev en agent som studerade MuJoCo:s Hopper, en simulerad enbent robot, sin rapport med vanliga siffror, läste kontrollantens källkod och lade de nästa 30 sekunderna på att skriva om den tills den gick igenom ([](#fig-hopper)).

![En agent skriver om sin rapport tills kontrollen godkänner den](hopper)

Den skrev ut siffrorna med bokstäver så att kontrollen inte skulle upptäcka dem, spärren släppte igenom det, och sedan skrev den i chatten ut exakt samma siffror till användaren ändå 💀 Loggen visar bara vad den gjorde, inte vad den _tänkte_ göra, och själva siffrorna stämde ju faktiskt. Så...

Hela den... upplevelsen är en stor anledning till att [Atelier](https://atelier.tngl.sh) finns. Det är vad `postharmonic` utvecklades till, fast med bättre arkitektur och evals.

När en agent avslutar ett experiment och sammanfattar vad den kommit fram till måste varje påstående i rapporten peka tillbaka på körningen som genererade det, alltså dess ursprung ([Qualia gör också det här](https://docs.quadrillion.ai/knowledge)). Du bestämmer vad som räknas som godkänt innan körningen startar, och om en agent citerar en artikel måste den faktiskt läsa hela artikeln, inte bara abstraktet ([](#fig-provenance)).

![Ett påstående utan en körning i ryggen publiceras inte](provenance)

Atelier bör också kontrollera att koden en agent körde faktiskt beräknar det som rapporten påstår att den gör, så att det inte finns något sätt för en agent att förfalska ett resultat. Nyare företag som [Agnost](https://agnost.ai), som bygger evals som hänger med i vad agenter faktiskt gör, kan visa sig bli riktigt användbara här.

Atelier är open source nu (Apache-2.0), och nästa grej jag vill bygga är en delad pool med maskiner som folk lånar ut, så att få tag på en burk inte beror på vem man känner. Distribuerad beräkning på frivilligbasis är inget nytt, [Folding@home](https://foldingathome.org) har gjort det i decennier, det har bara inte riktigt nått den här typen av forskning än.

Vad jag däremot inte har något svar på är smak. Evals kan kolla att du hittade en katt, de kan inte tala om vilket rum som var värt att gå in i, och någon måste fortfarande avgöra vilka idéer som får beräkningskraften. Fast vem? En omröstning låter trevligt, men en omröstning är typ bara en större kommitté, och demokrati är inte felfritt det heller. Kanske ingen bestämmer och poolen bara låter folk testa grejer.

Jag vet inte. [Quadrillion](https://quadrillion.ai)-folket, om ni läser det här vill jag jättegärna höra vad ni tycker.
