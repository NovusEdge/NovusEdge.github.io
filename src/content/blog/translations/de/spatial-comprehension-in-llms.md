---
title: "Alles hängt zusammen"
date: 2026-11-29
tags: [ai, llms, game-dev, spatial-reasoning, architecture]
toc: true
description: "Räumliches Verständnis bei LLMs und was ein Agent braucht, um ein Game-Level zu bearbeiten, ohne den Rest kaputtzumachen."
pixel: thinking
---

Dieses Jahr habe ich eine ganze Weile über verschiedene Modalitäten nachgedacht und darüber, wie verlustbehaftet Sprache ist, wenn man Dinge beschreiben will. Das hat mich in ein paar Rabbit Holes geführt, und eines davon war räumliches Verständnis in LLMs. Eine der einfachsten Methoden, daran zu arbeiten und Zeug auszuprobieren, ist, LLMs Spiele bauen zu lassen :)

Nehmen wir mal ein Beispiel: Angenommen, du bittest claude oder codex oder clau-was-auch-immer um ein schickes Haus auf einem Hügel. Es könnte (a) einfach ein bestehendes Asset nutzen oder (b) selbst ein Haus-Asset bauen, was an sich schon ein verdammter Krampf ist. Das Modell muss herausfinden, wo die Wände hinmüssen, wie weit auseinander, welche Maße, wie groß der Hügel ist, wo das Dach sitzt, ob das Haus schief steht, wo die Fenster an den Wänden platziert werden und noch so viel mehr. Modelle sind gut im ersten Teil: herauszufinden, was du willst. Sie sind überraschend schlecht (entweder ungenau oder _sehr_ ineffizient, wenn nicht beides) beim Letzteren.

Stell dir vor, du wirfst `godot` an, gibst einem Modell einfachen Zugriff auf die Engine für räumliche Änderungen und lässt es dir ein einfaches Haus bauen. Was dabei herauskommen kann, ist das reinste Chaos; das Dach ist schief, die Wände treffen sich an den Ecken nicht und eins der Fenster hängt einfach außerhalb der verdammten Wand lol. (Das Haus ist frei erfunden, aber das Zeug, auf das ich tatsächlich ständig gestoßen bin, war genau dieselbe Kategorie: Prefab-Teile, die nicht aneinander passten, und Terrain in der falschen Größe.) Und der Engineer in mir gab sich nicht damit zufrieden, das einfach als Modell-Limitierung abzustempeln und Feierabend zu machen, nee, scheiß drauf.

Wenn du im letzten Jahr Modellen dabei zugeschaut hast, wie sie funktionierenden Code schreiben, ist das ein bisschen verwirrend. Ich meine, wie zur Hölle kann ein Modell, das in den richtigen Händen eine _sehr_ schicke react-App bauen kann, die Objektplatzierung in einer Szene nicht kapieren? Sind die beiden Aufgaben nicht irgendwie relativ ähnlich? Man könnte leicht annehmen, dass ein besserer Prompt oder ein besseres Modell das Problem löst. Ein besseres Modell fixt tatsächlich einen Teil davon, und bei einer kleinen Szene kriegt es das irgendwann von alleine hin, nur eben langsam und zu den mehrfachen Kosten. Aber ich glaube nicht, dass das noch funktioniert, sobald Level größer werden.

Wie sich herausstellt, stecken eine _Menge_ Komponenten in den Harnesses und Modell-Tools, die es LLMs überhaupt erst ermöglicht haben, im Webdesign besser (und effizienter) zu werden.

## Objekte in 3D-Szenen platzieren

**[FIGURE valid-broken: das kaputte Haus (ein Mockup) neben den Zeilen der Szenendatei für sein Dach, die ohne einen einzigen Fehler geladen werden]**

Reiner Code ist einfach nur Text, und in traditioneller Software sind wir im Umgang damit schon ziemlich weit gekommen. Wenn ein Modell fehlerhaften Code schreibt, macht man einfach einen Compile-Check oder einen Unit-Test. Wenn es rot wird oder die Seite nicht rendert, ist das ein Fehler, und das Modell bekommt einen neuen Versuch mit der Fehlermeldung vor der Nase. Ein Großteil dessen, was Coding-Agents funktionsfähig macht, ist genau dieser Loop. (Ich vereinfache hier natürlich massiv)

Ein besserer Ansatz, wie wir Testing in Code definiert haben, sind _verhaltensdefinierende_ Tests. Sprich: Man lässt einen Agenten blind Tests schreiben, die auf dem _beabsichtigten_ Verhalten des Codes basieren, und ein anderer Agent schreibt dann den eigentlichen Code.

Räumliche Platzierung ist nicht ganz so einfach, wenn man es nicht gezielt so baut. Klar kann man ein paar Checks mit Welt-/relativen Positionen und States und so weiter machen, aber anders als bei Code ist bei jeder Szene mehr als nur eine Modalität im Spiel.

Eine Kiste kann falsch sein, weil sie halb in einer Wand steckt, was sich in der Geometrie zeigt, oder weil sie schwebt oder durch den Boden fällt, sobald das Spiel läuft, was sich erst in der Physik zeigt. Eine Plattform kann bei beidem völlig in Ordnung sein und trotzdem für den Spieler unerreichbar liegen, was man erst merkt, wenn man den Sprung mit dem tatsächlichen Controller abgleicht. Und ein Sofa kann all das bestehen und trotzdem mit der Vorderseite zur Wand stehen.

Ein schiefes Dach ist immer noch eine gültige Transformation, also gibt es beim Kompilieren keinerlei Fehler und die Szenendatei sieht für das Modell weitgehend in Ordnung aus. Natürlich kann der Agent einen Screenshot der Szene machen und dann wird er seinen Fehler wahrscheinlich bemerken und versuchen, ihn zu korrigieren. Aber das ist reaktive Entwicklung. Wir wollen, dass Agents proaktiver sind und in der Lage sind, den beabsichtigten Endzustand so eindeutig und direkt wie möglich zu definieren, damit Checks und Korrekturen so effizient wie möglich, wenn nicht sogar komplett deterministisch ablaufen.

Natürlich liest das hier vielleicht jemand von euch und denkt sich: „_Tja, klingt halt nach 'nem Skill Issue_“. Und damit habt ihr zum Teil recht, aber vergesst nicht, dass ich stark vereinfachte Beispiele verwendet habe. Sobald man diese Probleme auf so etwas wie eine richtige, komplexe Szene skaliert, wird es ineffizient, ineffektiv und verdammt teuer, das Modell alles überprüfen und über jedes winzige Detail loopen zu lassen.

**[FIGURE two-loops: was die jeweilige Seite als Feedback bekommt: Code erhält Editor-Diagnosen und fehlschlagende Tests, die das Problem benennen; Platzierung bekommt einen gültigen Save, einen sauberen Durchlauf und nur dann einen Screenshot, wenn der Agent danach fragt]**

Die Verhaltenstests von vorhin lassen sich auch nicht sauber übertragen. Bei einem Login kann ein Test einfach den Statuscode und das Session-Cookie aus der Response auslesen und fertig. „Der Spieler kann in diesem Raum nicht steckenbleiben“ steht allerdings nirgendwo in der Szene geschrieben. Es hängt von jedem Vorsprung ab, den er mit seiner tatsächlichen Sprunghöhe erreichen kann, davon, ob eine Kiste in genau die eine Ecke geschoben werden kann, die man zum Klettern braucht, und ob eine Tür hinter ihm zufallen kann, bevor der Hebel in Reichweite ist. Das ist eine Frage, die den gesamten Raum auf einmal betrifft, und irgendetwas muss das erst mal aus der Geometrie, der Physik und dem Controller herleiten, bevor es überhaupt etwas zu testen gibt.

## Probleme

Für ein Haus oder ein Wohnzimmer kriegt das ein gutes Modell mit ausreichend Zugriff auf die Engine heutzutage alleine hin (dazu mehr in Kapitel 4), aber sowas ist eher ein Engine-Tutorial als ein Spiel. Ein echtes Level hat Hunderte von Objekten, von denen jedes _irgendeine_ Funktion hat, und das meiste, was schiefgeht, entsteht daraus, wie sie sich gegenseitig beeinflussen.

### Den Prompt vollstopfen?

Die meisten Vibecoder würden dem Modell wahrscheinlich einfach ein wildes Kauderwelsch aus grundlegenden Datenpunkten wie dem Scene Tree, Positionsvektoren, Objektrotation und Skalierung hinwerfen, indem sie ihm freien Zugriff auf die gesamte Engine geben. Das kann gut funktionieren, wenn man das Denken auf das Modell abwälzt und einfach nur tokenmaxxen will. Aber in einer Szene passiert _viel_ mehr: Es gibt Meshes, Collider, Trigger Volumes, Physik-Einstellungen, Materialien, Skripte, die bestimmen, was passiert, wenn sich zwei Dinge berühren, manchmal Sound. Und vieles davon ergibt nur relativ zu anderem Zeug einen Sinn: Das Dach sitzt _auf_ den Wänden, die Platte öffnet _diese_ Tür, jede Menge _Wenn-dies-dann-das_-Kram.

Es ist außerdem kreuz und quer verteilt. In Godot ist eine Kiste eine Node in der Scene-Datei mit einem Transform, ihr Mesh ist eine Child-Node, ihre Collision Shape ist eine weitere Child-Node mit eigener Form und eigenem Offset, und was immer sie tatsächlich etwas tun lässt, liegt in einem Skript irgendwo anders. Jedes Detail wird also separat beschrieben, in einem anderen Kontext, und reiner Text ist ohnehin eine ziemlich schlechte Art, das meiste davon zu beschreiben. Egal wie schlau ein Modell wird, es wird nicht magisch kapieren, wtf in der Physik-Engine abgeht, wenn es abseits von Screenshots keinen vernünftigen Zugriff auf die Szene hat.

**[FIGURE object-facts: wo die Fakten eines Objekts liegen: Transform in der Scene-Datei, Collider in einer Komponente, Verhalten in einem Skript]**

Und klar, ein Agent mit vollem Zugriff auf die Engine _kann_ die Collision Shape öffnen und das Skript der Platte lesen, und in einer Szene mit einem Dutzend Nodes ist das kein großes Ding. Nehmen wir aber mal an, du bearbeitest einen Raum in so etwas wie Hollow Knight, und da gibt es eine Wand, die man einreißen kann, um an ein Secret zu kommen, Gegner, die dich jagen, sobald du in Reichweite bist, ein Tor, das während eines Bosskampfs verriegelt wird, einen Hebel, der woanders Plattformen spawnt, und Camera Bounds, die festlegen, was der Spieler überhaupt sieht. Füg diesem Raum eine einzige Plattform hinzu, und sie könnte es dem Spieler ermöglichen, das Tor zu überspringen, genau in der Aggro-Range eines Gegners zu landen oder das Secret viel früher zu öffnen, als es gedacht war. Nichts davon steht auf der Plattform, es steckt in den Skripten und Progression-Flags anderer Objekte, manchmal in völlig anderen Räumen.

Selbst ein einzelnes Objekt besteht aus drei Formen (das Mesh, der Collider und der Trigger), und nur eine davon taucht in einem Screenshot auf.

**[FIGURE plate-layers: die Kiste auf der Platte, mit Mesh, Collider und Trigger als Layer, die man umschalten kann]**

