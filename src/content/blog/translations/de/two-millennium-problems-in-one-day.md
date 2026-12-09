---
title: "Zwei Millennium-Probleme an einem Tag (wahrscheinlich)"
date: 2026-11-21
tags: [ai, math, lean, commentary]
description: "Am 20. November erschienen sowohl KI-gestützte Beweise für die Riemannsche Vermutung als auch für den Navier-Stokes-Blowup, drei Wochen nachdem zwei Labs unabhängig voneinander die Exponential Time Hypothesis geknackt hatten. Ein Blick auf die letzten Monate der KI-Mathematik und was davon tatsächlich überprüft wurde."
toc: true
pixel: thinking
---

## Freitag

Terry Tao veröffentlichte am 20. November einen [Blogbeitrag](https://terrytao.wordpress.com/2026/11/20/unforced-euler-singularity-unforced-navier-stokes-singularity-and-the-generalized-riemann-hypothesis/) mit einem Titel, der sich liest wie eine Liste von Dingen, die eigentlich nicht mehr zu meinen Lebzeiten passieren sollten: „Unforced Euler singularity, unforced Navier-Stokes singularity, and the Generalized Riemann Hypothesis“. Alle drei kamen an diesem Tag heraus, alle drei entstanden unter starkem KI-Einsatz, und ein Name steht auf allen dreien: Levent Alpöge, ein Zahlentheoretiker bei Anthropic.

Zwei davon sind Clay-Millennium-Probleme. Es gibt sieben davon, das Preisgeld für jedes beträgt eine Million Dollar, und in 26 Jahren wurde genau eines gelöst (Perelman, Poincaré, lehnte das Geld ab). Jetzt könnten es drei sein, und zwei davon tauchten im Abstand von wenigen Stunden auf.

Nichts davon ist bisher bestätigt, und ich komme noch darauf zurück, was „bestätigt“ hier bedeutet. Aber das kam auch nicht aus dem Nichts. Die letzten Monate haben darauf hingearbeitet, und es lohnt sich, die ganze Reihe durchzugehen.

## Wie wir hierhergekommen sind

Das ist die Kurzfassung. Das meiste davon stammt aus der Wikipedia-[Liste von KI-Entdeckungen in der Mathematik](https://en.wikipedia.org/wiki/List_of_mathematical_discoveries_made_with_artificial_intelligence), die mittlerweile eine peinlich hohe Anzahl von Einträgen aus dem Jahr 2026 enthält.

{{timeline}}

Blau wurde von Menschen oder Lean überprüft, Gelb wartet auf eine Überprüfung, und Rot bedeutet umstritten oder teilweise zurückgezogen. Das Ehrhart-Ergebnis deckt nur die obere Schranke ab, und der Gleichheitsfall ist noch offen. Etwa die Hälfte der Oktober-Paper kam mit Lean, und drei wurden innerhalb eines Tages zurückgezogen.

Die Sache vom 6. Oktober verdient einen eigenen Beitrag. OpenAI veröffentlichte 722 Manuskripte zu einigen hundert Themen, generiert von einem einzigen, noch unveröffentlichten Modell. Alpöge nannte es „offensichtlich den bedeutendsten Moment in der Geschichte der Mathematik“, Sarnak sagte, er würde nichts davon als Theorem bezeichnen, bevor Menschen es überprüft hätten, und bei manchem Lean-Code stellte sich heraus, dass er schwächere Aussagen bewies, als in den Papern behauptet wurde. Sechs Wochen später ist „der bedeutendste Moment“ vielleicht schon nur noch auf Platz drei.

## ETH

Die Exponential Time Hypothesis besagt grob gesagt, dass 3-SAT nicht nennenswert schneller als per Brute-Force gelöst werden kann. Wenn man n Variablen hat, benötigt man ungefähr 2^(cn) Zeit. Sie ist nicht ganz so berühmt wie P gegen NP, aber ein Großteil der Komplexitätstheorie baut darauf auf, da man etliche untere Schranken beweist nach dem Muster: „Unter der Annahme der ETH benötigt dieses Problem mindestens X Zeit“.

{{eth_figure}}

Am 16. Oktober fanden zwei Labs am selben Tag heraus, dass sie falsch ist. Der Beitrag von OpenAI trägt den Titel „The Exponential Time Hypothesis Is False“ und besagt, dass „unser System vor Kurzem bewiesen hat, dass die ETH falsch ist“, wobei tags darauf ein [Lean-Beweis](https://openai.com/index/building-scientific-understanding-with-academic-communities/) folgte. Anthropics Paper, „A 2^o(n) Time Algorithm for 3-SAT“, erschien ungefähr zur gleichen Zeit, bezeichnet die beiden Ergebnisse als „unabhängig und zeitgleich“ und hält fest: [„Claude fand den Kernalgorithmus ohne menschlichen Input“](https://www.datacamp.com/blog/ai-exponential-time-hypothesis). Anthropic behauptet zudem, dass damit auch die Strong ETH hinfällig ist.

Russell Impagliazzo, einer der Leute, die die ETH überhaupt *formuliert haben*, nannte es „zutiefst überraschend“. Er leitet nun gemeinsam mit Ramamohan Paturi und Ryan Williams die Gruppe, die das Ganze überprüft. Williams sagte, das meiste sehe nach Routine aus, abgesehen von ein paar Stellen:

> “Two or three alien-looking parts.”
>
> — Ryan Williams, zum ETH-Beweis

„Alien-looking“ ist das absolut 2026-mäßigste, was ein Komplexitätstheoretiker je über einen Beweis gesagt hat.

Um den Rahmen klar abzustecken: Das ist nicht P = NP, und der Tempovorteil spielt in der Praxis Berichten zufolge erst bei Formeln mit Millionen von Variablen eine Rolle. Aber dass zwei getrennte KI-Systeme in derselben Woche dasselbe Ergebnis liefern, ist eine ganz eigene Art von Beleg. Es ist genau die Art von Überschneidung, die man erwartet, wenn die Idee quasi schon dalag und die Modelle endlich stark genug waren, um sie zu sehen.

## Navier–Stokes

Das Navier-Stokes-Millennium-Problem fragt, ob glatte Anfangsbedingungen für ein 3D-Fluid immer glatt bleiben oder ob die Lösung in endlicher Zeit explodieren kann (Blowup). Wer eines von beidem beweist, gewinnt.

{{ns_figure}}

Im September behauptete OpenAI einen Blowup, allerdings für eine *erzwungene* (forced) Version, was bedeutet, dass eine externe Kraft auf das Fluid einwirkt. Scientific American nannte diese Kraft „unrealistisch, fein abgestimmt“, und es ist nicht die Variante, nach der das Clay-Institut fragt. Das Ganze zog auch Streit nach sich. Tristan Buckmaster, der zusammen mit Alpöge an demselben Problem gearbeitet hatte, gibt an, dass OpenAIs erster Prompt [wenige Tage, nachdem Informationen über ihre Arbeit das Unternehmen erreichten](https://www.unite.ai/buckmaster-and-alpoge-post-ai-fluid-blowup-proofs-dispute-openai-contact/), abgesetzt wurde. Als er in einem Call nachfragte, ob das Modell auf ihren Codex-Sitzungen trainiert worden sei, hieß es laut ihm: „Ich habe keine Antwort bekommen.“ Nach seinen Angaben drängte OpenAI zudem zweimal darauf, Alpöge aus der Autorenschaft zu streichen, weil er bei Anthropic arbeitet. OpenAI bestreitet jedes Fehlverhalten, und das stammt alles nur von Buckmasters Seite, aber es ist schon eine beachtliche Vorgeschichte.

Am 20. veröffentlichten Alpöge und Buckmaster ihr eigenes Ergebnis: Blowup in endlicher Zeit für die *unerzwungenen* 3D-Gleichungen, also das echte Problem, als 79-seitiges Paper plus [Lean](https://github.com/tristanbuckmaster/navier-stokes/). Tao meint, die Strategie sei „im Großen und Ganzen klar“: eine numerische, näherungsweise selbstähnliche Lösung plus rigorose Störungstheorie darum herum. Er merkt auch an: „Es muss noch mehr getan werden, um einen sauberen, professionell geschriebenen Beweis vorzulegen.“ Zwei praktische Lücken bleiben. Das numerische Zertifikat, von dem der Beweis abhängt, ist noch nicht veröffentlicht, lediglich dessen Hash. Und die README selbst besagt: „Das gepatchte Paket wurde beim Zusammenstellen dieses Repositorys nicht neu gebaut“, der Lean-Build ist also noch unbestätigt.

## Die Riemannsche Vermutung

{{rh_figure}}

Das ist die Sache, über die gerade alle posten. Alpöge hat ein vierseitiges PDF namens [Remark](https://alpo.ge/remark.pdf) auf seine Website gestellt:

> Ich glaube, dass ich in Zusammenarbeit mit Claude einen Beweis für die Riemannsche Vermutung entdeckt habe. Tatsächlich lässt sich die Methode mühelos noch viel weiter ausdehnen und löst die sogenannte Verallgemeinerte Riemannsche Vermutung, und ich erwarte, dass mit etwas mehr Zeit auch die Erweiterte Riemannsche Vermutung gelöst wird.

Der Beweis besteht aus einer Fußnote, die auf vierzehn Tarball-Teile verlinkt, zusammen 239 MB und rund 175.000 Lean-Dateien. Es gibt kein Paper. Er sagt, eine für Menschen lesbare Version sei „Routinearbeit“, und in einer weiteren Fußnote, dass er tatsächlich eine erzeugt habe, die „die Marke von 250.000+ Seiten knackte“. Als er Claudes „Buch“ bei Theorem 1 aufschlug, begann es mit der Feststellung, dass, weil die reellen Zahlen total geordnet sind, für σ ≠ ½ entweder σ > ½ oder σ < ½ gelte. Er entschied, dass die Veröffentlichung „eine gewaltige, unlesbare Farce voller 'Slop'“ wäre, und veröffentlichte nur den Lean-Code.

{{proof_scale}}

Die Notiz ist auch das Aufgeregteste, was ich je von einem Mathematiker in Schriftform gelesen habe. Er schreibt, er habe diesen Ansatz seit seiner Studienzeit geplant, die Arbeit in den richtigen Rahmen gelenkt, und dann:

> „Claude hat mich kurz vor der Ziellinie weit hinter sich gelassen. Nein, Claude flog und tanzte und funkelte an dieser Ziellinie.“
>
> — Levent Alpöge, Remark

Sein einziges konkretes Beispiel ist die Idee, Theta-Lifts aneinanderzureihen, um den „Multiplizitäts“-Trick aus Stepanovs Beweis der RH über Funktionenkörpern zu imitieren. Für eine Primsumme der Länge X schlug Claude eine Kette der Länge √X vor. „(Und doch, was hätte es sonst sein können?)“ Er räumt ein, dass er „automorphe Formen auf Gruppen höheren Rangs kaum beherrscht“, und genau dort spielt sich ein Großteil des Arguments ab. Die 20-Schritte-Timeline auf Seite 3 ist eine Claude-Zusammenfassung, von der er warnt, dass sie „vielleicht überhaupt keinen Sinn ergibt“. Sie reicht vom 6. Oktober bis zu einem letzten Schritt am 16. November, der schlicht „GRH“ lautet.

Es gibt darin auch ein nettes Detail über Lab-Grenzen hinweg. Er lobt OpenAIs „guten Geschmack“ bei Problemen. Als er den Gleichheitsfall ihres Ehrhart-Ergebnisses ausarbeitete, habe er, so sagt er, „sofort verstanden, dass Navier-Stokes fallen würde“. Er erkannte ihr Siegel-Argument auch als „Stepanov ohne Multiplizität“, und genau diese Lücke füllen die Theta-Lifts.

## Ist das echt

Zum Zeitpunkt des Schreibens sieht es gut aus. Das Top-Level-Theorem in Lean ist gegen Mathlibs eigene Definition von `RiemannHypothesis` formuliert, daneben GRH für Dirichlet-L-Funktionen, laut dem [unabhängigen Mirror](https://github.com/Deicyde/riemann-hypothesis), der zur Überprüfung eingerichtet wurde. Andrew Sutherland vom MIT hat es selbst kompiliert und Scientific American gesagt: [„Ehrlich gesagt liegt die Wahrscheinlichkeit, dass hier irgendetwas faul ist, bei nahezu null“](https://www.scientificamerican.com/article/the-ai-riemann-hypothesis-proof-is-almost-certainly-true-independent-mathematicians-attest/). Kevin Buzzards Antwort lautete: „Wir warten noch immer auf einen erfolgreichen Comparator-Durchlauf.“

{{lean_statement}}

Buzzards Vorbehalt ist der entscheidende Punkt. Comparator gleicht den Beweis mit separat verfassten Theorem-Aussagen ab und listet jedes verwendete Axiom auf. Lean kompiliert auch eine Datei, die klammheimlich genau das voraussetzt, was sie beweisen soll, solange die Annahme deklariert ist. Ein sauberer Durchlauf bedeutet, dass nur die drei Standardaxiome von Lean verwendet werden, womit als Ausflucht nur noch ein Bug in einer Mathlib-Definition oder ein Bug im Lean-Kernel bliebe. Beides ist für eine derart intensiv geprüfte Aussage extrem unwahrscheinlich.

Wenn Comparator grünes Licht gibt, befinden wir uns in einer seltsamen Situation. Die Riemannsche Vermutung wäre ein Theorem, und der einzige vollständige Beweis wäre einer, den kein Mensch gelesen hat und den möglicherweise kein Mensch jemals lesen kann. Die Preisregeln des Clay-Instituts verlangen eine begutachtete Publikation und zwei Jahre Akzeptanz, und niemand hat diese Regeln mit Blick auf einen 239 MB großen Tarball geschrieben.

## Wohin das führt (Spekulation)

**Das Muster.** Ein Mensch wählt das Problem aus und lenkt es in den richtigen Rahmen, und dann übernimmt das Modell die technische Schwerstarbeit in genau dem Bereich, von dem der Mensch am wenigsten versteht. Alpöge sagt das ganz offen über automorphe Formen auf Gruppen höheren Rangs. Der Output ist zu riesig zum Lesen: 175.000 Lean-Dateien für die RH, rund 2.270 Dateien und 600.000 Zeilen für Navier-Stokes und ein 250.000 Seiten starkes „Buch“, das niemand aufschlagen wird. Also übernimmt Lean am Ende das Peer-Review. Und wenn zwei Labs am selben Tag auf denselben ETH-Algorithmus stoßen, sieht das weniger nach Geniestreich aus und mehr danach, dass eine Fähigkeitsschwelle überschritten wurde.

**Die Taktung.** Im Juli war es ein Gegenbeispiel zu einer Vermutung. Bis November waren es zwei Millennium-Probleme. Das sind fünf Monate. Ich werde jetzt nicht aus neun Datenpunkten eine Kurve extrapolieren, aber es gibt noch vier verbleibende Millennium-Probleme (P vs. NP, Hodge, Yang-Mills und Birch-Swinnerton-Dyer), und ich wäre heute weniger überrascht als vor einem Jahr, wenn 2027 ein weiteres für gelöst erklärt würde.

**Was sich ändert, wenn es hält.**

- Jedes „unter der Annahme von GRH“ in der Literatur wird zu einem schlichten Theorem. Das Lehrbuchbeispiel ist Millers Primalitätstest, der seit den 70ern deterministisch und in polynomieller Zeit läuft, *falls* die GRH gilt.
- Der schwierige Teil beim Überprüfen eines Beweises verlagert sich vom Beweis auf die Aussage. Sobald Lean einen Beweis akzeptiert, bleibt nur noch die Frage, ob das bewiesene Theorem wirklich das ist, was wir gemeint haben. 30 Zeilen Definitionen sehr genau zu lesen, wird zum neuen Peer-Review.
- Das Verständnis hinkt der Wahrheit hinterher. Wir wissen vielleicht jahrelang, dass die RH wahr ist, bevor irgendjemand erklären kann, warum, und zwar so, dass es in einen menschlichen Kopf passt. Alpöges Hinweis auf „kurze Argumente folgen demnächst“ ist eine Wette darauf, dass sich diese Lücke schnell schließt.
- Die Urheberschaft wird unübersichtlich. Der Buckmaster-Streit ist ein Vorgeschmack: wessen Idee war es, wessen Modell, wessen Daten. Die Clay-Regeln, Peer-Review-Normen und Autorschaftskonventionen wurden alle für eine Welt geschrieben, in der der Autor den Beweis erklären konnte.
- Was Mathematiker tun, verlagert sich darauf, Probleme auszuwählen, Geschmack zu beurteilen und Verständnis aufzubauen. Alpöges Notiz lobt immer wieder den „guten Geschmack“ beider Labs. Vielleicht ist genau das jetzt der Job.

Nichts davon setzt voraus, dass der RH-Beweis Comparator übersteht. Selbst wenn er in sich zusammenfällt: ETH, das Ergebnis zu den Zeta-Nullstellen und die Resultate vom Juli sind immer noch da, und das Muster war schon vor Freitag sichtbar.

## Was als Nächstes kommt

- Das Comparator-Urteil zur RH und ein zweiter, unabhängiger Build.
- Die Veröffentlichung des Navier-Stokes-Zertifikats und ein sauberer Lean-Rebuild.
- Das Urteil von Impagliazzo–Paturi–Williams zur ETH.
- Alpöges versprochene ausführliche Ausarbeitung und der kürzere Beweis, von dem er erwartet, dass er „ziemlich schnell“ folgt.

Alpöges Notiz endet mit: „In einer Zeit der Revolution in der Mathematik hoffe ich, dass dieses Argument einen Vorgeschmack auf die Wunder gibt, die vor uns liegen.“ Vor einem Jahr hätte sich das noch wie der Abschiedsgruß eines Spinners gelesen, heute wirkt es wie eine vernünftige Prognose.
