---
title: "Hur vet man vad som är sant?"
date: 2026-07-11
tags: [ai, epistemics, misinformation, essay]
description: "Tankar om syntetiska medier, jobbet med att granska påståenden och varför ökad produktion av innehåll kan överväldiga dem som försöker verifiera det."
thumbnail: truth-power.jpeg
pixel: thinking
---

Den senaste tiden har mina flöden svämmat över av videoessäer om sanningens död och trådar om dead internet-teorin. Det dyker upp bland vänner hela tiden också: någon delar en grej, någon frågar "vänta, är det där ens på riktigt?", och ingen av oss kan avgöra det. Jag började leta efter forskning om vad som händer när granskningen kräver för mycket jobb och folk slutar försöka.

Mycket av diskussionen kring AI-risker som jag läser handlar om avsiktligt bedrägeri: modeller som döljer sitt beteende eller manipulerar utvärderingar. Jag är också orolig för mängden innehåll som produceras. Även när ingen har för avsikt att lura någon, måste någon fortfarande faktagranska påståendena.

En [studie från januari 2026](https://www.ncbi.nlm.nih.gov/pmc/articles/PMC12848074/) visade deltagare en deepfake där någon erkände ett brott, och deltagarna fick veta i förväg att videon var fejk. De deltagare som uppgav att de trodde på varningen påverkades ändå av vad de hade sett. Det är den delen jag tycker är oroväckande: att genomskåda en förfalskning räckte i det här experimentet inte för att helt radera dess effekt.

(Börjar hata den här jävla tidslinjen mer och mer gng)

I maj 2025 spårade NewsGuard [nästan 1 300](https://www.niemanlab.org/?p=244007) AI-genererade ”nyhetssajter” som publicerade under trovärdiga tidningshuvuden på sexton språk. EU upptäckte att AI var inblandat i [27 % av fallen av utländsk informationsmanipulering](https://www.eeas.europa.eu/sites/default/files/2026/documents/EEAS%204th%20Threat%20Report_web.pdf) som de identifierade, mer än en tredubbling jämfört med året innan. AI-genererade vilseledande inlägg blev också [oproportionerligt virala](https://arxiv.org/abs/2505.10266), och allt oftare från mindre konton.

Under 2024 stod bottar för [mer än hälften av all internettrafik](https://www.thalesgroup.com/en/worldwide/security/press_release/bots-now-make-nearly-half-all-internet-traffic-globally) för första gången på ett decennium. Mina flöden har fyllts av massproducerat engagement bait, inklusive shrimp Jesus, min älskade. Jag tror inte trafiksiffror allena visar hur stor del av en konversation som är fejk, men själva inläggen går knappast att missa.

Alltså bruh, det finns bokstavligen ”författare”, ”musiker” och ”fotografer” nuförtiden som bara är en jävla promptloop med ett anslutet utbetalningskonto.

Det som stör mig är hur trötta folk verkar vara på att faktagranska. Hank pratar om det här i en video jag gillade:

![The Death of Truth](https://youtu.be/8MLbOulrLA0?si=wlYvcAwkuS-mWCIk)

Jag har läst om flera problem under samlingsnamnet ”epistemisk kollaps”. Termerna skiljer sig åt mellan olika fält, och jag tror att vissa av problemen hänger ihop.

ML-folket menar **model collapse**, där man tränar en modell på utdata från en tidigare modell, upprepar det några gånger, och svansarna i den ursprungliga distributionen försvinner medan varje generation glider allt längre bort från den markunderstrydda sanning (ground truth) den var förankrad i. Och detta har [*bevisats* matematiskt](https://doi.org/10.1038/s41586-024-07566-y) btw, åtminstone för förenklade modeller. Tränar man urskillningslöst på modellutdata går kollaps inte att undvika. Ekosystemversionen är ännu värre: när [forskare testade 27 LLM:er](https://arxiv.org/abs/2510.04226) över 155 ämnen var varenda en epistemiskt mindre mångfaldig än en enkel webbsökning, och de större modellerna genererade *mindre* mångsidiga påståenden.

Ett annat bekymmer är överbelastad validering. Kollegialgranskare, faktagranskare, redaktörer, domstolar och lärare har begränsat med tid. De kan få in mer material än de hinner granska, särskilt när det kräver ytterst lite mänskligt arbete att producera det.

Sedan har vi ”feligenkänning”: att behandla genererad text som etablerad kunskap utan att kontrollera vad som styrker den. En läsare kan upprepa en modells utdata som ett faktum, och nästa person kanske litar på läsaren utan att veta var påståendet kom ifrån från början.

De sociala problemen handlar bland annat om att grupper förlitar sig på oförenliga versioner av händelser och förlorar all gemensam grund. Jag misstänker att tillförlitligheten hos deras informationskällor och bördan av att granska dem bidrar till det, vid sidan av den vanliga diskussionen om sociala medier och polarisering.

Jag tror att de här problemen kan förstärka varandra. Mindre pålitliga verktyg producerar mer material som behöver granskas, samtidigt som personerna som gör granskningen redan har mer än de klarar av. Om läsarna behandlar det ogranskade materialet som etablerad kunskap utgår senare diskussioner från påståenden som ingen har verifierat.

Desinformation är inget nytt, och tidskrifter, domstolar, redaktioner och referentgranskning hanterar det redan. Det som oroar mig är hur billigt det numera har blivit att producera enorma mängder trovärdigt material. Att granska ett påstående kan fortfarande ta timmar av läsning, källspårning eller upprepning av ett experiment för en människa.

Jag är orolig för att folk i allmänhet kommer att börja vifta bort digitala bevis om det blir för svårt att skilja autentiskt material från syntetiskt. Det skulle göra genuina register och dokument svårare att använda också.

Baksidan är ”the liar's dividend”: så fort alla vet att det finns övertygande förfalskningar kan vem som helst som fastnar på bild göra något på riktigt bara rycka på axlarna och säga ”det är AI”. Och ju mer slop som finns där ute, desto mer trovärdigt blir det försvaret. Ta lite av all AI-sloptext som produceras nuförtiden, eller mönster som: "It's not X it's Y". Det är korrekt engelska, visst, men eftersom vi ser så mycket AI-slop börjar vi förknippa det mönstret med ”AI-genererat innehåll”. Snart kan FAN INGEN använda det uttrycket, för även om det är handskrivet kommer folk anta att man använt AI.

Åh, och då räknar vi inte ens med det faktum att vi människor skriver på ett sätt som liknar det språk vi använder/hör/läser och ser mest av. Vilket innebär att med tiden kommer fler MÄNNISKOR börja låta som AI. (LinkedIn endgame fr)

AI Futures Projects ”Plan A” går in mycket mer i detalj på compute verification, optiska nättappar, revisioner av leveranskedjor och avskräckning än på epistemik, som bara får en tvåsidig bilaga. Jag gillar idén om en ”basin of sanity”: sanningssökande AI-verktyg som hjälper samhället att bli bättre på att ta reda på vad som är sant. Men jag hade velat se fler detaljer om hur man når dit, hur man mäter framstegen mot det och hur man håller det stabilt när vissa aktörer gynnas av desinformation.

Jag tror inte det räcker att kontrollera beräkningskraft och förbättra modelljustering (alignment) för att hantera detta. Innehåll som produceras i god tro kan fortfarande vara felaktigt och kräver fortfarande tid att granska. Att minska avsiktligt vilseledande skulle hjälpa, men det tar inte bort arbetsbördan.

Ansvaret är svårare att fördela här också. Ett labb kan sätta ett team på att ansvara för sin modell. Verifieringsarbetet är utspritt över förlag, forskare, domstolar, läsare och andra institutioner med helt olika budgetar och drivkrafter. Jag misstänker att det gör det svårare att organisera och finansiera, även om jag inte har någon finansieringsjämförelse som styrker det.

Det finns förslag på mätvärden för ekosystemets hälsa, mångfaldskrav på träningsdata och mer välfinansierade verifieringsverktyg. Jag vet inte vilka av dem som skulle hjälpa tillräckligt. Jag skulle vilja se dem testas mot det arbete folk faktiskt gör: spåra ett påstående till dess källa, kontrollera om källan ger stöd för det och korrigera det när den inte gör det.

Det är det arbetet jag skulle vilja se få mer uppmärksamhet och finansiering. Om vi fortsätter att göra det billigare att publicera, måste vi också göra det enklare att kontrollera.

Jaja, det var min rant. imma dra och sova, gn på er.

~ A.
