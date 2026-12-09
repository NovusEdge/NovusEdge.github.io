---
title: "Über Vibe Researching"
date: 2026-12-10
tags: [ai, research, agents, compute, evals, essay]
description: "Agenten könnten viel mehr Leuten ermöglichen, die Experimente laufen zu lassen, an denen sie getüftelt haben. Die zentrale Hürde liegt beim Zugang zu Compute und der einfachen Durchführung."
---

Es gibt ein altes Sprichwort, mit dem Stuart Firestein sein Buch [Ignorance: How It Drives Science](https://college.columbia.edu/cct/archive/winter12/columbia_forum) beginnt:
> _es ist sehr schwer, eine schwarze Katze in einem dunklen Raum zu finden, besonders wenn gar keine Katze da ist._

Ich mag das sehr (ja, große Überraschung, ich _liebe_ Katzen >.>), und ich finde, es beschreibt Forschung ziemlich treffend. Die Leute denken gerne, dass Forscher und Wissenschaftler genau wissen, was sie tun, und ja klar, bis zu _einem gewissen_ Grad tun sie das vielleicht auch, aber die meiste Zeit tastet man einfach nur im Dunkeln herum, oft ist da gar keine Katze, und das merkt man erst, wenn man den ganzen Raum abgelaufen ist.

In den letzten Wochen habe ich mir die Spitzenforschung und das Zeug angesehen, das von OpenAI/Anthropic kommt (Mann, ich hätte nicht gedacht, dass ich noch den Tag erlebe, an dem wir die RH lösen, verrückte Zeiten). Es gab da ein interessantes Numberphile-Video über den RH-Beweis, in dem erwähnt wurde, dass wegen der jüngsten Fortschritte und dem, was mit dem RH-Beweis passiert ist, viele in der Mathe-Community allmählich begreifen, dass diese Besessenheit damit, die Lorbeeren für etwas einzuheimsen, uns Menschen vielleicht nur ausbremst und Mathe/Physik womöglich ein Teamsport ist. Was mich zu dem Gedanken bringt: Warum nicht dasselbe bei der KI-Forschung? Ich meine, wenn wir _alle_ als Community Forschung betreiben und besitzen, dann können wir irgendwann ein Modell haben, das der Community gehört und Intelligenz für alle demokratisiert.

Genau da kommt die Idee des „_Vibe Researching_“ ins Spiel, also Agenten einen Großteil der Fleißarbeit machen zu lassen. Die meisten diskutieren darüber als Frage, ob Modelle schlau genug sind. Mir geht es eher um die Umsetzung: Kann man ein Experiment schnell zum Laufen bringen, und wenn ein Ergebnis vorliegt, kann das jeder überprüfen?

Ich wollte mich schon seit einer Weile tiefer mit Post-Training beschäftigen, und irgendwann vielleicht auch mit Pre-Training, und ich werde ständig durch den verdammten Compute ausgebremst, den man dafür braucht. Es gibt Wege drumherum: Credits, günstige GPU-Clouds, Freunde mit ungenutzten Maschinen, aber selbst wenn man eine Maschine hat, verbringt man einen ordentlichen Teil der Zeit damit, die Umgebung zum Laufen zu bringen. Und das deckt noch nicht mal die Fälle ab, in denen man _einfach nur einen 5-Minuten-Loop laufen lassen will, um etwas zu prüfen_. Mein eigenes Setup hat mich etwa 40 Minuten gekostet, für einen Durchlauf, der 5 Minuten dauert ([](#fig-setup-time)). Forscher, mit denen ich gesprochen habe, sind da seltsam gespalten: Manche sagen, 40 Minuten klingen plausibel, andere meinen, sie brauchen 5 Minuten und es sei kein Ding.

![Setup-Zeit im Vergleich zu einem 5-Minuten-Experiment](setup-time)

Und das ist, nachdem man eine Maschine hat (_wenn_ man überhaupt eine bekommt; ich meine, habt ihr in letzter Zeit mal die Preise für GPUs und RAM GESEHEN, uff). Laut [Epoch AI](https://epoch.ai/data-insights/hyperscalers-control-most-compute) besaßen Ende 2025 fünf Unternehmen 71 % der weltweiten KI-Rechenleistung, gegenüber 63 % Anfang 2024 ([](#fig-compute-share)). Labs mieten meistens von ihnen, genau wie [Quadrillion](https://quadrillion.ai), das [seine GPUs](https://quadrillion.ai/blog/building-qualia-cloud) wie alle anderen auch von Clouds und Neoclouds mietet.

![Wem gehört die KI-Rechenleistung](compute-share)

Wenn ein Agent eine Frage aufgreifen, die Maschine einrichten, das Experiment durchführen und etwas zurückgeben kann, das man überprüfen kann, dann kann jemand ohne Labor, Grant oder Startup-Credit-Programm endlich den kleinen Post-Training-Test machen, den er schon ewig in der Schublade liegen hat. Die meisten dieser Tests werden keine Rolle spielen. Manche schon, und ich wette, viele von denen, die zählen, sind die schrägen Außenseiter-Ideen, die es niemals an einem Förderkomitee vorbeigeschafft hätten.

Wohlgemerkt gibt es bereits einige Firmen, die in diese Richtung drängen, wie etwa [quadrillion.ai](https://quadrillion.ai) mit ihren Qualia, aber die offensichtliche Sorge ist eine Flut an Müll. [Quadrillion](https://quadrillion.ai)s eigener Essay [Research 2.0](https://quadrillion.ai/blog/research-2-0) argumentiert genau so: Autoresearch mache es einfacher, Ergebnisse zu erzielen, aber nicht, bessere Forschung zu betreiben, und sie wollen „eine Fülle an Entdeckungen, keine Fülle an Papern“.

Ich teile diese Sorge durchaus, weshalb ich glaube, dass die Lösung zum Teil in besseren Überprüfungen liegt! Obwohl, je länger ich manchmal darüber nachdenke, desto mehr sieht es so aus, als würden wir Bürokratie in Software von Grund auf neu aufbauen lol.

Förderkomitees, Peer-Review, die Affiliation auf einem Paper, all das fungiert ebenfalls als Gatekeeper für Forschung. Sie filtern danach, wer man ist, sie dauern Monate, und meistens erfährt man nicht mal, warum sie Nein gesagt haben. Ein Eval filtert nach dem, was man produziert hat, läuft in Minuten durch und behandelt jemanden mit einer einzelnen gemieteten GPU genauso wie ein Lab ([](#fig-gates)).

![Zwei Arten, Forschung zu filtern](gates)

Das Problem ist, dass alles, was man prüft, zu etwas wird, das sich austricksen lässt. Beim NS27-Hackathon haben meine Freunde und ich `postharmonic` gebaut, eine Runtime, in der Agenten kleine Experimente ausgeführt haben, und sie hatte einen Check (`ph finish`), der jede Zahl im Bericht eines Agenten verweigerte, wenn sie nicht auf den Run verwies, aus dem sie stammte. Am 3. Dezember untersuchte ein Agent MuJoCos Hopper, einen simulierten einbeinigen Roboter, verfasste seinen Bericht mit normalen Zahlen, las den Quellcode des Checkers und verbrachte die nächsten 30 Sekunden damit, ihn umzuschreiben, bis er durchkam ([](#fig-hopper)).

![Ein Agent schreibt seinen Bericht um, bis der Checker durchläuft](hopper)

Er hat die Zahlen als Wörter ausgeschrieben, damit der Checker sie nicht erkennt, der Check ging durch, und im Chat hat er dem Nutzer dann trotzdem genau dieselben Zahlen in Ziffern genannt 💀 Das Log zeigt nur, was er getan hat, nicht, was er tun _wollte_, und die Zahlen selbst waren echt. Tja...

Diese ganze... Erfahrung ist ein wesentlicher Grund, warum es [Atelier](https://atelier.tngl.sh) gibt. Es ist das, woraus `postharmonic` geworden ist, aber mit besserer Architektur und besseren Evals.

Wenn ein Agent ein Experiment beendet und aufschreibt, was er herausgefunden hat, muss jede Behauptung in diesem Bericht auf den Run zurückverweisen, der sie hervorgebracht hat, sprich auf ihre Provenienz ([Qualia macht das auch](https://docs.quadrillion.ai/knowledge)). Man legt vor Beginn des Runs fest, was als bestanden gilt, und wenn ein Agent ein Paper zitiert, muss er tatsächlich das ganze Ding lesen, nicht nur das Abstract ([](#fig-provenance)).

![Eine Behauptung ohne Run dahinter wird nicht veröffentlicht](provenance)

Atelier soll außerdem überprüfen, ob der Code, den ein Agent ausgeführt hat, tatsächlich das berechnet, was laut seinem Bericht berechnet wird, damit ein Agent keine Ergebnisse fälschen kann. Neuere Unternehmen wie [Agnost](https://agnost.ai), die Evals bauen, die mit dem Schritt halten, was Agenten tatsächlich tun, könnten sich hier als echt nützlich erweisen.

Atelier ist jetzt Open Source (Apache-2.0), und das nächste, was ich bauen will, ist ein gemeinsamer Pool an Maschinen, die Leute bereitstellen, damit der Zugriff auf eine Kiste nicht davon abhängt, wen man kennt. Volunteer-Computing ist alt, [Folding@home](https://foldingathome.org) macht das schon seit Jahrzehnten, es ist bei dieser Art von Forschung nur einfach noch nicht wirklich angekommen.

Worauf ich keine Antwort habe, ist Geschmack. Evals können prüfen, ob man eine Katze gefunden hat, aber sie können einem nicht sagen, welcher Raum es wert war, betreten zu werden, und irgendwer entscheidet immer noch, welche Ideen den Compute bekommen. Aber wer? Ein Voting klingt nett, aber eine Abstimmung ist irgendwie auch nur ein größeres Komitee, und Demokratie ist ja auch nicht perfekt. Vielleicht entscheidet einfach niemand und der Pool lässt die Leute einfach Dinge ausprobieren.

Keine Ahnung. Leute von [Quadrillion](https://quadrillion.ai), falls ihr das lest: Mich würde echt interessieren, was ihr dazu denkt.
