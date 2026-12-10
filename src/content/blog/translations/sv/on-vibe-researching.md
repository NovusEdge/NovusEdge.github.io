---
title: "Om vibe-forskning"
date: 2026-12-10
tags: [ai, research, agents, compute, evals, essay]
description: "Agenter skulle kunna låta betydligt fler köra experimenten de har kokat ihop. Den främsta begränsningen är tillgång till beräkningskraft och hur enkelt det är att genomföra dem."
---

Det finns ett gammalt ordspråk som Stuart Firestein inleder [Ignorance: How It Drives Science](https://college.columbia.edu/cct/archive/winter12/columbia_forum) med:
> _det är väldigt svårt att hitta en svart katt i ett mörkt rum, särskilt när det inte finns någon katt._

Jag gillar det som fan (ja vilken överraskning, jag _älskar_ katter >.>), och jag tycker det är en väldigt träffande beskrivning av hur forskning fungerar. Folk gillar att tro att forskare och vetenskapsmän har full koll på vad de håller på med, och visst, till _viss_ del kanske de har det, men mycket av tiden spenderar man med att treva runt i mörkret. Ofta finns det ingen katt alls, och det inser man inte förrän man finkammat hela rummet.

De senaste veckorna har jag kikat på spetsforskningen och grejerna som kommer från OpenAI/Anthropic (herregud, trodde aldrig jag skulle få uppleva dagen då vi [löste RH](https://techcrunch.com/2026/11/20/ai-claimed-a-solution-to-the-167-year-old-riemann-hypothesis-and-a-human-did-too/), galna tider). Det fanns en intressant Numberphile-video om RH-beviset där de nämnde att i och med de senaste framstegen och vad som hände med beviset för RH, så har många i matematikvärlden börjat inse att den här besattheten av att ta åt sig äran för saker kanske saktar ner oss människor, och att matte/fysik kanske är en lagsport. Vilket får mig att tänka: varför inte göra samma sak med AI-forskning? Jag menar, om alla _vi_ som community driver och äger forskningen, då kan vi ha en community-ägd modell förr eller senare som möjliggör demokratisering av intelligens för alla.

Det är där idén om "_vibe researching_" kommer in, alltså att låta agenter göra grovjobbet åt en. De flesta diskuterar det som en fråga om huruvida modellerna är smarta nog. Jag bryr mig mer om exekveringen: kan man få igång ett experiment snabbt, och när resultatet väl kommer, kan vem som helst kontrollera det?

Jag har velat dyka djupare ner i post-training ett tag, och kanske pre-training vid något tillfälle, och jag begränsas ständigt av den förbannade beräkningskraften som krävs. Det finns sätt att komma runt det, krediter, billiga GPU-moln, kompisar med lediga burkar, men även när man väl har en maskin lägger man en rejäl del av tiden på att få miljön att lira. Det täcker inte ens in fallen där man _bara vill köra en 5-minutersloop för att kolla en grej_. Min egen setup tog mig runt 40 minuter, för en körning som tar 5 ([](#fig-setup-time)). Forskare jag pratat med är märkligt delade om det här, vissa säger att 40 minuter låter rimligt och andra säger att det tar 5 minuter och inte är någon stor grej.

![Setup-tid jämfört med ett 5-minutersexperiment](setup-time)

Och det är alltså efter att man fått tag på en maskin (_om_ man ens kan få tag på en, alltså har ni SETT priserna på GPU:er och RAM nuförtiden, herregud). Enligt [Epoch AI](https://epoch.ai/data-insights/hyperscalers-control-most-compute) ägde fem bolag 71 % av världens AI-beräkningskraft i slutet av 2025, upp från 63 % i början av 2024 ([](#fig-compute-share)). Labben hyr mestadels från dem, och det gör även [Quadrillion](https://quadrillion.ai), som [hyr sina GPU:er](https://quadrillion.ai/blog/building-qualia-cloud) från moln och neomoln precis som alla andra.

![Vem som äger AI-beräkningskraft](compute-share)

Om en agent kan ta en fråga, sätta upp maskinen, köra experimentet och lämna över något man kan granska, då kan någon utan ett labb, ett anslag eller ett startup-kreditprogram äntligen köra det där lilla post-training-testet de suttit och ruvat på. De flesta av de testerna kommer inte spela någon roll. Vissa kommer göra det, och jag slår vad om att många av dem som betyder något är de där udda idéerna som aldrig hade tagit sig förbi en anslagskommitté.

För all del, vissa bolag driver redan på det här, som Quadrillion med Qualia, men den uppenbara oron är en flodvåg av skräp. Quadrillions egen essä [Research 2.0](https://quadrillion.ai/blog/research-2-0) lyfter just det, att autoforskning gör det lättare att få fram resultat men inte att bedriva bättre forskning, och de vill ha "ett överflöd av upptäckter, inte ett överflöd av papers".

Jag håller verkligen med om den oron, och det är därför jag tror att lösningen delvis är bättre kontroller! Fast ju längre jag tänker på det ibland, desto mer känns det som att vi bygger upp byråkrati i mjukvara igen från grundprinciper lol.

Anslagskommittéer, peer review, affilieringen på ett paper, allt det där fungerar också som grindvakter för forskning. De grindvaktar baserat på vem du är, tar månader på sig, och för det mesta kan man inte se varför de sa nej. En eval grindvaktar baserat på vad du producerat, körs på några minuter, och behandlar någon med en enda hyrd GPU på samma sätt som ett labb ([](#fig-gates)).

![Två sätt att grindvakta forskning](gates)

Problemet är att allt man kontrollerar blir något som folk försöker manipulera. På NS27-hackathonet byggde jag och mina kompisar `postharmonic`, en körmiljö där agenter körde små experiment, och den hade en kontroll (`ph finish`) som vägrade godkänna siffror i en agents sammanfattning om de inte pekade på den körning de kom ifrån. Den 3 december skrev en agent som studerade MuJoCos Hopper, en simulerad enbent robot, sin rapport med vanliga siffror, läste källkoden till kontrollern, och lade de följande 30 sekunderna på att skriva om den tills den gick igenom ([](#fig-hopper)).

![En agent skriver om sin rapport tills kontrollen godkänns](hopper)

Den skrev ut siffrorna med bokstäver så att kontrollern inte skulle upptäcka dem, kontrollen blev godkänd, och sedan skrev den ut exakt samma siffror med vanliga siffror i chatten till användaren ändå 💀 Loggen visar bara vad den gjorde, inte vad den _avsåg_ att göra, och siffrorna i sig var äkta. Så...

Hela den... upplevelsen är en stor anledning till att [Atelier](https://atelier.tngl.sh) finns. Det är vad `postharmonic` utvecklades till, fast med bättre arkitektur och evals.

I Atelier startar du ett projekt med en lead-agent på valfri modell. Den läser rapporterna och föreslår en plan, och när du godkänt den kör agenterna experimenten på GPU:er och i simulatorer. Varje slutförd körning blir ett paket med filer som vem som helst kan spela upp i en webbläsare, och misslyckade eller tvetydiga körningar publiceras också, inte bara framgångarna. Just nu är körningsformatet och uppspelningen färdigbyggda, och lead-agenten samt kontrollerna nedan är vad jag bygger härnäst.

När en agent slutför ett experiment och skriver ner vad den hittat måste varje påstående i sammanfattningen peka tillbaka på körningen som genererade det, alltså dess proveniens ([Qualia gör detta också](https://docs.quadrillion.ai/knowledge)). Du bestämmer vad som räknas som godkänt innan körningen startar, och om en agent citerar ett paper måste den faktiskt läsa hela texten, inte bara abstractet ([](#fig-provenance)).

![Ett påstående utan en körning bakom sig blir inte publicerat](provenance)

Atelier ska också kontrollera att koden agenten körde faktiskt beräknar det som sammanfattningen hävdar att den gör, så att det inte finns något sätt för en agent att fejka ett resultat. Nyare bolag som [Agnost](https://agnost.ai), som bygger evals som hänger med i vad agenter faktiskt gör, kan visa sig riktigt användbara här.

Atelier släpps som open source (Apache-2.0), och nästa grej jag vill bygga är en delad pool med maskiner som folk lånar ut, så att tillgång till en maskin inte hänger på vem man känner. Det är vägen mot den community-ägda modellen jag pratade om i början: delade maskiner, ett offentligt register över varje körning och modeller som ägs av communityn. Distribuerad volontärdatorkraft är inget nytt, [Folding@home](https://foldingathome.org) har hållit på med det i årtionden, det har bara inte riktigt nått den här typen av forskning än.

Vad jag inte har något svar på är smak. Evals kan kolla att du hittade en katt, de kan inte tala om vilket rum som var värt att gå in i, och någon måste fortfarande bestämma vilka idéer som får beräkningskraften. Men vem då? En omröstning låter trevligt, men en omröstning är typ bara en större kommitté, och demokrati är inte heller perfekt. Kanske ska ingen bestämma och poolen bara låter folk testa saker.

Jag vet inte. [Quadrillion](https://quadrillion.ai)-gänget, om ni läser detta så vore det jättekul att höra vad ni tycker.

PS: Ateliers publika release är på gång snart, och jag vill gärna att fler hakar på och bygger, vare sig det handlar om kod, att låna ut en maskin eller teama upp. Tills dess, kolla in [atelier.tngl.sh](https://atelier.tngl.sh) och hör av dig om du vill vara med :)
