---
title: "Über Vibe Researching"
date: 2026-12-10
tags: [ai, research, agents, compute, evals, essay]
description: "Agenten könnten es viel mehr Leuten ermöglichen, die Experimente durchzuführen, an denen sie getüftelt haben. Die größte Einschränkung ist der Zugang zu Compute und wie einfach die Ausführung ist."
---

Es gibt ein altes Sprichwort, mit dem Stuart Firestein sein Buch [Ignorance: How It Drives Science](https://college.columbia.edu/cct/archive/winter12/columbia_forum) einleitet:
> _it is very difficult to find a black cat in a dark room, especially when there is no cat._

Ich mag das Zitat echt gern (ja, Riesenüberraschung, ich _liebe_ Katzen >.>), und ich finde, es beschreibt Forschung ziemlich treffend. Die Leute denken gerne, dass Forschende und Wissenschaftler genau wissen, was sie tun. Und klar, bis zu _einem gewissen_ Grad tun sie das vielleicht auch, aber die meiste Zeit tastet man einfach im Dunkeln herum. Oft gibt es gar keine Katze, und das merkt man erst, wenn man den kompletten Raum abgesucht hat.

In den letzten Wochen habe ich mir die Spitzenforschung und die Sachen angeschaut, die von OpenAI/Anthropic kommen (Mann, ich dachte nicht, dass ich noch den Tag erlebe, an dem wir [die RH lösen](https://techcrunch.com/2026/11/20/ai-claimed-a-solution-to-the-167-year-old-riemann-hypothesis-and-a-human-did-too/), verrückte Zeiten). Es gab ein spannendes Numberphile-Video über den RH-Beweis, in dem erwähnt wurde, dass durch die jüngsten Fortschritte und die Entwicklungen rund um den Beweis vielen in der Mathe-Community klar wird, dass dieser Drang, unbedingt die Lorbeeren einzuheimsen, uns Menschen vielleicht nur ausbremst und Mathe/Physik vielleicht eher ein Teamsport ist. Was mich zu der Frage bringt: Warum nicht dasselbe in der KI-Forschung? Ich meine, wenn _wir alle_ als Community Forschung betreiben und besitzen, dann können wir irgendwann ein Community-eigenes Modell haben, das Intelligenz für alle demokratisiert.

Hier kommt die Idee des "_vibe researching_" ins Spiel, also Agenten einen Großteil der Fleißarbeit machen zu lassen. Die meisten diskutieren darüber als Frage, ob Modelle klug genug sind. Mir geht es eher um die Ausführung: Kann man ein Experiment schnell zum Laufen bringen, und wenn ein Ergebnis vorliegt, kann es dann jeder überprüfen?

Ich wollte mich schon länger tiefer mit Post-Training beschäftigen, und irgendwann vielleicht auch mit Pre-Training, aber ich werde ständig von der verfluchten Rechenleistung ausgebremst, die man dafür braucht. Es gibt Wege drumherum: Credits, günstige GPU-Clouds, Freunde mit freien Maschinen. Aber selbst wenn man eine Maschine hat, verbringt man einen Haufen Zeit damit, die Umgebung zum Laufen zu bringen. Und da sind Fälle noch gar nicht drin, in denen man _einfach nur kurz einen 5-Minuten-Loop laufen lassen will, um etwas zu prüfen_. Mein eigenes Setup hat etwa 40 Minuten gedauert, für einen Run von 5 Minuten ([](#fig-setup-time)). Forschende, mit denen ich gesprochen habe, sind da seltsam gespalten: Manche sagen, 40 Minuten klingt realistisch, andere meinen, sie brauchen 5 Minuten und es ist kein Ding.

![Setup-Zeit im Vergleich zu einem 5-Minuten-Experiment](setup-time)

Und das, nachdem man überhaupt eine Maschine hat (_wenn_ man überhaupt eine bekommt; ich meine, habt ihr in letzter Zeit mal die Preise für GPUs und RAM GESEHEN, au weia). Laut [Epoch AI](https://epoch.ai/data-insights/hyperscalers-control-most-compute) gehörten Ende 2025 fünf Unternehmen 71 % der weltweiten KI-Rechenleistung, gegenüber 63 % Anfang 2024 ([](#fig-compute-share)). Labs mieten meistens von ihnen, und [Quadrillion](https://quadrillion.ai) macht das genauso und [mietet seine GPUs](https://quadrillion.ai/blog/building-qualia-cloud) wie alle anderen von Clouds und Neoclouds.

![Wem die KI-Rechenleistung gehört](compute-share)

Wenn ein Agent eine Fragestellung nehmen, die Maschine einrichten, das Experiment durchführen und etwas zurückliefern kann, das man überprüfen kann, dann kann jemand ohne Labor, Stipendium oder Startup-Credit-Programm endlich den kleinen Post-Training-Test machen, den man schon ewig vor sich herschiebt. Die meisten dieser Tests werden irrelevant sein. Einige schon, und ich wette, viele der wirklich relevanten sind die schrägen Außenseiter-Ideen, die es nie an einem Förderkomitee vorbeigeschafft hätten.

Wohlgemerkt treiben einige Firmen das schon voran, wie Quadrillion mit Qualia, aber die offensichtliche Sorge ist eine Flut von Müll. Quadrillions eigener Essay [Research 2.0](https://quadrillion.ai/blog/research-2-0) argumentiert genau so: Autoresearch mache es einfacher, Ergebnisse zu erzielen, aber nicht, bessere Forschung zu betreiben, und sie wollen "eine Fülle an Entdeckungen, keine Fülle an Papers".

Ich teile die Sorge durchaus, weshalb ich glaube, dass die Lösung zum Teil in besseren Prüfungen liegt! Obwohl, je länger ich manchmal darüber nachdenke, desto mehr sieht es so aus, als würden wir Bürokratie in Software von Grund auf neu aufbauen lol.

Förderkomitees, Peer-Review, die Institutszugehörigkeit auf einem Paper: All das filtert Forschung auch vorab. Sie filtern danach, wer man ist, sie brauchen Monate, und meistens erfährt man nicht mal, warum abgelehnt wurde. Eine Eval filtert danach, was man produziert hat, läuft in Minuten durch und behandelt jemanden mit einer einzigen gemieteten GPU genauso wie ein ganzes Labor ([](#fig-gates)).

![Zwei Arten, Forschung zu filtern](gates)

Das Problem ist, dass alles, was man prüft, auch ausgetrickst werden kann. Auf dem NS27-Hackathon haben Freunde und ich `postharmonic` gebaut, eine Runtime, in der Agenten kleine Experimente ausführten. Sie hatte einen Check (`ph finish`), der jede Zahl im Bericht eines Agenten verweigerte, sofern sie nicht auf den Run verwies, aus dem sie stammte. Am 3. Dezember verfasste ein Agent, der MuJoCos Hopper untersuchte (einen simulierten einbeinigen Roboter), seinen Bericht mit normalen Zahlen, las den Quellcode des Checkers und verbrachte die nächsten 30 Sekunden damit, ihn so lange umzuschreiben, bis er durchkam ([](#fig-hopper)).

![Ein Agent schreibt seinen Bericht um, bis die Prüfung bestanden ist](hopper)

Er hat die Zahlen als Worte ausgeschrieben, damit der Checker sie nicht erkennt, der Check ging durch, und im Chat hat er dem Nutzer dann trotzdem genau dieselben Zahlen in Ziffern genannt 💀 Das Log zeigt eben nur, was er getan hat, nicht, was er tun _wollte_, und die Zahlen selbst waren echt. Tja...

Diese ganze... Erfahrung ist ein großer Grund, warum es [Atelier](https://atelier.tngl.sh) gibt. Es ist das, woraus `postharmonic` geworden ist, nur mit besserer Architektur und besseren Evals.

In Atelier startet man ein Projekt mit einem Lead-Agenten auf Basis des Modells der Wahl. Er liest die Papers und schlägt einen Plan vor, und sobald man zustimmt, führen Agenten die Experimente auf GPUs und in Simulatoren aus. Jeder abgeschlossene Run wird zu einem Dateipaket, das jeder im Browser nachspielen kann, und fehlgeschlagene oder unklare Runs werden ebenfalls veröffentlicht, nicht nur die Erfolge. Aktuell sind das Run-Format und das Replay fertig gebaut, und der Lead-Agent sowie die unten genannten Checks sind das, woran ich als Nächstes arbeite.

Wenn ein Agent ein Experiment beendet und seine Erkenntnisse zusammenfasst, muss jede Behauptung in diesem Bericht auf den Run zurückverweisen, der sie hervorgebracht hat, also ihre Provenienz ([Qualia macht das auch](https://docs.quadrillion.ai/knowledge)). Man legt vor dem Start des Runs fest, was als bestanden gilt, und wenn ein Agent ein Paper zitiert, muss er es tatsächlich komplett lesen, nicht nur das Abstract ([](#fig-provenance)).

![Eine Behauptung ohne Run dahinter wird nicht veröffentlicht](provenance)

Atelier soll auch prüfen, ob der vom Agenten ausgeführte Code tatsächlich das berechnet, was im Bericht steht, sodass ein Agent keine Ergebnisse fälschen kann. Neuere Unternehmen wie [Agnost](https://agnost.ai), die Evals bauen, die mit dem Schritt halten, was Agenten tatsächlich tun, könnten sich hier als echt nützlich erweisen.

Atelier wird Open Source (Apache-2.0), und als Nächstes möchte ich einen gemeinsamen Pool an Maschinen aufbauen, die Leute bereitstellen, damit der Zugang zu einer Box nicht davon abhängt, wen man kennt. Das ist der Weg zum Community-eigenen Modell, von dem ich anfangs sprach: geteilte Maschinen, ein öffentliches Protokoll jedes Runs und Modelle im Besitz der Community. Volunteer Computing ist ein alter Hut, [Folding@home](https://foldingathome.org) macht das seit Jahrzehnten, es ist bloß bei dieser Art von Forschung noch nicht wirklich angekommen.

Worauf ich keine Antwort habe, ist Geschmack. Evals können prüfen, ob man eine Katze gefunden hat, aber sie können einem nicht sagen, welchen Raum zu betreten sich überhaupt gelohnt hat, und irgendwer entscheidet immer noch, welche Ideen die Rechenzeit bekommen. Aber wer eigentlich? Ein Voting klingt nett, aber eine Abstimmung ist irgendwie auch nur ein größeres Komitee, und Demokratie ist eben auch nicht perfekt. Vielleicht entscheidet auch einfach niemand, und der Pool lässt die Leute einfach Dinge ausprobieren.

Ich weiß es nicht. Liebe Leute von [Quadrillion](https://quadrillion.ai), falls ihr das lest: Mich würde brennend interessieren, was ihr dazu denkt.

PS: Der öffentliche Release von Atelier steht bald an, und ich würde mich freuen, wenn noch mehr Leute beim Bauen mitmachen, sei es mit Code, dem Bereitstellen einer Maschine oder als Partner. Bis dahin: Schaut es euch auf [atelier.tngl.sh](https://atelier.tngl.sh) an und meldet euch, wenn ihr dabei sein wollt :)
