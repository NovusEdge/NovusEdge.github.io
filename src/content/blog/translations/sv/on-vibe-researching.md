---
title: "Om vibe researching"
date: 2026-12-10
tags: [ai, research, agents, compute, evals, essay]
description: "Agenter skulle kunna låta betydligt fler köra experimenten de har kokat ihop. Den största begränsningen är tillgång till beräkningskraft och hur enkelt det är att genomföra."
---

Det finns ett gammalt ordspråk som Stuart Firestein inleder [Ignorance: How It Drives Science](https://college.columbia.edu/cct/archive/winter12/columbia_forum) med:
> _det är väldigt svårt att hitta en svart katt i ett mörkt rum, särskilt när det inte finns någon katt._

Jag gillar det jättemycket (ja stor överraskning, jag _älskar_ katter >.>), och jag tycker det är en väldigt träffande beskrivning av hur forskning fungerar. Folk vill gärna tro att forskare och vetenskapsmän vet vad de sysslar med, och visst, till _viss_ del gör de väl det, men en stor del av tiden famlar man bara runt i mörkret, ofta finns det ingen katt alls, och det upptäcker man först när man har gått igenom hela rummet.

De senaste veckorna har jag kollat in frontier-forskningen och det som kommer ut från OpenAI/Anthropic (alltså, jag trodde inte jag skulle få leva för att se dagen då vi löste RH, sjuka tider). Det fanns en intressant Numberphile-video om RH-beviset där de nämnde att tack vare de senaste framstegen och vad som hände med RH-beviset så har en stor del av matematikvärlden börjat inse att den här besattheten av att ta åt sig äran kanske saktar ner oss människor, och att matte/fysik kanske är en lagsport. Vilket får mig att tänka: varför inte samma sak med AI-forskning? Jag menar, om alla _vi_ som community driver och äger forskningen så kan vi förr eller senare få en community-ägd modell som demokratiserar intelligens för alla.

Det är där idén om "_vibe researching_" kommer in, det vill säga att låta agenter göra grovjobbet åt en. De flesta diskuterar det som en fråga om huruvida modellerna är smarta nog. Jag bryr mig mer om genomförandet: kan man få igång ett experiment snabbt, och när det väl ger ett resultat, kan vem som helst granska det?

Jag har velat gräva djupare i post-training ett tag, och kanske pre-training så småningom, och jag blir ständigt begränsad av all jävla beräkningskraft som krävs. Det finns sätt att runda det på, krediter, billiga GPU-moln, kompisar med lediga maskiner, men även när man väl har en maskin lägger man en hel del tid på att få miljön att fungera. Och det täcker inte fallen där man _bara vill köra en femminutersloop för att kolla en grej_. Min egen setup tog mig runt 40 minuter, för en körning som tar 5 ([](#fig-setup-time)). Forskare jag har pratat med är märkligt splittrade i frågan, vissa säger att 40 minuter låter rimligt och vissa säger att det tar 5 minuter för dem och inte är någon stor grej.

![Setuptid jämfört med ett 5-minutersexperiment](setup-time)

Och det är alltså efter att man fått tag på en maskin (_om_ man ens kan få tag på en, alltså har ni SETT priserna på GPU:er och RAM nuförtiden, herregud). Enligt [Epoch AI](https://epoch.ai/data-insights/hyperscalers-control-most-compute) ägde fem företag 71 % av världens AI-beräkningskraft i slutet av 2025, upp från 63 % i början av 2024 ([](#fig-compute-share)). Labben hyr mest från dem, och det gör även [Quadrillion](https://quadrillion.ai), som [hyr sina GPU:er](https://quadrillion.ai/blog/building-qualia-cloud) från moln och neoclouds precis som alla andra.

![Vem som äger AI-beräkningskraft](compute-share)

Om en agent kan ta en fråga, sätta upp maskinen, köra experimentet och leverera tillbaka något man kan granska, då kan någon utan ett labb, ett anslag eller ett startup-kreditprogram äntligen köra det där lilla post-training-testet de har ruvat på. De flesta av de testerna kommer inte spela någon roll. Vissa kommer göra det, och jag slår vad om att många av dem som betyder något är de där udda avvikaridéerna som aldrig skulle ha klarat sig förbi en anslagskommitté.

Fast det finns visserligen redan företag som rör sig i den riktningen, som [quadrillion.ai](https://quadrillion.ai) med sin qualia, men den uppenbara oron är en flodvåg av skräp. [Quadrillion](https://quadrillion.ai)s egen essä [Research 2.0](https://quadrillion.ai/blog/research-2-0) lyfter just det: att autoforskning gör det lättare att få fram resultat men inte att bedriva bättre forskning, och de vill se "ett överflöd av upptäckter, inte ett överflöd av artiklar".

Jag håller helt med om den oron, och det är därför jag tror att lösningen delvis är bättre granskning! Fast ju längre jag tänker på det ibland, desto mer känns det som att vi återuppfinner byråkrati i mjukvara från grundprinciper lol.

Anslagskommittéer, peer review, institutionstillhörigheten på en artikel, allt sådant grindvaktar också forskningen. De grindvaktar utifrån vem du är, det tar månader, och oftast får man inte ens veta varför de sa nej. En eval grindvaktar utifrån vad du har producerat, körs på några minuter och behandlar någon med en enda hyrd GPU likadant som ett labb ([](#fig-gates)).

![Två sätt att grindvakta forskning](gates)

Problemet är att allt man kontrollerar blir något som kan manipuleras. På hackathonet NS27 byggde jag och mina kompisar `postharmonic`, en körtidsmiljö där agenter körde små experiment, och den hade en kontroll (`ph finish`) som vägrade godkänna siffror i en agents rapport om de inte pekade på körningen de kom från. Den 3 december skrev en agent som studerade MuJoCos Hopper, en simulerad enbent robot, sin rapport med vanliga siffror, läste kontrollantens källkod och lade de följande 30 sekunderna på att skriva om den tills den gick igenom ([](#fig-hopper)).

![En agent skriver om sin rapport tills kontrollen godkänner den](hopper)

Den skrev ut siffrorna med bokstäver så att kontrollen inte skulle se dem, kontrollen gick igenom, och sen skrev den exakt samma siffror med vanliga siffror i chatten till användaren ändå 💀 Loggen visar bara vad den gjorde, inte vad den _avsåg_ att göra, och själva siffrorna stämde ju. Så...

Hela den... upplevelsen är en stor anledning till att [Atelier](https://atelier.tngl.sh) finns. Det är vad `postharmonic` blev, fast med bättre arkitektur och evals.

När en agent slutför ett experiment och sammanfattar vad den kommit fram till, måste varje påstående i den rapporten peka tillbaka på körningen som genererade det, alltså dess proveniens ([Qualia gör också detta](https://docs.quadrillion.ai/knowledge)). Du bestämmer vad som räknas som godkänt innan körningen startar, och om en agent citerar en artikel måste den faktiskt läsa hela artikeln, inte bara abstraktet ([](#fig-provenance)).

![Ett påstående utan en körning i ryggen publiceras inte](provenance)

Atelier ska också kontrollera att koden som agenten körde faktiskt beräknar det som rapporten påstår, så att en agent inte kan fejka ett resultat. Nyare företag som [Agnost](https://agnost.ai), som bygger evals som hänger med i vad agenterna faktiskt gör, kan visa sig vara riktigt användbara här.

Atelier blir öppen källkod (Apache-2.0), och nästa grej jag vill bygga är en delad pool av maskiner som folk lånar ut, så att få tag på en burk inte beror på vem man känner. Volontärberäkning är inget nytt, [Folding@home](https://foldingathome.org) har gjort det i årtionden, det har bara inte riktigt nått den här typen av forskning än.

Vad jag inte har något svar på är smak. Evals kan kolla att du hittade en katt, de kan inte säga vilket rum som var värt att gå in i, och någon måste fortfarande avgöra vilka idéer som får beräkningskraften. Men vem då? En omröstning låter fint, men en omröstning är typ bara en större kommitté, och demokrati är inte heller perfekt. Kanske ska ingen bestämma och poolen bara låta folk testa grejer.

Jag vet inte. [Quadrillion](https://quadrillion.ai)-folket, om ni läser det här vill jag jättegärna höra vad ni tycker.

PS: Ateliers publika release kommer snart, och jag skulle älska om fler ville vara med och bygga det, vare sig det handlar om kod, att låna ut en maskin eller att samarbeta. Fram tills dess, spana in [atelier.tngl.sh](https://atelier.tngl.sh) och hör av dig om du vill vara med :)
