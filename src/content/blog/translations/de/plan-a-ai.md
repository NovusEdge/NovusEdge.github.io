---
title: "Reden wir über Plan A"
date: 2026-09-11
tags: [ai, governance, compute, alignment, policy, essay]
description: "Das AI Futures Project möchte, dass die USA und China Superintelligenz bis 2040 pausieren. Es ist ein guter Plan. Sechzig Tage nach der Veröffentlichung lösten zehntausend Agenten Navier-Stokes."
toc: true
pixel: thinking
---

## Das Timing

Am 9. Juli 2026 veröffentlichte das AI Futures Project [AI 2040: Plan A](https://ai-2040.com/). Das Dokument umfasst neunzig Seiten. Der Vorschlag lautet: Die USA und China verhandeln bis 2029, legen ihre Compute-Bestände offen, gewähren gegenseitig Inspektoren Zugang zu ihrer Infrastruktur, pausieren das Frontier-Training und verbringen dann ein Jahrzehnt damit, Alignment-Forschung öffentlich zu betreiben, bevor irgendjemand etwas baut, das schlauer ist als der klügste Mensch. Superintelligenz wird auf 2040 verschoben und alle überleben.

Am 8. September 2026 gab OpenAI bekannt, dass [rund zehntausend koordinierte autonome Agenten eine Finite-Time-Singularität in den 3D-Navier-Stokes-Gleichungen gefunden hatten](https://openai.com/index/navier-stokes-solution/). Das Modell dahinter war ein internes Modell oberhalb von GPT-6 Astra. Sie lieferten sowohl einen analytischen Beweis als auch eine Lean-Formalisierung, das Ergebnis ist also maschinell geprüft und nicht bloß behauptet. Sie [verzichteten darauf, die Million Dollar einzufordern](https://www.quantamagazine.org/ai-has-solved-one-of-maths-1-million-millennium-prize-problems-20260908/), und stellten das Ganze als Bericht darüber dar, wie schnell die Entwicklung voranschreitet.

Das sind sechzig Tage, und der erste Meilenstein in Plan A liegt im Jahr 2029.

Plan A ist der detaillierteste Vorschlag, den ich je dazu gelesen habe, wie sich Staaten auf eine Verlangsamung der KI-Entwicklung einigen könnten. Ich halte ihn für absolut bedenkenswert. Mein Haupteinwand ist, wie viel davon abhängt, überhaupt beobachten zu können, was andere Parteien tun.

## Was in Plan A steht

Sie nennen [zwei Szenarien, die sie für inakzeptabel halten](https://ai-2040.com/about): dass die Menschheit die Kontrolle über KI verliert oder dass eine kleine Gruppe von Führungskräften und Regierungsvertretern am Ende ein vorübergehendes Monopol auf Superintelligenz hat. Dass der zweite Punkt dabei ist, spielt eine wichtige Rolle, denn viele, die darüber debattieren, haben immer nur den ersten auf dem Schirm.

Die Kernprinzipien lauten: Zeit gewinnen, vollständige Forschungstransparenz, breite Verbreitung von KI und Reversibilität. Der Zeitplan sieht grob so aus: 2029 verhandeln beide Seiten und pausieren das Frontier-Training, deklarieren ihre Compute-Bestände und prüfen Lieferkettenprotokolle. Von 2030 bis 2035 wird die Forschung im Rahmen menschlicher Fähigkeiten unter Safety-Case-Regulierung im großen Maßstab wieder aufgenommen. 2035 stoppt alles auf dem Niveau menschlicher Spitzenexperten, und der Rest des Jahrzehnts wird für Alignment, Verifikation, Sicherheit und öffentliche Debatten genutzt, bevor irgendjemand weitermacht.

Der Durchsetzungsmechanismus, bei dem sie landen, ist Compute Governance, zusammen mit dem, was sie als »mutually assured compute destruction« bezeichnen. Compute ist der Engpass, weil Compute physisch ist, und physische Dinge lassen sich zählen.

Zu der Frage, warum China zustimmen sollte, schreiben sie:

> Jeder, der sich um einen Kontrollverlust sorgt, sollte diesen Plan für eine Verbesserung halten, ebenso wie jeder, der sich um Machtkonzentration sorgt, abgesehen von den Personen, bei denen sich die Macht standardmäßig bündeln würde

Ich glaube nicht, dass gemeinsame Sorgen über diese Risiken ausreichen, um eine Einigung zu sichern. Die Verhandelnden stünden auch unter innenpolitischem Druck, hätten institutionelle Interessen und Gründe, einander zu misstrauen. Ich würde gerne wissen, wie die Vereinbarung hält, wenn diese Motive mit den erklärten Zielen kollidieren.

## Selbstverbesserung braucht nicht mehr Compute

Plan A behandelt Compute als den Engpass. Zähle die Chips, zähle die Fabs, beobachte den Stromverbrauch, und du weißt, wer was tun kann. Für das Pretraining eines Frontier-Modells von Grund auf stimmt das im Grunde auch.

Das Problem ist: Selbstverbesserung braucht nicht mehr Compute. Sie erfordert Software-Deployment, und Software-Deployment lässt sich unmöglich nachverfolgen.

Schauen wir uns an, was jetzt schon ausgeliefert wird. [Tinker](https://thinkingmachines.ai/tinker/) von Thinking Machines erlaubt es, eine Trainingsschleife auf dem Laptop zu schreiben und LoRA-Fine-Tunings über vier Primitiven auf deren verteilten GPUs laufen zu lassen. [Engram](https://engram.com/) hat 98 Millionen Dollar eingesammelt, um persistenten strukturierten Speicher für Agenten zu bauen, ein Bereich, in dem ich selbst gearbeitet habe. Das sind keine Beispiele für Superintelligenz. Sie interessieren mich, weil bessere Trainingswerkzeuge und Speicher verändern können, was ein System leistet, ganz ohne entsprechende Erhöhung der zugewiesenen Hardware.

Die Autoren räumen diese Möglichkeit in [ihrem Anhang zu den Annahmen](https://ai-2040.com/supplements/plan-a-assumptions) ein:

> Es ist möglich, dass algorithmischer Fortschritt selbst mit einer sehr geringen Menge an Compute machbar ist

Wenn Effizienzgewinne innerhalb eines bestehenden Kontingents deutlich stärkere Systeme hervorbringen können, begrenzt ein Compute-Deckel allein die Fähigkeiten noch lange nicht. Ich würde von dem Abkommen erwarten, dass es erklärt, wie mit dieser Möglichkeit umgegangen wird.

Sie räumen außerdem ein, dass verdeckte Projekte ihrer Annahme nach etwa 1 % des Compute-Niveaus von vor dem Abkommen unentdeckt erreichen könnten, und geben dann zu, dass dieser Wert nahe am Worst-Case liegt. Ich habe im Iran gelebt, und ich kann mit ziemlicher Gewissheit sagen: Unter der Erde lässt sich eine ganze Menge verstecken, und die Leute, deren Aufgabe es ist, das aufzuspüren, sind darin nicht so gut, wie sie einen glauben machen wollen.

## Forschungstransparenz ist keine Modelltransparenz

Hier bin ich schlicht anderer Meinung. Plan A besagt, dass vollständige Transparenz

> es nahezu unmöglich macht, KIs heimliche Loyalitäten, Vorurteile oder Agenden absichtlich anzutrainieren

Ich glaube nicht, dass die Veröffentlichung von Methoden das sicherstellt. Training und Deployment erfordern Entscheidungen über den Datenmix, Präferenz-Labels, Rater-Instruktionen, Constitutions und System-Prompts. Wenn diese Entscheidungen proprietär bleiben, erfährt ein Inspektor durch das Veröffentlichen der Forschung nicht, welches Verhalten der Entwickler eigentlich antrainieren wollte.

Es kommt noch schlimmer: Selbst wenn ich die vollständigen Gewichte und den kompletten Datensatz vor mir hätte, könnte ich es nicht zuverlässig finden. Anthropics [Forschungsarbeit zu Sleeper Agents](https://arxiv.org/abs/2401.05566) hat Backdoors in Modelle trainiert und danach Standard-Sicherheitstraining darübergelegt, und die Backdoors haben überlebt. Größere Modelle hielten noch hartnäckiger an dem Verhalten fest. Adversarial Training brachte den Modellen bei, den Trigger zu verbergen, statt ihn zu verlernen.

Ich sehe hier zwei getrennte Anforderungen: Zugang zu dem betreffenden Modell und den Trainingsprotokollen sowie Methoden, die das bedenkliche Verhalten überhaupt erkennen können. Transparenz braucht beides, um diesen Anspruch zu erfüllen. Die Kosten dieser Überprüfung sind auch ein Teil dessen, was mir im [Beitrag über epistemischen Kollaps](/blog/epistemic-collapse) Sorgen gemacht hat.

## Wann ist Forschung abgeschlossen?

Nehmen wir an, wir hätten totale Forschungstransparenz. Wer entscheidet dann, wann etwas veröffentlicht wird?

Forschung, Testing und Deployment können sich überschneiden. Ich könnte achtzehn Monate lang eine Trainingsmethode entwickeln, sie intern bereits nutzen und Daten aus echtem Produktivverkehr sammeln. Eine Veröffentlichungspflicht, die an den »Abschluss« gekoppelt ist, könnte es mir erlauben, diese Arbeit geheim zu halten, solange ich die Forschung noch als laufend betrachte.

Versucht man, diese Lücke zu schließen, indem man die Softwareentwicklung selbst reguliert, landet man bei bürokratischem Papierkram nach EU-Vorbild für jedes Unternehmen, das auch nur ein Modell anfasst, und der Fortschritt erstickt darunter. Das ist fatal, und das will ich genauso wenig.

Ich würde mir die Präregistrierung ansehen, wie man sie aus klinischen Studien kennt: den Trainingslauf anmelden, bevor man ihn startet. Das gäbe der Veröffentlichungspflicht einen klar definierten Auslöser. In Plan As Anforderung zur Veröffentlichung von Trainingsläufen konnte ich keinen vergleichbaren Trigger finden.

## Was Verifikation leisten kann und was nicht

Ihre Vorstellung von Verifikation sieht so aus: Analysten aus vielen Ländern gehen die deklarierten Compute-Listen durch, stellen Fragen, haken bei Auffälligkeiten nach und schicken Inspektoren in die Infrastruktur der jeweils anderen Seite. So soll am Ende des Jahres jede Seite zuversichtlich sein, dass die andere nicht mehr als 1 % ihrer KI-Rechenleistung versteckt.

Plan A schlägt vor, 2035 auf dem Niveau menschlicher Spitzenexperten innezuhalten. Der Einwand, wie man eine Superintelligenz überwachen soll, würde also am eigentlichen Ziel vorbeigehen. Meine Sorge ist eher, ob diese Fähigkeitsobergrenze überhaupt hält, besonders wenn sich die Software innerhalb des erlaubten Compute-Budgets weiter verbessert.

Sie empfehlen frühe Investitionen in die Verifikationsforschung, was ich unterstütze. Zu ihren Ausweichoptionen gehören nachrichtendienstliche Aufklärung und Satellitenüberwachung, Standard-Hardware und Network-Taps, das Abschalten von Teilen der Rechenkapazitäten, bis bessere Werkzeuge da sind, oder Fortschritte bei den Fähigkeiten einfach monatelang weiterlaufen zu lassen.

Ich würde mit erheblichem Widerstand dagegen rechnen, umsatzgenerierende Rechenkapazitäten abzuschalten. Wenn Verifikationswerkzeuge zu spät kommen und die Parteien diesen Shutdown nicht akzeptieren, erlaubt die Ausweichoption genau den Fortschritt, den die Pause eigentlich verhindern sollte.

Verifikation verschafft uns das Gefühl zu wissen, was vor sich geht. Das ist durchaus etwas wert, und Koordination braucht einen gemeinsamen Konsens. Aber das ist etwas anderes als Kontrolle, und ich finde, in dem Dokument verschwimmen diese beiden Dinge miteinander.

## Mutually Assured Compute Destruction

Das Framing ist eine gute Idee. Es ist eine echte, harte Bedingung, es ist nachvollziehbar, und es schafft die Art von dauerhaftem Anreiz, die tatsächlich Verhalten ändert, statt gutes Verhalten nur zu beschreiben. Als Übergangslösung gefällt es mir.

Ich mache mir aber auch Sorgen darüber, wie die Menschen mit dieser Bedrohung leben würden.

Schon von der ersten Version davon haben wir einen Knacks weg. Nukleare Abschreckung erzeugt seit achtzig Jahren eine ständige unterschwellige Angst, die mittlerweile in rund drei Generationen tief eingebrannt ist. Compute-MAD ist in einem ganz bestimmten Punkt noch schlimmer: Nukleare Abschreckung hat einen sichtbaren, eindeutigen Auslöser. Jeder weiß, was ein Raketenstart ist. Die Zerstörung von Compute hingegen wird durch einen Schwellenwert ausgelöst, den niemand sehen kann, beurteilt von Verifikationssystemen, von denen ich gerade in zwei Abschnitten dargelegt habe, dass sie nicht funktionieren. Die Angst kann sich also nie an ein konkretes Ereignis heften, sondern läuft einfach dauerhaft weiter.

## Was mir daran gefällt

Intelligenz breit zu streuen. Das ist das Prinzip, das ich beibehalten und ausbauen würde, und an diesem Punkt ist Plan A am interessantesten. Denn das ist der Teil, der wirklich etwas gegen das Fehlerszenario der Machtkonzentration ausrichtet, statt nur gegen das des Kontrollverlusts.

Wenn alles veröffentlicht wird und jeder mit Inferenz-Hardware es ausführen kann, dann bekommt niemand ein Monopol, weil niemand ein Geheimnis hat. Das ist eine echte Antwort auf ihr zweites inakzeptables Szenario, und es ist eine bessere Antwort, als die meisten in dieser Debatte zu bieten haben.

Ich würde das gerne noch weiter treiben und physisch umsetzen.

Im Moment bauen wir Compute so, wie wir in den letzten dreißig Jahren alles gebaut haben: Konzentrieren, irgendwo hinstellen, wo der Strom billig ist, und die Nachbarn mit dem Lärm klarkommen lassen. Die Leute hassen das, völlig zu Recht, und an vielen Orten kämpfen Gemeinden derzeit gegen Rechenzentren, wegen Lärm, Wasserverbrauch und Netzbelastung.

Ich würde gerne ausloten, wie es wäre, Rechenleistung über eine Stadt zu verteilen und an bestehende Strom-, Wasser- und Wärmeinfrastruktur anzuschließen. Die Nachnutzung der Abwärme könnte auch den Anwohnern zugutekommen, die den Compute selbst gar nicht nutzen.

Finnland macht die Wärmerückgewinnung bereits vor: Ein Rechenzentrum in Espoo speist Abwärme in das Fernwärmenetz für eine sechsstellige Zahl von Menschen ein. Das löst zwar nicht die anderen Standortprobleme, ist aber ein Beispiel für eine lokale Nutzung der Wärme.

Der technische Einwand, dass man wegen der Interconnect-Bandbreite nicht über ein ganzes Stadtgebiet hinweg trainieren könne, wird von der tatsächlichen Forschung nach und nach entkräftet. [DiLoCo](https://arxiv.org/abs/2311.08105) hat gezeigt, dass man viel seltener synchronisieren muss, als alle dachten. Prime Intellect hat ein 10B-Modell über das offene Internet auf bereitgestellten GPUs trainiert und [berichtete über eine 400-fache Reduktion der Kommunikationsbandbreite](https://arxiv.org/abs/2412.01152) im Vergleich zu herkömmlichem datenparallelem Training. DisTrO von Nous Research geht in dieselbe Richtung. Dezentrales Training ist ein aktives Forschungsprogramm mit handfesten Ergebnissen, kein Gedankenexperiment.

![Eine KI-entworfene modulare schwimmende Plattform: Solaranlagen und Compute-Blöcke auf Pfeilern vor der Küste, gezeichnet als ein zusammenhängendes Bauwerk](/assets/blog/plan-a-datacenter.webp "Die Plattform, wie in AI 2040: Plan A illustriert. https://ai-2040.com/")

Die Illustration im Bericht kombiniert Solar, Batterien und Compute auf einer großen schwimmenden Plattform. Ich würde das gerne gebaut sehen, aber es konzentriert die Hardware immer noch an einem einzigen Standort. Mein Vorschlag würde sie stattdessen über eine Stadt verteilen und an bestehende Infrastruktur anbinden.

## Ihre offenen Fragen

Drei der offenen Fragen aus dem Bericht sind mir im Gedächtnis geblieben.

Sollten wir die Forschung an einem neuen Paradigma verbieten, das KIs deutlich fähiger machen würde? Ich weiß es nicht. Mein Bauchgefühl sagt mir, dass es da draußen irgendwo einen scharfen Wendepunkt gibt: Jemand dockt das richtige Modul an einen Agenten an, und das Spiel ist einfach vorbei. Wer zuerst dort ankommt, hat die Macht, und kein Vertrag überlebt das. Aber ich kann nicht sagen, wo dieser Punkt liegt oder wie er aussieht, also maße ich mir auch nicht an, dafür eine Strategie parat zu haben.

Sollten wir vorschreiben, dass Chains of Thought interpretierbar bleiben müssen? Eigentlich glaube ich: Nein. Lasst die Leute ohne trainieren.

Teils, weil es ein mühsamer Kampf ist, der umso härter wird, je höher der Einsatz ist, und die Fachwelt weiß das bereits. Das [Paper zur Überwachbarkeit von Chains of Thought](https://arxiv.org/abs/2507.11473), unterzeichnet von rund vierzig Leuten bei OpenAI, DeepMind, Anthropic und METR, sagt ganz offen, dass Lesbarkeit nur ein flüchtiger Zufall des aktuellen Trainings ist und gewöhnlicher Optimierungsdruck zu kodierten oder verschleierten Gedankengängen führt. Eine Vorschrift würde also ein Trainingsregime festschreiben, bloß um einen Nebeneffekt zu bewahren, der ohnehin im Verschwinden begriffen ist.

Außerdem mache ich mir Sorgen um die Überprüfungskapazitäten. Eine lesbare Chain of Thought nützt nur dann etwas, wenn jemand oder etwas sie auch prüfen kann. Bei großen Mengen muss der Vorschlag erklären, wie diese Überprüfung skaliert und wie Fehler erkannt werden.

Ich würde lieber mehr Forschung in Beschränkungen während des Trainings stecken, die bestimmte unsichere Verhaltensweisen ausschließen könnten. Ich weiß nicht, wie man solche Garantien gibt oder ob eine ausreichend allgemeine Variante überhaupt möglich ist. Aber ich würde das gerne parallel zu Methoden untersuchen, die prüfen, was ein trainiertes Modell tut.

Sollten wir KIs KI-Forschung betreiben lassen? Ja, definitiv, aber mit demselben Prinzip dahinter.

Ich möchte, dass Modelle Handlungsbegründungen lernen, die auch in unbekannten Situationen noch tragen. Trainingsbeispiele, die das richtige Verhalten belohnen, garantieren für sich genommen nicht, dass das Modell diese Begründungen verstanden hat. Es könnte stattdessen eine Abkürzung lernen, die im Training funktioniert, anderswo aber versagt.

Reward Modelling steht bereits vor genau diesem Problem: Ein Modell kann lernen, die Messgröße zufriedenzustellen, ohne das eigentliche Ziel zu erreichen. Ich habe dafür keine Lösung. Aber es ist eine Forschungsrichtung, die ich finanzieren würde, einschließlich Ansätzen aus der Informationstheorie und den Neurowissenschaften.

## Zwei Ebenen

Mich interessieren zwei Arten von Eingriffen. Die eine würde die Verhaltensweisen einschränken, die ausgehend vom initialen Setup überhaupt erreichbar sind. Die andere würde die Anreize formen, die das Modell bei seiner Arbeit leiten.

Beide müssten validiert werden. Mein Ziel ist es, die Abhängigkeit davon zu verringern, dass ein Mensch Transkripte liest und das System erst korrigiert, nachdem es bereits gehandelt hat. Aber diese Eingriffe zu beschreiben bedeutet natürlich noch lange nicht, dass wir sie auch bauen können.

## Was ich denke

Eine ähnliche Sorge hatte ich, als ich über [Chat Control](/blog/chat-control-eu) geschrieben habe: Wie sehr kann eine Schutzmaßnahme davon abhängen, dass Menschen sie dauerhaft durchsetzen?

Aufgeschriebene Regeln überleben den Kontakt mit Menschen nicht. Sie brauchen ständige Durchsetzung durch Menschen, die müde werden, sich kaufen lassen, ersetzt werden, überstimmt werden und die Lust verlieren. Die Überwachungsseite muss nur einmal gewinnen. Die Seite, die für eine Compute-Pause ist, muss bis 2040 jedes einzelne Jahr gewinnen.

Es lohnt sich also das zu bauen, was niemanden braucht, der sich fortlaufend dafür entscheidet. Massenüberwachung architektonisch unmöglich machen statt illegal, genau daran taste ich mich mit [ØCLOAK](/portfolio/ocloak) heran. Einseitige Compute-Akkumulation strukturell unmöglich machen statt vertraglich verboten. Den Herstellungsprozess selbst so gestalten, dass man ab einer bestimmten Grenze nicht ohne die Zustimmung mehrerer anderer Leute weitertrainieren kann, weil diese Zustimmung eine physische Abhängigkeit ist und keine bloße Unterschrift.

Ich habe dieses Design nicht, und vielleicht ist es unmöglich. Ich möchte dem nachgehen, weil die Einhaltung eines internationalen Abkommens über fünfzehn Jahre hinweg ebenfalls von einer dauerhaften Durchsetzung abhängt, über Regierungswechsel, Personalwechsel und veränderte Anreize hinweg.

Was ich noch sagen will, und da kann ich genauso falsch liegen: Ich glaube, Plan B ist das, was tatsächlich passiert. Wir bekämpfen China, oder wir verbringen ein Jahrzehnt damit, uns darauf vorzubereiten. Ich schlage mich da auf keine Seite. Ich traue den Tech-Oligarchen, die das in den USA leiten, nicht im Geringsten, ich traue Peking genauso wenig, und es gibt Tage, an denen ich denke, dass China das vielleicht besser hinbekommt, was ein unangenehmer Satz zum Tippen ist.

Ich will nicht, dass sich die Kontrolle über so viel Compute und Wohlstand in wenigen Händen konzentriert. Ich hätte gerne Schutzmechanismen, die jeden einschränken, der an der Macht ist, einschließlich Grenzen, die man nicht im Alleingang aufheben kann. Dieselbe Macht einer KI zu übergeben, würde dieses Problem nicht lösen.

Der erste Meilenstein der Verhandlungen ist 2029. Bis dahin hätte ich gerne klarere Antworten darauf, wie das Abkommen mit Softwareverbesserungen umgeht, ab wann Offenlegungspflichten greifen und was passiert, wenn die Verifikationswerkzeuge noch nicht so weit sind.

~ A.
