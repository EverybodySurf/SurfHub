// Guide details in Luis's words (confirmed 30 Dec night, draft 31 Dec).
// [[key:display]] marks a tappable term; tapping shows its one-line definition.
export type GuideDetails = {
  title: string;
  hint: string;
  sections: { title: string; paras: string[] }[];
  terms: Record<string, { label: string; def: string }>;
};

export const guideDetails: Record<string, GuideDetails> = {
  en: {
    title: 'The details, in plain words',
    hint: 'Tap an underlined word for a one-line explanation.',
    sections: [
      { title: 'Closest to the peak has priority', paras: [
        '[[peak:Closest to the peak]] has priority. Locals have extra priority — it\'s their home wave.',
        'Why? Locals know the [[inside:inside]], the [[outside:outside]], and where the [[midranger:mid-rangers]] pop up. They know where the peak is, where the best spots are — the little ins and outs. That\'s how they catch waves: knowledge, not just position. Sometimes they\'re locked in, in the zone, and going for it even when the priority looks like yours. You can feel it out there — who\'s comfortable, who\'s home.',
        'So say hello. And if you\'re going, make it clear: a yell — “coming through” — keeps everyone safe, both ways. If someone closer to the peak calls it, that\'s their priority. No [[dropin:drop-ins]], no [[snaking:snaking]].',
      ]},
      { title: 'Paddle wide', paras: [
        'Paddling back out? [[paddlewide:Paddle wide]] — go around the breaking zone, not straight through it. Use the [[channel:channels]].',
        'The wide route keeps you clear of riders coming toward you, so nobody has to dodge you and you never paddle into someone\'s line.',
      ]},
      { title: 'Get out of the way — into the whitewater', paras: [
        'Caught inside, or watching a surfer catch a wave right in front of you? Stay calm, breathe — and don\'t race for the [[shoulder:shoulder]]. The rider wants the shoulder too, for speed, for the turn. Racing there means racing for the exact same spot.',
        'Instead, paddle into the peak, into what\'s already broken. [[duckdive:Duck dive]] or [[turtleroll:turtle roll]], manage yourself through the whitewater, and give them a free, open shoulder — a free canvas. Then out the back, and keep paddling to your spot in the [[lineup:lineup]]. Training your duck dive and turtle roll is part of it: managing yourself in conditions, calmly. Waves come in [[set:sets]] — there will be another.',
      ]},
      { title: 'Hold on to your board', paras: [
        'Key thing: hold on to your board. On normal days, you hold it — to protect other people, and yourself. Letting go is giant-wave survival only.',
      ]},
    ],
    terms: {
      peak: { label: 'Peak', def: 'Where the wave first breaks; closest to it has priority.' },
      dropin: { label: 'Drop-in', def: 'Taking off on a wave someone else is already riding, in front of them.' },
      snaking: { label: 'Snaking', def: 'Paddling around someone to steal their priority position.' },
      shoulder: { label: 'Shoulder', def: 'The open, unbroken face of the wave — the rider\'s canvas for speed and turns.' },
      channel: { label: 'Channel', def: 'Deeper water beside the break where waves don\'t break; the calm way back out.' },
      paddlewide: { label: 'Paddle wide', def: 'Paddle around the breaking zone, not through it, clear of riders.' },
      duckdive: { label: 'Duck dive', def: 'Pushing your board under an oncoming wave and following it through.' },
      turtleroll: { label: 'Turtle roll', def: 'Flipping board and body over so whitewater passes over you, board held tight.' },
      midranger: { label: 'Mid-ranger', def: 'A wave that pops up between the inside and the outside.' },
      lineup: { label: 'Lineup', def: 'Where surfers wait for waves, near the peak.' },
      inside: { label: 'Inside', def: 'The zone closer to shore, where waves have already broken.' },
      outside: { label: 'Outside', def: 'The zone farther out, beyond where waves break.' },
      set: { label: 'Set', def: 'A group of bigger waves arriving together, with calmer gaps between.' },
    },
  },
  fr: {
    title: 'Les détails, en mots simples',
    hint: 'Touche un mot souligné pour une explication en une ligne.',
    sections: [
      { title: 'Priorité au plus proche du pic', paras: [
        '[[peak:Le plus proche du pic]] a la priorité. Les locaux ont une priorité en plus — c\'est leur vague, leur maison.',
        'Pourquoi ? Les locaux connaissent l\'[[inside:intérieur]], l\'[[outside:extérieur]] et là où les [[midranger:mid-rangers]] apparaissent. Ils savent où est le pic, où sont les meilleurs endroits — les petits secrets du spot. C\'est comme ça qu\'ils attrapent des vagues : par la connaissance, pas seulement par la position. Parfois ils sont verrouillés, dans leur zone, et ils y vont même quand la priorité semble être la tienne. Ça se sent, là-bas — qui est à l\'aise, qui est chez lui.',
        'Alors dis bonjour. Et si tu y vas, rends-le clair : un cri — « coming through » — garde tout le monde en sécurité, dans les deux sens. Si quelqu\'un de plus proche du pic l\'appelle, c\'est sa priorité. Pas de [[dropin:drop-in]], pas de [[snaking:snake]].',
      ]},
      { title: 'Rame au large', paras: [
        'Tu rames pour ressortir ? [[paddlewide:Rame au large]] — contourne la zone d\'impact, ne la traverse pas. Utilise les [[channel:chenaux]].',
        'La route large te garde à l\'écart des surfeurs qui viennent vers toi : personne n\'a à t\'éviter, et tu ne rames jamais dans la ligne de quelqu\'un.',
      ]},
      { title: 'Dégage le passage — vers la mousse', paras: [
        'Pris à l\'intérieur, ou un surfeur prend une vague juste devant toi ? Reste calme, respire — et ne cours pas vers l\'[[shoulder:épaule]]. Le surfeur veut aussi l\'épaule, pour la vitesse, pour le virage. Y courir, c\'est courir vers exactement le même endroit.',
        'À la place, rame vers le pic, vers ce qui a déjà cassé. [[duckdive:Canard]] ou [[turtleroll:turtle roll]], gère-toi dans la mousse, et laisse-lui une épaule libre et ouverte — une toile libre. Puis passe derrière, et continue de ramer vers ta place dans le [[lineup:line-up]]. Entraîner ton canard et ton turtle roll fait partie du jeu : te gérer dans les conditions, calmement. Les vagues arrivent en [[set:séries]] — il y en aura une autre.',
      ]},
      { title: 'Tiens ta planche', paras: [
        'Le point clé : tiens ta planche. Les jours normaux, tu la tiens — pour protéger les autres, et toi-même. La lâcher, c\'est uniquement la survie en vague géante.',
      ]},
    ],
    terms: {
      peak: { label: 'Pic', def: 'Là où la vague casse en premier ; le plus proche a la priorité.' },
      dropin: { label: 'Drop-in', def: 'Partir sur une vague que quelqu\'un surfe déjà, devant lui.' },
      snaking: { label: 'Snake', def: 'Contourner quelqu\'un à la rame pour voler sa position prioritaire.' },
      shoulder: { label: 'Épaule', def: 'La face ouverte et non cassée de la vague — la toile du surfeur pour la vitesse et les virages.' },
      channel: { label: 'Chenal', def: 'Eau plus profonde à côté du break où les vagues ne cassent pas ; le chemin calme pour ressortir.' },
      paddlewide: { label: 'Ramer au large', def: 'Contourner la zone d\'impact à la rame, sans la traverser, à l\'écart des surfeurs.' },
      duckdive: { label: 'Canard', def: 'Pousser ta planche sous une vague qui arrive et la suivre à travers.' },
      turtleroll: { label: 'Turtle roll', def: 'Retourner planche et corps pour que la mousse passe au-dessus, planche bien tenue.' },
      midranger: { label: 'Mid-ranger', def: 'Une vague qui apparaît entre l\'intérieur et l\'extérieur.' },
      lineup: { label: 'Line-up', def: 'Là où les surfeurs attendent les vagues, près du pic.' },
      inside: { label: 'Intérieur', def: 'La zone plus près du bord, où les vagues ont déjà cassé.' },
      outside: { label: 'Extérieur', def: 'La zone plus au large, au-delà de là où les vagues cassent.' },
      set: { label: 'Série', def: 'Un groupe de vagues plus grosses qui arrivent ensemble, avec des accalmies entre.' },
    },
  },
  es: {
    title: 'Los detalles, en palabras claras',
    hint: 'Toca una palabra subrayada para una explicación en una línea.',
    sections: [
      { title: 'Prioridad junto al pico', paras: [
        '[[peak:Quien está junto al pico]] tiene prioridad. Los locales tienen prioridad extra: es su ola, su casa.',
        '¿Por qué? Los locales conocen el [[inside:interior]], el [[outside:exterior]] y dónde aparecen las [[midranger:mid-rangers]]. Saben dónde está el pico, dónde están los mejores sitios, los pequeños secretos del spot. Así agarran olas: con conocimiento, no solo con posición. A veces están concentrados, en su zona, y van a por ella aunque la prioridad parezca tuya. Eso se siente ahí fuera: quién está cómodo, quién está en casa.',
        'Así que saluda. Y si vas, hazlo claro: un grito, «coming through», mantiene a todos seguros, en ambos sentidos. Si alguien más cerca del pico la pide, es su prioridad. Sin [[dropin:drop-ins]], sin [[snaking:remar por dentro]].',
      ]},
      { title: 'Rema por fuera', paras: [
        '¿Remando de vuelta? [[paddlewide:Rema por fuera]]: rodea la zona de impacto, no la atravieses. Usa los [[channel:canales]].',
        'La ruta ancha te mantiene lejos de los surfistas que vienen hacia ti: nadie tiene que esquivarte y nunca remas en la línea de otro.',
      ]},
      { title: 'Aparta — hacia la espuma', paras: [
        '¿Atrapado dentro, o un surfista agarra una ola justo delante de ti? Mantén la calma, respira, y no corras hacia el [[shoulder:hombro]]. El surfista también quiere el hombro, para la velocidad, para el giro. Correr allí es correr al mismo sitio exacto.',
        'En cambio, rema hacia el pico, hacia lo que ya rompió. [[duckdive:Pato]] o [[turtleroll:turtle roll]], gestiónate en la espuma y déjale un hombro libre y abierto, un lienzo libre. Luego pasa por detrás y sigue remando a tu sitio en el [[lineup:pico]]. Entrenar el pato y el turtle roll es parte de ello: gestionarte en las condiciones, con calma. Las olas vienen en [[set:series]]: habrá otra.',
      ]},
      { title: 'Sujeta tu tabla', paras: [
        'Lo clave: sujeta tu tabla. En días normales la sujetas, para proteger a los demás y a ti. Soltarla es solo supervivencia en olas gigantes.',
      ]},
    ],
    terms: {
      peak: { label: 'Pico', def: 'Donde la ola rompe primero; quien está junto a él tiene prioridad.' },
      dropin: { label: 'Drop-in', def: 'Ponerse de pie en una ola que otro ya está surfeando, delante de él.' },
      snaking: { label: 'Remar por dentro', def: 'Remar alrededor de alguien para robarle su posición prioritaria.' },
      shoulder: { label: 'Hombro', def: 'La cara abierta y sin romper de la ola: el lienzo del surfista para velocidad y giros.' },
      channel: { label: 'Canal', def: 'Agua más profunda junto a la rompiente donde las olas no rompen; el camino tranquilo de vuelta.' },
      paddlewide: { label: 'Remar por fuera', def: 'Rodear la zona de impacto remando, sin atravesarla, lejos de los surfistas.' },
      duckdive: { label: 'Pato', def: 'Empujar tu tabla bajo una ola que viene y seguirla a través.' },
      turtleroll: { label: 'Turtle roll', def: 'Voltear tabla y cuerpo para que la espuma pase por encima, tabla bien sujeta.' },
      midranger: { label: 'Mid-ranger', def: 'Una ola que aparece entre el interior y el exterior.' },
      lineup: { label: 'Pico / line-up', def: 'Donde los surfistas esperan las olas, cerca del pico.' },
      inside: { label: 'Interior', def: 'La zona más cerca de la orilla, donde las olas ya rompieron.' },
      outside: { label: 'Exterior', def: 'La zona más afuera, más allá de donde rompen las olas.' },
      set: { label: 'Serie', def: 'Un grupo de olas más grandes que llegan juntas, con calmas entre ellas.' },
    },
  },
  pt: {
    title: 'Os detalhes, em palavras simples',
    hint: 'Toca numa palavra sublinhada para uma explicação numa linha.',
    sections: [
      { title: 'Prioridade junto ao pico', paras: [
        '[[peak:Quem está junto ao pico]] tem prioridade. Os locais têm prioridade extra — é a onda deles, a casa deles.',
        'Porquê? Os locais conhecem o [[inside:interior]], o [[outside:exterior]] e onde as [[midranger:mid-rangers]] aparecem. Sabem onde está o pico, onde estão os melhores sítios — os pequenos segredos do spot. É assim que apanham ondas: com conhecimento, não só com posição. Às vezes estão concentrados, na zona, e vão a ela mesmo quando a prioridade parece tua. Isso sente-se lá fora — quem está à vontade, quem está em casa.',
        'Por isso cumprimenta. E se fores, torna claro: um grito — «coming through» — mantém todos seguros, nos dois sentidos. Se alguém mais perto do pico a chamar, é a prioridade dele. Sem [[dropin:drop-ins]], sem [[snaking:remar por dentro]].',
      ]},
      { title: 'Rema por fora', paras: [
        'A remar de volta? [[paddlewide:Rema por fora]] — contorna a zona de impacto, não a atravesses. Usa os [[channel:canais]].',
        'A rota larga mantém-te longe dos surfistas que vêm na tua direção: ninguém tem de te desviar e nunca remas na linha de outro.',
      ]},
      { title: 'Sai da frente — para a espuma', paras: [
        'Preso dentro, ou um surfista apanha uma onda mesmo à tua frente? Mantém a calma, respira — e não corras para o [[shoulder:ombro]]. O surfista também quer o ombro, para a velocidade, para a viragem. Correr para lá é correr para exatamente o mesmo sítio.',
        'Em vez disso, rema para o pico, para o que já quebrou. [[duckdive:Bico de pato]] ou [[turtleroll:turtle roll]], gere-te na espuma e deixa-lhe um ombro livre e aberto — uma tela livre. Depois passa por trás e continua a remar para o teu lugar no [[lineup:line-up]]. Treinar o bico de pato e o turtle roll faz parte: gerires-te nas condições, com calma. As ondas vêm em [[set:séries]] — haverá outra.',
      ]},
      { title: 'Segura a tua prancha', paras: [
        'O ponto-chave: segura a tua prancha. Nos dias normais seguras — para proteger os outros e a ti. Largá-la é só sobrevivência em ondas gigantes.',
      ]},
    ],
    terms: {
      peak: { label: 'Pico', def: 'Onde a onda quebra primeiro; quem está junto a ele tem prioridade.' },
      dropin: { label: 'Drop-in', def: 'Levantar-se numa onda que outro já está a surfar, à frente dele.' },
      snaking: { label: 'Remar por dentro', def: 'Remar à volta de alguém para lhe roubar a posição prioritária.' },
      shoulder: { label: 'Ombro', def: 'A face aberta e por quebrar da onda — a tela do surfista para velocidade e viragens.' },
      channel: { label: 'Canal', def: 'Água mais profunda ao lado do pico onde as ondas não quebram; o caminho calmo de volta.' },
      paddlewide: { label: 'Remar por fora', def: 'Contornar a zona de impacto a remar, sem a atravessar, longe dos surfistas.' },
      duckdive: { label: 'Bico de pato', def: 'Empurrar a prancha sob uma onda que vem e segui-la através dela.' },
      turtleroll: { label: 'Turtle roll', def: 'Virar prancha e corpo para a espuma passar por cima, prancha bem segura.' },
      midranger: { label: 'Mid-ranger', def: 'Uma onda que aparece entre o interior e o exterior.' },
      lineup: { label: 'Line-up', def: 'Onde os surfistas esperam as ondas, perto do pico.' },
      inside: { label: 'Interior', def: 'A zona mais perto da margem, onde as ondas já quebraram.' },
      outside: { label: 'Exterior', def: 'A zona mais fora, além de onde as ondas quebram.' },
      set: { label: 'Série', def: 'Um grupo de ondas maiores que chegam juntas, com calmas entre elas.' },
    },
  },
  de: {
    title: 'Die Details, in einfachen Worten',
    hint: 'Tippe auf ein unterstrichenes Wort für eine Erklärung in einer Zeile.',
    sections: [
      { title: 'Vorfahrt für den am Peak', paras: [
        '[[peak:Wer am nächsten am Peak ist]], hat Vorfahrt. Locals haben extra Vorfahrt — es ist ihre Welle, ihr Zuhause.',
        'Warum? Locals kennen das [[inside:Inside]], das [[outside:Outside]] und wo die [[midranger:Mid-Ranger]] auftauchen. Sie wissen, wo der Peak ist, wo die besten Stellen sind — die kleinen Geheimnisse des Spots. So fangen sie Wellen: durch Wissen, nicht nur Position. Manchmal sind sie voll fokussiert, in der Zone, und gehen dafür, selbst wenn die Vorfahrt deine zu sein scheint. Das spürt man da draußen — wer sich wohlfühlt, wer zu Hause ist.',
        'Also grüße. Und wenn du gehst, mach es klar: ein Ruf — „coming through“ — hält alle sicher, in beide Richtungen. Ruft jemand näher am Peak die Welle, ist es seine Vorfahrt. Keine [[dropin:Drop-ins]], kein [[snaking:Snaking]].',
      ]},
      { title: 'Paddle weit außen herum', paras: [
        'Paddelst du zurück raus? [[paddlewide:Paddle weit herum]] — um die Impact Zone herum, nicht mitten durch. Nutze die [[channel:Kanäle]].',
        'Die weite Route hält dich fern von Surfern, die auf dich zukommen: Niemand muss dir ausweichen, und du paddelst nie in die Linie eines anderen.',
      ]},
      { title: 'Geh aus dem Weg — ins Weißwasser', paras: [
        'Innen gefangen, oder ein Surfer fängt eine Welle direkt vor dir? Bleib ruhig, atme — und renne nicht zur [[shoulder:Schulter]]. Der Surfer will die Schulter auch, für Geschwindigkeit, für den Turn. Dorthin zu rennen heißt, an genau dieselbe Stelle zu rennen.',
        'Paddle stattdessen in den Peak, in das, was schon gebrochen ist. [[duckdive:Duck Dive]] oder [[turtleroll:Turtle Roll]], manage dich durchs Weißwasser und gib ihm eine freie, offene Schulter — eine freie Leinwand. Dann hinten raus und weiterpaddeln an deinen Platz im [[lineup:Line-up]]. Duck Dive und Turtle Roll zu trainieren gehört dazu: dich in den Bedingungen ruhig zu managen. Wellen kommen in [[set:Sets]] — es wird eine weitere geben.',
      ]},
      { title: 'Halte dein Board fest', paras: [
        'Der entscheidende Punkt: Halte dein Board fest. An normalen Tagen hältst du es — um andere zu schützen und dich selbst. Loslassen ist nur Überleben in Riesenwellen.',
      ]},
    ],
    terms: {
      peak: { label: 'Peak', def: 'Wo die Welle zuerst bricht; wer am nächsten ist, hat Vorfahrt.' },
      dropin: { label: 'Drop-in', def: 'Auf einer Welle aufstehen, die jemand schon surft, direkt vor ihm.' },
      snaking: { label: 'Snaking', def: 'Um jemanden herum paddeln, um seine Vorfahrtposition zu stehlen.' },
      shoulder: { label: 'Schulter', def: 'Die offene, ungebrochene Fläche der Welle — die Leinwand des Surfers für Speed und Turns.' },
      channel: { label: 'Kanal', def: 'Tieferes Wasser neben dem Break, wo Wellen nicht brechen; der ruhige Weg zurück raus.' },
      paddlewide: { label: 'Weit herum paddeln', def: 'Um die Impact Zone herum paddeln, nicht durch sie, fern von Surfern.' },
      duckdive: { label: 'Duck Dive', def: 'Dein Board unter eine kommende Welle drücken und ihm hindurch folgen.' },
      turtleroll: { label: 'Turtle Roll', def: 'Board und Körper umdrehen, damit Weißwasser über dich hinweggeht, Board fest gehalten.' },
      midranger: { label: 'Mid-Ranger', def: 'Eine Welle, die zwischen Inside und Outside auftaucht.' },
      lineup: { label: 'Line-up', def: 'Wo Surfer auf Wellen warten, nahe am Peak.' },
      inside: { label: 'Inside', def: 'Die Zone näher am Ufer, wo Wellen schon gebrochen sind.' },
      outside: { label: 'Outside', def: 'Die Zone weiter draußen, jenseits der Bruchstelle.' },
      set: { label: 'Set', def: 'Eine Gruppe größerer Wellen, die zusammen ankommen, mit ruhigen Pausen dazwischen.' },
    },
  },
  it: {
    title: 'I dettagli, in parole semplici',
    hint: 'Tocca una parola sottolineata per una spiegazione in una riga.',
    sections: [
      { title: 'Priorità a chi è vicino al picco', paras: [
        '[[peak:Chi è più vicino al picco]] ha la priorità. I local hanno priorità extra — è la loro onda, la loro casa.',
        'Perché? I local conoscono l\'[[inside:inside]], l\'[[outside:outside]] e dove compaiono le [[midranger:mid-ranger]]. Sanno dov\'è il picco, dove sono i posti migliori — i piccoli segreti dello spot. È così che prendono le onde: con la conoscenza, non solo con la posizione. A volte sono concentrati, nella zona, e ci vanno anche quando la priorità sembra tua. Si sente là fuori — chi è a suo agio, chi è a casa.',
        'Quindi saluta. E se vai, rendilo chiaro: un grido — «coming through» — tiene tutti al sicuro, in entrambi i sensi. Se qualcuno più vicino al picco la chiama, è la sua priorità. Niente [[dropin:drop-in]], niente [[snaking:snake]].',
      ]},
      { title: 'Rema largo', paras: [
        'Remi per tornare fuori? [[paddlewide:Rema largo]] — aggira la zona d\'impatto, non attraversarla. Usa i [[channel:canali]].',
        'La rotta larga ti tiene lontano dai surfisti che vengono verso di te: nessuno deve evitarti e non remi mai nella linea di un altro.',
      ]},
      { title: 'Togliti di mezzo — nella schiuma', paras: [
        'Bloccato dentro, o un surfista prende un\'onda proprio davanti a te? Resta calmo, respira — e non correre verso la [[shoulder:spalla]]. Anche il surfista vuole la spalla, per la velocità, per la virata. Correre lì significa correre esattamente nello stesso punto.',
        'Invece rema verso il picco, verso ciò che è già rotto. [[duckdive:Duck dive]] o [[turtleroll:turtle roll]], gestisciti nella schiuma e lasciagli una spalla libera e aperta — una tela libera. Poi passa dietro e continua a remare verso il tuo posto nel [[lineup:line-up]]. Allenare duck dive e turtle roll fa parte del gioco: gestirti nelle condizioni, con calma. Le onde arrivano in [[set:serie]] — ce ne sarà un\'altra.',
      ]},
      { title: 'Tieni la tavola', paras: [
        'Punto chiave: tieni la tavola. Nei giorni normali la tieni — per proteggere gli altri e te stesso. Lasciarla è solo sopravvivenza nelle onde giganti.',
      ]},
    ],
    terms: {
      peak: { label: 'Picco', def: 'Dove l\'onda rompe per prima; chi è più vicino ha la priorità.' },
      dropin: { label: 'Drop-in', def: 'Alzarsi su un\'onda che un altro sta già surfando, davanti a lui.' },
      snaking: { label: 'Snake', def: 'Remare intorno a qualcuno per rubargli la posizione prioritaria.' },
      shoulder: { label: 'Spalla', def: 'La faccia aperta e non rotta dell\'onda — la tela del surfista per velocità e virate.' },
      channel: { label: 'Canale', def: 'Acqua più profonda accanto al break dove le onde non rompono; la via calma per tornare fuori.' },
      paddlewide: { label: 'Remare largo', def: 'Aggirare la zona d\'impatto remando, senza attraversarla, lontano dai surfisti.' },
      duckdive: { label: 'Duck dive', def: 'Spingere la tavola sotto un\'onda in arrivo e seguirla attraverso.' },
      turtleroll: { label: 'Turtle roll', def: 'Rovesciare tavola e corpo perché la schiuma passi sopra, tavola ben tenuta.' },
      midranger: { label: 'Mid-ranger', def: 'Un\'onda che compare tra inside e outside.' },
      lineup: { label: 'Line-up', def: 'Dove i surfisti aspettano le onde, vicino al picco.' },
      inside: { label: 'Inside', def: 'La zona più vicina a riva, dove le onde sono già rotte.' },
      outside: { label: 'Outside', def: 'La zona più fuori, oltre dove le onde rompono.' },
      set: { label: 'Serie', def: 'Un gruppo di onde più grandi che arrivano insieme, con calme tra loro.' },
    },
  },
  nl: {
    title: 'De details, in eenvoudige woorden',
    hint: 'Tik op een onderstreept woord voor een uitleg in één regel.',
    sections: [
      { title: 'Voorrang voor wie bij de piek ligt', paras: [
        '[[peak:Wie het dichtst bij de piek ligt]], heeft voorrang. Locals hebben extra voorrang — het is hun golf, hun thuis.',
        'Waarom? Locals kennen de [[inside:inside]], de [[outside:outside]] en waar de [[midranger:mid-rangers]] opduiken. Ze weten waar de piek is, waar de beste plekken zijn — de kleine geheimen van de spot. Zo vangen ze golven: met kennis, niet alleen positie. Soms zijn ze volledig gefocust, in de zone, en gaan ze ervoor, zelfs als de voorrang van jou lijkt. Dat voel je daarbuiten — wie zich op zijn gemak voelt, wie thuis is.',
        'Groet dus. En als je gaat, maak het duidelijk: een roep — „coming through" — houdt iedereen veilig, beide kanten op. Roept iemand dichter bij de piek de golf, dan is het zijn voorrang. Geen [[dropin:drop-ins]], geen [[snaking:snake]].',
      ]},
      { title: 'Peddel wijd omheen', paras: [
        'Peddel je terug naar buiten? [[paddlewide:Peddel wijd omheen]] — rond de impactzone, niet er dwars doorheen. Gebruik de [[channel:kanalen]].',
        'De wijde route houdt je weg van surfers die op je af komen: niemand hoeft je te ontwijken en je peddelt nooit in iemands lijn.',
      ]},
      { title: 'Ga uit de weg — het schuim in', paras: [
        'Vast binnen, of een surfer pakt een golf vlak voor je? Blijf kalm, adem — en ren niet naar de [[shoulder:schouder]]. De surfer wil de schouder ook, voor snelheid, voor de turn. Daarheen rennen is rennen naar exact dezelfde plek.',
        'Peddel in plaats daarvan naar de piek, naar wat al gebroken is. [[duckdive:Duck dive]] of [[turtleroll:turtle roll]], manage jezelf door het schuim en geef hem een vrije, open schouder — een vrij canvas. Dan achterlangs eruit en doorpeddelen naar je plek in de [[lineup:line-up]]. Je duck dive en turtle roll trainen hoort erbij: jezelf rustig managen in de omstandigheden. Golven komen in [[set:sets]] — er komt er nog een.',
      ]},
      { title: 'Houd je board vast', paras: [
        'Kernpunt: houd je board vast. Op normale dagen houd je het vast — om anderen te beschermen, en jezelf. Loslaten is alleen overleven in reuzengolven.',
      ]},
    ],
    terms: {
      peak: { label: 'Piek', def: 'Waar de golf het eerst breekt; wie er het dichtst bij ligt, heeft voorrang.' },
      dropin: { label: 'Drop-in', def: 'Opstaan op een golf die iemand al surft, vlak voor hem.' },
      snaking: { label: 'Snake', def: 'Om iemand heen peddelen om zijn voorrangpositie te stelen.' },
      shoulder: { label: 'Schouder', def: 'Het open, ongebroken vlak van de golf — het canvas van de surfer voor snelheid en turns.' },
      channel: { label: 'Kanaal', def: 'Dieper water naast de break waar golven niet breken; de rustige weg terug naar buiten.' },
      paddlewide: { label: 'Wijd omheen peddelen', def: 'Rond de impactzone peddelen, niet erdoorheen, weg van surfers.' },
      duckdive: { label: 'Duck dive', def: 'Je board onder een aankomende golf duwen en het erdoorheen volgen.' },
      turtleroll: { label: 'Turtle roll', def: 'Board en lichaam omdraaien zodat schuim over je heen gaat, board stevig vast.' },
      midranger: { label: 'Mid-ranger', def: 'Een golf die opduikt tussen inside en outside.' },
      lineup: { label: 'Line-up', def: 'Waar surfers op golven wachten, dicht bij de piek.' },
      inside: { label: 'Inside', def: 'De zone dichter bij de kust, waar golven al gebroken zijn.' },
      outside: { label: 'Outside', def: 'De zone verder buiten, voorbij waar golven breken.' },
      set: { label: 'Set', def: 'Een groep grotere golven die samen aankomen, met rustige pauzes ertussen.' },
    },
  },
};
