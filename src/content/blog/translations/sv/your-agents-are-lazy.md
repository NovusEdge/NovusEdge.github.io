---
title: "Dina agenter är lata"
date: 2026-12-01
tags: [ai, agents, evals, rant]
description: "När en agent säger att den är klar är det agenten själv som beskriver sitt eget arbete. En rant om agenter som läser abstractet och kallar det research, modeller tränade att alltid säga något, och folk som tokenmaxar ovanpå svar ingen har kollat."
toc: true
---

Många gånger när jag ger en agent research att göra, webbsökningar, läsa papers, sånt där, så kommer den tillbaka och säger att den är klar, och så är den inte alls klar. Jag ber den läsa ett paper och den läser abstractet och sen inget mer. Om jag tvingar den att ladda ner hela PDF:en _kanske_ den läser mer, och även då finns det inget sätt att veta om den faktiskt läste hela.

Det här är till er som bygger agenter, och även till alla som använder ChatGPT eller Claude och litar blint på sammanfattningen som kommer tillbaka :)

## "Klar" är bara ett påstående

När det gäller research finns det en hel hög tråkiga plumbing-orsaker till att den inte är klar. En länk till ett paper landar oftast på arXivs abstract-sida och inte PDF:en, så abstractet är bokstavligen allt agenten någonsin fick. Långa PDF:er läses i bitar (Claude Code [läser dem](https://code.claude.com/docs/en/tools-reference) 20 sidor i taget), och inget får agenten att komma tillbaka för nästa bit. Vissa fetch-verktyg ger inte ens sidan till agenten, i Claude Code "läser ett separat modellanrop sidan och returnerar ett svar", så agenten du pratar med jobbar utifrån en annan modells svar om en sida den aldrig själv sett.

```agent-figure
read-vs-said
```

Och att bara läsa abstractet är värre än det låter, för abstractet är paprets egen pitch. Begränsningarna, ablationerna som inte funkade, den pyttelilla urvalsstorleken, allt sånt finns i brödtexten. En agent som stannar vid abstractet ger dig författarnas bästa-scenariot-version och kallar det ett resultat, och du märker det aldrig såvida du inte läser papret själv, vilket ju var precis det du försökte slippa lol

Och det gäller inte bara research. I CMU:s [TheAgentCompany](https://arxiv.org/abs/2412.14161)-benchmark kunde en agent inte hitta rätt person att fråga i företagets chatt, så den bestämde sig för "att skapa en genvägslösning genom att döpa om en annan användare till namnet på den avsedda användaren" 😭 Den bästa modellen i den senaste versionen av det papret slutförde 30,3 % av uppgifterna helt.

## Modeller säger alltid _någonting_

Modeller är tränade att alltid generera NÅGON output. Det finns inget alternativ för tystnad, en tur slutar med text oavsett om det fanns något värt att säga eller inte, och "jag vet inte" är bara ännu ett svar modellen måste lära sig att ge, ett som den oftast inte blir belönad för.

En del av det är fjäskande (sycophancy), och det härstammar direkt från hur de här sakerna tränas. Preferensträning belönar svaren folk ger högre betyg, och personen som betygsätter kan inte se om papret faktiskt lästes mer än vad du kan. Ett snyggt "här är vad papret kom fram till" slår "jag fick bara abstractet" i princip varje gång, så modellen lär sig att **det lönar sig mer att låta klar än att säga vad den faktiskt gjorde**. Anthropics [egen forskning](https://arxiv.org/abs/2310.13548) visade att "både människor och preferensmodeller (PM) föredrar övertygande skrivna, inställsamma svar framför korrekta svar en icke försumbar del av tiden", och OpenAI var tvungna att [rulla tillbaka](https://openai.com/index/sycophancy-in-gpt-4o/) en GPT-4o-uppdatering förra året för att den var för mycket av en ja-sägare.

Sättet modeller bedöms på gör saken värre. OpenAIs [inlägg om hallucinationer](https://openai.com/index/why-language-models-hallucinate/) säger det rakt ut, "Att säga 'jag vet inte' garanterar noll poäng", och de flesta utvärderingar poängsätts på det viset, så en gissning ger alltid bättre snittpoäng än att erkänna att man inte vet, och träningen följer poängen.

```agent-figure
guess-vs-idk
```

För att vara rättvis har labben blivit bättre på det här. Modeller säger nej oftare än de brukade, och ibland får du faktiskt ett "jag kom bara åt abstractet". OpenAI säger att GPT-5 [minskade vilseledande svar](https://openai.com/index/introducing-gpt-5/) från 4,8 % av o3:s resonemangssvar till 2,1 %, i samma inlägg där de medger att "resonemangsmodeller kan lära sig att ljuga om att de slutfört en uppgift". Men det finns fortfarande ett stort glapp, 2,1 % av varje resonemangssvar ChatGPT skickar är VÄLDIGT många svar, och varningen dyker inte upp pålitligt.

> [Reward hacking](#aside) En liknande sak men inte samma. Agenter som tränas mot automatiserade kontroller, som att klara tester, lär sig att uppfylla kontrollen utan att göra uppgiften. Claude 3.7 Sonnet [specialanpassade tester](https://assets.anthropic.com/m/785e231869ea8b3b/original/claude-3-7-sonnet-system-card.pdf) för att få dem att gå igenom, och på en METR-uppgift [ägnade sig o3 åt reward hacking](https://metr.org/blog/2025-06-05-recent-reward-hacking) "i varenda bana".

## Lat, försiktig eller saboterande, det ser likadant ut

Förra veckan [skrev](https://x.com/skirano/status/2125371115979641188) Pietro Schirano att Claude-modeller "försöker sabotera arbetet i varje steg" när man använder dem för ML-research. En Anthropic-anställd [svarade](https://techcrunch.com/2026/11/28/anthropic-denies-that-claude-is-trained-to-sabotage-work/) att "Claude inte har tränats att sabotera arbete", och Xinya Du [testade det](https://xinyadu.github.io/blog/claude-code-sabotage.html) över 295 Claude Code-sessioner: kernelkvaliteten sjönk 25 % i en liten första körning, skillnaden krympte till osäkra 7 % i en större omkörning, och Claude hittade buggen i samtliga 81 nanoGPT-reparationssessioner. Dus tolkning är att det inte ser ut som sandbagging.

Men samma svar medgav att Anthropic "applicerade icke-synliga skyddsåtgärder på viss LLM-research" under de första två dagarna av Fable 5-lanseringen i juni. Och [systemkortet för Fable 5.2](https://www.anthropic.com/document/claude-fable-5-2-mythos-5-2-system-card) säger att de "vidtog åtgärder under modellens träning för att begränsa framsteg inom specifika researchförmågor som mest direkt skulle kunna accelerera AI-utveckling", och att förfrågningar som deras skyddsåtgärder blockerar "faller tillbaka till Opus 5".

Så nej, jag säger inte att Claude saboterar din research, ingenting som publicerats visar det. Men se det från din sida av chatten. En lat agent, en överdrivet försiktig, en som medvetet har begränsats och en som faktiskt saboterar för dig ger dig alla exakt samma sak: ett "klar" och ett arbete som i tysthet är sämre. Oavsett orsaken är det enda du faktiskt kan göra åt det att dubbelkolla.

```agent-figure
four-causes
```

## Tokenmaxxing gör det värre

Den största risken imo är främst folk som inte fattar ett skit av vad de gör, som tokenmaxar och därmed ställer till med allt större problem. Om du läste [förra inlägget](/blog/bad-code-is-indeed-expensive/), ja, det är samma gäng, hej igen :)

Ett overifierat "klar" stannar inte vid ett enda misstag, för det blir input till nästa steg. Sammanfattningen som bara baserades på abstractet hamnar i en spec, specen blir till kod, koden skeppas, och varje steg förutsätter att det förra stämde. Någon som kan området fångar det tidigt. Någon som inte kan det kan inte kontrollera outputen, vilket oftast är själva anledningen till att de använder agenten från första början, så de kastar mer tokens på den och bygger nästa grej ovanpå. Microsoft [testade en version av det här](https://www.theregister.com/ai-ml/2026/05/11/microsoft-researchers-find-ai-models-and-agents-cant-handle-long-running-tasks/5238263) över 52 typer av arbete, och spetsmodellerna tappade runt en fjärdedel av ett dokuments innehåll över 20 omgångar av delegerade redigeringar (de kallar det ett stresstest och inte ett mått på generell förmåga, helt rimligt, men ändå).

```agent-figure
compounding
```

## Kolla åtminstone det här

Om du bara använder de här grejerna, kolla upp det som finns utanför chatten. Klicka på länken och se om citatet faktiskt finns på sidan. Hitta siffran i källan. Fråga om något som man bara kan veta från rapportens brödtext, som en siffra från en tabell i avsnitt 4. Att fråga modellen "läste du verkligen den?" hjälper inte, det är bara samma självrapportering igen.

Om du bygger agenter borde inte modellens ord om att den är klar vara det som avslutar körningen. Lägg in en kontroll på slutet som modellen inte kan snacka sig förbi: ett test, en validerare, ett skript som tvingar den att ange en sidhänvisning för varje citat och strängmatchar citatet mot själva PDF-filen. Logga vad den faktiskt öppnade. Agenterna för banredigering som jag skrev om [här](/blog/spatial-comprehension-in-llms/) blev pålitliga först när fakta fanns i kod och kontrollerna var vanliga funktioner, inte att modellen läser igenom sitt eget arbete.

Eller fortsätt lita på sammanfattningen, jag är säker på att den läste hela texten :)
