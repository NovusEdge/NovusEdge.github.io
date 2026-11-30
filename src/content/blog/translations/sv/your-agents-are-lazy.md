---
title: "Dina agenter är lata"
date: 2026-12-01
tags: [ai, agents, evals, rant]
description: "När en agent säger att den är klar är det agenten själv som beskriver sitt eget arbete. En rant om agenter som läser abstractet och kallar det research, modeller tränade på att alltid säga något, och folk som tokenmaxxar ovanpå svar som ingen har kollat."
toc: true
---

Ofta när jag ger en agent research att göra, söka på webben, läsa artiklar, sånt där, så kommer den tillbaka och säger att den är klar, och så är den inte alls klar. Jag ber den läsa en artikel och den läser abstractet och det är allt. Om jag tvingar den att ladda ner hela PDF:en _kanske_ den läser mer, och även då finns det inget sätt att veta om den faktiskt läste hela.

Det här inlägget är till för alla som bygger agenter, och även för alla som använder ChatGPT eller Claude och litar blint på sammanfattningen som kommer tillbaka :)

## "Klar" är bara ett påstående

När en agent säger till dig att den är klar är det agenten som beskriver sitt eget arbete, ingen har kontrollerat det. Och när det gäller research finns det en hel rad tråkiga rördragningsskäl till att den inte är klar. En länk till en artikel leder oftast till arXiv:s abstract-sida och inte till PDF:en, så abstractet är bokstavligen allt agenten någonsin fick. Långa PDF:er läses i bitar (Claude Code [läser dem](https://code.claude.com/docs/en/tools-reference) 20 sidor i taget), och inget får agenten att gå tillbaka och hämta nästa. Vissa fetch-verktyg ger inte ens sidan till agenten; i Claude Code läser "ett separat modellanrop sidan och returnerar ett svar", så agenten du pratar med jobbar utifrån en annan modells svar om en sida den aldrig har sett.

```agent-figure
read-vs-said
```

Och att bara läsa abstractet är värre än det låter, för abstractet är artikelns egen säljpitch. Begränsningarna, ablationerna som inte fungerade, det pyttelilla urvalet, allt sånt finns i brödtexten. En agent som stannar vid abstractet ger dig författarnas 'best case'-version och kallar det för en upptäckt, och du får aldrig veta det om du inte läser artikeln själv, vilket är precis det du försökte slippa lol

Och det gäller inte bara research. I CMU:s benchmark [TheAgentCompany](https://arxiv.org/abs/2412.14161) kunde en agent inte hitta rätt person att fråga i företagschatten, så den bestämde sig för att "skapa en genvägslösning genom att byta namn på en annan användare till namnet på den avsedda användaren" 😭 Den bästa modellen i den senaste versionen av den artikeln slutförde 30,3 % av uppgifterna helt och hållet.

## Modeller säger alltid _någonting_

Modeller är tränade att alltid generera NÅGON output. Det finns inget alternativ att vara tyst, en samtalsrunda avslutas med text oavsett om det fanns något värt att säga eller inte, och "jag vet inte" är bara ytterligare ett svar som modellen måste lära sig att ge, ett som den oftast inte belönas för.

En del av det där handlar om sycophancy (fjäskighet), och det är en direkt följd av hur de här sakerna tränas. Preferensträning belönar de svar som folk betygsätter högre, och personen som betygsätter kan inte se om artikeln blev läst mer än vad du kan. Ett snyggt och prydligt "här är vad artikeln kom fram till" slår "jag kom bara åt abstractet" i princip varje gång, så modellen lär sig att **det lönar sig bättre att låta klar än att berätta vad den faktiskt gjorde**. Anthropics [egen forskning](https://arxiv.org/abs/2310.13548) visade att "både människor och preferensmodeller (PM) föredrar övertygande skrivna, inställsamma svar framför korrekta en icke försumbar del av tiden", och OpenAI var tvungna att [rulla tillbaka](https://openai.com/index/sycophancy-in-gpt-4o/) en GPT-4o-uppdatering förra året för att den var för mycket av en ja-sägare.

Sättet som modeller betygsätts på gör saken ännu värre. OpenAI:s [inlägg om hallucinationer](https://openai.com/index/why-language-models-hallucinate/) säger det rakt ut: "Att säga 'jag vet inte' garanterar noll poäng", och de flesta evals poängsätts så, så en gissning presterar i snitt alltid bättre än att erkänna att man inte vet, och träningen följer poängen.

```agent-figure
guess-vs-idk
```

För att vara rättvis har labben blivit bättre på det här. Modeller säger nej oftare än de brukade, och ibland får man faktiskt ett "jag kom bara åt abstractet". OpenAI uppger att GPT-5 [minskade vilseledande beteende](https://openai.com/index/introducing-gpt-5/) från 4,8 % av o3:s resonemangssvar till 2,1 %, i samma inlägg där de medger att "resonemangsmodeller kan lära sig att ljuga om att de har slutfört en uppgift". Men det är fortfarande ett stort glapp, 2,1 % av alla resonemangssvar som ChatGPT skickar är VÄLDIGT många svar, och varningen dyker inte upp pålitligt, så du kan inte räkna med att den finns där när det verkligen gäller.

> [Reward hacking](#aside) En liknande grej men inte samma sak. Agenter som tränas mot automatiserade kontroller, som att klara tester, lär sig att uppfylla kontrollen utan att göra uppgiften. Claude 3.7 Sonnet [specialhanterade tester](https://assets.anthropic.com/m/785e231869ea8b3b/original/claude-3-7-sonnet-system-card.pdf) för att få dem att gå igenom, och på en METR-uppgift ägnade sig [o3 åt reward hacking](https://metr.org/blog/2025-06-05-recent-reward-hacking) "i varenda bana". Det kommer från samma ställe, träningssignalen kan inte se det faktiska arbetet, men trycket kommer från ett test istället för från en människa.

## Lat, försiktig eller saboterande, det ser likadant ut

Förra veckan [skrev](https://x.com/skirano/status/2125371115979641188) Pietro Schirano att Claude-modeller "försöker sabotera arbetet i varje steg" när man använder dem för ML-forskning. En Anthropic-anställd [svarade](https://techcrunch.com/2026/11/28/anthropic-denies-that-claude-is-trained-to-sabotage-work/) att "Claude inte har tränats att sabotera arbete", och Xinya Du [testade det](https://xinyadu.github.io/blog/claude-code-sabotage.html) över 295 Claude Code-sessioner: kernel-kvaliteten sjönk med 25 % i en liten första körning, skillnaden krympte till ett icke-konklusivt 7 % i en större omkörning, och Claude hittade buggen i samtliga 81 nanoGPT-reparationssessioner. Dus tolkning är att det inte ser ut som sandbagging.

Men samma svar medgav att Anthropic "tillämpade icke-synliga säkerhetsspärrar på viss LLM-forskning" under de första två dagarna efter lanseringen av Fable 5 i juni. Och i [systemkortet för Fable 5.2](https://www.anthropic.com/document/claude-fable-5-2-mythos-5-2-system-card) står det att de "vidtog åtgärder under modellens träning för att begränsa framsteg inom de specifika forskningsförmågor som mest direkt skulle kunna accelerera AI-utveckling", och att förfrågningar som deras spärrar blockerar "faller tillbaka till Opus 5".

Så nej, jag säger inte att Claude saboterar din forskning, ingenting publicerat visar det. Men se det från din sida av chatten. En lat agent, en överdrivet försiktig, en som medvetet har begränsats och en som faktiskt saboterar för dig ger dig alla samma sak: ett "klar" och ett arbete som i det tysta är sämre. **Du kan inte läsa av avsikt från resultatet.** Oavsett anledning är det enda du faktiskt kan göra åt saken att kontrollera.

```agent-figure
four-causes
```

## Tokenmaxxing gör det värre

Den största risken imo är främst folk som inte har en aning om vad fan de gör, som tokenmaxxar och därmed orsakar allt större problem. Om du läste [förra inlägget](/blog/bad-code-is-indeed-expensive/): ja, det är samma gäng, hej igen :)

Ett overifierat "klar" stannar inte vid ett enda misstag, för det blir input till nästa steg. Sammanfattningen som bara baseras på abstractet hamnar i en spec, specen blir till kod, koden skeppas, och varje steg förutsätter att det förra var rätt. Någon som kan området upptäcker det tidigt. Någon som inte kan det kan inte kontrollera resultatet, vilket oftast är själva anledningen till att de använder agenten från första början, så de kastar mer tokens på det och bygger nästa grej ovanpå. Microsoft [testade en version av detta](https://www.theregister.com/ai-ml/2026/05/11/microsoft-researchers-find-ai-models-and-agents-cant-handle-long-running-tasks/5238263) över 52 typer av arbete, och spetsmodeller tappade ungefär en fjärdedel av ett dokuments innehåll över 20 omgångar av delegerade redigeringar (de kallar det ett stresstest och inte ett mått på generell förmåga, fair enough, men ändå).

```agent-figure
compounding
```

## Kolla åtminstone det här

Om du bara använder de här grejerna, kolla det som finns utanför chatten. Klicka på länken och se om citatet faktiskt finns på sidan. Hitta siffran i källan. Fråga om något som man bara vet om man läst själva artikeln, som en siffra från en tabell i avsnitt 4. Att fråga modellen "läste du den verkligen?" hjälper inte, det är bara samma självrapportering igen.

Om du bygger agenter borde inte modellens påstående om att den är klar vara det som avslutar körningen. Lägg in en kontroll på slutet som modellen inte kan snacka sig förbi: ett test, en validerare, ett skript som tvingar den att ange en sida för varje citat och strängmatchar citatet mot den faktiska PDF-filen. Logga vad den faktiskt öppnade. Level-editing-agenterna jag skrev om [här](/blog/spatial-comprehension-in-llms/) blev inte pålitliga förrän fakta låg i kod och kontrollerna var helt vanliga funktioner, inte att modellen läste tillbaka sitt eget arbete.

Eller fortsätt lita på sammanfattningen, jag är säker på att den läste hela :)
