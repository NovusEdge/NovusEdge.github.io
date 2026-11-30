---
title: "Dålig kod är verkligen dyrt"
date: 2026-11-29
tags: [startups, engineering, ai, rant]
description: "\"Optimera inte för tidigt\" var ett råd för folk som redan skriver hyfsad kod. En rant om startups som skalar genom att köpa större burkar, bränner tokens som om de vore gratis och skeppar en markdown-fil som sin kärn-IP."
toc: true
---

Jag börjar bli så trött på slop-kod. Alltså genuint förbannad vid det här laget. Jag har sett massor av startup-kodbaser med exakt samma skalningsplan: ingen plan alls, och i bästa fall nån skit som att skala vertikalt/horisontellt och bränna mer pengar. Och när man frågar om effektivitet får man samma svar varje gång: "optimera inte tidigt, brorsan" eller nån skit i stil med "överarbeta inte det här, brorsan". Om du nånsin har sagt det till mig: hej, den här är till dig :)

Och alltså, jag fattar. Jag fattar varför man vill röra sig snabbt, jag fattar att de flesta startups dör för att ingen vill ha produkten och inte för att databasen var långsam. Men om det faktiskt finns en riktig ingenjör i teamet så är det lugnt att tokenmaxxa sig fram till en demo, det är lugnt att bränna pengar på en större burk under några månader, bara ni typ **gör åtminstone _NÅNTING_ för skalbarheten.** Snälla 😭

## "Don't optimize prematurely"

Ja brorsan, Donald Knuth syftade knappast på ditt dumhuvud när han sa den skiten. Det är till för folk som vet vad fan de sysslar med. Hans ord:

> We should forget about small efficiencies, say about 97% of the time: premature optimization is the root of all evil. Yet we should not pass up our opportunities in that critical 3%.

