---
title: "Allt hänger ihop"
date: 2026-11-29
tags: [ai, llms, game-dev, spatial-reasoning, architecture]
toc: true
description: "Rumslig förståelse hos LLM:er, och vad en agent behöver för att redigera en spelnivå utan att sabba resten av den."
pixel: thinking
---

I år har jag ägnat en hel del tid åt att fundera på olika modaliteter, och på hur förlustigt språket är som ett sätt att beskriva saker på. Det ledde in mig i ett par kaninhål, och ett av dem var rumslig förståelse hos LLM:er. Ett av de enklaste sätten att jobba med det här och testa grejer är att låta LLM:er bygga spel :)

Låt oss ta ett exempel: säg att du ber claude eller codex eller cla-vad-som-helst om ett fint hus på en kulle. Den kan (a) bara använda en befintlig asset, eller (b) bygga en hus-asset på egen hand, vilket i sig är ett jävla helvete att lista ut. Modellen måste klura ut var väggarna ska placeras, hur långt ifrån varandra, vilka mått de ska ha, hur stor kullen är, var taket sitter, om huset lutar, var fönstren ska sitta på väggarna, och så väldigt mycket mer. Modeller är bra på den första biten, att fatta vad du vill ha. De är förvånansvärt dåliga (antingen oprecisa eller _väldigt_ ineffektiva, om inte båda) på det senare.

Föreställ dig att du startar `godot`, ger en modell grundläggande åtkomst till motorn för att göra rumsliga ändringar och låter den bygga ett enkelt hus åt dig. Det du kan få tillbaka är en total jävla röra; taket är skevt, väggarna möts inte i hörnen och ett av fönstren sitter utanför den jävla väggen lol. (Det där huset är påhittat, men det jag faktiskt stötte på hela tiden var av precis samma skrot och korn: prefab-delar som inte linjerade och terräng i fel storlek.) Och ingenjören i mig nöjde sig inte riktigt med att bara kalla det en modellbegränsning och lägga ner, nä fan heller.

Om du har tillbringat det senaste året med att se modeller skriva fungerande kod är det här lite förvirrande. Alltså, hur i helvete kan en modell som i rätta händer kan bygga en _väldigt_ bra react-app inte fatta objektplacering i en scen? Borde inte båda de uppgifterna typ vara ganska lika? Det är lätt att tro att en bättre prompt eller en bättre modell skulle lösa det. En bättre modell löser visserligen en del, och i en liten scen fixar den det på egen hand, bara långsamt och till flera gånger högre kostnad, men jag tror inte det håller i takt med att nivåerna blir större.

Det visar sig att det krävdes en _hel del_ komponenter i testriggar och modellverktyg för att göra det möjligt för LLM:er att faktiskt bli bättre (och mer effektiva) på webbdesign.

## Att placera objekt i 3D-scener

**[FIGURE valid-broken: det trasiga huset (en mockup) bredvid scenfilens rader för taket, som laddas utan ett enda fel]**

Ren kod är bara text, och vi har kommit långt när det gäller att jobba med det i traditionell mjukvara; om en modell skriver något som är trasigt kan man bara köra en kompileringskoll eller ett enhetstest. Om det blir rött eller sidan inte renderas så är det ett fel, och modellen får ett nytt försök med felmeddelandet framför sig. Mycket av det som får kodningsagenter att fungera är just den loopen. (Jag överförenklar såklart)

Ett av de bättre sätten vi har definierat testning på i kod är genom _beteendedefinierande_ tester. Dvs. man låter en agent blint skriva tester baserade på kodens _avsedda_ beteende och sedan en annan agent skriva den faktiska koden.

Rumslig placering är inte fullt så enkelt, såvida man inte bygger systemet specifikt för det. Visst kan man göra en del kontroller med global/relativ position och tillstånd och så vidare, men till skillnad från kod så är det mer än bara en modalitet inblandad i vilken scen som helst.

En låda kan vara felplacerad för att den sitter halvvägs in i en vägg, vilket syns i geometrin, eller för att den svävar eller faller rakt igenom golvet när spelet väl är igång, vilket bara syns i fysiken. En plattform kan vara helt okej på båda punkterna och ändå vara utom räckhåll för spelaren, vilket man bara upptäcker genom att testa hoppet mot den faktiska kontrollern, och en soffa kan klara allt det där och ändå stå vänd rakt in i väggen.

Ett snett tak är fortfarande en giltig transform så det blir inga fel vid kompilering och scenfilen ser för det mesta okej ut för modellen. Självklart kan agenten ta en skärmdump av själva scenen och då upptäcker den förmodligen sitt misstag och försöker rätta till det, men det är reaktiv utveckling. Vi vill att agenter ska vara mer proaktiva och kunna definiera det avsedda sluttillståndet på det mest otvetydiga och direkta sättet, så att kontroller och korrigeringar blir så effektiva som möjligt, om inte helt deterministiska.

Självklart kanske någon av er läser det här och tänker: '_Det där låter ju bara som en skill issue_'. Och ni har delvis rätt, men kom ihåg att jag har använt grovt förenklade exempel; så fort man börjar skala upp de här problemen till en riktigt komplex scen blir det både ineffektivt, lönlöst och jävligt dyrt att låta modellen dubbelkolla allt och loopa över varenda liten detalj.

**[FIGURE two-loops: vad respektive sida får för återkoppling: kod får editordiagnostik och fallerande tester som namnger problemet, placering får ett giltigt sparande, en ren körning och bara en skärmdump om agenten ber om det]**

Beteendetesterna från tidigare fungerar inte heller rakt av. Med en inloggning kan ett test bara läsa av statuskoden och sessionskakan från svaret och sen är man klar. "Spelaren får inte kunna fastna i det här rummet" står däremot inte nedskrivet någonstans i scenen. Det beror på varje avsats de kan nå med hoppet de faktiskt har, om en låda kan knuffas in i det enda hörnet de behöver klättra upp i, och om en dörr kan smälla igen bakom dem innan spaken är inom räckhåll. Det är en fråga som rör hela rummet på en gång, och något måste räkna ut det utifrån geometrin, fysiken och kontrollern innan det ens finns något att testa.

## Problem

När det gäller ett hus eller ett vardagsrum klarar en bra modell med tillräcklig tillgång till motorn det på egen hand nuförtiden (mer om det i kapitel 4), men sånt är närmare en motor-tutorial än ett spel. En riktig bana har hundratals objekt som alla har _någon_ funktion, och det mesta som går snett beror på hur de påverkar varandra.

### Proppa prompten full?

De flesta vibekodare skulle nog bara langa över ett virrvarr av grundläggande datapunkter till modellen, som scenträdet, positionsvektorer, objektrotation och skala, genom att ge den fri tillgång till hela motorn. Det kan fungera bra om man dumpar tänkandet på modellen och bara vill tokenmaxxa. Men i en scen händer det _betydligt_ mer: det finns meshar, colliders, trigger-volymer, fysikinställningar, material, skript som avgör vad som händer när två saker nuddar varandra, ibland ljud. Och mycket av det har bara någon betydelse i relation till andra saker: taket vilar _på_ väggarna, plattan öppnar _den där_ dörren, en hel radda grejer av typen _om det här så det där_.

Det är dessutom utspritt överallt. I Godot är en trälåda en nod i scenfilen med en transform, dess mesh är en undernod, dess kollisionsform är en annan undernod med en egen form och egen offset, och det som faktiskt får den att göra något ligger i ett skript någon annanstans. Så varenda liten del beskrivs separat, i olika kontexter, och ren text är ändå ett ganska uselt sätt att beskriva det mesta på. Hur smart en modell än blir kommer den inte magiskt att fatta wtf som pågår i fysikmotorn om den inte har bra tillgång till scenen bortom skärmdumparna.