Und wenn der Agent dann nachforscht, muss er das beim nächsten Edit alles noch mal machen: die Nodes, die Child Shapes und die Skripte öffnen und dieselben Fakten von Grund auf neu herausfinden. In einem Level mit ein paar Hundert dieser Objekte gehen da jede Menge Tokens dafür drauf, Zeug neu zu entdecken, das sich gar nicht geändert hat (daher das Tokenmaxxing).

Manches davon steht allerdings in überhaupt keiner Datei. Wenn die Tür fünf Sekunden lang offen bleibt, nachdem zuletzt etwas auf die Platte getreten ist, können zwei Durchläufe mit exakt denselben Objekten an exakt denselben Stellen die Tür in unterschiedlichen Zuständen haben. Und das sieht man nur, indem man das Spiel startet und den richtigen Moment erwischt. Unity feuert außerdem kein Exit-Event, wenn ein Collider zerstört oder deaktiviert wird, während er sich in einem Trigger befindet (steht direkt so in [den Docs](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Collider.OnTriggerExit.html)). Wenn also die Kiste auf der Platte zerstört wird, bleibt eine naiv programmierte Platte einfach für immer gedrückt.

Screenshots retten einen hier auch nicht wirklich. Godot kann Collision Shapes zwar zeichnen, während das Spiel läuft (`Debug → Visible Collision Shapes`), aber der Agent muss erst mal wissen, dass er das einschalten muss. Und selbst dann verrät dir eine geschlossene Tür auf einem Bild nicht, ob die Regel fehlgeschlagen ist, ob die Kiste nicht zu den Dingen gehört, die die Platte zählt, oder ob sich die Tür einfach noch bewegt. Jedes davon steckt in einer anderen Aufzeichnung (das Rendering, ein Physik-Sample, der Behavior Trace, manchmal sogar das Audio des Türmotors). Um auch nur einen einzigen Moment eines Spiels sauber zu beschreiben, braucht man sie also irgendwie alle zeitlich aufeinander abgestimmt.

**[FIGURE tps-level: Godots TPS-Demo-Level im Editor, Collision Shapes und Gizmos über einem Raum eingeblendet, der aus Hunderten von Nodes gebaut ist]**

### Die Mathe aufsetzen

Reine Arithmetik ist für diese Modelle trivial. Gib ihnen einfach eine Python-Laufzeitumgebung und sie addieren Floats genauso gut wie alles andere. Der schwierige Teil ist, auszuwählen, welche Zahlen überhaupt in die Summe einfließen. Das heißt zu wissen, was sie für ein bestimmtes Objekt _bedeuten_, etwa wie groß es ist, wo seine Kanten liegen oder welche Seite oben ist.

Nehmen wir an, du willst ein Dach auf vier Wände setzen. Du brauchst die Positionen und Höhen der Wände, welche Fläche einer Wand als Oberseite zählt, die Größe des Daches selbst, wo sein Pivot liegt, vielleicht eine Rotation, und wo in der jeweiligen Engine überhaupt oben ist. Und letzteres ist nicht mal überall gleich: In Godot und Unity ist $+y$ oben, in Unreal ist $+z$ oben (und zwar in Zentimetern), und Godot definiert $-z$ als vorwärts, während Unity $+z$ als vorwärts definiert. Die primitiven Meshes von Godot sind außerdem auf ihren Ursprung zentriert. Wenn du also eine Kiste auf dem Boden stehen haben willst, musst du sie um ihre halbe Höhe anheben, sonst versinkt ein Dach, das auf Wandhöhe platziert wird, einfach zur Hälfte in den Wänden lol.

Python rechnet das alles brav und exakt zusammen. Wenn das Modell allerdings annimmt, dass der Pivot in der Mitte liegt, obwohl er eigentlich an einer Ecke sitzt, ist das Dach jedes einzelne Mal um denselben Betrag verschoben, und technisch gesehen stimmt die Rechnung immer noch :)

Klar, der Agent hätte das Mesh öffnen und nachsehen können, wo der Pivot tatsächlich liegt, aber ein falsches Raten wirft keinen Fehler, also hat er keinen Grund nachzuschauen. Und ein echtes Level zieht Props aus etlichen Asset-Packs, jedes mit eigenen Pivots, eigener Skalierung (Zentimeter oder Meter) und eigener Vorstellung davon, was vorne ist. Der Agent muss das also für jedes einzelne Prop im Level auf die Reihe kriegen.

**[FIGURE pivot-sum: dieselbe Rechnung mit dem Pivot einmal in der Mitte angenommen und einmal tatsächlich an einer Ecke]**

