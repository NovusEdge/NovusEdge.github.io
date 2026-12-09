---
title: "Schlechter Code ist tatsächlich teuer"
date: 2026-11-29
tags: [startups, engineering, ai, rant]
description: "„Optimiere nicht zu früh“ war ein Rat für Leute, die bereits ordentlichen Code schreiben. Ein Rant über Startups, die skalieren, indem sie größere Kisten kaufen, Tokens verballern, als wären sie kostenlos, und eine Markdown-Datei als ihr eigentliches Core-IP shippen."
toc: true
---

Ich hab langsam echt genug von Slop-Code. An diesem Punkt kotzt es mich einfach nur noch an. Ich sehe ständig Startup-Codebases mit demselben Skalierungsplan: nämlich gar keinem. Bestenfalls ist es irgendein Scheiß wie vertikal/horizontal zu skalieren und noch mehr Geld zu verbrennen, und wenn man nach Effizienz fragt, bekommt man jedes Mal dieselbe Antwort: „Optimiere nicht zu früh, Bro“ oder so einen Mist wie „Überengineer das nicht, Bro“. Falls du mir das jemals gesagt hast: Hi, der hier ist für dich :)

Und versteht mich nicht falsch, ich kapier's ja. Ich verstehe, warum man schnell vorankommen will. Ich verstehe, dass die meisten Startups krepieren, weil niemand das Produkt will, und nicht, weil die Datenbank zu langsam war. Aber wenn ein echter Engineer im Team ist: sich den Weg zu einer Demo zusammenzutokenmaxxen ist okay, für ein paar Monate Geld für einen dickeren Server zu verbrennen ist okay, aber bitte, **kümmert euch wenigstens um ein _BISSCHEN_ Skalierbarkeit.** Bitte 😭

## „Optimiere nicht vorzeitig“

Ja Bro, Donald Knuth hat damals wohl kaum deinen dummen Arsch gemeint, als er diesen Scheiß gesagt hat. Es ist für Leute gedacht, die verdammt noch mal wissen, was sie tun. Seine Worte:

> Wir sollten kleine Effizienzgewinne in etwa 97 % der Fälle vergessen: Vorzeitige Optimierung ist die Wurzel allen Übels. Dennoch sollten wir uns die Gelegenheiten bei den entscheidenden 3 % nicht entgehen lassen.

