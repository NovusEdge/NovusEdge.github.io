---
title: "Schlechter Code ist tatsächlich teuer"
date: 2026-11-29
tags: [startups, engineering, ai, rant]
description: "„Don't optimize early“ war ein Ratschlag für Leute, die bereits ordentlichen Code schreiben. Ein Rant über Start-ups, die skalieren, indem sie größere Maschinen mieten, Tokens verheizen, als wären sie umsonst, und eine Markdown-Datei als ihr Core-IP shippen."
toc: true
---

Ich habe langsam echt die Schnauze voll von Slop-Code. Mittlerweile nervt es mich einfach nur noch tierisch. Ich sehe ständig Start-up-Codebases mit demselben Skalierungsplan: nämlich gar keinem Plan. Bestenfalls läuft es auf so einen Scheiß hinaus wie vertikal/horizontal skalieren und noch mehr Geld verbrennen, und wenn man nach Effizienz fragt, kriegt man jedes Mal dieselbe Antwort: „Don't optimize early, Bro“ oder so ein Müll wie „Overengineer das bloß nicht, Bro“. Falls du mir das jemals an den Kopf geworfen hast: Hi, der hier ist für dich :)

Und versteht mich nicht falsch, ich kapiere es ja. Ich verstehe, warum ihr schnell sein wollt, und mir ist klar, dass die meisten Start-ups sterben, weil niemand das Produkt will, und nicht, weil die Datenbank lahm war. Aber wenn ihr schon einen echten Engineer im Team habt: Tokenmaxxing auf dem Weg zur Demo ist ja okay, ein paar Monate lang Geld für eine dickere Maschine rauszublasen ist auch okay, aber bitte, **kümmert euch doch wenigstens um ein _BISSCHEN_ Skalierbarkeit.** Bitte 😭

## „Don't optimize prematurely“

Ja Bro, Donald Knuth meinte mit dem Spruch damals ganz sicher nicht deinen dummen Arsch. Das richtete sich an Leute, die verdammt noch mal wissen, was sie tun. Seine Worte:

> We should forget about small efficiencies, say about 97% of the time: premature optimization is the root of all evil. Yet we should not pass up our opportunities in that critical 3%.

