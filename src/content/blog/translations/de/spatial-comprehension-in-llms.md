---
title: "Hängt alles zusammen"
date: 2026-11-29
tags: [ai, llms, game-dev, spatial-reasoning, architecture]
toc: true
description: "Räumliches Verständnis bei LLMs und was ein Agent braucht, um ein Game-Level zu bearbeiten, ohne den Rest zu zerschießen."
pixel: thinking
---

Dieses Jahr habe ich eine ganze Weile über verschiedene Modalitäten nachgedacht und darüber, wie verlustbehaftet Sprache eigentlich ist, um Dinge zu beschreiben. Das hat mich in ein paar Kaninchenbaue geführt, und einer davon war das räumliche Verständnis bei LLMs. Eine der einfachsten Möglichkeiten, daran zu arbeiten und Zeug auszuprobieren, ist, LLMs Spiele bauen zu lassen :)

Nehmen wir ein Beispiel: Sagen wir, du bittest Claude oder Codex oder Clau-was-auch-immer um ein hübsches Haus auf einem Hügel. Das Modell könnte (a) einfach ein bestehendes Asset nehmen, oder (b) selbst ein Haus-Asset zusammenbauen, was an sich schon ein verdammter Krampf ist. Das Modell muss herausfinden, wo die Wände hinkommen, wie weit auseinander, welche Maße, wie groß der Hügel ist, wo das Dach sitzt, ob das Haus schief steht, wo die Fenster in den Wänden sitzen würden und noch so, so viel mehr. Beim ersten Teil davon sind Modelle gut: herausfinden, was du willst. Beim zweiten sind sie überraschend schlecht (entweder ungenau oder _extrem_ ineffizient, wenn nicht beides).

Stell dir vor, du wirfst `godot` an, gibst einem Modell grundlegenden Zugriff auf die Engine für räumliche Bearbeitungen und lässt es dir ein einfaches Haus bauen. Was dabei herauskommen kann, ist ein einziges Chaos: Das Dach ist schief, die Wände treffen sich an den Kanten nicht und eins der Fenster schwebt einfach außerhalb der verdammten Wand lol. (Das Haus ist frei erfunden, aber der Kram, auf den ich ständig gestoßen bin, war genau dieselbe Art von Problemen: Prefab-Teile, die nicht bündig waren, und Terrain in der falschen Größe.) Und der Entwickler in mir wollte sich nicht damit zufriedengeben, das einfach als Modell-Limitierung abzustempeln und Feierabend zu machen. Ne, scheiß drauf.

Wenn man das letzte Jahr damit verbracht hat, Modellen beim Schreiben von funktionierendem Code zuzusehen, ist das etwas verwirrend. Ich meine, wie zur Hölle kann ein Modell, das in den richtigen Händen eine _sehr_ schicke React-App bauen kann, die Objektplatzierung in einer Szene nicht checken? Sind diese beiden Aufgaben nicht im Grunde relativ ähnlich? Man nimmt schnell an, dass ein besserer Prompt oder ein besseres Modell das Problem lösen würde. Ein besseres Modell löst tatsächlich einen Teil davon, und bei einer kleinen Szene schafft es das auch alleine, nur eben langsam und zum mehrfachen Preis. Aber ich glaube nicht, dass das noch funktioniert, sobald die Level größer werden.

Es stellt sich heraus, dass eine _Menge_ Komponenten in Testumgebungen und Modell-Tools geflossen sind, die es LLMs überhaupt erst ermöglicht haben, im Webdesign besser (und effizienter) zu werden.

## Objekte in 3D-Szenen platzieren

**[FIGURE valid-broken: the broken house (a mock-up) next to the scene file lines for its roof, which load without a single error]**

Reiner Code ist einfach nur Text, und im traditionellen Softwarebereich sind wir im Umgang damit schon verdammt weit gekommen: Wenn ein Modell etwas Kaputtes schreibt, macht man einfach einen Compile-Check oder einen Unit-Test. Wenn es rot wird oder die Seite nicht rendert, ist das ein Fehler, und das Modell bekommt einen neuen Versuch mit der Fehlermeldung direkt vor der Nase. Ein Großteil dessen, was Coding-Agenten zum Laufen bringt, ist genau diese Schleife. (Ich vereinfache hier natürlich maßlos.)

Eine der besseren Methoden, wie wir Testing in Code definiert haben, sind _verhaltensdefinierende_ Tests. Sprich: Ein Agent schreibt blind Tests auf Basis des _beabsichtigten_ Verhaltens des Codes, und ein anderer Agent schreibt dann den eigentlichen Code.

Räumliche Platzierung ist nicht ganz so simpel, außer man baut das System gezielt darauf aus. Klar kann man ein paar Checks mit World-/Relative-Positionen und States und so weiter machen, aber anders als bei Code ist bei einer Szene mehr als nur eine einzige Modalität im Spiel.

Eine Kiste kann fehlerhaft sein, weil sie halb in einer Wand steckt, was man in der Geometrie sieht; oder weil sie schwebt oder durch den Boden fällt, sobald das Spiel läuft, was man erst in der Physik sieht. Eine Plattform kann in beiden Punkten völlig in Ordnung sein und trotzdem außerhalb der Reichweite des Spielers liegen, was man erst merkt, wenn man den Sprung gegen den tatsächlichen Controller testet. Und ein Sofa kann all diese Tests bestehen und trotzdem mit der Vorderseite zur Wand stehen.

Ein schiefes Dach ist immer noch eine gültige Transform-Komponente, also gibt es beim Kompilieren keinerlei Fehler und die Szenendatei sieht für das Modell größtenteils okay aus. Natürlich kann der Agent einen Screenshot der Szene selbst machen und wird dann wahrscheinlich seinen Fehler bemerken und versuchen, ihn zu korrigieren, aber das ist reaktive Entwicklung. Wir wollen, dass Agenten proaktiver sind und den beabsichtigten Endzustand so eindeutig und direkt wie möglich definieren können, damit Checks und Korrekturen so effizient wie möglich, wenn nicht gar komplett deterministisch ablaufen.

Natürlich denkt sich jetzt vielleicht der eine oder andere von euch: „_Klingt halt nach einem Skill Issue_“. Und da habt ihr teilweise recht, aber vergesst nicht, dass ich hier stark vereinfachte Beispiele verwendet habe. Sobald man diese Probleme auf eine echte, komplexe Szene hochskaliert, wird es extrem ineffizient, ineffektiv und verdammt teuer, das Modell alles prüfen und jedes winzige Detail durchiterieren zu lassen.

**[FIGURE two-loops: what each side hears back: code gets editor diagnostics and failing tests that name the problem, placement gets a valid save, a clean run and only a screenshot if the agent asks]**

Die Verhaltenstests von vorhin lassen sich auch nicht eins zu eins übertragen. Bei einem Login kann ein Test einfach den Statuscode und das Session-Cookie aus der Response auslesen und fertig. „Der Spieler darf in diesem Raum nicht steckenbleiben“ steht aber nirgendwo in der Szene geschrieben. Es hängt von jedem Vorsprung ab, den er mit seiner tatsächlichen Sprunghöhe erreichen kann, davon, ob eine Kiste in genau die Ecke geschoben werden kann, die er zum Klettern braucht, und ob sich eine Tür hinter ihm schließen kann, bevor der Hebel in Reichweite ist. Irgendwas muss das aus der Geometrie, der Physik und dem Controller herleiten, bevor es überhaupt etwas zu testen gibt.

## Probleme

Für ein Haus oder ein Wohnzimmer kriegt das ein gutes Modell mit genug Zugriff auf die Engine heutzutage von alleine hin (mehr dazu in Kapitel 4), aber das ist eher ein Engine-Tutorial als ein Spiel. Ein echtes Level hat Hunderte von Objekten, von denen jedes _irgendeine_ Funktion hat, und das meiste, was schiefgeht, entsteht daraus, wie sie sich gegenseitig beeinflussen.

### Den Prompt vollstopfen?

Die meisten Vibecoder würden dem Modell wahrscheinlich einfach ein wildes Durcheinander aus grundlegenden Datenpunkten hinwerfen, wie den Scene Tree, Positionsvektoren, Objektrotation und Skalierung, indem sie ihm freien Zugriff auf die gesamte Engine geben. Das kann gut funktionieren, wenn man das Denken auf das Modell abwälzt und einfach nur Tokenmaxxen will. Aber in einer Szene passiert _wesentlich_ mehr: Da gibt es Meshes, Collider, Trigger-Volumes, Physik-Einstellungen, Materialien, Skripte, die bestimmen, was passiert, wenn sich zwei Dinge berühren, manchmal auch Sound. Und vieles davon hat nur eine Bedeutung im Verhältnis zu anderem Zeug: Das Dach sitzt _auf_ den Wänden, die Druckplatte öffnet _diese_ Tür, so eine ganze Kette von „_Wenn das, dann das_“.

Es ist außerdem kreuz und quer verteilt. In Godot ist eine Kiste eine Node in der Szenendatei mit einem Transform, ihr Mesh ist eine Child-Node, ihre Collision-Shape ist eine weitere Child-Node mit eigener Form und eigenem Offset, und was auch immer sie tatsächlich etwas tun lässt, liegt in einem Skript ganz woanders. Jeder Teil davon wird also separat beschrieben, in einem anderen Kontext, und reiner Text ist ohnehin eine ziemlich schlechte Art, das meiste davon darzustellen. Egal wie schlau ein Modell wird, es wird nicht magisch kapieren, was zur Hölle in der Physik-Engine abgeht, wenn es abseits von Screenshots keinen guten Zugriff auf die Szene hat.

