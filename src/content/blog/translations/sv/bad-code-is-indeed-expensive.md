---
title: "Dålig kod är faktiskt dyrt"
date: 2026-11-29
tags: [startups, engineering, ai, rant]
description: "”Optimera inte för tidigt” var ett råd för folk som redan skriver hyfsad kod. En rant om startups som skalar genom att köpa större burkar, bränner tokens som om de vore gratis och skeppar en markdown-fil som sin kärn-IP."
toc: true
---

Jag börjar bli trött på slopkod. Typ genuint förbannad på det vid det här laget. Jag har sett massor av startup-kodbaser med samma skalningsplan, vilket är ingen plan alls och i bästa fall någon skit som att skala vertikalt/horisontellt och bränna mer pengar, och när man frågar om effektivitet får man samma svar varje gång: ”optimera inte för tidigt, bro” eller något skit i stil med ”överkonstruera inte det här, bro”. Om du någonsin har sagt det till mig, hej, det här är till dig :)

Och visst, jag fattar. Jag fattar varför man vill röra sig snabbt, jag fattar att de flesta startups dör för att ingen vill ha produkten och inte för att databasen var långsam. Men om det finns en faktisk ingenjör i teamet så är det lugnt att tokenmaxxa sig fram till en demo, det är lugnt att bränna pengar på en större burk i några månader, men liksom, **gör åtminstone _LITE_ skalbarhetsgrejer.** Snälla 😭

## ”Optimera inte för tidigt”

Ja bro, Donald Knuth pratade nog inte med ditt dumma arsle när han sa den där skiten. Det är för folk som vet vad fan de sysslar med. Hans ord:

> We should forget about small efficiencies, say about 97% of the time: premature optimization is the root of all evil. Yet we should not pass up our opportunities in that critical 3%.

