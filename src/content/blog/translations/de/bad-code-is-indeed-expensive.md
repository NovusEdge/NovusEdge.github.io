---
title: "Schlechter Code ist tatsächlich teuer"
date: 2026-11-30
tags: [startups, engineering, ai, rant]
description: "„Optimiere nicht zu früh“ war ein Ratschlag für Leute, die bereits ordentlichen Code schreiben. Ein Rant über Startups, die skalieren, indem sie dickere Server mieten, Tokens verbrennen, als wären sie kostenlos, und eine Markdown-Datei als ihr Core-IP shippen."
toc: true
---

Ich habe langsam echt keinen Bock mehr auf Slop-Code. Mittlerweile kotzt es mich regelrecht an. Ich sehe ständig Startup-Codebases mit demselben Skalierungsplan: nämlich gar keinem. Bestenfalls ist es so ein Mist wie vertikal oder horizontal skalieren und noch mehr Geld verbrennen. Und wenn man nach Effizienz fragt, kommt jedes Mal dieselbe Antwort: „Don't optimize early, bro“ oder sowas wie „Overengineer das nicht, bro“. Falls du das jemals zu mir gesagt hast: Hi, der hier ist für dich :)

Und versteht mich nicht falsch, ich verstehe es ja. Ich verstehe, warum man schnell sein will, und ich verstehe, dass die meisten Startups sterben, weil niemand das Produkt will, und nicht, weil die Datenbank langsam war. Aber wenn ein echter Engineer im Team ist: Sich den Weg zu einer Demo zusammenzutokenmaxxen ist völlig okay, ein paar Monate lang Geld für eine fettere Box zu verbrennen ist auch okay, aber **macht euch doch wenigstens ein _PAAR_ Gedanken um Skalierbarkeit.** Bitte 😭

## „Optimiere nicht vorzeitig“

Ja Bro, Donald Knuth hat damals mit ziemlich hoher Wahrscheinlichkeit nicht von Typen wie dir gesprochen, als er diesen Satz gedroppt hat. Der Ratschlag war für Leute gedacht, die verdammt noch mal wissen, was sie tun. Seine Worte:

> We should forget about small efficiencies, say about 97% of the time: premature optimization is the root of all evil. Yet we should not pass up our opportunities in that critical 3%.