**[FIGURE object-facts: where one object's facts live: transform in the scene file, collider in a component, behaviour in a script]**

Und klar, ein Agent mit vollem Zugriff auf die Engine _kann_ die Collision-Shape öffnen und das Skript der Druckplatte lesen, und in einer Szene mit einem Dutzend Nodes ist das auch keine große Sache. Aber stell dir vor, du bearbeitest einen Raum in so etwas wie Hollow Knight: Da gibt es eine Wand, die man einreißen kann, um zu einem Geheimnis zu gelangen, Gegner, die dich jagen, sobald du in Reichweite bist, ein Gitter, das sich während eines Bosskampfs schließt, einen Hebel, der Plattformen woanders spawnt, und Kamera-Grenzen, die bestimmen, was der Spieler überhaupt sieht. Pack eine einzige Plattform in diesen Raum, und sie könnte dafür sorgen, dass der Spieler das Gitter überspringt, mitten im Aggro-Bereich eines Gegners landet oder das Geheimnis viel früher entdeckt als geplant. Nichts davon steht an der Plattform selbst; es steckt in den Skripten und Progression-Flags anderer Objekte, manchmal sogar in anderen Räumen.

Selbst ein einzelnes Objekt besteht aus drei Formen (dem Mesh, dem Collider und dem Trigger), und nur eine einzige davon ist auf einem Screenshot zu sehen.

**[FIGURE plate-layers: the crate on the plate, with the mesh, collider and trigger as layers you can toggle]**

Und wenn der Agent dann doch nachforscht, muss er beim nächsten Edit alles noch mal machen: die Nodes öffnen, die Child Shapes und die Scripts, und dieselben Fakten wieder von vorn ermitteln. In einem Level mit ein paar Hundert dieser Objekte gehen dabei jede Menge Tokens dafür drauf, Dinge neu zu entdecken, die sich gar nicht geändert haben (daher das Tokenmaxxing).

Manches davon steht allerdings in überhaupt keiner Datei. Wenn die Tür fünf Sekunden lang offen bleibt, nachdem das letzte Mal etwas auf die Platte getreten ist, können zwei Durchläufe mit exakt denselben Objekten an exakt denselben Stellen dazu führen, dass die Tür in unterschiedlichen Zuständen ist, und das sieht man nur, wenn man das Spiel laufen lässt und genau im richtigen Moment hinschaut. Unity feuert außerdem kein Exit-Event ab, wenn ein Collider zerstört oder deaktiviert wird, während er sich in einem Trigger befindet (steht direkt in [den Docs](https://docs.unity3d.com/6000.0/Documentation/ScriptReference/Collider.OnTriggerExit.html)). Wenn also die Kiste auf der Platte zerstört wird, bleibt eine ganz naiv programmierte Platte einfach für immer gedrückt.

Screenshots retten einen hier auch nicht wirklich. Godot kann Collision Shapes zeichnen, während das Spiel läuft (`Debug → Visible Collision Shapes`), aber der Agent muss erst mal wissen, dass er das anschalten muss. Und selbst dann verrät einem eine geschlossene Tür im Bild nicht, ob die Regel fehlgeschlagen ist, ob die Kiste nicht die Art von Objekt ist, die die Platte zählt, oder ob die Tür sich einfach noch bewegt. All das steckt in jeweils unterschiedlichen Daten (dem Rendering, einem Physics-Sample, dem Behaviour-Trace, manchmal sogar dem Sound des Türmotors). Um auch nur einen einzelnen Moment eines Spiels vernünftig zu beschreiben, braucht man quasi alles davon zeitlich synchronisiert.

**[FIGURE tps-level: Godot's TPS Demo level in the editor, collision shapes and gizmos drawn over a room built from hundreds of nodes]**

### Die Mathe aufsetzen

Arithmetik an sich ist für diese Modelle trivial: Man gibt ihnen einfach eine Python-Runtime und sie addieren Floats genauso gut wie alles andere. Der schwierige Teil ist, auszuwählen, welche Zahlen in die Summe gehören, was bedeutet, zu wissen, was sie für ein bestimmtes Objekt _bedeuten_, etwa wie groß es ist, wo seine Kanten liegen oder welche Seite seine Oberseite ist.

Sagen wir, du willst ein Dach auf vier Wände setzen. Du brauchst die Positionen und Höhen der Wände, welche Seite einer Wand als Oberseite gilt, die eigene Größe des Dachs, wo sein Pivot liegt, vielleicht eine Rotation, und welche Richtung in der jeweiligen Engine überhaupt oben ist. Und letzteres ist nicht mal überall gleich: In Godot und Unity ist $+y$ oben, in Unreal ist $+z$ oben (und in Zentimetern), und Godot nennt $-z$ vorwärts, während Unity $+z$ als vorwärts bezeichnet. Godots primitive Meshes sind außerdem um ihren Ursprung zentriert. Wenn man also eine Box auf dem Boden haben will, muss man sie um die halbe Höhe anheben, sonst versinkt ein Dach, das auf Wandhöhe platziert wird, einfach zur Hälfte in den Wänden, lol.

Python rechnet das alles brav und exakt zusammen. Wenn das Modell allerdings annimmt, dass der Pivot in der Mitte liegt, obwohl er eigentlich an einer Ecke ist, liegt das Dach jedes einzelne Mal um denselben Betrag daneben, und rein rechnerisch stimmt die Mathe trotzdem :)

Klar hätte der Agent das Mesh öffnen und nachsehen können, wo der Pivot wirklich liegt, aber ein falscher Rateversuch wirft keinen Fehler, also hat er keinen Grund nachzuschauen. Und ein echtes Level holt sich Props aus diversen Asset Packs, jedes mit eigenen Pivots, eigener Skalierung (Zentimeter oder Meter) und eigener Vorstellung davon, wo vorne ist, der Agent muss das also für jedes einzelne Prop im Level auseinanderhalten.

**[FIGURE pivot-sum: the same sum with the pivot assumed in the centre and actually at a corner]**

Man könnte meinen, dass strukturierte Daten das Problem lösen würden, aber von alleine tut es das eigentlich nicht. [FloorplanQA](https://arxiv.org/abs/2507.07644) hat 15 Modellen Innenraum-Grundrisse als JSON übergeben, Text rein und Text raus, keine Tools. Distanzen und Winkel waren bei einfachen Layouts in Ordnung, fielen bei realistischen aber auf 35–60 % ab, und planungsartige Aufgaben wie das Finden von freiem Platz oder des kürzesten Pfads landeten irgendwo zwischen 5 und 45 %. Als sie GPT-4.1 einen Python-Interpreter gaben, sprangen die Distanzen von 56 % auf 99 %, aber kürzeste Pfade und Box-Fitting wurden tatsächlich _schlechter_. Und das, obwohl der gesamte Grundriss als sauberes JSON übergeben wurde, während ein Agent in einer Engine diese Zahlen erst mal selbst ausgraben muss.

### Menschen sind vage

Niemand sagt einem Level-Editor, er soll einen Stuhl um 0,35 Einheiten entlang $+x$ verschieben, lol. Die Leute sagen "ein Stück nach rechts" oder "neben das Fenster" oder "weiter weg von der Wand".

"Ein Stück nach rechts" sagt nicht, wessen Rechts gemeint ist (das der Kamera, das des Stuhls selbst oder das der Welt), auch wenn Leute in einem Editor fast immer rechts auf ihrem Bildschirm meinen. "Ein Stück" ist auch keine Distanz; für eine Tasse und für ein Gebäude ist das völlig unterschiedlich, also muss es mit irgendetwas skalieren, etwa mit der Objektgröße oder dem Abstand zum Nachbarn. Und oft schwingt da auch ein Ziel mit: "Ein Stück nach rechts" meint eigentlich "bis es auf einer Linie mit dem Fenster ist", ohne das Fenster überhaupt zu erwähnen.

**[FIGURE frames: "a bit to the right" drawn in the camera's, the chair's and the world's frame]**

Das herauszufinden ist die Aufgabe des Modells, und Modelle sind gut darin, weil es um Sprache und Kontext geht. Ein gutes Modell kann "richte es am Fenster aus" auch in eine Koordinate umwandeln, es dauert nur eine Weile (beim Rerun in Kapitel 4 hat Opus jedes vage Follow-up über ein generisches Engine-MCP richtig hinbekommen, bei etwa der 3,6-fachen Zeit). Die vagen Anfragen, die in einem echten Spiel wirklich wehtun, sind eher sowas wie "dieser Raum fühlt sich leer an" oder "der Sprung vor dem Boss ist zu frustrierend", wo das Gemeinte ein ganzer Gameplay-Abschnitt ist, ein Haufen Objekte und wie sie zusammenwirken.

## Designansätze

In all diesen drei Fällen rät das Modell entweder (was die anderen Objekte tun, welche Zahlen in die Summe gehören, wie viel "ein Stück" ist) oder es arbeitet es sauber aus und verbrät dabei Unmengen an Tokens, und je größer das Level wird, desto schlimmer wird beides. Mein Designansatz hält das Modell deshalb einfach komplett aus der Geometrie raus. Die Regel in meinen Notizen lautete "generate by constraint, describe by relation, verify by invariant", und der Großteil des Systems ergibt sich daraus. Vielleicht habe ich es ein wenig overengineered (ein Agent mit vollem Engine-Zugriff und einer Python-Runtime kommt oft auch von allein ans Ziel), aber er braucht ewig, und für Ergebnisse, auf die man sich wirklich verlassen kann, war das ziemlich wichtig.

**[FIGURE pipeline: the pipeline: voxel map, relations, model, abstract actions, solver, checks, and the loop back]**

Die Voxel-Map, die Relationen und die abstrakten Actions wurden definitiv gebaut; die Spezialmodelle und die Skalierungsideen weiter unten hingegen nicht.

### Was das Modell sieht

Unter all dem liegt eine Voxel-Map der Szene, generiert aus den Collidern und Meshes. Das Modell bekommt davon nichts zu sehen; sie ist da, damit Code räumliche Fragen exakt beantworten kann (was berührt was, was stützt was ab, was ist worin enthalten, passt das Ding hierhin), ohne dass ein Modell irgendetwas davon erraten muss.

Ausgehend von dieser Map wird jedes Objekt, an dem das Modell gerade arbeitet, über Relationen statt Koordinaten beschrieben: Das Dach ist also `on` den Wänden, der Stuhl ist `near` dem Fenster und `facing` den Tisch, und die Tür ist irgendwo hinter dem Stuhl etwa zwei Meter entfernt. Richtungen und Distanzen werden in Begriffe eingeordnet, die ein Mensch tatsächlich benutzen würde, und sie werden aus der Perspektive des Objekts selbst gemessen, wodurch "die Tür ist hinter mir" für das Modell überhaupt erst Sinn ergibt.

Für einen Stuhl sieht das, was das Modell liest, ungefähr so aus:

```text
chair_03   living_room/W-wall, by window_01
  on       floor
  facing   table_01
  near     window_01 (close), sofa_01 (medium)
  around   ahead: table_01 1-2m · left: window_01 <1m · behind: door_02 2-3m
```

Die erste Zeile ist die Adresse des Stuhls im Level und der Rest ist seine Nachbarschaft, wobei jede Richtung relativ zur Blickrichtung des Stuhls gemessen wird. Statt die gesamte Szene in seinen Prompt gestopft zu bekommen, fragt das Modell dies per Tool Call an, wann immer es das braucht. Das ist im Grunde das Graben aus Kapitel 2, einmal per Code erledigt und aktuell gehalten.

Das Modell bekam auch die Pose der Kamera übergeben, da „ein Stück nach rechts“ meistens rechts auf dem Bildschirm bedeutet. So konnte es eine Richtung entweder aus Sicht des Objekts oder aus Sicht der Kamera interpretieren, je nachdem, was mit der Anfrage gemeint war.

Das alles zu berechnen wird bei großen Szenen allerdings teuer. Eine Relation ist ein Fakt über zwei Objekte, für $n$ Objekte gibt es also

$$
\binom{n}{2} = \frac{n(n-1)}{2}
$$

mögliche Paare, was bei einer Szene mit 100 Objekten etwa 5.000 sind und bei 1.000 Objekten etwa 500.000. Und in einem großen Level mit viel Trubel müssen sie jedes Mal neu berechnet werden, wenn sich etwas ändert. Das effizient umzusetzen ist der Teil, zu dem ich nicht mehr gekommen bin, aber das wären die Ideen, mit denen ich anfangen würde:

- Ein einzelner Sparse Voxel Octree für die gesamte Szene statt eines Gitters pro Objekt, damit nichts doppelt gespeichert wird und eine Änderung nur die Zellen neu voxelisiert, die sie berührt hat.
- Relationen nur zu den $k$ nächsten Nachbarn eines Objekts und zu dem, was es stützt oder enthält, niemals für jedes Paar. So wächst die Anzahl wie $n \cdot k$ statt $n^2$, mit einem Filter, damit nur die wirklich relevanten im Prompt landen.
- Präzision, die mit der Entfernung abnimmt, ein bisschen wie die Render Distance in einem Spiel. Das gerade bearbeitete Objekt bekommt sein vollständiges Set an Relationen, seine Nachbarn erhalten eine Liste und die wichtigen Relationen, ein Raum weiter draußen bekommt eine gecachte Zusammenfassung, die nur neu berechnet wird, wenn sich darin etwas ändert, und darüber hinaus ist es nur noch eine Adresse wie `kitchen/NE-corner`.

**[FIGURE lod-rings: render-distance rings around the object being edited: full relations, neighbour list, room summary, address]**

Das Design veranschlagte rund 200 Tokens für das gerade bearbeitete Objekt, während das Reinstopfen der rohen Transforms einer gesamten Szene mit 100 Objekten in den Prompt in die Tausende geht, und jede Relation darin ist etwas, das Code überprüfen kann.

**[FIGURE relation-view: the same scene as raw transforms, next to the relation view the model reads]**

### Was das Modell tut

Das Modell gibt auch keine Koordinaten aus, sondern bekommt ein Set abstrakter Aktionen als Tools (Dinge wie `attach(roof, walls.top)`, `place_on(lamp, desk)` oder `align(chair, window.center)`), und ein Solver wandelt diese in exakte Positionen um. [Holodeck](https://arxiv.org/abs/2312.09067) kam 2023 mit GPT-4 für Raum-Layouts zur selben Aufteilung: Als das LLM Objektkoordinaten selbst schrieb, bewerteten Leute die Räume ungefähr genauso wie zufällig platzierte Objekte (0,36 gegenüber 0,37), hauptsächlich wegen Kollisionen und Dingen außerhalb der Wände. Als es stattdessen räumliche Constraints für einen Solver formulierte, erreichten die Räume einen Wert von 0,71.

Für das Dach funktioniert das, weil Prefabs Sockets mitbringen: Andockpunkte mit einer Position, einer Ausrichtung und einem Tag, der angibt, was dort andocken darf (die Oberkante einer Wand akzeptiert beispielsweise eine Dachkante). Wenn das Modell `attach(roof, walls.top)` sagt, lässt der Solver das Dach an diesen Sockets einrasten, und solange die Sockets stimmen, kann ein schiefes Dach gar nicht erst vorkommen. Im Grunde arbeiten Level-Designer ohnehin schon so: Sie nutzen Grid-Snapping, Align-Tools und modulare Kits mit Snap-Points viel häufiger, als dass sie Koordinaten per Hand eintippen.

Tears of the Kingdom macht für Spieler genau dasselbe. Mit Ultrahand schnappt man sich ein Brett oder einen Ventilator, hält ihn an etwas anderes heran, und das Spiel zeigt an, wo sie aneinanderhalten, und klebt sie dort zusammen. Niemand, der das spielt, gibt jemals eine Rotation per Zahl ein, und die Leute bauen trotzdem Autos, Flugzeuge und ein paar wirklich verfluchte Kriegsmaschinen, die tatsächlich funktionieren, weil das Spiel den präzisen Teil übernimmt und der Spieler nur sagt, was wohin soll.

**[FIGURE totk-ultrahand: Ultrahand in Tears of the Kingdom: a part held against another snaps and glues where the game says, and the finished build drives]**

Bei Größen funktioniert das genauso. Eines der Probleme, die ich früh gesehen habe, war Terrain, das die falsche Größe für das Zeug hatte, das darauf stehen sollte. Statt dass das Modell also eine Größe rät, wird der Container anhand dessen dimensioniert, was hineinpassen muss, so etwas wie `fit_contents(hill, house + spacing)`, und der Solver übernimmt die Rechnerei.

**[FIGURE sockets: a wall's top socket and the roof's edge socket snapping together]**

Wie abstrakt die Aktionen sind, spielt ebenfalls eine große Rolle. `set_position(x, y, z)` ist zu tief angesetzt, damit muss das Modell wieder direkt Koordinaten ausknobeln (auf dieser Stufe standen die generischen MCP-Durchläufe in Kapitel 4). `build_house()` ist zu hoch angesetzt, an dem Punkt hat man einen prozeduralen Generator geschrieben und das Modell wählt bloß noch aus, welchen es aufruft. `attach(roof, walls.top)` liegt genau dazwischen: Das Modell entscheidet immer noch, welches Dach auf welche Wände kommt, muss sich aber mit keinerlei Mathe herumschlagen.

**[FIGURE action-ladder: the action ladder: set_position too low, attach in the middle, build_house too high]**

Die Idee war, dass jede Änderung über eine dieser Aktionen läuft, auch wenn ein Agent mit Engine-Zugriff seine Tools natürlich immer umgehen kann (die generischen Durchläufe in Kapitel 4 taten genau das, als `add_node` sie im Stich ließ), also müssen die Aktionen tatsächlich der einfachere Weg sein. Im Re-Run waren sie das auch, und die abstrakten Durchläufe haben die Szenendatei nie direkt angefasst. Jede Art von Änderung bringt außerdem ihre eigenen Probleme mit sich. Bearbeiten verschiebt Dinge, die schon da sind, aber Löschen muss kaskadieren (nimm eine Wand weg und irgendetwas muss entscheiden, was mit dem Dach darauf und der Tür darin passiert). Im Entwurf wird `attach(roof, walls.top)` als Constraint gespeichert, sodass das Löschen der Wand bei den Checks als kaputte Referenz auftaucht statt als Dach, das mitten in der Luft schwebt.

Neues Zeug hinzuzufügen ist schwieriger, wenn die Szene bewegliche Teile hat, weil das neue Objekt deren Verhalten verändert, und das ist ein ziemlich kompliziertes Problem, für das es meines Wissens noch keine endgültige Lösung gibt. Was ich tun konnte, war, den Zustand von allem zu tracken, ihn dem Modell zu übergeben und zu schauen, was es daraus macht.

Es ist allerdings handhabbarer, als es klingt, weil ein Level während der Bearbeitung größtenteils stillsteht. Vieles davon bewegt sich, sobald das Spiel läuft, aber die meisten beweglichen Teile haben eine Startposition, sodass die Szene für das Modell quasi semi-deterministisch ist und der Großteil der Arbeit darin bestand, sie gut zu beschreiben. Der Türtimer und das fehlende Exit-Event aus Kapitel 2 liegen auf der anderen Seite dieser Linie, die tauchen erst auf, wenn das Spiel läuft.

Vage Anweisungen werden größtenteils über die Relationen abgewickelt. Wenn jemand sagt „ein Stück nach rechts“, hat das Modell bereits die Nachbarn des Stuhls mitsamt Richtungen und Abständen parat; es hat also einen Rahmen, einen Maßstab und eine Liste von Dingen, an denen der Stuhl ausgerichtet werden könnte, und wählt einfach eine Relation aus und lässt den Solver den Abstand berechnen. Aus „beweg den Stuhl ein Stück nach rechts“ mit einem Fenster auf dieser Seite wird dann `align(chair, window_01.center)` statt einem frei erfundenen 0.35.

Dieselben Prädikate tauchen auch bei jedem Schritt auf, das Modell liest also `on(roof, walls)`, fordert `place_on(roof, walls)` an, und danach bestätigt ein Check `supported(roof)`. Ein fehlgeschlagener Check geht direkt an den Agenten zurück, genau wie ein fehlschlagender Test. Das deckt allerdings nur Regeln ab, die auch tatsächlich jemand aufgeschrieben hat (der Platformer in Kapitel 4 zeigt, was passiert, wenn das niemand getan hat). Diese Checks laufen nur auf den Zellen in der Nähe einer Änderung und folgen dem, was was stützt, sodass das Verschieben eines Dachs nicht das gesamte Level neu prüft.

Ein neues Prädikat wird nur hinzugefügt, wenn es eine deterministische Funktion gibt, die es mit einer angegebenen Toleranz berechnet. Etwas wie „vollgestellt“ lässt sich nicht exakt berechnen, bleibt also ein gelernter Score, bis jemand es genau definiert (etwa Objektdichte pro Zelle), und so bleibt alles, worauf sich der Solver und die Checks stützen, exakt.

### Auf Dinge zeigen

Kein Modell trifft jede Platzierung auf Anhieb richtig, es kommt also viel darauf an, wie leicht ein Mensch korrigieren kann, und bei Spielen ist das in einem Chatfenster ziemlich mühsam. „Kannst du die Plattform da verschieben?“ überlässt es dem Modell zu erraten, welche Plattform mit „die da“ gemeint ist, und in einem Level voller Plattformen verraten die Worte allein noch nicht, welche gemeint ist.

Deshalb habe ich mich von [Agentation](https://agentation.dev) inspirieren lassen, womit man ein Element auf einer Webseite anklicken und es einem Coding-Agenten als präzise Referenz statt als Beschreibung übergeben kann. Im Editor kann man ein Objekt, einen Bereich oder einfach einen Punkt in der Szene anklicken, und das Modell bekommt genau das als Referenz. „Schieb das ein Stück nach oben“ hat dann ein klares „das“, und die Relationen drumherum geben „ein Stück“ einen Maßstab. Jeder Klick lieferte dem Modell die ID des Objekts, den exakten angeklickten Punkt in der Welt (sodass auch Bereiche und leere Stellen funktionieren), die Relationen drumherum und einen Screenshot der aktuellen Ansicht.

**[FIGURE click-reference: click an object in the scene and watch the reference the model receives]**

Klicken bedeutet allerdings immer noch, dass man mit dem aufhören muss, was man gerade tut, um Feedback zu geben. Der Gedanke, den ich gern weitertreiben würde, ist daher, Leute während des Spielens Feedback geben zu lassen. Man läuft durch das Level und spricht: „Dieser Sprung ist zu weit“, „stell hier eine Kiste hin“, „schieb das da ein Stück zurück“. Das Transkript hat für jedes Wort einen Zeitstempel, und die Engine weiß, was in jedem Moment auf dem Bildschirm zu sehen war und wohin man geschaut hat. Jedes „dies“, „das“ und „hier“ lässt sich also genau dem gemeinten Objekt oder Punkt zuordnen und zusammen mit einem Screenshot des Moments als Referenz an das Modell übergeben.

Sprache mit Zeigen zu kombinieren ist nicht neu, Richard Bolts [Put-that-there](https://www.media.mit.edu/publications/put-that-there-voice-and-gesture-at-the-graphics-interface/) hat das schon 1980 auf einem Wanddisplay gemacht, verstand damals aber nur ein kleines, festes Vokabular, während das System am anderen Ende heute tatsächlich verstehen kann, was „ein Stück weiter“ bedeutet.

### Spezialisierte Modelle

Manche Fragen haben einfach keine exakte Antwort, etwa ob das hier wie eine Küche aussieht oder ob diese Anordnung irgendwie seltsam wirkt. Für so etwas war der Plan, spezialisierte Modelle ebenfalls als Tools bereitzustellen. Ein Layout-Proposer würde Anordnungen vorschlagen, ein Visual-Critic würde Renders beurteilen und bewerten, und ein Style-Scorer würde sich um Dinge wie Vollgestelltheit kümmern und prüfen, ob alles so wirkt, als gehöre es zusammen. Sie würden allerdings nur Vorschläge machen und bewerten. Die eigentliche Platzierung liefe immer noch über den Solver, und eine Platzierung bliebe nur bestehen, wenn die Checks durchgehen. Am Ende wurde keines davon gebaut; ich wurde gestoppt, bevor ich dazu kam.

## Erste Ergebnisse

Die Zuverlässigkeit bei den Platzierungen stieg über 94 Durchläufe hinweg von etwa 65 % auf 98 %, zusammengefasst über GPT Astra und Sonnet. Der größte Teil dieses Zuwachses ging auf das Konto von Sonnet, da Astra auch ohne die Tools schon ziemlich gut war, nur eben viel teurer. Die Tools bringen ein günstigeres Modell also nah an das heran, was das teure bereits leistet, und das Gleiche würde ich auch von Open-Weight-Modellen wie Kimi K3 oder DeepSeek erwarten, auch wenn ich sie noch nicht ausprobiert habe.

Zuverlässigkeit verändert auch die Kosten. Wenn jeder Versuch mit der Wahrscheinlichkeit $p$ gelingt und die Wiederholungen unabhängig sind (in einem Agenten-Loop sind sie das nicht wirklich, da der erneute Versuch den fehlgeschlagenen Check vor sich hat, also ist das hier nur ein grober Richtwert), braucht eine akzeptierte Platzierung im Schnitt $1/p$ Versuche:

$$
\frac{1}{0.65} \approx 1.54 \qquad \frac{1}{0.98} \approx 1.02 \qquad 1 - \frac{1.02}{1.54} \approx 34\%\ \text{weniger Versuche}
$$

Die Zahl, auf die ich aber eigentlich schauen würde, sind die Kosten pro akzeptierter Platzierung, da ein verworfener Versuch schließlich genauso viel kostet. Die Bearbeitungskosten sind damals ordentlich gesunken, auch wenn ich nicht mehr genau weiß, um wie viel. Deshalb habe ich das Ganze für diesen Beitrag noch einmal mit echten Zahlen durchgespielt, die weiter unten stehen.

**[FIGURE attempts: attempts per accepted placement, 1.54 against 1.02]**

### Nochmal durchgespielt

Die 65 % bis 98 % stammen von damals. Für diesen Beitrag habe ich deshalb eine kleine Version der abstrakten Aktionen nachgebaut und selbst ein paar Tests mit Godot laufen lassen. Dasselbe Modell (Opus 5.5 auf xhigh), derselbe Prompt, jedes Mal eine frische Session, und das Einzige, was sich geändert hat, war die Schnittstelle: ein generisches Godot-MCP, das Nodes direkt editiert, oder eben die abstrakten Aktionen. Beide hatten denselben Dateizugriff, konnten Godot ausführen und Screenshots ihrer eigenen Szene rendern. Opus liegt preislich am oberen Ende, so wie Astra damals, die Frage war hier also weniger, ob es ans Ziel kommt, sondern eher, was es kostet, dorthin zu gelangen.

Es gab vier Tests: das Haus aus dem Intro, ein Wohnzimmer mit drei vagen Folgeanweisungen („beweg die Lampe ein Stück nach rechts“, „stell den Sessel ans Fenster“, „schieb den Couchtisch ein Stück näher ans Sofa“), das Kisten-und-Platten-Rätsel aus Kapitel 2 und ein Platformer mit einer Treppe und mindestens vier Sprüngen bis zum Ziel. Ein Checker in Godot hat jede Szene bewertet (Überlappungen, schwebendes Zeug, ob das Sofa zum Fernseher zeigt, ob die Tür tatsächlich aufgeht, wenn die Kiste auf die Platte geschoben wird, ob jeder Sprung mit dem echten Controller des Spielers machbar ist), und nichts davon war ein Modell.

**[FIGURE runs: same model, same prompt, two interfaces: a carousel of the four tests, generic MCP and abstract actions side by side, with each run's time, output tokens, cost and checker result]**

Die abstrakten Durchläufe waren 3,6- bis 6,4-mal schneller, verbrauchten 3,9- bis 6,6-mal weniger Output-Tokens und kosteten \$0,59 bis \$0,99 pro Durchlauf gegenüber \$1,84 bis \$2,84. Bei der Korrektheit lagen die beiden näher beieinander. Opus bekam das Haus mit dem generischen MCP hin, obwohl es ihn größtenteils gar nicht nutzte. Das `add_node` des MCP verwirft heimlich Vektoreigenschaften, also lasen die generischen Haus- und Platformer-Durchläufe dessen Quellcode, kapierten das und schrieben die Szenendatei von Hand (der Platformer-Durchlauf machte 3 MCP-Aufrufe und 41 reguläre). Ein gutes Modell mit ausreichend Rechten kommt also von alleine ans Ziel, es brauchte dafür nur eben 427 Sekunden statt 96. Das Wohnzimmer bestand bei beiden alle 47 Prüfungen, vage Follow-ups inbegriffen, und der generische Durchlauf brauchte 530 Sekunden gegenüber 149.

Die generischen Durchläufe brachten jede Szene zum Laufen, und beim Platformer schnitt der generische Durchlauf tatsächlich besser ab als meiner. Mein Checker beanstandete zwar das Plattenrätsel, da der Trigger der Platte bei beiden Durchläufen nur 18 % des sichtbaren Meshs abdeckte und die Regel 80 % verlangte, aber die Kiste aktivierte den Trigger unabhängig davon, wo sie auf der Platte stand, im Spiel spielte das also nie eine Rolle. Der abstrakte Durchlauf beim Platformer bestand jeden Sprung-Check, den die Tools parat hatten, und ließ den Spieler trotzdem Plattformen überspringen (zwei Sprünge, wo der Prompt nach vieren verlangt hatte), weil die Tools immer nur einen Sprung auf einmal prüfen und niemand eine Regel für die gesamte Route aufgeschrieben hatte. Dieses Level ist auch so ziemlich die Definition von Slop, worauf ich in Kapitel 5 noch eingehe.

Es ist allerdings nur ein Durchlauf pro Interface pro Test (zwei beim Plattenrätsel), und die Szenen sind winzig, eher wie ein Engine-Tutorial als ein echtes Spiel. Es ist also eine Demo des einfachen Endes und kein Benchmark, und die abstrakten Tools wurden speziell für diese Tests gebaut (eine zweckgebundene Abstraktion gegenüber einem allgemeinen Editor, was ja sowieso gewissermaßen das Argument ist). Ein paar Shell-Aufrufe auf beiden Seiten wurden außerdem dadurch blockiert, wie ich die Berechtigungen eingerichtet hatte, darunter ein abstrakter Durchlauf, der versuchte, sein eigenes Testskript auszuführen.

## Mechaniken, UI und Vibes

Ich wollte auch, dass Modelle Mechaniken entwerfen, die sich gut anfühlen. Das ist ein anderes Problem, denn eine Mechanik kann funktionieren und sich trotzdem schlecht anfühlen.

Ein Sprung ist das naheliegende Beispiel: Schwerkraft plus ein Impuls nach oben ergibt einen Sprung, der funktioniert. Was den Sprung in Celeste so gut anfühlen lässt, ist ein ganzer Haufen kleiner Verzeihungstricks obendrauf, und da Celestes Entwickler 2018 den [Player-Code](https://github.com/NoelFB/Celeste/blob/master/Source/Player/Player.cs) veröffentlicht haben, kann man sie sehen. `JumpGraceTime = 0.1f` lässt einen noch eine Zehntelsekunde lang springen, nachdem man von einer Kante gerannt ist, und `UpwardCornerCorrection = 4` schubst einen bis zu 4 Pixel seitlich um eine Deckenecke herum, an der man sich sonst den Kopf stoßen würde. Nichts davon ist nötig, damit der Sprung funktioniert, aber es macht einen Großteil davon aus, warum er sich fair anfühlt.

**[FIGURE celeste-jump: a coyote jump from Maddy Thorson's GIF with the 0.1 s grace window drawn past the ledge, beside her corner correction GIF]**

Sowas nennt man meist Grace-Mechaniken. Menschen sehen die Kante zu spät und drücken ein paar Frames, nachdem sie sie schon verlassen haben, auf die Sprungtaste, und sie spielen nicht Eingabe für Eingabe wie ein Bot. Die Fixes entstehen meistens beim Playtesting: Jemand beobachtet, wie Spieler von Kanten stürzen, von denen sie sich sicher waren, abgesprungen zu sein, und ändert das Spiel so, dass es das tut, was der Spieler eigentlich vorhatte.

Wenn Agenten also Spiele machen sollen, brauchen sie irgendeinen Weg, um zu berücksichtigen, wie Menschen tatsächlich spielen, und ich tue mich immer noch etwas schwer damit, genau festzumachen, wie das aussieht. Meine beste Vermutung sind abstrakte Bedingungen oder Verhaltenstests, die beschreiben, wie ein Mensch spielt (verspätete Eingaben, ungenaues Zielen, keine geraden Linien), damit der Agent darum herum designen kann, plus irgendwo einen Menschen beim Playtesting im Loop zu behalten. Es gibt auch automatisiertes Playtesting, aber das prüft größtenteils nur das Verhalten.

Ob ein Modell einem mehr als Gravitation plus Impuls liefert, hängt stark vom Prompt ab und davon, ob es zufällig daran denkt. Den Rest verlässlich zu bekommen bedeutet, dass die Person wissen muss, was ein Grace-Fenster ist, und danach fragen muss, und die meisten Leute, für die ich das gebaut habe, tun das nicht und sollten das auch nicht müssen. Die ganze Idee war, dem Menschen die Details abzunehmen, damit er sich auf den kreativen Teil konzentrieren kann.

Also habe ich Mechaniken aus Spielen analysiert, die dafür bekannt sind, das richtig gut hinzubekommen: Hollow Knight, Celeste, Ori und ein paar andere, und jede als abstrakte Referenzklasse aufgeschrieben. Da es eine Klasse ist, kann der Agent sie reinkopieren oder aus einer Bibliothek importieren und alles patchen oder sich dort einklinken, wo das Spiel etwas anderes tun muss. Ich bin allerdings nie dazu gekommen, Spielern diese Sprünge im Vergleich zu dem vorzusetzen, was ein Modell ganz alleine schreibt.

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

Die UI-Seite funktionierte genauso. Menüs, HUDs und Inventare wurden mit Ghidra, Il2CppDumper, Il2CppInspector und ein paar anderen Tools zerlegt und als dieselbe Art von importierbarer Referenzklasse aufgeschrieben. Sie stammten aus Celeste, Hollow Knight, Ori und ein paar anderen Indie-Spielen, von Bullet-Hells über Platformer bis hin zu Roguelikes war alles dabei. Indie-Spiele gaben die besseren Referenzen ab, weil sie beim UI tendenziell kreativer sind, auch wenn ich wegen der Detailgenauigkeit irgendwann gerne noch AAA-Spiele machen würde. Wie bei den Mechaniken soll der Agent sie nicht 1:1 unverändert übernehmen, teils wegen des Urheberrechts und teils, weil der Sinn darin besteht, ein Fundament zu haben, das der Agent anpassen und auf dem er seine eigene Version aufbauen kann.

### Was ein Spiel zu Slop macht

Ich denke, Slop ist das, was man bekommt, wenn einem Spiel die menschliche Note fehlt. Die Mechaniken sind so simpel, dass sie keinen Spaß machen, die Teile hängen nur lose zusammen, jedes für sich genommen okay, aber zusammen kein stimmiges Ganzes ergebend, und hinter all dem steckt weder ein echter Gameplay-Loop noch Geschmack. Das meiste läuft auf einen Mangel an Kohärenz hinaus.

Der Platformer aus Kapitel 4 ist ein gutes Beispiel. Jeder Sprung darin ist machbar und er bestand jede Prüfung der Tools, und trotzdem ist es nur eine Reihe identischer Blöcke, an denen man hochhüpft, mit einer Abkürzung, die niemand mit Absicht dringelassen hat. Der Aufstieg im Ginso Tree in Ori ist das genaue Gegenteil, da der Weg nach oben darin besteht, sich mit Bashen von den Schüssen der Gegner abzustoßen; das Level funktioniert also nur dank dieser Mechanik.

**[FIGURE slop-platformer: the platformer from my abstract-actions run, a line of identical blocks that passes every per-jump check, next to Ori's Ginso Tree, where the way up is Bashing off the enemy's own shots]**

Ich bin mir allerdings nicht sicher, wie man Kohärenz tatsächlich messen würde. Als Spieler spürt man sie einfach, es ist so eine Gefühlssache, und ich habe weder eine Metrik dafür noch eine wirkliche Idee, wie man sie erfassen oder bewerten könnte. Die Referenzklassen helfen beim guten Geschmack, da der Agent von Mechaniken und UI ausgeht, die Leute bereits mögen, aber sie sorgen nicht dafür, dass die Teile zusammenpassen. Genau deshalb braucht Game-Dev meiner Meinung nach irgendwie doch echte Menschen.

### Absichten erfassen

Wenn jemand etwas sagt, ist es die Aufgabe des Agenten oder des Interface, so viel wie möglich daraus herauszuholen, ohne blödsinnige Annahmen zu treffen. Er braucht also einen Weg, um nachzuhaken und weiter nachzufragen, ohne dass es nervig wird. Das ist hauptsächlich ein UX-Problem, und ich habe dafür noch keine wirklich gute Antwort.

[Noisy-ToolBench](https://arxiv.org/abs/2409.00557) hat herausgefunden, dass Agenten, wenn sie eine Anweisung mit fehlenden Angaben erhalten, dazu neigen, sich das fehlende Argument einfach auszudenken, anstatt danach zu fragen. Ein Agent, der wegen jedes Details nachfragt, ist in der Zusammenarbeit allerdings auch nicht besser. Die neueren Arbeiten drehen sich also meist darum, weniger, aber bessere Fragen zu stellen. [SAGE-Agent](https://arxiv.org/abs/2511.08798) wählt seine Fragen zum Beispiel danach aus, worin er sich am unsichersten ist, und stellt 1,5- bis 2,7-mal weniger Fragen, erzielt dabei aber eine um 7 bis 39 % höhere Abdeckung bei den mehrdeutigen Aufgaben.

Horvitz' [Prinzipien von Mixed-Initiative-Interfaces](https://www.erichorvitz.com/chi99horvitz.pdf) aus dem Jahr 1999 decken das meiste davon bereits ab (das Paper dreht sich um einen Kalender-Assistenten für Outlook und gilt immer noch):

- Handle nur dann eigenständig, wenn das mehr wert ist, als nichts zu tun.
- Wenn du dir unsicher bist, was jemand will, führe einen effizienten Dialog und wäge die Kosten ab, der Person grundlos auf die Nerven zu gehen.
- Wenn du dir unsicher bist, tu weniger, aber mach es richtig, damit es weniger rückgängig zu machen gibt.
- Behalte die letzten Interaktionen im Gedächtnis, damit sich Personen ganz natürlich darauf beziehen können.

Eine Scene macht einiges davon günstiger, da die Relationen und das Zeigen aus Kapitel 3 dem Agenten und der Person bereits einen gemeinsamen Bezugspunkt liefern, und viele Fragen sich dadurch von vornherein erübrigen. In [GATE](https://arxiv.org/abs/2310.11589) fanden die Leute, dass das Beantworten von Fragen eines Modells weniger Aufwand kostete als das Schreiben eines Prompts, und die Fragen brachten Dinge zur Sprache, an die sie gar nicht gedacht hatten, was irgendwie genau das ist, was jemand braucht, der noch nie von einem Grace Window gehört hat.

## Interaktionskarten

Die Relationen zeigen, wo sich die Dinge befinden, aber das meiste von dem, was den Hollow-Knight-Raum in Kapitel 2 schwierig gemacht hat, dreht sich darum, was was beeinflusst: das Tor, das sich während eines Bosskampfs schließt, die Gegner, die die Verfolgung aufnehmen, sobald man in Reichweite ist, die brüchige Wand mit einem Geheimnis dahinter. Nichts davon ist rein räumlich, und vieles davon ist nicht einmal in der Nähe der Sache, die es beeinflusst. Die Idee ist also eine zweite Map neben den Relationen, eine für jede Art und Weise, wie ein Objekt ein anderes verändern kann. Ich habe noch nichts davon gebaut, dieses Kapitel beschreibt also, wie ich es angehen würde.

Statt eines großen Graphen ist es ein Stapel von Layern über denselben Objekten: wo sich Dinge befinden (die Relationen aus Kapitel 3), was beleuchtet ist, was was schieben, tragen oder umwerfen kann, was was auslöst (die Logik) und wohin der Spieler mit dem echten Controller tatsächlich gelangen kann. Die Layer werden zusammen gelesen, da etwas in einem Layer für gewöhnlich etwas in einem anderen auslöst. Ein Konstrukt in Tears of the Kingdom ist im Kleinen bereits so etwas: Das Lenkelement schaltet die angeklebten Ventilatoren ein, die Ventilatoren treiben das Floß an, und das Floß hält nur dort zusammen, wo die Teile tatsächlich zusammengeklebt sind.

Das meiste davon ist kalt. Welche Signale verdrahtet sind, welche Räume sich verbinden, wie die statische Geometrie aussieht, all das ändert sich nur, wenn jemand ein Objekt hinzufügt oder ein Skript neu verdrahtet. Es wird also genauso gecacht und zusammengefasst wie die weit entfernten Räume in Kapitel 3. Der heiße Teil ist der Live-Zustand (eine Tür ist offen, eine Wache ist alarmiert, noch 3 Sekunden auf einem Timer, der Boss ist mitten im Kampf) plus alles, was die aktuelle Bearbeitung erreicht, und das wird vollständig gelesen. Ein guter Teil des kalten Bereichs braucht auch kein Modell, um ihn aufzulösen. Godot-Szenendateien listen Signalverbindungen bereits als `[connection signal=... from=... to=...]`-Zeilen auf, Unity speichert UnityEvents in der Szene, und welche Trigger-Volumes was abdecken, ergibt sich direkt aus der Voxel-Map.

Anders als bei der Renderdistanz in Kapitel 3 hängt das, was heiß ist, davon ab, was verbunden ist, nicht davon, wie nah es ist. Eine Änderung macht alles, womit sie verbunden ist, heiß, ganz egal wie weit weg es ist, und die Kiste direkt daneben bleibt kalt, wenn nichts die beiden verbindet.

### Ein Sequence Break

Nehmen wir als erstes Beispiel ein kleines Metroidvania. Der Doppelsprung liegt hinter einem Boss, für die oberen Höhlen soll man den Doppelsprung brauchen, und ein NPC zurück in der Stadt überreicht einem etwas, sobald das Flag des Bosses gesetzt ist. Ein Designer verschiebt eine Plattform in den unteren Höhlen um eine halbe Tile näher an die Wand, weil sich der Sprung dort im Playtesting hakelig anfühlte.

Dadurch wird die Lücke zum Sims der oberen Höhlen mit einem einfachen Sprung schaffbar. Man gelangt also ohne den Doppelsprung in die oberen Höhlen und umgeht den Boss, das Flag wird nie gesetzt, und der NPC wartet auf einen Kampf, der vielleicht nie stattfindet. Speedrunner würden das ein Feature nennen (und in manchen Spielen ist es das irgendwie auch), aber Designer sollten so etwas ganz bewusst entscheiden können. Hollow Knight hat ein bekanntes Beispiel dafür im Mantis Village: Wenn man mitten in der Luft einen Zauber wirkt, stoppt das den Fall und wirft einen zurück, was gerade so reicht, um auf einem Sims zu landen, den man eigentlich noch gar nicht erreichen können sollte (die Person im Clip erklärt, dass man so die Mantis Claw noch vor dem Mothwing Cloak bekommt).

**[FIGURE hk-skip: Hollow Knight's Mantis Village fireball skip: two spells cast in mid-air carry the knight onto a ledge it isn't meant to reach yet]**

Jeder Check aus Kapitel 4 ist hier erfolgreich, da jeder Sprung nach wie vor schaffbar ist. Das Problem ist, wohin der Spieler gelangen kann, was wiederum davon abhängt, was freigeschaltet wurde. Die Map führt also eine Liste erreichbarer Orte für jede Kombination von Fähigkeiten, einmal mit Doppelsprung und einmal ohne. Durch das Verschieben landen die oberen Höhlen auf der Liste ohne Doppelsprung, also wird alles da oben, was ihn eigentlich voraussetzt, erneut überprüft, genau wie der Boss, das Flag und der NPC, die daran hängen. Der Check, der fehlschlägt, lautet: "Nichts, was den Doppelsprung braucht, ist ohne ihn erreichbar", und er liefert die exakte Route zurück.

**[FIGURE seq-break: the same metroidvania room before and after a platform is nudged half a tile: before, the jump to the upper caves falls short; after, a single jump makes it and the player walks past the part that was meant to need the double jump]**

### Beleuchtung in einem Stealth-Level

Das zweite Beispiel ist ein Stealth-Level. Es gibt eine Route durch eine Halle entlang eines Schattenstreifens, den eine Reihe von Kisten wirft, und eine patrouillierende Wache, die einen nur entdeckt, wenn man beleuchtet ist (Thief und Splinter Cell hatten genau dafür beide eine Lichtanzeige auf dem Bildschirm). Ein Artist geht durch das Level und platziert eine Fackel in der Halle, weil es auf dem Bildschirm zu dunkel ist, um gut erkennbar zu sein.

Das Licht der Fackel löscht den Schattenstreifen aus, wodurch der Sichtkegel der Wache nun die Route abdeckt. Die Wache wechselt also von patrouillierend zu misstrauisch zu alarmiert. "Alarmiert" ist mit der Wachstube und dem Tresorraum verdrahtet, sodass zwei Räume weiter Verstärkung auftaucht und die Stealth-Route durch das gesamte Level dahin ist. Die Änderung war eine rein optische Notiz fernab des Gameplays, und der Screenshot der Halle sieht besser aus als zuvor.

Normalerweise kümmert sich ein Artist um das Licht und ein Designer um die Wachen. Die Fackel war also die Entscheidung einer Person und die Wache, die dadurch kaputtgeht, die einer anderen, und keine von beiden schaut sich wirklich die Arbeit der anderen an. Auf der Map ist das Ganze jedoch eine einzige Kette: Der Licht-Layer bestimmt, welche Zellen beleuchtet sind, die Wache liest das aus, um zu entscheiden, ob sie einen sehen kann, und die Alarmverdrahtung leitet den Alarm an die nächsten Räume weiter. Die Engine weiß genau, welche Zellen beleuchtet sind, also kann der Check einfach prüfen, ob man immer noch vom Eingang zum Tresorraum gelangen kann, ohne dass eine Wache einen bemerkt.

**[FIGURE stealth-light: an isometric stealth level where a torch added for readability wipes out the shadow route, the guard's sight cone covers it, the guard's state machine goes to alert, and the alarm reaches the next two rooms]**

### Breath of the Wilds Chemie

In den ersten beiden hat jemand die Dinge von Hand verknüpft, die Wache mit dem Alarm und den Boss mit dem Flag. Breath of the Wild macht vieles davon stattdessen über Regeln. Nintendo nennt es die Chemistry Engine: Feuer verbrennt Gras und Holz, brennendes Gras erzeugt Aufwind, auf dem man gleiten kann, Metall zieht Blitze an, und nichts davon ist für irgendeinen bestimmten Grasfleck geskriptet. Es ergibt sich einfach aus Regeln über Elemente und Materialien, angewandt auf das, was sich gerade wo befindet. In [Nintendo's GDC 2017 talk](https://www.youtube.com/watch?v=QyMsF31NdNc) formulierte Takuhiro Dohta es so, dass eine Physics Engine ein „rule-based movement calculator“ sei und ihre ein „rule-based state calculator“. Sie basiert auf drei Regeln: Elemente (Feuer, Wasser und Eis, plus Wind und Elektrizität in ihrer Version) können den Zustand von Materialien wie Bäumen, Steinen und Waffen verändern, Elemente können den Zustand anderer Elemente verändern, und „Materialien können den Zustand anderer Materialien nicht verändern“.

Die Map braucht also auch Verbindungen, die niemand von Hand verknüpft hat, sondern die sich aus Regeln und der Positionierung der Dinge ergeben. Nehmen wir an, ein Designer platziert etwas hohes Gras in der Nähe einer Holzbrücke, damit die Gegend weniger kahl aussieht. Jetzt gibt es eine ununterbrochene Kette brennbarer Zellen von einem Lagerfeuer im gegnerischen Camp bis zur Brücke, sodass ein Feuerpfeil im Camp die Brücke niederbrennen und den einzigen Weg zu einem Schrein abschneiden kann. Kein Skript erwähnt die Brücke oder das Camp, und man findet so etwas nur heraus, indem man für jede Feuerquelle abfragt, mit welchem brennbaren Material sie verbunden ist, was eine räumliche Frage ist, die die Voxel-Map aus Kapitel 3 bereits beantwortet, sobald ihre Zellen ein Material tragen.

**[FIGURE botw-chemistry: Breath of the Wild's chemistry in Nintendo's own GDC demo: a torch sets grass and a crate burning, then rain puts it out, with no script tying any of it together]**

### State Machines

Ein Großteil des Logic-Layers besteht allerdings aus State Machines (die Wache patrouilliert, ist misstrauisch oder alarmiert; der Boss ist am Leben oder besiegt; der Spieler am Boden, springend oder dashend), und das ist ein Bereich, bei dessen Entwurf ich mir weniger sicher bin, ob Modelle darin gut sind. Speziell für Spiele gibt es dazu nicht viel, aber in einer [McGill study](https://arxiv.org/abs/2604.00275) von Anfang des Jahres sollten GPT-4o und Claude 3.5 Sonnet schriftliche Beschreibungen in UML-State-Machines umwandeln. Die Zustände kamen größtenteils richtig heraus (0,90 F1 für Sonnet), aber die Transitionen hinkten hinterher (0,75), wobei die meisten Fehler auf ausgelassene Dinge zurückzuführen waren. Das sind acht Beispiele im Lehrbuchumfang auf älteren Modellen, man sollte sich also nicht zu sehr darauf versteifen, aber es entspricht genau meinen Erwartungen: Die Zustände werden in der Beschreibung meist explizit genannt, und die Transitionen, die niemand erwähnt, wie mitten im Dash getroffen zu werden oder wenn der Boss stirbt, während sich das Tor noch schließt, sind genau die, die fehlen. Eine fehlende Transition wirft auch keinen Fehler, das Spiel tut in diesem Fall einfach gar nichts.

Das ist allerdings die Art von Dingen, die Code überprüfen kann. Eine State Machine ist eine endliche Tabelle, man kann also jeden Zustand mit jedem Ereignis abgleichen und alles Unbehandelte markieren. Und auf der Interaction Map kann man abfragen, ob ein Zustand überhaupt erreichbar ist oder ob zwei Maschinen ewig aufeinander warten (das Tor wartet auf den Boss, der Boss wartet darauf, dass der Spieler das Tor passiert). Das Modell schlägt also die Maschinen vor und die Map überprüft sie.

### Wie die Map aussehen könnte

Die Nodes sind die Objekte der Szene plus die Regionen, in denen sie liegen, und jeder davon enthält, was die Layer brauchen: sein Material, seine Tags (braucht Doppelsprung, brennbar, Wache) und seine State Machine, falls vorhanden. Die Edges sind nach Layern typisiert, und jede behält, woher sie stammt. Verdrahtete Edges werden direkt aus den Szenendateien ausgelesen, wie die Signalverbindungen und die Alarmverkabelung. Abgeleitete Edges werden aus Regeln und Positionen berechnet: welche Zellen ein Licht abdeckt, welche brennbaren Zellen sich berühren, welche Vorsprünge ein Sprung mit welchen Fähigkeiten erreichen kann. Vorgeschlagene Edges sind diejenigen, die das Modell vorschlägt, und sie bleiben als Vermutungen markiert, bis ein Check sie bestätigt.

In Regions wird der Cold-Teil zusammengefasst, sodass ein Bereich, den niemand anfasst, nur ein paar Zeilen kostet statt jedes einzelne Objekt darin. Hier ist der Sequence Break noch einmal auf dieser Struktur, vom Anstoß bis zum Check, der ihn abfängt:

**[FIGURE map-structure: the interaction map's structure: objects and regions as nodes, typed edges marked wired, derived or proposed, cold regions folded into summaries, and the platform nudge heating its way to a failed check that returns the route]**

Die Checks sind einfach Regeln über die Map. Manche werden vom Designer geschrieben, manche werden vom Modell vorgeschlagen und übernommen, sobald ein Designer sie absegnet: Nichts, was den Doppelsprung erfordert, ist ohne ihn erreichbar; man kommt vom Eingang zum Tresorraum, ohne dass eine Wache einen bemerkt; kein Feuer kann sich auf die einzige Brücke zu einem Schrein ausbreiten; plus die State-Machine-Regeln von oben. Sie laufen nach jedem Edit auf dem Hot-Teil, was günstig ist, da sich nur dort etwas geändert haben kann. Und wenn einer fehlschlägt, liefert er die Route oder die Kette von Dingen zurück, die das Problem verursacht haben.

Leveldesigner zeichnen solche Maps ohnehin schon von Hand. Ron Gilberts [puzzle dependency charts](https://grumpygamer.com/puzzle_dependency_charts) sind im Grunde genau das für Adventure-Spiele, und [Dormans](https://pcgworkshop.com/archive/dormans2010adventures.pdf) generierte schon 2010 Action-Adventure-Levels aus Missionsgraphen von Schlössern und Schlüsseln, die Grundform ist also nicht neu. Der Unterschied ist hier, dass die Engine das Meiste davon ausfüllt und der Agent es nach jedem Edit liest.

## Viele Agenten, eine Szene

Ein echtes Level geht durch viele Hände. Sobald Agenten also gut genug sind, um eines zu bearbeiten, ist der nächste Schritt: mehrere von ihnen gleichzeitig. Das geht schneller und jeder bekommt einen kleineren Kontext, mit dem er arbeiten muss, aber es bringt auch all die Probleme zurück, die Studios ohnehin schon haben, wenn mehr als eine Person an einem Level arbeitet, plus ein paar neue.

### Aufteilung nach Rollen

Die naheliegende Aufteilung erfolgt nach Rollen, so wie ein Studio es macht: ein Agent fürs Layout, einer für die Beleuchtung, einer kümmert sich um die Gameplay-Logik. Das Stealth-Level aus dem letzten Kapitel zeigt, was daran problematisch ist. Die Fackel lag in der Verantwortung der Beleuchtung und die Wache beim Designer, und Agenten, die genauso aufgeteilt sind, haben denselben blinden Fleck. Die Aufgabe des Lighting-Agenten ist es, dafür zu sorgen, dass der Flur auf dem Bildschirm gut lesbar ist, und kein Tool verrät ihm, dass die Wache nun den Spieler sehen kann.

Die Map kann das kitten, da sie weiß, was wem gehört. Wenn also die Fackel des Lighting-Agenten die Wache erfasst, könnte die Änderung warten, bis die Checks des Gameplay-Agenten durchlaufen. Allerdings gibt es in jedem Raum Beleuchtung und Gameplay, sodass fast jede Änderung auf das Review von jemand anderem warten müsste. Deshalb glaube ich nicht, dass die Aufteilung nach Rollen der richtige Schnitt ist.

### Genau das ist bei diesem Beitrag passiert

Als ich die Stealth-Grafik für diesen Beitrag erstellt habe, bin ich auf eine Mini-Version dieser Rollenaufteilung gestoßen. Ich ließ einen Agenten das Level-Layout als graues Blockout mit benannten Pfaden und Markern bauen (die Route des Spielers, die Patrouille der Wache, wo die Fackel hinkommt) und einen zweiten den Look machen: Materialien, Beleuchtung, Rendering. Die Übergabe bestand aus einer kurzen Notiz darüber, was der zweite Agent nicht ändern durfte. Das Layout funktionierte allerdings nur, wenn das Mondlicht aus einer bestimmten Richtung kam, und das war eine Beleuchtungs-Einstellung, gehörte also zum zweiten Agenten. Mit den Standardeinstellungen schrumpfte der Schattenstreifen auf etwa 1,6 m und die Stealth-Route funktionierte nicht mehr, also musste die Notiz das ganz explizit vorgeben.

Ein anderer Agent, der an einer anderen Abbildung arbeitete, fügte einen Import für eine Datei hinzu, die er noch gar nicht geschrieben hatte, und der gesamte Beitrag stürzte ab, während ich ihn geöffnet hatte. An dem, was er baute, war im Grunde nichts verkehrt, er hat nur eine halbe Änderung in einem Workspace gelandet, den gerade jemand anderes benutzte.

### Stattdessen nach Features aufteilen

Was mir vorschwebte, ist näher daran, wie ein Team eine große Änderung in Pull-Requests aufteilt. Ein stärkeres Modell, oder einfach ein teurerer Durchlauf, schaut sich zuerst die gesamte Änderung an, sagen wir „einen Stealth-Flügel mit Tresorraum, Wachraum und Hintereingang hinzufügen“, und zerlegt sie in Features, die sich nicht überschneiden: der Tresorraum, die Wachen-Patrouille samt Alarm, der Hinterweg. Jedes Feature geht an einen Agenten, der alles daran macht: Layout, Beleuchtung und Logik. Dadurch haben die Fackel und die Wache, die durch ihr Licht sieht, denselben Owner. Ein weiterer Agent fügt die Features dann zusammen.

Ich bin mir hierbei nicht zu 100 % sicher, vor allem weil zwei Features, die auf dem Plan getrennt wirken (der Hinterweg und der Wachraum), trotzdem miteinander verbunden sein können, etwa durch eine Sichtlinie durch eine Tür oder ein Alarmkabel, was ein Planer anhand einer bloßen Beschreibung übersieht. Ich denke also, dass das Ganze auf der Interaktions-Map aufsetzen muss. Der Planer schlägt die Aufteilung vor und die Map prüft sie: Wenn zwei Features miteinander verbunden sind, werden sie entweder zusammengelegt oder eines davon wartet auf das andere. So umgesetzt ist die Aufteilung im Grunde das Zerteilen der Map in Cluster mit so wenigen Verbindungen wie möglich, was ein altes Graphenproblem ist, und die Aufgabe des Planers schrumpft darauf, die Cluster zu benennen und ein kurzes Briefing für jedes zu schreiben.

Bei einem neuen Level gibt es dabei ein Henne-Ei-Problem, weil es keine Map gibt, bevor überhaupt etwas gebaut ist. Ich würde den Planer zuerst eine skizzieren lassen, reine Vermutungen wie die vorgeschlagenen Kanten in Kapitel 6, darauf basierend aufteilen und die Aufteilung erneut prüfen, sobald das eigentliche Level gebaut wird.

### Zusammenfügen

Der Stitching-Agent muss sich dann nur noch um die Verbindungen zwischen den Features kümmern, also die wenigen, die sich bei der Aufteilung nicht vermeiden ließen. Alles innerhalb eines Features wurde bereits von dem Agenten geprüft, der es gebaut hat, also sind die Checks des Stitchers die levelweiten: Ist der Tresorraum noch erreichbar, erreicht der Alarm beide Räume, umgeht irgendeine Route die Wache? Wenn einer fehlschlägt, meldet die Map, welches Feature das Problem verursacht hat, und es geht mitsamt der Route zurück an den Agenten dieses Features, anstatt dass der Stitcher blind daran herumdoktert.

### Gleichzeitiges Ausführen

Keine Aufteilung ist perfekt, manche Änderungen werden also trotzdem zur selben Zeit an derselben Stelle landen. Szenendateien vertragen es ohnehin schlecht, wenn mehrere Personen gleichzeitig darin arbeiten. Eine Unity-Szene ist eine einzige riesige YAML-Datei. Deshalb liefert Unity ein eigenes [Merge-Tool](https://docs.unity3d.com/Manual/SmartMerge.html) nur für Szenen und Prefabs mit, und viele Teams sperren Szenendateien stattdessen einfach. Unreal ging mit [One File Per Actor](https://dev.epicgames.com/documentation/en-us/unreal-engine/one-file-per-actor-in-unreal-engine) den anderen Weg: Jeder Actor bekommt eine eigene Datei, sodass Leute auf derselben Map arbeiten können, solange sie nicht denselben Actor anfassen.

Agenten machen es noch schlimmer, da man gerne mehrere gleichzeitig laufen lassen möchte und sie nicht erst nachsehen, wer sonst noch im Raum ist. Die Interaktions-Map ist allerdings eine ganz brauchbare Antwort darauf, wer betroffen ist. Wenn zwei Änderungen Teile der Map betreffen, die sich nicht überschneiden, können sie parallel laufen. Überschneiden sie sich, wartet die zweite und prüft sich anschließend noch einmal gegen die erste ab. Das ist feinkörniger als das Sperren einer Datei, und es fängt die Änderung ab, die zwei Räume weiter etwas kaputtmacht.

### Eine Single Source of Truth

Der bösere Fehlerfall ist, wenn zwei Agenten gegenseitig ihre Änderungen rückgängig machen. Der Hinterweg-Agent räumt einen Kistenstapel im Wachraum ab, damit eine Lücke entsteht, durch die der Spieler schleichen kann. Der Wachraum-Agent stapelt sie wieder auf, weil sein Raum leer aussieht. Beide haben nach ihren eigenen Checks recht, also hält sie nichts davon ab, das ewig hin und her zu treiben. Jede Änderung sollte also über die Map laufen, mit der Info, wer sie gemacht hat und was sie schützen sollte. Dann sieht der Wachraum-Agent „verschoben, um Schleichweg freizumachen“ und muss den Raum anders dekorieren, oder die Entscheidung an denjenigen übergeben, der die levelweiten Checks verantwortet, einen Designer oder Lead-Agenten.

Änderungen sollten außerdem ganz oder gar nicht eingespielt werden (wie der halb geschriebene Import oben), und die abstrakten Aktionen aus Kapitel 3 sind dafür bereits die richtige Einheit: eine Aktion plus die Checks, die sie auslöst.

### Was der Mensch sieht

Die Relationen helfen auch auf menschlicher Seite. Niemand schaut sich ein Diff von vierzig geänderten Transform-Werten an. Dieselbe Änderung als Relationen liest sich dagegen wie „Die Kisten stehen nicht mehr an der Tür zum Wachraum, und der Wachposten blickt jetzt zum Hintereingang“, was ein Designer tatsächlich kurz prüfen kann, bevor es übernommen wird. Bei mehreren Agenten lohnt es sich, das nach Agenten zu gruppieren und jede Änderung zu markieren, die das Zeug von jemand anderem anfasst, denn das sind genau die, die zwei Räume weiter etwas kaputtmachen.

Nichts davon ist gebaut, abgesehen von dem Teil, der beim Erstellen dieses Beitrags zufällig passiert ist.

## Es läuft, aber skaliert es auch?

In den Runtime-Layer und die Checks ist damals echte Arbeit geflossen. Der Rest dieses Kapitels beschreibt, wie ich das Ganze skalieren würde, und davon habe ich noch nichts in der Praxis ausprobiert.

### Mehr als eine Engine

Unter den abstrakten Aktionen liegt ein dünner Runtime-Layer. `attach(roof, walls.top)` weiß nicht, in welcher Engine es läuft; der Layer mappt es auf Unity, Godot oder Unreal. Die Idee war, alle drei mit Modulen für die trivialen Aufgaben abzudecken, und für alles Feinkörnigere würde das Modell weiterhin engine-spezifischen Code schreiben.

**[FIGURE adapters: one attach call fanning out to Unity, Godot and Unreal]**

### Mehr Objekte

Die meisten Paare aus Kapitel 3 sind zwei Dinge an entgegengesetzten Enden des Levels, die füreinander nie eine Rolle spielen werden. Nur die jeweils nächsten Nachbarn jedes Objekts zu behalten, macht den unten gezeigten Unterschied aus.

**[FIGURE scaling: relations to compute as a scene grows: every pair against nearest neighbours only]**

Pro Edit sollte der Aufwand der Größe der Änderung folgen, nicht der Größe des Levels. Die lokale Neuprüfung aus Kapitel 3 tut das bereits für die räumlichen Checks, und den Verbindungen der Interaction Map zu folgen, würde das für die Logik tun.

### Checks, die kein Modell brauchen

Ein großer Teil der Kostenersparnis kam daher, Prüfungen aus den Modellen auszulagern. Sich selbst überlassen prüft ein Agent seine Arbeit, indem er Nodes zurückliest oder einen Screenshot macht und ihn sich ansieht, und das kostet jedes Mal Tokens, während eine deterministische Funktion, die denselben Check macht, praktisch kostenlos ist und bei jedem Durchlauf dieselbe Antwort liefert. Die räumlichen Checks funktionieren alle so. Überlappung, Abstützung und in welche Richtung das Sofa zeigt, sind jeweils ein paar Zeilen Code gegen die Collider der Engine.

Generiertes C# ging durch [Roslyn](https://github.com/dotnet/roslyn), die .NET-Compiler-Plattform, bevor es auch nur in die Nähe von Unity kam. Ich habe anfangs damit Compile-Checks gemacht und später Analyzer-Regeln und Checks auf API-Fehlbenutzung hinzugefügt, alles, ohne dafür eine Unity-Instanz laufen zu lassen.

**[FIGURE check-costs: where each check runs: model calls against deterministic checks, and what each costs]**

Ein deterministischer Check braucht allerdings immer noch die Engine, um die Antwort zu liefern, und Engines lassen sich nicht gerade billig starten. Godot läuft headless und startet in wenigen Sekunden, während Unity im Batch-Modus bei einem echten Projekt viel länger braucht (mit ein Grund, warum das C# durch Roslyn ging). Für alles, was die Engine tatsächlich braucht, würde ich einen warmen Prozess pro Agent vorhalten und vor jedem Test-Edit einen Snapshot der Szene machen, sodass ein fehlgeschlagener Versuch im Speicher zurückgerollt wird, anstatt das Level von der Festplatte neu zu laden.

### Ein ganzes Spiel

Ein echtes Spiel besteht aus vielen Levels, und eine Open World ist ein einziges riesiges Level, das niemals auf einmal in den Speicher passt. Engines haben dafür beim Laden schon Lösungen: Unreals [World Partition](https://dev.epicgames.com/documentation/en-us/unreal-engine/world-partition-in-unreal-engine) zerlegt die Welt in ein Raster aus Zellen, die nach Entfernung gestreamt werden, und Unity-Spiele laden Szenen additiv. Ich würde den Blickwinkel des Agenten genau diesen Chunks folgen lassen. Der Chunk, der gerade bearbeitet wird, ist hot und wird komplett eingelesen, seine Nachbarn bekommen eine Zusammenfassung und alles andere ist jeweils eine Zeile.

Die Interaction Map sorgt dafür, dass das sicher ist, denn vieles von dem, worauf es ankommt, überschreitet Chunks. Ein Schlüssel, den man in einem Level aufhebt, öffnet eine Tür in einem anderen, und ein von einem Boss gesetztes Flag entscheidet darüber, was ein NPC drei Levels später sagt. Diese Verbindungen werden in der Zusammenfassung jedes Levels festgehalten (dieses Level setzt `boss_done`, jenes liest es aus). Ein Check wie „jede Tür hat einen Schlüssel, den man vor ihr erreichen kann“ kann also über das gesamte Spiel laufen, ohne dass auch nur ein Teil davon geladen werden muss.

### Was es in dieser Größenordnung kostet

Die Kosten pro akzeptierter Platzierung aus Kapitel 4 sind immer noch die entscheidende Zahl, nur eben aufsummiert über Tausende von Edits statt einer Handvoll. Der Kontext pro Edit sollte ungefähr gleich bleiben, während das Level wächst, da das Modell immer nur den Hot-Teil liest. Aber die Anzahl der Edits wächst mit dem Level, und genauso der Anteil der Edits, die etwas berühren, an dem noch eine Menge dranhängt. Die Kosten für ein ganzes Level hängen also davon ab, wie viele Versuche jeder Edit braucht und wie viel von der Map jeder Edit mit hineinzieht, was ich nicht gemessen habe und wofür ich als Erstes eine Zahl haben wollen würde.

Alles, was ich tatsächlich ausgeführt habe, sind allerdings immer noch Levels, die man an einem Nachmittag zusammenschustern könnte. Wie weit Agenten alleine bei etwas in der Größenordnung eines Indie-Studios oder AAA kommen, ist eine ganz eigene Frage, und genau darum geht es im nächsten Post, _How far can agents take a game?_, der bald kommt.

## Offene Probleme

### Die anderen 2 %

Ich vermute, dass der Großteil der 2 % an Platzierungen, die immer noch fehlschlagen, darauf zurückzuführen ist, wie Objekte interagieren, sobald sich etwas bewegt: Dinge, die zwar ordentlich platziert sind, aber clippen, sobald sie von etwas angestoßen werden, Stapel, die stabil aussehen und umfallen, eine Tür, die in ein Regal schwingt. Ein Agent kann zwar auf Play drücken und auf so etwas achten, aber er muss wissen, wo er ansetzen soll, und er zahlt jedes Mal für einen Durchlauf, wenn er das tut.

Ein Teil davon lässt sich billig beheben, da die Physik-Engine ohnehin weiß, wann Collider überlappen, und sich für Clipping stärker auf sie zu stützen ist im Grunde nur eine Frage der Abfrage. Ein Collider, der nicht zu seinem Mesh passt, ist ähnlich billig: Man vergleicht einfach die beiden Formen im Code (so wurden auch die 18 % in Kapitel 4 gemessen).

Die Relationen sind eine gute Beschreibung eines Levels, bevor sich etwas bewegt, und sobald sich etwas bewegt, kann die Engine es exakt simulieren, indem sie die Physik headless schrittweise durchläuft und meldet, was passiert ist. Der Checker in Kapitel 4 macht das bereits für Sprünge: Er probiert jeden einzelnen mit dem echten Controller des Spielers aus. Der nächste Schritt, den ich machen würde, wäre also, sich für Prüfungen stärker auf Simulationen zu stützen, Stapeln ein paar Sekunden Physik zu geben und die Türen tatsächlich aufschwingen zu lassen, bevor man zu einem trainierten Modell derselben Physik greift.

Ein World Model könnte beim Screening trotzdem nützlich sein. Wenn es zu viele Kandidaten für Platzierungen gibt, um jeden einzelnen zu simulieren, könnte ein trainiertes Modell zuerst die offensichtlich schlechten aussortieren und die Engine prüft dann, was übrig bleibt.

**[FIGURE world-model: the engine answers after you pick a setup; a world model predicts before you pick]**

VLAs (Vision-Language-Action-Modelle) sind der andere Kandidat für Aufgaben, die eine Schleife aus Hinsehen, Handeln und erneutem Hinsehen erfordern. Ein Agent mit Screenshots macht davon schon eine langsame Version, und jeder Blick kostet ihn ein ganzes Bild und einen Modell-Turn. VLAs sind genau für diese Schleife gebaut, werden aber meistens auf Roboter-Demonstrationen trainiert; ein solches Modell auf Editor-Aktionen anzusetzen, wäre also ein eigenes Forschungsprojekt. So oder so würde ich das per A/B-Test gegen ein einzelnes Frontier-Modell antreten lassen, das vielleicht einfach schon gut genug ist.

### Die Teile generieren

Wo ich aktuell tatsächlich ein gelerntes Modell einsetzen würde, ist beim Erstellen des Krams, der platziert wird. Meshy und Tripo veröffentlichen beide Forschungsergebnisse: [Meshy T2](https://arxiv.org/abs/2607.28675) macht im Median in 6 Sekunden aus einem Bild ein Mesh mit einem vorgegebenen Vertex-Budget, und Tripos [OmniPart](https://arxiv.org/abs/2507.06165) generiert ein Objekt als separate, editierbare Teile. So etwas einzubinden ist im Grunde nur die Frage, ob der Agent nach einem Asset fragt, statt sich eins aus einem Pack auszusuchen.

Ein generiertes Mesh kommt mit dem Pivot, der Skalierung und der Vorwärtsachse rein, die der Generator ihm verpasst hat, und ohne Collider oder Sockets. Bevor es also irgendwohin wandert, braucht es einen deterministischen Durchlauf: Pivot an die Basis setzen, auf das skalieren, was der Solver verlangt hat, einen Collider bauen (eine konvexe Zerlegung wie [CoACD](https://github.com/SarahWeiii/CoACD) erledigt das), Sockets ermitteln und es dann durch dieselben Checks wie alles andere jagen.

Das meiste, was aktuell als Weltmodell bezeichnet wird, gibt Video aus. [Genie 3](https://deepmind.google/blog/genie-3-a-new-frontier-for-world-models/) und Microsofts [Muse](https://www.nature.com/articles/s41586-025-08600-3) generieren Frames, keine Objekte, die man in einem Editor öffnen kann. [Marble](https://docs.worldlabs.ai/marble/export/mesh) von World Labs kommt dem noch am nächsten, da es ein vereinfachtes Collider-Mesh für Physik und ein texturiertes Mesh exportiert, auch wenn laut der eigenen Doku mit Löchern und schwebenden Fragmenten im Mesh gerechnet werden muss. Sobald Weltmodelle kohärenter werden, halte ich einen brauchbaren Mittelweg für denkbar: Man lässt eines eine Videotour durch eine Szene aus jedem Winkel generieren, ganz im Stil von MTV Cribs, und übergibt das an ein Zwischenmodell, das die Mesh-Generierung und alles andere übernimmt, was die Engine braucht. Der Export von Marble ist im Grunde schon eine grobe Version davon.

### JIT-Steuerung

Der Teil, zu dem ich nicht mehr gekommen bin, war das Steuern des Modells während der Arbeit. Es läuft im Wesentlichen darauf hinaus, Checkpoints in der Agentenschleife zu setzen und neue Instruktionen einzuschleusen, während sie noch läuft, anstatt darauf zu warten, dass das Modell fertig ist, und es erst danach zu korrigieren. Ein langer Edit kann auf halbem Weg schiefgehen, und die Engine hat diese Info meistens schon lange vorliegen, bevor das Modell überhaupt danach sucht. Wenn eine Kiste, die es gerade platziert hat, in der Luft schwebt oder in eine Wand clippt, steht das in den Relationen, sobald sie aufsetzt, und ein Checkpoint kann das direkt zurückmelden, bevor das Modell die nächsten fünf Sachen darauf aufbaut.

### Die Szene direkt lesen

Statt der Relationsansicht könnte man ein Modell trainieren, das den Szenenzustand direkt liest. Die Idee war, den Szenenzustand in kompakte Bitsequenzen zu packen: ein erster Bitblock für den Status (Zustandsvektoren, Flags usw.), dann Chunks von jeweils ein paar Bits, die die Zahlen für bestimmte Zustände kodieren. Das lässt sich deterministisch in JSON und zurück konvertieren, sodass die Engine-Seite kaum etwas tun muss, und ein Qwen-Modell würde darauf feinabgestimmt, die Bits statt des JSON zu lesen. Bis zum Finetuning bin ich allerdings nie gekommen, das ist also alles noch reine Idee.

Dafür gibt es Präzedenzfälle. [SpatialLM](https://arxiv.org/abs/2506.07491) liest Punktwolken über einen Encoder ein und gibt strukturierte Layouts aus, und [GraphToken](https://arxiv.org/abs/2402.05862) trainiert Graph-Encodings, die ein Sprachmodell zu lesen lernt. Eine Liste von Zahlen in einen Prompt einzufügen, trainiert diese Verknüpfung nicht; genau das würde das Finetuning übernehmen.

Ob das tatsächlich etwas spart, hängt allerdings von der Tokenisierung ab. Qwens Tokenizer zerlegt Zahlen in einzelne Ziffern, sodass ein als Nullen und Einsen ausgeschriebener 32-Bit-Float genau 32 Tokens kostet, während „3.14159“ 7 Tokens kostet. Für eine kleine Szene (10 Objekte mit jeweils einer Position, Rotation und Geschwindigkeit, also 100 Floats) sind das 811 Tokens als JSON, 704 als reine Zahlen und etwa 3.300 als Bits. Als Text ausgeschrieben kosten die Bits also etwa viermal so viel wie das JSON. Die Chunks müssten also als eigene Tokens reingehen, eins pro Chunk statt eins pro Bit, und ein Chunk aus ein paar Bits ist ohnehin viel kleiner als ein ganzer Float.

**[FIGURE token-count: tokens for the same scene state as JSON, as digits and as bits, counted with the Qwen tokenizer]**

Mit so einem Mapping, aufgezeichnet über etwa 500 Playthrough-Sessions (ein paar hundert Spielstunden), könnte man Qwen auch darauf trainieren, den nächsten Zustand genauso vorherzusagen, wie es das nächste Token vorhersagt, wobei jeder Schritt eine dieser Bitsequenzen ist. Das ist ein Weltmodell, das Engine-Zustände statt Video ausgibt, und da die Bits direkt zu JSON dekodiert werden, kann alles, was es vorhersagt, in die Engine wandern und wie alles andere geprüft werden. Das Nächste, was ich dazu kenne, ist [Wang et al.](https://arxiv.org/abs/2406.06485), die LLMs den nächsten Zustand von textbasierten Spielen vorhersagen ließen, ausgeschrieben als JSON; GPT-4 kam bei Übergängen, bei denen sich tatsächlich etwas änderte, auf maximal 59,9 % (allerdings ohne entsprechendes Training). Ich habe nichts davon ausprobiert, wollte es aber mal irgendwo aufschreiben.

Das meiste, worin das Modell hier schlecht war, musste eigentlich gar nicht seine Aufgabe sein. Die Engine übergibt ihm die Szene als Relationen und der Solver behält die Zahlen; für das Modell bleibt also nur herauszufinden, was die Person will, und dafür braucht es am anderen Ende immer noch einen echten Menschen. Es gibt hier eine Menge, zu dem ich nicht mehr gekommen bin (Interaktions-Maps, JIT-Steuerung, die Spezialmodelle, die Bits); nehmt die zweite Hälfte also einfach als Liste von Dingen, die ich als Nächstes ausprobieren würde :)

~ A.
