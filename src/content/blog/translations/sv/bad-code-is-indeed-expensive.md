---
title: "Dålig kod är verkligen dyrt"
date: 2026-11-29
tags: [startups, engineering, ai, rant]
description: "”Optimera inte i förtid” var ett råd för folk som redan skriver hyfsad kod. En rant om startups som skalar genom att köpa större maskiner, bränner tokens som om de vore gratis och skeppar en markdown-fil som sin kärn-IP."
toc: true
---

Jag börjar bli trött på slop-kod. Alltså genuint förbannad på det vid det här laget. Jag har sett massor av kodbaser hos startups med exakt samma skalningsplan, vilket innebär ingen plan alls och i bästa fall någon skit som att skala vertikalt/horisontellt och bränna mer pengar. Och när man frågar om effektivitet får man samma svar varje gång: "optimera inte för tidigt bro" eller något i stil med "överarbeta inte det här bro". Om du någonsin har sagt det till mig, hej, den här är till dig :)

Och lyssna, jag fattar. Jag fattar varför man vill röra sig snabbt, jag fattar att de flesta startups dör för att ingen vill ha produkten och inte för att databasen var långsam. Men om det finns en faktisk ingenjör i teamet är det helt okej att tokenmaxxa sig fram till en demo, det är lugnt att bränna pengar på en större maskin i några månader, men liksom, **gör åtminstone _NÅGRA_ skalbarhetsgrejer.** Snälla 😭

## "Optimera inte i förtid"

Ja bro, Donald Knuth snackade nog inte med ditt dumhuvud när han sa det där. Det är till för folk som vet wtf de sysslar med. Hans ord:

> Vi borde glömma små effektivitetsvinster, säg ungefär 97 % av tiden: för tidig optimering är roten till allt ont. Ändå bör vi inte missa våra möjligheter i de där kritiska 3 procenten.