Das stammt aus einem Paper von 1974, [_Structured Programming with go to Statements_](https://doi.org/10.1145/356635.356640), und das Publikum waren Entwickler, die ohnehin schon brauchbaren Code produzierten. Knuth wollte _denen_ klarmachen, dass sie nicht eine Woche damit verschwenden sollen, Taktzyklen aus einer Schleife rauszuquetschen, die zweimal am Tag läuft. Und der zweite Satz ist der eigentliche Knackpunkt: **Es GIBT diese kritischen 3%**, und man soll sie gefälligst finden. Was man aber nur hinkriegt, wenn man _weiß, was man tut_.

Heute ist das einfach nur noch eine Ausrede, die man vorschiebt, bevor man ins Tokenmaxxing abdriftet und aufhört, sein gottverdammtes Hirn zu benutzen.

Was dabei auch völlig untergeht: Architektur und Optimierung sind zwei völlig verschiedene Dinge. Niemand verlangt von dir, an Tag eins Assembler von Hand zu tunen. Gute Architektur ist das, was spätere Optimierungen überhaupt erst _möglich_ macht: klare Grenzen, das Datenmodell und der Überblick darüber, wo welcher State liegt. Damit man, wenn die Performance in die Knie geht, das Problem an einer einzigen Stelle fixen kann. Slop-Code ist Code, den man **überhaupt nicht optimieren kann**, ohne ihn vorher komplett neu zu schreiben.

## Skalierung

Ganz ähnlich wie beim Tokenmaxxing-Ansatz erlebe ich ständig, wie Leute Geld auf Scheiße werfen, die sie nicht fixen können. Die Website lädt langsamer? Scheiß drauf, lasst uns den halben Pazifik verdampfen, um mit Fable 6.9 unseren Kram aus irgendeinem Grund nach Go zu migrieren, das Ganze auf eine Nvidia Blackwell VM bei Google zu werfen, irgendein beknacktes JavaScript-Framework drüberzustülpen und gefühlt 500 React-Komponenten auf die Landingpage zu klatschen.

Horizontale Skalierung gibt es auch nicht umsonst, auch dafür braucht man Architektur. Services müssen zustandslos sein, nichts Wichtiges darf im Arbeitsspeicher einer einzelnen Maschine liegen, zwei Instanzen dürfen sich nicht um dieselbe Zeile prügeln. Eine ganze Menge Slop lässt sich genau deshalb nicht sauber nach außen skalieren, also läuft der eigentliche Plan am Ende auf eine immer fettere Maschine hinaus, und **irgendwann ist damit Schluss**.

Die meisten Start-ups leben in den Anfangsphasen von Cloud-Credits, weshalb das Ganze eine ganze Weile überhaupt nicht auffällt, aber die Rechnung kommt garantiert. [AWS Activate](https://aws.amazon.com/startups/credits) gibt dir bis zu 200.000 $, wenn du über einen Accelerator oder VC reinkommst, [Google](https://cloud.google.com/startup/ai) bietet KI-Start-ups bis zu 350.000 $ über zwei Jahre, [Microsoft](https://www.microsoft.com/en-us/startups) bis zu 150.000 $. Im ersten oder zweiten Jahr taucht die Verschwendung also auf keiner Rechnung auf und alles ist super. Dann laufen die Credits aus und bumm, plötzlich interessiert sich auf einmal jeder für Effizienz, und zwar _genau_ in dem Moment, in dem man echte Nutzer hat, ein Team und absolut keine Zeit, irgendwas neu zu schreiben. Wer hätte das bloß ahnen können, lol.

Um der „Ship fast“-Fraktion zumindest etwas Gerechtigkeit widerfahren zu lassen: [Twitter](https://www.technologyreview.com/2009/04/01/214481/the-secret-behind-twitters-growth/) war jahrelang die reinste Fail Whale und hat es trotzdem überlebt; sie hatten das Geld und die Nutzerzahlen, um Teile des Backends neu zu schreiben, während die Hütte lichterloh brannte. [Friendster](https://spectrum.ieee.org/social-networking-friended) hatte die User auch, und die Seite wurde so abartig lahm (Seitenaufrufe dauerten laut damaligem [NYT](https://www.nytimes.com/2006/10/15/business/yourmoney/15friend.html)-Bericht bis zu **40 Sekunden**), dass die Leute scharenweise zu MySpace abgewandert sind.

![Design stamina: no design is faster at first, then good design overtakes it at the design payoff line](/assets/blog/bad-code-is-indeed-expensive/design-stamina.svg)

Martin Fowler hat das schon 2007 aufgezeichnet und es die [Design Stamina Hypothesis](https://martinfowler.com/bliki/DesignStaminaHypothesis.html) genannt (hier neu gezeichnet). Die „Move fast“-Leute reden immer nur über die linke Seite dieser Linie, aber wenn man überlebt, verbringt man im Grunde sein restliches Leben auf der rechten Seite davon.

## Tokens

„Don't optimize early“ wurde für Software geschrieben, bei der ein weiterer Nutzer praktisch nichts kostet, sodass eine lahme App bei zehn Nutzern ein Problem ist, das man getrost auf später verschieben kann.

Das gilt aber nicht mehr, sobald ein Modell im Loop hängt. Jeder einzelne Request kostet Geld, **vom allerersten an**. Die Verschwendung steht also schon auf der ersten Rechnung, und Wachstum multipliziert das Ganze nur noch. Man kann wachsen und mit jedem neuen Nutzer _mehr_ Geld verbrennen, und das ist keineswegs reine Theorie: [TechCrunch berichtete](https://techcrunch.com/2025/08/07/the-high-costs-and-thin-margins-threatening-ai-coding-startups/) letztes Jahr, dass die Margen von Windsurf „sehr negativ“ seien und KI-Coding-Tools generell bei neutralen oder negativen Margen laufen, eben wegen der immensen Modellkosten.

Ich bin selbst darauf gestoßen, als ich Agents gebaut habe, die Spielelevels bearbeiten (ich habe [hier](/blog/spatial-comprehension-in-llms/) darüber geschrieben). Wenn man ihn einfach machen lässt, überprüft so ein Agent seine eigene Arbeit, indem er Dinge wieder einliest oder einen Screenshot macht und analysiert, und das frisst jedes Mal Tokens. Eine einfache Funktion, die dieselbe Prüfung übernimmt, kostet quasi gar nichts und liefert bei jedem Durchlauf dasselbe Ergebnis. Und als ich eine kleinere Version mit demselben Modell und demselben Prompt noch einmal laufen ließ, reichte es schon aus, dem Agenten ein paar höherwertige Tools statt des direkten Engine-Zugriffs zu geben, um die Durchläufe 3,6- bis 6,4-mal schneller zu machen und die Kosten pro Run von 1,84–2,84 $ auf 0,59–0,99 $ zu senken.

Und können wir bitte mal verdammt noch mal darüber reden, dass anscheinend jeder vergessen hat, dass `codex`, `claude-code` und was auch immer ihr sonst so nutzt, komplett subventioniert sind? Die Abopreise sind MASSIV quersubventioniert. An alle Tokenmaxxer da draußen: **Was macht ihr eigentlich, wenn diese Subventionen auslaufen?**

Ihr glaubt mir nicht? Hier ist mein eigenes `ccusage` aus den letzten drei Monaten (ich hatte so etwa drei Claude Ultras für je 200 $):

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

Allein der November entspricht umgerechnet rund **8.500 $** an Token-Kosten zu regulären API-Preisen, bei 600 $ für Abos, also grob das 14-Fache, und ich _betreibe nicht mal Tokenmaxxing_.

## Dein Prompt ist kein Produkt

Was mich außerdem wahnsinnig macht, ist, wie viele Startups da draußen, finanziert mit echtem Venture-Geld, völlig entspannt damit sind, dass eine Markdown-Datei ihre **gesamte IP** ist. Natürlich gibt es NOCH EIN BISSCHEN was drumherum, ein Frontend, einen Auth-Flow, eine Datenbank, aber der Kern des Produkts, der eigentliche Clou, ist ein gigantischer Prompt ohne jegliche Abstraktionsschichten darunter.

Und das bricht in genau der Sekunde zusammen, in der man versucht, es wachsen zu lassen. Ein Prompt hat nichts von dem, was Code im Team skalierbar macht. Nichts ist isoliert, also kann die Änderung eines einzigen Satzes das Verhalten überall verändern. Man kann es nicht wirklich so testen, wie man eine Funktion testen würde. Zwei Features in derselben Datei konkurrieren um die Aufmerksamkeit des Modells, also dauert Feature zwölf beim Shippen länger als Feature zwei, und niemand kann das Ding mehr steuern, ohne etwas anderes kaputtzumachen.

Ein wirklicher Moat ist das auch nicht. Es gibt ein [öffentliches GitHub-Repo](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools), das einfach sammelt, was angeblich die System-Prompts bekannter KI-Produkte sind: Cursor, Windsurf, Devin, Lovable, v0, Replit, Perplexity, Claude Code und noch etliche mehr, und es hat rund 145.000 Sterne. Wenn deine IP ein Prompt ist, stehen die Chancen gut, dass er längst auf GitHub liegt, und wenn nicht, liefert das nächste Modell-Release dein Feature vielleicht einfach nativ mit. Toller Moat, Leute xD

> [Fairerweise](#aside) Sales und Distribution sind natürlich auch extrem wichtig, und heutzutage ist ein Tech-Moat ehrlich gesagt vielleicht nicht alles. Mein Problem ist eher, dass ein Prompt, sobald die Kunden dann tatsächlich da sind, eine furchtbare Grundlage ist, um darauf weiterzubauen :)

Bevor jetzt jemand einwirft „aber Skills und CLAUDE.md sind doch buchstäblich Markdown-Dateien“: Ja, ich weiß, ich shippe auch Skills. Eine Markdown-Datei als Steuerungsebene auf echtem Code ist völlig in Ordnung, genau darin ist sie gut. Eine Markdown-Datei als **das ganze System** ist das Problem. Was meine Level-Editing-Agents zum Laufen gebracht hat, war, die Fakten in Code und typisierte Tools auszulagern und dem Modell nur die reine Absicht zu überlassen.

## Mach wenigstens das

Für nichts davon braucht man ein Platform-Team. Wisse, was dich ein einzelner Request kostet, nutze das günstige Modell überall dort, wo es ausreicht, prüfe Dinge mit Code, wo immer Code sie prüfen kann, halte deine Services stateless, damit „mehr Kisten“ tatsächlich eine Option ist, und wähle ein Datenmodell, das du nicht in Panik migrieren musst in der Woche, in der du populär wirst. Das sind so _ein paar Tage Nachdenken_ zu Beginn.

Oder lass es, ganz ehrlich, shippe weiter den Slop, und wenn in sechs Monaten die Rechnung schneller wächst als die Nutzerzahlen und jedes Feature drei Wochen braucht, erinner dich einfach daran, dass es dir jemand im Internet prophezeit hat :)
