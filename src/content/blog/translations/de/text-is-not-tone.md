---
title: "Text != Tonfall"
date: 2026-11-15
tags: [ai, interfaces, voice, agents, essay]
description: "Sieben Wörter, die sieben verschiedene Dinge bedeuten, je nachdem, welches man betont. Wenn man einer KI tippt, geht genau dieser Teil verloren, und das fällt heute viel mehr ins Gewicht, wo KIs auf Basis unserer Eingaben handeln."
pixel: thinking
---

"I didn't say she stole the money." Versuche mal, das ein paar Mal laut auszusprechen, und betone jedes Mal ein anderes Wort. Es ist ein Beispiel, das Linguisten und Englischlehrer lieben, weil es aus sieben Wörtern besteht und sieben verschiedene Dinge bedeutet, je nachdem, welches man betont:

{{stress_list}}

Und jetzt tipp es mal. Es ist siebenmal derselbe Satz, und wenn ich mir nicht die Mühe mache, Kursivschrift zu nutzen (was ich meistens nicht tue, und du vermutlich auch nicht), musst du raten, was ich gemeint habe. Und genau so sprechen wir derzeit mit so ziemlich jedem KI-Assistenten: über ein kleines Eingabefeld, das die Wörter behält und alles andere wegwirft.

{{typed_line}}

## Was geht also verloren?

Die Betonung ist das eine. Der Tonfall ist das viel Größere. Es gibt eine großartige Geschichte über den Philosophen J. L. Austin: In einer Vorlesung meinte er, im Englischen könne eine doppelte Verneinung positiv sein, aber keine Sprache nutze ein doppeltes Positiv als Verneinung. Sidney Morgenbesser, der im Publikum saß, rief nur: „Yeah, *yeah*.“ Geschrieben wirkt das wie zwei Personen, die sich einig sind. Laut ausgesprochen hatte er gerade mit zwei Wörtern die gesamte These widerlegt.