Det där är från en artikel från 1974, [_Structured Programming with go to Statements_](https://doi.org/10.1145/356635.356640), och målgruppen var folk som redan skrev hyfsad kod. Knuth sa åt _dem_ att inte slösa en hel vecka på att kapa klockcykler i en loop som körs två gånger om dagen. Och den andra meningen är hela poängen, **det FINNS faktiskt kritiska 3 %** och det är meningen att du ska hitta dem, vilket du bara kan göra om du _vet vad du håller på med_.

Nu är det bara en ursäkt folk drar till med innan de börjar tokenmaxxa och struntar i att använda sina jävla gudagivna hjärnor.

Den andra grejen som tappas bort är att arkitektur och optimering är två olika jobb. Ingen kräver att du ska handknåda assembler dag ett. Bra arkitektur är vad som gör det _möjligt_ att optimera senare, det handlar om avgränsningar och datamodellen och att ha koll på var tillståndet bor, så att när den långsamma delen dyker upp kan du fixa det på ett och samma ställe. Slop-kod är kod du **inte kan optimera överhuvudtaget** utan att skriva om den från grunden först.

## Skalning

Inte helt olikt metoden med tokenmaxxing ser jag folk kasta pengar på skit de inte kan fixa. Laddar webbplatsen långsammare? Äh skit i det, vi förångar halva Stilla havet för att köra fable 6.9, migrera vår skit till go av någon okänd anledning och flytta allt till en Nvidia Blackwell-VM på Google med något jävla skit-javascriptramverk och typ 500 react-komponenter på landningssidan.

Horisontell skalning är inte heller gratis, det kräver också arkitektur. Dina tjänster måste vara tillståndslösa, inget viktigt kan ligga i minnet på en enda maskin, två instanser av appen kan inte slåss om samma rad. Väldigt mycket slop kan inte skalas ut rent av just den anledningen, så den verkliga planen slutar med en allt större maskin, och **till slut tar det stopp**.

De flesta startups lever på molnkrediter i början så det märks inte på ett bra tag, men förr eller senare ska notan betalas. [AWS Activate](https://aws.amazon.com/startups/credits) ger upp till \$200,000 om man kommit in via en inkubator eller en riskkapitalist, [Google](https://cloud.google.com/startup/ai) erbjuder AI-startups upp till \$350,000 över två år, [Microsoft](https://www.microsoft.com/en-us/startups) upp till \$150,000, så under det första eller andra året syns slöseriet aldrig på en faktura och allt är frid och fröjd. Sedan tar krediterna slut och oj, plötsligt bryr sig alla om effektivitet, i _exakt_ samma ögonblick som man har användare, ett team och noll tid att skriva om någonting. Vem kunde ana det lol

För att vara rättvis mot "ship fast"-gänget: [Twitter](https://www.technologyreview.com/2009/04/01/214481/the-secret-behind-twitters-growth/) hade sin fail whale i ett par år och överlevde det, de hade pengarna och användarna för att kunna skriva om delar av backendet medan allt brann. [Friendster](https://spectrum.ieee.org/social-networking-friended) hade också användarna, och sajten blev så seg (sidor tog upp till **40 sekunder** att ladda, enligt [NYT](https://www.nytimes.com/2006/10/15/business/yourmoney/15friend.html) på den tiden) att folk flydde till MySpace.

![Design stamina: ingen design är snabbare i början, sedan kör bra design om vid linjen för design payoff](/assets/blog/bad-code-is-indeed-expensive/design-stamina.svg)

Martin Fowler ritade detta 2007 och kallade det [Design Stamina Hypothesis](https://martinfowler.com/bliki/DesignStaminaHypothesis.html) (omritad här). "Move fast"-folket pratar uteslutande om den vänstra sidan av den linjen, men om du överlever spenderar du i princip hela ditt liv på den högra sidan av den.

## Tokens

"Optimera inte i förtid" skrevs för mjukvara där ytterligare en användare i princip kostar noll, så en långsam app vid tio användare är ett problem du har råd att ta itu med senare.

Det stämmer inte längre om det finns en modell med i loopen. Varje request är en utgift, **redan från den allra första**, så spillet syns direkt på första fakturan och tillväxt bara multiplicerar det. Du kan växa och förlora _mer_ pengar för varje användare du får, och det är inte teoretiskt, [TechCrunch rapporterade](https://techcrunch.com/2025/08/07/the-high-costs-and-thin-margins-threatening-ai-coding-startups/) förra året att Windsurfs marginaler var "mycket negativa" och att AI-kodningsverktyg i allmänhet kör på neutrala eller negativa marginaler på grund av vad modellerna kostar.

Jag stötte på det här när jag byggde agenter som redigerar banor i spel (jag skrev om det [här](/blog/spatial-comprehension-in-llms/)). Lämnad åt sig själv kollar en agent sitt eget arbete genom att läsa tillbaka saker eller ta en skärmdump och titta på den, och det drar tokens varje gång. En vanlig enkel funktion som gör samma kontroll är i princip gratis och ger samma svar vid varje körning. Och när jag körde om en mindre version med samma modell och samma prompt så räckte det med att ge den ett par verktyg på högre nivå i stället för rå motoråtkomst för att göra körningarna 3,6 till 6,4 gånger snabbare och sänka kostnaden för en körning från \$1.84–2.84 till \$0.59–0.99.

Och kan vi för helvete prata om det faktum att ingen minns att `codex` och `claude-code` och vad man nu använder är kraftigt subventionerat? Prenumerationspriserna är alltså GROVT subventionerade. Till alla tokenmaxxers: **Vad ska ni göra när subventionerna tar slut?**

Tror ni mig inte? Här är min egen `ccusage` från de senaste tre månaderna (jag hade typ 3 claude ultra för \$200 styck)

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

Bara november är tokens för ungefär **\$8,500** till API-priser, för \$600 i prenumerationer, alltså runt 14x, och då _tokenmaxxar jag inte ens_.

## Din prompt är inte en produkt

En annan sak som har drivit mig till vansinne är hur många startups där ute, med faktiskt riskkapital i ryggen, som är helt bekväma med att en markdown-fil utgör **hela deras IP**. Visst finns det LITE mer grejer runtomkring, en frontend, ett auth-flöde, en databas, men kärnan i produkten, delen som faktiskt ska vara själva grejen, är en gigantisk prompt utan några som helst abstraktionslager under huven.

Och det faller samman i samma sekund som du försöker skala upp det. En prompt har inget av det som gör att kod skalar med ett team. Ingenting är isolerat, så att ändra en enda mening kan förändra beteendet överallt. Du kan inte direkt testa den på det sätt du skulle testa en funktion. Två funktioner i samma fil tävlar om modellens uppmärksamhet, så funktion tolv tar längre tid att skeppa än funktion två, och ingen kan styra grejen längre utan att ha sönder något annat.

Det är inte heller mycket till vallgrav. Det finns ett [publikt GitHub-repo](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools) som bara samlar vad de hävdar är systemprompterna för AI-produkter, Cursor, Windsurf, Devin, Lovable, v0, Replit, Perplexity, Claude Code och en hel drös till, och det har runt 145 000 stjärnor. Om ditt IP är en prompt är chansen ganska stor att det redan ligger på GitHub, och om det inte gör det kanske nästa modellsläpp bara skeppar din funktion nativt. Grym vallgrav hörni xD

> [För att vara rättvis](#aside) Försäljning och distribution är superviktigt det med, och nuförtiden är en teknisk vallgrav ärligt talat kanske inte allt. Mitt problem är snarare att när kunderna väl dyker upp så är en prompt en fruktansvärd sak att fortsätta bygga vidare på :)

Innan någon svarar "men skills och CLAUDE.md är bokstavligen markdown-filer", ja jag vet, jag skeppar också skills. En markdown-fil som ett styrlager ovanpå riktig kod är helt okej, det är vad den är bra på. En markdown-fil som **hela systemet** är problemet. Det som fick mina level-editing-agenter att fungera var att flytta fakta till kod och typade verktyg, och bara lämna intentionen till modellen.

## Gör åtminstone det här

Inget av det här kräver ett plattformsteam. Ha koll på vad en request kostar dig, använd den billiga modellen överallt där det fungerar, kontrollera saker med kod överallt där kod kan kontrollera dem, håll dina tjänster stateless så att "fler burkar" faktiskt är ett alternativ, och välj en datamodell som du inte behöver migrera i panik veckan då du slår igenom. Det handlar liksom om _några dagars tänkande_ i början.

Eller strunta i det, ärligt talat, fortsätt skeppa slop, och om sex månader när räkningen växer snabbare än användarbasen och varje feature tar tre veckor, kom bara ihåg att någon på internet faktiskt varnade dig :)
