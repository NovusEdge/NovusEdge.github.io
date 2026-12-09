---
title: "Text != ton"
date: 2026-11-15
tags: [ai, interfaces, voice, agents, essay]
description: "Sju ord som betyder sju olika saker beroende på vilket du betonar. Att skriva till en AI slänger bort den delen, och det spelar mycket större roll nu när AI agerar utifrån vad vi skriver."
pixel: thinking
---

"I didn't say she stole the money." Prova att säga det högt några gånger och betona ett nytt ord varje gång. Det är ett exempel som lingvister och engelsklärare älskar, eftersom det består av sju ord och betyder sju olika saker beroende på vilket man betonar:

{{stress_list}}

Skriv det nu. Det är samma mening alla sju gångerna, och om jag inte orkar använda kursiv stil (vilket jag sällan gör, och jag gissar att inte du heller gör det) får du gissa vad jag menade. Och det är så vi pratar med i stort sett alla AI-assistenter just nu: genom en liten ruta som behåller orden och slänger bort allt annat.

{{typed_line}}

## Så... vad går förlorat?

Betoningen är en sak. Tonläget är den större grejen. Det finns en fantastisk historia om filosofen J. L. Austin under en föreläsning där han sa att en dubbel negation på engelska kan bilda ett jakande, men att inget språk använder en dubbel bekräftelse för att uttrycka en negation. Sidney Morgenbesser, som satt i publiken, svarade "Yeah, *yeah*." I skrift låter det som att två personer håller med varandra. Sagt högt motbevisade han just hela poängen med två ord.

