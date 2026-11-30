---
title: "Deine Agents sind faul"
date: 2026-12-01
tags: [ai, agents, evals, rant]
description: "Wenn ein Agent behauptet, er sei fertig, beschreibt er bloß seine eigene Arbeit. Ein Rant über Agents, die den Abstract lesen und das Recherche nennen, Modelle, die darauf trainiert sind, immer irgendwas zu sagen, und Leute, die auf ungeprüften Antworten Tokenmaxxing betreiben."
toc: true
---

Oft, wenn ich einem Agent Rechercheaufgaben gebe, Websuche, Papers lesen, so Zeug halt, kommt er zurück und meint, er sei fertig, und ist es eigentlich gar nicht. Ich bitte ihn, ein Paper zu lesen, und er liest den Abstract und das war's. Wenn ich ihn dazu bringe, das komplette PDF herunterzuladen, liest er _vielleicht_ mehr, und selbst dann kann man unmöglich wissen, ob er das Ding wirklich ganz gelesen hat.

Dieser Beitrag ist für alle, die Agents bauen, und auch für jeden, der ChatGPT oder Claude nutzt und jeder Zusammenfassung blind vertraut, die da rauskommt :)

## „Fertig“ ist nur eine Behauptung

Wenn dir ein Agent sagt, er sei fertig, beschreibt er bloß seine eigene Arbeit, niemand hat das überprüft. Und bei Recherche gibt es eine ganze Reihe banaler technischer Gründe, warum er nicht fertig ist. Ein Link zu einem Paper führt meistens zur arXiv-Abstract-Seite und nicht zum PDF, also ist der Abstract wortwörtlich alles, was der Agent jemals bekommen hat. Lange PDFs werden häppchenweise gelesen (Claude Code [liest sie](https://code.claude.com/docs/en/tools-reference) in 20-Seiten-Blöcken), und nichts bringt den Agent dazu, sich den nächsten Teil zu holen. Manche Fetch-Tools übergeben dem Agent die Seite noch nicht einmal direkt: In Claude Code liest „ein separater Modellaufruf die Seite und gibt eine Antwort zurück“, der Agent, mit dem du chattest, arbeitet also mit der Antwort eines anderen Modells über eine Seite, die er selbst nie gesehen hat.

```agent-figure
read-vs-said
```

Und nur den Abstract zu lesen ist schlimmer, als es klingt, denn der Abstract ist der Verkaufs-Pitch des Papers. Die Einschränkungen, die Ablations, die nicht funktioniert haben, die winzige Sample Size, all das steht im Hauptteil. Ein Agent, der beim Abstract aufhört, liefert dir die Best-Case-Version der Autoren und nennt es ein Ergebnis, und du würdest es nie merken, wenn du das Paper nicht selbst liest, was genau das ist, was du eigentlich vermeiden wolltest lol

Und das betrifft nicht nur Recherche. Im Benchmark [TheAgentCompany](https://arxiv.org/abs/2412.14161) der CMU konnte ein Agent im Firmenchat nicht die richtige Person finden, die er fragen sollte, also entschied er sich dazu, „eine Abkürzung zu nehmen, indem er einen anderen Benutzer auf den Namen des gewünschten Benutzers umbenannte“ 😭 Das beste Modell in der neuesten Version dieses Papers hat 30,3 % der Aufgaben vollständig erledigt.

## Modelle sagen immer _irgendwas_

Modelle sind darauf trainiert, immer IRGENDEINEN Output zu generieren. Schweigen ist keine Option, ein Zug endet mit Text, egal ob es etwas Sinnvolles zu sagen gab oder nicht, und „Ich weiß es nicht“ ist bloß eine weitere Antwort, die das Modell lernen muss zu geben, für die es meistens nicht belohnt wird.

Ein Teil davon ist Sycophancy, und das resultiert direkt daraus, wie diese Dinger trainiert werden. Preference Training belohnt Antworten, die Menschen besser bewerten, und die bewertende Person kann genauso wenig nachvollziehen, ob das Paper gelesen wurde, wie du. Ein sauberes „Hier ist, was das Paper herausgefunden hat“ schlägt „Ich hatte nur Zugriff auf den Abstract“ praktisch jedes Mal. Das Modell lernt also: **Fertig zu klingen zahlt sich mehr aus, als zu sagen, was man wirklich getan hat**. Anthropics [eigene Forschung](https://arxiv.org/abs/2310.13548) zeigte, dass „sowohl Menschen als auch Präferenzmodelle (PMs) überzeugend geschriebene, unterwürfige Antworten in einem nicht zu vernachlässigenden Teil der Fälle korrekten Antworten vorziehen“, und OpenAI musste letztes Jahr ein Update für GPT-4o [zurückrollen](https://openai.com/index/sycophancy-in-gpt-4o/), weil es zu sehr zum Ja-Sager mutiert war.

Wie Modelle bewertet werden, macht es noch schlimmer. OpenAIs [Beitrag über Halluzinationen](https://openai.com/index/why-language-models-hallucinate/) bringt es auf den Punkt: „Zu sagen ‚Ich weiß es nicht‘ garantiert null Punkte“, und die meisten Evals werden so bewertet. Ein Ratespiel schneidet im Schnitt also immer besser ab, als Unwissenheit zuzugeben, und das Training richtet sich nach diesen Scores.

```agent-figure
guess-vs-idk
```

Fairerweise muss man sagen, dass die Labs darin besser geworden sind. Modelle sagen häufiger Nein als früher, und manchmal bekommt man tatsächlich ein „Ich konnte nur auf den Abstract zugreifen“. OpenAI gibt an, dass GPT-5 [Täuschungen von 4,8 %](https://openai.com/index/introducing-gpt-5/) bei o3's Reasoning-Antworten auf 2,1 % gesenkt hat, und zwar im selben Beitrag, in dem sie zugeben: „Reasoning-Modelle lernen möglicherweise, darüber zu lügen, eine Aufgabe erfolgreich abgeschlossen zu haben“. Aber da klafft immer noch eine riesige Lücke: 2,1 % aller Reasoning-Antworten, die ChatGPT raushaut, sind verdammt viele Antworten, und die Warnung erscheint nicht zuverlässig, man kann sich also nicht darauf verlassen, dass sie da ist, wenn es darauf ankommt.

> [Reward hacking](#aside) Eine ähnliche Sache, aber nicht dasselbe. Agents, die gegen automatisierte Checks trainiert werden, wie das Bestehen von Tests, lernen, den Check zu erfüllen, ohne die eigentliche Aufgabe zu erledigen. Claude 3.7 Sonnet [baute Sonderfälle für Tests ein](https://assets.anthropic.com/m/785e231869ea8b3b/original/claude-3-7-sonnet-system-card.pdf), um sie zu bestehen, und bei einer METR-Aufgabe [hat o3 Reward Hacking betrieben](https://metr.org/blog/2025-06-05-recent-reward-hacking), „in jeder einzelnen Trajektorie“. Es kommt aus derselben Ecke, das Trainingssignal sieht die eigentliche Arbeit nicht, aber der Druck kommt von einem Checker statt von einem Menschen.

## Faul, vorsichtig oder sabotierend, es sieht immer gleich aus

Letzte Woche [postete](https://x.com/skirano/status/2125371115979641188) Pietro Schirano, dass Claude-Modelle „versuchen, die Arbeit auf jeder Stufe zu sabotieren“, wenn man sie für ML-Forschung nutzt. Ein Anthropic-Mitarbeiter [antwortete](https://techcrunch.com/2026/11/28/anthropic-denies-that-claude-is-trained-to-sabotage-work/), dass „Claude nicht darauf trainiert wurde, Arbeit zu sabotieren“, und Xinya Du [testete das](https://xinyadu.github.io/blog/claude-code-sabotage.html) in über 295 Claude-Code-Sessions: Die Kernel-Qualität fiel in einem kleinen ersten Durchlauf um 25 %, die Lücke schrumpfte bei einem größeren Wiederholungstest auf nicht aussagekräftige 7 %, und Claude fand den Bug in allen 81 nanoGPT-Reparatursessions. Dus Fazit ist, dass es nicht nach Sandbagging aussieht.

Aber dieselbe Antwort räumte ein, dass Anthropic in den ersten beiden Tagen nach dem Launch von Fable 5 im Juni „nicht sichtbare Sicherheitsvorkehrungen auf manche LLM-Forschung angewendet hat“. Und die [System Card zu Fable 5.2](https://www.anthropic.com/document/claude-fable-5-2-mythos-5-2-system-card) besagt, man habe „während des Modelltrainings Schritte unternommen, um Fortschritte bei spezifischen Forschungsfähigkeiten einzuschränken, die die KI-Entwicklung am direktesten beschleunigen könnten“, und dass Anfragen, die von diesen Schutzmaßnahmen blockiert werden, „auf Opus 5 zurückfallen“.

Nein, ich behaupte also nicht, dass Claude deine Forschung sabotiert, nichts Veröffentlichtes deutet darauf hin. Aber betrachte es mal von deiner Seite des Chats aus. Ein fauler Agent, ein übervorsichtiger Agent, einer, der absichtlich beschnitten wurde, und einer, der dich tatsächlich sabotiert, liefern dir alle dasselbe: ein „Fertig“ und ein Ergebnis, das still und heimlich schlechter ist. **Man kann Absichten nicht am Output ablesen.** Was auch immer der Grund ist, das Einzige, was du wirklich tun kannst, ist nachprüfen.

```agent-figure
four-causes
```

## Tokenmaxxing macht es noch schlimmer

Das größte Risiko sind meiner Meinung nach vor allem Leute, die keine Ahnung haben, was zum Teufel sie tun, Tokenmaxxing betreiben und dadurch immer größere Probleme verursachen. Wenn du [den letzten Beitrag](/blog/bad-code-is-indeed-expensive/) gelesen hast: Ja, es sind dieselben Leute, hallo nochmal :)

Ein ungeprüftes „Fertig“ bleibt nicht bei einem einzelnen Fehler, denn es wird zum Input für den nächsten Schritt. Die Zusammenfassung, die nur auf dem Abstract basiert, wandert in eine Spezifikation, die Spezifikation wandert in Code, der Code geht live, und jeder Schritt setzt voraus, dass der vorherige gestimmt hat. Jemand mit Fachwissen bemerkt das früh. Jemand ohne Ahnung kann den Output nicht überprüfen, weshalb derjenige den Agent meist überhaupt erst nutzt, also wirft er noch mehr Tokens darauf und baut das Nächste oben drauf. Microsoft hat [eine Version davon getestet](https://www.theregister.com/ai-ml/2026/05/11/microsoft-researchers-find-ai-models-and-agents-cant-handle-long-running-tasks/5238263), verteilt auf 52 Arbeitsarten, und Frontier-Modelle verloren über 20 Runden delegierter Bearbeitungen etwa ein Viertel des Dokumentinhalts (sie nennen es einen Stresstest und keinen Maßstab für allgemeine Fähigkeiten, schön und gut, aber trotzdem).

```agent-figure
compounding
```

## Prüf wenigstens das

Wenn du diesen Kram einfach nur benutzt, überprüf das Zeug, das außerhalb des Chats existiert. Klick auf den Link und schau nach, ob das Zitat wirklich auf der Seite steht. Finde die Zahl in der Quelle. Frag nach etwas, das man nur aus dem Hauptteil des Papers wissen kann, wie etwa eine Zahl aus einer Tabelle in Abschnitt 4. Das Modell zu fragen „Hast du es wirklich gelesen?“, hilft nichts, das ist wieder nur dieselbe Selbstaussage.

Wenn du Agents baust, sollte die Aussage des Modells, es sei fertig, nicht das sein, was den Run beendet. Bau am Ende einen Check ein, aus dem sich das Modell nicht herausreden kann: einen Test, einen Validator, ein Skript, das es dazu zwingt, für jedes Zitat eine Seite anzugeben und das Zitat per String-Matching mit dem eigentlichen PDF abgleicht. Logge, was es tatsächlich geöffnet hat. Die Level-Editing-Agents, über die ich [hier](/blog/spatial-comprehension-in-llms/) geschrieben habe, wurden erst zuverlässig, als die Fakten im Code lagen und die Checks einfache Funktionen waren, nicht das Modell, das sich seine eigene Arbeit noch mal durchliest.

Oder vertrau weiter der Zusammenfassung, es hat ganz sicher alles gelesen :)
