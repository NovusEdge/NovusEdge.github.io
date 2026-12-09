---
title: "Allt hänger ihop"
date: 2026-11-29
tags: [ai, llms, game-dev, spatial-reasoning, architecture]
toc: true
description: "Rumsförståelse hos LLM:er, och vad en agent behöver för att redigera en spelbana utan att paja resten av den."
pixel: thinking
---

I år har jag ägnat en bra stund åt att fundera på olika modaliteter, och på hur mycket information som går förlorad när man använder språk för att beskriva saker. Det fick mig att trilla ner i ett par kaninhål, och ett av dem var rumsförståelse hos LLM:er. Ett av de enklaste sätten att jobba på det här och testa grejer är att låta LLM:er göra spel :)

Låt oss ta ett exempel, säg att du ber claude eller codex eller clau-vad-som-helst om ett fint hus på en kulle. Den kan antingen (a) bara använda en befintlig asset, eller (b) bygga en hus-asset helt själv, vilket i sig är ett jävla meck att lista ut. Modellen måste lista ut var väggarna ska stå, hur långt ifrån varandra de ska vara, vilka dimensioner, hur stor kullen är, var taket ska sitta, om huset lutar, var på väggarna fönstren ska sitta, och så extremt mycket mer. Modeller är bra på den första biten, att fatta vad du vill ha. De är förvånansvärt usla (antingen oprecisa eller _väldigt_ ineffektiva, om inte båda delarna) på den senare.

Föreställ dig att du drar igång `godot`, ger en modell grundläggande åtkomst till motorn för att göra spatiala redigeringar och låter den bygga ett enkelt hus åt dig. Det man kan få tillbaka är en jävla röra; taket är skevt, väggarna möts inte i hörnen och ett av fönstren sitter utanför den jävla väggen lol. (Huset är påhittat, men grejerna jag faktiskt stötte på hela tiden var av precis samma skrot och korn: prefab-delar som inte passade ihop och terräng i fel storlek.) Och ingenjören i mig nöjde sig inte riktigt med att bara kalla det en modellbegränsning och nöja sig där, nä fan heller.

Om man har tillbringat det senaste året med att se modeller skriva fungerande kod är det här lite förvirrande. Hur fan kan en modell som i rätta händer kan bygga en _väldigt_ fin react-app inte fatta objektplacering i en scen? Jag menar, är inte båda de uppgifterna typ samma grej? Det är lätt att anta att en bättre prompt eller en bättre modell skulle lösa det. En bättre modell fixar en del av det, och i en liten scen löser den det på egen hand, bara långsamt och till flera gånger kostnaden, men jag tror inte det håller när banorna blir större.

Det visar sig att det är _väldigt_ många komponenter som byggts in i testriggar och modellverktyg som gjort det möjligt för LLM:er att faktiskt bli bättre (och mer effektiva) på webbdesign.

## Placera objekt i 3D-scener

**[FIGURE valid-broken: the broken house (a mock-up) next to the scene file lines for its roof, which load without a single error]**

Ren kod är bara text, och vi har kommit långt när det gäller att jobba med det i traditionell mjukvara; om en modell skriver något trasigt kan man bara göra en kompileringskontroll eller ett enhetstest. Om det blir rött eller om sidan inte renderas är det ett fel, och modellen får ett nytt försök med felet framför sig. Mycket av det som får kodningsagenter att fungera är just den loopen. (Jag förenklar såklart)

Ett av de bättre sätten vi har definierat testning i kod på är genom _beteendedefinierande_ tester. Alltså att man låter en agent blint skriva tester baserat på kodens _avsedda_ beteende och sedan låter en annan agent skriva själva koden.

Spatial placering är inte riktigt lika enkelt om man inte bygger systemet för det. Visst kan man göra lite kontroller av position i världen/relativ position och states och allt vad det är, men till skillnad från kod är det mer än bara en modalitet inblandad i en scen.

En låda kan vara felplacerad för att den sitter halvvägs in i en vägg, vilket syns i geometrin, eller för att den svävar eller faller rakt igenom golvet när spelet väl körs, vilket bara syns i fysiken. En plattform kan se helt okej ut i båda fallen och ändå vara utom räckhåll för spelaren, vilket man bara upptäcker genom att testa hoppet mot den faktiska controllern, och en soffa kan klara allt det där och ändå vara vänd mot väggen.

Ett snett tak är fortfarande en giltig transform, så det blir inga fel vid kompilering och scenfilen ser helt okej ut för modellen. Visst kan agenten ta en screenshot av själva scenen och då upptäcker den antagligen sitt fel och försöker rätta till det, men det är reaktiv utveckling. Vi vill att agenter ska vara mer proaktiva och kunna definiera det avsedda sluttillståndet på det mest otvetydiga och direkta sättet, så att kontroller och korrigeringar blir så effektiva som möjligt, om inte helt deterministiska.

Visst, någon av er kanske läser det här och tänker: '_Det där låter ju bara som ett skill issue_'. Och du har delvis rätt, men kom ihåg att jag har använt överdrivet enkla exempel; så fort man börjar skala upp de här problemen till något som liknar en riktigt komplex scen blir det både ineffektivt, verkningslöst och förbannat dyrt att låta modellen kontrollera allt och loopa över varje liten detalj.

**[FIGURE two-loops: what each side hears back: code gets editor diagnostics and failing tests that name the problem, placement gets a valid save, a clean run and only a screenshot if the agent asks]**

Beteendetesterna från tidigare går inte heller att föra över rakt av. Vid en inloggning kan ett test bara läsa av statuskoden och sessionskakan från svaret och sen är man klar. "Spelaren kan inte fastna i det här rummet" står dock inte nedskrivet någonstans i scenen. Det beror på varje avsats de kan nå med hoppet de faktiskt har, om en låda kan knuffas in i det enda hörnet de behöver klättra upp i, och om en dörr kan slå igen bakom dem innan spaken är inom räckhåll. Något måste lista ut det där från geometrin, fysiken och controllern innan det ens finns något att testa.

## Problem

När det gäller ett hus eller ett vardagsrum lyckas en bra modell med tillräcklig tillgång till motorn lösa det själv nuförtiden (mer om det i kapitel 4), men det är ju närmare en motor-tutorial än ett spel. En riktig bana har hundratals objekt som alla har _någon_ funktion, och det mesta som går fel beror på hur de påverkar varandra.

### Stuffa prompten?

De flesta vibecoders skulle förmodligen bara dumpa en slumpmässig sörja av grundläggande datapunkter som scenträdet, positionsvektorer, objekts rotation och skala på modellen, genom att ge den fri tillgång till hela motorn. Det här kan funka bra om man dumpar över tänkandet på modellen och bara vill tokenmaxxa. Men i en scen händer det _betydligt_ mer: det finns meshes, colliders, trigger volumes, fysikinställningar, material, script som bestämmer vad som händer när två saker nuddar varandra, ibland ljud. Och mycket av det betyder bara något i förhållande till annat: taket vilar _på_ väggarna, tryckplattan öppnar _den där_ dörren, en hel drös av typen _om detta så det där_.

Det är dessutom utspritt överallt. I Godot är en låda en nod i scenfilen med en transform, dess mesh är en barnnod, dess collision shape är en annan barnnod med sin egen form och sin egen offset, och det som faktiskt får den att göra något ligger i ett script någon annanstans. Så varje liten del beskrivs separat, i en annan kontext, och ren text är ändå ett ganska uselt sätt att beskriva det mesta av det. Oavsett hur smart en modell blir kommer den inte magiskt fatta vad fan som händer i fysikmotorn om den inte har bra tillgång till scenen bortom screenshots.