Das stammt aus einem Paper von 1974, [_Structured Programming with go to Statements_](https://doi.org/10.1145/356635.356640), und das Publikum waren Entwickler, die ohnehin schon sauberen Code schrieben. Knuth wollte _ihnen_ sagen, dass sie nicht eine ganze Woche damit verschwenden sollen, Taktzyklen aus einer Schleife herauszuquetschen, die zweimal am Tag läuft. Er hat niemandem einen Freifahrtschein für Müllcode ausgestellt. Und der zweite Satz ist der springende Punkt: **Es GIBT diese entscheidenden 3 %**, und man soll sie gefälligst finden. Was man aber nur hinbekommt, wenn man _weiß, was man tut_.

Der Ratschlag war also eine Bremse für Experten. Irgendwann auf dem Weg hat er sich aber in eine **Generalamnestie für alle anderen** verwandelt. Heute ist es einfach nur noch eine Ausrede, die Leute vorschieben, bevor sie anfangen rumzutokenmaxxen, statt ihr gottverdammtes Gehirn einzuschalten.

Was dabei auch völlig untergeht: Architektur ist keine Optimierung. Niemand verlangt, dass du an Tag eins handoptimierten Assembler-Code hinlegst. Gute Architektur sorgt überhaupt erst dafür, dass Optimieren später _möglich_ ist. Es geht um Modulgrenzen, das Datenmodell und darum zu wissen, wo der State liegt, damit man die langsame Stelle an einem einzigen Ort fixen kann, wenn sie auftaucht. Slop-Code ist nicht „unoptimiert“, es ist Code, den man **überhaupt nicht optimieren kann**, ohne ihn komplett neu zu schreiben. Und das ist ein ganz anderes Problem.

## Skalierung

Ganz ähnlich wie beim Tokenmaxxing-Ansatz sehe ich ständig, wie Leute Geld auf Probleme werfen, die sie nicht gelöst kriegen. Die Website lädt langsamer? Scheiß drauf, wir verdampfen den halben Pazifik, um fable 6.9 zu nutzen, migrieren unseren Kram aus unerfindlichen Gründen nach Go, packen das Ganze auf eine Nvidia-Blackwell-VM bei Google mit irgendeinem abgefuckten JavaScript-Framework und gefühlt 500 React-Komponenten auf der Landingpage.

Horizontale Skalierung gibt es auch nicht umsonst, auch dafür braucht man Architektur. Services müssen stateless sein, nichts Wichtiges darf lokal im Speicher einer einzelnen Maschine liegen, zwei Instanzen dürfen sich nicht um dieselbe Tabellenzeile streiten. Jede Menge Slop lässt sich genau aus diesem Grund nicht sauber horizontal skalieren. Der eigentliche Plan läuft also darauf hinaus, eine immer noch größere Box zu mieten, und **irgendwann stößt das an Grenzen**.

Die meisten Startups leben am Anfang von Cloud-Credits, weshalb das Problem lange Zeit kaum auffällt, aber die Rechnung kommt garantiert. [AWS Activate](https://aws.amazon.com/startups/credits) geht bis zu 200.000 $, wenn man über einen Accelerator oder VC reinkommt, [Google](https://cloud.google.com/startup/ai) bietet KI-Startups bis zu 350.000 $ über zwei Jahre, [Microsoft](https://www.microsoft.com/en-us/startups) bis zu 150.000 $. Im ersten oder zweiten Jahr taucht die Verschwendung also auf keiner echten Rechnung auf und alles wirkt super. Dann sind die Credits aufgebraucht und wow, plötzlich interessiert sich jeder für Effizienz. Genau in dem Moment, in dem man echte Nutzer hat, ein Team und null Zeit für ein Refactoring. Wer hätte das ahnen können, lol.

Fairerweise muss man der „Ship fast“-Fraktion zugestehen: [Twitter](https://www.technologyreview.com/2009/04/01/214481/the-secret-behind-twitters-growth/) war jahrelang die reinste Fail Whale und hat es trotzdem überlebt. Sie hatten genug Kohle und Nutzer, um Teile des Backends neu zu schreiben, während die Hütte brannte. [Friendster](https://spectrum.ieee.org/social-networking-friended) hatte die Nutzer auch, aber die Plattform wurde so unfassbar lahm (laut der damaligen New York Times dauerte das Laden von Seiten bis zu **40 Sekunden**), dass die Leute scharenweise zu MySpace abwanderten. Man muss an Tag eins nicht für eine Million Nutzer bauen. Man muss nur verhindern, etwas zu bauen, das man bei zehntausend Nutzern komplett in die Tonne treten muss.

![Design Stamina: Ohne Design ist man anfangs schneller, dann zieht gutes Design an der Design-Payoff-Linie vorbei](/assets/blog/bad-code-is-indeed-expensive/design-stamina.svg)

Martin Fowler hat das 2007 skizziert und es die [Design Stamina Hypothesis](https://martinfowler.com/bliki/DesignStaminaHypothesis.html) genannt (hier neu gezeichnet). Ohne Design kriegt man am Anfang schneller Features raus, und dann flacht die Kurve ab, weil jedes neue Feature gegen alles ankämpfen muss, was man vorher schon hingeschludert hat. Gutes Design startet langsamer und zieht dann kontinuierlich durch. Die „Move fast“-Crowd redet immer nur über die linke Seite dieser Linie. Wenn man überlebt, verbringt man aber praktisch sein ganzes restliches Leben auf der rechten Seite davon.

## Tokens

„Optimiere nicht zu früh“ wurde für Software geschrieben, bei der ein weiterer Nutzer praktisch null Grenzkosten verursacht. Eine langsame App bei zehn Nutzern ist ein Luxusproblem, das man getrost auf später verschieben kann.

Das gilt aber nicht mehr, sobald ein Modell im Loop hängt. Jeder einzelne Request kostet Geld, **vom allerersten an**. Die Verschwendung wartet nicht erst auf Skalierung, sie steht direkt auf der ersten Rechnung, und Wachstum multipliziert sie nur noch. Man kann wachsen und mit jedem einzelnen neuen Nutzer _mehr_ Geld verbrennen. Das ist keine Theorie: [TechCrunch berichtete](https://techcrunch.com/2025/08/07/the-high-costs-and-thin-margins-threatening-ai-coding-startups/) letztes Jahr, dass Windsurfs Margen „stark negativ“ waren und dass KI-Coding-Tools generell neutrale oder negative Margen einfahren, schlicht wegen der Modellkosten.

Ich habe das selbst erlebt, als ich Agenten gebaut habe, die Game-Levels editieren (ich habe [hier](/blog/spatial-comprehension-in-llms/) darüber geschrieben). Sich selbst überlassen prüft so ein Agent seine eigene Arbeit, indem er Dinge wieder einliest oder einen Screenshot macht und analysiert. Das frisst jedes Mal Tokens. Eine simple Funktion, die denselben Check macht, kostet praktisch gar nichts und liefert bei jedem Durchlauf dasselbe Ergebnis. Als ich eine abgespeckte Version mit demselben Modell und demselben Prompt laufen ließ, bloß mit ein paar höherwertigen Tools statt direktem Engine-Zugriff, liefen die Durchläufe 3,6- bis 6,4-mal schneller, und die Kosten pro Run sanken von 1,84–2,84 $ auf 0,59–0,99 $. Nichts davon war ein großes Refactoring, es war einfach eine Architekturentscheidung, die früh getroffen wurde.

Und können wir bitte mal verdammt noch mal darüber reden, dass anscheinend jeder vergessen hat, dass `codex`, `claude-code` und was auch immer ihr sonst nutzt, massiv subventioniert werden? Die Abopreise sind EXTREM quersubventioniert. An alle Tokenmaxxer da draußen: **Was wollt ihr eigentlich machen, wenn diese Subventionen wegfallen?**

Ihr glaubt mir nicht? Hier ist mein persönlicher `ccusage` aus den letzten drei Monaten (ich hatte etwa 3 Claude Ultras für jeweils 200 $):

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

Allein im November fielen Tokens im Wert von rund **8.500 $** zu API-Preisen an, bei 600 $ Abokosten, also etwa das 14-Fache. Und dabei _tokenmaxxe ich nicht mal_.

## Dein Prompt ist kein Produkt

Was mich außerdem in den Wahnsinn treibt, ist, wie viele Startups da draußen mit echtem Risikokapital völlig fein damit sind, dass eine Markdown-Datei ihre **gesamte IP** ist. Natürlich gibt es NOCH ein bisschen Zeug drumherum, ein Frontend, einen Auth-Flow, eine Datenbank, aber der Kern des Produkts, der Teil, um den es eigentlich gehen soll, ist ein riesiger Prompt ohne jede Abstraktionsschicht darunter.

Und das bricht in dem Moment in sich zusammen, in dem man versucht, es wachsen zu lassen. Ein Prompt hat nichts von dem, was Code im Team skalierbar macht. Nichts ist isoliert, also kann die Änderung eines einzigen Satzes das Verhalten überall verändern. Man kann ihn nicht wirklich so testen, wie man eine Funktion testen würde. Zwei Features lassen sich nicht modular kombinieren, sie konkurrieren in derselben Datei um die Aufmerksamkeit des Modells, sodass Feature zwölf langsamer geshippt wird als Feature zwei und niemand das Ding mehr steuern kann, ohne etwas anderes kaputtzumachen. Für jeden, der auch nur ansatzweise weiß, was zur Hölle er da tut, ist es ein Albtraum, darin zu arbeiten.

Ein wirklicher Moat ist das auch nicht. Es gibt ein [öffentliches GitHub-Repo](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools), das einfach sammelt, was angeblich die System-Prompts von KI-Produkten sind: Cursor, Windsurf, Devin, Lovable, v0, Replit, Perplexity, Claude Code und etliche mehr, und es hat rund 145.000 Stars. Wenn deine IP ein Prompt ist, stehen die Chancen gut, dass er schon auf GitHub gelandet ist, und falls nicht, liefert das nächste Modell-Release dein Feature vielleicht einfach nativ mit. Super Moat, Leute xD

> [Fairerweise](#aside) Vertrieb und Distribution sind natürlich auch extrem wichtig, und heutzutage ist ein Tech-Moat ehrlich gesagt vielleicht nicht alles. Mein Problem ist eher: Sobald die Kunden dann tatsächlich da sind, ist ein Prompt eine furchtbare Basis, um darauf weiterzubauen :)

Bevor jetzt jemand einwendet „Aber Skills und CLAUDE.md sind buchstäblich Markdown-Dateien“, ja, ich weiß, ich shippe auch Skills. Eine Markdown-Datei als Steuerungsschicht über echtem Code ist völlig okay, genau darin ist sie gut. Eine Markdown-Datei als **das gesamte System** ist das Problem. Was meine Level-Editing-Agents zum Laufen gebracht hat, war, die Fakten in Code und typisierte Tools zu packen und dem Modell nur die Absicht zu überlassen. Das ist das genaue Gegenteil davon, alles in den Prompt zu stopfen und zu hoffen.

## Mach wenigstens das

Für nichts davon braucht man ein Platform-Team. Mach dir klar, was dich ein einzelner Request kostet, nutze das günstige Modell überall, wo es funktioniert, prüfe Dinge mit Code, wo immer Code sie prüfen kann, halte deine Services stateless, damit „mehr Kisten“ wirklich eine Option ist, und wähle ein Datenmodell, das du nicht in Panik migrieren musst in der Woche, in der du populär wirst. Das sind so _ein paar Tage Nachdenken_ ganz am Anfang.

Oder lass es halt, ganz ehrlich, shippe weiter den Slop, und wenn in sechs Monaten die Rechnung schneller wächst als die User und jedes Feature drei Wochen dauert, denk einfach daran: Jemand im Internet hat es dir gesagt :)