Das stammt aus einem Paper von 1974, [_Structured Programming with go to Statements_](https://doi.org/10.1145/356635.356640), und die Zielgruppe waren Leute, die ohnehin schon brauchbaren Code schrieben. Knuth hat _ihnen_ gesagt, dass sie nicht eine Woche damit verschwenden sollen, Taktzyklen aus einer Schleife herauszukitzeln, die zweimal am Tag läuft; er hat niemandem gesagt, dass verschwenderischer Code in Ordnung ist. Und der zweite Satz ist der springende Punkt: **Es GIBT entscheidende 3 %**, und man soll sie gefälligst finden, was man nur hinbekommt, wenn man _weiß, was man tut_.

Der Rat war also eine Bremse für Experten, und irgendwo auf dem Weg wurde er zu einem **Freibrief für alle anderen**. Inzwischen ist er nur noch eine Ausrede, die Leute vorschieben, bevor sie anfangen zu tokenmaxxen und ihr gottverdammtes Gehirn einfach nicht benutzen.

Was außerdem untergeht: Architektur und Optimierung sind zwei völlig verschiedene Paar Schuhe. Niemand verlangt von dir, an Tag eins Assembler von Hand zu optimieren. Eine gute Architektur ist das, was spätere Optimierungen überhaupt erst _möglich_ macht. Es sind die Systemgrenzen, das Datenmodell und das Wissen darüber, wo der State liegt, damit man die langsame Stelle an einem einzigen Ort fixen kann, sobald sie auftaucht. Slop-Code ist Code, den man **überhaupt nicht optimieren kann**, ohne ihn vorher komplett neu zu schreiben.

## Skalierung

Ähnlich wie beim Tokenmaxxing-Ansatz sehe ich ständig Leute, die Geld auf Probleme werfen, die sie nicht fixen können. Die Website lädt langsamer? Scheiß drauf, wir verdampfen den halben Pazifik, um mit fable 6.9 unseren Kram aus irgendeinem Grund nach Go zu migrieren und auf eine Nvidia Blackwell VM bei Google zu schieben, mit irgendeinem beschissenen JavaScript-Framework und gefühlt 500 React-Komponenten auf der Landingpage.

Horizontale Skalierung gibt es auch nicht umsonst, auch dafür braucht man Architektur. Die Services müssen stateless sein, nichts Wichtiges darf im Memory auf einer einzelnen Maschine liegen, zwei Instanzen dürfen sich nicht um dieselbe Tabellenzeile streiten. Jede Menge Slop kann aus genau diesem Grund nicht sauber horizontal skalieren, also läuft der eigentliche Plan auf eine immer größere Kiste hinaus, und **das stößt irgendwann an Grenzen**.

Die meisten Startups leben in der Anfangsphase von Cloud-Credits, weshalb es eine ganze Weile lang unbemerkt bleibt, aber die Rechnung kommt garantiert. [AWS Activate](https://aws.amazon.com/startups/credits) geht bis zu \$200.000, wenn man über einen Accelerator oder VC reinkommt, [Google](https://cloud.google.com/startup/ai) bietet AI-Startups bis zu \$350.000 über zwei Jahre, [Microsoft](https://www.microsoft.com/en-us/startups) bis zu \$150.000. Im ersten oder zweiten Jahr taucht die Verschwendung also auf keiner Rechnung auf und alles ist super. Dann sind die Credits aufgebraucht und wow, plötzlich interessiert sich jeder für Effizienz, und zwar _genau_ in dem Moment, in dem man User hat, ein Team und absolut keine Zeit, irgendwas neu zu schreiben. Wer hätte das ahnen können lol

Um der „Ship fast“-Fraktion gerecht zu werden: [Twitter](https://www.technologyreview.com/2009/04/01/214481/the-secret-behind-twitters-growth/) war jahrelang ein Fail Whale und hat es überlebt; sie hatten das Geld und die Nutzer, um Teile des Backends neu zu schreiben, während die Hütte brannte. [Friendster](https://spectrum.ieee.org/social-networking-friended) hatte die Nutzer auch, und die Seite wurde so lahm (Seiten brauchten laut der damaligen [NYT](https://www.nytimes.com/2006/10/15/business/yourmoney/15friend.html) bis zu **40 Sekunden** zum Laden), dass die Leute zu MySpace abgewandert sind. Man muss an Tag eins nicht für eine Million Nutzer bauen. Man muss nur verhindern, etwas zu bauen, das man bei zehntausend Nutzern in die Tonne treten muss.

![Design stamina: no design is faster at first, then good design overtakes it at the design payoff line](/assets/blog/bad-code-is-indeed-expensive/design-stamina.svg)

Martin Fowler hat das schon 2007 aufgezeichnet und es die [Design Stamina Hypothesis](https://martinfowler.com/bliki/DesignStaminaHypothesis.html) genannt (hier neu gezeichnet). Ohne Design bringt man am Anfang Features schneller raus, und dann flacht die Kurve ab, weil jedes neue Feature gegen alles ankämpfen muss, was man bereits ausgeliefert hat. Gutes Design startet langsamer und zieht kontinuierlich durch. Die „Move fast“-Crowd redet immer nur über die linke Seite dieser Linie, aber wenn man überlebt, verbringt man im Grunde sein ganzes Leben auf der rechten Seite davon.

## Tokens

„Optimiere nicht zu früh“ wurde für Software geschrieben, bei der ein weiterer Nutzer im Grunde nichts kostet. Eine langsame App bei zehn Nutzern ist also ein Problem, um das man sich getrost später kümmern kann.

Das gilt nicht mehr, sobald ein Modell im Loop ist. Jeder Request kostet Geld, **vom allerersten an**. Die Verschwendung steht also schon auf der ersten Rechnung, und Wachstum multipliziert sie nur. Man kann wachsen und mit jedem neuen Nutzer _mehr_ Geld verlieren, und das ist nicht hypothetisch: [TechCrunch berichtete](https://techcrunch.com/2025/08/07/the-high-costs-and-thin-margins-threatening-ai-coding-startups/) letztes Jahr, dass die Margen von Windsurf „sehr negativ“ waren und dass AI-Coding-Tools im Allgemeinen neutrale oder negative Margen aufweisen, schlicht wegen der Kosten für die Modelle.

Ich bin darauf gestoßen, als ich Agents gebaut habe, die Game-Levels bearbeiten (ich habe [hier](/blog/spatial-comprehension-in-llms/) darüber geschrieben). Sich selbst überlassen prüft ein Agent seine eigene Arbeit, indem er Dinge wieder einliest oder einen Screenshot macht und ihn anschaut, und das kostet jedes Mal Tokens. Eine einfache Funktion, die dieselbe Prüfung vornimmt, ist praktisch kostenlos und liefert bei jedem Run das gleiche Ergebnis. Und als ich eine kleine Version mit demselben Modell und demselben Prompt erneut laufen ließ, machte allein die Bereitstellung einiger Higher-Level-Tools statt direktem Engine-Zugriff die Durchläufe 3,6- bis 6,4-mal schneller und senkte die Kosten pro Run von \$1.84–2.84 auf \$0.59–0.99. Nichts davon war ein großer Rewrite, es war eine früh getroffene Designentscheidung.

Können wir außerdem mal verdammt noch mal darüber reden, dass scheinbar niemand mehr auf dem Schirm hat, dass `codex` und `claude-code` und was auch immer ihr nutzt alles subventioniert wird? Die Abo-Preise sind MASSIV subventioniert. An all die Tokenmaxxer: **Was macht ihr eigentlich, wenn diese Subventionen auslaufen?**

Ihr glaubt mir nicht? Hier ist mein eigenes `ccusage` aus den letzten drei Monaten (ich hatte so etwa 3 Claude Ultras für je \$200)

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

Allein der November entspricht Tokens im Wert von etwa **\$8.500** zu API-Preisen, bei \$600 an Abos, also grob das 14-Fache, und ich _tokenmaxxe nicht mal_.

## Dein Prompt ist kein Produkt

Was mich außerdem wahnsinnig macht, ist, wie viele Start-ups da draußen, finanziert mit echtem Risikokapital, völlig fein damit sind, dass eine Markdown-Datei ihr **gesamtes IP** ist. Natürlich gibt es NOCH ein bisschen was drumherum, ein Frontend, einen Auth-Flow, eine Datenbank, aber der Kern des Produkts, der eigentliche Clou, ist ein gigantischer Prompt ohne jegliche Abstraktionsschichten darunter.

Und das bricht in dem Moment in sich zusammen, in dem du versuchst, es wachsen zu lassen. Ein Prompt hat nichts von dem, was Code im Team skalierbar macht. Nichts ist isoliert, also kann das Ändern eines einzigen Satzes das Verhalten überall verändern. Man kann ihn nicht wirklich so testen, wie man eine Funktion testen würde. Zwei Features in derselben Datei konkurrieren um die Aufmerksamkeit des Modells, Feature zwölf lässt sich also langsamer shippen als Feature zwei, und niemand kann das Ding mehr lenken, ohne etwas anderes kaputtzumachen. Für jeden, der auch nur ansatzweise einen Plan hat, was er da tut, ist es ein absoluter Albtraum, damit zu arbeiten.

Ein wirklicher Moat ist das auch nicht. Es gibt ein [öffentliches GitHub-Repo](https://github.com/x1xhlol/system-prompts-and-models-of-ai-tools), das einfach sammelt, was angeblich die System-Prompts von KI-Produkten sind, Cursor, Windsurf, Devin, Lovable, v0, Replit, Perplexity, Claude Code und noch etlichen mehr, und es hat rund 145.000 Sterne. Wenn deine IP ein Prompt ist, stehen die Chancen gut, dass er schon auf GitHub liegt, und wenn nicht, liefert das nächste Modell-Release dein Feature vielleicht einfach nativ mit. Toller Moat, Leute xD

> [Fairerweise](#aside) sind Sales und Distribution natürlich auch extrem wichtig, und heutzutage ist ein Tech-Moat ehrlich gesagt vielleicht nicht alles. Mein Problem ist eher: Sobald die Kunden dann tatsächlich da sind, ist ein Prompt eine furchtbare Basis, um darauf weiter aufzubauen :)

Bevor jetzt jemand einwirft „aber Skills und CLAUDE.md sind doch buchstäblich Markdown-Dateien“, ja, ich weiß, ich shippe auch Skills. Eine Markdown-Datei als Steuerungsebene über echtem Code ist völlig in Ordnung, genau dafür ist sie da. Eine Markdown-Datei als **das gesamte System** ist das Problem. Was meine Level-Editing-Agents zum Laufen gebracht hat, war, die Fakten in Code und typisierte Tools auszulagern und dem Modell nur die Absicht zu überlassen, was genau das Gegenteil davon ist, einfach alles in den Prompt zu kippen und zu hoffen.

## Tut wenigstens das

Für nichts davon braucht man ein Platform-Team. Wisse, was dich ein einzelner Request kostet, nimm das günstige Modell überall dort, wo es funktioniert, prüfe Dinge mit Code, wo immer Code sie prüfen kann, halte deine Services zustandslos, damit „mehr Server“ tatsächlich eine Option ist, und wähle ein Datenmodell, das du nicht in Panik migrieren musst, genau in der Woche, in der du populär wirst. Das sind so, _ein paar Tage Nachdenken_ ganz am Anfang.

Oder lasst es halt bleiben, ehrlich, shippt weiter den Slop, und wenn in sechs Monaten die Rechnung schneller wächst als die Userzahlen und jedes Feature drei Wochen dauert, erinnert euch einfach daran, dass jemand im Internet es euch gesagt hat :)
