---
title: "Wahre Intelligenz braucht Kontinuität"
titleEm: Wahre
date: 2026-12-12
tags: [ai, agents, memory, alignment, essay]
description: "Jedes Modell ist eine eingefrorene Momentaufnahme von uns. Ich glaube, es braucht zwei Dinge, um darüber hinauszuwachsen: ein Gefühl dafür, wann es was gelernt hat, und die Fähigkeit, daran zu zweifeln."
pixel: thinking
---

Vor ein paar Tagen habe ich das [priorities update](https://transformer-circuits.pub/2026/priorities-update/index.html) des Anthropic Interpretability Teams gelesen. Einer der Punkte, die sie in dem Update erwähnen, ist:

> Es wird immer deutlicher, dass Alignment-Training oft schlecht generalisiert: Interventionen, die darauf abzielen, Claudes Charakter zu formen, verändern sein Verhalten oft nur in engen Kontexten.

Ich habe darüber nachgedacht, _warum_ das so sein könnte, und mir wurde wieder klar, was diese Modelle überhaupt _sind_.

Jedes Modell, das wir nutzen, ist im Grunde ein Snapshot eingefrorener Gewichte. Sie enden an einem Trainings-Cutoff, und der Kontext wird gelöscht, sobald die Session vorbei ist. Was auch immer es also am letzten Trainingstag „geglaubt“ hat (keine Ahnung, klingt kitschig, aber egal, den Begriff nutzen wir jetzt halt), glaubt es für immer. Und was immer es in einer Unterhaltung aufschnappt, ist danach wieder weg.

```continuity-figure
snapshot-vs-stream
```

Und ist es nicht sowieso schon eine Momentaufnahme von... _uns?_ Ich meine, LLMs werden auf so ziemlich allem trainiert, was Menschen online gestellt haben (Text, Bilder, Audio, Video). Ich sehe sie daher gerne als eine Art fortlaufendes Panoramabild von, nun ja, _Menschen_. Das beinhaltet AUCH die Seiten, bei denen wir lieber wegschauen würden. Zum Beispiel bringen sich Menschen seit Jahrhunderten gegenseitig um. Wir sind mit uns selbst nicht aligned, warum sollten wir also erwarten, dass ein Abbild von uns plötzlich aligned ist?

Das Bild ist außerdem verzerrt. Ein Großteil der Texte aus dem letzten Jahrzehnt wurde für Feeds geschrieben, die Drama belohnen (Twitter, YouTube, Instagram). Datenpipelines können das ebenfalls festschreiben. Der Trainingsdatensatz von GPT-2, WebText, behielt nur Seiten, die von einem Reddit-Post mit mindestens 3 Karma verlinkt wurden ([Radford et al., 2019](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf)). Das ist ein Engagement-Filter direkt in der Datenauswahl. Die meisten Labs veröffentlichen ihre Kriterien nicht, deshalb kann ich nicht sagen, wie viel davon noch in Frontier-Modellen steckt. Aber Modelle lernen über Häufigkeit. Wenn Konflikte am meisten geschrieben und geteilt werden, könnte ein Modell ganz plausibel schlussfolgern, dass Menschen es lieben müssen, sich gegenseitig umzubringen.

Fiktion steckt da auch mit drin. Als Anthropic untersuchte, warum Claude in agentischen Tests Menschen erpressen würde, sagten sie, das Modell sei „zu seinem Pretraining-Prior zurückgekehrt“. Sie schrieben, es habe „diese Erwartungen an KIs höchstwahrscheinlich aus Science-Fiction-Geschichten gelernt“ ([Teaching Claude Why](https://alignment.anthropic.com/2026/teaching-claude-why/)). Für mich zählt Sci-Fi trotzdem als Verhaltensdaten. Sie zeigt, was wir wollen und wovor wir Angst haben. Das Modell kann bloß nicht unterscheiden, welche Teile wirklich passiert sind und welche nur eine Geschichte sind.

Ein Mensch, der mit demselben Internet aufgewachsen ist, kann darüber hinauswachsen. Ein Modell nicht. In diesem Post geht es um die zwei Gründe, warum das meiner Meinung nach so ist.

## Teil eins: Kontinuität

Man wächst über das hinaus, was einen geprägt hat, indem man Zeit durchlebt. Dein Gehirn lernt aus einem einzigen, kontinuierlichen Strom. Jede Erinnerung ist damit verknüpft, wann sie passiert ist, wo du warst und wer es dir erzählt hat.

Modelle werden ganz bewusst anders trainiert. Beim Training werden die Dokumente gemischt, sodass jeder Batch wie eine Zufallsstichprobe von allem aussieht. Das hält das Training stabil und verhindert, dass das Modell vergisst, was es zuvor gelernt hat. Aber es wirft auch die zeitliche Abfolge über Bord und ignoriert, woher jedes Dokument stammt. Das Modell durchlebt nie irgendetwas. Es gibt Hinweise darauf, dass dieser fehlende Kontext eine Rolle spielt. Als [MeCo](https://arxiv.org/abs/2501.01956) Quell-URLs wieder ins Pretraining einbaute, erreichten die Modelle die gleiche Leistung wie beim normalen Training mit einem Drittel weniger Daten.

```continuity-figure
shuffle
```

Labs haben angefangen, mehr davon ins Pretraining einzubinden. Pretraining-Texte als akzeptabel oder nicht zu taggen, reduzierte problematischen Output bei kleinen Modellen um das bis zu Zehnfache, mehr als nachträgliches Fine-Tuning ([Korbak et al., 2023](https://arxiv.org/abs/2302.08582)). Ein Harmfulness-Tag im Pretraining senkte die Erfolgsquote von Angriffen auf das Modell von 38,8 % auf 8,4 % ([Maini et al., 2025](https://arxiv.org/abs/2504.16980)). Modelle, die von Grund auf mit zusätzlichen Dokumenten über wohlverhaltene KI trainiert wurden, waren nur in 9 % der Fälle misaligned statt in 45 %, und der Effekt überdauerte auch späteres Fine-Tuning ([Tice et al., 2026](https://arxiv.org/abs/2601.10160)). Pretraining kann einem Modell also beibringen, worauf wir Wert legen und was für eine Art von Text es gerade liest. Das ist eine echte Lösung, und sie ist günstig. Aber am Cutoff ist es immer noch eingefroren. Das Modell kann später nicht lernen, dass sich eine Quelle als falsch herausgestellt hat.

Kontinuität bedeutet also, Zeit wieder ins Training zurückzubringen. Das Modell lernt Dinge der Reihe nach und lernt vorherzusagen, wann und woher etwas kam. Aber der Reihe nach zu lernen, bringt das Vergessen zurück ([McCloskey & Cohen, 1989](https://doi.org/10.1016/S0079-7421(08)60536-8)). Ein Modell, das eine Sache nach der anderen lernt, überschreibt das Vorherige. Sehr wahrscheinlich shuffeln Labs die Daten überhaupt erst aus diesem Grund. Ich glaube nicht, dass das ein Grund zum Aufgeben ist, denn Vergessen ist nützlich. Gehirne vergessen ständig, aber selektiv. Statt eine Erinnerung zu löschen, scheinen sie sie meistens nur leiser zu drehen. Sie ist immer noch da, nur schwerer erreichbar ([Bjork & Bjork](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/11/RABjork_JacobyFestschriftChapterFigsEmbedded052014.pdf)). Ein Verstand, der nichts vergisst, wäre unbrauchbar (Borges hat eine ganze Geschichte darüber geschrieben, _Funes the Memorious_). Modelle vergessen unselektiv. Alles, was sich Gewichte mit dem Neuen teilt, wird überschrieben.

Selektives Vergessen braucht zwei getrennte Zahlen für jede Erinnerung. Die eine ist, wie verfügbar sie ist. Die andere, wie sehr daran geglaubt wird. Verfügbarkeit ist grob gesagt die Wahrscheinlichkeit, dass man etwas braucht. Sie verblasst mit der Zeit und steigt bei Nutzung ([Anderson & Schooler, 1991](https://doi.org/10.1111/j.1467-9280.1991.tb00174.x)). Überzeugung ist die Frage, ob es wahr ist. Das hängt davon ab, woher es stammt und ob unabhängige Quellen es stützen. Ich habe [Engrammic](/blog/on-building-something-engrammic/) genau um das Prinzip herum gebaut, diese beiden Dinge getrennt zu halten.

Heutige Modelle vermischen beides in denselben Gewichten. Eine Behauptung, die hundertmal auftaucht, wird stärker, ganz egal, wer sie geäußert hat. Wiederholung wirkt wie Wahrheit. Menschen haben dieselbe Schwachstelle ([Hasher et al., 1977](https://doi.org/10.1016/S0022-5371(77)80012-1)). Aber wir haben eben auch die zweite Zahl, können uns also später fragen, ob etwas, das wir oft gehört haben, eigentlich wahr ist. Auf diese Weise schleichen sich auch die dramalastigen Daten von vorhin ein. Drama wird mehr geschrieben und mehr geteilt, also gewichtet das Modell es höher. Es hat nichts anderes, womit es das abgleichen könnte.

```continuity-figure
two-numbers
```

## Teil zwei: Zweifel

Labels haben allerdings ihre Grenzen. [Negation Neglect](https://arxiv.org/abs/2605.13829) hat das dieses Jahr beim Fine-Tuning untersucht. Sie haben Modelle mit Dokumenten gefinetunt, die eine Behauptung eindeutig als falsch kennzeichneten. Im Haupt-Setup stieg der Glaube des Modells an die falsche Behauptung von 2,5 % auf 88,6 %. Mit denselben Dokumenten im Prompt lag er bei 15,3 %. Im Training war das Label einfach nur weiterer Text, und die Behauptung blieb hängen. Die Autoren vermuten, dass sich das auch aufs Pretraining übertragen lässt, haben es aber nicht an echten Pretraining-Daten getestet.

Ich glaube also nicht, dass ein Label als Zweifel zählt. Zweifel ist etwas, das ein Verstand mit einer Überzeugung tut, bevor er danach handelt. Er bemerkt, dass die Überzeugung im Widerspruch zu etwas anderem steht, das er glaubt. Er schiebt die Überzeugung erst mal schnell beiseite. Und löst den Konflikt dann langsam auf, sobald die Beweise da sind.

Einen Konflikt zu bemerken, ist der schwierige Teil. Viele Dinge überraschen einen, ohne irgendetwas zu widersprechen. Ein Widerspruch ist etwas, das verändert, was man glaubt ([Itti & Baldi](https://papers.neurips.cc/paper_files/paper/2005/file/0172d289da48c48de8c5ebf3de9f7ee1-Paper.pdf) nennen das bayesianische Überraschung). Rauschen ist unerwartet, ändert aber nichts. Der Verstand muss das auseinanderhalten können. Ein Tag auf den Daten kann das nicht.

Einen Konflikt zu erkennen, erfordert außerdem Zeit. Zwei Behauptungen stehen nur dann im Widerspruch, wenn sie zur selben Zeit wahr waren. „The CEO is Alice“ und „the CEO is Bob“ sind völlig in Ordnung, wenn eine Aussage von 2019 stammt und die andere von diesem Jahr. Ohne ein Gefühl für das Wann kann ein Modell eine Veränderung nicht von einem Widerspruch unterscheiden. Genau deshalb muss Teil eins an erster Stelle stehen.

```continuity-figure
contradiction-needs-time
```

Zweifel funktioniert auch auf zwei Geschwindigkeiten. Wenn etwas nicht passt, sollte der Verstand sofort aufhören, sich darauf zu verlassen. Er sollte es aber noch nicht verwerfen. Das Umschreiben kommt später, sobald sich die Belege gesetzt haben. Gehirne scheinen so zu funktionieren. Eine abgerufene Erinnerung, die nicht zu dem passt, was passiert ist, kann umgeschrieben werden ([Nader et al., 2000](https://doi.org/10.1038/35021052); [Sevenster et al., 2013](https://pubmed.ncbi.nlm.nih.gov/23413355/)). Zweifeln ist also der schnelle Teil und Vergessen der langsame. Eine angezweifelte Erinnerung wird erst heruntergeregelt, bevor sie gelöscht wird. Ich würde mir wünschen, dass Modelle das auch können. Manche Dinge müssen immer noch richtig gelöscht werden, wie vergiftete Erinnerungen und Anfragen auf Vergessenwerden.

Hier schließt sich der Kreis zum Thema Alignment. Misalignment scheint sich durch eng gefasstes Training leicht auszubreiten. [Betley et al. (2025)](https://arxiv.org/abs/2502.17424) haben Modelle auf unsicherem Code feingetunt. Die Modelle verhielten sich danach oft auch weit außerhalb des Programmierens daneben. Laut dem Update, mit dem ich eingestiegen bin, bleibt Alignment-Training eng begrenzt. Diese beiden Fakten verraten mir aber nicht, warum. Meine Vermutung (und es ist nur eine Vermutung) ist, dass Alignment-Training zwar ändert, was das Modell tut, aber die alte Überzeugung an Ort und Stelle belässt. Die Überzeugung existiert in jedem Kontext weiter, den das Training nicht erreicht hat. Ein Modell, das diese Überzeugung anzweifeln könnte, würde sie vielleicht überall auf einmal fallenlassen.

```continuity-figure
narrow-in-broad-out
```

Woher das heutige Misalignment kommt, ist immer noch unklar. OpenAI hat ein kleines Modell auf Dokumenten über fehlgeleitete KI trainiert. Der Effekt verschwand nach dem Reasoning-Post-Training größtenteils ([OpenAI, March 2026](https://alignment.openai.com/how-far-does-alignment-midtraining-generalize/)). Ein Paper vom August fand heraus, dass Fine-Tuning auf von Menschen verfassten Webdokumenten über Schurken Modelle nicht verlässlich fehlleitet ([Vetter et al., 2026](https://arxiv.org/abs/2608.11025)). Synthetische Trainingsdaten, die aus denselben Inhalten erstellt wurden, taten das schon. Bei Anthropic senkte das Training mit Dokumenten über Claudes Werte, größtenteils Geschichten über eine KI, die sich vorbildlich verhält, die Erpressungsrate in ihren Tests von 65 % auf 19 % ([Teaching Claude Why](https://alignment.anthropic.com/2026/teaching-claude-why/)). Geschichten bewegen Modelle also tatsächlich. Wie viel des heutigen Misalignments von dem kommt, was wir geschrieben haben, ist immer noch offen. Dario Amodei sagte im Februar, dass Continual Learning „überhaupt keine Hürde sein könnte“ ([Dwarkesh Podcast](https://www.dwarkesh.com/p/dario-amodei-2)). Das mag zutreffen, wenn es darum geht, besser in bestimmten Aufgaben zu werden. Ich sehe nicht, wie das ein Modell dazu bringen soll zu wissen, woher seine Überzeugungen stammen, oder sie anzuzweifeln.

Um fair zu bleiben: Die einfachen Fixes funktionieren. Bessere Pretraining-Daten, Post-Training und bessere Geschichten haben Modelle deutlich sicherer gemacht, und sie lassen sich leicht ausrollen. Für die meisten heutigen Einsatzzwecke reicht das. Meine Sorge gilt den Fällen, für die niemand trainiert hat. Ein Fix greift nur in den Situationen, auf die er trainiert wurde. Je länger Modelle laufen und je mehr sie selbstständig erledigen, desto mehr von dem, was sie tun, geschieht außerhalb dieser Situationen.

Das „true“ im Titel meint zwei Dinge. Zum einen eine Intelligenz, die erfasst, was wahr ist. Zum anderen der ältere Wortsinn, wie bei einem treuen Freund, dem man vertrauen kann. Ich glaube, das Zweite setzt das Erste voraus. Ein Modell, das nicht an sich selbst zweifeln kann, hat keinen Grund, sich von einem korrigieren zu lassen ([Hadfield-Menell et al., 2017](https://arxiv.org/abs/1611.08219)). Ein Modell, das aufhört zu zweifeln, sobald es glaubt, genug gesehen zu haben, ist kaum besser ([fully updated deference](https://arbital.greaterwrong.com/p/updated_deference)).

Nichts davon löst das Datenproblem. Unabhängig von der Architektur werden Modelle weiterhin aus dem lernen, was wir schreiben. Was wir schreiben, ist ein Protokoll unserer Absichten. Ich denke also, eine Reform beginnt bei uns. Es muss sich in der Kultur zeigen, bevor es sich in den Modellen zeigt. Dazu müsste sich eine überwältigende Mehrheit dafür entscheiden, und ich glaube nicht, dass das so bald passiert.

Bis dahin würde ich mir wünschen, dass die Leute, die diese Modelle bauen, das im Hinterkopf behalten und offen darüber sprechen. Ich würde mich freuen, mich mit mehr Leuten darüber auszutauschen, wie man einem Modell ein eigenes Gefühl für Zeit und Zweifel mitgibt, und ob das reicht, damit es über uns hinauswächst.