Man könnte meinen, dem Modell strukturierte Daten zu füttern würde das Problem lösen, aber für sich genommen tut es das nicht wirklich. [FloorplanQA](https://arxiv.org/abs/2507.07644) hat 15 Modellen Grundrisse von Innenräumen als JSON gegeben, Text rein und Text raus, keine Tools. Distanzen und Winkel passten bei einfachen Layouts ganz gut, fielen bei realistischen aber auf 35–60 % ab, und planungsbezogene Aufgaben wie das Finden von freiem Raum oder dem kürzesten Pfad landeten irgendwo zwischen 5 und 45 %. Als sie GPT-4.1 einen Python-Interpreter gaben, stiegen die Distanzen zwar von 56 % auf 99 %, aber Shortest-Path und Box-Fitting wurden tatsächlich _schlechter_. Und das, obwohl der gesamte Grundriss als sauberes JSON übergeben wurde, während ein Agent in einer Engine sich diese Zahlen erst mühsam zusammensuchen muss.

### Menschen sind vage

Niemand sagt einem Level-Editor, er soll einen Stuhl um 0,35 Einheiten entlang $+x$ verschieben lol. Die Leute sagen "ein Stück nach rechts" oder "neben das Fenster" oder "weiter weg von der Wand".

"Ein Stück nach rechts" sagt nicht, wessen Rechts gemeint ist (das der Kamera, das des Stuhls oder das der Welt), obwohl die Leute in einem Editor fast immer rechts auf ihrem Bildschirm meinen. "Ein Stück" ist auch keine Distanz; für eine Tasse und für ein Gebäude ist das völlig unterschiedlich, also muss es mit irgendetwas skalieren, etwa der Größe des Objekts oder dem Abstand zum Nachbarn. Und oft schwingt da auch ein Ziel mit: "Ein Stück nach rechts" bedeutet eigentlich "bis es auf einer Linie mit dem Fenster ist", wobei das Fenster einfach nicht erwähnt wird.

**[FIGURE frames: "ein Stück nach rechts", eingezeichnet im Bezugssystem der Kamera, des Stuhls und der Welt]**

Das herauszufinden ist der Job des Modells, und Modelle sind gut darin, weil es um Sprache und Kontext geht. Ein gutes Modell kann auch "richte es am Fenster aus" in eine Koordinate umwandeln, es dauert nur eine Weile (beim Rerun in Kapitel 4 hat Opus jedes vage Follow-up über ein generisches Engine-MCP richtig hinbekommen, bei etwa der 3,6-fachen Zeit). Die vagen Anforderungen, die in einem echten Spiel wirklich wehtun, sind eher sowas wie "dieser Raum fühlt sich leer an" oder "der Sprung vor dem Boss ist zu frustrierend", wo das Gemeinte ein ganzer Spielabschnitt ist, ein Haufen von Objekten und wie sie sich zusammen anfühlen.

## Designansätze

In allen drei Fällen rät das Modell entweder (was die anderen Objekte tun, welche Zahlen in die Summe gehören, wie viel "ein bisschen" ist) oder es rechnet es sauber durch und verbrät dabei Unmengen an Tokens, und je größer das Level wird, desto schlimmer wird beides. Mein gewählter Designansatz hält das Modell also einfach komplett aus der Geometrie heraus. Die Regel in meinen Notizen lautete "generate by constraint, describe by relation, verify by invariant", und der Großteil des Systems ergibt sich genau daraus. Vielleicht habe ich es ein wenig over-engineered (ein Agent mit vollem Zugriff auf die Engine und einer Python-Runtime kommt da oft auch von alleine hin), aber eben nur langsam, und für Ergebnisse, auf die man sich wirklich verlassen kann, war das ziemlich wichtig.

**[FIGURE pipeline: the pipeline: voxel map, relations, model, abstract actions, solver, checks, and the loop back]**

Die Voxel-Map, die Relationen und die abstrakten Aktionen wurden definitiv gebaut, die Spezialmodelle und die Skalierungsideen weiter unten hingegen nicht.

### Was das Modell sieht

Unter der Haube liegt eine Voxel-Map der Szene, erstellt aus den Collidern und Meshes. Dem Modell wird davon gar nichts gezeigt; sie ist nur da, damit Code räumliche Fragen exakt beantworten kann (was berührt was, was stützt was ab, was steckt worin, passt dieses Ding hierhin), ohne dass ein Modell bei irgendetwas davon herumraten muss.

Ausgehend von dieser Map wird jedes Objekt, an dem das Modell gerade arbeitet, über Relationen statt Koordinaten beschrieben. Das Dach ist also `on` den Wänden, der Stuhl ist `near` dem Fenster und `facing` zum Tisch ausgerichtet, und die Tür ist irgendwo etwa zwei Meter hinter dem Stuhl. Richtungen und Abstände werden in Wörter einsortiert, die auch ein Mensch benutzen würde, und sie werden aus der Perspektive des Objekts selbst gemessen, wodurch so etwas wie "die Tür ist hinter mir" für das Modell überhaupt erst Sinn ergibt.

Für einen einzelnen Stuhl sieht das, was das Modell liest, ungefähr so aus:

```text
chair_03   living_room/W-wall, by window_01
  on       floor
  facing   table_01
  near     window_01 (close), sofa_01 (medium)
  around   ahead: table_01 1-2m · left: window_01 <1m · behind: door_02 2-3m
```

Die erste Zeile ist die Adresse des Stuhls im Level und der Rest ist seine Nachbarschaft, wobei jede Richtung von der Blickrichtung des Stuhls aus gemessen wird. Statt die gesamte Szene in den Prompt gestopft zu bekommen, fragt das Modell dies bei Bedarf per Tool-Call ab. Es ist im Grunde die Recherche aus Kapitel 2, einmal per Code erledigt und aktuell gehalten.

Das Modell bekam auch die Kamerapose, da „ein Stück nach rechts“ meist rechts auf deinem Bildschirm bedeutet, sodass es eine Richtung je nach Bedeutung der Anfrage aus der Perspektive des Objekts oder der Kamera ablesen konnte.

Das alles zu berechnen, wird bei großen Szenen allerdings teuer. Eine Relation ist ein Fakt über zwei Objekte, für $n$ Objekte gibt es also

$$
\binom{n}{2} = \frac{n(n-1)}{2}
$$

mögliche Paare, was bei einer Szene mit 100 Objekten etwa 5.000 und bei 1.000 Objekten rund 500.000 sind. Und ein großes Level, in dem viel passiert, muss diese neu berechnen, sobald sich etwas ändert. Das effizient zu lösen, ist der Teil, zu dem ich nicht mehr gekommen bin, aber das wären die Ansätze, bei denen ich ansetzen würde:

- Ein einzelner Sparse-Voxel-Octree für die gesamte Szene statt eines Rasters pro Objekt, damit nichts doppelt gespeichert wird und eine Änderung nur die berührten Zellen neu voxeliert.
- Relationen nur zu den $k$ nächsten Nachbarn eines Objekts und zu dem, was es stützt oder enthält, niemals zu jedem Paar, damit die Anzahl wie $n \cdot k$ statt $n^2$ wächst, mit einem Filter, sodass nur die relevanten im Prompt landen.
- Präzision, die mit der Entfernung abnimmt, ähnlich wie die Render-Distanz in einem Spiel. Das gerade bearbeitete Objekt erhält seine vollständigen Relationen, seine Nachbarn bekommen eine Liste und die wichtigen Relationen, ein Raum weiter draußen erhält eine zwischengespeicherte Zusammenfassung, die nur neu berechnet wird, wenn sich darin etwas ändert, und darüber hinaus ist es nur noch eine Adresse wie `kitchen/NE-corner`.

**[FIGURE lod-rings: Render-Distanz-Ringe um das bearbeitete Objekt: vollständige Relationen, Nachbarliste, Raum-Zusammenfassung, Adresse]**

Der Entwurf sah grob 200 Tokens für das bearbeitete Objekt vor, während das Reinstopfen der Roh-Transforms einer ganzen 100-Objekt-Szene in den Prompt Tausende verbraucht, und jede Relation darin ist etwas, das Code überprüfen kann.

**[FIGURE relation-view: dieselbe Szene als Roh-Transforms neben der Relationsansicht, die das Modell liest]**

### Was das Modell tut

Das Modell gibt auch keine Koordinaten aus, es erhält eine Reihe abstrakter Aktionen als Tools (Dinge wie `attach(roof, walls.top)`, `place_on(lamp, desk)` oder `align(chair, window.center)`), und ein Solver wandelt diese in exakte Positionen um. [Holodeck](https://arxiv.org/abs/2312.09067) stellte dieselbe Aufteilung für Raumlayouts bereits 2023 mit GPT-4 fest: Wenn das LLM Objektkoordinaten selbst schrieb, bewerteten Menschen die Räume etwa gleich wie zufällig platzierte Objekte (0,36 gegenüber 0,37), hauptsächlich wegen Kollisionen und Dingen außerhalb der Wände. Schrieb es stattdessen räumliche Constraints für einen Solver, erzielten die Räume 0,71.

Beim Dach funktioniert das, weil Prefabs Sockets haben, also Befestigungspunkte mit einer Position, einer Ausrichtung und einem Tag, das angibt, was dort andocken kann (die Oberkante einer Wand akzeptiert beispielsweise eine Dachkante). Wenn das Modell `attach(roof, walls.top)` sagt, lässt der Solver das Dach an diesen Sockets einrasten, und solange die Sockets stimmen, kann ein schiefes Dach gar nicht erst passieren. Genauso arbeiten Level-Designer im Grunde ohnehin schon: Sie nutzen Grid-Snapping, Ausrichtungs-Tools und modulare Kits mit Snap-Points viel häufiger, als sie Koordinaten von Hand eintippen.

Tears of the Kingdom macht für Spieler genau dasselbe. Mit der Ultra-Hand greift man sich ein Brett oder einen Ventilator, hält es an etwas anderes heran, und das Spiel zeigt an, wo sie aneinanderhaften, und klebt sie dort zusammen. Niemand, der es spielt, tippt jemals eine Drehung ein, und trotzdem bauen die Leute Autos, Flugzeuge und ein paar wahrhaft verfluchte Kriegsmaschinen, die tatsächlich funktionieren, weil das Spiel den präzisen Part übernimmt und der Spieler nur sagt, was wohin gehört.

**[FIGURE totk-ultrahand: Ultra-Hand in Tears of the Kingdom: Ein Teil wird an ein anderes gehalten, rastet ein und klebt dort, wo das Spiel es vorgibt, und die fertige Konstruktion fährt]**

Mit Größen läuft es genauso. Eines der Probleme, die ich früh gesehen habe, war Terrain mit den falschen Maßen für das Zeug, das darauf stehen sollte. Statt dass das Modell also eine Größe rät, wird der Container anhand dessen dimensioniert, was hineinpassen muss, etwa `fit_contents(hill, house + spacing)`, und der Solver übernimmt die Zahlen.

**[FIGURE sockets: Der obere Socket einer Wand und der Kanten-Socket des Dachs rasten zusammen ein]**

Wie abstrakt die Aktionen sind, macht ebenfalls einen großen Unterschied. `set_position(x, y, z)` ist zu tief angesetzt, damit muss das Modell direkt wieder Koordinaten austüfteln (auf dieser Stufe standen die generischen MCP-Durchläufe in Kapitel 4). `build_house()` ist zu hoch angesetzt, an dem Punkt hat man einen prozeduralen Generator geschrieben und das Modell wählt nur noch aus, welcher aufgerufen wird. `attach(roof, walls.top)` liegt dazwischen, das Modell entscheidet also immer noch, welches Dach auf welche Wände kommt, hat aber mit der Mathematik nichts am Hut.

**[FIGURE action-ladder: die Aktionsleiter: set_position zu niedrig, attach in der Mitte, build_house zu hoch]**

Die Idee war, dass jede Änderung über eine dieser Aktionen läuft, auch wenn ein Agent mit Engine-Zugriff seine Tools natürlich immer umgehen kann (die generischen Durchläufe in Kapitel 4 taten genau das, als `add_node` sie im Stich ließ). Die Aktionen müssen also tatsächlich der einfachere Weg sein. Im Re-Run waren sie das, und die abstrakten Durchläufe haben die Szenendatei nie direkt angefasst. Jede Art von Änderung bringt zudem eigene Probleme mit sich. Bearbeiten verschiebt Dinge, die schon da sind, aber Löschen muss kaskadieren (entfernt man eine Wand, muss etwas entscheiden, was mit dem Dach darauf und der Tür darin passiert). Im Entwurf wird `attach(roof, walls.top)` als Constraint gespeichert, sodass das Löschen der Wand bei den Prüfungen als fehlerhafte Referenz auftaucht statt als Dach, das mitten in der Luft schwebt.

Neues hinzuzufügen ist schwieriger, wenn die Szene bewegliche Teile hat, weil das neue Objekt deren Verhalten verändert. Das ist ein ziemlich kompliziertes Problem, für das es meines Wissens noch keine definitive Lösung gibt. Was ich tun konnte, war, den Zustand von allem zu erfassen, ihn dem Modell zu übergeben und zu schauen, was es daraus macht.

Es ist allerdings handhabbarer, als es klingt, weil ein Level während der Bearbeitung größtenteils ruht. Vieles bewegt sich, sobald das Spiel läuft, aber die meisten beweglichen Teile haben eine Startposition. Für das Modell ist die Szene also gewissermaßen semi-deterministisch und die meiste Arbeit lag darin, sie gut zu beschreiben. Der Türtimer und das fehlende Exit-Event aus Kapitel 2 liegen auf der anderen Seite dieser Linie, die tauchen erst auf, wenn das Spiel läuft.

Vage Anweisungen werden meistens über die Relationen geregelt. Wenn jemand „ein Stück nach rechts“ sagt, hat das Modell bereits die Nachbarn des Stuhls samt Richtungen und Abständen vorliegen. Es hat also einen Bezugsrahmen, einen Maßstab und eine Liste von Dingen, an denen der Stuhl ausgerichtet werden könnte, wählt einfach eine Relation aus und überlässt den Abstand dem Solver. Aus „schieb den Stuhl ein Stück nach rechts“ mit einem Fenster auf dieser Seite wird dann `align(chair, window_01.center)` statt einer ausgedachten 0,35.

Dieselben Prädikate tauchen auch bei jedem Schritt auf: Das Modell liest `on(roof, walls)`, fordert `place_on(roof, walls)` an, und hinterher bestätigt ein Check `supported(roof)`. Ein fehlgeschlagener Check geht direkt an den Agenten zurück, genau wie ein scheiternder Test. Das deckt allerdings nur Regeln ab, die tatsächlich jemand aufgeschrieben hat (der Platformer in Kapitel 4 ist das Ergebnis, wenn das niemand getan hat). Diese Prüfungen laufen nur auf den Zellen in der Nähe einer Änderung ab und folgen dem Pfad dessen, was was stützt, sodass das Verschieben eines Dachs nicht das gesamte Level neu prüft.

Ein neues Prädikat wird nur aufgenommen, wenn es eine deterministische Funktion gibt, die es mit einer definierten Toleranz berechnet. So etwas wie „überladen“ lässt sich nicht exakt berechnen, bleibt also ein gelernter Score, bis jemand feste Kriterien definiert (etwa Objektdichte pro Zelle). Auf diese Weise bleibt alles, worauf sich Solver und Checks stützen, exakt.

### Auf Dinge zeigen

Kein Modell trifft jede Platzierung auf Anhieb richtig, daher hängt vieles davon ab, wie leicht ein Mensch korrigierend eingreifen kann, und bei Spielen ist das in einem Chatfenster ziemlich schwierig. „Kannst du die Plattform verschieben“ zwingt das Modell zu erraten, welche Plattform gemeint ist, und in einem Level voller Plattformen verraten die Worte allein nicht, welche.

Ich habe mich daher von [Agentation](https://agentation.dev) inspirieren lassen, womit man ein Element auf einer Webseite anklicken und es einem Coding-Agenten als präzise Referenz statt als Beschreibung übergeben kann. Im Editor klickt man auf ein Objekt, einen Bereich oder einfach einen Punkt in der Szene, und das Modell erhält das als Referenz. „Schieb das ein Stück nach oben“ hat dann ein eindeutiges „das“, und die umliegenden Relationen geben „ein Stück“ einen Maßstab. Jeder Klick lieferte dem Modell die Objekt-ID, den exakten angeklickten Punkt in der Spielwelt (sodass auch Flächen und leere Stellen funktionieren), die umliegenden Relationen und einen Screenshot der aktuellen Ansicht.

**[FIGURE click-reference: Klicke auf ein Objekt in der Szene und beobachte die Referenz, die das Modell empfängt]**

Klicken bedeutet aber immer noch, mit dem aufzuhören, was man gerade tut, um Feedback zu geben. Der Gedanke, den ich gerne weiterspinnen würde, ist daher, dass Spieler während des Spielens Feedback geben können. Man läuft durchs Level und spricht: „Dieser Sprung ist zu weit“, „stell hier eine Kiste hin“, „schieb die da ein Stück zurück“. Das Transkript versieht jedes Wort mit einem Zeitstempel, und die Engine weiß in jedem Moment, was auf dem Bildschirm zu sehen war und wohin der Blick ging. Jedes „dies“, „das“ und „hier“ lässt sich so dem gemeinten Objekt oder Punkt zuordnen und dem Modell als Referenz samt Screenshot dieses Moments übergeben.

Sprache mit Zeigen zu kombinieren ist nicht neu: Richard Bolts [Put-that-there](https://www.media.mit.edu/publications/put-that-there-voice-and-gesture-at-the-graphics-interface/) hat das schon 1980 auf einem Wanddisplay gemacht, verstand aber nur ein kleines, festes Vokabular. Heute kann das System am anderen Ende tatsächlich herleiten, was „ein Stück weiter“ bedeutet.

### Spezialisierte Modelle

Manche Fragen haben einfach keine exakte Antwort, etwa ob das hier wie eine Küche aussieht oder ob dieses Arrangement irgendwie seltsam wirkt. Für solche Fälle war der Plan, spezialisierte Modelle ebenfalls als Tools anzubieten. Ein Layout-Proposer würde Anordnungen vorschlagen, ein Visual-Critic würde Renders prüfen und bewerten, und ein Style-Scorer würde Dinge wie Unordnung beurteilen und ob optisch alles zusammenpasst. Sie würden allerdings nur Vorschläge machen und bewerten. Die eigentliche Platzierung liefe weiterhin über den Solver, und eine Platzierung bliebe nur bestehen, wenn die Checks durchgehen. Am Ende wurde keines davon umgesetzt, ich wurde gestoppt, bevor ich dazu kam.

## Erste Ergebnisse

Die Zuverlässigkeit bei der Platzierung stieg über 94 Durchläufe hinweg von etwa 65 % auf 98 %, wenn man GPT Astra und Sonnet zusammenfasst. Der Großteil dieses Zuwachses ging auf Sonnets Konto, da Astra auch ohne die Tools schon ziemlich gut war, nur eben viel teurer. Die Tools bringen ein günstigeres Modell also nah an das Niveau des teuren Modells heran, und ich würde das Gleiche von Open-Weight-Modellen wie Kimi K3 oder DeepSeek erwarten, auch wenn ich sie nicht ausprobiert habe.

Die Zuverlässigkeit wirkt sich auch auf die Kosten aus. Wenn jeder Versuch mit der Wahrscheinlichkeit $p$ gelingt und Wiederholungen unabhängig sind (in einem Agenten-Loop sind sie das nicht wirklich, da die Wiederholung die fehlgeschlagene Prüfung vor sich hat, also nehmt das als groben Richtwert), braucht eine akzeptierte Platzierung im Schnitt $1/p$ Versuche:

$$
\frac{1}{0.65} \approx 1.54 \qquad \frac{1}{0.98} \approx 1.02 \qquad 1 - \frac{1.02}{1.54} \approx 34\%\ \text{weniger Versuche}
$$

Die Zahl, auf die ich eigentlich schauen würde, sind allerdings die Kosten pro akzeptierter Platzierung, denn ein verworfener Versuch kostet immer noch genauso viel. Die Bearbeitungskosten sind damals ordentlich gesunken, auch wenn ich nicht mehr weiß, um wie viel; für diesen Post habe ich es also noch einmal laufen lassen, mit echten Zahlen weiter unten.

**[FIGURE attempts: Versuche pro akzeptierter Platzierung, 1.54 gegenüber 1.02]**

### Nochmal laufen lassen

Die 65 % bis 98 % stammen von damals. Für diesen Beitrag habe ich also eine abgespeckte Version der abstrakten Aktionen nachgebaut und selbst ein paar Tests in Godot gefahren. Gleiches Modell (Opus 5.5 auf xhigh), gleicher Prompt, jedes Mal eine frische Session, und das Einzige, was sich geändert hat, war das Interface: ein generischer Godot-MCP, der Nodes direkt bearbeitet, oder die abstrakten Aktionen. Beide hatten außerdem denselben Dateizugriff, konnten Godot ausführen und Screenshots ihrer eigenen Szene rendern. Opus gehört wie Astra zum teureren Ende, die Frage war hier also weniger, ob es ans Ziel kommt, sondern was es kostet, dorthin zu kommen.

Es gab vier Tests: das Haus aus dem Intro, ein Wohnzimmer mit drei vagen Folgeanweisungen („stell die Lampe ein Stück nach rechts“, „stell den Sessel ans Fenster“, „schieb den Couchtisch etwas näher ans Sofa“), das Kisten-und-Platten-Rätsel aus Kapitel 2 und ein Platformer mit einer Treppe und mindestens vier Sprüngen hinauf zu einem Ziel. Ein Checker in Godot bewertete jede Szene (Überlappungen, schwebendes Zeug, ob das Sofa zum Fernseher zeigt, ob sich die Tür tatsächlich öffnet, wenn die Kiste auf die Platte geschoben wird, ob jeder Sprung mit dem echten Controller des Spielers machbar ist), und nichts davon war ein Modell.

**[FIGURE runs: gleiches Modell, gleicher Prompt, zwei Interfaces: ein Karussell der vier Tests, generischer MCP und abstrakte Aktionen nebeneinander, mit Dauer, Output-Tokens, Kosten und Checker-Ergebnis jedes Laufs]**

Die Durchläufe mit abstrakten Aktionen waren 3,6- bis 6,4-mal schneller, verbrauchten 3,9- bis 6,6-mal weniger Output-Tokens und kosteten \$0.59 bis \$0.99 pro Durchlauf im Vergleich zu \$1.84 bis \$2.84. Bei der Korrektheit lagen die beiden dichter beieinander. Opus hat das Haus mit dem generischen MCP hinbekommen, obwohl es ihn größtenteils gar nicht benutzt hat. Das `add_node` des MCP verwirft Vector-Properties stillschweigend, also haben die generischen Haus- und Platformer-Durchläufe dessen Quellcode gelesen, das kapiert und die Szenendatei von Hand geschrieben (der Platformer-Durchlauf hat 3 MCP-Aufrufe und 41 reguläre gemacht). Ein gutes Modell mit genügend Rechten schafft es also von allein ans Ziel, es hat nur 427 Sekunden im Vergleich zu 96 gebraucht. Das Wohnzimmer hat bei beiden alle 47 Prüfungen bestanden, inklusive der vagen Folgeanweisungen, und der generische Durchlauf dauerte 530 Sekunden gegenüber 149.

Die generischen Durchläufe brachten jede Szene zum Laufen, und beim Platformer schnitt der generische Durchlauf tatsächlich besser ab als meiner. Mein Checker hat beim Platten-Rätsel zwar gemeckert, weil der Trigger der Platte in beiden Durchläufen nur 18 % des sichtbaren Meshes abdeckte und die Regel 80 % verlangte, aber die Kiste erwischte den Trigger überall auf der Platte, beim Spielen spielte das also keine Rolle. Der abstrakte Durchlauf beim Platformer bestand jeden Sprung-Check der Tools und ließ den Spieler trotzdem Plattformen überspringen (zwei Sprünge, wo der Prompt vier verlangte), weil die Tools immer nur einen Sprung auf einmal prüfen und niemand eine Regel für die gesamte Route aufgeschrieben hatte. Das Level ist auch so ziemlich die Definition von Slop, worauf ich in Kapitel 5 noch eingehe.

Es ist allerdings nur ein Durchlauf pro Interface und Test (zwei beim Platten-Rätsel), und die Szenen sind winzig, eher wie ein Engine-Tutorial als ein Spiel; es ist also eine Demo des einfachen Endes und kein Benchmark, und die abstrakten Tools wurden genau für diese Tests gebaut (eine maßgeschneiderte Abstraktion gegen einen universellen Editor, was ja ohnehin der Punkt ist). Ein paar Shell-Aufrufe wurden auf beiden Seiten außerdem durch meine Rechtevergabe blockiert, darunter ein abstrakter Durchlauf, der versuchte, sein eigenes Testskript auszuführen.

## Mechaniken, UI und Vibes

Ich wollte außerdem, dass Modelle Spielmechaniken entwerfen, die sich gut anfühlen, was ein anderes Problem ist, denn eine Mechanik kann funktionieren und sich trotzdem schlecht anfühlen.

Ein Sprung ist das naheliegende Beispiel: Schwerkraft plus ein Impuls nach oben ergibt einen Sprung, der funktioniert. Was den Sprung in Celeste so gut anfühlen lässt, sind jede Menge kleiner Nachsichtigkeits-Tricks obendrauf, und da Celestes Entwickler den [Player-Code](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs) 2018 veröffentlicht haben, kann man sie sich ansehen. `JumpGraceTime = 0.1f` lässt einen noch eine Zehntelsekunde lang springen, nachdem man von einer Kante gelaufen ist, und `UpwardCornerCorrection = 4` schiebt einen bis zu 4 Pixel seitlich um eine Deckenecke herum, an der man sich sonst den Kopf stoßen würde. Nichts davon ist nötig, damit der Sprung funktioniert, aber es trägt entscheidend dazu bei, dass er sich fair anfühlt.

**[FIGURE celeste-jump: Ein Coyote-Jump aus Maddy Thorsons GIF mit dem 0,1-s-Grace-Fenster hinter der Kante eingezeichnet, neben ihrem Corner-Correction-GIF]**

So etwas wird meistens Grace-Mechanik genannt. Menschen sehen die Kante spät und drücken den Sprungknopf erst ein paar Frames nachdem sie sie verlassen haben, und sie spielen nicht eine Eingabe nach der anderen, wie es ein Bot tun würde. Diese Kniffe entstehen meist beim Playtesting: Jemand beobachtet, wie Leute von Kanten fallen, von denen sie sicher waren, abgesprungen zu sein, und passt das Spiel so an, dass es das tut, was der Spieler eigentlich meinte.

Wenn Agenten also Spiele bauen sollen, brauchen sie irgendeine Möglichkeit, das reale Spielverhalten von Menschen zu berücksichtigen, und ich tue mich immer noch etwas schwer damit, genau zu fassen, wie das aussehen soll. Meine beste Vermutung sind abstrakte Bedingungen oder Verhaltenstests, die beschreiben, wie ein Mensch spielt (verspätete Eingaben, ungenaues Zielen, keine geraden Linien), damit der Agent darum herum designen kann, plus menschliches Playtesting irgendwo im Loop. Es gibt auch automatisiertes Playtesting, aber das prüft größtenteils nur Verhalten.

Ob ein Modell einem mehr als nur Schwerkraft plus Impuls liefert, hängt stark vom Prompt ab und davon, ob es zufällig darauf kommt. Den Rest verlässlich zu bekommen bedeutet, dass die Person wissen muss, was ein Grace-Fenster ist, und danach fragen muss, und die meisten Leute, für die ich das gebaut habe, wissen das nicht und sollten es auch nicht müssen. Die ganze Idee war ja, dem Menschen die technischen Details abzunehmen, damit er seine Zeit für die kreativen Aspekte nutzen kann.

Also habe ich Mechaniken aus Spielen per Reverse Engineering analysiert, die dafür bekannt sind, das richtig gut zu machen (Hollow Knight, Celeste, Ori und ein paar andere), und jede davon als abstrakte Referenzklasse aufgeschrieben. Da es eine Klasse ist, kann der Agent sie reinkopieren oder aus einer Bibliothek importieren und dort patchen oder sich einklinken, wo immer das Spiel etwas anderes tun muss. Ich bin allerdings nie dazu gekommen, diese Sprünge echten Spielern vorzusetzen, im direkten Vergleich zu dem, was ein Modell von allein schreibt.

Hier ist eine abgespeckte Version für Celestes Sprung, nur die Struktur und Kommentare, mit Celestes eigenen Werten:

```yaml
# Reference class: platformer jump
# Values from Celeste's Player.cs
# Units: px, px/s, seconds

inputs:
  # held decides how high you go
  jump: pressed, held

state:
  - on_ground
  # time left to jump after a ledge
  - grace_timer
  # rising window while jump is held
  - var_jump_timer

tuning:
  jump_speed: 105     # upward
  gravity: 900
  max_fall: 160
  grace_time: 0.1     # JumpGraceTime
  var_jump_time: 0.2  # VarJumpTime
  # gravity halves under this speed
  # at the apex, while jump is held
  half_grav_below: 40
  # UpwardCornerCorrection, in px
  corner_correction: 4

why:
  grace_time: >
    players often press jump late,
    and without it the game feels
    like it ate the input
  var_jump_time: >
    tap for a short hop, hold for a
    full jump, all on one button
  half_grav_below: >
    the apex hangs a bit, so
    landings are easier to aim
  corner_correction: >
    nicking a ceiling corner slides
    you past it instead of killing
    the jump

checks:
  # the model's version must pass
  - jump 0.09 s after a ledge: jumps
  - jump 0.11 s after a ledge: falls
  - hold vs tap: hold peaks higher
  - head clips a corner by 3 px:
      keeps rising, shifted sideways
```

Auf der UI-Seite funktionierte das genauso. Menüs, HUDs und Inventare wurden mit Ghidra, Il2CppDumper, Il2CppInspector und ein paar anderen Tools zerlegt und als dieselbe Art von importierbarer Referenzklasse aufgeschrieben. Sie stammten aus Celeste, Hollow Knight, Ori und ein paar anderen Indie-Games, von Bullet Hells über Platformer bis hin zu Roguelikes war alles dabei. Indie-Games eigneten sich besser als Referenzen, weil sie beim UI meist kreativer sind, auch wenn ich mir wegen der Detailtreue irgendwann gerne noch AAA-Games vornehmen würde. Wie bei den Mechaniken soll der Agent sie nicht eins zu eins so nutzen, teils aus Copyright-Gründen und teils, weil es darum geht, ein Fundament zu haben, das der Agent anpassen und auf dem er seine eigene Version aufbauen kann.

### Was ein Game zu Slop macht

Ich glaube, Slop entsteht dann, wenn einem Game die menschliche Note fehlt. Die Mechaniken sind so simpel, dass sie keinen Spaß machen, die einzelnen Teile hängen nur lose zusammen, jedes für sich genommen okay, aber zusammen ergeben sie nichts Ganzes, und dahinter steckt weder ein echter Gameplay-Loop noch Geschmack. Meistens läuft es auf einen Mangel an Kohärenz hinaus.

Der Platformer aus Kapitel 4 ist ein gutes Beispiel. Jeder Sprung darin ist machbar und er hat jeden Check der Tools bestanden, und trotzdem ist es nur eine Reihe identischer Blöcke, an denen man hochhüpft, mit einer Abkürzung, die eigentlich keiner drinlassen wollte. Der Aufstieg am Ginso Tree in Ori ist das genaue Gegenteil: Der Weg nach oben führt über das Bashing an gegnerischen Schüssen, das Level funktioniert also überhaupt nur wegen dieser Mechanik.

**[FIGURE slop-platformer: der Platformer aus meinem Run mit Abstract Actions, eine Reihe identischer Blöcke, die jeden Einzel-Sprung-Check besteht, neben Oris Ginso Tree, wo der Weg nach oben über das Bashing an gegnerischen Schüssen führt]**

Ich bin mir allerdings nicht sicher, wie man Kohärenz tatsächlich messen könnte. Als Spieler spürt man sie, das ist so ein Vibes-Ding, und ich habe weder eine Metrik dafür noch eine wirkliche Idee, wie man das erfassen oder bewerten könnte. Die Referenzklassen helfen beim Geschmack, da der Agent von Mechaniken und UI ausgeht, die den Leuten bereits gefallen, aber sie sorgen nicht dafür, dass die Teile zusammenpassen, weshalb Gamedev meiner Meinung nach speziell Menschen braucht.

### Absichten erfassen

Wenn jemand etwas sagt, liegt es am Agenten oder am Interface, so viel wie möglich daraus herauszuholen, ohne blödsinnige Annahmen zu treffen. Er braucht also eine Möglichkeit nachzuhaken und dranzubleiben, ohne dass es nervig wird. Das ist größtenteils ein UX-Problem, und ich habe dafür noch keine wirklich gute Antwort.

[Noisy-ToolBench](https://arxiv.org/abs/2409.00557) fand heraus, dass Agenten bei einer unvollständigen Anweisung dazu neigen, das fehlende Argument einfach zu erfinden, anstatt nachzufragen. Ein Agent, der jedes noch so kleine Detail erfragt, ist in der Zusammenarbeit allerdings auch nicht angenehmer, weshalb neuere Arbeiten vor allem darauf abzielen, weniger und bessere Fragen zu stellen. [SAGE-Agent](https://arxiv.org/abs/2511.08798) wählt seine Fragen beispielsweise danach aus, worin er sich am unsichersten ist, und stellt 1,5- bis 2,7-mal weniger Fragen bei einer 7 bis 39 % höheren Abdeckung bei mehrdeutigen Aufgaben.

Horvitz' [principles of mixed-initiative interfaces](https://www.erichorvitz.com/chi99horvitz.pdf) von 1999 decken das meiste davon bereits ab (das Paper dreht sich um einen Kalender-Assistenten für Outlook, und es gilt nach wie vor):

- Handle nur dann eigenständig, wenn das mehr wert ist als Nichtstun.
- Wenn du unsicher bist, was jemand will, führe einen effizienten Dialog mit ihm und wäge ab, wie störend es ist, ihn umsonst zu behelligen.
- Wenn du unsicher bist, tu weniger, aber mach es richtig, damit man weniger rückgängig machen muss.
- Behalte die letzten Interaktionen im Gedächtnis, damit Leute sich ganz natürlich wieder darauf beziehen können.

Eine Scene macht einiges davon günstiger, da die Relationen und das Pointing aus Kapitel 3 dem Agenten und der Person bereits eine gemeinsame Bezugsbasis bieten und viele Fragen gar nicht erst gestellt werden müssen. Bei [GATE](https://arxiv.org/abs/2310.11589) stellten die Leute fest, dass das Beantworten der Fragen eines Modells weniger Mühe kostete als das Schreiben eines Prompts, und die Fragen brachten Dinge zur Sprache, an die sie gar nicht gedacht hatten, was so ziemlich genau das ist, was jemand braucht, der noch nie von einem Grace Window gehört hat.

## Interaktions-Maps

Die Relationen beschreiben, wo sich Dinge befinden, aber der Großteil dessen, was den Hollow-Knight-Raum in Kapitel 2 so knifflig gemacht hat, dreht sich darum, was was beeinflusst: das Tor, das sich während eines Bosskampfs schließt, die Gegner, die dich jagen, sobald du in Reichweite bist, die brüchige Wand mit einem Geheimnis dahinter. Nichts davon ist rein räumlich, und vieles davon ist nicht einmal in der Nähe der Sache, die es beeinflusst. Die Idee ist also eine zweite Map neben den Relationen, eine für jede Art und Weise, wie ein Objekt ein anderes verändern kann. Ich habe noch nichts davon gebaut, dieses Kapitel beschreibt also, wie ich es angehen würde.

Statt eines einzigen riesigen Graphen ist es ein Stapel aus Layern über denselben Objekten: wo sich Dinge befinden (die Relationen aus Kapitel 3), was beleuchtet ist, was was schieben, tragen oder umwerfen kann, was was auslöst (die Logik), und wo der Spieler mit dem echten Controller tatsächlich hinkommen kann. Die Layer werden zusammen gelesen, weil etwas in einem Layer für gewöhnlich etwas in einem anderen auslöst. Ein Bauwerk in Tears of the Kingdom ist im Kleinen bereits genau so etwas: Der Steuerknüppel schaltet die daran festgeklebten Ventilatoren ein, die Ventilatoren treiben das Floß an, und das Floß hält nur dort zusammen, wo die Teile tatsächlich zusammengeklebt sind.

Der Großteil davon ist kalt. Welche Signale verdrahtet sind, welche Räume miteinander verbunden sind, wie die statische Geometrie aussieht, all das ändert sich nur, wenn jemand ein Objekt hinzufügt oder ein Skript umverdrahtet, also wird es gecacht und auf dieselbe Weise zusammengefasst wie die weit entfernten Räume in Kapitel 3. Der heiße Teil ist der Live-State (eine Tür ist offen, eine Wache ist alarmiert, noch 3 Sekunden auf einem Timer, der Boss ist mitten im Kampf) plus alles, was die aktuelle Bearbeitung betrifft, und das wird vollständig ausgelesen. Ein guter Teil des kalten Bereichs braucht auch kein Modell, um berechnet zu werden. Godot-Szenendateien listen Signalverbindungen bereits als `[connection signal=... from=... to=...]`-Zeilen auf, Unity speichert UnityEvents in der Szene, und welche Trigger-Volumes was abdecken, ergibt sich direkt aus der Voxel-Map.

Anders als bei der Render-Distanz in Kapitel 3 hängt das, was heiß ist, davon ab, was miteinander verbunden ist, nicht davon, wie nah es liegt. Eine Bearbeitung macht alles, womit sie verknüpft ist, heiß, ganz egal wie weit weg es ist; und die Kiste direkt daneben bleibt kalt, wenn nichts die beiden verbindet.

### Ein Sequence Break

Nehmen wir als erstes Beispiel ein kleines Metroidvania. Der Doppelsprung liegt hinter einem Boss, die oberen Höhlen erfordern eigentlich den Doppelsprung, und ein NPC zurück in der Stadt gibt dir etwas, sobald das Flag des Bosses gesetzt ist. Ein Designer verschiebt eine Plattform in den unteren Höhlen um eine halbe Kachel näher an die Wand, weil sich der Sprung dort beim Playtesting hakelig anfühlte.

Dadurch wird die Lücke zum Vorsprung der oberen Höhlen mit einem einfachen Sprung schaffbar. Man gelangt also ohne den Doppelsprung in die oberen Höhlen und umgeht den Boss, das Flag wird nie gesetzt, und der NPC wartet auf einen Kampf, der vielleicht nie stattfindet. Speedrunner würden das ein Feature nennen (und in manchen Spielen ist es das gewissermaßen auch), aber ein Designer sollte so etwas bewusst entscheiden können. Hollow Knight hat ein bekanntes Beispiel dafür im Mantis Village: Man wirkt einen Zauber in der Luft, der den Fall bremst und einen nach hinten stößt, was genau reicht, um auf einem Vorsprung zu landen, den man eigentlich noch gar nicht erreichen sollte (die Person im Clip sagt, dass man so die Mantis Claw noch vor dem Mothwing Cloak bekommt).

**[FIGURE hk-skip: Hollow Knights Fireball-Skip im Mantis Village: Zwei in der Luft gewirkte Zauber befördern den Ritter auf einen Vorsprung, den er eigentlich noch gar nicht erreichen sollte]**

Jeder Check aus Kapitel 4 ist hier erfolgreich, da jeder Sprung nach wie vor machbar ist. Das Problem ist, wohin der Spieler gelangen kann, was wiederum davon abhängt, was freigeschaltet wurde. Die Map führt daher für jedes Set an Fähigkeiten eine Liste erreichbarer Orte, eine mit Doppelsprung und eine ohne. Das Verschieben setzt die oberen Höhlen auf die Liste ohne Doppelsprung, also wird alles dort oben, was ihn eigentlich voraussetzt, erneut überprüft, genau wie der Boss, das Flag und der NPC, die daran hängen. Der fehlschlagende Check lautet: „Nichts, was den Doppelsprung erfordert, ist ohne ihn erreichbar“, und er liefert die exakte Route zurück.

**[FIGURE seq-break: Derselbe Metroidvania-Raum vor und nach dem Verschieben einer Plattform um eine halbe Kachel: Vorher ist der Sprung zu den oberen Höhlen zu kurz; danach reicht ein einfacher Sprung und der Spieler spaziert an der Stelle vorbei, die eigentlich den Doppelsprung erfordern sollte]**

### Beleuchtung in einem Stealth-Level

Das zweite Beispiel ist ein Stealth-Level. Es gibt eine Route durch eine Halle entlang des Schattenstreifens, den eine Reihe Kisten wirft, und eine patrouillierende Wache, die einen nur entdeckt, wenn man beleuchtet ist (Thief und Splinter Cell hatten genau dafür beide eine Lichtanzeige auf dem Bildschirm). Ein Artist geht das Ganze durch und platziert eine Fackel in der Halle, weil es auf dem Bildschirm zu dunkel und schwer lesbar ist.

Das Licht der Fackel eliminiert den Schattenstreifen, der Sichtkegel der Wache deckt nun die Route ab, und die Wache wechselt von patrouillierend zu misstrauisch zu alarmiert. „Alarmiert“ ist mit dem Wachraum und dem Tresorraum verdrahtet, sodass zwei Räume weiter Verstärkung auftaucht und die Stealth-Route durch das gesamte Level zerstört ist. Die Änderung war eine rein optische Anpassung, meilenweit vom Gameplay entfernt, und der Screenshot der Halle sieht besser aus als zuvor.

Normalerweise kümmert sich ein Artist um das Licht und ein Designer um die Wachen; die Fackel war also die Entscheidung der einen Person und die Wache, bei der jetzt alles kaputt ist, die der anderen, und keine von beiden schaut sich wirklich die Arbeit der anderen an. Auf der Map ist das jedoch eine zusammenhängende Kette: Der Licht-Layer gibt an, welche Zellen beleuchtet sind, die Wache liest das aus, um zu entscheiden, ob sie dich sehen kann, und die Alarmverdrahtung leitet den Alarm an die nächsten Räume weiter. Die Engine weiß genau, welche Zellen beleuchtet sind, der Check kann also einfach prüfen, ob man immer noch vom Eingang zum Tresorraum gelangen kann, ohne dass eine Wache einen bemerkt.

**[FIGURE stealth-light: Ein isometrisches Stealth-Level, in dem eine zur besseren Lesbarkeit hinzugefügte Fackel die Schattenroute zunichtemacht, der Sichtkegel der Wache sie abdeckt, die State Machine der Wache auf Alarm springt und der Alarm die nächsten zwei Räume erreicht]**

### Die Chemie von Breath of the Wild

In den ersten beiden Fällen hat jemand die Dinge von Hand verknüpft, die Wache mit dem Alarm und den Boss mit dem Flag. Breath of the Wild löst vieles davon stattdessen über Regeln. Nintendo nennt das die Chemistry Engine: Feuer verbrennt Gras und Holz, brennendes Gras erzeugt einen Aufwind, auf dem man gleiten kann, Metall zieht Blitze an, und nichts davon ist für irgendeinen bestimmten Grasfleck geskriptet. Es ergibt sich einfach aus Regeln über Elemente und Materialien, angewandt auf das, was sich gerade wo befindet. In [Nintendos GDC-2017-Talk](https://www.youtube.com/watch?v=QyMsF31NdNc) formulierte Takuhiro Dohta es so, dass eine Physics Engine ein „regelbasierter Bewegungsrechner“ sei und ihre eigene ein „regelbasierter Zustandsrechner“. Sie basiert auf drei Regeln: Elemente (Feuer, Wasser und Eis, plus Wind und Elektrizität in ihrer Version) können den Zustand von Materialien wie Bäumen, Steinen und Waffen verändern, Elemente können den Zustand anderer Elemente verändern, und „Materialien können nicht den Zustand anderer Materialien verändern“.

Die Map braucht also auch Verbindungen, die niemand von Hand verdrahtet hat, sondern die sich aus Regeln und den Positionen der Objekte ergeben. Angenommen, ein Designer platziert hohes Gras in der Nähe einer Holzbrücke, damit das Areal weniger kahl wirkt. Nun gibt es eine ununterbrochene Kette brennbarer Zellen vom Lagerfeuer eines gegnerischen Lagers bis zur Brücke. Ein Feuerpfeil im Lager kann also die Brücke niederbrennen und den einzigen Weg zu einem Schrein abschneiden. Kein Skript erwähnt die Brücke oder das Lager, und man findet so etwas nur heraus, wenn man für jede Feuerquelle abfragt, mit welchem brennbaren Material sie in Verbindung steht. Das ist eine räumliche Frage, die die Voxel-Map aus Kapitel 3 bereits beantwortet, sobald ihre Zellen ein Material tragen.

**[FIGURE botw-chemistry: Die Chemie von Breath of the Wild in Nintendos eigener GDC-Demo: Eine Fackel setzt Gras und eine Kiste in Brand, dann löscht Regen das Feuer, ganz ohne Skript, das irgendetwas davon zusammenhält]**

### State Machines

Ein großer Teil des Logik-Layers besteht allerdings aus State Machines (die Wache patrouilliert, ist misstrauisch oder alarmiert; der Boss lebt oder ist besiegt; der Spieler steht am Boden, springt oder dasht), und das ist ein Bereich, bei dem ich mir weniger sicher bin, ob Modelle ihn gut entwerfen können. Speziell für Spiele gibt es dazu nicht viel, aber eine [McGill-Studie](https://arxiv.org/abs/2604.00275) von Anfang des Jahres ließ GPT-4o und Claude 3.5 Sonnet schriftliche Beschreibungen in UML-Zustandsdiagramme umwandeln. Die Zustände passten meistens (0,90 F1 für Sonnet), die Transitionen hinkten hinterher (0,75), wobei die meisten Fehler auf vergessene Dinge zurückzuführen waren. Das sind acht lehrbuchgroße Beispiele mit älteren Modellen, man sollte sich also nicht zu sehr darauf versteifen, aber es entspricht genau meinen Erwartungen: Die Zustände werden in der Beschreibung meist explizit genannt, und die Übergänge, die niemand erwähnt, wie etwa mitten im Dash getroffen zu werden oder dass der Boss stirbt, während das Tor noch schließt, sind genau die, die vergessen werden. Ein fehlender Übergang wirft auch keine Exception, das Spiel tut in diesem Fall einfach gar nichts.

Das ist allerdings die Art von Problem, die Code überprüfen kann. Eine State Machine ist eine endliche Tabelle, man kann also jeden Zustand mit jedem Event abgleichen und alles markieren, was nicht abgefangen wird. Und auf der Interaktions-Map kann man abfragen, ob ein Zustand überhaupt erreichbar ist oder ob zwei Automaten endlos aufeinander warten (das Tor wartet auf den Boss, der Boss wartet darauf, dass der Spieler das Tor durchquert). Das Modell schlägt also die Automaten vor, und die Map prüft sie.

### Wie die Map aussehen könnte

Die Knoten sind die Objekte der Szene plus die Regionen, in denen sie liegen, und jeder trägt die Daten, die die Layer benötigen: sein Material, seine Tags (braucht Doppelsprung, brennbar, Wache) und seine State Machine, falls vorhanden. Die Kanten sind nach Layer typisiert, und jede speichert, woher sie stammt. Verdrahtete Kanten werden direkt aus den Szenendateien ausgelesen, wie die Signalverbindungen und die Alarmverdrahtung. Abgeleitete Kanten werden aus Regeln und Positionen berechnet: welche Zellen ein Licht abdeckt, welche brennbaren Zellen sich berühren, welche Vorsprünge ein Sprung mit welchen Fähigkeiten erreichen kann. Vorgeschlagene Kanten sind diejenigen, die das Modell vorschlägt, und sie bleiben als Vermutungen markiert, bis ein Check sie bestätigt.

Regionen sind das, worin der kalte Teil zusammengefasst wird, sodass ein Bereich, den niemand anfasst, nur ein paar Zeilen kostet statt jedes einzelne Objekt darin. Hier ist der Sequence Break noch einmal anhand dieser Struktur, vom Verschieben bis zum Check, der ihn abfängt:

**[FIGURE map-structure: Die Struktur der Interaktions-Map: Objekte und Regionen als Knoten, typisierte Kanten markiert als verdrahtet, abgeleitet oder vorgeschlagen, kalte Regionen zu Zusammenfassungen zusammengefaltet, und das Verschieben der Plattform, das sich seinen Weg bahnt, bis ein fehlschlagender Check die Route zurückgibt]**

Die Checks sind einfach Regeln über der Map. Manche werden vom Designer geschrieben, manche vom Modell vorgeschlagen und übernommen, sobald ein Designer sein Okay gibt: Nichts, was den Doppelsprung braucht, ist ohne ihn erreichbar; man gelangt vom Eingang zum Tresorraum, ohne dass eine Wache einen bemerkt; kein Feuer kann sich auf die einzige Brücke zu einem Schrein ausbreiten; plus die Prüfungen für die State Machines von oben. Sie laufen nach jedem Edit auf dem heißen Teil, was performant ist, da sich nur dort etwas geändert haben kann. Und wenn einer fehlschlägt, liefert er die Route oder die Kette der auslösenden Faktoren zurück.

Level-Designer zeichnen solche Maps ohnehin schon von Hand. Ron Gilberts [Puzzle Dependency Charts](https://grumpygamer.com/puzzle_dependency_charts) sind im Grunde genau das für Adventure-Spiele, und [Dormans](https://pcgworkshop.com/archive/dormans2010adventures.pdf) hat schon 2010 Action-Adventure-Levels aus Missions-Graphen von Schlössern und Schlüsseln generiert; das Grundprinzip ist also nicht neu. Der Unterschied ist hier, dass die Engine den Großteil davon automatisch ausfüllt und der Agent die Map nach jedem Edit liest.

## Viele Agenten, eine Szene

An einem echten Level arbeiten viele Hände gleichzeitig. Sobald Agenten also gut genug sind, um einen zu bearbeiten, ist der nächste Schritt, mehrere davon gleichzeitig ranzulassen. Das ist schneller, und jeder bekommt einen kleineren Kontext, mit dem er arbeiten kann, aber es bringt auch jedes einzelne Problem zurück, das Studios ohnehin schon haben, wenn mehr als eine Person an einem Level arbeitet, plus ein paar neue.

### Aufteilung nach Rollen

Der naheliegende Schnitt ist nach Rollen, so wie es ein Studio macht: ein Agent fürs Layout, einer fürs Lighting, einer verdrahtet das Gameplay. Das Stealth-Level aus dem letzten Kapitel zeigt, was daran problematisch ist. Die Fackel war die Entscheidung der Beleuchtungsperson und die Wache die des Designers, und Agenten, die genauso aufgeteilt sind, haben denselben blinden Fleck. Der Job des Lighting-Agenten ist, dass der Raum auf dem Bildschirm lesbar ist, und nichts in seinen Tools verrät ihm, dass die Wache jetzt den Spieler sehen kann.

Die Map kann das kitten, da sie weiß, was wem gehört. Wenn die Fackel des Lighting-Agenten also die Wache erreicht, könnte der Edit warten, bis die Checks des Gameplay-Agenten durchgehen. Da aber jeder Raum Lighting und Gameplay enthält, würde am Ende fast jeder Edit auf das Review von jemand anderem warten. Deshalb halte ich die Rolle nicht für den richtigen Schnitt.

### Genau das ist bei diesem Beitrag passiert

Beim Erstellen der Stealth-Grafik für diesen Beitrag bin ich auf eine kleine Version dieses Rollen-Splits gestoßen. Ich ließ einen Agenten das Level-Layout als graues Blockout mit benannten Pfaden und Markern bauen (die Route des Spielers, die Patrouille der Wache, die Position der Fackel) und einen zweiten den Look machen: Materialien, Beleuchtung, Rendering. Die Übergabe war eine kurze Notiz darüber, was der zweite Agent nicht ändern durfte. Das Layout funktionierte allerdings nur, wenn das Mondlicht aus einer bestimmten Richtung kam, und das war eine Beleuchtungs-Einstellung, gehörte also dem zweiten Agenten. Mit seinen Standardeinstellungen schrumpfte der Schattenstreifen auf etwa 1,6 m und die Stealth-Route funktionierte nicht mehr, also musste die Notiz das explizit klarstellen. Das ist wieder das Fackel-Problem, in einer Abbildung über das Fackel-Problem.

Ein anderer Agent, der an einer anderen Grafik arbeitete, fügte einen Import für eine Datei hinzu, die er noch gar nicht geschrieben hatte, und der gesamte Beitrag schmierte ab, während ich ihn geöffnet hatte. An dem, was er baute, war nichts falsch; er hatte nur einen halben Edit in einem Workspace platziert, den gerade jemand anderes benutzte.

### Stattdessen nach Features aufteilen

Was mir vorschwebte, ähnelt eher der Art und Weise, wie ein Team eine große Änderung in Pull Requests aufteilt. Ein stärkeres Modell, oder einfach ein teurerer Durchlauf, schaut sich zuerst die gesamte Änderung an, etwa „einen Stealth-Flügel mit Tresorraum, Wachraum und Hintereingang hinzufügen“, und zerlegt sie in Features, die sich nicht berühren: der Tresorraum, die Wachenpatrouille samt Alarm, der Schleichweg hintenrum. Jedes Feature geht an einen Agenten, der alles daran erledigt: Layout, Beleuchtung und Logik. So landen die Fackel und die Wache, die in ihrem Licht sieht, beim selben Besitzer. Danach fügt ein weiterer Agent die Features zusammen.

Ich bin mir dabei nicht zu 100 % sicher, vor allem weil zwei Features, die im Plan getrennt wirken (der Schleichweg und der Wachraum), trotzdem miteinander verbunden sein können, etwa durch eine Sichtlinie durch eine Türöffnung oder ein Alarmkabel, was ein Planer anhand einer bloßen Beschreibung übersieht. Ich denke also, das Ganze muss auf der Interaktions-Map aufsetzen. Der Planer schlägt die Aufteilung vor und die Map prüft sie: Wenn zwei Features verbunden sind, verschmelzen sie entweder zu einem oder eines davon wartet auf das andere. So umgesetzt besteht der Split im Grunde darin, die Map in Cluster mit möglichst wenigen Verbindungen dazwischen zu zerschneiden, was ein altes Graphenproblem ist. Und der Job des Planers schrumpft darauf zusammen, die Cluster zu benennen und für jedes ein Briefing zu schreiben.

Bei einem neuen Level gibt es dabei ein Henne-Ei-Problem, weil es keine Map gibt, solange noch nichts gebaut ist. Ich würde den Planer zuerst eine skizzieren lassen, reine Vermutungen wie die vorgeschlagenen Kanten in Kapitel 6, darauf basierend aufteilen und den Split noch einmal überprüfen, während das echte Level gebaut wird.

### Stitching

Der Stitching-Agent muss sich dann nur noch um die Verbindungen zwischen den Features kümmern, was idealerweise die wenigen sind, die der Split nicht vermeiden konnte. Alles innerhalb eines Features wurde bereits von dem Agenten geprüft, der es gebaut hat. Die Checks des Stitchers sind also die levelweiten: Ist der Tresorraum noch erreichbar, erreicht der Alarm beide Räume, umgeht irgendeine Route die Wache? Schlägt einer davon fehl, sagt die Map, welches Feature das Problem verursacht hat, und es geht mit der Route zurück an den Agenten dieses Features, anstatt dass der Stitcher blind daran herumflickt.

### Gleichzeitig laufen lassen

Kein Split ist perfekt, also werden manche Edits trotzdem zur selben Zeit an derselben Stelle landen. Szenendateien sind ohnehin denkbar schlecht darin, wenn mehr als eine Person darin arbeitet. Eine Unity-Szene ist eine einzige große YAML-Datei, weshalb Unity ein eigenes [Merge-Tool](https://docs.unity3d.com/Manual/SmartMerge.html) nur für Szenen und Prefabs mitliefert, und viele Teams sperren Szenendateien stattdessen einfach. Unreal ging mit [One File Per Actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/one-file-per-actor-in-unreal-engine) den anderen Weg: Jeder Actor bekommt seine eigene Datei, sodass Leute auf derselben Map arbeiten können, solange sie nicht denselben Actor anfassen.

Agenten machen es noch schlimmer, da man gerne mehrere gleichzeitig laufen lassen möchte und sie nicht erst nachsehen, wer sonst noch im Raum ist. Die Interaktions-Map ist aber eine ganz brauchbare Antwort darauf, wer betroffen ist. Wenn zwei Edits Teile der Map betreffen, die sich nicht überschneiden, können sie parallel laufen. Wenn sie sich überschneiden, wartet der zweite und prüft sich dann noch einmal gegen den ersten. Das ist feiner granuliert als das Sperren einer Datei, und es fängt den Edit ab, der zwei Räume weiter etwas kaputtmacht.

### Eine Source of Truth

Der fiesere Fehlerfall ist, wenn zwei Agenten gegenseitig ihre Arbeit rückgängig machen. Der Agent für den Schleichweg räumt einen Kistenstapel im Wachraum weg, damit eine Lücke entsteht, durch die der Spieler schleichen kann; der Wachraum-Agent stapelt sie wieder auf, weil sein Raum sonst leer aussieht. Beide haben nach ihren eigenen Checks recht, also hindert sie nichts daran, das ewig hin und her zu treiben. Jeder Edit sollte also mit der Information durch die Map laufen, wer ihn gemacht hat und was er schützen sollte. Dann sieht der Wachraum-Agent „verschoben, um die Schleichroute zu öffnen“ und muss den Raum anders dekorieren, oder die Entscheidung an die Instanz abtreten, die für die levelweiten Checks zuständig ist, einen Designer oder einen Lead-Agenten.

Edits sollten außerdem entweder ganz oder gar nicht landen (wie der halb geschriebene Import oben), und die abstrakten Aktionen aus Kapitel 3 sind dafür bereits die richtige Einheit: eine Aktion plus die Checks, die sie auslöst.

### Was der Mensch sieht

Die Relationen helfen auch auf menschlicher Seite. Niemand schaut sich ein Diff von vierzig geänderten Transform-Werten an, aber derselbe Edit als Relationen liest sich wie „Die Kisten stehen nicht mehr an der Wachraumtür und der Posten der Wache ist jetzt zum Hintereingang ausgerichtet“. Das kann ein Designer tatsächlich prüfen, bevor es übernommen wird. Bei mehreren Agenten lohnt es sich, das nach Agenten zu gruppieren und jeden Edit zu markieren, der das Zeug von jemand anderem angefasst hat, denn genau das sind die Edits, die zwei Räume weiter etwas kaputtmachen.

Nichts davon ist bisher gebaut, abgesehen von dem Teil, der beim Erstellen dieses Beitrags versehentlich passiert ist.

## Es läuft, aber skaliert es auch?

Die Runtime-Schicht und die Checks haben damals wirklich gearbeitet. Im Rest dieses Kapitels geht es darum, wie ich an die Skalierung herangehen würde, und davon habe ich noch nichts ausprobiert.

### Mehr als eine Engine

Unter den abstrakten Aktionen liegt eine dünne Runtime-Schicht. `attach(roof, walls.top)` weiß nicht, in welcher Engine es läuft; die Schicht mappt das auf Unity, Godot oder Unreal. Die Idee war, alle drei mit Modulen für die trivialen Aufgaben abzudecken, und für alles Granularere sollte das Modell weiterhin engine-spezifischen Code schreiben.

**[FIGURE adapters: ein attach-Aufruf fächert sich auf Unity, Godot und Unreal auf]**

### Mehr Objekte

Die meisten Paare aus Kapitel 3 sind zwei Dinge an entgegengesetzten Enden des Levels, die nie eine Rolle füreinander spielen werden, und nur die jeweils nächsten Nachbarn eines Objekts zu behalten, macht unten den Unterschied aus.

**[FIGURE scaling: Zu berechnende Relationen bei wachsender Szene: jedes Paar im Vergleich zu nur den nächsten Nachbarn]**

Pro Edit sollte der Aufwand von der Größe der Änderung abhängen, nicht von der Größe des Levels. Der lokale Re-Check aus Kapitel 3 macht das bereits für die räumlichen Prüfungen, und das Verfolgen der Verbindungen der Interaction Map würde dasselbe für die Logik tun.

### Checks, die kein Modell brauchen

Ein Großteil der Kostenersparnis kam daher, Checks aus den Modellen herauszuholen. Sich selbst überlassen prüft ein Agent seine Arbeit, indem er Nodes zurückliest oder einen Screenshot macht und ihn anschaut, und das kostet jedes Mal Tokens. Eine deterministische Funktion, die denselben Check durchführt, ist dagegen praktisch kostenlos und liefert bei jedem Durchlauf dasselbe Ergebnis. Die räumlichen Checks funktionieren alle so. Überlappung, Abstützung und in welche Richtung das Sofa zeigt, sind jeweils nur ein paar Zeilen gegen die Collider der Engine.

Generiertes C# lief über [Roslyn](https://github.com/dotnet/roslyn), die .NET-Compiler-Plattform, bevor es auch nur in die Nähe von Unity kam. Anfangs habe ich es für Compile-Checks genutzt und später Analyzer-Regeln und Checks auf API-Fehlbenutzung hinzugefügt, alles ohne dafür eine Unity-Instanz laufen zu lassen.

**[FIGURE check-costs: Wo welcher Check läuft: Modell-Aufrufe gegenüber deterministischen Checks und was die einzelnen kosten]**

Ein deterministischer Check braucht allerdings immer noch die Engine für die Antwort, und Engines lassen sich nicht gerade billig starten. Godot läuft headless und ist in wenigen Sekunden da, während Unity im Batch-Modus bei einem echten Projekt deutlich länger braucht (ein Grund, warum das C# über Roslyn lief). Für alles, was die Engine wirklich braucht, würde ich einen warmen Prozess pro Agent vorhalten und vor jedem Test-Edit einen Snapshot der Szene machen, damit ein fehlgeschlagener Versuch im Speicher zurückgerollt wird, anstatt das Level von der Festplatte neu zu laden.

### Ein ganzes Spiel

Ein echtes Spiel besteht aus vielen Levels, und eine Open World ist ein einziges riesiges Level, das nie komplett auf einmal in den Speicher passt. Engines regeln das beim Laden bereits: Unreals [World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine) zerlegt die Welt in ein Raster aus Zellen, die entfernungsabhängig gestreamt werden, und Unity-Spiele laden Szenen additiv. Ich würde die Sicht des Agenten denselben Chunks folgen lassen. Der Chunk, der gerade bearbeitet wird, ist hot und wird vollständig eingelesen, seine Nachbarn erhalten eine Zusammenfassung und alles andere ist jeweils nur eine Zeile.

Die Interaction Map macht das sicher, da vieles von dem, worauf es ankommt, Chunk-Grenzen überschreitet. Ein Schlüssel, der in einem Level aufgesammelt wird, öffnet eine Tür in einem anderen, und ein von einem Boss gesetztes Flag entscheidet darüber, was ein NPC drei Levels später sagt. Diese Verbindungen werden in der Zusammenfassung jedes Levels festgehalten (dieses Level setzt `boss_done`, jenes liest es). So kann ein Check wie „jede Tür hat einen Schlüssel, den man vor ihr erreichen kann“ über das gesamte Spiel laufen, ohne auch nur einen Teil davon zu laden.

### Was es bei dieser Größe kostet

Die Kosten pro akzeptierter Platzierung aus Kapitel 4 sind immer noch die entscheidende Zahl, nur eben aufsummiert über Tausende von Edits statt einer Handvoll. Der Kontext pro Edit sollte bei wachsendem Level grob gleich bleiben, da das Modell immer nur den aktiven Teil liest. Aber die Zahl der Edits wächst mit dem Level, und genauso der Anteil der Edits, die etwas anfassen, an dem eine Menge dranhängt. Die Kosten für ein ganzes Level hängen also letztlich davon ab, wie viele Versuche jeder Edit braucht und wie viel von der Map jeder Edit mit hineinzieht. Das habe ich nicht gemessen, und es wäre das Erste, wofür ich eine Zahl haben wollen würde.

Alles, was ich tatsächlich ausgeführt habe, sind allerdings immer noch Levels, die man an einem Nachmittag zusammenschustern könnte. Wie weit Agenten bei Projekten im Indie-Studio-Maßstab oder AAA auf sich allein gestellt kommen, ist eine ganz eigene Frage. Und genau darum geht es im nächsten Beitrag, _How far can agents take a game?_, der bald kommt.

## Offene Probleme

### Die anderen 2 %

Ich vermute, dass die meisten der 2 % an Platzierungen, die immer noch fehlschlagen, darauf zurückzuführen sind, wie Objekte interagieren, sobald sich etwas bewegt: Dinge, die an sich gut platziert sind, aber clippen, sobald etwas dagegenstößt; Stapel, die stabil aussehen und umfallen; eine Tür, die in ein Regal schwingt. Ein Agent kann zwar auf Play drücken und nach so etwas Ausschau halten, aber er muss wissen, wo er ansetzen soll, und er zahlt jedes Mal für einen Durchlauf.

Ein Teil davon lässt sich billig beheben, da die Physics Engine bereits weiß, wann Collider überlappen, und sich für Clipping stärker auf sie zu stützen, bedeutet im Grunde nur, sie danach zu fragen. Ein Collider, der nicht zu seinem Mesh passt, ist ähnlich billig zu lösen: Man vergleicht einfach die beiden Formen im Code (so wurden die 18 % in Kapitel 4 gemessen).

Die Relationen sind eine gute Beschreibung eines Levels, bevor sich etwas bewegt, und sobald sich etwas bewegt, kann die Engine das exakt simulieren, die Physik headless schrittweise durchrechnen und berichten, was passiert ist. Der Checker in Kapitel 4 macht das bereits für Sprünge: Er probiert jeden einzelnen mit dem echten Controller des Spielers aus. Der nächste Schritt, den ich machen würde, wäre also, sich noch stärker auf Simulation als Check zu stützen: Stapeln ein paar Sekunden Physik zu geben und die Türen tatsächlich aufzuschwingen, bevor man zu einem trainierten Modell für dieselbe Physik greift.

Ein World Model könnte für das Screening aber trotzdem nützlich sein. Wenn es zu viele Platzierungskandidaten gibt, um jeden einzelnen zu simulieren, könnte ein trainiertes Modell zuerst die offensichtlich schlechten aussortieren, und die Engine prüft dann den Rest.

**[FIGURE world-model: Die Engine antwortet, nachdem man ein Setup ausgewählt hat; ein World Model prognostiziert, bevor man auswählt]**

VLAs (Vision-Language-Action-Modelle) sind der andere Kandidat, für Aufgaben, die einen Look-Act-Look-again-Loop brauchen. Ein Agent mit Screenshots macht bereits eine langsame Version davon, und jedes Hinsehen kostet ihn ein vollständiges Bild und einen Model-Turn. VLAs sind genau für diese Schleife gebaut, aber sie sind größtenteils auf Roboter-Demonstrationen trainiert; ein solches Modell auf Editor-Aktionen anzusetzen, wäre also ein eigenes Forschungsprojekt für sich. So oder so ist das etwas, das ich im A/B-Test gegen ein Frontier-Modell allein antreten lassen würde, was vielleicht schon völlig ausreicht.

### Die Teile generieren

Die Stelle, an der ich aktuell tatsächlich ein trainiertes Modell einsetzen würde, ist das Erstellen des Zeugs, das platziert wird. Meshy und Tripo veröffentlichen beide Forschungsergebnisse: [Meshy T2](https://arxiv.org/abs/2607.28675) verwandelt ein Bild in einem Median von 6 Sekunden und mit vorgegebenem Vertex-Budget in ein Mesh, und Tripos [OmniPart](https://arxiv.org/abs/2507.06165) generiert ein Objekt als separate, bearbeitbare Teile. Eines davon einzubinden ist im Grunde nur eine Frage davon, dass der Agent nach einem Asset fragt, statt eines aus einem Pack auszuwählen.

Ein generiertes Mesh kommt mit dem Pivot, der Skalierung und der Forward-Achse daher, die der Generator ihm mitgegeben hat, und ohne Collider oder Sockets. Bevor es also irgendwohin gelangt, braucht es einen deterministischen Durchlauf: den Pivot an die Basis setzen, es auf das skalieren, was der Solver verlangt hat, einen Collider bauen (eine konvexe Zerlegung wie [CoACD](https://github.com/SarahWeiii/CoACD) erledigt das), seine Sockets bestimmen und es dann durch dieselben Checks wie alles andere schicken.

Das meiste, was heutzutage als World Model bezeichnet wird, gibt Videos aus. [Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/) und Microsofts [Muse](https://www.nature.com/articles/s41586-025-08600-3) generieren Frames, keine Objekte, die man in einem Editor öffnen kann. World Labs' [Marble](https://docs.worldlabs.ai/marble/export/mesh) kommt dem noch am nächsten, da es ein vereinfachtes Collider-Mesh für Physik und ein texturiertes Mesh exportiert, auch wenn die eigene Dokumentation warnt, dass man mit Löchern und schwebenden Fragmenten im Mesh rechnen muss. Sobald World Models allerdings kohärenter werden, halte ich einen brauchbaren Mittelweg für denkbar: Man lässt eines davon eine Video-Tour durch eine Szene aus jedem Winkel generieren, ganz im Stil von MTV Cribs, und übergibt das an ein Zwischenmodell, das die Mesh-Generierung übernimmt und was auch immer die Engine sonst noch braucht. Der Export von Marble ist bereits eine grobe Version davon.

### JIT-Steering

Der Teil, zu dem ich nicht mehr gekommen bin, war das Steuern des Modells während der Arbeit. Es läuft im Wesentlichen darauf hinaus, Checkpoints im Agent-Loop zu setzen und ihm neue Anweisungen zuzustecken, während er noch läuft, statt darauf zu warten, dass er fertig wird, und ihn erst danach zu korrigieren. Ein längerer Edit kann schon auf halber Strecke schiefgehen, und die Engine verfügt meist schon lange über diese Information, bevor das Modell überhaupt danach sucht. Wenn eine Kiste, die es gerade platziert hat, in der Luft schwebt oder in eine Wand clippt, steht das in den Relationen, sobald sie landet, und ein Checkpoint kann das direkt zurückmelden, bevor das Modell die nächsten fünf Dinge darauf baut.

### Die Szene direkt lesen

Statt der Relationen-Ansicht könnte man ein Modell trainieren, das den Szenenstatus direkt liest. Die Idee war, den Szenenstatus in kompakte Bitsequenzen zu packen: ein erster Bitblock für den Status (Zustandsvektoren, Flags usw.), dann Chunks von jeweils ein paar Bits, die die Zahlen für bestimmte Zustände kodieren. Das lässt sich deterministisch in JSON und zurück konvertieren, sodass die Engine-Seite kaum etwas tun muss, und ein Qwen-Modell würde darauf feinabgestimmt, die Bits statt des JSON zu lesen. Bis zum Fine-Tuning bin ich allerdings nie gekommen, das ist also alles noch reine Idee.

Dafür gibt es Präzedenzfälle: [SpatialLM](https://arxiv.org/abs/2506.07491) liest Punktwolken über einen Encoder ein und gibt strukturierte Layouts aus, und [GraphToken](https://arxiv.org/abs/2402.05862) trainiert Graph-Encodings, die ein Sprachmodell lesen lernt. Eine Liste von Zahlen in einen Prompt zu pasten, trainiert diese Verknüpfung nicht, und genau das wäre der Teil, den das Fine-Tuning übernimmt.

Ob das tatsächlich etwas spart, hängt allerdings von der Tokenisierung ab. Qwens Tokenizer zerlegt Zahlen in einzelne Ziffern, sodass ein als Nullen und Einsen ausgeschriebener 32-Bit-Float genau 32 Tokens kostet, während "3.14159" 7 kostet. Für eine kleine Szene (10 Objekte, jeweils mit Position, Rotation und Geschwindigkeit, also 100 Floats) sind das 811 Tokens als JSON, 704 als reine Zahlen und etwa 3.300 als Bits. Als Text ausgeschrieben kosten die Bits also etwa viermal so viel wie das JSON. Die Chunks müssten also als eigene Tokens eingehen, einer pro Chunk statt einer pro Bit, und ein Chunk aus ein paar Bits ist ohnehin viel kleiner als ein ganzer Float.

**[FIGURE token-count: Tokens für denselben Szenenstatus als JSON, als Ziffern und als Bits, gezählt mit dem Qwen-Tokenizer]**

Mit einem solchen Mapping, aufgezeichnet über etwa 500 Playthrough-Sessions, ein paar hundert Spielstunden, könnte man Qwen auch darauf trainieren, den nächsten Zustand genauso vorherzusagen, wie es das nächste Token vorhersagt, wobei jeder Schritt eine dieser Bitsequenzen ist. Das ist ein World Model, das Engine-Zustand statt Video ausgibt, und da die Bits direkt zu JSON dekodiert werden, kann alles, was es vorhersagt, in die Engine wandern und wie alles andere geprüft werden. Das Nächste, was ich dazu kenne, ist [Wang et al.](https://arxiv.org/abs/2406.06485): Sie ließen LLMs den nächsten Zustand von Textspielen vorhersagen, die als JSON ausgeschrieben waren, und GPT-4 erreichte maximal 59,9 % bei Übergängen, bei denen sich tatsächlich etwas änderte (allerdings ohne entsprechendes Training). Ich habe nichts davon selbst ausprobiert, wollte es aber mal irgendwo aufgeschrieben haben.

Das meiste, worin das Modell hier schlecht war, musste eigentlich gar nicht seine Aufgabe sein. Die Engine übergibt ihm die Szene als Relationen und der Solver behält die Zahlen, sodass für das Modell nur übrig bleibt herauszufinden, was der Mensch will, und dafür braucht es am anderen Ende immer noch einen echten Menschen. Es gibt hier eine Menge, zu dem ich nicht mehr gekommen bin (Interaction Maps, JIT-Steering, die Spezialistenmodelle, die Bits), also seht die zweite Hälfte einfach als Liste von Dingen, die ich als Nächstes ausprobieren würde :)

~ A.
