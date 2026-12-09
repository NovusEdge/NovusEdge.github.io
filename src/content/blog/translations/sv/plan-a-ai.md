---
title: "Låt oss prata om Plan A"
date: 2026-09-11
tags: [ai, governance, compute, alignment, policy, essay]
description: "AI Futures Project vill att USA och Kina pausar superintelligens fram till 2040. Det är en bra plan. Sextio dagar efter att de publicerade den löste tiotusen agenter Navier-Stokes."
toc: true
pixel: thinking
---

## Tajmingen

Den 9 juli 2026 publicerade AI Futures Project [AI 2040: Plan A](https://ai-2040.com/). Den är nittio sidor lång. Förslaget går ut på att USA och Kina förhandlar till 2029, redovisar sina beräkningsresurser, släpper in varandras inspektörer i infrastrukturen, pausar frontier-träning och sedan ägnar ett decennium åt öppen alignment-forskning innan någon bygger något smartare än den smartaste människan. Superintelligens skjuts upp till 2040 och alla överlever.

Den 8 september 2026 meddelade OpenAI att [omkring tiotusen samordnade autonoma agenter hade hittat en singularitet vid ändlig tid i 3D Navier-Stokes-ekvationerna](https://openai.com/index/navier-stokes-solution/). Modellen bakom var en intern version ovanför GPT-6 Astra. De tog fram både ett analytiskt bevis och en Lean-formalisering, så resultatet är maskinkontrollerat snarare än bara ett påstående. De [avstod från att hämta ut miljonen dollar](https://www.quantamagazine.org/ai-has-solved-one-of-maths-1-million-millennium-prize-problems-20260908/) och framställde det hela som en lägesrapport om hur snabbt det här går.

Det är sextio dagar, och den första milstolpen i Plan A är 2029.

Plan A är det mest detaljerade förslag jag har läst på hur länder skulle kunna komma överens om att sakta ner AI-utvecklingen. Jag tycker det är värt att ta på allvar. Min främsta invändning handlar om hur mycket som bygger på att kunna observera vad andra parter gör.

## Vad Plan A säger

De nämner [två utfall som de anser vara oacceptabla](https://ai-2040.com/about): att mänskligheten förlorar kontrollen över AI, eller att en liten grupp chefer och makthavare slutar med ett tillfälligt monopol på superintelligens. Att den andra punkten finns med spelar roll, och många som debatterar det här håller bara koll på den första.

Kärnprinciperna är att vinna tid, fullständig transparens i forskningen, bred spridning av AI samt reversibilitet. Tidslinjen ser ungefär ut så här: År 2029 förhandlar de båda sidorna och pausar frontier-träning, deklarerar sina beräkningsresurser och granskar leverantörskedjorna. Mellan 2030 och 2035 återupptas forskningen i stor skala inom människans gränser under reglering med safety cases. År 2035 stoppas allt på mänsklig toppexpertnivå, och resten av decenniet ägnas åt alignment, verifiering, säkerhet och offentlig debatt innan någon går vidare.

Tillsynsmekanismen de landar i är compute governance, tillsammans med vad de kallar ömsesidigt garanterad förstörelse av beräkningskraft. Beräkningskraft är flaskhalsen eftersom beräkningskraft är fysisk, och fysiska saker går att räkna.

Om varför Kina skulle gå med på det skriver de:

> alla som oroar sig för förlorad kontroll borde tycka att den här planen är en förbättring, liksom alla som oroar sig för maktkoncentration, med undantag för de personer som makten automatiskt skulle koncentreras hos

Jag tror inte att en delad oro för de riskerna räcker för att få till ett avtal. Förhandlarna har också inrikespolitiska påtryckningar, institutionella intressen och skäl att misstro varandra. Jag skulle vilja veta hur avtalet håller när de motiven krockar med de uttalade målen.

## Självförbättring kräver inte mer beräkningskraft

Plan A behandlar beräkningskraft som flaskhalsen. Räkna chippen, räkna halvledarfabrikerna, håll koll på strömförbrukningen, så vet du vem som kan göra vad. För förträning av en frontier-modell från grunden stämmer det i stort sett.

Problemet är att självförbättring inte kräver mer beräkningskraft. Det kräver mjukvarudistribution, och mjukvarudistribution är omöjlig att spåra.

Se på vad som redan skeppas. [Tinker](https://thinkingmachines.ai/tinker/), från Thinking Machines, låter dig skriva en träningsloop på din bärbara dator och köra LoRA-finjusteringar över deras distribuerade GPU:er via fyra primitiver. [Engram](https://engram.com/) tog in 98 miljoner dollar för att bygga beständigt strukturerat minne för agenter, ett område jag själv har jobbat inom. Det här är inga exempel på superintelligens. De intresserar mig eftersom bättre träningsverktyg och minne kan förändra vad ett system klarar av utan att man behöver skala upp hårdvaran.

Författarna erkänner den möjligheten i [sitt antagandetillägg](https://ai-2040.com/supplements/plan-a-assumptions):

> det är möjligt att algoritmiska framsteg går att uppnå även med en väldigt liten mängd beräkningskraft

Om effektivitetsvinster kan ge mycket starkare system inom en befintlig tilldelning, kommer ett tak för beräkningskraft inte i sig att begränsa förmågan. Jag skulle vilja att avtalet förklarar hur man hanterar den möjligheten.

De medger också att de antar att hemliga projekt skulle kunna nå runt 1 % av beräkningskraften före avtalet utan att upptäckas, och medger sedan att den siffran ligger nära värsta tänkbara scenario. Jag har bott i Iran, och jag kan med viss säkerhet säga att man kan gömma väldigt mycket under jord, och att personerna vars jobb det är att hitta det inte är så bra på sitt jobb som de vill få dig att tro.

## Transparens i forskningen är inte transparens i modellerna

Det här håller jag helt enkelt inte med om. Plan A menar att total transparens

> gör det nästan omöjligt att medvetet träna in hemliga lojaliteter, partiskheter eller agendor i AI-system

Jag tror inte att publicering av tekniker säkerställer det. Träning och driftsättning innebär val kring datamix, preferensetiketter, instruktioner till granskare, konstitutioner och systemprompter. Om de valen förblir proprietära kommer en publicering av forskningen inte att berätta för en inspektör vilket beteende utvecklaren försökte träna in.

Det är värre än så, för även om jag hade de fullständiga vikterna och hela datasetet framför mig skulle jag inte pålitligt kunna hitta det. Anthropics [studie om sleeper agents](https://arxiv.org/abs/2401.05566) tränade in bakdörrar i modeller och körde sedan vanlig säkerhetsträning ovanpå det, och bakdörrarna fanns kvar. Större modeller höll fast vid beteendet hårdare. Adversariell träning lärde modellerna att dölja triggern i stället för att bli av med den.

Jag ser två separata krav: tillgång till den relevanta modellen och träningsloggarna, samt metoder som faktiskt kan upptäcka beteendet man oroar sig för. Transparens kräver båda delarna för att påståendet ska hålla. Kostnaden för att kontrollera detta är också en del av det som oroade mig i [inlägget om epistemisk kollaps](/blog/epistemic-collapse).

## När är forskning färdig

Säg att vi faktiskt har total transparens i forskningen. Vem avgör när något ska publiceras?

Forskning, testning och driftsättning kan överlappa. Jag skulle kunna ägna arton månader åt att utveckla en träningsteknik samtidigt som jag använder den internt och samlar in data från skarp trafik. Ett publiceringskrav kopplat till "färdigställande" skulle kunna låta mig hålla arbetet privat så länge jag fortfarande betraktar forskningen som pågående.

Om man försöker täppa till det genom att reglera själva mjukvaruutvecklingen slutar det med pappersexercis av EU-mått runt varenda företag som rör vid en modell, och utvecklingen kvävs därunder. Det är dåligt och det vill jag inte heller ha.

Jag skulle hellre titta på förhandsregistrering, som vid kliniska prövningar: anmäl körningen innan den startas. Det skulle ge publiceringskravet en tydlig trigger. Jag kunde inte hitta någon motsvarande trigger i Plan A:s krav på att publicera träningskörningar.

## Vad verifiering kan och inte kan göra

Deras bild av verifiering är att analytiker från flera länder går igenom de deklarerade listorna över beräkningsresurser, ställer frågor, ifrågasätter avvikelser och skickar inspektörer till varandras infrastruktur, så att båda sidor i slutet av året känner sig trygga med att den andra inte döljer mer än 1 % av sin AI-beräkningskraft.

Plan A föreslår att man ska stanna på samma nivå som mänskliga toppexperter år 2035, så en invändning om att övervaka en superintelligens missar den tänkta gränsen. Min oro handlar om huruvida kapacitetstaket håller, även när mjukvaran förbättras inom den tillåtna beräkningsbudgeten.

De rekommenderar tidiga investeringar i verifieringsforskning, vilket jag stöttar. Deras reservalternativ innefattar underrättelseinhämtning och satellitövervakning, standardutrustning och nätverkstappar, att stänga ner viss beräkningskraft tills bättre verktyg finns, eller att låta kapacitetsutvecklingen fortsätta i flera månader.

Jag förväntar mig ett rejält motstånd mot att stänga ner intäktsgenererande beräkningskraft. Om verifieringsverktygen dröjer och parterna vägrar acceptera den nedstängningen tillåter reservalternativet precis den utveckling som pausen var tänkt att stoppa.

Verifiering ger oss en känsla av att vi vet vad som pågår. Det är värt något, och samordning kräver en gemensam uppfattning. Men det är inte samma sak som kontroll, och jag tycker att dokumentet låter de två glida ihop.

## Ömsesidigt garanterad beräkningsförstörelse

Inramningen är en bra idé. Det är ett genuint hårt villkor, det är begripligt och det skapar ett stående incitament som faktiskt förändrar beteenden i stället för att bara beskriva gott uppförande. Jag gillar det som en nödlösning.

Jag är också orolig för hur folk skulle leva med det hotet.

Vi mår redan dåligt av den första versionen av detta. Kärnvapenavskräckning har genererat en bakomliggande fasa i åttio år och är numera djupt rotad i ungefär tre generationer. Beräknings-MAD är värre på ett specifikt sätt: kärnvapenavskräckning har en synlig, diskret utlösande faktor. Alla vet vad en avfyrning innebär. Beräkningsförstörelse utlöses vid en tröskel som ingen kan se, avgjord av verifieringssystem som jag precis har ägnat två avsnitt åt att argumentera för att de inte fungerar. Så oron kan aldrig fästa sig vid en specifik händelse, utan pågår helt enkelt hela tiden.

## Det jag gillar

Att sprida intelligens brett. Det här är principen jag skulle behålla och bygga vidare på, och det är här Plan A är som mest intressant, eftersom det är den del som faktiskt motverkar maktkoncentration snarare än kontrollförlust.

Om allt publiceras och alla med inferenshårdvara kan köra det får ingen monopol, eftersom ingen har någon hemlighet. Det är ett genuint svar på deras andra oacceptabla utfall, och det är ett bättre svar än vad de flesta i den här debatten har.

Jag skulle vilja ta det längre och göra det fysiskt.

Just nu bygger vi beräkningskraft på samma sätt som vi har byggt allt annat i trettio år. Koncentrera det, placera det någonstans med billig el och låt grannarna hantera bullret. Folk hatar det här, fullt förståeligt, och det finns lokalsamhällen på många platser som just nu strider mot datacenter om ljud, vatten och elnätsbelastning.

Jag skulle vilja undersöka möjligheten att sprida ut beräkningskraften över en stad och koppla ihop den med befintlig infrastruktur för el, vatten och värme. Att återanvända värmen skulle kunna gynna invånare som inte själva använder beräkningsresurserna.

Finland gör redan värmeåtervinningsdelen: ett datacenter i Espoo matar in spillvärme i fjärrvärmenätet för ett sexsiffrigt antal människor. Det löser inte de andra lokaliseringsproblemen, men det är ett exempel på lokal användning av värmen.

Den tekniska invändningen, att man inte kan träna utspritt över en stad på grund av sammankopplingens bandbredd, håller på att motbevisas av faktisk forskning. [DiLoCo](https://arxiv.org/abs/2311.08105) visade att man kan synkronisera betydligt mer sällan än vad alla antog. Prime Intellect tränade en 10B-modell över det öppna internet på frivilligt upplåtna GPU:er och [rapporterade en 400-faldig minskning av kommunikationsbandbredden](https://arxiv.org/abs/2412.01152) jämfört med standardmässig dataparallell träning. Nous Researchs DisTrO rör sig i samma riktning. Decentraliserad träning är ett aktivt forskningsprogram med konkreta resultat, inte ett tankeexperiment.

![En AI-designad modulär flytande plattform: solceller och beräkningsblock som står på pelare till havs, ritade som en sammanhängande struktur](/assets/blog/plan-a-datacenter.webp "Plattformen, som den illustreras i AI 2040: Plan A. https://ai-2040.com/")

Rapportens illustration kombinerar solenergi, batterier och beräkningskraft på en stor flytande plattform. Jag skulle gärna se att det byggdes, men det koncentrerar fortfarande hårdvaran till en enda plats. Det jag föreslår skulle i stället fördela den över en hel stad och ansluta den till befintlig infrastruktur.

## Deras öppna frågor

Tre av rapportens öppna frågor dröjde sig kvar hos mig.

Borde vi förbjuda forskning om ett nytt paradigm som skulle göra AI betydligt mer kapabel? Jag vet inte. Min magkänsla är att det finns en skarp brytpunkt där ute där någon kopplar rätt modul till en agent och så är det helt enkelt över, och den som hinner först har övertaget, och inget avtal överlever det. Men jag kan inte säga var den punkten är eller hur den ser ut, så jag tänker inte låtsas ha en färdig linje.

Borde vi kräva att tankekedjor förblir tolkningsbara? Egentligen inte, tror jag. Låt folk träna utan det kravet.

Dels för att det är en uppförsbacke som blir brantare i precis samma takt som insatserna ökar, och forskningsfältet vet redan om det. [Artikeln om övervakningsbarhet hos tankekedjor](https://arxiv.org/abs/2507.11473), undertecknad av ett fyrtiotal personer från OpenAI, DeepMind, Anthropic och METR, konstaterar öppet att läsbarheten är en skör slump i dagens träning och att vanligt optimeringstryck framkallar kodade eller fördunklade resonemang. Ett sådant krav fryser alltså fast en träningsregim bara för att bevara en bieffekt som ändå är på väg bort.

Jag är också bekymrad över granskningskapaciteten. En läsbar tankekedja är bara användbar om någon eller något faktiskt kan kontrollera den. Vid stora volymer kräver förslaget en förklaring av hur den kontrollen ska kunna skala och hur fel upptäcks.

Jag skulle hellre lägga mer forskning på begränsningar som införs under själva träningen och som kan utesluta specifika osäkra beteenden. Jag vet inte hur man formulerar sådana garantier, eller om en tillräckligt generell variant ens är möjlig. Men jag skulle vilja undersöka det jämsides med metoder för att inspektera vad en färdigtränad modell gör.

Borde vi låta AI bedriva AI-forskning? Ja, definitivt, men med samma grundtanke bakom.

Jag vill att modeller ska lära sig skäl för att välja en handling som fortfarande gäller i ovana situationer. Träningsexempel som belönar rätt beteende visar inte i sig att modellen har lärt sig de underliggande skälen. Den kan lika gärna lära sig en genväg som fungerar under träningen men havererar i andra miljöer.

Belöningsmodellering brottas redan med detta: en modell kan lära sig att tillfredsställa mätetalet utan att uppnå det avsedda målet. Jag har ingen lösning. Det är en forskningsinriktning jag gärna skulle finansiera, inklusive studier som lånar idéer från informationsteori och neurovetenskap.

## Två lager

Jag är intresserad av två typer av interventioner. Den ena skulle begränsa vilka beteenden som går att nå från den initiala konfigurationen. Den andra skulle forma de incitament som vägleder modellen medan den arbetar.

Båda skulle kräva validering. Mitt mål är att minska beroendet av att en människa sitter och läser transkript och korrigerar systemet i efterhand, men bara för att vi beskriver dessa interventioner betyder det inte att vi faktiskt kan bygga dem.

## Vad jag tycker

Jag hade en liknande oro när jag skrev om [Chat Control](/blog/chat-control-eu): hur mycket kan en skyddsåtgärd förlita sig på att människor fortsätter att upprätthålla den?

Uttalade regler överlever inte mötet med människor. De kräver kontinuerlig efterlevnad av människor som blir trötta, köps, byts ut, röstas ner och tröttnar. Övervakningssidan behöver bara vinna en enda gång. Sidan för en beräkningspaus måste vinna varje enskilt år fram till 2040.

Så det som är värt att bygga är det som inte kräver att någon fortsätter att välja det. Gör massövervakning arkitektoniskt omöjlig istället för olaglig, vilket är vad jag nosar på med [ØCLOAK](/portfolio/ocloak). Gör ensidig ackumulering av beräkningskraft strukturellt omöjlig istället för förbjuden i fördrag. Gör själva tillverkningsprocessen sådan att du inte kan träna förbi en viss gräns utan samtycke från ett antal andra personer, eftersom samtycket är ett fysiskt beroende snarare än en underskrift.

Jag har inte den designen, och den kanske är omöjlig. Jag vill undersöka det eftersom att hålla ett internationellt avtal vid liv under femton år också beror på uthållig efterlevnad genom förändringar av regeringar, personal och incitament.

Det andra jag vill säga, och jag kan ha fel om det här också, är att jag tror att Plan B är vad som faktiskt sker. Vi strider mot China, eller så ägnar vi ett decennium åt att förbereda oss för det. Jag tar ingen sida i det. Jag litar inte det minsta på teknikoligarkerna som styr det här i US, jag litar inte på Beijing heller, och det finns dagar då jag tänker att China kanske skulle göra ett bättre jobb med det, vilket känns obekvämt att skriva.

Jag vill inte att kontrollen över så här mycket beräkningskraft och rikedom koncentreras till ett fåtal händer. Jag vill ha skyddsmekanismer som sätter gränser för vem som än har makten, inklusive gränser de inte kan ta bort på egen hand. Att lämna över samma makt till en AI skulle inte lösa den oron.

Den första milstolpen i förhandlingarna är 2029. Före det skulle jag vilja ha tydligare svar om hur avtalet hanterar mjukvaruförbättringar, när offentliggörande blir obligatoriskt och vad som händer om verifieringsverktygen inte är redo.

~ A.
