---
title: "Två millennieproblem på en dag (förmodligen)"
date: 2026-11-21
tags: [ai, math, lean, commentary]
description: "Den 20 november släpptes AI-assisterade bevis för både Riemannhypotesen och Navier–Stokes-blowup, tre veckor efter att två labb oberoende av varandra knäckte Exponential Time Hypothesis. En titt på de senaste månadernas AI-matematik, och vad som faktiskt har kontrollerats."
toc: true
pixel: thinking
---

## Fredag

Terry Tao lade upp ett [blogginlägg](https://terrytao.wordpress.com/2026/11/20/unforced-euler-singularity-unforced-navier-stokes-singularity-and-the-generalized-riemann-hypothesis/) den 20 november med en titel som låter som en lista över saker som inte borde hända under min livstid: "Unforced Euler singularity, unforced Navier-Stokes singularity, and the Generalized Riemann Hypothesis". Alla tre kom samma dag, alla tre togs fram med tung AI-användning, och ett namn finns med på samtliga tre: Levent Alpöge, en talteoretiker på Anthropic.

Två av dem är Clay Millennium Prize-problem. Det finns sju stycken, prissumman för varje är en miljon dollar, och på 26 år har exakt ett blivit löst (Perelman, Poincaré, tackade nej till pengarna). Nu kan det plötsligt finnas tre, och två av dem dök upp med bara några timmars mellanrum.

Inget av det är bekräftat än, och jag kommer till vad "bekräftat" betyder här. Men det kom inte helt från ingenstans heller. De senaste månaderna har byggt upp mot detta, och det är värt att gå igenom hela förloppet.

## Hur vi hamnade här

Det här är den korta versionen. Det mesta kommer från Wikipedias [lista över matematiska AI-upptäckter](https://en.wikipedia.org/wiki/List_of_mathematical_discoveries_made_with_artificial_intelligence), som nu har ett pinsamt stort antal poster från 2026.

{{timeline}}

Blått har kontrollerats av människor eller Lean, bärnstensgult väntar på kontroll och rött betyder ifrågasatt eller delvis tillbakadraget. Ehrhart-resultatet täcker bara den övre gränsen, och fallet med likhet är fortfarande öppet. Ungefär hälften av artiklarna från oktober kom med Lean, och tre drogs tillbaka inom ett dygn.

Den från den 6 oktober förtjänar ett eget inlägg. OpenAI släppte 722 manuskript inom ett par hundra ämnen från en och samma osläppta modell. Alpöge kallade det "uppenbarligen det mest betydelsefulla ögonblicket i matematikens historia", Sarnak sa att han inte tänkte kalla något av det för ett teorem förrän människor hade kontrollerat det, och en del av Lean-koden visade sig bevisa svagare saker än vad artiklarna hävdade. Sex veckor senare är "det mest betydelsefulla ögonblicket" kanske redan på tredje plats.

## ETH

Exponential Time Hypothesis säger i grova drag att 3-SAT inte kan lösas märkbart snabbare än med brute force. Om du har n variabler behöver du ungefär 2^(cn) i tid. Den är inte lika känd som P mot NP, men en hel del komplexitetsteori bygger på den, eftersom "givet ETH kräver det här problemet minst tiden X" är hur man bevisar massor av undre gränser.

{{eth_figure}}

Den 16 oktober upptäckte två labb att den var falsk, samma dag. OpenAI:s rapport har titeln "The Exponential Time Hypothesis Is False" och slår fast att "vårt system har nyligen bevisat att ETH är falskt", med ett [Lean-bevis](https://openai.com/index/building-scientific-understanding-with-academic-communities/) färdigt dagen därpå. Anthropics artikel, "A 2^o(n) Time Algorithm for 3-SAT", kom ut ungefär samtidigt, kallar de två resultaten "oberoende och samtidiga", och uppger att ["Claude fann kärnalgoritmen utan någon mänsklig inblandning"](https://www.datacamp.com/blog/ai-exponential-time-hypothesis). Anthropic hävdar också att den tar död på Strong ETH.

Russell Impagliazzo, som är en av personerna som *kom på* ETH, kallade det "djupt överraskande". Han leder nu granskningsgruppen tillsammans med Ramamohan Paturi och Ryan Williams. Williams sa att det mesta ser rutinmässigt ut, bortsett från några enstaka bitar:

> “Two or three alien-looking parts.”
>
> — Ryan Williams, on the ETH proof

"Ser utomjordiska ut" är det mest 2026 en komplexitetsteoretiker någonsin har sagt om ett bevis.

För att vara tydlig med omfattningen: det här är inte P = NP, och hastighetsökningen spelar enligt uppgift bara roll i praktiken för formler med miljontals variabler. Men att två separata AI-system hittar samma sak under samma vecka är ett slags bevis i sig. Det är precis den typen av överlappning man kan vänta sig om idén fanns precis där och modellerna till slut var starka nog att se den.

## Navier–Stokes

Navier–Stokes millennieproblem handlar om huruvida glatta begynnelsevillkor för en 3D-fluid alltid förblir glatta, eller om lösningen kan genomgå blowup på ändlig tid. Bevisar man någotdera vinner man.

{{ns_figure}}

I september hävdade OpenAI blowup, fast för en *forcerad* version, vilket innebär att en extern kraft verkar på fluiden. Scientific American kallade kraften "orealistisk, finjusterad", och det är inte den version Clay efterfrågar. Det ledde också till bråk. Tristan Buckmaster, som hade arbetat på samma problem med Alpöge, säger att OpenAI:s första prompt skickades [bara dagar efter att information om deras arbete nådde företaget](https://www.unite.ai/buckmaster-and-alpoge-post-ai-fluid-blowup-proofs-dispute-openai-contact/). När han frågade under ett samtal om modellen hade tränats på deras Codex-sessioner, säger han: "Jag fick inget svar." Enligt hans redogörelse försökte OpenAI dessutom två gånger plocka bort Alpöge från författarlistan eftersom han jobbar på Anthropic. OpenAI förnekar alla oegentligheter, och det här är enbart från Buckmasters sida, men det är onekligen en rejäl bakgrundshistoria.

Den 20:e lade Alpöge och Buckmaster upp sitt eget resultat: blowup på ändlig tid för de *icke-forcerade* 3D-ekvationerna, den äkta varianten, som en 79-sidig artikel plus [Lean](https://github.com/tristanbuckmaster/navier-stokes/). Tao säger att strategin är "i stora drag tydlig": en numerisk, ungefärligt självliknande lösning plus rigorös störningsteori kring den. Han säger också att "mer arbete behöver göras för att skapa ett ordentligt, professionellt skrivet bevis." Två praktiska luckor återstår. Det numeriska certifikat som beviset bygger på har inte släppts än, bara dess hash. Och själva README-filen säger att "det patchade paketet byggdes inte om när detta arkiv sammanställdes", så Lean-bygget är inte bekräftat.

## Riemannhypotesen

{{rh_figure}}

Det här är den alla skriver om. Alpöge la upp en fyrsidig PDF med titeln [Remark](https://alpo.ge/remark.pdf) på sin hemsida:

> I believe I have, working with Claude, discovered a proof of the Riemann Hypothesis. In fact, the method easily extends much further, resolving the so-called Generalized Riemann Hypothesis, and I expect, with more time, the Extended Riemann Hypothesis too.

Beviset är en fotnot som länkar till fjorton tarball-delar, sammanlagt 239 MB och runt 175 000 Lean-filer. Det finns inget paper. Han säger att en version läsbar för människor är "enkel att ta fram", och i en annan fotnot att han faktiskt tog fram en sådan, som "landade på över 250 000 sidor". När han slog upp Teorem 1 i Claudes "bok" inleddes det med att konstatera att eftersom de reella talen är totalt ordnade, om σ ≠ ½ så är σ > ½ eller σ < ½. Han kom fram till att publicera den vore "en massiv, oläslig travesti av 'slop'" och släppte enbart Lean-koden.

{{proof_scale}}

Anteckningen är också det mest exalterade jag någonsin sett en matematiker låta i skrift. Han berättar att han har planerat för det här problemet sedan han var student, styrt in arbetet i rätt sammanhang, och sedan:

> “Claude far outpaced me near the finish line. No, Claude flew, and danced, and sparkled near that finish line.”
>
> — Levent Alpöge, Remark

Hans enda konkreta exempel är idén att kedja samman thetalyft för att efterlikna "multiplicitetstricket" från Stepanovs bevis av RH över funktionskroppar. För en primtalssumma av längd X föreslog Claude en kedja av längd √X. "(Och ändå, vad skulle det annars kunna vara?)" Han medger att han har "dålig koll på automorfa former på grupper av högre rang", vilket är där en stor del av argumentet hör hemma. Den 20 steg långa tidslinjen på sida 3 är en sammanfattning från Claude som han varnar "kanske är helt obegriplig". Den sträcker sig från den 6 oktober till ett sista steg den 16 november där det bara står "GRH".

Det finns också en fin detalj som spänner över flera labbar. Han ger OpenAI beröm för deras "goda smak" när det gäller problem. Att reda ut likhetsfallet i deras Ehrhart-resultat var ögonblicket då han, enligt egen utsago, "omedelbart förstod att Navier–Stokes skulle falla". Han kände också igen deras Siegel-argument som "Stepanov utan multiplicitet", vilket är precis den lucka thetalyften fyller.

## Är det på riktigt

I skrivande stund ser det lovande ut. Lean-kodens teorem på översta nivån är formulerat mot Mathlibs egen definition av `RiemannHypothesis`, med GRH för Dirichlets L-funktioner vid sidan om, enligt den [oberoende spegel](https://github.com/Deicyde/riemann-hypothesis) som satts upp för att kontrollera det. Andrew Sutherland vid MIT kompilerade det själv och sa till Scientific American att ["ärligt talat är chansen att något är skumt här ungefär noll"](https://www.scientificamerican.com/article/the-ai-riemann-hypothesis-proof-is-almost-certainly-true-independent-mathematicians-attest/). Kevin Buzzards reaktion var att "vi väntar fortfarande på en framgångsrik körning av Comparator."

{{lean_statement}}

Buzzards förbehåll är det som faktiskt spelar roll. Comparator kontrollerar beviset mot separat skrivna teoremformuleringar och listar varje axiom som används. Lean kompilerar gärna en fil som i tysthet förutsätter det den försöker bevisa, så länge antagandet är deklarerat. En ren körning innebär att enbart Leans tre standardaxiom används, vilket gör att en bugg i Mathlibs definitioner eller i Leans kärna vore de enda kryphålen. Båda är väldigt osannolika för en formulering som granskats så här noga.

Om Comparator ger grönt ljus befinner vi oss i en märklig situation. Riemannhypotesen skulle vara ett teorem, och det enda fullständiga beviset vore ett som ingen människa har läst och som kanske ingen människa ens kan läsa. Clays prisregler kräver en fackgranskad publicering och två års allmänt accepterande, och ingen skrev de reglerna med en tarball på 239 MB i åtanke.

## Vart det här leder (spekulation)

**Mönstret.** En människa väljer problemet och styr mot rätt sammanhang, och sedan gör modellen det tekniska grovjobbet inom precis det område människan kan minst om. Alpöge säger detta rakt ut om automorfa former på grupper av högre rang. Det som produceras är alldeles för stort för att läsas: 175 000 Lean-filer för RH, runt 2 270 filer och 600 000 rader för Navier–Stokes, och en 250 000-sidig "bok" som ingen kommer att öppna. Så det slutar med att Lean sköter granskningen. Och när två labb landar i samma ETH-algoritm på samma dag ser det mindre ut som genialitet och mer som att en förmågetröskel har passerats.

**Tempot.** I juli handlade det om ett motexempel till en förmodan. I november var det två Millennium-problem. Det är fem månader. Jag tänker inte extrapolera en kurva från nio datapunkter, men det finns fyra Millennium-problem kvar (P mot NP, Hodge, Yang–Mills och Birch–Swinnerton-Dyer), och jag skulle bli mindre förvånad än för ett år sedan om någon gör anspråk på ytterligare ett 2027.

**Vad som förändras om det håller.**

- Varje "givet GRH" i litteraturen förvandlas till ett helt vanligt teorem. Typexemplet ur läroböckerna är Millers primalitetstest, som har varit deterministiskt och i polynomiell tid *om* GRH gäller ända sedan 70-talet.
- Den svåra biten med att granska ett bevis flyttas från beviset till själva formuleringen. När Lean väl accepterar ett bevis är den återstående frågan om teoremet det bevisar faktiskt är det vi menade. Att mycket noggrant läsa 30 rader definitioner blir den nya fackgranskningen.
- Förståelsen börjar hamna på efterkälken i förhållande till sanningen. Vi kan komma att tillbringa åratal med att veta att RH stämmer innan någon kan förklara varför på ett sätt som ryms i ett mänskligt huvud, och Alpöges "korta argument följer" är en vadslagning om att det gapet sluts snabbt.
- Äran blir rörig att fördela. Buckmaster-tvisten är en försmak: vems idé var det, vems modell, vems data. Clays regler, fackgranskningsnormer och författarkonventioner skrevs alla för en värld där författaren faktiskt kunde förklara beviset.
- Vad en matematiker gör förskjuts mot att välja problem, bedöma smak och bygga förståelse. Alpöges anteckning fortsätter att prisa "god smak" från båda labben. Det kanske är vad jobbet går ut på nu.

Inget av detta kräver att RH-beviset klarar Comparator. Även om det faller samman finns ETH, resultatet om zeta-nollställena och juli-resultaten fortfarande kvar, och mönstret syntes redan före i fredags.

## Vad som händer härnäst

- Domen från Comparator om RH, och en andra oberoende kompilering.
- Släppet av Navier–Stokes-certifikatet och en ren omkompilering i Lean.
- Domen från Impagliazzo–Paturi–Williams om ETH.
- Alpöges utlovade ordentliga sammanställning, och det kortare bevis som han förväntar sig ska följa "ganska snart".

Alpöges anteckning avslutas med "I en tid av revolution inom matematiken hoppas jag att argumentet ger en glimt av de mirakel som väntar framöver." För ett år sedan skulle det ha låtit som en virrpannas avslutningsord, men nu framstår det som en rimlig prognos.