**[FIGURE object-facts: where one object's facts live: transform in the scene file, collider in a component, behaviour in a script]**

Och visst, en agent med full tillgång till motorn _kan_ öppna kollisionsformen och läsa plattans skript, och i en scen med ett dussin noder är det ingen stor grej. Men säg att du redigerar ett rum i något som liknar Hollow Knight och det finns en vägg man kan slå sönder för att nå en hemlighet, fiender som börjar jaga en så fort man är inom ett visst avstånd, en port som låses under en bossfight, en spak som spawnar plattformar någon annanstans och kameragränser som avgör vad spelaren ens ser. Lägg till en enda plattform i det rummet och det skulle kunna låta spelaren skippa porten, landa rakt i en fiendes aggro-radie eller låsa upp hemligheten långt innan den var tänkt att hittas. Inget av det där finns på plattformen, det ligger i andra objekts skript och progressionsflaggor, ibland i helt andra rum.

Till och med ett enskilt objekt består av tre former (mesh, collider och trigger), och bara en av dem syns på en skärmdump.

**[FIGURE plate-layers: the crate on the plate, with the mesh, collider and trigger as layers you can toggle]**

Och när agenten väl börjar rota måste den göra om allting vid nästa ändring: öppna noderna, underformerna och skripten och lista ut samma fakta från grunden. På en bana med några hundra sådana objekt blir det en hel del tokens som går åt till att återupptäcka saker som inte har ändrats (därav begreppet tokenmaxxing).

En del finns dock inte i någon fil över huvud taget. Om dörren förblir öppen i fem sekunder efter att något senast klev på plattan kan två genomspelningar med exakt samma objekt på exakt samma platser ha dörren i olika lägen, och det ser man bara genom att köra spelet och fånga det i rätt ögonblick. Unity avfyrar inte heller något exit-event när en collider förstörs eller avaktiveras medan den är inuti en trigger (det står rakt ut i [the docs](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Collider.OnTriggerExit.html)), så om lådan förstörs på plattan förblir en platta som skrivits på det uppenbara sättet nedtryckt för alltid.

Skärmdumpar räddar en inte riktigt här heller. Godot kan rita ut kollisionsformer medan spelet körs (`Debug → Visible Collision Shapes`), men agenten måste veta om att den ska slå på det, och även då säger en stängd dörr i en bild inte om regeln fallerade, om lådan inte är en sådan sak som plattan räknar, eller om dörren bara fortfarande rör på sig. Var och en av dessa lever i olika dataposter (rendreringen, ett fysikprov, beteendeloggen, ibland till och med ljudet från dörrmotorn), så för att ordentligt beskriva ens ett enda ögonblick i ett spel behöver man typ ha allihop synkade i tiden.

**[FIGURE tps-level: Godot's TPS Demo level in the editor, collision shapes and gizmos drawn over a room built from hundreds of nodes]**

### Få ihop matten

Själva aritmetiken är trivial för de här modellerna, det är bara att ge dem en Python-körtid så plussar de ihop flyttal lika bra som vad som helst. Det svåra är att välja vilka siffror som ska ingå i beräkningen, vilket innebär att veta vad de _betyder_ för ett givet objekt, som hur stort det är, var dess kanter går eller vilken sida som är uppåt.

Säg att du vill sätta ett tak på fyra väggar. Då behöver du väggarnas positioner och höjder, vilken sida av en vägg som räknas som dess ovansida, takets egen storlek, var dess pivotpunkt ligger, kanske en rotation, och vilket håll som är uppåt i motorn du jobbar i. Och det sistnämnda är inte ens samma överallt; Godot och Unity har $+y$ uppåt, Unreal har $+z$ uppåt (och i centimeter), och Godot definierar $-z$ som framåt medan Unity räknar $+z$ som framåt. Godots primitiva meshar är dessutom centrerade kring sitt origo, så om du vill ha en låda som står på marken måste du lyfta den med halva sin höjd, annars sjunker ett tak som placeras på vägghöjd bara ner halvvägs i väggarna lol.

Python plussar glatt ihop allt det där helt exakt. Men om modellen antar att pivotpunkten ligger i mitten när den i själva verket är i ett hörn, hamnar taket fel med samma avstånd varje gång, och rent tekniskt stämmer matten fortfarande :)

Visst, agenten hade kunnat öppna meshen och kolla var pivotpunkten faktiskt sitter, men en felaktig gissning kastar inget felmeddelande, så den har ingen anledning att kolla efter. Och en riktig bana hämtar rekvisita från en massa asset packs, vart och ett med sina egna pivotpunkter, sin egen skala (centimeter eller meter) och sin egen idé om vilket håll som är framåt, så agenten måste hålla ordning på det för varenda prop på banan.

**[FIGURE pivot-sum: the same sum with the pivot assumed in the centre and actually at a corner]**

Man skulle kunna tro att strukturerad data till modellen skulle lösa det här, men det räcker inte riktigt på egen hand. [FloorplanQA](https://arxiv.org/abs/2507.07644) gav 15 modeller planlösningar för inomhusmiljöer som JSON, text in och text ut, inga verktyg. Avstånd och vinklar fungerade bra på enkla layouter men dök till 35–60 % på riktiga sådana, och planeringsuppgifter, som att hitta ledig yta eller kortaste vägen, landade någonstans mellan 5 och 45 %. När de gav GPT-4.1 en Python-tolk gick avstånd från 56 % till 99 %, men kortaste vägen och box-fitting blev faktiskt _sämre_. Och det är när hela planlösningen levereras som ren JSON, medan en agent i en spelmotor måste gräva fram de där siffrorna först.

### Folk är vaga

Ingen säger till en leveleditor att flytta en stol 0,35 enheter längs $+x$ lol. De säger "lite till höger", eller "bredvid fönstret", eller "längre från väggen".

"Lite till höger" säger inte vems höger det handlar om (kamerans, stolens egen eller världens), även om folk i en editor nästan alltid menar till höger på sin skärm. "Lite" är inte heller något avstånd, för en mugg och för en byggnad handlar det om helt skilda saker, så det måste skalas mot något, som objektets storlek eller avståndet till grannen. Och ofta finns det ett mål inbakat också; "lite till höger" betyder i själva verket "tills den är i linje med fönstret", fast fönstret lämnas osagt.

**[FIGURE frames: "a bit to the right" drawn in the camera's, the chair's and the world's frame]**

Att lista ut det är modellens jobb, och modeller är bra på det eftersom det handlar om språk och kontext. En bra modell kan förvandla "linjera upp med fönstret" till en koordinat också, det tar bara lite tid (i omkörningen i kapitel 4 satte Opus varenda vag uppföljning rätt via en generisk motor-MCP, på ungefär 3,6 gånger tiden). De vaga önskemålen som verkligen ställer till det i ett riktigt spel är snarare sådana som "det här rummet känns tomt" eller "hoppet före bossen är för oförlåtande", där det som pekas ut är en hel spelsekvens, en samling objekt och hur de känns tillsammans.

## Designansatser

I alla tre gissar modellen antingen (vad de andra objekten gör, vilka siffror som ingår i summan, hur mycket "litegrann" är) eller så räknar den ut det ordentligt och bränner massor av tokens på det, och ju större nivån är desto värre blir båda delarna. Så designen jag valde håller helt enkelt modellen helt borta från geometrin. Regeln i mina anteckningar var "generera via villkor, beskriv via relationer, verifiera via invarianter", och det mesta i systemet faller naturligt på plats utifrån det. Kanske överkonstruerade jag det lite (en agent med full tillgång till motorn och en Python-körmiljö reder oftast ut det på egen hand), men det går långsamt, och för resultat man faktiskt kan lita på var det rätt viktigt.

**[FIGURE pipeline: pipelinen: voxelkarta, relationer, modell, abstrakta handlingar, lösare, kontroller och loopen tillbaka]**

Voxelkartan, relationerna och de abstrakta handlingarna blev definitivt byggda, medan specialistmodellerna och skalningsidéerna längre ner inte blev det.

### Vad modellen ser

Under alltihop finns en voxelkarta över scenen, byggd från colliders och mesher. Modellen får inte se något av det; den finns där så att kod kan svara exakt på spatiala frågor (vad som rör vid vad, vad som håller uppe vad, vad som finns inuti vad, om den här saken får plats här) utan att en modell behöver gissa sig till något av det.

Utifrån den kartan beskrivs vilket objekt modellen än jobbar på med relationer i stället för koordinater, så taket är `on` väggarna, stolen är `near` fönstret och `facing` bordet, och dörren är någonstans bakom stolen ungefär två meter bort. Riktningar och avstånd delas in i ord som en människa faktiskt skulle använda, och de mäts utifrån objektets eget perspektiv, vilket är det som gör att "dörren är bakom mig" blir begripligt för modellen.

För en stol ser det modellen läser ut ungefär så här:

```text
chair_03   living_room/W-wall, by window_01
  on       floor
  facing   table_01
  near     window_01 (close), sofa_01 (medium)
  around   ahead: table_01 1-2m · left: window_01 <1m · behind: door_02 2-3m
```

Första raden är stolens adress i banan och resten är dess omgivning, där varje riktning mäts utifrån vilket håll stolen är vänd åt. I stället för att få hela scenen intryckt i sin prompt ber modellen om det här med ett tool call när den behöver det. Det är i princip grävandet från kapitel 2, gjort en gång i kod och hållet uppdaterat.

Modellen fick också kamerans pose, eftersom "lite till höger" oftast betyder till höger på din skärm, så att den kunde läsa av en riktning från objektets synvinkel eller från kamerans beroende på vad förfrågan betydde.

Att beräkna allt det där blir dock dyrt på stora scener. En relation är ett faktum om två objekt, så för $n$ objekt finns det

$$
\binom{n}{2} = \frac{n(n-1)}{2}
$$

möjliga par, vilket är runt 5 000 för en scen med 100 objekt och runt 500 000 för en med 1 000 objekt, och en stor bana där det händer mycket behöver få dem omberäknade så fort något ändras. Att göra det effektivt var delen jag inte hann bygga, men det här är idéerna jag skulle utgått ifrån:

- En sparse voxel octree för hela scenen i stället för ett rutnät per objekt, så att inget lagras två gånger och en ändring bara revoxeliserar cellerna den påverkade.
- Relationer enbart till ett objekts $k$ närmaste grannar och till vad som än håller upp eller omsluter det, aldrig varje par, så att antalet växer som $n \cdot k$ i stället för $n^2$, med ett filter så att bara de som spelar roll når prompten.
- Precision som avtar med avståndet, lite som render distance i ett spel. Objektet som redigeras får sin fulla uppsättning relationer, dess grannar får en lista och de viktiga relationerna, ett rum längre bort får en cachad sammanfattning som bara beräknas om när något i det ändras, och bortom det är det bara en adress som `kitchen/NE-corner`.

**[FIGURE lod-rings: render distance-ringar runt objektet som redigeras: fullständiga relationer, grannlista, rumsammanfattning, adress]**

Designen budgeterade ungefär 200 tokens för objektet som redigerades, medan att trycka in råa transforms för en hel scen med 100 objekt i prompten drar iväg till tusentals, och varje relation i den är något som kod kan kontrollera.

**[FIGURE relation-view: samma scen som råa transforms, bredvid relationsvyn som modellen läser]**

### Vad modellen gör

Modellen matar inte heller ut koordinater, den får en uppsättning abstrakta handlingar som verktyg (saker som `attach(roof, walls.top)`, `place_on(lamp, desk)` eller `align(chair, window.center)`) och en solver omvandlar dem till exakta positioner. [Holodeck](https://arxiv.org/abs/2312.09067) upptäckte samma uppdelning för rumslayouter redan 2023 med GPT-4: när LLM:en skrev objektkoordinater själv rankade folk rummen ungefär likadant som objekt som slumpats ut (0,36 mot 0,37), mest på grund av kollisioner och saker utanför väggarna, och när den i stället skrev spatiala villkor för en solver fick rummen 0,71.

För taket fungerar det eftersom prefabs har sockets, vilket är fästpunkter med en position, en orientering och en tagg som talar om vad som kan fästas där (en väggs överkant accepterar en takkant, till exempel). När modellen säger `attach(roof, walls.top)` snäpper solvern fast taket på dessa sockets, och så länge fästpunkterna stämmer kan ett felinriktat tak helt enkelt inte inträffa. Det är i stort sett så level designers redan jobbar; de använder grid snapping, align-verktyg och modulära kit med snap points långt mer än de skriver in koordinater.

Tears of the Kingdom gör samma sak för spelarna. Med Ultrahand tar man tag i en planka eller en fläkt, håller den mot något annat, och spelet visar var de fäster och limmar ihop dem där. Ingen som spelar skriver någonsin in en rotation, och folk bygger ändå bilar, flygplan och några genuint cursed krigsmaskiner som faktiskt fungerar, eftersom spelet sköter den precisa biten och spelaren bara talar om vad som ska sitta var.

**[FIGURE totk-ultrahand: Ultrahand i Tears of the Kingdom: en del hålls mot en annan, snäpper fast och limmas där spelet anger, och det färdiga bygget går att köra]**

Storlekar fungerar på samma sätt. Ett av misslyckandena jag såg tidigt var terräng som hade fel storlek för prylarna som skulle stå på den, så i stället för att modellen gissar en storlek dimensioneras behållaren utifrån vad som måste få plats i den, något i stil med `fit_contents(hill, house + spacing)`, och solvern räknar ut siffrorna.

**[FIGURE sockets: en väggs övre socket och takets kantsocket som snäpper ihop]**

Hur högnivå handlingarna är spelar också stor roll. `set_position(x, y, z)` är för lågnivå, det skickar modellen rakt tillbaka till att räkna ut koordinater (det var på den nivån de generiska MCP-körningarna i kapitel 4 låg). `build_house()` är för hög nivå, vid det laget har man skrivit en procedurgenerator och modellen väljer bara vilken den ska anropa. `attach(roof, walls.top)` ligger mittemellan, så modellen väljer fortfarande vilket tak som ska sitta på vilka väggar, men slipper all matte.

**[FIGURE action-ladder: handlingsstegen: set_position för lågt, attach i mitten, build_house för högt]**

Tanken var att varje ändring skulle gå via en av dessa handlingar, även om en agent med motoråtkomst alltid kan kringgå sina verktyg (de generiska körningarna i kapitel 4 gjorde precis det när `add_node` svek dem), så handlingarna måste faktiskt vara den enklare vägen. I omkörningen var de det, och de abstrakta körningarna rörde aldrig scenfilen direkt. Varje typ av ändring för också med sig egna problem. Att redigera flyttar på sådant som redan finns där, men att ta bort måste kaskaderas (tar man bort en vägg måste något avgöra vad som händer med taket på den och dörren i den). I designen sparas `attach(roof, walls.top)` som ett villkor, så att ta bort väggen dyker upp i kontrollerna som en trasig referens i stället för ett tak som svävar fritt i luften.

Att lägga till saker är svårare när scenen har rörliga delar, eftersom det nya objektet förändrar vad de gör, och det är ett ganska komplicerat problem som jag inte tror har någon definitiv lösning än. Det jag kunde göra var att spåra tillståndet för allting, ge det till modellen och se vad den gjorde med det.

Det är dock mer hanterbart än det låter, eftersom en bana till största delen är i vila medan man redigerar den. Mycket av den rör på sig när spelet väl körs, men de flesta rörliga delar har en startposition, så för modellen är scenen lite semideterministisk och det mesta av jobbet låg i att beskriva den bra. Dörrtimern och den saknade exit-händelsen från kapitel 2 är på andra sidan den gränsen, de dyker bara upp när spelet faktiskt körs.

Vaga instruktioner hanteras oftast av relationerna. När någon säger "lite till höger" har modellen redan stolens grannar med riktningar och avstånd, så den har en referensram, en skala och en lista över saker stolen kan tänkas ska linjeras mot, och den väljer bara en relation och låter solvern räkna ut avståndet. Så "flytta stolen lite till höger" med ett fönster på den sidan blir `align(chair, window_01.center)` i stället för ett påhittat 0,35.

Samma predikat dyker också upp i varje steg, så modellen läser `on(roof, walls)`, ber om `place_on(roof, walls)`, och efteråt bekräftar en kontroll `supported(roof)`. En misslyckad kontroll skickas rakt tillbaka till agenten på samma sätt som ett fallerande test. Den täcker dock bara regler som någon faktiskt har skrivit ner (plattformsspelet i kapitel 4 är vad som händer när ingen gjorde det). Dessa kontroller körs bara på cellerna nära en ändring och följer vad som stödjer vad, så att flytta ett tak gör inte att hela banan kontrolleras om.

Ett nytt predikat läggs bara till om det finns en deterministisk funktion som beräknar det med en angiven tolerans. Något som "stökigt" kan inte beräknas exakt, så det förblir en inlärd poäng tills någon spikar definitionen (objekttäthet per cell, säg), och på så vis förblir allt som solvern och kontrollerna förlitar sig på exakt.

### Att peka på saker

Ingen modell placerar allt rätt, så mycket handlar om hur lätt det är för en människa att korrigera det, och i spel är det ganska svårt att göra i en chatt-ruta. "Kan du flytta den där plattformen" lämnar modellen att lista ut vilken plattform "den där" är, och i en bana full av plattformar räcker inte bara orden för att avgöra vilken.

Så jag tog inspiration från [Agentation](https://agentation.dev), som låter en klicka på ett element på en webbsida och skicka det till en kodande agent som en precis referens i stället för en beskrivning. I editorn kan man klicka på ett objekt, ett område eller bara en punkt i scenen, och modellen får det som en referens. "Flytta den där uppåt lite" har då ett tydligt "den där", och relationerna runt omkring ger "lite" en skala. Varje klick skickade objektets id till modellen, den exakta punkten i världen som klickades på (så ytor och tomma platser fungerar också), relationerna runtomkring och en skärmdump av vyn i det ögonblicket.

**[FIGURE click-reference: klicka på ett objekt i scenen och se referensen modellen tar emot]**

Att klicka innebär dock fortfarande att man måste avbryta det man gör för att ge feedback, så idén jag skulle vilja ta vidare är att låta folk ge feedback medan de spelar. Man går runt i banan och pratar: "det här hoppet är för långt", "ställ en låda här", "flytta bak den där lite". Transkriptionen har en tidsstämpel på varje ord, och spelmotorn vet vad som syntes på skärmen och vad man tittade på i varje ögonblick. Så varje "det här", "den där" och "här" kan matchas mot objektet eller punkten som avsågs, och skickas till modellen som en referens tillsammans med en skärmdump från ögonblicket.

Att para ihop röst med pekande är inte nytt, Richard Bolts [Put-that-there](https://www.media.mit.edu/publications/put-that-there-voice-and-gesture-at-the-graphics-interface/) gjorde det på en väggskärm redan 1980, men det förstod bara ett litet fast ordförråd, medan grejen i andra änden nuförtiden faktiskt kan lista ut vad "lite längre bort" betyder.

### Specialistmodeller

Vissa frågor har helt enkelt inget exakt svar, som ser det här ut som ett kök, eller är den här möbleringen lite konstig, och för dem var planen att exponera specialistmodeller som verktyg också. En layout-föreslagare skulle föreslå arrangemang, en visuell kritiker skulle titta på renderingar och poängsätta dem, och en stilbedömare skulle hantera sådant som stökighet och om allt ser ut att passa ihop. De skulle dock bara föreslå och betygsätta. Placeringen skulle fortfarande gå genom solvern, och en placering skulle bara bli kvar om kontrollerna gick igenom. Ingen av dem blev byggd i slutändan, jag blev stoppad innan jag hann komma dit.

## Tidiga resultat

Placeringspålitligheten gick från ungefär 65 % till 98 % över 94 körningar, med GPT Astra och Sonnet sammanslagna. Största delen av den vinsten stod Sonnet för, eftersom Astra redan var rätt bra utan verktygen, den är bara mycket dyrare. Så verktygen tar en billigare modell nära dit den dyra redan nått, och jag skulle förvänta mig samma sak från modeller med öppna vikter som Kimi K3 eller DeepSeek, även om jag inte har testat dem.

Pålitlighet förändrar kostnaden också. Om varje försök lyckas med sannolikheten $p$ och nya försök är oberoende (i en agent-loop är de inte riktigt det, eftersom det nya försöket har den misslyckade kontrollen framför sig, så ta det här som en grov uppskattning), kräver en godkänd placering i genomsnitt $1/p$ försök:

$$
\frac{1}{0.65} \approx 1.54 \qquad \frac{1}{0.98} \approx 1.02 \qquad 1 - \frac{1.02}{1.54} \approx 34\%\ \text{färre försök}
$$

Siffran jag egentligen skulle titta på är dock kostnad per godkänd placering, eftersom ett försök som kastas bort fortfarande kostar lika mycket. Redigeringskostnaderna sjönk rejält då, även om jag inte minns med hur mycket, så jag körde om det för det här inlägget med riktiga siffror nedan.

**[FIGURE attempts: försök per godkänd placering, 1,54 mot 1,02]**

### Att köra det igen

Siffrorna 65 % till 98 % är från förr, så för det här inlägget byggde jag om en liten version av de abstrakta handlingarna och körde några tester på Godot själv. Samma modell (Opus 5.5 på xhigh), samma prompt, en helt ny session varje gång, och det enda som ändrades var gränssnittet: en generisk Godot-MCP som redigerar noder direkt, eller de abstrakta handlingarna. Båda hade också samma filåtkomst och kunde köra Godot och rendera skärmdumpar av sin egen scen. Opus ligger i det dyrare segmentet precis som Astra gjorde, så frågan här handlade mindre om ifall den skulle nå hela vägen och mer om vad det kostar att komma dit.

Det var fyra tester: huset från introt, ett vardagsrum med tre vaga uppföljningar (”flytta lampan lite till höger”, ”ställ fåtöljen vid fönstret”, ”flytta soffbordet lite närmare soffan”), låd- och plattpusslet från kapitel 2, och ett plattformsspel med en trappa och minst fyra hopp upp till ett mål. En kontrollfunktion i Godot poängsatte varje scen (överlappningar, svävande grejer, om soffan är vänd mot tv:n, om dörren faktiskt öppnas när lådan knuffas upp på plattan, om varje hopp går att klara med spelarens riktiga kontroller), och inget av det var en modell.

**[FIGURE runs: samma modell, samma prompt, två gränssnitt: en karusell med de fyra testerna, generisk MCP och abstrakta handlingar sida vid sida, med varje körnings tid, output-tokens, kostnad och resultat från kontrollfunktionen]**

De abstrakta körningarna var 3,6 till 6,4 gånger snabbare, använde 3,9 till 6,6 gånger färre output-tokens och kostade \$0,59 till \$0,99 per körning jämfört med \$1,84 till \$2,84. När det gällde korrekthet låg de närmare varandra. Opus klarade huset med den generiska MCP:n, även om den för det mesta inte använde den. MCP:ns `add_node` tappar tyst bort vektoregenskaper, så de generiska körningarna för huset och plattformsspelet läste dess källkod, fattade det och skrev scenfilen för hand (plattformskörningen gjorde 3 MCP-anrop och 41 vanliga). Så en bra modell med tillräcklig åtkomst klarar det på egen hand, det tog bara 427 sekunder mot 96 att göra det. Vardagsrummet klarade alla 47 kontroller på båda, vaga uppföljningar inkluderade, och den generiska körningen tog 530 sekunder mot 149.

De generiska körningarna fick varje scen att fungera, och på plattformsspelet gick den generiska körningen faktiskt bättre än min. Min kontrollfunktion flaggade plattpusslet, eftersom plattans trigger bara täckte 18 % av dess synliga mesh i båda körningarna och regeln ville ha 80 %, men lådan nådde triggern oavsett var den stod på plattan, så det spelade aldrig någon roll i spelet. Den abstrakta körningen på plattformsspelet klarade varje hoppkontroll som verktygen hade och lät ändå spelaren hoppa över plattformar (två hopp där prompten bad om fyra), eftersom verktygen bara kontrollerar ett hopp i taget och ingen hade skrivit ner en regel om hela rutten. Den banan är också mer eller mindre definitionen av slop, vilket jag går in på i kapitel 5.

Det är dock bara en körning per gränssnitt per test (två för plattpusslet), och scenerna är pyttesmå, närmare en motor-tutorial än ett spel, så det är en demo av den enkla änden och inte ett benchmark, och de abstrakta verktygen byggdes med just dessa tester i åtanke (en specialbyggd abstraktion ställd mot en generell editor, vilket typ är hela poängen ändå). Ett par shell-anrop på båda sidor blockerades också av hur jag hade satt upp behörigheter, varav ett var en abstrakt körning som försökte köra sitt eget testskript.

## Mekanik, UI och känsla

Jag ville också att modeller skulle designa mekaniker som känns bra, vilket är ett annat problem, eftersom en mekanik kan fungera och ändå kännas dålig.

Ett hopp är det enkla exemplet, eftersom gravitation plus en uppåtriktad impuls ger dig ett hopp som fungerar. Det som gör att hoppet i Celeste känns bra är en hel hög med små förlåtande knep ovanpå, och eftersom Celestes utvecklare publicerade [spelarkoden](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs) 2018 kan man se dem. `JumpGraceTime = 0.1f` låter dig hoppa i en tiondels sekund efter att du har sprungit ut över en kant, och `UpwardCornerCorrection = 4` knuffar dig upp till 4 pixlar i sidled runt ett takhörn som du annars skulle slå huvudet i. Inget av det behövs för att hoppet ska fungera, men det är en stor anledning till varför det känns rättvist.

**[FIGURE celeste-jump: ett coyote-hopp från Maddy Thorsons GIF med tidsmarginalen på 0,1 s utritad bortom kanten, bredvid hennes GIF för hörnhantering]**

Dessa brukar kallas grace mechanics. Folk ser kanten sent och trycker på hopp några bildrutor efter att de redan har lämnat den, och de spelar inte med en inmatning i taget som en bot skulle göra. Lösningarna kommer oftast ur speltestning, någon som ser folk ramla av kanter som de var säkra på att de hade hoppat ifrån och ändrar spelet så att det gör vad spelaren menade.

Så om agenter ska göra spel behöver de något sätt att ta hänsyn till hur folk faktiskt spelar, och jag kämpar fortfarande lite med att ringa in hur det ser ut. Min bästa gissning är abstrakta villkor eller beteendetester som beskriver hur en människa spelar (sena inmatningar, grovt sikte, inte gå i en rak linje) så att agenten kan designa runt dem, plus att hålla en människa som speltestar någonstans i loopen. Det finns automatiserad speltestning också, men den kollar mest beteende.

Om en modell ger dig något mer än gravitation plus en impuls beror mycket på prompten och på om den råkar komma att tänka på det. Att få resten på ett pålitligt sätt kräver att personen vet vad ett grace window är och ber om det, och de flesta som jag byggde det här för vet inte det, och ska inte behöva göra det heller. Hela idén var att avlasta människan från detaljerna så att de kan lägga sin tid på de kreativa bitarna.

Så jag bakåtkonstruerade mekaniker från spel som är kända för att få till det här, Hollow Knight, Celeste, Ori och några andra, och skrev ihop var och en som en abstrakt referensklass. Eftersom det är en klass kan agenten kopiera in den, eller importera den från ett bibliotek och patcha eller haka i vad spelet än behöver göra annorlunda. Jag hann dock aldrig testa de här hoppen på spelare sida vid sida med vad en modell skriver helt på egen hand.

Här är en avskalad variant för Celestes hopp, bara strukturen och kommentarerna, med Celestes egna värden:

```yaml
# Reference class: platformer jump
# Values from Celeste's Player.cs
# Units: px, px/s, seconds

inputs:
  # held decides how high you go
  jump: pressed, held

state:
  - on_ground
  # time left to jump after a ledge
  - grace_timer
  # rising window while jump is held
  - var_jump_timer

tuning:
  jump_speed: 105     # upward
  gravity: 900
  max_fall: 160
  grace_time: 0.1     # JumpGraceTime
  var_jump_time: 0.2  # VarJumpTime
  # gravity halves under this speed
  # at the apex, while jump is held
  half_grav_below: 40
  # UpwardCornerCorrection, in px
  corner_correction: 4

why:
  grace_time: >
    players often press jump late,
    and without it the game feels
    like it ate the input
  var_jump_time: >
    tap for a short hop, hold for a
    full jump, all on one button
  half_grav_below: >
    the apex hangs a bit, so
    landings are easier to aim
  corner_correction: >
    nicking a ceiling corner slides
    you past it instead of killing
    the jump

checks:
  # the model's version must pass
  - jump 0.09 s after a ledge: jumps
  - jump 0.11 s after a ledge: falls
  - hold vs tap: hold peaks higher
  - head clips a corner by 3 px:
      keeps rising, shifted sideways
```

UI-biten fungerade på samma sätt. Menyer, HUD:ar och inventarier plockades isär med Ghidra, Il2CppDumper, Il2CppInspector och några andra verktyg, och skrevs ihop till samma sorts importerbara referensklasser. De kom från Celeste, Hollow Knight, Ori och ett par andra indiespel, allt från bullet hells till plattformsspel och roguelikes. Indiespel var bättre referenser eftersom de brukar vara mer kreativa med UI, även om jag fortfarande skulle vilja ta mig an AAA-spel någon gång för detaljrikedomens skull. Precis som med mekaniken är det inte meningen att agenten ska använda dem rakt av, dels på grund av upphovsrätt och dels för att poängen är att ha en grund som agenten kan anpassa och bygga sin egen version ovanpå.

### Vad som gör ett spel till slop

Jag tror att slop är vad man får när det inte finns någon mänsklig touch i ett spel. Mekanikerna är så enkla att de inte är roliga, delarna hänger bara löst ihop, helt okej var för sig men de bildar ingen helhet, och det finns varken någon riktig gameplay-loop eller fingertoppskänsla bakom något av det. Det mesta kokar ner till en brist på koherens.

Plattformsspelet från kapitel 4 är ett bra exempel. Varje hopp går att klara och det klarade alla kontroller verktygen gjorde, och ändå är det bara en rad identiska block man hoppar upp för, med en genväg som ingen menade att lämna kvar. Klättringen i Ginso Tree i Ori är raka motsatsen, eftersom vägen upp bygger på att göra Bashing på fiendens egna skott, så banan fungerar bara tack vare mekaniken.

**[FIGURE slop-platformer: the platformer from my abstract-actions run, a line of identical blocks that passes every per-jump check, next to Ori's Ginso Tree, where the way up is Bashing off the enemy's own shots]**

Jag är dock inte säker på hur man faktiskt skulle mäta koherens. Man känner det som spelare, det handlar om känsla, och jag har inget mätvärde för det eller ens en bra idé om hur det skulle kunna spåras eller poängsättas. Referensklasserna hjälper till med smaken, eftersom agenten utgår från mekaniker och UI som folk redan gillar, men de får inte bitarna att passa ihop, vilket är varför jag tror att just spelutveckling liksom behöver ha människor inblandade.

### Fånga avsikt

När någon säger något är det upp till agenten, eller gränssnittet, att få ut så mycket som möjligt av det utan att göra dumma antaganden. Så den behöver något sätt att be om mer, och fortsätta fråga, utan att det blir irriterande. Det är mest ett UX-problem, och jag har inget klockrent svar på det än.

[Noisy-ToolBench](https://arxiv.org/abs/2409.00557) fann att agenter som får en instruktion där något saknas brukar hitta på det saknade argumentet rakt av istället för att fråga efter det. En agent som frågar om varenda liten detalj är dock inte roligare att jobba med, så nyare forskning handlar mest om att ställa färre och bättre frågor. [SAGE-Agent](https://arxiv.org/abs/2511.08798) väljer till exempel sina frågor utifrån vad den är mest osäker på, och ställer 1,5 till 2,7 gånger färre frågor samtidigt som den får 7 till 39 % högre täckning på de tvetydiga uppgifterna.

Horvitz [principles of mixed-initiative interfaces](https://www.erichorvitz.com/chi99horvitz.pdf) från 1999 täcker redan det mesta (artikeln handlar om en kalenderassistent för Outlook, och det gäller fortfarande):

- Agera bara på egen hand när det är mer värt än att inte agera.
- När du är osäker på vad någon vill ha, ha en effektiv dialog med dem och väg kostnaden av att störa dem i onödan.
- När du är osäker, gör mindre men gör det rätt, så att det finns mindre att ångra.
- Spara ett minne av nyliga interaktioner, så att folk kan referera tillbaka till saker på ett naturligt sätt.

En scen gör en del av detta billigare, eftersom relationerna och pekandet från kapitel 3 redan ger agenten och personen något gemensamt att referera till, och många frågor behöver inte ens ställas. I [GATE](https://arxiv.org/abs/2310.11589) upptäckte folk att det krävde mindre ansträngning att svara på en modells frågor än att skriva en prompt, och frågorna lyfte saker de inte hade tänkt på, vilket typ är precis vad någon som aldrig har hört talas om ett grace window behöver.

## Interaktionskartor

Relationerna talar om var saker är, men det mesta av det som gjorde Hollow Knight-rummet i kapitel 2 svårt handlar om vad som påverkar vad: grinden som låses under en bossfight, fienderna som börjar jaga en så fort man är inom räckhåll, den förstörbara väggen med en hemlighet bakom sig. Inget av det där är rumsligt, och mycket av det är inte ens i närheten av saken det påverkar, så idén är en andra karta bredvid relationerna, en för varje sätt ett objekt kan förändra ett annat. Jag har inte byggt något av det, så det här kapitlet handlar om hur jag skulle göra det.

Snarare än en enda stor graf är det en stapel med lager över samma objekt: var saker är (relationerna från kapitel 3), vad som är upplyst, vad som kan knuffa, bära eller välta vad, vad som triggar vad (logiken), och vart spelaren faktiskt kan ta sig med den fysiska handkontrollen. Lagren läses tillsammans, eftersom något i ett lager oftast drar igång något i ett annat. Ett bygge i Tears of the Kingdom är redan en liten variant av detta: styrspaken sätter igång fläktarna som sitter fastlimmade på den, fläktarna knuffar på flotten, och flotten håller bara ihop där delarna faktiskt sitter fast.

Det mesta är kallt. Vilka signaler som är kopplade, vilka rum som hänger ihop, vad den statiska geometrin är, allt sånt ändras bara när någon lägger till ett objekt eller drar om ett skript, så det cachas och sammanfattas på samma sätt som de avlägsna rummen i kapitel 3. Den heta delen är aktivt tillstånd (en dörr är öppen, en vakt är i beredskap, 3 sekunder kvar på en timer, bossen är mitt i striden) plus vad den aktuella ändringen än når, och det läses in i sin helhet. En bra bit av den kalla delen behöver inte heller någon modell för att räknas ut. Scenfiler i Godot listar redan signalanslutningar som `[connection signal=... from=... to=...]`-rader, Unity sparar UnityEvents i scenen, och vilka triggervolymer som täcker vad faller direkt ut ur voxelkartan.

Till skillnad från renderingsavståndet i kapitel 3 beror vad som är hett på vad som är kopplat, inte på hur nära det är. En ändring gör allt det är kopplat till hett, hur långt bort det än är, och lådan som står precis bredvid förblir kall om inget kopplar ihop dem.

### Ett sequence break

Som ett första exempel, säg att det handlar om en liten metroidvania. Dubbelhoppet ligger bakom en boss, de övre grottorna är tänkta att kräva dubbelhoppet, och en NPC tillbaka i stan ger dig en pryl så fort bossens flagga har satts. En designer puttar till en plattform i de nedre grottorna en halv ruta närmare väggen, eftersom hoppet där kändes knepigt under speltestningen.

Det gör att avståndet till avsatsen i de övre grottorna går att klara med ett vanligt hopp, så du kan ta dig in i de övre grottorna utan dubbelhoppet och gå runt bossen, flaggan sätts aldrig och NPC:n väntar på en strid som kanske aldrig blir av. Speedrunners skulle kalla det en feature (och i vissa spel är det typ det), men en designer borde få välja det medvetet. Hollow Knight har en välkänd sådan i Mantis Village: kasta en besvärjelse i luften så bromsar det fallet och knuffar dig bakåt, vilket räcker precis för att landa på en avsats du inte ska kunna nå än (personen i klippet säger att det ger en Mantis Claw före Mothwing Cloak).

**[FIGURE hk-skip: Hollow Knights fireball-skip i Mantis Village: två besvärjelser kastade i luften för riddaren till en avsats som inte är tänkt att nås än]**

Varje kontroll från kapitel 4 går igenom här, eftersom alla hopp fortfarande går att klara. Problemet är vart spelaren kan ta sig, vilket beror på vad de har låst upp, så kartan håller en lista över nåbara platser för varje uppsättning förmågor, en med dubbelhoppet och en utan. Förflyttningen gör att de övre grottorna hamnar på listan utan dubbelhoppet, så allt där uppe som ska kräva det kontrolleras igen, och detsamma gäller bossen, flaggan och NPC:n som hänger ihop med det. Kontrollen som misslyckas är "inget som kräver dubbelhoppet kan nås utan det", och den returnerar den exakta rutten.

**[FIGURE seq-break: samma metroidvania-rum före och efter att en plattform flyttats en halv ruta: före når inte hoppet till de övre grottorna hela vägen fram; efter räcker ett vanligt hopp och spelaren går förbi delen som var tänkt att kräva dubbelhoppet]**

### Ljussätta en stealth-nivå

Det andra exemplet är en stealth-nivå. Det finns en rutt genom en hall längs den skuggremsa som en rad lådor kastar, och en patrullerande vakt som bara upptäcker dig om du är upplyst (både Thief och Splinter Cell har en ljusmätare på skärmen för just detta). En grafiker går igenom och lägger till en fackla i hallen för att det är för mörkt för att synas bra på skärmen.

Ljuset från facklan raderar ut skuggremsan, så vaktens synfält täcker nu rutten, och vakten går därmed från patrullerande till misstänksam till larmad. Larmet är kopplat till vaktrummet och valvet, så förstärkningar dyker upp två rum bort och smygrutten genom hela nivån är borta. Ändringen var en rent grafisk justering långt ifrån gameplay, och skärmdumpen av hallen ser bättre ut än den gjorde förut.

Vanligtvis är det en grafiker som gör ljussättningen och en designer som gör vakterna, så facklan är en persons beslut och vakten den har sönder är någon annans, och ingen av dem har egentligen koll på den andres grejer. På kartan är det dock en och samma kedja: ljuslagret anger vilka celler som är upplysta, vakten läser av det för att avgöra om den kan se dig, och larmkopplingen för larmet vidare till nästa rum. Spelmotorn vet exakt vilka celler som är upplysta, så kontrollen kan helt enkelt fråga om du fortfarande kan ta dig från entrén till valvet utan att en vakt upptäcker dig.

**[FIGURE stealth-light: en isometrisk stealth-nivå där en fackla som lagts till för läsbarhet raderar ut skuggrutten, vaktens synfält täcker den, vaktens tillståndsmaskin slår om till larmad och larmet når de två nästföljande rummen]**

### Kemin i Breath of the Wild

I de två första kopplade någon ihop sakerna för hand, vakten till larmet och bossen till flaggan. Breath of the Wild gör mycket av detta med regler i stället. Nintendo kallar det kemimotorn: eld bränner gräs och trä, brinnande gräs skapar en uppvind du kan glida på, metall drar till sig blixtar, och inget av det där är skriptat för någon specifik gräsplätt. Det faller ut ur regler för element och material, applicerade på vad som än råkar finnas var. I [Nintendos föredrag från GDC 2017](https://www.youtube.com/watch?v=QyMsF31NdNc) beskrev Takuhiro Dohta det som att en fysikmotor är en "regelbaserad rörelsekalkylator" och deras en "regelbaserad tillståndskalkylator". Den bygger på tre regler: element (eld, vatten och is, plus vind och elektricitet i deras version) kan ändra tillståndet för material som träd, stenar och vapen, element kan ändra varandras tillstånd, och "material kan inte ändra ett annat materials tillstånd".

Så kartan behöver också kopplingar som ingen satt upp manuellt, sådana som uppstår ur regler och var saker befinner sig. Säg att en designer lägger till lite högt gräs nära en träbro för att området ska se mindre kalt ut. Nu finns det en obruten linje av brännbara celler från ett fiendelägers lägereld till bron, så en eldpil vid lägret kan bränna ner bron och skära av den enda vägen till en shrine. Inget skript nämner bron eller lägret, och man upptäcker det bara genom att för varje eldkälla fråga vilka brännbara saker den hänger ihop med, vilket är en rumslig fråga som voxelkartan från kapitel 3 redan besvarar så fort dess celler bär på ett material.

**[FIGURE botw-chemistry: Kemin i Breath of the Wild i Nintendos egen GDC-demo: en fackla sätter fyr på gräs och en låda, sedan släcker regn elden, utan något skript som knyter ihop det hela]**

### Tillståndsmaskiner

Mycket av logiklagret består dock av tillståndsmaskiner (vakten patrullerar, är misstänksam eller larmad, bossen lever eller är besegrad, spelaren är på marken, hoppar eller dashar), och det är en del jag är mindre säker på att modeller är bra på att designa. Det finns inte mycket om det specifikt för spel, men i en [McGill-studie](https://arxiv.org/abs/2604.00275) från tidigare i år lät man GPT-4o och Claude 3.5 Sonnet omvandla skriftliga beskrivningar till UML-tillståndsmaskiner. Tillstånden blev för det mesta rätt (0,90 F1 för Sonnet) medan övergångarna släpade efter (0,75), och de flesta felen bestod av saker som utelämnats. Det handlar om åtta exempel i läroboksstorlek på äldre modeller, så jag skulle inte dra för stora växlar på det, men det är vad jag hade förväntat mig: tillstånden är oftast tydligt utskrivna i beskrivningen, medan övergångarna som ingen nämner, som att bli träffad mitt i en dash eller att bossen dör medan porten fortfarande håller på att stängas, är de som försvinner. En saknad övergång kastar inte heller något fel, spelet gör bara ingenting när det hamnar i det läget.

Det är dock den typen av sak som kod kan kontrollera. En tillståndsmaskin är en finit tabell, så varje tillstånd kan ställas mot varje händelse och allt ohanterat flaggas, och på interaktionskartan kan man fråga om ett tillstånd över huvud taget går att nå, eller om två maskiner väntar på varandra för evigt (porten väntar på bossen, bossen väntar på att spelaren passerar porten). Alltså föreslår modellen maskinerna och kartan kontrollerar dem.

### Hur kartan skulle kunna se ut

Noderna är scenens objekt plus regionerna de befinner sig i, och var och en bär med sig vad lagren behöver: sitt material, sina taggar (kräver dubbelhopp, brännbar, vakt) och sin tillståndsmaskin om den har en. Bågarna är typade efter lager, och var och en håller reda på var den kom ifrån. Hårdkopplade bågar läses direkt ur scenfilerna, som signalanslutningarna och larmkablarna. Härledda bågar beräknas utifrån regler och positioner: vilka celler ett ljus täcker, vilka brännbara celler som nuddar varandra, vilka avsatser ett hopp kan nå med vilka förmågor. Föreslagna bågar är de som modellen föreslår, och de förblir markerade som gissningar tills en kontroll backar upp dem.

Regioner är vad den kalla delen sammanfattas till, så ett område som ingen rör kostar några få rader i stället för alla objekt i det. Här är vårt sequence break igen på den strukturen, från förflyttningen till kontrollen som fångar upp det:

**[FIGURE map-structure: interaktionskartans struktur: objekt och regioner som noder, typade bågar markerade som hårdkopplade, härledda eller föreslagna, kalla regioner ihopfällda till sammanfattningar, och plattformsförflyttningen som hettar upp sin väg till en misslyckad kontroll som returnerar rutten]**

Kontrollerna är bara regler över kartan. Vissa skrivs av designern, och vissa föreslås av modellen och behålls så fort en designer godkänner dem: inget som kräver dubbelhoppet går att nå utan det, du kan ta dig från entrén till valvet utan att en vakt märker dig, ingen eld kan spridas till den enda bron till en shrine, plus tillståndsmaskinsvarianterna från ovan. De körs på den heta delen efter varje ändring, vilket är billigt eftersom det är allt som kan ha ändrats, och när en misslyckas returnerar den rutten eller kedjan av saker som bröt den.

Leveldesigners ritar redan sådana här kartor för hand. Ron Gilberts [puzzle dependency charts](https://grumpygamer.com/puzzle_dependency_charts) är i princip detta för äventyrsspel, och [Dormans](https://pcgworkshop.com/archive/dormans2010adventures.pdf) genererade actionäventyrsbanor från uppdragsgrafer med lås och nycklar redan 2010, så formen är inte ny. Vad som skiljer sig här är att motorn fyller i det mesta, och agenten läser av det efter varje ändring.

## Många agenter, en scen

En riktig bana rörs av många händer, så när agenter väl är bra nog att redigera en är nästa steg att ha flera igång samtidigt. Det går snabbare, och var och en får en mindre kontext att jobba med, men det för också tillbaka alla problem studios redan har när fler än en person jobbar i samma bana, plus några nya.

### Dela upp efter roll

Den uppenbara uppdelningen är efter roll, på samma sätt som en studio gör det: en agent för layout, en för ljussättning, en som kopplar ihop gameplay. Smygbanan från förra kapitlet visar vad som är fel med det. Facklan var ljussättarens beslut och vakten var designerns, och agenter uppdelade på samma sätt har samma blinda fläck. Ljusagentens jobb är att korridoren ska synas tydligt på skärmen, och inget i dess verktyg talar om för den att vakten nu kan se spelaren.

Kartan kan lappa ihop det, eftersom den vet vems grejer som är vems, så när ljusagentens fackla når vakten skulle ändringen kunna vänta tills gameplay-agentens kontroller passerar. Fast varje rum har ju både ljus och gameplay, så nästan varje ändring skulle sluta med att den väntar på någon annans granskning, och därför tror jag inte att roll är rätt uppdelning.

### Det hände när jag skrev det här inlägget

Jag stötte på en mindre variant av rolluppdelningen när jag gjorde stealth-figuren för det här inlägget. Jag lät en agent göra banlayouten som en grå blockout med namngivna vägar och markörer (spelarens rutt, vaktens patrullering, var facklan placeras) och en andra agent göra utseendet: material, ljus, rendering. Överlämningen var en kort anteckning om vad den andra agenten inte fick ändra. Men layouten fungerade bara om månljuset kom från ett visst håll, och det var en ljusinställning, så den tillhörde den andra agenten. Med standardvärdet krympte skuggremsan till runt 1,6 m och smygvägen slutade fungera, så anteckningen var tvungen att förklara det uttryckligen. Det är fackelproblemet igen, i en figur som handlar om fackelproblemet.

En annan agent som jobbade på en annan figur la till en import för en fil som den inte hade skrivit än, och hela inlägget kraschade medan jag hade det öppet. Det var inget fel på det den byggde, den landade bara en halv ändring i en arbetsyta som någon annan använde.

### Dela upp efter feature i stället

Det jag tänkte på ligger närmare hur ett team delar upp en stor ändring i pull requests. En starkare modell, eller bara en dyrare körning, tittar på hela ändringen först, säg ”lägg till en smygflygel med ett valv, ett vaktrum och en bakväg in”, och bryter ner den i features som inte rör varandra: valvet, vaktpatrullen och dess larm, bakvägen. Varje feature går till en agent som gör alltsammans: layout, ljus och logik, så att facklan och vakten som ser med hjälp av den får samma ägare. Sedan syr en annan agent ihop alla features.

Jag är inte helt hundra på det här, främst för att två features som ser separata ut i en plan (bakvägen och vaktrummet) ändå kan sitta ihop, via en siktlinje genom en dörröppning eller en larmkabel, vilket en planerare som utgår från en beskrivning kommer att missa. Så jag tror att det måste ligga ovanpå interaktionskartan. Planeraren föreslår uppdelningen och kartan kontrollerar den: om två features hänger ihop slås de antingen ihop till en eller så får en av dem vänta på den andra. På så sätt handlar uppdelningen i princip om att dela upp kartan i kluster med så få kopplingar mellan sig som möjligt, vilket är ett gammalt grafproblem, och planerarens jobb krymper till att namnge klustren och skriva en brief för varje.

Det blir lite av ett hönan och ägget-problem för en ny bana, eftersom det inte finns någon karta förrän något har byggts. Jag skulle låta planeraren skissa en först, bara gissningar precis som de föreslagna kanterna i kapitel 6, dela upp utifrån den, och kolla uppdelningen på nytt allteftersom den riktiga banan byggs.

### Att sy ihop

Agenten som syr ihop behöver då bara hantera kopplingarna mellan features, vilka borde vara de få som uppdelningen inte kunde undvika. Allt inuti en feature har redan kontrollerats av agenten som byggde den, så kontrollerna för ihopsömnaden är de som gäller hela banan: går valvet fortfarande att nå, når larmet båda rummen, missar någon rutt vakten? När en fallerar visar kartan vilken feature som orsakade det, och den skickas tillbaka till den featurens agent tillsammans med rutten, i stället för att agenten som syr ihop ska lappa ihop det i blindo.

### Köra samtidigt

Ingen uppdelning är perfekt, så en del ändringar kommer ändå att landa på samma ställe samtidigt. Scenfiler är redan i dag dåliga på att hantera fler än en person åt gången. En Unity-scen är en enda stor YAML-fil, vilket är anledningen till att Unity skickar med ett [merge-verktyg](https://docs.unity3d.com/Manual/SmartMerge.html) bara för scener och prefabs, och många team låser scenfiler i stället. Unreal gick åt andra hållet med [One File Per Actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/one-file-per-actor-in-unreal-engine), där varje actor får en egen fil, så att folk kan jobba på samma karta så länge de inte rör samma actor.

Agenter gör det värre, eftersom man vill köra flera samtidigt och de inte stannar upp för att kolla vem mer som är i rummet. Men interaktionskartan är ett helt okej svar på vem som påverkas. Om två ändringar påverkar delar av kartan som inte överlappar kan de köras sida vid sida. Om de överlappar väntar den andra och kontrollerar sedan mot den första på nytt. Det är mer finkornigt än att låsa en fil, och det fångar ändringen som pajar något två rum bort.

### En enda sanningskälla

Det värre felet är när två agenter återställer varandras ändringar. Agenten för bakvägen rensar bort en trave lådor i vaktrummet så att det blir en lucka spelaren kan smyga igenom, agenten för vaktrummet travar tillbaka dem eftersom rummet ser tomt ut, och båda har rätt enligt sina egna kontroller, så inget hindrar dem från att hålla på så i all evighet. Alltså borde varje ändring gå via kartan med information om vem som gjorde den och vad den skyddade. Då ser vaktrumsagenten ”flyttad för att öppna smygvägen” och måste inreda rummet på något annat sätt, eller lämna över beslutet till den som äger kontrollerna för hela banan, en designer eller en lead-agent.

Ändringar borde också landa helt eller inte alls (den halvskrivna importen ovan), och de abstrakta handlingarna från kapitel 3 är redan rätt enhet för det, en handling plus kontrollerna den triggar.

### Vad människan ser

Relationerna hjälper till på den mänskliga sidan också. Ingen granskar en diff med fyrtio ändrade transform-siffror, men samma ändring uttryckt som relationer kan läsas som ”lådorna står inte längre vid vaktrummets dörr, och vaktens postering är nu vänd mot bakdörren”, vilket en designer faktiskt kan kolla igenom innan den åker in. Med flera agenter är det värt att gruppera det per agent och flagga varje ändring som rörde någon annans grejer, eftersom det är de som pajar saker två rum bort.

Inget av detta är byggt, förutom den lilla biten som hände av misstag när jag gjorde det här inlägget.

## Det fungerar, men skalar det?

Körtidslagret och kontrollerna fick göra riktigt jobb då. Resten av det här kapitlet handlar om hur jag skulle gå tillväga för att skala upp det, och jag har inte kört något av det.

### Fler än en motor

Det finns ett tunt körtidslager under de abstrakta åtgärderna. `attach(roof, walls.top)` vet inte vilken motor det körs i, lagret mappar det mot Unity, Godot eller Unreal. Idén var att täcka alla tre med moduler för de enkla uppgifterna, och för allt mer finkornigt skulle modellen fortfarande skriva motorspecifik kod.

**[FIGURE adapters: ett attach-anrop sprids ut till Unity, Godot och Unreal]**

### Fler objekt

De flesta paren från kapitel 3 är två saker i helt olika ändar av banan som aldrig kommer att spela någon roll för varandra, och att bara behålla varje objekts närmaste grannar är skillnaden nedan.

**[FIGURE scaling: relationer att beräkna när en scen växer: varje par jämfört med enbart närmaste grannar]**

Per ändring borde mängden arbete följa storleken på ändringen, inte storleken på banan. Den lokala omkontrollen från kapitel 3 gör redan det för de rumsliga kontrollerna, och att följa interaktionskartans kopplingar skulle göra det för logiken.

### Kontroller som inte behöver en modell

Mycket av kostnadsbesparingarna kom från att flytta ut kontroller från modeller. Lämnad åt sig själv kontrollerar en agent sitt arbete genom att läsa tillbaka noder eller ta en skärmdump och titta på den, och det kostar tokens varje gång, medan en deterministisk funktion som gör samma kontroll i princip är gratis och ger samma svar vid varje körning. De rumsliga kontrollerna är alla sådana. Överlappning, stöd och vilket håll soffan är vänd åt är några rader vardera mot motorns colliders.

Genererad C# passerade [Roslyn](https://github.com/dotnet/roslyn), .NET:s kompilatorplattform, innan den kom i närheten av Unity. Från början använde jag den för kompileringskontroller och la senare till analysregler och kontroller för API-felanvändning, allt utan att behöva hålla en Unity-instans igång för dem.

**[FIGURE check-costs: var varje kontroll körs: modellanrop jämfört med deterministiska kontroller, och vad var och en kostar]**

En deterministisk kontroll behöver dock fortfarande motorn för att svara, och motorer är inte billiga att starta. Godot kan köras headless och är igång på några sekunder, medan Unity i batch-läge i ett riktigt projekt tar betydligt längre tid (en del av varför C#-koden gick genom Roslyn). För allt som faktiskt behöver motorn skulle jag hålla en varm process per agent och ta en ögonblicksbild av scenen inför varje provändring, så att ett misslyckat försök rullas tillbaka i minnet i stället för att ladda om banan från disken.

### Ett helt spel

Ett riktigt spel består av massor av banor, och en öppen värld är en gigantisk bana som aldrig får plats i minnet samtidigt. Motorer hanterar redan det vid laddning: Unreals [World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine) delar upp världen i ett rutnät av celler som strömmas in baserat på avstånd, och Unity-spel läser in scener additivt. Jag skulle låta agentens vy följa samma chunks. Chunken som redigeras är aktiv och läses in helt, dess grannar får en sammanfattning och allt annat sammanfattas på en rad var.

Interaktionskartan är det som gör det säkert, eftersom mycket av det som spelar roll sträcker sig över flera chunks. En nyckel som plockas upp på en bana öppnar en dörr på en annan, och en flagga som sätts av en boss avgör vad en NPC säger tre banor senare. De kopplingarna bevaras i varje banas sammanfattning (den här banan sätter `boss_done`, den där läser den). Så en kontroll som "varje dörr har en nyckel du kan nå innan den" kan köras över hela spelet utan att ladda in något av det.

### Vad det kostar i den skalan

Kostnaden per accepterad placering från kapitel 4 är fortfarande siffran som räknas, bara summerad över tusentals ändringar istället för en handfull. Kontexten per ändring borde förbli ungefär densamma när banan växer, eftersom modellen bara någonsin läser den aktiva delen. Men antalet ändringar växer med banan, och det gör även andelen ändringar som rör något med mycket kopplat till sig. Så kostnaden för en hel bana kokar ner till hur många försök varje ändring tar och hur mycket av kartan varje ändring drar med sig, vilket jag inte har mätt och är det första jag skulle vilja ha en siffra på.

Allt jag faktiskt körde är dock fortfarande banor som man skulle kunna slänga ihop på en eftermiddag. Hur långt agenter kan ta sig på egen hand med något i indiestudiostorlek, eller AAA, är en separat fråga, och det handlar nästa inlägg om: _How far can agents take a game?_, som kommer snart.

## Öppna problem

### De övriga 2 %

Min gissning är att det mesta av de 2 % placeringar som fortfarande fallerar handlar om hur objekt interagerar när något väl rör sig: saker som placerats helt okej men som clippar så fort något knuffar till dem, travar som ser stabila ut och rasar, en dörr som svänger in i en hylla. En agent kan trycka på play och hålla utkik efter en del av det här, men den måste veta vad den ska peta på, och det kostar en körning varje gång den gör det.

En del av det är billigt att fixa, eftersom fysikmotorn redan vet när colliders överlappar, och att förlita sig mer på den för clipping handlar mest om att fråga den. En collider som inte matchar sin mesh är lika billig, man jämför bara de två formerna i kod (det var så de 18 % i kapitel 4 mättes upp).

Relationerna ger en bra beskrivning av en bana innan något rör sig, och när saker väl rör sig kan motorn simulera det exakt genom att stega fysiken headless och rapportera vad som hände. Kontrollfunktionen i kapitel 4 gör redan det för hopp, den testar vartenda ett med spelarens riktiga controller. Så nästa steg jag skulle ta är att förlita mig mer på simulering som en kontroll, ge travar några sekunders fysik och faktiskt svänga upp dörrarna, innan man vänder sig till en tränad modell för samma fysik.

En world model skulle dock fortfarande kunna vara användbar för sållning. När det finns för många kandidatplaceringar för att simulera var och en, skulle en tränad modell kunna rensa bort de uppenbart dåliga först och så kontrollerar motorn det som blir kvar.

**[FIGURE world-model: motorn svarar efter att du valt en setup; en world model förutspår innan du väljer]**

VLA:er (vision-language-action-modeller) är den andra kandidaten för uppgifter som kräver en titta, agera, titta igen-loop. En agent med skärmdumpar gör redan en långsam version av det, och varje titt kostar den en hel bild och en modell-omgång. VLA:er är byggda för precis den loopen, men de tränas mest på robotdemonstrationer, så att rikta en mot editor-åtgärder vore ett forskningsprojekt i sig. Oavsett vilket är det något jag skulle A/B-testa mot enbart en frontier-modell, vilket mycket väl kan vara tillräckligt bra.

### Generera bitarna

Det ställe där jag faktiskt skulle använda en tränad modell just nu är för att skapa grejerna som ska placeras. Både Meshy och Tripo publicerar forskning: [Meshy T2](https://arxiv.org/abs/2607.28675) förvandlar en bild till en mesh på en median på 6 sekunder med en begärd vertexbudget, och Tripos [OmniPart](https://arxiv.org/abs/2507.06165) genererar ett objekt som separata, redigerbara delar. Att koppla in en sådan handlar mest om att agenten ber om en asset istället för att plocka en ur ett paket.

En genererad mesh kommer med vilken pivot, skala och framåt-axel generatorn än gav den, och utan collider eller sockets, så innan den hamnar någonstans behöver den en deterministisk vända: sätt pivoten i basen, skala den till vad solvern efterfrågade, bygg en collider (en konvex dekomposition som [CoACD](https://github.com/SarahWeiii/CoACD) fixar det), räkna ut dess sockets, och skicka den sedan genom samma kontroller som allt annat.

Det mesta som kallas för en world model just nu producerar video. [Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/) och Microsofts [Muse](https://www.nature.com/articles/s41586-025-08600-3) genererar bildrutor, inte objekt du kan öppna i en editor. World Labs [Marble](https://docs.worldlabs.ai/marble/export/mesh) kommer närmast, eftersom den exporterar en förenklad collider-mesh för fysik och en texturerad mesh, även om deras egen dokumentation varnar för hål och floaters i meshen. När world models blir mer sammanhängande tror jag dock att en hyfsad medelväg är att låta en generera en videotur av en scen från alla vinklar, i MTV Cribs-stil, och skicka det vidare till en mellanliggande modell som gör meshgenereringen och vad motorn nu mer behöver. Marbles export är redan en grov version av det.

### JIT-styrning

Delen jag inte hann slutföra var att styra modellen medan den jobbar. Det handlar mest om att sätta kontrollpunkter i agentloopen och skicka in nya instruktioner till den medan den fortfarande körs, istället för att vänta tills den är klar och korrigera den efteråt. En lång redigering kan gå snett halvvägs igenom, och motorn har oftast den informationen tillgänglig långt innan modellen börjar leta efter den. Om en låda den just placerade svävar eller clippar in i en vägg så finns det i relationerna i samma ögonblick som den landar, och en kontrollpunkt kan skicka tillbaka det direkt innan modellen bygger nästa fem grejer ovanpå den.

### Att läsa scenen direkt

Istället för relationsvyn skulle man kunna träna en modell som läser scentillståndet direkt. Idén var att packa scentillståndet i kompakta bitsekvenser: ett första block med bitar för tillstånd (tillståndsvektorer, flaggor och så vidare), sedan block på några bitar var som kodar talen för specifika tillstånd. Det konverteras deterministiskt till och från JSON, så motorsidan behöver knappt göra någonting, och en Qwen-modell skulle finjusteras för att läsa bitarna istället för JSON. Jag hann dock aldrig komma så långt som till finjusteringen, så allt det här är fortfarande bara en idé.

Det finns prejudikat för detta. [SpatialLM](https://arxiv.org/abs/2506.07491) läser punktmoln genom en encoder och skapar strukturerade layouter, och [GraphToken](https://arxiv.org/abs/2402.05862) tränar grafkodningar som en språkmodell lär sig att läsa. Att klistra in en lista med siffror i en prompt tränar inte den kopplingen, vilket är den biten som finjusteringen skulle göra.

Huruvida det faktiskt sparar något beror dock på tokeniseringen. Qwens tokenizer delar upp tal i enskilda siffror, så en 32-bitars float utskriven som nollor och ettor kostar exakt 32 tokens, medan "3.14159" kostar 7. För en liten scen (10 objekt, vart och ett med en position, en rotation och en hastighet, alltså 100 floats) är det 811 tokens som JSON, 704 som rena siffror och cirka 3 300 som bitar, så utskrivet som text kostar bitarna ungefär 4 gånger mer än JSON. Så blocken skulle behöva matas in som egna tokens, en per block istället för en per bit, och ett block på några bitar är ändå mycket mindre än en hel float från första början.

**[FIGURE token-count: tokens för samma scentillstånd som JSON, som siffror och som bitar, räknat med Qwen-tokenizern]**

Med den här typen av mappning inspelad från runt 500 genomspelningssessioner, ett par hundra timmars spelande, skulle man också kunna träna Qwen att förutspå nästa tillstånd på samma sätt som den förutspår nästa token, där varje steg är en av dessa bitsekvenser. Det är en world model som matar ut motortillstånd istället för video, och eftersom bitarna avkodas rakt av till JSON kan vad den än förutspår skickas in i motorn och kontrolleras precis som allt annat. Det närmaste jag känner till är [Wang et al.](https://arxiv.org/abs/2406.06485), som lät LLM:er förutspå nästa tillstånd i textspel utskrivet som JSON, och GPT-4 nådde som bäst 59,9 % på övergångar där något faktiskt ändrades (dock helt utan träning för det). Jag har inte testat något av det här, men jag ville skriva ner det någonstans.

Det mesta som modellen var dålig på här behövde egentligen inte ens vara dess uppgift. Motorn ger den scenen som relationer och solvern håller koll på siffrorna, så det som blir kvar för modellen är att lista ut vad personen vill, och det kräver fortfarande en faktisk människa i andra änden. Det är mycket här som jag inte hann göra klart (interaktionskartor, JIT-styrning, specialistmodellerna, bitarna), så se den andra halvan som en lista över saker jag skulle testa härnäst :)

~ A.
