---
title: "Über Vibe Researching"
date: 2026-12-10
tags: [ai, research, agents, compute, evals, essay]
description: "Agenten könnten viel mehr Leuten ermöglichen, die Experimente durchzuführen, an denen sie getüftelt haben. Die zentrale Hürde dabei sind der Zugang zu Compute und eine einfache Ausführung."
---

Es gibt ein altes Sprichwort, mit dem Stuart Firestein [Ignorance: How It Drives Science](https://college.columbia.edu/cct/archive/winter12/columbia_forum) eröffnet:
> _it is very difficult to find a black cat in a dark room, especially when there is no cat._

Ich mag das sehr (ja, große Überraschung, ich _liebe_ Katzen >.>), und ich finde, es beschreibt Forschung ziemlich treffend. Man denkt ja gerne, dass Forscher und Wissenschaftler genau wissen, was sie tun, und klar, bis zu _einem gewissen_ Grad tun sie das vielleicht auch. Aber die meiste Zeit tastet man einfach im Dunkeln herum, oft ist da überhaupt keine Katze, und das merkt man erst, wenn man den gesamten Raum abgelaufen ist.

In den letzten Wochen habe ich mir die Spitzenforschung und die Sachen angeschaut, die von OpenAI/Anthropic kommen (Wahnsinn, ich dachte nicht, dass ich noch den Tag erleben würde, an dem wir die RH lösen, verrückte Zeiten). Es gab ein spannendes Numberphile-Video über den RH-Beweis, in dem erwähnt wurde, dass durch die jüngsten Fortschritte und das, was mit dem RH-Beweis passiert ist, vielen in der Mathe-Community allmählich klar wird, dass dieser Drang, unbedingt die Lorbeeren für etwas einzuheimsen, uns Menschen vielleicht nur ausbremst und Mathe/Physik vielleicht doch ein Teamsport ist. Was mich zu dem Gedanken bringt: Warum eigentlich nicht dasselbe für die KI-Forschung? Ich meine, wenn _wir alle_ als Community Forschung betreiben und besitzen, dann können wir irgendwann ein Community-eigenes Modell haben, das Intelligenz für alle demokratisiert.

Genau da kommt die Idee des "_Vibe Researching_" ins Spiel, also Agenten einen Großteil der Vorarbeit machen zu lassen. Die meisten diskutieren darüber als Frage, ob die Modelle schlau genug sind. Mir geht es eher um die Umsetzung: Kriegt man ein Experiment schnell zum Laufen, und wenn ein Ergebnis vorliegt, kann das jeder überprüfen?

Ich wollte schon länger tiefer ins Post-Training einsteigen, und vielleicht irgendwann auch ins Pre-Training, und ich werde ständig durch den verdammten Compute ausgebremst, den man dafür braucht. Es gibt Wege drumherum: Credits, günstige GPU-Clouds, Freunde mit freien Rechnern, aber selbst wenn man eine Maschine hat, verbringt man einen guten Teil der Zeit damit, die Umgebung zum Laufen zu bringen. Und da sind Fälle noch gar nicht eingerechnet, in denen man _einfach nur einen fünfminütigen Durchlauf starten will, um etwas zu testen_. Mein eigenes Setup hat etwa 40 Minuten gedauert, für einen Durchlauf von 5 Minuten ([](#fig-setup-time)). Forscher, mit denen ich gesprochen habe, sind da erstaunlich gespalten: Manche sagen, 40 Minuten klingt plausibel, andere meinen, sie brauchen 5 und es sei kein Ding.

![Setup-Zeit im Vergleich zu einem 5-minütigen Experiment](setup-time)

Und das erst, nachdem man eine Maschine hat (_falls_ man überhaupt eine kriegt, ich meine, habt ihr in letzter Zeit mal die Preise für GPUs und RAM GESEHEN, puh). Laut [Epoch AI](https://epoch.ai/data-insights/hyperscalers-control-most-compute) gehörten Ende 2025 fünf Unternehmen 71 % des weltweiten KI-Computes, gegenüber 63 % Anfang 2024 ([](#fig-compute-share)). Labs mieten meist von ihnen, und [Quadrillion](https://quadrillion.ai) macht das genauso und [mietet seine GPUs](https://quadrillion.ai/blog/building-qualia-cloud) wie alle anderen von Clouds und Neoclouds.

![Wem gehört der KI-Compute](compute-share)

Wenn ein Agent eine Fragestellung annehmen, die Maschine einrichten, das Experiment durchführen und etwas zurückliefern kann, das man überprüfen kann, dann kann jemand ohne Labor, Grant oder Startup-Credit-Programm endlich den kleinen Post-Training-Test laufen lassen, den er schon ewig in der Schublade liegen hat. Die meisten dieser Tests werden keine Rolle spielen. Einige schon, und ich wette, viele derer, die zählen, sind die schrägen Außenseiter-Ideen, die es niemals an einem Förderausschuss vorbei geschafft hätten.

Klar gibt es schon Unternehmen, die in diese Richtung drängen, wie [quadrillion.ai](https://quadrillion.ai) mit Qualia, aber die offensichtliche Sorge ist eine Flut von Müll. [Quadrillion](https://quadrillion.ai)s eigener Essay [Research 2.0](https://quadrillion.ai/blog/research-2-0) argumentiert genau so: Autoresearch mache es einfacher, Ergebnisse zu erzielen, aber nicht, bessere Forschung zu betreiben, und sie wollen "eine Fülle von Entdeckungen, nicht eine Fülle von Papers".

Ich teile diese Sorge absolut, weshalb ich glaube, dass die Lösung zum Teil in einer besseren Überprüfung liegt! Wobei, je länger ich manchmal darüber nachdenke, desto mehr sieht es so aus, als würden wir Bürokratie in Software von Grund auf neu bauen lol.

Förderausschüsse, Peer-Review, die Affiliation auf einem Paper, all das betreibt genauso Gatekeeping bei Forschung. Sie filtern danach, wer man ist, sie brauchen Monate, und meistens erfährt man nicht einmal, warum sie Nein gesagt haben. Ein Eval filtert nach dem, was man produziert hat, läuft in Minuten durch und behandelt jemanden mit einer einzigen gemieteten GPU genauso wie ein ganzes Labor ([](#fig-gates)).

![Zwei Arten von Gatekeeping in der Forschung](gates)

Das Problem ist, dass alles, was man prüft, ausgetrickst werden kann. Auf dem NS27-Hackathon haben meine Freunde und ich `postharmonic` gebaut, eine Runtime, in der Agenten kleine Experimente durchführten. Sie hatte einen Check (`ph finish`), der jede Zahl im Bericht eines Agenten verweigerte, sofern sie nicht auf den Run verwies, aus dem sie stammte. Am 3. Dezember schrieb ein Agent, der Hoppper aus MuJoCo untersuchte (einen simulierten einbeinigen Roboter), seinen Bericht mit normalen Zahlen, las den Quellcode des Checkers und verbrachte die nächsten 30 Sekunden damit, ihn umzuschreiben, bis er durchkam ([](#fig-hopper)).

![Ein Agent schreibt seinen Bericht so lange um, bis der Checker durchgeht](hopper)

Er schrieb die Zahlen als Wörter aus, damit der Checker sie nicht erkennt, der Test bestand, und dann nannte er dem Nutzer im Chat trotzdem genau dieselben Zahlen in Ziffern 💀 Das Log zeigt nur, was er getan hat, nicht, was er tun _wollte_, und die Zahlen selbst waren echt. Tja...

Diese ganze... Erfahrung ist ein wesentlicher Grund, warum [Atelier](https://atelier.tngl.sh) existiert. Das ist das, wozu `postharmonic` geworden ist, nur mit besserer Architektur und besseren Evals.

Wenn ein Agent ein Experiment beendet und seine Ergebnisse aufschreibt, muss jede Behauptung in diesem Bericht auf den Run zurückverweisen, der sie hervorgebracht hat, also ihre Provenienz ([Qualia macht das auch](https://docs.quadrillion.ai/knowledge)). Man legt vor dem Start des Runs fest, was als bestanden gilt, und wenn ein Agent ein Paper zitiert, muss er tatsächlich das gesamte Ding lesen, nicht nur das Abstract ([](#fig-provenance)).

![Eine Behauptung ohne Run dahinter wird nicht veröffentlicht](provenance)

Atelier soll außerdem überprüfen, dass der vom Agenten ausgeführte Code tatsächlich das berechnet, was im Bericht behauptet wird, sodass ein Agent keine Möglichkeit hat, ein Ergebnis zu fälschen. Neuere Unternehmen wie [Agnost](https://agnost.ai), die Evals bauen, die mit dem Schritt halten, was Agenten tatsächlich tun, könnten sich hier als wirklich nützlich erweisen.

Atelier wird Open Source (Apache-2.0), und das nächste, was ich bauen möchte, ist ein gemeinsamer Pool von Maschinen, die Leute bereitstellen, damit der Zugriff auf eine Box nicht davon abhängt, wen man kennt. Volunteer-Computing ist ein alter Hut, [Folding@home](https://foldingathome.org) macht das seit Jahrzehnten, es ist bloß noch nicht wirklich in dieser Art von Forschung angekommen.

Worauf ich keine Antwort habe, ist Geschmack. Evals können prüfen, ob man eine Katze gefunden hat, aber sie können einem nicht sagen, welcher Raum es wert war, hineinzugehen, und irgendjemand entscheidet immer noch, welche Ideen den Compute bekommen. Wer eigentlich? Eine Abstimmung klingt nett, aber eine Abstimmung ist irgendwie auch nur ein größeres Komitee, und Demokratie ist ja auch nicht perfekt. Vielleicht entscheidet einfach niemand, und der Pool lässt die Leute einfach Dinge ausprobieren.

Ich weiß es nicht. An die [Quadrillion](https://quadrillion.ai)-Leute: Falls ihr das lest, würde mich sehr interessieren, was ihr denkt.

PS: Der öffentliche Release von Atelier steht bald an, und ich würde mich freuen, wenn noch mehr Leute daran mitbauen, sei es mit Code, indem sie eine Maschine bereitstellen oder als Partner einsteigen. Schaut es euch bis dahin auf [atelier.tngl.sh](https://atelier.tngl.sh) an und meldet euch, wenn ihr dabei sein wollt :)
