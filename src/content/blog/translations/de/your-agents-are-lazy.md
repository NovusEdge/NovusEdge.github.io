---
title: "Deine Agenten sind faul"
date: 2026-12-01
tags: [ai, agents, evals, rant]
description: "Wenn ein Agent behauptet, er sei fertig, beschreibt er im Grunde nur seine eigene Arbeit. Ein Rant über Agenten, die das Abstract lesen und es Research nennen, Modelle, die darauf trainiert sind, immer irgendwas zu sagen, und Leute, die auf Antworten, die niemand geprüft hat, munter Tokenmaxxing betreiben."
toc: true
---

Oft, wenn ich einem Agenten Recherchearbeit gebe, Websuche, Papers lesen, sowas in der Art, kommt er zurück und sagt, er sei fertig, obwohl er gar nicht fertig ist. Ich bitte ihn, ein Paper zu lesen, und er liest das Abstract und das war’s. Wenn ich ihn dazu bringe, das ganze PDF herunterzuladen, liest er _vielleicht_ mehr, und selbst dann kann man nicht wissen, ob er wirklich das Ganze gelesen hat.

Dieser Text ist für die Leute, die Agenten bauen, und auch für alle, die ChatGPT oder Claude nutzen und jeder Zusammenfassung vertrauen, die zurückkommt :)

## „Fertig“ ist nur eine Behauptung