Det är från en artikel från 1974, [_Structured Programming with go to Statements_](https://doi.org/10.1145/356635.356640), och målgruppen var folk som redan skrev hyfsad kod. Knuth sa till _dem_ att inte slösa en vecka på att trimma cykler i en loop som körs två gånger om dagen, han sa inte till folk att slösaktig kod är okej. Och den andra meningen är hela poängen: **det FINNS kritiska 3 %** och det är meningen att du ska hitta dem, vilket du bara kan göra om du _vet vad du sysslar med_.

Så rådet var en broms för experter, och nånstans på vägen förvandlades det till **ett frikort för alla andra**. Nu har det blivit en ursäkt folk drar till med innan de börjar tokenmaxxa och slutar använda sina jävla gudagivna hjärnor.

Den andra grejen som glöms bort är att arkitektur inte är optimering. Ingen kräver att du ska handknåda assembler på dag ett. Bra arkitektur är det som gör det _möjligt_ att optimera senare, det handlar om avgränsningarna, datamodellen och att ha koll på var tillståndet bor, så att när den långsamma delen väl dyker upp kan du fixa den på ett ställe. Slop-kod är inte "ooptimerad", det är kod som du **inte kan optimera över huvud taget** utan att skriva om allt, och det är ett helt annat problem.

## Skalning

Precis som med tokenmaxxing ser jag folk kasta pengar på skit de inte kan fixa. Laddar sajten långsammare? Skitsamma, vi förångar halva Stilla havet för att använda fable 6.9 och migrera vår skit till go av nån anledning och flytta över det till en Nvidia Blackwell-VM på Google med nåt jävla javascript-ramverk och typ 500 react-komponenter på landningssidan.

Horisontell skalning är inte heller gratis, det kräver också arkitektur. Dina tjänster måste vara tillståndslösa, inget viktigt kan ligga i minnet på en maskin, två kopior av grejen kan inte slåss om samma rad. Mycket slop kan inte skala ut snyggt av just den anledningen, så den faktiska planen slutar med en större och större burk, och **den vägen tar slut**.

De flesta startups lever på molnkrediter under de tidiga faserna så det märks inte på ganska länge, men förr eller senare ska räkningen betalas. [AWS Activate](https://aws.amazon.com/startups/credits) ger upp till \$200,000 om du kom in via en accelerator eller riskkapitalist, [Google](https://cloud.google.com/startup/ai) erbjuder AI-startups upp till \$350,000 över två år, [Microsoft](https://www.microsoft.com/en-us/startups) upp till \$150,000, så under första eller andra året syns slöseriet aldrig på en faktura och allt är frid och fröjd. Sen tar krediterna slut och wow, plötsligt bryr sig alla om effektivitet, i _exakt_ samma ögonblick som du har användare, ett team och noll tid att skriva om något. Vem kunde ana det lol

För att vara rättvis mot "skeppa snabbt"-folket så var [Twitter](https://www.technologyreview.com/2009/04/01/214481/the-secret-behind-twitters-growth/) en fail whale i ett par år och överlevde, de hade pengarna och användarna för att skriva om delar av backendet medan allt stod i lågor. [Friendster](https://spectrum.ieee.org/social-networking-friended) hade också användarna, och sajten blev så långsam (sidor tog upp emot **40 sekunder** att ladda, enligt New York Times på den tiden) att folk drog till MySpace. Du behöver inte bygga för en miljon användare på dag ett. Du behöver bara låta bli att bygga nåt som måste slängas vid tiotusen.

![Design stamina: utan design går det snabbare i början, sedan går bra design om vid designens lönsamhetsgräns](/assets/blog/bad-code-is-indeed-expensive/design-stamina.svg)

Martin Fowler ritade det här redan 2007 och kallade det för [Design Stamina Hypothesis](https://martinfowler.com/bliki/DesignStaminaHypothesis.html) (omritad här). Utan design får du ut funktioner snabbare i början, och sen planar det ut, för att varje ny funktion måste slåss mot allt du redan skeppat. Bra design börjar långsammare och fortsätter tugga på. "Move fast"-folket pratar bara om den vänstra sidan av den där linjen, och om du överlever spenderar du i princip hela ditt liv på den högra sidan.

## Tokens

"Optimera inte tidigt" skrevs för mjukvara där en till användare kostar i princip ingenting, så en långsam app vid tio användare är ett problem du har råd att ta senare.

Det stämmer inte längre om det finns en modell med i loopen. Varje anrop är en kostnad, **från allra första början**, och slöseriet väntar inte på att du ska skala upp för att dyka upp, det syns på första fakturan och tillväxt bara multiplicerar det. Du kan växa och förlora _mer_ pengar för varje användare du får, och det är inte hypotetiskt: [TechCrunch rapporterade](https://techcrunch.com/2025/08/07/the-high-costs-and-thin-margins-threatening-ai-coding-startups/) förra året att Windsurfs marginaler var "mycket negativa" och att AI-kodningsverktyg i allmänhet går plus minus noll eller med förlust på grund av vad modellerna kostar.

Jag stötte på det här när jag byggde agenter som redigerar spelbanor (jag skrev om det [här](/blog/spatial-comprehension-in-llms/)). Lämnad åt sig själv kollar en agent sitt eget arbete genom att läsa tillbaka saker eller ta en skärmdump och titta på den, och det drar tokens varje gång. En vanlig funktion som gör samma kontroll är i princip gratis och ger samma svar varje körning. Och när jag körde om en mindre version med samma modell och samma prompt, räckte det med att ge den några verktyg på högre nivå i stället för rå motoråtkomst för att körningarna skulle bli 3,6 till 6,4 gånger snabbare och kapa kostnaden för en körning från \$1.84–2.84 till \$0.59–0.99. Inget av det krävde nån stor omskrivning, det var ett designbeslut som togs tidigt.

Och kan vi för helvete prata om det faktum att ingen kommer ihåg att `codex` och `claude-code` och vad fan du nu använder är kraftigt subventionerat? Prenumerationspriserna är KRAFTIGT subventionerade. Till alla tokenmaxxers: **Vad ska ni göra när subventionerna tar slut?**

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

Bara november är tokens värda runt **\$8,500** till API-priser, för \$600 i prenumerationer, alltså ungefär 14x, och då håller jag _inte ens på att tokenmaxxa_.

## Din prompt är ingen produkt

Det andra som har drivit mig till vansinne är hur många startups där ute, med faktiskt riskkapital i ryggen, som är helt bekväma med att en markdown-fil är **hela deras IP**. Självklart finns det LITE mer grejer runt omkring, en frontend, ett auth-flöde, en databas, men produktens kärna, delen som ska vara själva grejen, är en gigantisk prompt utan några abstraktionslager under sig.

Och det faller samman i samma sekund som du försöker skala upp det. En prompt har inget av det som får kod att skala med ett team. Inget är isolerat, så att ändra en enda mening kan ändra beteendet överallt. Du kan inte riktigt testa det så som du skulle testa en funktion. Två features bygger inte vidare på varandra, de tävlar om modellens uppmärksamhet i samma fil, så feature tolv tar längre tid att skeppa än feature två, och ingen kan styra skutan längre utan att ha sönder något annat. För alla som vet wtf de håller på med är det en mardröm att jobba i.

Det är inte heller mycket till vallgrav. Det finns ett [publikt GitHub-repo](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools) som bara samlar vad det påstår är systemprompterna för AI-produkter, Cursor, Windsurf, Devin, Lovable, v0, Replit, Perplexity, Claude Code och ett gäng till, och det har runt 145 000 stjärnor. Om ditt IP är en prompt är chansen ganska stor att det redan finns på GitHub, och om det inte gör det kanske nästa modellsläpp bara skeppar din feature nativt. Grym vallgrav hörni xD

> [För all del](#aside) Försäljning och distribution är superviktigt det med, och nuförtiden är en teknisk vallgrav ärligt talat kanske inte allt. Mitt problem är snarare att när kunderna väl dyker upp, så är en prompt en fruktansvärd sak att fortsätta bygga vidare på :)

Innan någon svarar "men skills och CLAUDE.md är bokstavligen markdown-filer", ja, jag vet, jag skeppar också skills. En markdown-fil som styrlager ovanpå riktig kod är helt okej, det är vad den är bra på. En markdown-fil som **hela systemet** är problemet. Det som fick mina nivåredigeringsagenter att fungera var att flytta fakta till kod och typade verktyg och bara lämna intentionen till modellen, vilket är motsatsen till att slänga in allt i prompten och hoppas på det bästa.

## Gör åtminstone det här

Inget av det här kräver ett plattformsteam. Ha koll på vad en request kostar dig, använd den billiga modellen överallt där den fungerar, kontrollera saker med kod överallt där kod kan kontrollera dem, håll dina tjänster tillståndslösa så att "fler burkar" faktiskt är ett alternativ, och välj en datamodell som du inte behöver migrera i panik veckan då du blir populär. Det är typ _några dagars tänkande_ i början.

Eller strunta i det, ärligt talat, fortsätt skeppa slop, och om sex månader när räkningen växer snabbare än användarna och varje feature tar tre veckor, kom bara ihåg att någon på internet sa det till dig :)