**[FIGURE object-facts: where one object's facts live: transform in the scene file, collider in a component, behaviour in a script]**

Och visst, en agent med full tillgång till motorn _kan_ gå och öppna collision shapen och läsa tryckplattans script, och i en scen med ett dussin noder är det ingen stor grej. Men säg att du redigerar ett rum i något som Hollow Knight och det finns en vägg som går att ha sönder för att nå en hemlighet, fiender som börjar jaga en när man kommer inom en viss radie, en grind som låses under en bossfight, en spak som spawnar plattformar någon annanstans och camera bounds som bestämmer vad spelaren över huvud taget ser. Lägg till en enda plattform i det rummet och det kan göra att spelaren kan skippa grinden, landa rakt i en fiendes aggro-range, eller öppna hemligheten mycket tidigare än det var tänkt att den skulle hittas. Inget av det där finns på själva plattformen, det ligger i scripten och progression flags på andra objekt, ibland i helt andra rum.

Till och med ett enskilt objekt består av tre former (meshen, dess collider och dess trigger), och bara en av dem syns i en screenshot.

**[FIGURE plate-layers: the crate on the plate, with the mesh, collider and trigger as layers you can toggle]**

Och när agenten väl börjar gräva måste den göra om alltihop vid nästa ändring: öppna noderna, de underordnade formerna och skripten och lista ut samma fakta från grunden. I en bana med några hundra sådana objekt blir det en hel del tokens som bränns på att återupptäcka saker som inte har ändrats (därav all tokenmaxxing).

En del av det finns dock inte i någon fil alls. Om dörren hålls öppen i fem sekunder efter senaste gången något trampade på plattan kan två genomspelningar med exakt samma objekt på exakt samma platser leda till att dörren befinner sig i olika tillstånd, och det ser man bara genom att köra spelet och fånga det i rätt ögonblick. Unity avfyrar inte heller något exit-event när en collider förstörs eller inaktiveras medan den är inuti en trigger (det står rakt ut i [the docs](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Collider.OnTriggerExit.html)), så om lådan förstörs på plattan förblir en platta kodad på det uppenbara sättet helt enkelt nedtryckt för alltid.

Skärmdumpar räddar dig inte direkt här heller. Godot kan rita ut kollisionsformer medan spelet körs (`Debug → Visible Collision Shapes`), men agenten måste veta om att den ska slå på det, och även då visar en stängd dörr i en bild inte om regeln fallerade, om lådan inte är en sådan sak som plattan räknar, eller om dörren helt enkelt fortfarande rör på sig. Var och en av dessa finns i olika källor (rendering, ett fysik-sample, beteendeloggen, ibland till och med ljudet från dörrmotorn), så för att korrekt beskriva ens ett enda ögonblick i ett spel behöver man typ ha allihop synkade i tid.

**[FIGURE tps-level: Godot's TPS Demo level in the editor, collision shapes and gizmos drawn over a room built from hundreds of nodes]**

### Setting up the math

Själva aritmetiken är trivial för de här modellerna; ge dem bara en Python-runtime så adderar de flyttal lika bra som vad som helst. Det svåra är att välja vilka siffror som ska ingå i beräkningen, vilket innebär att veta vad de _betyder_ för ett givet objekt, som hur stort det är, var dess kanter är eller vilken sida som är uppåt.

Säg att du vill sätta ett tak på fyra väggar. Du behöver väggarnas positioner och höjder, vilken sida av en vägg som räknas som dess ovansida, takets egen storlek, var dess pivot är, kanske en rotation, och vilket håll som är uppåt i motorn du jobbar i. Och det sistnämnda är inte ens samma överallt; Godot och Unity har $+y$ uppåt, Unreal har $+z$ uppåt (och i centimeter), och Godot räknar $-z$ som framåt medan Unity räknar $+z$ som framåt. Godots primitiva mesher är dessutom centrerade kring sitt origo, så om du vill ha en låda som står på marken måste du lyfta den med halva sin höjd, annars sjunker ett tak som placeras på vägghöjd bara ner halvvägs i väggarna lol.

Python summerar glatt ihop allt det där helt exakt. Men om modellen antar att pivotpunkten är i mitten när den i själva verket är i ett hörn, hamnar taket fel med exakt samma avstånd varje gång, och tekniskt sett stämmer matten fortfarande :)

Visst, agenten hade kunnat öppna meshen och kolla var dess pivot faktiskt ligger, men en felaktig gissning kastar inget felmeddelande, så den har ingen anledning att gå och titta. Och en riktig bana hämtar props från en massa asset packs, vart och ett med sina egna pivots, sin egen skala (centimeter eller meter) och sin egen idé om vilket håll som är framåt, så agenten måste hålla koll på allt det där för varenda prop i banan.

**[FIGURE pivot-sum: the same sum with the pivot assumed in the centre and actually at a corner]**

Man skulle kunna tro att strukturerad data skulle lösa det här åt modellen, men det räcker inte riktigt i sig. [FloorplanQA](https://arxiv.org/abs/2507.07644) gav 15 modeller planlösningar inomhus som JSON, text in och text ut, inga verktyg. Avstånd och vinklar fungerade bra på enkla layouter men sjönk till 35–60 % på verkliga sådana, och planeringsuppgifter som att hitta fri yta eller en kortaste väg landade någonstans mellan 5 och 45 %. När de gav GPT-4.1 en Python-tolk gick avstånd från 56 % till 99 %, men kortaste väg och box-fitting blev faktiskt _sämre_. Och då fick modellen ändå hela planlösningen serverad som ren JSON, medan en agent i en spelmotor måste gräva fram de där siffrorna först.

### People are vague

Ingen säger åt en baneditor att flytta en stol 0.35 enheter längs $+x$ lol. De säger "lite åt höger", eller "bredvid fönstret", eller "längre bort från väggen".

"Lite åt höger" säger inte vems höger det handlar om (kamerans, stolens egen eller världens), fast i en editor menar folk nästan alltid höger på skärmen. "Lite" är inte heller något avstånd; för en mugg och en byggnad skiljer det sig enormt, så det måste skalas mot något, som objektets storlek eller avståndet till grannen. Och ofta finns det ett mål där också: "lite åt höger" betyder egentligen "tills den är i linje med fönstret", utan att fönstret ens nämns.

**[FIGURE frames: "a bit to the right" drawn in the camera's, the chair's and the world's frame]**

Att lista ut det är modellens jobb, och modeller är bra på det eftersom det handlar om språk och kontext. En bra modell kan göra om "sätt den i linje med fönstret" till en koordinat också, det tar bara lite tid (i omkörningen i kapitel 4 satte Opus varenda vag uppföljning rätt via en generisk motor-MCP, på ungefär 3,6 gånger tiden). De vaga önskemålen som verkligen ställer till det i ett riktigt spel är snarare sådant som "det här rummet känns tomt" eller "hoppet före bossen är för oförlåtande", där det som pekas ut är en hel spelsekvens, en samling objekt och hur de känns tillsammans.

## Design approaches

I alla de tre fallen gissar modellen antingen (vad de andra objekten gör, vilka siffror som ska ingå i summan, hur mycket "lite" är) eller så räknar den ut det ordentligt och bränner massor av tokens på köpet, och ju större banan är desto värre blir båda delarna. Så designen jag valde håller helt enkelt modellen borta från geometrin helt och hållet. Regeln i mina anteckningar var "generera genom villkor, beskriv genom relation, verifiera genom invariant", och det mesta i systemet följer ur det. Jag överdesignade det kanske en aning (en agent med full tillgång till motorn och en Python-runtime löser det visserligen på egen hand för det mesta), men det går långsamt, och för resultat man faktiskt kan lita på var det rätt viktigt.

**[FIGURE pipeline: the pipeline: voxel map, relations, model, abstract actions, solver, checks, and the loop back]**

Voxelkartan, relationerna och de abstrakta handlingarna blev definitivt byggda, medan specialistmodellerna och skalningsidéerna längre ner inte blev det.

### What the model sees

Under alltihop finns en voxelkarta över scenen, uppbyggd av colliders och mesher. Modellen får inte se något av den; den finns där för att kod ska kunna svara exakt på rumsliga frågor (vad rör vid vad, vad håller upp vad, vad är inuti vad, får den här saken plats här) utan att en modell behöver gissa sig till något.

Utifrån den kartan beskrivs det objekt modellen jobbar på med relationer istället för koordinater, så att taket är `on` väggarna, stolen är `near` fönstret och `facing` bordet, och dörren är någonstans bakom stolen ungefär två meter bort. Riktningar och avstånd delas in i ord som en människa faktiskt skulle använda, och de mäts ur objektets eget perspektiv, vilket är det som gör att "dörren är bakom mig" blir begripligt för modellen.

För en enskild stol ser det modellen läser ut ungefär så här:

```text
chair_03   living_room/W-wall, by window_01
  on       floor
  facing   table_01
  near     window_01 (close), sofa_01 (medium)
  around   ahead: table_01 1-2m · left: window_01 <1m · behind: door_02 2-3m
```

Första raden är stolens adress i banan och resten är dess omgivning, där alla riktningar mäts utifrån vilket håll stolen är vänd mot. I stället för att få hela scenen intryckt i sin prompt ber modellen om detta via ett verktygsanrop så fort den behöver det. Det är i princip grävandet från kapitel 2, gjort en gång i kod och hållet uppdaterat.

Modellen fick också kamerans pose, eftersom "lite till höger" oftast betyder höger på din skärm, så den kunde läsa av en riktning ur objektets synvinkel eller kamerans beroende på vad förfrågan menade.

Att beräkna allt det där blir dock dyrt på stora scener. En relation är ett faktum om två objekt, så för $n$ objekt finns det

$$
\binom{n}{2} = \frac{n(n-1)}{2}
$$

möjliga par, vilket är runt 5 000 för en scen med 100 objekt och cirka 500 000 för en med 1 000 objekt, och en stor bana där mycket händer kräver att de beräknas om så fort något ändras. Att göra det effektivt är biten jag inte hann bygga, men det här är idéerna jag skulle utgå ifrån:

- Ett sparse voxel octree för hela scenen i stället för ett rutnät per objekt, så att inget lagras två gånger och en ändring bara åter-voxeliserar cellerna den rörde.
- Relationer enbart till ett objekts $k$ närmaste grannar och till det som håller upp eller innehåller det, aldrig alla par, så att antalet växer som $n \cdot k$ i stället för $n^2$, med ett filter så att bara de relevanta når prompten.
- Precision som avtar med avståndet, lite som renderingsavstånd i ett spel. Objektet som redigeras får sin fulla uppsättning relationer, dess grannar får en lista och de viktiga relationerna, ett rum längre bort får en cachad sammanfattning som bara räknas om när något i det ändras, och bortom det är det bara en adress som `kitchen/NE-corner`.

**[FIGURE lod-rings: render-distance rings around the object being edited: full relations, neighbour list, room summary, address]**

Designen budgeterade ungefär 200 tokens för objektet som redigeras, medan att trycka in de råa transformerna för en hel scen med 100 objekt i prompten drar iväg till flera tusen, och varje relation i den är något som kod kan kontrollera.

**[FIGURE relation-view: the same scene as raw transforms, next to the relation view the model reads]**

### Vad modellen gör

Modellen matar inte heller ut koordinater, den får en uppsättning abstrakta handlingar som verktyg (saker som `attach(roof, walls.top)`, `place_on(lamp, desk)` eller `align(chair, window.center)`) och en lösare omvandlar dem till exakta positioner. [Holodeck](https://arxiv.org/abs/2312.09067) upptäckte samma uppdelning för rumslayouter redan 2023 med GPT-4: när LLM:en skrev objektkoordinater själv rankade folk rummen ungefär likvärdigt med objekt som slumpats ut (0,36 mot 0,37), mest på grund av kollisioner och saker utanför väggarna, och när den i stället skrev rumsliga villkor för en lösare fick rummen 0,71.

För taket fungerar det eftersom prefabs har sockets, vilket är fästpunkter med en position, en orientering och en tagg som talar om vad som kan fästas där (en väggs överkant accepterar en takkant, till exempel). När modellen säger `attach(roof, walls.top)` snäpper lösaren fast taket på dessa sockets, och så länge fästpunkterna stämmer kan ett felplacerat tak helt enkelt inte inträffa. Det är i stort sett så level designers redan jobbar, de använder grid snapping, inriktningsverktyg och modulära kit med snap points bra mycket mer än de sitter och skriver in koordinater.

Tears of the Kingdom gör samma sak för spelarna. Med Ultrahand plockar du upp en planka eller en fläkt, håller den mot något annat, och spelet visar var de fastnar och limmar ihop dem där. Ingen som spelar det knappar någonsin in en rotation, och folk bygger ändå bilar, flygplan och några genuint förbannade krigsmaskiner som faktiskt fungerar, eftersom spelet sköter precisionsdelen och spelaren bara talar om vad som ska sitta var.

**[FIGURE totk-ultrahand: Ultrahand in Tears of the Kingdom: a part held against another snaps and glues where the game says, and the finished build drives]**

Storlekar fungerar på samma sätt. Ett av misstagen jag såg tidigt var terräng som hade fel storlek för grejerna som skulle placeras på den, så i stället för att modellen gissar en storlek skalas behållaren utifrån vad som måste få plats i den, något i stil med `fit_contents(hill, house + spacing)`, och lösaren räknar ut siffrorna.

**[FIGURE sockets: a wall's top socket and the roof's edge socket snapping together]**

Hur pass högnivå handlingarna är spelar också stor roll. `set_position(x, y, z)` är för lågnivå, det skickar modellen rakt tillbaka till att räkna ut koordinater (det var den nivån de generiska MCP-körningarna i kapitel 4 låg på). `build_house()` är för högnivå, vid det laget har du skrivit en procedurgenerator och modellen väljer bara vilken den ska anropa. `attach(roof, walls.top)` landar mitt emellan, så modellen väljer fortfarande vilket tak som ska sitta på vilka väggar men slipper helt matematiken bakom.

**[FIGURE action-ladder: the action ladder: set_position too low, attach in the middle, build_house too high]**

Tanken var att varje ändring skulle gå via en av de här handlingarna, fast en agent med motoråtkomst kan alltid gå runt sina verktyg (de generiska körningarna i kapitel 4 gjorde precis det när `add_node` svek dem), så handlingarna måste faktiskt vara den enklare vägen. I omkörningen var de det, och de abstrakta körningarna rörde aldrig scenfilen direkt. Varje typ av ändring har dessutom sina egna problem. Att redigera flyttar på saker som redan finns där, men borttagning måste kaskadera (tar du bort en vägg måste något bestämma vad som händer med taket på den och dörren i den). I designen sparas `attach(roof, walls.top)` som ett villkor, så att ta bort väggen dyker upp i kontrollerna som en bruten referens i stället för ett tak som svävar fritt i luften.

Att lägga till saker är svårare när scenen har rörliga delar, eftersom det nya objektet ändrar vad de gör, och det är ett ganska komplicerat problem som jag inte tror har någon definitiv lösning än. Vad jag kunde göra var att hålla koll på tillståndet för allting, ge det till modellen och se vad den gjorde med det.

Det är dock mer hanterbart än det låter, för en bana är mestadels i vila medan du redigerar den. Mycket rör på sig när spelet väl körs, men de flesta rörliga delar har en startposition, så för modellen är scenen lite semideterministisk och det mesta av arbetet handlade om att beskriva den väl. Dörrtimern och den saknade exit-händelsen från kapitel 2 ligger på andra sidan den gränsen, de syns först när spelet körs.

Vaga instruktioner hanteras oftast av relationerna. När någon säger "lite till höger" har modellen redan stolens grannar med riktningar och avstånd, så den har en ram, en skala och en lista över saker som stolen kan tänkas vara tänkt att linjera med, och den väljer bara en relation och låter lösaren räkna ut avståndet. Så "flytta stolen lite till höger" med ett fönster på den sidan blir `align(chair, window_01.center)` i stället för ett påhittat 0.35.

Samma predikat dyker upp i varje steg också, så modellen läser `on(roof, walls)`, efterfrågar `place_on(roof, walls)`, och efteråt bekräftar en kontroll `supported(roof)`. En misslyckad kontroll går direkt tillbaka till agenten på samma sätt som ett fallerande test skulle göra. Det täcker dock bara regler som någon faktiskt skrev ner (plattformsspelet i kapitel 4 är vad som händer när ingen gjorde det). De kontrollerna körs bara på cellerna nära en ändring och följer vad som stödjer vad, så att flytta ett tak innebär inte att hela banan kontrolleras om.

Ett nytt predikat läggs bara till om det finns en deterministisk funktion som beräknar det med en angiven tolerans. Något i stil med "plottrigt" kan inte beräknas exakt, så det förblir ett inlärt poängvärde tills någon spikar definitionen (säg objektdensitet per cell), och på så sätt förblir allt som lösaren och kontrollerna litar på exakt.

### Att peka på saker

Ingen modell sätter varje placering rätt, så mycket handlar om hur lätt en människa kan korrigera den, och i spel är det rätt svårt att göra i en chatt-ruta. "Kan du flytta den där plattformen" lämnar modellen att lista ut vilken plattform "den där" är, och i en bana full av plattformar räcker inte orden till för att avgöra vilken.

Så jag tog inspiration från [Agentation](https://agentation.dev), som låter dig klicka på ett element på en webbsida och skicka det till en kodningsagent som en precis referens i stället för en beskrivning. I editorn kan du klicka på ett objekt, ett område eller bara en punkt i scenen, och modellen får det som referens. "Flytta den där uppåt lite" har då ett entydigt "den där", och relationerna runt omkring ger "lite" en skala. Varje klick skickade objektets id till modellen, den exakta punkten i världen som klickades (så områden och tomma platser fungerar också), relationerna runt omkring, och en skärmdump av vyn i det ögonblicket.

**[FIGURE click-reference: click an object in the scene and watch the reference the model receives]**

Att klicka innebär dock fortfarande att man avbryter det man gör för att ge feedback, så idén jag skulle vilja ta vidare är att låta folk ge feedback medan de spelar. Man går genom banan och pratar: "det här hoppet är för långt", "sätt en låda här", "flytta bak den där lite". Transkriptet har en tidsstämpel på varje ord, och motorn vet vad som syntes på skärmen och vad du tittade på i varje ögonblick. Så varje "den här", "den där" och "här" kan matchas mot objektet eller punkten det syftade på, och skickas till modellen som en referens tillsammans med en skärmdump från ögonblicket.

Att kombinera röst med pekande är inget nytt, Richard Bolts [Put-that-there](https://www.media.mit.edu/publications/put-that-there-voice-and-gesture-at-the-graphics-interface/) gjorde det på en väggskärm redan 1980, men den förstod bara ett litet fast ordförråd, medan det i andra änden nu faktiskt kan lista ut vad "lite längre" betyder.

### Specialistmodeller

Vissa frågor har helt enkelt inget exakt svar, som om det här ser ut som ett kök, eller om den här möbleringen är lite konstig, och för dem var planen att exponera specialistmodeller som verktyg också. En layoutföreslagare skulle föreslå arrangemang, en visuell kritiker skulle titta på renderingar och bedöma dem, och en stilbedömare skulle hantera sådant som plottrighet och om allt ser ut att passa ihop. Men de skulle bara föreslå och bedöma. Placeringen skulle fortfarande gå genom lösaren, och en placering fick bara vara kvar om kontrollerna gick igenom. Ingen av dem blev byggd till slut, jag blev stoppad innan jag hann komma till dem.

## Tidiga resultat

Placeringspålitligheten gick från cirka 65 % till 98 % över 94 körningar, med GPT Astra och Sonnet sammanslagna. Det mesta av den förbättringen stod Sonnet för, eftersom Astra redan var ganska bra utan verktygen, den är bara betydligt dyrare. Så verktygen får en billigare modell nära var den dyra redan befinner sig, och jag skulle förvänta mig samma sak från modeller med öppna vikter som Kimi K3 eller DeepSeek, även om jag inte har testat dem.

Pålitligheten påverkar kostnaden också. Om varje försök lyckas med sannolikheten $p$ och nya försök är oberoende (i en agentloop är de inte riktigt det, eftersom det nya försöket har den misslyckade kontrollen framför sig, så se detta som en grov uppskattning), kräver en godkänd placering i genomsnitt $1/p$ försök:

$$
\frac{1}{0.65} \approx 1.54 \qquad \frac{1}{0.98} \approx 1.02 \qquad 1 - \frac{1.02}{1.54} \approx 34\%\ \text{färre försök}
$$

Siffran jag egentligen skulle titta på är dock kostnad per godkänd placering, eftersom ett försök som slängs bort fortfarande kostar lika mycket. Redigeringskostnaderna sjönk rejält då, även om jag inte minns hur mycket, så jag körde om det för det här inlägget med faktiska siffror nedan.

**[FIGURE attempts: attempts per accepted placement, 1.54 against 1.02]**

### Att köra om det

Siffrorna 65 % till 98 % är från förr, så för det här inlägget byggde jag om en liten version av de abstrakta handlingarna och körde några tester i Godot själv. Samma modell (Opus 5.5 på xhigh), samma prompt, en ny session varje gång, och det enda som ändrades var gränssnittet: en generisk Godot-MCP som redigerar noder direkt, eller de abstrakta handlingarna. Båda hade också samma filåtkomst och kunde köra Godot och rendera skärmdumpar av sin egen scen. Opus ligger i den dyra änden precis som Astra gjorde, så frågan här handlade mindre om ifall den skulle nå fram och mer om vad det kostar att komma dit.

Det fanns fyra tester: huset från introt, ett vardagsrum med tre vaga följdinstruktioner ("flytta lampan lite till höger", "ställ fåtöljen vid fönstret", "flytta soffbordet lite närmare soffan"), låd- och plattpusslet från kapitel 2, och ett plattformsspel med en trappa och minst fyra hopp upp till ett mål. En kontrollfunktion i Godot poängsatte varje scen (överlappningar, svävande grejer, om soffan är vänd mot tv:n, om dörren faktiskt öppnas när lådan knuffas upp på plattan, om varje hopp går att klara med spelarens riktiga kontroller), och inget av det var en modell.

**[FIGURE runs: same model, same prompt, two interfaces: a carousel of the four tests, generic MCP and abstract actions side by side, with each run's time, output tokens, cost and checker result]**

De abstrakta körningarna var 3,6 till 6,4 gånger snabbare, använde 3,9 till 6,6 gånger färre output-tokens och kostade \$0,59 till \$0,99 per körning jämfört med \$1,84 till \$2,84. När det gäller korrekthet låg de närmare varandra. Opus fick till huset med den generiska MCP:n, även om den mestadels inte använde den. MCP:ns `add_node` kastar tyst bort vektoregenskaper, så de generiska hus- och plattformskörningarna läste dess källkod, klurade ut det och skrev scenfilen för hand (plattformskörningen gjorde 3 MCP-anrop och 41 vanliga). Så en bra modell med tillräcklig åtkomst klarar det faktiskt på egen hand, det tog bara 427 sekunder jämfört med 96 att göra det. Vardagsrummet klarade alla 47 kontroller i båda fallen, vaga uppföljningar inräknade, och den generiska körningen tog 530 sekunder mot 149.

De generiska körningarna fick varje scen att fungera, och på plattformsspelet gick den generiska körningen faktiskt bättre än min. Min kontroll flaggade visserligen plattpusslet, eftersom plattans trigger bara täckte 18 % av dess synliga mesh i båda körningarna och regeln ville ha 80 %, men lådan nådde triggern var den än stod på plattan, så det spelade aldrig någon roll i spelet. Den abstrakta körningen på plattformsspelet klarade varenda hoppkontroll verktygen hade och lät ändå spelaren hoppa över plattformar (två hopp där prompten bad om fyra), eftersom verktygen bara kontrollerar ett hopp i taget och ingen hade skrivit en regel för hela rutten. Den banan är också i princip själva definitionen av slop, vilket jag går in på i kapitel 5.

Det är dock bara en körning per gränssnitt per test (två för plattpusslet), och scenerna är pyttesmå, närmare en motor-tutorial än ett spel, så det är en demo av den enkla änden och inget benchmark. Dessutom byggdes de abstrakta verktygen med just dessa tester i åtanke (en specialbyggd abstraktion mot en generell editor, vilket typ är själva poängen ändå). Några shell-anrop på båda sidor blockerades också av hur jag hade satt upp rättigheterna, däribland en abstrakt körning som försökte köra sitt eget testskript.

## Mechanics, UI and vibes

Jag ville också att modellerna skulle designa mekaniker som känns bra, vilket är ett annat problem, eftersom en mekanik kan fungera och ändå kännas dålig.

Ett hopp är det enkla exemplet, eftersom gravitation plus en uppåtriktad impuls ger dig ett hopp som fungerar. Det som gör att hoppet i Celeste känns bra är en hel rad små förlåtande knep ovanpå det, och eftersom Celestes utvecklare publicerade sin [player code](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs) 2018 kan man se dem där. `JumpGraceTime = 0.1f` låter dig hoppa under en tiondels sekund efter att du har sprungit ut över en kant, och `UpwardCornerCorrection = 4` knuffar dig upp till 4 pixlar i sidled runt ett takhörn som du annars skulle ha slagit huvudet i. Inget av det behövs för att hoppet ska fungera, men det är en stor del av varför det känns rättvist.

**[FIGURE celeste-jump: a coyote jump from Maddy Thorson's GIF with the 0.1 s grace window drawn past the ledge, beside her corner correction GIF]**

Det här brukar kallas grace-mekanik. Folk upptäcker kanten för sent och trycker på hopp några frames efter att de redan lämnat den, och de spelar inte med en inmatning i taget som en bot skulle göra. Fixarna kommer oftast från speltestning, att någon ser folk ramla ner från avsatser de var säkra på att de hade hoppat från och ändrar spelet så att det gör vad spelaren faktiskt menade.

Så om agenter ska bygga spel behöver de något sätt att ta hänsyn till hur folk faktiskt spelar, och jag har fortfarande lite svårt att sätta fingret på hur det ser ut. Min bästa gissning är abstrakta villkor eller beteendetester som beskriver hur en människa spelar (sena inmatningar, oprecist sikte, att inte gå i en rak linje) så att agenten kan designa runt dem, plus att hålla en mänsklig speltestare någonstans i loopen. Det finns automatiserad speltestning också, men den kollar mest beteende.

Om en modell ger dig något utöver gravitation plus en impuls beror mycket på prompten och om den råkar komma att tänka på det. Att få resten på ett pålitligt sätt kräver att personen vet vad ett grace-fönster är och ber om det, och de flesta som jag byggde det här för vet inte det, och borde inte behöva göra det heller. Hela poängen var att avlasta människan från detaljerna så att de kan lägga sin tid på de kreativa delarna.

Så jag reverse-engineerade mekanik från spel som är kända för att göra det här rätt (Hollow Knight, Celeste, Ori och några till) och skrev ihop var och en som en abstrakt referensklass. Eftersom det är en klass kan agenten kopiera in den, eller importera den från ett bibliotek och patcha eller haka i vad spelet än behöver göra annorlunda. Jag hann dock aldrig låta spelare testa de här hoppen sida vid sida med vad en modell skriver på egen hand.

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

UI-biten fungerade på samma sätt. Menyer, HUD:ar och inventories plockades isär med Ghidra, Il2CppDumper, Il2CppInspector och några andra verktyg, och skrevs ihop som samma sorts importerbara referensklass. De kom från Celeste, Hollow Knight, Ori och några andra indiespel, allt från bullet hells till plattformsspel och roguelikes. Indiespel fungerade bättre som referenser eftersom de tenderar att vara mer kreativa med UI, även om jag fortfarande skulle vilja göra AAA-spel någon gång för detaljrikedomens skull. Precis som med mekaniken är det inte meningen att agenten ska använda dem som de är, dels på grund av upphovsrätt och dels för att poängen är att ha en grund som agenten kan anpassa och bygga sin egen version ovanpå.

### What makes a game slop

Jag tror att slop är vad man får när det inte finns någon mänsklig touch i ett spel. Mekaniken är förenklad till den grad att den inte är kul, delarna hålls löst samman, var och en okej på egen hand men utan att bilda en helhet, och det finns ingen riktig gameplay loop eller fingertoppskänsla bakom något av det. Det mesta kokar ner till en brist på koherens.

Plattformsspelet från kapitel 4 är ett bra exempel. Vartenda hopp i det går att klara och det klarade alla kontroller verktygen hade, och det är ändå bara en rad identiska block man hoppar uppför, med en genväg som ingen hade tänkt lämna kvar. Klättringen i Ginso Tree i Ori är raka motsatsen, eftersom vägen upp går ut på att använda Bash mot fiendernas egna skott, så banan fungerar bara tack vare den mekaniken.

**[FIGURE slop-platformer: the platformer from my abstract-actions run, a line of identical blocks that passes every per-jump check, next to Ori's Ginso Tree, where the way up is Bashing off the enemy's own shots]**

Jag är dock inte säker på hur man faktiskt skulle mäta koherens. Man känner det som spelare, det är en vibe-grej, och jag har inget mätetal för det eller ens en bra idé om hur det skulle kunna spåras eller poängsättas. Referensklasserna hjälper till med smaken, eftersom agenten utgår från mekanik och UI som folk redan gillar, men de får inte bitarna att passa ihop, vilket är anledningen till att jag tror att just spelutveckling typ behöver ha människor inblandade.

### Fånga avsikt

När någon säger något är det upp till agenten, eller gränssnittet, att få ut så mycket som möjligt av det utan att göra dumma antaganden. Så den behöver något sätt att be om mer, och fortsätta fråga, utan att det blir irriterande. Det är mest ett UX-problem, och jag har inget klockrent svar på det än.

[Noisy-ToolBench](https://arxiv.org/abs/2409.00557) visade att agenter som får en instruktion där något saknas brukar hitta på det saknade argumentet i stället för att fråga efter det. En agent som frågar om varenda detalj är dock inte roligare att jobba med, så nyare forskning handlar mest om att ställa färre, bättre frågor. [SAGE-Agent](https://arxiv.org/abs/2511.08798) väljer till exempel sina frågor utifrån vad den är mest osäker på, och ställer 1,5 till 2,7 gånger färre frågor samtidigt som den får 7 till 39 % högre täckning på de tvetydiga uppgifterna.

Horvitz [principles of mixed-initiative interfaces](https://www.erichorvitz.com/chi99horvitz.pdf) från 1999 täcker redan det mesta (artikeln handlar om en kalenderassistent för Outlook, och det gäller fortfarande):

- Agera bara på egen hand när det är värt mer än att inte agera.
- När du är osäker på vad någon vill, ha en effektiv dialog och väg kostnaden för att störa i onödan.
- När du är osäker, gör mindre men gör det rätt, så att det finns mindre att ångra.
- Spara ett minne av nyliga interaktioner, så att folk kan referera tillbaka till saker naturligt.

En scen gör en del av det här billigare, eftersom relationerna och pekandet från kapitel 3 redan ger agenten och personen något gemensamt att referera till, och många frågor behöver inte ens ställas. I [GATE](https://arxiv.org/abs/2310.11589) tyckte folk att det krävde mindre ansträngning att svara på en modells frågor än att skriva en prompt, och frågorna tog upp saker de inte hade tänkt på, vilket typ är precis vad någon som aldrig har hört talas om ett grace window behöver.

## Interaction maps

Relationerna anger var saker finns, men det mesta som gjorde Hollow Knight-rummet i kapitel 2 svårt handlar om vad som påverkar vad: grinden som låses medan en bossfajt pågår, fienderna som börjar jaga en så fort man är inom räckvidd, den förstörbara väggen med en hemlighet bakom. Inget av det där är rumsligt, och mycket av det är inte ens i närheten av saken det påverkar, så idén är en andra karta bredvid relationerna, en för varje sätt ett objekt kan förändra ett annat. Jag har inte byggt något av det, så det här kapitlet beskriver hur jag skulle göra det.

I stället för en enda stor graf är det en stapel av lager över samma objekt: var saker finns (relationerna från kapitel 3), vad som är upplyst, vad som kan knuffa, bära eller välta vad, vad som triggar vad (logiken), och vart spelaren faktiskt kan ta sig med den riktiga handkontrollen. Lagren läses av tillsammans, eftersom något i ett lager oftast sätter igång något i ett annat. Ett bygge i Tears of the Kingdom är en liten version av detta: styrspaken slår på fläktarna som är fastlimmade på den, fläktarna skjuter på flotten, och flotten håller bara ihop där delarna faktiskt sitter ihop.

Det mesta är kallt. Vilka signaler som är kopplade, vilka rum som hänger ihop, vad den statiska geometrin är, allt sådant ändras bara när någon lägger till ett objekt eller kopplar om ett skript, så det cachas och sammanfattas på samma sätt som de avlägsna rummen i kapitel 3. Den varma delen är aktivt tillstånd (en dörr är öppen, en vakt har larmats, 3 sekunder kvar på en timer, bossen är mitt i en fajt) plus vad den aktuella redigeringen än når, och det läses in helt och hållet. En rejäl del av den kalla biten behöver inte heller en modell för att räknas ut. Scenfiler i Godot listar redan signalkopplingar som `[connection signal=... from=... to=...]`-rader, Unity sparar UnityEvents i scenen, och vilka triggervolymer som täcker vad faller rakt ut ur voxelkartan.

Till skillnad från renderingsavståndet i kapitel 3 beror vad som är varmt på vad som är kopplat, inte på hur nära det är. En redigering gör allt den är kopplad till varmt, hur långt bort det än är, och lådan som står precis bredvid förblir kall om inget kopplar ihop dem.

### En sequence break

Som ett första exempel, säg att det är ett litet metroidvania. Dubbelhoppet ligger bakom en boss, de övre grottorna är tänkta att kräva dubbelhoppet, och en NPC tillbaka i stan ger dig något när bossens flagga har satts. En designer flyttar en plattform i de nedre grottorna en halv ruta närmare väggen, eftersom hoppet där kändes knepigt i speltestningen.

Det gör att avståndet till avsatsen i de övre grottorna går att klara med ett enkelt hopp, så man kan ta sig in i de övre grottorna utan dubbelhoppet och runda bossen, flaggan sätts aldrig, och NPC:n väntar på en fajt som kanske aldrig blir av. Speedrunners skulle kalla det en feature (och i vissa spel är det typ det), men en designer borde få välja det medvetet. Hollow Knight har ett välkänt fall i Mantis Village: kasta en besvärjelse i luften så hejdas fallet och du knuffas bakåt, vilket räcker precis för att landa på en avsats du inte borde kunna nå än (personen i klippet säger att det ger en Mantis Claw före Mothwing Cloak).

**[FIGURE hk-skip: Hollow Knight's Mantis Village fireball skip: two spells cast in mid-air carry the knight onto a ledge it isn't meant to reach yet]**

Alla kontroller från kapitel 4 går igenom här, eftersom alla hopp fortfarande går att klara. Problemet är vart spelaren kan ta sig, vilket beror på vad de har låst upp, så kartan har en lista över nåbara platser för varje uppsättning förmågor, en med dubbelhoppet och en utan. Justeringen gör att de övre grottorna hamnar på listan utan dubbelhoppet, så allt där uppe som är tänkt att kräva det kontrolleras igen, liksom bossen, flaggan och den NPC som hänger på den. Kontrollen som misslyckas är "inget som kräver dubbelhoppet är nåbart utan det", och den ger tillbaka den exakta rutten.

**[FIGURE seq-break: the same metroidvania room before and after a platform is nudged half a tile: before, the jump to the upper caves falls short; after, a single jump makes it and the player walks past the part that was meant to need the double jump]**

### Ljussätta en smygnivå

Det andra exemplet är en smygnivå. Det finns en rutt genom en korridor längs den skuggremsa som en rad lådor kastar, och en patrullerande vakt som bara upptäcker dig om du är upplyst (Thief och Splinter Cell har båda en ljusmätare på skärmen för precis det här). En grafiker går igenom och lägger till en fackla i korridoren för att det är för mörkt för att se ordentligt på skärmen.

Facklans ljus raderar ut skuggremsan, så vaktens synfält täcker nu rutten, vilket gör att vakten går från patrullerande till misstänksam till larmad. Larmet är kopplat till vaktrummet och valvet, så förstärkningar dyker upp två rum bort och smygrutten genom hela nivån är borta. Ändringen var en grafisk justering långt ifrån gameplay, och skärmdumpen av korridoren ser bättre ut än den gjorde förut.

Vanligtvis sätter en grafiker ljuset och en designer hanterar vakterna, så facklan är en persons beslut och vakten som går sönder är någon annans, och ingen av dem kollar egentligen på den andras grejer. På kartan är det dock en och samma kedja: ljuslagret anger vilka celler som är upplysta, vakten läser av det för att avgöra om den kan se dig, och larmkopplingen för larmet vidare till nästa rum. Motorn vet exakt vilka celler som är upplysta, så kontrollen kan bara fråga om man fortfarande kan ta sig från ingången till valvet utan att en vakt upptäcker en.

**[FIGURE stealth-light: an isometric stealth level where a torch added for readability wipes out the shadow route, the guard's sight cone covers it, the guard's state machine goes to alert, and the alarm reaches the next two rooms]**

### Breath of the Wilds kemi

I de två första kopplade någon ihop sakerna för hand, vakten till larmet och bossen till flaggan. Breath of the Wild gör mycket av det med regler i stället. Nintendo kallar det för kemimotorn: eld bränner gräs och trä, brinnande gräs skapar en uppvind du kan glidflyga på, metall drar till sig blixtar, och inget av det är skriptat för någon specifik gräsplätt. Det faller sig naturligt ur regler kring element och material, applicerade på vad som än råkar finnas var. I [Nintendos GDC 2017-föredrag](https://www.youtube.com/watch?v=QyMsF31NdNc) beskrev Takuhiro Dohta det som att en fysikmotor är en "regelbaserad rörelsekalkylator" och deras en "regelbaserad tillståndskalkylator". Den bygger på tre regler: element (eld, vatten och is, plus vind och elektricitet i deras version) kan ändra tillståndet för material som träd, stenar och vapen, element kan ändra varandras tillstånd, och "material kan inte ändra ett annat materials tillstånd".

Så kartan behöver också kopplingar som ingen kopplade ihop manuellt, sådana som uppstår ur regler och var saker befinner sig. Säg att en designer lägger till lite högt gräs nära en träbro så att området ser mindre ödsligt ut. Nu finns det en obruten kedja av brännbara celler från ett fiendelägers lägereld till bron, så en eldpil vid lägret kan bränna ner bron och kapa den enda vägen till en shrine. Inget skript nämner bron eller lägret, och man upptäcker det bara genom att fråga, för varje eldkälla, vilka brännbara saker den hänger ihop med. Det är en rumslig fråga som voxelkartan från kapitel 3 redan besvarar så fort dess celler bär på ett material.

**[FIGURE botw-chemistry: Breath of the Wild's chemistry in Nintendo's own GDC demo: a torch sets grass and a crate burning, then rain puts it out, with no script tying any of it together]**

### Tillståndsmaskiner

Mycket av logiklagret består dock av tillståndsmaskiner (vakten patrullerar, är misstänksam eller larmad; bossen lever eller är besegrad; spelaren står på marken, hoppar eller dashar), och det är en del jag är mindre säker på att modeller är bra på att designa. Det finns inte mycket skrivet om det för just spel, men en [McGill-studie](https://arxiv.org/abs/2604.00275) från tidigare i år lät GPT-4o och Claude 3.5 Sonnet omvandla skriftliga beskrivningar till UML-tillståndsmaskiner. Tillstånden blev för det mesta rätt (0,90 i F1 för Sonnet) medan övergångarna släpade efter (0,75), där de flesta felen berodde på saker som utelämnats. Det rör sig om åtta exempel i läroboksstorlek på äldre modeller, så jag skulle inte dra för stora växlar på det, men det är vad jag förväntar mig: tillstånden är oftast tydligt utskrivna i beskrivningen, medan övergångarna som ingen nämner, som att bli träffad mitt i en dash eller att bossen dör medan porten fortfarande håller på att stängas, är de som försvinner. En saknad övergång kastar inget fel heller; spelet gör bara ingenting när det hamnar i det läget.

Det är dock den sortens grej som kod kan kontrollera. En tillståndsmaskin är en finit tabell, så varje tillstånd kan ställas mot varje händelse och allt ohanterat flaggas. På interaktionskartan kan man sedan fråga om ett tillstånd över huvud taget går att nå, eller om två maskiner väntar på varandra i all oändlighet (porten väntar på bossen, bossen väntar på att spelaren ska passera porten). Modellen föreslår alltså maskinerna och kartan kontrollerar dem.

### Hur kartan skulle kunna se ut

Noderna är scenens objekt plus regionerna de befinner sig i, och var och en bär på det som lagren behöver: sitt material, sina taggar (kräver dubbelhopp, brännbar, vakt) och sin tillståndsmaskin om den har en. Kanterna är typade efter lager, och varje kant håller reda på var den kom ifrån. Kopplade kanter läses rakt av från scenfilerna, som signalkopplingarna och kabeldragningen till larmet. Härledda kanter beräknas från regler och positioner: vilka celler ett ljus täcker, vilka brännbara celler som nuddar varandra, vilka avsatser ett hopp kan nå med vilka förmågor. Föreslagna kanter är de som modellen föreslår, och de förblir markerade som gissningar tills en kontroll bekräftar dem.

Regioner är vad den kalla delen sammanfattas till, så ett område som ingen rör kostar ett par rader i stället för varje enskilt objekt i det. Här är samma sequence break igen i den strukturen, från ändringen till kontrollen som fångar upp det:

**[FIGURE map-structure: the interaction map's structure: objects and regions as nodes, typed edges marked wired, derived or proposed, cold regions folded into summaries, and the platform nudge heating its way to a failed check that returns the route]**

Kontrollerna är bara regler över kartan. Vissa skrivs av designern, och vissa föreslås av modellen och behålls när en designer godkänner dem: inget som kräver dubbelhopp går att nå utan det, man kan ta sig från ingången till valvet utan att en vakt märker en, ingen eld kan spridas till den enda bron till en shrine, plus tillståndsmaskinsreglerna från ovan. De körs på den heta delen efter varje redigering, vilket är billigt eftersom det är allt som kan ha ändrats, och när en kontroll misslyckas returnerar den rutten eller kedjan av saker som bröt mot regeln.

Leveldesigners ritar redan sådana här kartor för hand. Ron Gilberts [puzzle dependency charts](https://grumpygamer.com/puzzle_dependency_charts) är i princip detta för äventyrsspel, och [Dormans](https://pcgworkshop.com/archive/dormans2010adventures.pdf) genererade actionäventyrsbanor från uppdragsgrafer med lås och nycklar redan 2010, så formen är inte ny. Skillnaden här är att motorn fyller i det mesta automatiskt, och agenten läser av det efter varje redigering.

## Många agenter, en scen

En riktig bana rörs av många händer, så när agenter väl är bra nog att redigera en är nästa steg att köra flera stycken samtidigt. Det går snabbare och var och en får en mindre kontext att jobba med, men det väcker också liv i alla problem som spelstudior redan har med fler än en person i samma bana, plus några nya.

### Dela upp efter roll

Det självklara sättet att dela upp är efter roll, precis som en studio gör: en agent för layout, en för ljussättning, en som kopplar ihop gameplay. Smygbanan från förra kapitlet visar vad som är fel med det. Facklan var ljussättarens beslut och vakten var designerns, och agenter som delas upp på samma sätt har samma blinda fläck. Ljusagentens jobb är att korridoren ska synas bra på skärmen, och inget i dess verktyg berättar att vakten plötsligt kan se spelaren.

Kartan kan lösa det, eftersom den har koll på vems grejer som tillhör vem, så när ljusagentens fackla når vakten skulle ändringen kunna vänta tills gameplay-agentens kontroller har passerat. Men varje rum har både ljus och gameplay, så nästan varje ändring skulle sluta med att vänta på någon annans granskning. Därför tror jag inte att roll är rätt snitt.

### Det hände när jag skrev det här inlägget

Jag stötte på en liten variant av rolluppdelningen när jag gjorde smygfiguren till det här inlägget. Jag lät en agent göra banlayouten som en grå blockout med namngivna banor och markeringar (spelarens rutt, vaktens patrullering, var facklan placeras) och en andra agent fixa utseendet: material, ljussättning, rendering. Överlämningen bestod av en kort anteckning om vad den andra agenten inte fick ändra på. Layouten fungerade dock bara om månskenet kom från ett visst håll, och det var en ljusinställning, så den tillhörde den andra agenten. Med dess standardvärde krympte skuggremsan till ungefär 1,6 m och smygrutten slutade fungera, så anteckningen var tvungen att förklara det i detalj.

En annan agent som jobbade på en annan figur la till en import av en fil den inte hade skrivit än, och hela inlägget kraschade medan jag hade det öppet. Det var inget fel på det den byggde, den råkade bara landa en halv ändring i en arbetsyta som någon annan använde.

### Dela upp efter feature istället

Det jag hade i åtanke liknar mer hur ett team delar upp en stor ändring i pull requests. En starkare modell, eller bara en dyrare körning, tittar först på hela ändringen, säg "lägg till en smygflygel med ett valv, ett vaktrum och en bakväg in", och bryter ner den i features som inte rör varandra: valvet, vaktpatrullen och dess larm, bakvägen. Varje feature går till en agent som gör allt, layout, ljus och logik, så facklan och vakten som ser med hjälp av den får samma ägare. Sedan syr en annan agent ihop funktionerna.

Jag är inte 100 % säker på det här, mest för att två features som ser separata ut i en plan (bakvägen och vaktrummet) ändå kan sitta ihop, genom en siktlinje via en dörröppning eller en larmkabel, vilket en planerare som utgår från en beskrivning missar. Så jag tror att det måste ligga ovanpå interaktionskartan. Planeraren föreslår uppdelningen och kartan kontrollerar den: om två features hänger ihop slås de antingen ihop till en eller så får den ena vänta på den andra. Gjort på det sättet handlar uppdelningen i princip om att dela upp kartan i kluster med så få kopplingar mellan sig som möjligt, vilket är ett klassiskt grafproblem, och planerarens jobb krymper till att namnge klustren och skriva en brief för varje.

Det finns ett hönan och ägget-problem för en ny bana, eftersom det inte finns någon karta förrän något har byggts. Jag skulle låta planeraren skissa en först, bara gissningar precis som de föreslagna kanterna i kapitel 6, dela upp utifrån den och kontrollera uppdelningen på nytt allteftersom den verkliga banan byggs.

### Ihopsyning

Agenten som syr ihop allt behöver då bara hantera kopplingarna mellan olika features, vilket borde vara de få som uppdelningen inte kunde undvika. Allt inuti en feature har redan kontrollerats av agenten som byggde den, så ihopknytarens kontroller är de som gäller hela banan: går det fortfarande att nå valvet, når larmet båda rummen, finns det någon väg som rundar vakten helt? När en kontroll misslyckas talar kartan om vilken feature som orsakade det, och den skickas tillbaka till den featurens agent tillsammans med rutten, istället för att agenten som syr ihop försöker lappa ihop det i blindo.

### Köra samtidigt

Ingen uppdelning är perfekt, så vissa ändringar kommer ändå att landa på samma ställe samtidigt. Scenfiler är redan ökända för att hantera flera personer dåligt. En Unity-scen är en enda stor YAML-fil, vilket är anledningen till att Unity skickar med ett [merge tool](https://docs.unity3d.com/Manual/SmartMerge.html) enbart för scener och prefabs, och många team låser scenfiler istället. Unreal gick åt andra hållet med [One File Per Actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/one-file-per-actor-in-unreal-engine), där varje actor får en egen fil, så att folk kan jobba i samma karta så länge de inte rör samma actor.

Agenter gör det värre, eftersom man vill köra flera samtidigt och de stannar inte upp för att kolla vem mer som är i rummet. Interaktionskartan är dock ett hyfsat svar på vem som påverkas. Om två ändringar påverkar delar av kartan som inte överlappar kan de köras sida vid sida. Om de överlappar får den andra vänta och sedan kontrollera igen mot den första. Det är mer finmaskigt än att låsa en fil, och det fångar ändringen som har sönder något två rum bort.

### En enda sanningskälla

Det mer förrädiska felet är när två agenter motarbetar och ångrar varandras ändringar. Agenten för bakvägen rensar bort en trave lådor i vaktrummet så att det finns en lucka som spelaren kan smyga igenom, agenten för vaktrummet staplar tillbaka dem eftersom dess rum ser tomt ut, och båda har rätt enligt sina egna kontroller, så inget hindrar dem från att hålla på fram och tillbaka i all oändlighet. Därför borde varje ändring gå via kartan, med information om vem som gjorde den och vad den skyddade. Då ser vaktrumsagenten "flyttades för att öppna smygrutten" och måste inreda rummet på något annat sätt, eller lämna över beslutet till den som äger kontrollerna för hela banan, en designer eller en lead-agent.

Ändringar borde också landa helt eller inte alls (som den halvskrivna importen ovan), och de abstrakta handlingarna från kapitel 3 är redan rätt enhet för det: en handling plus de kontroller den utlöser.

### Vad människan ser

Relationerna hjälper till på den mänskliga sidan också. Ingen granskar en diff med fyrtio ändrade transform-värden, men samma ändring uttryckt som relationer lyder mer i stil med "lådorna står inte längre vid vaktrummets dörr, och vaktposten är nu vänd mot bakdörren", vilket en designer faktiskt kan titta igenom innan det åker in. Med flera agenter är det värt att gruppera det per agent och flagga varje ändring som rörde någon annans grejer, eftersom det är de som har sönder saker två rum bort.

Inget av detta är byggt, bortsett från den biten som råkade hända av misstag när jag gjorde det här inlägget.

## Det körs, men skalar det?

Runtime-lagret och kontrollerna användes på riktigt då. Resten av det här kapitlet handlar om hur jag skulle gå tillväga för att skala upp det, och jag har inte kört något av det.

### Fler än en motor

Det finns ett tunt runtime-lager under de abstrakta handlingarna. `attach(roof, walls.top)` vet inte vilken motor det körs i, lagret mappar det mot Unity, Godot eller Unreal. Idén var att täcka alla tre med moduler för de enklaste uppgifterna, och för allt mer detaljerat skulle modellen fortfarande skriva motorspecifik kod.

**[FIGURE adapters: one attach call fanning out to Unity, Godot and Unreal]**

### Fler objekt

De flesta paren från kapitel 3 är två saker i motsatta ändar av banan som aldrig kommer att spela någon roll för varandra, och att bara behålla varje objekts närmaste grannar är skillnaden nedanför.

**[FIGURE scaling: relations to compute as a scene grows: every pair against nearest neighbours only]**

Per redigering borde arbetsinsatsen följa storleken på ändringen, inte banans storlek. Den lokala omkontrollen från kapitel 3 gör redan det för de spatiala kontrollerna, och att följa interaktionskartans kopplingar skulle göra detsamma för logiken.

### Kontroller som inte kräver någon modell

En stor del av kostnadsbesparingarna kom från att flytta kontroller bort från modeller. Lämnad åt sig själv kontrollerar en agent sitt arbete genom att läsa tillbaka noder eller ta en skärmdump och titta på den, och det kostar tokens varje gång, medan en deterministisk funktion som gör samma kontroll i princip är gratis och ger samma svar vid varje körning. De spatiala kontrollerna fungerar alla så. Överlappning, stöd och vilket håll soffan är vänd åt är bara några rader kod var mot motorns colliders.

Genererad C# gick via [Roslyn](https://github.com/dotnet/roslyn), kompilatorplattformen för .NET, innan den ens kom i närheten av Unity. Jag började med att använda den för kompileringskontroller och lade senare till analysregler och kontroller för felaktig API-användning, allt utan att behöva hålla en Unity-instans igång för dem.

**[FIGURE check-costs: where each check runs: model calls against deterministic checks, and what each costs]**

En deterministisk kontroll behöver dock fortfarande motorn för att få svar, och motorer är inte billiga att starta. Godot körs headless och kommer igång på några sekunder, medan Unity i batch-läge på ett riktigt projekt tar betydligt längre tid (en del av anledningen till att C#-koden gick via Roslyn). För allt som faktiskt kräver motorn skulle jag ha en varm process igång per agent och ta en ögonblicksbild av scenen före varje teständring, så att ett misslyckat försök rullas tillbaka i minnet i stället för att ladda om banan från disk.

### Ett helt spel

Ett riktigt spel består av massor av banor, och en öppen värld är en enda gigantisk bana som aldrig får plats i minnet samtidigt. Motorer hanterar redan det vid laddning: Unreals [World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine) delar upp världen i ett rutnät av celler som strömmas in baserat på avstånd, och Unity-spel laddar scener additivt. Jag skulle låta agentens vy följa samma chunks. Chunken som redigeras är aktiv och läses in i sin helhet, dess grannar får en sammanfattning, och allt annat blir en rad var.

Interaktionskartan är det som gör det säkert, eftersom mycket av det viktiga korsar olika chunks. En nyckel som plockas upp i en bana öppnar en dörr i en annan, och en flagga som sätts av en boss avgör vad en NPC säger tre banor senare. De kopplingarna sparas i varje banas sammanfattning (den här banan sätter `boss_done`, den där läser av det). Så en kontroll i stil med "varje dörr har en nyckel du kan nå före den" kan köras över hela spelet utan att ladda in något av det.

### Vad det kostar i den skalan

Kapitel 4:s kostnad per godkänd placering är fortfarande siffran som spelar roll, bara summerad över tusentals redigeringar istället för en handfull. Kontexten per redigering borde hålla sig någorlunda konstant allteftersom banan växer, eftersom modellen bara någonsin läser den aktiva delen. Men antalet redigeringar växer med banan, och det gör även andelen redigeringar som rör vid något som har mycket beroende av sig. Så kostnaden för en hel bana kokar ner till hur många försök varje redigering kräver och hur mycket av kartan varje redigering drar med sig, vilket jag inte har mätt och är det första jag skulle vilja ha en siffra på.

Allt jag faktiskt körde är dock fortfarande banor som man skulle kunna slänga ihop på en eftermiddag. Hur långt agenter kan komma på egen hand med något i indiestudiostorlek, eller AAA, är en helt annan fråga, och det är ämnet för nästa inlägg, _How far can agents take a game?_, som kommer snart.

## Öppna problem

### De andra 2 %

Min gissning är att det mesta av de 2 % placeringar som fortfarande fallerar beror på hur objekt interagerar när något väl rör sig: saker som placerats bra men som clippar så fort något knuffar till dem, staplar som ser stabila ut och ramlar, en dörr som svänger in i en hylla. En agent kan trycka på play och hålla koll på en del av detta, men den måste veta vad den ska peta på, och det kostar en körning varje gång.

En del av det är billigt att fixa, eftersom fysikmotorn redan vet när colliders överlappar, och att förlita sig mer på den för clipping handlar mest om att fråga den. En collider som inte matchar sin mesh är lika billig, du jämför bara de två formerna i kod (det var så de 18 % i kapitel 4 mättes upp).

Relationerna är en bra beskrivning av en bana innan något rör sig, och när saker väl rör sig kan motorn simulera det exakt genom att stega fysiken headless och rapportera vad som hände. Kontrollen i kapitel 4 gör redan detta för hopp: den provar vartenda ett med spelarens riktiga controller. Så nästa steg jag skulle ta vore att förlita mig mer på simulering som en kontroll, ge staplar några sekunders fysik och faktiskt svänga upp dörrarna, innan jag tar till en tränad modell av samma fysik.

En världsmodell skulle dock fortfarande kunna vara användbar för sållning. När det finns för många potentiella placeringar för att kunna simulera varje enskild, skulle en tränad modell kunna sålla bort de uppenbart dåliga först och låta motorn kontrollera det som blir kvar.

**[FIGURE world-model: the engine answers after you pick a setup; a world model predicts before you pick]**

VLA-modeller (vision-language-action models) är den andra kandidaten, för uppgifter som kräver en titta, agera, titta igen-loop. En agent med skärmdumpar gör redan en långsam version av det, och varje titt kostar en hel bild och en modelltur. VLA:er är byggda för precis den loopen, men de är främst tränade på robotdemonstrationer, så att rikta en mot editor-åtgärder vore ett forskningsprojekt i sig. Hur som helst är det något jag skulle A/B-testa mot enbart en frontier-modell, vilket kanske räcker gott och väl.

### Generera delarna

Det ställe där jag faktiskt skulle använda en tränad modell just nu är för att skapa prylarna som placeras ut. Meshy och Tripo publicerar båda forskning: [Meshy T2](https://arxiv.org/abs/2607.28675) gör om en bild till en mesh på i median 6 sekunder med en begärd vertex-budget, och Tripos [OmniPart](https://arxiv.org/abs/2507.06165) genererar ett objekt som separata, redigerbara delar. Att koppla in en sådan handlar mest om att agenten ber om en asset istället för att välja en ur ett paket.

En genererad mesh kommer med vilken pivotpunkt, skala och framåt-axel som generatorn nu gav den, och utan collider eller sockets, så innan den hamnar någonstans behöver den en deterministisk vända: sätt pivotpunkten vid basen, skala den till vad solvern efterfrågade, bygg en collider (en konvex dekomposition som [CoACD](https://github.com/SarahWeiii/CoACD) fixar det), lista ut dess sockets, och skicka den sedan genom samma kontroller som allt annat.

Det mesta som kallas för en världsmodell just nu spottar ur sig video. [Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/) och Microsofts [Muse](https://www.nature.com/articles/s41586-025-08600-3) genererar bildrutor, inte objekt du kan öppna i en editor. World Labs [Marble](https://docs.worldlabs.ai/marble/export/mesh) kommer närmast, eftersom den exporterar en förenklad collider-mesh för fysik och en texturerad mesh, även om deras egna dokumentation säger att man får räkna med hål och lösa fragment i meshen. Men när världsmodeller väl blir mer koherenta tror jag att en hyfsad medelväg är att låta en generera en videotur av en scen från alla vinklar, i MTV Cribs-stil, och skicka det till en mellanliggande modell som sköter mesh-genereringen och vad mer motorn nu behöver. Marbles export är redan en grov version av det.

### JIT-styrning

Bitbiten jag inte hann bli klar med var att styra modellen medan den jobbar. Det handlar mest om att sätta kontrollpunkter i agentloopen och skicka in nya instruktioner medan den fortfarande körs, istället för att vänta på att den blir klar och korrigera den i efterhand. En lång redigering kan gå fel halvvägs, och motorn sitter oftast på den informationen långt innan modellen ens letar efter den. Om en låda den just placerade svävar eller clippar in i en vägg, finns det i relationerna i samma sekund den landar, och en kontrollpunkt kan skicka tillbaka det direkt innan modellen bygger de kommande fem sakerna ovanpå.

### Läsa scenen direkt

Istället för relationsvyn skulle man kunna träna en modell som läser scentillståndet direkt. Idén var att packa scentillståndet i kompakta bitsekvenser: ett första block av bitar för tillstånd (tillståndsvektorer, flaggor och så vidare), sedan bitblock på några bitar var som kodar talen för specifika tillstånd. Det konverteras deterministiskt till och från JSON, så motorsidan behöver knappt göra någonting, och en Qwen-modell skulle finjusteras till att läsa bitarna istället för JSON. Jag kom dock aldrig så långt som till finjusteringen, så allt det här är fortfarande bara en idé.

Det finns prejudikat för detta. [SpatialLM](https://arxiv.org/abs/2506.07491) läser punktmoln genom en encoder och spottar ur sig strukturerade layouter, och [GraphToken](https://arxiv.org/abs/2402.05862) tränar grafkodningar som en språkmodell lär sig att läsa. Att klistra in en lista med tal i en prompt tränar inte den kopplingen, vilket är den biten som finjusteringen skulle göra.

Om det faktiskt sparar något beror dock på tokeniseringen. Qwens tokenizer delar upp tal i enskilda siffror, så en 32-bitars float utskriven som nollor och ettor kostar exakt 32 tokens, medan "3.14159" kostar 7. För en liten scen (10 objekt, vart och ett med en position, en rotation och en hastighet, alltså 100 floats) blir det 811 tokens som JSON, 704 som rena tal och runt 3 300 som bitar, så utskrivet som text kostar bitarna ungefär 4 gånger mer än JSON. Så blocken skulle behöva skickas in som egna tokens, en per block istället för en per bit, och ett block på några bitar är betydligt mindre än en hel float till att börja med.

**[FIGURE token-count: tokens for the same scene state as JSON, as digits and as bits, counted with the Qwen tokenizer]**

Med den här typen av mappning inspelad för ungefär 500 spelsessioner, ett par hundra timmars spelande, skulle man även kunna träna Qwen att förutsäga nästa tillstånd på samma sätt som den förutsäger nästa token, där varje steg är en av dessa bitsekvenser. Det är en världsmodell som matar ut motortillstånd istället för video, och eftersom bitarna avkodas rakt till JSON kan vad den än förutspår skickas in i motorn och kontrolleras precis som allt annat. Det närmaste jag känner till är [Wang et al.](https://arxiv.org/abs/2406.06485), som lät LLM:er förutsäga nästa tillstånd i textspel utskrivna som JSON, och GPT-4 nådde som högst 59,9 % på övergångar där någonting faktiskt förändrades (dock utan någon träning för det). Jag har inte testat något av det här, men jag ville skriva ner det någonstans.

Det mesta som modellen var dålig på här behövde egentligen inte vara dess uppgift. Motorn ger den scenen som relationer och solvern har hand om siffrorna, så det som återstår för modellen är att lista ut vad personen vill ha, och det kräver fortfarande en riktig människa i andra änden. Det finns mycket här som jag inte hann bli klar med (interaktionskartor, JIT-styrning, specialistmodellerna, bitarna), så se den andra halvan som en lista över saker jag skulle testa härnäst :)

~ A.
