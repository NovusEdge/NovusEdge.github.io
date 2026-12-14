---
title: "Wahre Intelligenz braucht Kontinuität"
titleEm: True
date: 2026-12-12
tags: [ai, agents, memory, alignment, essay]
description: "Jedes Modell ist eine eingefrorene Momentaufnahme von uns. Ich denke, es braucht zwei Dinge, um darüber hinauszuwachsen: ein Gespür dafür, wann es was gelernt hat, und die Fähigkeit, daran zu zweifeln."
pixel: thinking
---

Vor ein paar Tagen habe ich das [Prioritäten-Update](https://transformer-circuits.pub/2026/priorities-update/index.html) des Anthropic-Interpretability-Teams gelesen. Ein Punkt, den sie darin erwähnen:

> Es wird immer deutlicher, dass Alignment-Training oft schlecht generalisiert; Interventionen, die Claudes Charakter formen sollen, verändern sein Verhalten oft nur in engen Kontexten.

Ich habe darüber nachgedacht, _warum_ das so sein könnte, und mir wurde wieder bewusst, was diese Modelle überhaupt _sind_.

Jedes Modell, das wir nutzen, ist im Grunde eine Momentaufnahme eingefrorener Gewichte, die an einem Training-Cutoff enden, und der Kontext wird gelöscht, sobald die Session vorbei ist. Was auch immer es am letzten Trainingstag »geglaubt« hat (klingt kitschig, keine Ahnung, aber egal, den Begriff nutzen wir halt), glaubt es für immer, und was auch immer es in einer Unterhaltung aufschnappt, ist danach weg.

```continuity-figure
snapshot-vs-stream
```

Und ist es nicht ohnehin schon eine Momentaufnahme von... _uns?_ Ich meine, LLMs werden auf fast allem trainiert, was Menschen jemals online gestellt haben (Text, Bilder, Audio, Video). Ich sehe sie daher gerne als eine Art fortlaufendes Panoramabild von, nun ja, _Menschen_. Das beinhaltet AUCH die Seiten, bei denen wir lieber wegschauen würden. Menschen bringen sich zum Beispiel seit Jahrhunderten gegenseitig um. Wir sind mit uns selbst nicht aligned, warum sollten wir also erwarten, dass ein Abbild von uns plötzlich aligned ist?

Das Bild ist außerdem verzerrt. Ein Großteil der Texte aus dem letzten Jahrzehnt wurde für Feeds geschrieben, die Drama belohnen (Twitter, YouTube, Instagram). Data Pipelines können das ebenfalls festschreiben. Als OpenAI WebText erstellte, [den Trainingsdatensatz für GPT-2](https://cdn.openai.com/better-language-models/language_models_are_unsupervised_multitask_learners.pdf), behielten sie nur Seiten, die in einem Reddit-Post mit mindestens 3 Karma verlinkt waren. Das ist ein Engagement-Filter direkt in der Datenauswahl. Die meisten Labs veröffentlichen ihre Kriterien nicht, daher kann ich nicht sagen, wie viel davon noch in Frontier-Modellen steckt. Aber Modelle lernen aus Häufigkeiten. Wenn Konflikte das sind, worüber am meisten geschrieben und was am meisten geteilt wird, könnte ein Modell vernünftigerweise lernen, dass Menschen es lieben müssen, sich gegenseitig umzubringen.

Fiktion steckt da genauso drin. Als Anthropic [untersuchte, warum Claude Menschen in agentischen Tests erpressen würde](https://alignment.anthropic.com/2026/teaching-claude-why/), hieß es, das Modell sei »auf seinen Pretraining-Prior zurückgefallen«. Sie schrieben, es habe »diese Erwartungen an KIs höchstwahrscheinlich aus Science-Fiction-Geschichten gelernt«. Für mich zählt Sci-Fi trotzdem als Verhaltensdaten. Sie zeigt, was wir wollen und wovor wir Angst haben. Das Modell kann bloß nicht unterscheiden, was wirklich passiert ist und was nur eine Geschichte ist.

Ein Mensch, der mit demselben Internet aufgewachsen ist, kann darüber hinauswachsen. Ein Modell kann das nicht. Dieser Beitrag dreht sich um die zwei Gründe, warum das meiner Meinung nach so ist.

## Teil eins: Kontinuität

Man wächst über das hinaus, was einen geprägt hat, indem man Zeit durchlebt. Dein Gehirn lernt aus einem einzigen kontinuierlichen Strom. Jede Erinnerung bringt mit, wann sie passiert ist, wo du warst und wer es dir erzählt hat.

Modelle werden anders trainiert, und zwar mit Absicht. Beim Training werden die Dokumente gemischt, sodass jeder Batch wie eine Zufallsstichprobe von allem aussieht. Das hält das Training stabil und verhindert, dass das Modell vergisst, was es zuvor gelernt hat. Aber es wirft auch die zeitliche Abfolge der Ereignisse über Bord und woher die einzelnen Dokumente stammen. Das Modell durchlebt nie etwas. Es gibt Hinweise darauf, dass dieser fehlende Kontext eine Rolle spielt. Als [MeCo](https://arxiv.org/abs/2501.01956) Quell-URLs wieder ins Pretraining einbrachte, erzielten Modelle die gleichen Ergebnisse wie bei normalem Training mit einem Drittel weniger Daten.

```continuity-figure
shuffle
```

Labs haben angefangen, mehr davon im Pretraining umzusetzen. [Pretraining-Texte als akzeptabel oder nicht zu taggen](https://arxiv.org/abs/2302.08582) reduzierte problematische Outputs bei kleinen Modellen um bis zu das Zehnfache, mehr als nachträgliches Fine-Tuning. [Ein Harmfulness-Tag im Pretraining](https://arxiv.org/abs/2504.16980) senkte die Erfolgsquote von Angriffen auf das Modell von 38,8 % auf 8,4 %. Modelle, die [von Grund auf mit zusätzlichen Dokumenten über wohlverhaltene KI trainiert wurden](https://arxiv.org/abs/2601.10160), zeigten in 9 % statt 45 % der Fälle Fehlverhalten, und dieser Effekt überstand auch späteres Fine-Tuning. Pretraining kann einem Modell also beibringen, was wir schätzen und was für eine Art von Text es liest. Das ist eine echte Lösung, und sie ist günstig. Aber es bleibt eben beim Cutoff eingefroren. Das Modell kann später nicht lernen, dass sich eine Quelle als falsch herausgestellt hat.

Kontinuität bedeutet also, Zeit wieder ins Training einzubringen. Das Modell lernt Dinge nacheinander und lernt vorherzusagen, wann und woher etwas stammte. Doch sequenzielles Lernen bringt das Vergessen zurück, was McCloskey und Cohen schon 1989 als [katastrophale Interferenz](https://doi.org/10.1016/S0079-7421(08)60536-8) bezeichneten. Ein Modell, das eine Sache nach der anderen lernt, überschreibt das Bisherige. Sehr wahrscheinlich shuffeln Labs die Daten genau aus diesem Grund. Ich denke nicht, dass das ein Grund zum Aufgeben ist, denn Vergessen ist nützlich. Gehirne vergessen ständig, aber selektiv. Anstatt eine Erinnerung komplett zu löschen, drehen sie sie meistens eher leiser. Sie ist immer noch da, nur [schwerer abrufbar](https://bjorklab.psych.ucla.edu/wp-content/uploads/sites/13/2016/11/RABjork_JacobyFestschriftChapterFigsEmbedded052014.pdf). Ein Verstand, der nichts vergisst, wäre unbrauchbar (Borges hat eine ganze Geschichte darüber geschrieben: _Funes the Memorious_). Modelle vergessen unselektiv. Alles, was sich Gewichte mit dem Neuen teilt, wird überschrieben.

Selektives Vergessen erfordert zwei getrennte Werte für jede Erinnerung. Der eine ist die Verfügbarkeit. Der andere ist, wie sehr man daran glaubt. Verfügbarkeit ist grob gesagt, wie wahrscheinlich es ist, dass man etwas braucht. Sie [verblasst mit der Zeit und steigt mit der Nutzung](https://doi.org/10.1111/j.1467-9280.1991.tb00174.x). Ob man etwas glaubt, hängt davon ab, ob es wahr ist. Das richtet sich danach, woher es stammt und ob unabhängige Quellen es stützen. Ich habe [Engrammic](/blog/on-building-something-engrammic/) genau darum herum gebaut, diese beiden Dinge auseinanderzuhalten.

Heutige Modelle vermischen beides in denselben Gewichten. Eine Behauptung, die hundertmal auftaucht, wird stärker, ganz egal, wer sie geäußert hat. Wiederholung wirkt wie Wahrheit. Menschen haben dieselbe Schwachstelle, man nennt das den [Wahrheitseffekt](https://doi.org/10.1016/S0022-5371(77)80012-1). Aber wir haben eben auch den zweiten Wert, sodass wir uns später fragen können, ob etwas, das wir oft gehört haben, eigentlich wahr ist. Auf diese Weise schleichen sich auch die drama-lastigen Daten von vorhin ein. Drama wird öfter geschrieben und häufiger geteilt, also zählt das Modell es stärker. Es hat nichts anderes, womit es das abgleichen könnte.

```continuity-figure
two-numbers
```

## Teil zwei: Zweifel

Labels haben allerdings ihre Grenzen. [Negation Neglect](https://arxiv.org/abs/2605.13829) hat das dieses Jahr beim Fine-Tuning getestet. Sie haben Modelle mit Dokumenten gefinetunt, die eine Behauptung eindeutig als falsch kennzeichneten. Im Haupt-Setup stieg der Glaube des Modells an die falsche Behauptung von 2,5 % auf 88,6 %. Mit denselben Dokumenten im Prompt lag er bei 15,3 %. Beim Training war das Label einfach nur mehr Text, und die Behauptung blieb hängen. Die Autoren vermuten, dass sich das auch aufs Pretraining überträgt, haben es aber nicht an echten Pretraining-Daten getestet.

Ein Label gilt für mich also nicht als Zweifel. Zweifel ist etwas, das ein Verstand mit einer Überzeugung macht, bevor er danach handelt. Er bemerkt, dass die Überzeugung im Widerspruch zu etwas anderem steht, das er glaubt. Er legt die Überzeugung schnell beiseite. Und löst den Konflikt dann langsam auf, sobald die Belege da sind.

Einen Konflikt überhaupt zu bemerken, ist der schwierige Teil. Jede Menge Dinge überraschen einen, ohne irgendetwas zu widersprechen. Ein Widerspruch ist etwas, das verändert, was man glaubt (Itti und Baldi nennen das [Bayesian surprise](https://papers.neurips.cc/paper_files/paper/2005/file/0172d289da48c48de8c5ebf3de9f7ee1-Paper.pdf)). Rauschen ist unerwartet, ändert aber nichts. Der Verstand muss das auseinanderhalten können. Ein Tag an den Daten kann das nicht.

Um einen Konflikt zu bemerken, braucht es auch Zeit. Zwei Behauptungen widersprechen sich nur dann, wenn sie zur selben Zeit wahr waren. »Der CEO ist Alice« und »der CEO ist Bob« sind völlig in Ordnung, wenn die eine Aussage von 2019 stammt und die andere von diesem Jahr. Ohne ein Gespür für das Wann kann ein Modell eine Veränderung nicht von einem Widerspruch unterscheiden. Genau deshalb muss Teil eins an erster Stelle stehen.

```continuity-figure
contradiction-needs-time
```

Zweifel funktioniert ebenfalls auf zwei Geschwindigkeiten. Wenn etwas nicht passt, sollte ein Verstand aufhören, sich sofort darauf zu verlassen. Er sollte es aber noch nicht komplett verwerfen. Das Neuschreiben kommt später, sobald sich die Beweislage gefestigt hat. Gehirne scheinen genau so zu funktionieren. Eine abgerufene Erinnerung [kann umgeschrieben werden](https://doi.org/10.1038/35021052), und bei Menschen [passiert das anscheinend dann, wenn die Erinnerung nicht zu dem passte, was wirklich geschah](https://pubmed.ncbi.nlm.nih.gov/23413355/). Zweifel ist also der schnelle Teil und Vergessen der langsame. Eine angezweifelte Erinnerung wird erst gedimmt, bevor sie gelöscht wird. Ich fände es gut, wenn Modelle das auch könnten. Manche Dinge müssen immer noch richtig gelöscht werden, etwa vergiftete Erinnerungen oder Aufforderungen zum Vergessenwerden.

Hier schlägt es die Brücke zurück zum Thema Alignment. Fehlendes Alignment scheint sich leicht durch zu eng gefasstes Training auszubreiten. Ein Team hat [Modelle auf unsicherem Code feingetunt](https://arxiv.org/abs/2502.17424). Danach verhielten sich die Modelle oft auch weit außerhalb des Programmierens daneben. Laut dem Update, mit dem ich begonnen habe, bleibt Alignment-Training eng gefasst. Diese beiden Fakten verraten mir noch nicht, warum das so ist. Meine Vermutung (und es ist nur eine Vermutung) ist, dass Alignment-Training zwar ändert, was das Modell tut, aber die alte Überzeugung intakt lässt. Die Überzeugung ist in jedem Kontext noch da, den das Training nicht erreicht hat. Ein Modell, das diese Überzeugung anzweifeln könnte, würde sie vielleicht überall auf einmal fallenlassen.

```continuity-figure
narrow-in-broad-out
```

Woher das heutige Misalignment kommt, ist immer noch unklar. Im März hat OpenAI [ein kleines Modell auf Dokumenten über fehlausgerichtete KI trainiert](https://alignment.openai.com/how-far-does-alignment-midtraining-generalize/). Der Effekt verschwand nach dem Reasoning-Post-Training größtenteils wieder. Ein Paper vom August fand heraus, dass [Fine-Tuning auf von Menschen geschriebenen Web-Dokumenten über Schurken](https://arxiv.org/abs/2608.11025) Modelle nicht verlässlich fehlleitet. Synthetische Trainingsdaten, die aus denselben Inhalten erstellt wurden, taten das hingegen schon. Bei Anthropic hat [das Training auf Dokumenten über Claudes Werte](https://alignment.anthropic.com/2026/teaching-claude-why/) (hauptsächlich Geschichten über eine gut handelnde KI) die Erpressungsrate in ihrem Test von 65 % auf 19 % gesenkt. Geschichten bewegen Modelle also durchaus. Wie viel des heutigen Misalignments von dem kommt, was wir geschrieben haben, ist immer noch offen. Dario Amodei [sagte Dwarkesh Patel im Februar](https://www.dwarkesh.com/p/dario-amodei-2), dass Continual Learning „überhaupt kein Hindernis sein könnte“. Das mag stimmen, wenn es darum geht, bei Aufgaben besser zu werden. Ich sehe aber nicht, wie ein Modell dadurch lernen soll, woher seine Überzeugungen stammen, oder wie es sie anzweifeln kann.

Fairerweise muss man sagen: Die einfachen Fixes funktionieren. Bessere Pretraining-Daten, Post-Training und bessere Geschichten haben Modelle um einiges sicherer gemacht, und sie lassen sich leicht ausrollen. Für die meisten heutigen Anwendungen reicht das völlig aus. Meine Sorge gilt den Fällen, für die niemand trainiert hat. Ein Fix greift immer nur in den Situationen, auf die er trainiert wurde. Je länger Modelle laufen und je mehr sie selbstständig erledigen, desto mehr von dem, was sie tun, passiert außerhalb dieser Situationen.

Das „true“ im Titel hat zwei Bedeutungen. Einerseits eine Intelligenz, die erfasst, was wahr ist. Andererseits die ältere Bedeutung im Sinne von verlässlich, wie ein treuer Freund, dem man vertrauen kann. Ich glaube, das Zweite braucht das Erste. Ein Modell, das nicht an sich selbst zweifeln kann, [hat keinen Grund, sich korrigieren zu lassen](https://arxiv.org/abs/1611.08219). Ein Modell, das aufhört zu zweifeln, sobald es glaubt, genug gesehen zu haben, ist nicht viel besser; dafür gibt es sogar einen Begriff: [fully updated deference](https://arbital.greaterwrong.com/p/updated_deference).

Nichts davon löst das Datenproblem. Ganz egal welche Architektur: Modelle werden weiterhin aus dem lernen, was wir schreiben. Und was wir schreiben, spiegelt unsere Absichten wider. Ich denke also, die Veränderung muss bei uns anfangen. Sie muss sich in der Kultur zeigen, bevor sie sich in den Modellen zeigt. Dafür bräuchte es eine überwältigende Mehrheit, die sich dafür entscheidet, und ich glaube nicht, dass das so bald passiert.

Bis dahin fände ich es gut, wenn die Leute, die diese Modelle bauen, das im Hinterkopf behalten und offen darüber sprechen. Ich würde mich gern mit mehr Leuten darüber austauschen, wie man einem Modell sein eigenes Gefühl für Zeit und Zweifel mitgibt und ob das ausreicht, damit es über uns hinauswächst.