Och vi är sämre på att märka det här än vi tror. I en [studie från 2005](https://pubmed.ncbi.nlm.nih.gov/16393025/) om e-post prickade personer som läste sarkastiska eller allvarliga meningar rätt ungefär lika ofta som ren slump, medan de som *hörde* samma meningar hade rätt nästan tre fjärdedelar av gångerna. Och avsändarna hade ingen aning: i ett annat experiment från samma rapport förväntade sig avsändarna att deras tonläge skulle gå fram ungefär [89%](#stat) av gångerna via e-post, men det gick bara fram i runt [63%](#stat) av fallen.

Internet hittade visserligen på nödlösningar: /s, "lol" i slutet av en mening så att den inte låter elak, versaler för att skrika. Modellerna har läst hela internet, så de fattar sådant utan problem. Problemet är att man bara lägger till dem när man redan misstänker att man kommer att bli missförstådd, och den där studien visar att vi är dåliga på att veta när det sker. Ingen skriver "ok fine /tired".

Sedan har vi det där med att avbryta. När du pratar med någon säger du "mhm" så att de fortsätter, eller "nej vänta, inte så" i samma sekund som de börjar dra åt fel håll. I en chatt skriver du ett helt meddelande, väntar på ett helt svar, och upptäcker först när det är klart att den har missförstått dig. Om du någonsin har sett en AI självsäkert skriva 600 ord om helt fel sak vet du hur det känns.

{{forty_sheets}}

## Vad händer om det INTE är engelska?

Engelska använder tonhöjd främst för att uttrycka attityd, vilket är precis varför så mycket går förlorat i text. Andra språk drar den gränsen på helt andra ställen, och ärligt talat är det rätt fascinerande.

I mandarin är tonhöjden en del av själva ordet. *mā* uttalat med jämn ton är 妈, mamma. *má*, stigande, är 麻, hampa. *mǎ*, som dalar och stiger, är 马, häst. *mà*, fallande, är 骂, att skälla ut. Skriften behåller det dock, eftersom varje ord får sitt eget tecken. Lingvisten Yuen Ren Chao drog det här till sin spets med en dikt, "Lion-Eating Poet in the Stone Den", där varje enskild stavelse är någon variant av *shi*. Den inleds med 石室诗士施氏，嗜狮，誓食十狮 (*Shíshì shīshì Shī Shì, shì shī, shì shí shí shī*): en poet vid namn Shi, i en stenhåla, som älskade lejon och svor att äta tio stycken. Läser man tecknen är det begripligt. Läser man det högt blir det bara *shi shi shi shi* i ett helt stycke och ingen hänger med.

{{tones}}

Arabiska gör tvärtom. Korta vokaler skrivs oftast inte ut alls, så كتب är bara konsonanterna k-t-b. Om man sätter tillbaka vokalmarkeringarna kan det vara كَتَبَ (*kataba*, han skrev), كُتِبَ (*kutiba*, det skrevs) eller كُتُب (*kutub*, böcker), och vana läsare fyller i rätt alternativ utifrån sammanhanget utan att ens tänka på det.

{{harakat}}

Talade språk packar också information med olika densitet. En [studie från 2019 i Science Advances](https://www.science.org/doi/10.1126/sciadv.aaw2594) jämförde 17 språk och fann att snabba språk som spanska och japanska packar in mindre i varje stavelse och långsammare som vietnamesiska packar in mer, och alla landar på att förmedla ungefär [39 bits per sekund](#stat).

## Att skriva på tangentbord är rätt långsamt

Den största studien om tangentbordsskrivande jag kunde hitta [undersökte 136 miljoner tangenttryckningar](https://userinterfaces.aalto.fi/136Mkeystrokes/) och genomsnittet var [52 ord i minuten](#stat), ungefär [1 token i sekunden](#stat), och det är från folk som *anmälde sig frivilligt* till ett skrivtest. Tal ligger runt [150 ord i minuten](#stat), lite över [3 tokens i sekunden](#stat). Modellen i andra änden svarar med [50 till 200 tokens i sekunden](#stat).

{{rate_cards}}

För folk som skriver snabbt är det lugnt. Men de flesta skriver inte snabbt, och många kan inte skriva obehindrat alls: barn, äldre, personer med motoriska funktionsnedsättningar, eller vem som helst som känner sig mer bekväm med att tala ett språk än att stava det. Alla lär sig prata flera år innan de lär sig skriva. Om vi verkligen vill att AI ska kunna användas av fler än dem som redan lever vid ett tangentbord är tal den självklara vägen in.

## Kan vi inte bara använda röst då?

Det irriterande är att många röstlägen fortfarande slänger bort tonläget. De transkriberar det du säger till text, skickar texten till modellen och läser upp svaret högt. Betoningen försvinner redan i steg ett, och du är tillbaka i den lilla rutan, fast med extra omvägar.

Modeller som tar emot ljud direkt borde klara sig bättre, eller hur? En [forskningsrapport från 2025 vid namn StressTest](https://arxiv.org/abs/2505.22765) undersökte precis detta med meningar som den högst upp, och de flesta röstmodeller presterade knappt bättre än ren gissning när det gällde vilken innebörd som avsågs. gpt-4o-audio fick [59%](#stat). Den bästa, Gemini 2.5 Pro, fick [78%](#stat). Människor fick [93%](#stat).

## Varför bry sig?

Ett tag var inget av det här någon stor grej. En chatbot missförstod dig, du fick ett dåligt svar, du himlade med ögonen och frågade igen.

Det är inte så det fungerar längre. Assistenter redigerar kod, skapar pull requests, skickar mejl och kör i timmar på egen hand. Jag bygger några sådana själv, [flocc](/portfolio/flocc/) plockar upp ett ärende och jobbar på det utan att jag är inblandad. När en sådan sak missförstår dig får du inte bara ett dåligt stycke text; en fil ändras eller ett mejl skickas iväg.

Säg att en agent frågar om den ska gå vidare med en stor refaktorisering och du skriver "ok fine". Om du menade *ja*, toppen. Om du menade "jag orkar inte tjafsa om det här", ville du antagligen att den skulle hejda sig, och det finns inget i de två orden som talar om det för den.

Jag menar inte att text borde försvinna. Du kan redigera innan du skickar, du kan ta god tid på dig, du kan använda det på ett bibliotek. Och ibland *vill* du inte att en maskin ska snappa upp hur du mår, vilket är helt rimligt.

Men om vi ska låta de här sakerna agera åt oss behöver de mer än bara orden. De behöver höra *hur* du sa ja och inte bara att du sa det, de måste låta dig avbryta dem i förtid, och när de genuint inte kan avgöra vilken av de sju du menade borde de göra som en människa och fråga.