Det är från en artikel från 1974, [_Structured Programming with go to Statements_](https://doi.org/10.1145/356635.356640), och målgruppen var folk som redan skrev hyfsad kod. Knuth sa till _dem_ att inte slösa en vecka på att trimma klockcykler i en loop som körs två gånger om dagen, han sa inte till någon att slösaktig kod är okej. Och den andra meningen är hela poängen, **det FINNS kritiska 3 %** och det är meningen att du ska hitta dem, vilket du bara kan göra om du _vet vad du gör_.

Så rådet var en broms för experter, och någonstans på vägen förvandlades det till ett **frikort för alla andra**. Nu har det bara blivit en ursäkt som folk slänger ur sig innan de tar till tokenmaxxing och slutar använda sina jävla gudagivna hjärnor.

Den andra saken som glöms bort är att arkitektur och optimering är två helt olika uppgifter. Ingen ber dig att handsnickra assembler på dag ett. Bra arkitektur är vad som gör framtida optimering _möjlig_, det handlar om systemgränser, datamodellen och att ha koll på var tillståndet bor, så att när den långsamma biten väl dyker upp kan du fixa den på ett enda ställe. Slopkod är kod som du **inte kan optimera alls** utan att först skriva om den från grunden.

## Skalning

Inte helt olikt tokenmaxxing-approachen ser jag folk kasta pengar på skit de inte kan fixa. Laddar sajten långsammare? Äh skit i det, vi förångar halva Stilla havet för att köra fable 6.9 och migrera vår skit till Go av någon anledning och flytta det till en Nvidia Blackwell-VM på Google med något jävla idiot-javascriptramverk och typ 500 React-komponenter på landningssidan.

Horisontell skalning är inte heller gratis, det kräver också arkitektur. Dina tjänster måste vara tillståndslösa, ingenting viktigt får leva i minnet på en enskild maskin, två kopior av samma grej kan inte slåss om samma rad. Mycket slop kan inte skalas ut rent av exakt den anledningen, så den verkliga planen landar till slut i en allt större burk, och **den vägen tar slut**.

De flesta startups lever på molnkrediter under startfasen så det märks inte på ganska länge, men notan ska alltid betalas förr eller senare. [AWS Activate](https://aws.amazon.com/startups/credits) ger upp till \$200 000 om du kom in via en accelerator eller ett riskkapitalbolag, [Google](https://cloud.google.com/startup/ai) erbjuder AI-startups upp till \$350 000 över två år, [Microsoft](https://www.microsoft.com/en-us/startups) upp till \$150 000, så under det första eller andra året syns slöseriet aldrig på en faktura och allt är toppen. Sedan tar krediterna slut och wow, plötsligt bryr sig alla om effektivitet, i _exakt_ samma ögonblick som du har användare, ett team och noll tid att skriva om något. Vem kunde ha anat det lol

För att vara rättvis mot ”ship fast”-gänget så var [Twitter](https://www.technologyreview.com/2009/04/01/214481/the-secret-behind-twitters-growth/) en fail whale i ett par år och överlevde, de hade pengarna och användarna för att skriva om delar av backendet medan det brann. [Friendster](https://spectrum.ieee.org/social-networking-friended) hade också användarna, och sajten blev så seg (sidor tog upp emot **40 sekunder** att ladda, enligt [NYT](https://www.nytimes.com/2006/10/15/business/yourmoney/15friend.html) på den tiden) att folk drog till MySpace. Du behöver inte bygga för en miljon användare dag ett. Du behöver bara undvika att bygga något som måste kastas i soporna vid tiotusen.

![Design stamina: no design is faster at first, then good design overtakes it at the design payoff line](/assets/blog/bad-code-is-indeed-expensive/design-stamina.svg)

Martin Fowler ritade det här redan 2007 och kallade det för [Design Stamina Hypothesis](https://martinfowler.com/bliki/DesignStaminaHypothesis.html) (omritad här). Utan design får du ut funktioner snabbare i början, men sedan planar det ut, eftersom varje ny feature måste slåss mot allt du redan skeppat. Bra design börjar långsammare och fortsätter hålla farten. ”Move fast”-folket pratar bara om den vänstra sidan av den linjen, och om du överlever tillbringar du i princip hela ditt liv på den högra sidan av den.

## Tokens

”Optimera inte för tidigt” skrevs för mjukvara där ytterligare en användare i princip kostar noll, så en långsam app med tio användare är ett problem du har råd att ta senare.

Det stämmer inte längre om det finns en modell i loopen. Varje anrop är en faktura, **från allra första början**, så slöseriet syns på första räkningen och tillväxt bara multiplicerar det. Du kan växa och förlora _mer_ pengar för varje användare du får, och det är inte hypotetiskt, [TechCrunch rapporterade](https://techcrunch.com/2025/08/07/the-high-costs-and-thin-margins-threatening-ai-coding-startups/) förra året att Windsurfs marginaler var ”mycket negativa” och att AI-kodningsverktyg i allmänhet körs med neutrala eller negativa marginaler på grund av vad modellerna kostar.

Jag stötte på det här när jag byggde agenter som redigerar banor i spel (jag skrev om det [här](/blog/spatial-comprehension-in-llms/)). Lämnad åt sig själv kontrollerar en agent sitt eget arbete genom att läsa tillbaka saker eller ta en skärmdump och titta på den, och det drar tokens varje gång. En vanlig funktion som gör samma kontroll är i princip gratis och ger samma svar vid varje körning. Och när jag körde om en mindre version med samma modell och samma prompt, räckte det med att ge den ett par verktyg på högre nivå istället för rå motoråtkomst för att göra körningarna 3,6 till 6,4 gånger snabbare och sänka kostnaden för en körning från \$1.84–2.84 till \$0.59–0.99. Inget av det krävde någon stor omskrivning, det var ett designbeslut som togs tidigt.

Och kan vi för fan prata om det faktum att ingen kommer ihåg att `codex` och `claude-code` och vad fan du än använder är helt subventionerat? Prenumerationspriserna är KRAFTIGT subventionerade. Till alla tokenmaxxers: **Vad ska ni ta er till när de här subventionerna tar slut?**

Tror ni mig inte? Här är min egen `ccusage` från de senaste tre månaderna (jag körde typ tre claude ultra för \$200 styck)

```graph-table
# ccusage monthly
| Month | Agents | Total tokens | Cost (USD) |
|---|---|---:|---:|
| 2026-09 | Codex, OpenCode | 1,882,470,300 | $1,238.15 |
| 2026-10 | Claude, Codex, Hermes, OpenCode | 22,887,168,612 | $7,005.57 |
| 2026-11 | Claude | 23,525,411,510 | $8,503.50 |
|---|---|---:|---:|
| Total | | 48,295,050,422 | $16,747.22 |
```

Bara november är tokens värda runt **\$8 500** till API-priser, för \$600 i prenumerationer, alltså ungefär 14x, och då håller jag _inte ens på och tokenmaxxar_.

## Din prompt är inte en produkt

Den andra grejen som har drivit mig till vansinne är hur många startups där ute, med faktiskt riskkapital i ryggen, som är helt bekväma med att en markdown-fil är deras **hela IP**. Visst finns det LITE mer grejer runt omkring, en frontend, ett auth-flöde, en databas, men kärnan i produkten, delen som ska vara själva grejen, är en gigantisk prompt utan några abstraktionslager under sig.

Och det faller samman i samma sekund som du försöker skala upp det. En prompt har inget av det som får kod att skala med ett team. Inget är isolerat, så att ändra en enda mening kan förändra beteendet överallt. Du kan inte riktigt testa den så som du testar en funktion. Två features i samma fil tävlar om modellens uppmärksamhet, så feature tolv tar längre tid att skeppa än feature två, och ingen kan längre styra grejen utan att paja något annat. För alla som har koll på vad fan de håller på med är det en mardröm att jobba i.

Det är inte heller mycket till vallgrav. Det finns ett [publikt GitHub-repo](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools) som helt enkelt samlar vad det påstår är systemprompterna för AI-produkter, Cursor, Windsurf, Devin, Lovable, v0, Replit, Perplexity, Claude Code och en hel drös till, och det har runt 145 000 stjärnor. Om ditt IP är en prompt finns det en ganska stor chans att det redan ligger på GitHub, och om det inte gör det kanske nästa modellsläpp bara skeppar din feature nativt. Grym vallgrav hörrni xD

> [I ärlighetens namn](#aside) Försäljning och distribution är superviktigt det med, och nuförtiden är en teknisk vallgrav ärligt talat kanske inte allt. Mitt problem är mer att när kunderna väl dyker upp, så är en prompt en fruktansvärd sak att fortsätta bygga vidare på :)

Innan någon svarar "men skills och CLAUDE.md är ju bokstavligen markdown-filer", ja jag vet, jag skeppar också skills. En markdown-fil som styrlager ovanpå riktig kod är helt okej, det är vad den är bra på. En markdown-fil som **hela systemet** är problemet. Det som fick mina level-editing-agenter att fungera var att flytta fakta till kod och typade verktyg och bara lämna intentionen till modellen, vilket är motsatsen till att trycka in allt i prompten och hoppas på det bästa.

## Gör åtminstone det här

Inget av det här kräver ett plattformsteam. Ha koll på vad en request kostar dig, använd den billiga modellen överallt där den funkar, kolla saker med kod överallt där kod kan kolla dem, håll dina tjänster tillståndslösa så att "fler burkar" faktiskt är ett alternativ, och välj en datamodell som du inte behöver migrera i panik veckan då du slår igenom. Det är typ, _ett par dagars tänkande_ i början.

Eller skit i det, ärligt talat, fortsätt skeppa slask, och om sex månader när fakturan växer snabbare än användarna och varje feature tar tre veckor, kom bara ihåg att någon på internet varnade dig :)