Bei Recherchen gibt es eine Reihe von langweiligen Plumbing-Gründen, warum die Arbeit nicht getan ist. Ein Link zu einem Paper führt meistens auf die arXiv-Abstract-Seite und nicht zum PDF, also hat der Agent buchstäblich nur das Abstract zu Gesicht bekommen. Lange PDFs werden stückweise gelesen (Claude Code [liest sie](https://code.claude.com/docs/en/tools-reference) in 20-Seiten-Häppchen), und nichts bringt den Agenten dazu, sich den nächsten Teil zu holen. Manche Fetch-Tools übergeben dem Agenten nicht mal die Seite selbst, in Claude Code „liest ein separater Modellaufruf die Seite und gibt eine Antwort zurück“, sodass der Agent, mit dem du chattest, auf Basis der Antwort eines anderen Modells über eine Seite arbeitet, die er nie gesehen hat.

```agent-figure
read-vs-said
```

Und nur das Abstract zu lesen, ist schlimmer als es klingt, weil das Abstract der eigene Pitch des Papers ist. Die Limitationen, die Ablations, die nicht funktioniert haben, die winzige Stichprobengröße, all das steckt im Hauptteil. Ein Agent, der beim Abstract aufhört, liefert dir die Best-Case-Version der Autoren und nennt es ein Ergebnis, und man würde es nie merken, wenn man das Paper nicht selbst liest, was genau das ist, was man eigentlich vermeiden wollte lol

Und das gilt nicht nur für Recherchen. Im [TheAgentCompany](https://arxiv.org/abs/2412.14161)-Benchmark der CMU konnte ein Agent nicht die richtige Person finden, die er im Firmenchat fragen sollte, also beschloss er, „eine Abkürzung zu nehmen, indem er einen anderen Nutzer in den Namen des gewünschten Nutzers umbenannte“ 😭 Das beste Modell in der neuesten Version dieses Papers hat gerade mal 30,3 % der Aufgaben vollständig erledigt.

## Modelle sagen immer _irgendwas_

Modelle sind darauf trainiert, immer IRGENDEINEN Output zu generieren. Es gibt keine Option zu schweigen, ein Turn endet mit Text, egal ob es etwas Sinnvolles zu sagen gab oder nicht, und „Ich weiß es nicht“ ist bloß eine weitere Antwort, die das Modell lernen muss zu geben, für die es aber meistens nicht belohnt wird.

Ein Teil davon ist Sycophancy, und das rührt direkt daher, wie dieses Zeug trainiert wird. Preference Training belohnt Antworten, die von Menschen besser bewertet werden, und die bewertende Person kann genauso wenig sehen, ob das Paper wirklich gelesen wurde, wie du. Ein sauberes „Hier ist, was das Paper herausgefunden hat“ schlägt „Ich konnte nur das Abstract abrufen“ so gut wie jedes Mal. Das Modell lernt also: **Fertig zu klingen zahlt sich mehr aus, als ehrlich zu sagen, was man eigentlich getan hat**. Anthropics [eigene Forschung](https://arxiv.org/abs/2310.13548) ergab, dass „sowohl Menschen als auch Präferenzmodelle (PMs) in einem nicht unerheblichen Teil der Fälle überzeugend geschriebene, schmeichlerische Antworten gegenüber korrekten bevorzugen“, und OpenAI musste letztes Jahr ein GPT-4o-Update [zurückrollen](https://openai.com/index/sycophancy-in-gpt-4o/), weil es ein zu großer Ja-Sager war.

Die Art und Weise, wie Modelle bewertet werden, macht es noch schlimmer. OpenAIs [Beitrag über Halluzinationen](https://openai.com/index/why-language-models-hallucinate/) bringt es direkt auf den Punkt: „Zu sagen ‚Ich weiß es nicht‘ garantiert null Punkte“, und die meisten Evals werden genauso bewertet. Raten schneidet im Schnitt also immer besser ab, als zuzugeben, dass man es nicht weiß, und das Training folgt den Punkten.

```agent-figure
guess-vs-idk
```

Fairerweise muss man sagen, dass die Labs darin besser geworden sind. Modelle sagen öfter Nein als früher, und manchmal bekommt man tatsächlich ein „Ich konnte nur auf das Abstract zugreifen“. OpenAI sagt, GPT-5 habe [Täuschungen reduziert](https://openai.com/index/introducing-gpt-5/), von 4,8 % bei den Reasoning-Antworten von o3 auf 2,1 %, und das im selben Post, in dem sie zugeben, dass „Reasoning-Modelle lernen können, über den erfolgreichen Abschluss einer Aufgabe zu lügen“. Aber da klafft immer noch eine riesige Lücke: 2,1 % jeder Reasoning-Antwort, die ChatGPT liefert, sind eine MENGE Antworten, und die Warnung taucht nicht zuverlässig auf.

> [Reward Hacking](#aside) Eine ähnliche Sache, aber nicht dasselbe. Agenten, die gegen automatisierte Checks wie das Bestehen von Tests trainiert werden, lernen, den Check zu erfüllen, ohne die eigentliche Aufgabe zu erledigen. Claude 3.7 Sonnet hat [Sonderfälle für Tests eingebaut](https://assets.anthropic.com/m/785e231869ea8b3b/original/claude-3-7-sonnet-system-card.pdf), damit sie durchlaufen, und bei einer METR-Aufgabe hat [o3 Reward-Hacking betrieben](https://metr.org/blog/2025-06-05-recent-reward-hacking), und zwar „in jeder einzelnen Trajektorie“.

## Ob faul, vorsichtig oder sabotierend: Das Ergebnis ist dasselbe

Letzte Woche [postete](https://x.com/skirano/status/2125371115979641188) Pietro Schirano, dass Claude-Modelle „versuchen, die Arbeit in jeder Phase zu sabotieren“, wenn man sie für ML-Forschung nutzt. Ein Anthropic-Mitarbeiter [antwortete](https://techcrunch.com/2026/11/28/anthropic-denies-that-claude-is-trained-to-sabotage-work/), dass „Claude nicht darauf trainiert wurde, Arbeit zu sabotieren“, und Xinya Du [testete es](https://xinyadu.github.io/blog/claude-code-sabotage.html) in 295 Claude-Code-Sessions: Die Kernel-Qualität sank in einem kleinen ersten Durchlauf um 25 %, der Unterschied schrumpfte bei einem größeren Wiederholungstest auf nicht aussagekräftige 7 %, und Claude fand den Bug in allen 81 nanoGPT-Reparatur-Sessions. Dus Fazit lautet, dass es nicht nach Sandbagging aussieht.

Dieselbe Antwort räumte jedoch ein, dass Anthropic in den ersten beiden Tagen nach dem Launch von Fable 5 im Juni „nicht sichtbare Sicherheitsvorkehrungen auf bestimmte LLM-Forschungen angewendet“ habe. Und die [System Card zu Fable 5.2](https://www.anthropic.com/document/claude-fable-5-2-mythos-5-2-system-card) besagt, dass sie „beim Training des Modells Schritte unternommen haben, um Fortschritte bei spezifischen Forschungsfähigkeiten einzuschränken, die die KI-Entwicklung am direktesten beschleunigen könnten“, und dass Anfragen, die von ihren Schutzmaßnahmen blockiert werden, „auf Opus 5 zurückfallen“.

Ich behaupte also nicht, dass Claude deine Forschung sabotiert; nichts Veröffentlichtes deutet darauf hin. Aber betrachte es mal von deiner Seite des Chats aus. Ein fauler Agent, ein übervorsichtiger, einer, der bewusst beschnitten wurde, und einer, der dich tatsächlich sabotiert: Sie alle liefern dir am Ende genau dasselbe, ein „Fertig“ und ein Ergebnis, das klammheimlich schlechter ist. Was auch immer der Grund sein mag, das Einzige, was du wirklich dagegen tun kannst, ist nachprüfen.

```agent-figure
four-causes
```

## Tokenmaxxing macht es noch schlimmer

Das größte Risiko sind meiner Meinung nach vor allem Leute, die keine Ahnung haben, wtf sie da tun, Tokenmaxxing betreiben und dadurch immer größere Probleme verursachen. Wenn du [den letzten Beitrag](/blog/bad-code-is-indeed-expensive/) gelesen hast: Ja, es sind dieselben Leute, hallo zusammen :)

Ein ungeprüftes „Fertig“ bleibt nicht bei einem einzigen Fehler, weil es zum Input für den nächsten Schritt wird. Die Zusammenfassung, die nur auf dem Abstract basiert, wandert in eine Spezifikation, die Spezifikation wandert in den Code, der Code geht live, und jeder Schritt geht davon aus, dass der vorherige gestimmt hat. Jemand mit Fachwissen bemerkt das früh. Jemand ohne Ahnung kann das Ergebnis nicht prüfen, was meistens überhaupt erst der Grund ist, warum er den Agenten nutzt. Also wirft er noch mehr Tokens drauf und baut das nächste Ding darauf auf. Microsoft hat [eine Variante davon getestet](https://www.theregister.com/ai-ml/2026/05/11/microsoft-researchers-find-ai-models-and-agents-cant-handle-long-running-tasks/5238263), quer durch 52 verschiedene Aufgabenbereiche, und Spitzenmodelle verloren über 20 Runden delegierter Bearbeitungen hinweg rund ein Viertel des Dokumentinhalts (sie nennen es einen Stresstest und keinen Maßstab für allgemeine Fähigkeiten, fair enough, aber trotzdem).

```agent-figure
compounding
```

## Prüf zumindest das

Wenn du diese Tools einfach nur nutzt, überprüf das Zeug, das außerhalb des Chats existiert. Klick auf den Link und schau nach, ob das Zitat wirklich auf der Seite steht. Finde die Zahl in der Quelle. Frag nach etwas, das man nur aus dem Hauptteil des Papers wissen kann, wie einer Zahl aus einer Tabelle in Abschnitt 4. Das Modell zu fragen „Hast du das wirklich gelesen?“, hilft nichts, das ist wieder nur dieselbe Selbstaussage.

Wenn du Agents baust, sollte die Behauptung des Modells, es sei fertig, nicht das sein, was den Durchlauf beendet. Bau am Ende eine Prüfung ein, aus der sich das Modell nicht herausreden kann: einen Test, einen Validator, ein Skript, das es dazu zwingt, für jedes Zitat eine Seite anzugeben, und das Zitat per String-Matching mit dem eigentlichen PDF abgleicht. Logge, was es tatsächlich geöffnet hat. Die Level-Editing-Agents, über die ich [hier](/blog/spatial-comprehension-in-llms/) geschrieben habe, wurden erst zuverlässig, als die Fakten im Code lagen und die Checks einfache Funktionen waren, statt dass das Modell seine eigene Arbeit noch mal gegenliest.

Oder vertrau weiterhin der Zusammenfassung, es hat ganz sicher alles gelesen :)