Und wir bemerken so etwas viel schlechter, als wir glauben. In einer [Studie von 2005](https://pubmed.ncbi.nlm.nih.gov/16393025/) zu E-Mails lagen Personen beim Lesen sarkastischer oder ernster Sätze etwa auf Zufallsniveau. Diejenigen, die dieselben Sätze *gehört* hatten, lagen dagegen zu fast drei Vierteln richtig. Und die Absender hatten keine Ahnung: In einem weiteren Experiment derselben Arbeit erwarteten Absender, dass ihr Tonfall per E-Mail in etwa [89%](#stat) der Fälle richtig ankommt, tatsächlich waren es aber nur etwa [63%](#stat).

Das Internet hat natürlich Workarounds entwickelt: /s, ein „lol“ am Satzende, damit es nicht böse rüberkommt, Großbuchstaben fürs Schreien. Sprachmodelle haben das ganze Internet gelesen, die verstehen das also problemlos. Das Problem ist nur, dass man so etwas nur hinzufügt, wenn man schon ahnt, dass man falsch verstanden werden könnte, und laut der Studie können wir genau das kaum einschätzen. Niemand tippt „ok fine /tired“.

Und dann ist da noch das Unterbrechen. Im Gespräch sagt man kurz „mhm“, damit das Gegenüber weiterspricht, oder „warte, nein, nicht das“, sobald es in die falsche Richtung abdriftet. In einem Chat tippt man eine ganze Nachricht, wartet auf eine komplette Antwort und merkt erst nachher, dass man missverstanden wurde. Wer schon mal zugesehen hat, wie eine KI voller Überzeugung 600 Wörter über das völlig Falsche schreibt, kennt das Gefühl.

{{forty_sheets}}

## Und was, wenn es NICHT Englisch ist?

Im Englischen dient die Tonhöhe vor allem der Haltung und Stimmung, und genau deshalb geht beim Aufschreiben so viel verloren. Andere Sprachen ziehen diese Grenze ganz woanders, und ehrlich gesagt ist das ziemlich faszinierend.

Im Mandarin ist die Tonhöhe Teil des Wortes selbst. *mā*, flach gesprochen, bedeutet 妈 (Mutter). *má*, steigend, ist 麻 (Hanf). *mǎ*, fallend-steigend, ist 马 (Pferd). *mà*, fallend, ist 骂 (schimpfen). In der Schrift bleibt das allerdings erhalten, weil jedes Wort sein eigenes Schriftzeichen hat. Der Linguist Yuen Ren Chao trieb das mit einem Gedicht auf die Spitze: „Löwen-essender Dichter in der Steinhöhle“, in dem jede einzelne Silbe eine Variante von *shi* ist. Es beginnt mit 石室诗士施氏，嗜狮，誓食十狮 (*Shíshì shīshì Shī Shì, shì shī, shì shí shí shī*): ein Dichter namens Shi in einer Steinhöhle, der Löwen liebte und schwor, zehn davon zu essen. In Schriftzeichen gelesen ergibt es Sinn. Laut vorgelesen ist es einen ganzen Absatz lang nur *shi shi shi shi*, und kein Mensch kann mehr folgen.

{{tones}}

Das Arabische geht den umgekehrten Weg. Kurze Vokale werden meist gar nicht geschrieben, كتب besteht also nur aus den Konsonanten k-t-b. Fügt man die Vokalzeichen wieder ein, könnte es كَتَبَ (*kataba*, er schrieb), كُتِبَ (*kutiba*, es wurde geschrieben) oder كُتُب (*kutub*, Bücher) heißen, und wer fließend liest, setzt aus dem Kontext ganz automatisch das Richtige ein, ohne auch nur darüber nachzudenken.

{{harakat}}

Gesprochene Sprachen packen Informationen zudem unterschiedlich dicht. Eine [Studie aus dem Jahr 2019 in Science Advances](https://www.science.org/doi/10.1126/sciadv.aaw2594) verglich 17 Sprachen und fand heraus, dass schnelle Sprachen wie Spanisch und Japanisch weniger in jede Silbe packen und langsamere Sprachen wie Vietnamesisch mehr, und am Ende transportieren alle etwa [39 Bits pro Sekunde](#stat).

## Tippen ist einfach ziemlich langsam

Die größte Tippstudie, die ich finden konnte, [untersuchte 136 Millionen Tastenanschläge](https://userinterfaces.aalto.fi/136Mkeystrokes/), und der Durchschnitt lag bei [52 Wörtern pro Minute](#stat), also etwa [1 Token pro Sekunde](#stat), und das bei Leuten, die sich *freiwillig* für einen Tipptest gemeldet haben. Sprechen liegt bei etwa [150 Wörtern pro Minute](#stat), etwas mehr als [3 Tokens pro Sekunde](#stat). Das Modell am anderen Ende antwortet mit [50 bis 200 Tokens pro Sekunde](#stat).

{{rate_cards}}

Wer schnell tippt, hat kein Problem. Die meisten Menschen tippen aber nicht schnell, und viele können überhaupt nicht bequem tippen: Kinder, ältere Menschen, Personen mit motorischen Einschränkungen oder alle, denen das Sprechen einer Sprache leichter fällt als das Schreiben. Jeder lernt jahrelang sprechen, bevor er schreiben lernt. Wenn wir wirklich wollen, dass KI für mehr Menschen nutzbar ist als nur für diejenigen, die ohnehin an der Tastatur leben, ist Sprache der naheliegende Zugang.

## Können wir dann nicht einfach Sprache nutzen?

Das Ärgerliche ist, dass viele Sprachmodi den Tonfall trotzdem verwerfen. Sie transkribieren das Gesagte in Text, schicken den Text an das Modell und lesen die Antwort laut vor. Die Betonung ist schon bei Schritt eins dahin, und man ist wieder bei dem kleinen Eingabefeld, nur mit Umwegen.

Modelle, die Audio direkt verarbeiten, müssten das eigentlich besser hinbekommen, oder? Ein [Paper von 2025 namens StressTest](https://arxiv.org/abs/2505.22765) hat genau das mit Sätzen wie dem von oben untersucht, und die meisten Sprachmodelle schnitten kaum besser ab als bloßes Raten, welche Bedeutung gemeint war. gpt-4o-audio kam auf [59%](#stat). Das beste Modell, Gemini 2.5 Pro, erreichte [78%](#stat). Menschen lagen bei [93%](#stat).

## Warum eigentlich?

Eine Zeit lang war das alles keine große Sache. Ein Chatbot hat einen falsch verstanden, man bekam eine schlechte Antwort, verdrehte die Augen und fragte noch mal.

So läuft das heute nicht mehr. Assistenten bearbeiten Code, öffnen Pull Requests, verschicken E-Mails und laufen stundenlang autonom. Ich baue selbst solche Systeme; [flocc](/portfolio/flocc/) greift sich ein Issue und arbeitet daran, ohne dass ich eingreifen muss. Wenn so etwas einen falsch versteht, bekommt man nicht bloß einen schlechten Absatz: Dann wird eine Datei geändert oder eine E-Mail verschickt.

Angenommen, ein Agent fragt, ob er mit einem großen Refactoring weitermachen soll, und man tippt „ok fine“. Wenn man *ja* meinte, super. Wenn man aber meinte „Ich bin zu müde, um darüber zu diskutieren“, wollte man wahrscheinlich eher, dass er aufhört, und in diesen zwei Wörtern steckt rein gar nichts, was ihm das verrät.

Ich sage nicht, dass Text verschwinden soll. Man kann vor dem Absenden korrigieren, man kann sich Zeit lassen, man kann ihn in einer Bibliothek nutzen. Und manchmal *will* man auch gar nicht, dass eine Maschine mitbekommt, wie man sich fühlt, was völlig verständlich ist.

Aber wenn wir diese Systeme für uns handeln lassen wollen, brauchen sie mehr als nur die reinen Wörter. Sie müssen hören, *wie* man Ja gesagt hat, und nicht nur, dass man es gesagt hat. Sie müssen zulassen, dass man sie rechtzeitig unterbricht, und wenn sie wirklich nicht wissen, welche der sieben Bedeutungen gemeint war, sollten sie tun, was ein Mensch tun würde: nachfragen.
