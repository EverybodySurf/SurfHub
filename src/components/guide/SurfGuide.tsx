'use client';

import { useState } from 'react';
import { useLanguage } from '@/lib/i18n';
import { guideDetails, type GuideDetails } from './guide-details';
import { guideHeroSrc } from './guide-hero';
import Link from 'next/link';
import Image from 'next/image';
import { Waves, HeartHandshake, Leaf, ShieldAlert, BookOpen, MessagesSquare } from 'lucide-react';


const content = {
  en: {
    eyebrow: 'The Social Surf Guide',
    title: 'The unwritten rules of surfing.',
    intro:
      'Every lineup is a small community with unwritten rules. This guide writes them down so you can learn the ropes, surf safely, and actually talk with the people out there. Meet the people, make friends, enjoy yourself — so we can all enjoy the magic.',
    sections: [
      {
        icon: Waves, title: 'In the lineup',
        items: [
          ['Closest to the peak has priority', 'The surfer nearest where the wave breaks owns it. If that is not you, do not take off — that is a drop-in, the one real sin.'],
          ['No snaking', 'Paddling around someone to steal position breaks trust faster than any wipeout. Wait your turn; waves come in sets.'],
          ['Paddle wide', 'Return to the lineup around the breaking zone, never through where people are riding. If caught inside, hold your board and take the whitewater — never ditch it toward others.'],
          ['Watch a set first', 'Sit on the shoulder for a few minutes. See where people take off, how the rotation flows, who is who. Then join the rhythm.'],
          ['Greet people', 'A smile and a “bonjour” change everything. Say where you are from, ask about the spot. Surfers love being asked.'],
          ['Share the stoke', 'Call someone into a wave, hoot for a good ride, help a beginner. Rotation means everyone eats.'],
        ],
      },
      {
        icon: HeartHandshake, title: 'Local priority, with respect',
        items: [
          ['Locals surf here in all conditions', 'The people in this lineup paddle out on flat days, clean the beach, and keep the spot alive year-round. Their priority is earned, not claimed.'],
          ['Earn your waves', 'Be patient, surf the shoulders and the smaller ones first, show you can handle yourself. Respect is noticed quickly — and returned.'],
          ['Never bring a crowd', 'Found a quiet spot? Keep it quiet. No geotags, no broadcasting sensitive breaks. Some places stay magical because they stay whispered.'],
        ],
      },
      {
        icon: Leaf, title: 'Steward the place',
        items: [
          ['Park with care', 'Do not block driveways, gates or narrow roads. Dawn patrol means dawn quiet — voices and doors down.'],
          ['Leave it cleaner', 'Take your trash, and one extra piece that is not yours. The reef gives us waves; we give back care.'],
          ['Reef-safe sunscreen', 'Coral is alive and fragile. Choose mineral, reef-safe sunscreen, and never stand on the reef.'],
          ['Support local businesses', 'Coffee, lunch, wax, a rental board — spend where you surf. The cafés and shops in our directory are the other half of this culture.'],
          ['A little French goes far', '“Bonjour” (hello), “Merci” (thanks), “S\'il vous plaît” (please), “Bonne session !” (have a good session). Try — effort is the greeting.'],
        ],
      },
      {
        icon: ShieldAlert, title: 'Safety, honestly',
        items: [
          ['Know your limits', 'Guadeloupe\'s reef breaks are powerful and shallow. If the spot is above your level, the beach is a fine seat — or pick a gentler break in the directory.'],
          ['Rips and reef', 'Learn the channel before you paddle out, watch where locals enter and exit, and never turn your back on a set. Booties help on coral.'],
          ['Leash on, board held', 'Always wear a leash, and hold onto your board. A loose board is a missile; a held board is seamanship.'],
          ['Check conditions', 'Look at the SurfHub surf reports, ask a local school, and when in doubt, do not go out.'],
        ],
      },
    ],
    historyTitle: 'A short, documented history',
    historyIntro:
      'Surfing\'s deepest roots are Polynesian — in Hawai\'i, heʻe nalu (wave sliding) was woven into daily life long before European ships arrived, and Native Hawaiian ambassadors like George Freeth (California, 1907) and Duke Kahanamoku (Australia, 1914–15) carried modern surfing to the world.',
    historyLocal:
      'In Guadeloupe, the documented story centers on Le Moule, on Grande-Terre\'s Atlantic coast: Karukera Surf Club, founded in 1985, is described as the island\'s first surf club; Damencourt hosted the French championships in 1993, the Pan-American championships in 1995, and European and world surf and bodyboard championships in 1997; and the French Surfing Federation later gave Le Moule its “Ville de Surf” label, the first overseas commune to receive it.',
    historyNote:
      'That is the documented skeleton — the living archive is richer. Photos, names, first boards, old contests: if your family holds a piece of Guadeloupe surf history, bring it to the forum and help us write the next chapter, with sources.',
    sources: 'Sources',
    forumCta: 'Share a memory in the forum',
    directoryCta: 'Explore the directory',
    shortTitle: 'The short version',
    short: 'Closest to the peak has priority · No drop-ins, no snaking · Paddle wide · Watch a set first · Say bonjour · Leave it cleaner · Know your limits',
  },
  fr: {
    eyebrow: 'Le Guide Social du Surf',
    title: 'Les règles non écrites du surf.',
    intro:
      'Chaque line-up est une petite communauté avec ses règles non écrites. Ce guide les écrit pour que tu apprennes les codes, surfes en sécurité et parles vraiment avec les gens à l\'eau. Rencontre les gens, fais-toi des amis, profite — pour qu\'on profite tous de la magie.',
    sections: [
      {
        icon: Waves, title: 'Dans le line-up',
        items: [
          ['Priorité au plus proche du pic', 'Le surfeur le plus près de l\'endroit où la vague casse a la priorité. Si ce n\'est pas toi, ne pars pas — c\'est un drop-in, le seul vrai péché.'],
          ['Pas de snake', 'Contourner quelqu\'un à la rame pour voler sa position casse la confiance plus vite qu\'une chute. Attends ton tour ; les vagues arrivent en séries.'],
          ['Rame au large', 'Reviens au line-up en contournant la zone d\'impact, jamais à travers là où les gens surfent. Pris à l\'intérieur, tiens ta planche et encaisse la mousse — ne la lâche jamais vers les autres.'],
          ['Observe une série d\'abord', 'Assieds-toi sur l\'épaule quelques minutes. Regarde où les gens partent, comment tourne la rotation, qui est qui. Puis entre dans le rythme.'],
          ['Salue les gens', 'Un sourire et un « bonjour » changent tout. Dis d\'où tu viens, pose des questions sur le spot. Les surfeurs adorent qu\'on leur demande.'],
          ['Partage la stoke', 'Appelle quelqu\'un sur une vague, crie pour une belle ride, aide un débutant. La rotation, c\'est tout le monde qui mange.'],
        ],
      },
      {
        icon: HeartHandshake, title: 'Priorité locale, avec respect',
        items: [
          ['Les locaux surfent ici par tous les temps', 'Les gens de ce line-up rament aussi les jours plats, nettoient la plage et font vivre le spot toute l\'année. Leur priorité se mérite, elle ne se réclame pas.'],
          ['Mérite tes vagues', 'Sois patient, surfe d\'abord les épaules et les petites, montre que tu maîtrises. Le respect se remarque vite — et il se rend.'],
          ['N\'amène jamais une foule', 'Tu as trouvé un spot tranquille ? Garde-le tranquille. Pas de géotags, pas de diffusion des breaks sensibles. Certains lieux restent magiques parce qu\'ils restent murmurés.'],
        ],
      },
      {
        icon: Leaf, title: 'Prends soin du lieu',
        items: [
          ['Gare-toi avec soin', 'Ne bloque ni les entrées, ni les portails, ni les routes étroites. Dawn patrol rime avec silence à l\'aube — voix et portières doucement.'],
          ['Laisse plus propre', 'Emporte tes déchets, et un de plus qui n\'est pas à toi. Le récif nous donne des vagues ; on lui rend du soin.'],
          ['Crème solaire respectueuse du récif', 'Le corail est vivant et fragile. Choisis une crème minérale « reef-safe », et ne marche jamais sur le récif.'],
          ['Soutiens les commerces locaux', 'Un café, un déjeuner, de la wax, une planche de location — dépense là où tu surfes. Les cafés et boutiques de notre annuaire sont l\'autre moitié de cette culture.'],
          ['Un peu de français va loin', '« Bonjour », « Merci », « S\'il vous plaît », « Bonne session ! ». Essaie — l\'effort, c\'est déjà le salut.'],
        ],
      },
      {
        icon: ShieldAlert, title: 'La sécurité, honnêtement',
        items: [
          ['Connais tes limites', 'Les reef breaks de Guadeloupe sont puissants et peu profonds. Si le spot dépasse ton niveau, la plage est un beau siège — ou choisis un break plus doux dans l\'annuaire.'],
          ['Courants et récif', 'Apprends le chenal avant de ramer, regarde où les locaux entrent et sortent, et ne tourne jamais le dos à une série. Les chaussons aident sur le corail.'],
          ['Leash attaché, planche tenue', 'Porte toujours un leash, et tiens ta planche. Une planche libre est un missile ; une planche tenue, c\'est du métier.'],
          ['Vérifie les conditions', 'Regarde les rapports SurfHub, demande à une école locale, et en cas de doute, ne rentre pas.'],
        ],
      },
    ],
    historyTitle: 'Une histoire courte et documentée',
    historyIntro:
      'Les racines les plus profondes du surf sont polynésiennes — à Hawai\'i, le heʻe nalu (glisse sur les vagues) faisait partie de la vie quotidienne bien avant l\'arrivée des navires européens, et des ambassadeurs natifs hawaïens comme George Freeth (Californie, 1907) et Duke Kahanamoku (Australie, 1914–15) ont porté le surf moderne dans le monde.',
    historyLocal:
      'En Guadeloupe, l\'histoire documentée se concentre au Moule, sur la côte atlantique de Grande-Terre : le Karukera Surf Club, fondé en 1985, est décrit comme le premier club de surf de l\'île ; Damencourt a accueilli les championnats de France en 1993, les championnats panaméricains en 1995, et les championnats d\'Europe et du monde de surf et bodyboard en 1997 ; et la Fédération Française de Surf a ensuite décerné au Moule son label « Ville de Surf », première commune d\'outre-mer à le recevoir.',
    historyNote:
      'C\'est le squelette documenté — l\'archive vivante est plus riche. Photos, noms, premières planches, anciens contests : si ta famille détient un morceau de l\'histoire du surf guadeloupéen, apporte-le sur le forum et aide-nous à écrire le prochain chapitre, avec des sources.',
    sources: 'Sources',
    forumCta: 'Partager un souvenir sur le forum',
    directoryCta: 'Explorer l\'annuaire',
    shortTitle: 'La version courte',
    short: 'Priorité au plus proche du pic · Pas de drop-in, pas de snake · Rame au large · Observe une série d\'abord · Dis bonjour · Laisse plus propre · Connais tes limites',
  },
  es: {
    eyebrow: 'La Guía Social del Surf',
    title: 'Las reglas no escritas del surf.',
    intro:
      'Cada pico es una pequeña comunidad con reglas no escritas. Esta guía las pone por escrito para que aprendas las claves, surfees seguro y hables de verdad con la gente que está en el agua. Conoce a la gente, haz amigos, disfruta — para que todos disfrutemos la magia.',
    sections: [
      {
        icon: Waves, title: 'En el pico',
        items: [
          ['Prioridad para quien está junto al pico', 'La ola es de quien está más cerca de donde rompe. Si no eres tú, no te pongas de pie — eso es un drop-in, el único pecado de verdad.'],
          ['Nada de remar por dentro', 'Remar alrededor de alguien para robarle la posición rompe la confianza más rápido que cualquier revolcón. Espera tu turno; las olas vienen en series.'],
          ['Rema por fuera', 'Vuelve al pico rodeando la zona de impacto, nunca atravesando por donde la gente está surfeando. Si te pilla dentro, sujeta tu tabla y aguanta la espuma — nunca la sueltes hacia los demás.'],
          ['Observa primero una serie', 'Siéntate en el hombro unos minutos. Mira dónde se pone de pie la gente, cómo fluye la rotación, quién es quién. Luego entra en el ritmo.'],
          ['Saluda', 'Una sonrisa y un «bonjour» lo cambian todo. Di de dónde vienes, pregunta por el spot. A los surfistas les encanta que les pregunten.'],
          ['Comparte la energía', 'Llama a alguien a una ola, celebra una buena ola, ayuda a un principiante. Con rotación, todos comen.'],
        ],
      },
      {
        icon: HeartHandshake, title: 'Prioridad local, con respeto',
        items: [
          ['Los locales surfean aquí con todo', 'La gente de este pico rema también los días planos, limpia la playa y mantiene vivo el spot todo el año. Su prioridad se gana, no se reclama.'],
          ['Gánate tus olas', 'Ten paciencia, surfea primero los hombros y las olas pequeñas, demuestra que te manejas. El respeto se nota rápido — y se devuelve.'],
          ['Nunca traigas una multitud', '¿Encontraste un spot tranquilo? Mantenlo tranquilo. Sin geotags, sin difundir rompientes sensibles. Algunos lugares siguen siendo mágicos porque se siguen susurrando.'],
        ],
      },
      {
        icon: Leaf, title: 'Cuida el lugar',
        items: [
          ['Aparca con cuidado', 'No bloquees entradas, puertas ni caminos estrechos. Patrulla del amanecer significa silencio al amanecer — voces y puertas suaves.'],
          ['Déjalo más limpio', 'Llévate tu basura, y una pieza extra que no sea tuya. El arrecife nos da olas; nosotros le devolvemos cuidado.'],
          ['Protector solar seguro para el arrecife', 'El coral está vivo y es frágil. Elige protector mineral seguro para el arrecife, y nunca te pongas de pie sobre el coral.'],
          ['Apoya los negocios locales', 'Café, almuerzo, parafina, una tabla de alquiler — gasta donde surfeas. Los cafés y tiendas de nuestro directorio son la otra mitad de esta cultura.'],
          ['Un poco de francés llega lejos', '«Bonjour» (hola), «Merci» (gracias), «S\'il vous plaît» (por favor), «Bonne session !» (¡buena sesión!). Inténtalo — el esfuerzo ya es el saludo.'],
        ],
      },
      {
        icon: ShieldAlert, title: 'Seguridad, con honestidad',
        items: [
          ['Conoce tus límites', 'Las rompientes de arrecife de Guadalupe son potentes y poco profundas. Si el spot supera tu nivel, la playa es un buen asiento — o elige una rompiente más suave en el directorio.'],
          ['Corrientes y arrecife', 'Aprende el canal antes de remar, mira dónde entran y salen los locales, y nunca des la espalda a una serie. Los escarpines ayudan sobre el coral.'],
          ['Invento puesto, tabla sujeta', 'Usa siempre invento y sujeta tu tabla. Una tabla suelta es un misil; una tabla sujeta es buena marinería.'],
          ['Revisa las condiciones', 'Mira los reportes de SurfHub, pregunta a una escuela local, y ante la duda, no entres.'],
        ],
      },
    ],
    historyTitle: 'Una historia breve y documentada',
    historyIntro:
      'Las raíces más profundas del surf son polinesias: en Hawái, el heʻe nalu (deslizarse sobre las olas) formaba parte de la vida diaria mucho antes de que llegaran los barcos europeos, y embajadores nativos hawaianos como George Freeth (California, 1907) y Duke Kahanamoku (Australia, 1914–15) llevaron el surf moderno al mundo.',
    historyLocal:
      'En Guadalupe, la historia documentada se centra en Le Moule, en la costa atlántica de Grande-Terre: el Karukera Surf Club, fundado en 1985, se describe como el primer club de surf de la isla; Damencourt acogió los campeonatos de Francia en 1993, los campeonatos panamericanos en 1995 y los campeonatos europeos y mundiales de surf y bodyboard en 1997; y la Federación Francesa de Surf otorgó después a Le Moule su etiqueta «Ville de Surf», el primer municipio de ultramar en recibirla.',
    historyNote:
      'Ese es el esqueleto documentado — el archivo vivo es más rico. Fotos, nombres, primeras tablas, antiguos campeonatos: si tu familia guarda un pedazo de la historia del surf de Guadalupe, tráelo al foro y ayúdanos a escribir el próximo capítulo, con fuentes.',
    sources: 'Fuentes',
    forumCta: 'Comparte un recuerdo en el foro',
    directoryCta: 'Explora el directorio',
    shortTitle: 'La versión corta',
    short: 'Prioridad junto al pico · Sin drop-ins ni remar por dentro · Rema por fuera · Observa una serie · Di bonjour · Déjalo más limpio · Conoce tus límites',
  },
  pt: {
    eyebrow: 'O Guia Social do Surf',
    title: 'As regras não escritas do surf.',
    intro:
      'Cada line-up é uma pequena comunidade com regras não escritas. Este guia põe-nas por escrito para aprenderes as regras, surfares em segurança e falares mesmo com as pessoas que estão na água. Conhece as pessoas, faz amigos, diverte-te — para todos aproveitarmos a magia.',
    sections: [
      {
        icon: Waves, title: 'No line-up',
        items: [
          ['Prioridade para quem está junto ao pico', 'A onda é de quem está mais perto de onde ela quebra. Se não és tu, não te levantes — isso é um drop-in, o único pecado a sério.'],
          ['Nada de remar por dentro', 'Remar à volta de alguém para lhe roubar a posição quebra a confiança mais depressa do que qualquer caldo. Espera a tua vez; as ondas vêm em séries.'],
          ['Rema por fora', 'Volta ao line-up contornando a zona de impacto, nunca atravessando onde as pessoas estão a surfar. Se ficares preso dentro, segura a prancha e aguenta a espuma — nunca a largues na direção dos outros.'],
          ['Observa primeiro uma série', 'Senta-te no ombro durante uns minutos. Vê onde as pessoas se levantam, como flui a rotação, quem é quem. Depois entra no ritmo.'],
          ['Cumprimenta as pessoas', 'Um sorriso e um «bonjour» mudam tudo. Diz de onde vens, pergunta pelo spot. Os surfistas adoram que lhes perguntem.'],
          ['Partilha a energia', 'Chama alguém para uma onda, vibra com uma boa onda, ajuda um iniciante. Com rotação, todos comem.'],
        ],
      },
      {
        icon: HeartHandshake, title: 'Prioridade local, com respeito',
        items: [
          ['Os locais surfam aqui em todas as condições', 'As pessoas deste line-up remam também nos dias flat, limpam a praia e mantêm o spot vivo o ano inteiro. A prioridade deles conquista-se, não se reclama.'],
          ['Conquista as tuas ondas', 'Tem paciência, surfa primeiro os ombros e as ondas mais pequenas, mostra que te sabes desenrascar. O respeito nota-se depressa — e é retribuído.'],
          ['Nunca tragas uma multidão', 'Encontraste um spot sossegado? Mantém-no sossegado. Sem geotags, sem divulgar picos sensíveis. Alguns lugares continuam mágicos porque continuam a ser sussurrados.'],
        ],
      },
      {
        icon: Leaf, title: 'Cuida do lugar',
        items: [
          ['Estaciona com cuidado', 'Não bloqueies entradas, portões nem estradas estreitas. Dawn patrol significa silêncio ao amanhecer — vozes e portas suaves.'],
          ['Deixa mais limpo', 'Leva o teu lixo, e uma peça extra que não seja tua. O recife dá-nos ondas; nós devolvemos cuidado.'],
          ['Protetor solar seguro para o recife', 'O coral está vivo e é frágil. Escolhe protetor mineral seguro para o recife, e nunca ponhas os pés sobre o coral.'],
          ['Apoia os negócios locais', 'Café, almoço, wax, uma prancha de aluguer — gasta onde surfas. Os cafés e lojas do nosso diretório são a outra metade desta cultura.'],
          ['Um pouco de francês vai longe', '«Bonjour» (olá), «Merci» (obrigado), «S\'il vous plaît» (por favor), «Bonne session !» (boa sessão!). Tenta — o esforço já é a saudação.'],
        ],
      },
      {
        icon: ShieldAlert, title: 'Segurança, com honestidade',
        items: [
          ['Conhece os teus limites', 'Os reef breaks de Guadalupe são potentes e rasos. Se o spot está acima do teu nível, a praia é um bom lugar — ou escolhe um pico mais suave no diretório.'],
          ['Correntes e recife', 'Aprende o canal antes de remar, observa onde os locais entram e saem, e nunca vires as costas a uma série. Botas ajudam sobre o coral.'],
          ['Leash posto, prancha segura', 'Usa sempre leash e segura a prancha. Uma prancha solta é um míssil; uma prancha segura é boa marinharia.'],
          ['Verifica as condições', 'Vê os relatórios do SurfHub, pergunta a uma escola local, e na dúvida, não entres.'],
        ],
      },
    ],
    historyTitle: 'Uma história breve e documentada',
    historyIntro:
      'As raízes mais profundas do surf são polinésias: no Havai, o heʻe nalu (deslizar sobre as ondas) fazia parte da vida diária muito antes de chegarem os navios europeus, e embaixadores nativos havaianos como George Freeth (Califórnia, 1907) e Duke Kahanamoku (Austrália, 1914–15) levaram o surf moderno ao mundo.',
    historyLocal:
      'Em Guadalupe, a história documentada centra-se em Le Moule, na costa atlântica de Grande-Terre: o Karukera Surf Club, fundado em 1985, é descrito como o primeiro clube de surf da ilha; Damencourt acolheu os campeonatos de França em 1993, os campeonatos pan-americanos em 1995 e os campeonatos europeus e mundiais de surf e bodyboard em 1997; e a Federação Francesa de Surf atribuiu depois a Le Moule o rótulo «Ville de Surf», o primeiro município ultramarino a recebê-lo.',
    historyNote:
      'Esse é o esqueleto documentado — o arquivo vivo é mais rico. Fotos, nomes, primeiras pranchas, antigos campeonatos: se a tua família guarda um pedaço da história do surf de Guadalupe, traz para o fórum e ajuda-nos a escrever o próximo capítulo, com fontes.',
    sources: 'Fontes',
    forumCta: 'Partilha uma memória no fórum',
    directoryCta: 'Explora o diretório',
    shortTitle: 'A versão curta',
    short: 'Prioridade junto ao pico · Sem drop-ins nem remar por dentro · Rema por fora · Observa uma série · Diz bonjour · Deixa mais limpo · Conhece os teus limites',
  },
  de: {
    eyebrow: 'Der Social Surf Guide',
    title: 'Die ungeschriebenen Regeln des Surfens.',
    intro:
      'Jedes Line-up ist eine kleine Gemeinschaft mit ungeschriebenen Regeln. Dieser Guide schreibt sie auf, damit du die Regeln lernst, sicher surfst und wirklich mit den Menschen im Wasser ins Gespräch kommst. Lerne die Leute kennen, finde Freunde, genieße es — damit wir alle die Magie genießen können.',
    sections: [
      {
        icon: Waves, title: 'Im Line-up',
        items: [
          ['Vorfahrt für den am Peak', 'Die Welle gehört dem Surfer, der am nächsten an der Bruchstelle ist. Bist du das nicht, steh nicht auf — das ist ein Drop-in, die eine echte Sünde.'],
          ['Kein Snaking', 'Um jemanden herumzupaddeln, um ihm die Position zu stehlen, zerstört Vertrauen schneller als jeder Wipeout. Warte, bis du dran bist; Wellen kommen in Sets.'],
          ['Paddle weit außen herum', 'Kehre um die Impact Zone herum ins Line-up zurück, nie durch den Bereich, wo Leute surfen. Bist du innen gefangen, halte dein Board und nimm das Weißwasser — wirf es nie in Richtung anderer weg.'],
          ['Schau dir erst ein Set an', 'Sitz ein paar Minuten auf der Schulter. Sieh, wo die Leute aufstehen, wie die Rotation fließt, wer wer ist. Dann steig in den Rhythmus ein.'],
          ['Grüße die Leute', 'Ein Lächeln und ein „Bonjour“ verändern alles. Sag, woher du kommst, frag nach dem Spot. Surfer lieben es, gefragt zu werden.'],
          ['Teile den Stoke', 'Ruf jemanden in eine Welle, juble bei einem guten Ride, hilf einem Anfänger. Rotation heißt: Alle kommen zum Zug.'],
        ],
      },
      {
        icon: HeartHandshake, title: 'Local Priority, mit Respekt',
        items: [
          ['Locals surfen hier bei allem', 'Die Menschen in diesem Line-up paddeln auch an flachen Tagen raus, räumen den Strand auf und halten den Spot das ganze Jahr am Leben. Ihre Vorfahrt ist verdient, nicht beansprucht.'],
          ['Verdiene deine Wellen', 'Sei geduldig, surfe zuerst die Schultern und die kleineren Wellen, zeig, dass du dich behaupten kannst. Respekt wird schnell bemerkt — und erwidert.'],
          ['Bring nie eine Menschenmenge', 'Einen ruhigen Spot gefunden? Halt ihn ruhig. Keine Geotags, keine Verbreitung empfindlicher Breaks. Manche Orte bleiben magisch, weil sie geflüstert bleiben.'],
        ],
      },
      {
        icon: Leaf, title: 'Hüte den Ort',
        items: [
          ['Parke mit Rücksicht', 'Blockiere keine Einfahrten, Tore oder engen Straßen. Dawn Patrol heißt Morgendämmerungs-Stille — Stimmen und Türen leise.'],
          ['Lass es sauberer zurück', 'Nimm deinen Müll mit, und ein extra Stück, das nicht deins ist. Das Riff gibt uns Wellen; wir geben Fürsorge zurück.'],
          ['Riffsichere Sonnencreme', 'Koralle lebt und ist zerbrechlich. Wähle mineralische, riffsichere Sonnencreme, und steh nie auf dem Riff.'],
          ['Unterstütze lokale Geschäfte', 'Kaffee, Mittagessen, Wax, ein Leihboard — gib aus, wo du surfst. Die Cafés und Läden in unserem Verzeichnis sind die andere Hälfte dieser Kultur.'],
          ['Ein bisschen Französisch wirkt Wunder', '„Bonjour“ (hallo), „Merci“ (danke), „S\'il vous plaît“ (bitte), „Bonne session !“ (gute Session!). Versuch es — die Mühe ist schon der Gruß.'],
        ],
      },
      {
        icon: ShieldAlert, title: 'Sicherheit, ehrlich gesagt',
        items: [
          ['Kenne deine Grenzen', 'Guadeloupes Riffbreaks sind kraftvoll und flach. Ist der Spot über deinem Level, ist der Strand ein feiner Sitzplatz — oder wähle einen sanfteren Break im Verzeichnis.'],
          ['Strömungen und Riff', 'Lerne den Kanal, bevor du rauspaddelst, schau, wo Locals ein- und aussteigen, und kehre einem Set nie den Rücken. Booties helfen auf Koralle.'],
          ['Leash dran, Board gehalten', 'Trage immer eine Leash und halte dein Board fest. Ein loses Board ist ein Geschoss; ein gehaltenes Board ist Seemannschaft.'],
          ['Prüfe die Bedingungen', 'Schau dir die SurfHub-Berichte an, frag eine lokale Schule, und im Zweifel: Geh nicht raus.'],
        ],
      },
    ],
    historyTitle: 'Eine kurze, dokumentierte Geschichte',
    historyIntro:
      'Die tiefsten Wurzeln des Surfens sind polynesisch: Auf Hawaiʻi war heʻe nalu (Wellenreiten) lange vor der Ankunft europäischer Schiffe in den Alltag verwoben, und einheimische hawaiianische Botschafter wie George Freeth (Kalifornien, 1907) und Duke Kahanamoku (Australien, 1914–15) trugen das moderne Surfen in die Welt.',
    historyLocal:
      'In Guadeloupe konzentriert sich die dokumentierte Geschichte auf Le Moule an der Atlantikküste von Grande-Terre: Der 1985 gegründete Karukera Surf Club gilt als erster Surfclub der Insel; Damencourt richtete 1993 die französischen Meisterschaften, 1995 die Panamerikanischen Meisterschaften und 1997 die Europa- und Weltmeisterschaften im Surfen und Bodyboarden aus; und der Französische Surfverband verlieh Le Moule später sein Label „Ville de Surf“ — die erste überseeische Gemeinde, die es erhielt.',
    historyNote:
      'Das ist das dokumentierte Gerüst — das lebendige Archiv ist reicher. Fotos, Namen, erste Boards, alte Wettkämpfe: Wenn deine Familie ein Stück Guadeloupe-Surfgeschichte hütet, bring es ins Forum und hilf uns, das nächste Kapitel zu schreiben, mit Quellen.',
    sources: 'Quellen',
    forumCta: 'Teile eine Erinnerung im Forum',
    directoryCta: 'Erkunde das Verzeichnis',
    shortTitle: 'Die Kurzversion',
    short: 'Vorfahrt am Peak · Keine Drop-ins, kein Snaking · Paddle weit herum · Schau ein Set an · Sag Bonjour · Lass es sauberer zurück · Kenne deine Grenzen',
  },
  it: {
    eyebrow: 'La Guida Sociale del Surf',
    title: 'Le regole non scritte del surf.',
    intro:
      'Ogni line-up è una piccola comunità con regole non scritte. Questa guida le mette per iscritto perché tu impari le regole, surfi in sicurezza e parli davvero con le persone in acqua. Conosci le persone, fatti degli amici, divertiti — così possiamo goderci tutti la magia.',
    sections: [
      {
        icon: Waves, title: 'Nel line-up',
        items: [
          ['Priorità a chi è vicino al picco', 'L\'onda è di chi è più vicino a dove rompe. Se non sei tu, non alzarti — è un drop-in, l\'unico vero peccato.'],
          ['Niente snake', 'Remare intorno a qualcuno per rubargli la posizione rompe la fiducia più in fretta di qualsiasi wipeout. Aspetta il tuo turno; le onde arrivano in serie.'],
          ['Rema largo', 'Torna al line-up aggirando la zona d\'impatto, mai attraversando dove la gente sta surfando. Se resti dentro, tieni la tavola e prendi la schiuma — non lasciarla mai verso gli altri.'],
          ['Osserva prima una serie', 'Siediti sulla spalla per qualche minuto. Guarda dove si alza la gente, come scorre la rotazione, chi è chi. Poi entra nel ritmo.'],
          ['Saluta le persone', 'Un sorriso e un «bonjour» cambiano tutto. Di\' da dove vieni, chiedi dello spot. I surfisti adorano essere interpellati.'],
          ['Condividi l\'energia', 'Chiama qualcuno su un\'onda, esulta per una bella onda, aiuta un principiante. Con la rotazione, mangiano tutti.'],
        ],
      },
      {
        icon: HeartHandshake, title: 'Priorità locale, con rispetto',
        items: [
          ['I local surfano qui con tutto', 'Le persone di questo line-up remano fuori anche nei giorni piatti, puliscono la spiaggia e tengono vivo lo spot tutto l\'anno. La loro priorità si guadagna, non si rivendica.'],
          ['Guadagnati le tue onde', 'Sii paziente, surfa prima le spalle e le onde più piccole, mostra che sai cavartela. Il rispetto si nota in fretta — e viene ricambiato.'],
          ['Non portare mai una folla', 'Hai trovato uno spot tranquillo? Tienilo tranquillo. Niente geotag, niente diffusione di break delicati. Alcuni luoghi restano magici perché restano sussurrati.'],
        ],
      },
      {
        icon: Leaf, title: 'Custodisci il luogo',
        items: [
          ['Parcheggia con cura', 'Non bloccare vialetti, cancelli o strade strette. Dawn patrol significa silenzio all\'alba — voci e portiere piano.'],
          ['Lascialo più pulito', 'Porta via la tua spazzatura, e un pezzo in più che non è tuo. Il reef ci dà le onde; noi restituiamo cura.'],
          ['Crema solare sicura per il reef', 'Il corallo è vivo e fragile. Scegli una crema minerale sicura per il reef, e non stare mai in piedi sul corallo.'],
          ['Sostieni le attività locali', 'Caffè, pranzo, wax, una tavola a noleggio — spendi dove surfi. I caffè e i negozi nella nostra directory sono l\'altra metà di questa cultura.'],
          ['Un po\' di francese va lontano', '«Bonjour» (ciao), «Merci» (grazie), «S\'il vous plaît» (per favore), «Bonne session !» (buona sessione!). Prova — lo sforzo è già il saluto.'],
        ],
      },
      {
        icon: ShieldAlert, title: 'Sicurezza, onestamente',
        items: [
          ['Conosci i tuoi limiti', 'I reef break di Guadalupa sono potenti e bassi. Se lo spot è sopra il tuo livello, la spiaggia è un ottimo posto — o scegli un break più dolce nella directory.'],
          ['Correnti e reef', 'Impara il canale prima di remare fuori, guarda dove i local entrano ed escono, e non voltare mai le spalle a una serie. I calzari aiutano sul corallo.'],
          ['Leash attaccato, tavola tenuta', 'Indossa sempre il leash e tieni la tavola. Una tavola libera è un missile; una tavola tenuta è arte marinara.'],
          ['Controlla le condizioni', 'Guarda i report SurfHub, chiedi a una scuola locale, e nel dubbio non entrare.'],
        ],
      },
    ],
    historyTitle: 'Una storia breve e documentata',
    historyIntro:
      'Le radici più profonde del surf sono polinesiane: alle Hawaiʻi, l\'heʻe nalu (scivolare sulle onde) era intrecciato nella vita quotidiana molto prima che arrivassero le navi europee, e ambasciatori nativi hawaiani come George Freeth (California, 1907) e Duke Kahanamoku (Australia, 1914–15) portarono il surf moderno nel mondo.',
    historyLocal:
      'A Guadalupa, la storia documentata si concentra a Le Moule, sulla costa atlantica di Grande-Terre: il Karukera Surf Club, fondato nel 1985, è descritto come il primo surf club dell\'isola; Damencourt ha ospitato i campionati francesi nel 1993, i campionati panamericani nel 1995 e i campionati europei e mondiali di surf e bodyboard nel 1997; e la Federazione Francese di Surf ha poi assegnato a Le Moule la sua etichetta «Ville de Surf», il primo comune d\'oltremare a riceverla.',
    historyNote:
      'Questo è lo scheletro documentato — l\'archivio vivo è più ricco. Foto, nomi, prime tavole, vecchie gare: se la tua famiglia custodisce un pezzo di storia del surf di Guadalupa, portalo nel forum e aiutaci a scrivere il prossimo capitolo, con le fonti.',
    sources: 'Fonti',
    forumCta: 'Condividi un ricordo nel forum',
    directoryCta: 'Esplora la directory',
    shortTitle: 'La versione breve',
    short: 'Priorità vicino al picco · Niente drop-in, niente snake · Rema largo · Osserva una serie · Di\' bonjour · Lascialo più pulito · Conosci i tuoi limiti',
  },
  nl: {
    eyebrow: 'De Social Surf Guide',
    title: 'De ongeschreven regels van het surfen.',
    intro:
      'Elke line-up is een kleine gemeenschap met ongeschreven regels. Deze gids schrijft ze op zodat je de regels leert, veilig surft en echt met de mensen in het water praat. Ontmoet de mensen, maak vrienden, geniet ervan — zodat we allemaal van de magie kunnen genieten.',
    sections: [
      {
        icon: Waves, title: 'In de line-up',
        items: [
          ['Voorrang voor wie bij de piek ligt', 'De golf is van de surfer die het dichtst bij de breekplek ligt. Ben jij dat niet, sta dan niet op — dat is een drop-in, de enige echte zonde.'],
          ['Geen snake', 'Om iemand heen peddelen om zijn positie te stelen breekt vertrouwen sneller dan welke wipeout ook. Wacht je beurt af; golven komen in sets.'],
          ['Peddel wijd omheen', 'Keer terug naar de line-up rond de impactzone, nooit dwars door waar mensen surfen. Zit je binnen vast, houd je board vast en neem het schuim — laat het nooit richting anderen los.'],
          ['Bekijk eerst een set', 'Ga een paar minuten op de schouder zitten. Zie waar mensen opstaan, hoe de rotatie stroomt, wie wie is. Stap dan in het ritme.'],
          ['Groet mensen', 'Een glimlach en een „bonjour" veranderen alles. Zeg waar je vandaan komt, vraag naar de spot. Surfers vinden het heerlijk als je het vraagt.'],
          ['Deel de stoke', 'Roep iemand in een golf, juich voor een mooie rit, help een beginner. Rotatie betekent dat iedereen eet.'],
        ],
      },
      {
        icon: HeartHandshake, title: 'Lokale voorrang, met respect',
        items: [
          ['Locals surfen hier in alles', 'De mensen in deze line-up peddelen ook op vlakke dagen uit, ruimen het strand op en houden de spot het hele jaar levend. Hun voorrang is verdiend, niet opgeëist.'],
          ['Verdien je golven', 'Wees geduldig, surf eerst de schouders en de kleinere golven, laat zien dat je jezelf kunt redden. Respect wordt snel opgemerkt — en teruggegeven.'],
          ['Breng nooit een menigte mee', 'Een rustige spot gevonden? Houd hem rustig. Geen geotags, geen verspreiding van gevoelige breaks. Sommige plekken blijven magisch omdat ze gefluisterd blijven.'],
        ],
      },
      {
        icon: Leaf, title: 'Zorg voor de plek',
        items: [
          ['Parkeer met zorg', 'Blokkeer geen opritten, hekken of smalle wegen. Dawn patrol betekent stilte bij dageraad — stemmen en deuren zacht.'],
          ['Laat het schoner achter', 'Neem je afval mee, en één extra stuk dat niet van jou is. Het rif geeft ons golven; wij geven zorg terug.'],
          ['Rifveilige zonnebrand', 'Koraal leeft en is kwetsbaar. Kies minerale, rifveilige zonnebrand, en sta nooit op het rif.'],
          ['Steun lokale zaken', 'Koffie, lunch, wax, een huurboard — geef uit waar je surft. De cafés en winkels in onze directory zijn de andere helft van deze cultuur.'],
          ['Een beetje Frans komt ver', '„Bonjour" (hallo), „Merci" (bedankt), „S\'il vous plaît" (alsjeblieft), „Bonne session !" (goede sessie!). Probeer het — de moeite is al de groet.'],
        ],
      },
      {
        icon: ShieldAlert, title: 'Veiligheid, eerlijk gezegd',
        items: [
          ['Ken je grenzen', 'De rifbreaks van Guadeloupe zijn krachtig en ondiep. Is de spot boven je niveau, dan is het strand een prima zitplaats — of kies een zachtere break in de directory.'],
          ['Stromingen en rif', 'Leer het kanaal kennen voordat je uitpeddelt, kijk waar locals in- en uitgaan, en keer een set nooit de rug toe. Booties helpen op koraal.'],
          ['Leash om, board vast', 'Draag altijd een leash en houd je board vast. Een los board is een projectiel; een vastgehouden board is zeemanschap.'],
          ['Check de omstandigheden', 'Bekijk de SurfHub-rapporten, vraag een lokale school, en bij twijfel: ga niet uit.'],
        ],
      },
    ],
    historyTitle: 'Een korte, gedocumenteerde geschiedenis',
    historyIntro:
      'De diepste wortels van surfen zijn Polynesisch: op Hawaiʻi was heʻe nalu (golfrijden) verweven met het dagelijks leven, lang voordat Europese schepen arriveerden, en inheemse Hawaiiaanse ambassadeurs als George Freeth (Californië, 1907) en Duke Kahanamoku (Australië, 1914–15) brachten het moderne surfen naar de wereld.',
    historyLocal:
      'In Guadeloupe concentreert de gedocumenteerde geschiedenis zich op Le Moule, aan de Atlantische kust van Grande-Terre: de Karukera Surf Club, opgericht in 1985, wordt beschreven als de eerste surfclub van het eiland; Damencourt was gastheer van de Franse kampioenschappen in 1993, de Pan-Amerikaanse kampioenschappen in 1995 en de Europese en wereldkampioenschappen surf en bodyboard in 1997; en de Franse Surffederatie gaf Le Moule later haar label „Ville de Surf", de eerste overzeese gemeente die het ontving.',
    historyNote:
      'Dat is het gedocumenteerde skelet — het levende archief is rijker. Foto\'s, namen, eerste boards, oude wedstrijden: als jouw familie een stukje Guadeloupe-surfgeschiedenis bewaart, breng het naar het forum en help ons het volgende hoofdstuk te schrijven, met bronnen.',
    sources: 'Bronnen',
    forumCta: 'Deel een herinnering in het forum',
    directoryCta: 'Verken de directory',
    shortTitle: 'De korte versie',
    short: 'Voorrang bij de piek · Geen drop-ins, geen snake · Peddel wijd omheen · Bekijk een set · Zeg bonjour · Laat het schoner achter · Ken je grenzen',
  },
} as const;

const sources = [
  { label: 'Encyclopaedia Britannica — Duke Kahanamoku & surfing history', href: 'https://www.britannica.com/biography/Duke-Kahanamoku-Hawaiian-Royalty-1928635' },
  { label: 'University of Hawaiʻi at Mānoa Library — surfing timeline', href: 'https://guides.library.manoa.hawaii.edu/c.php?g=105252&p=687128' },
  { label: 'Wave Safari — Le Moule surf guide (Karukera 1985, championships, Ville de Surf)', href: 'https://dev.wavesafari.com/destinations/central-america-caribbean/guadeloupe/le-moule/' },
  { label: 'Que faire en Guadeloupe — Karukera Surf Club, founded 1985', href: 'https://www.quefaireenguadeloupe.fr/en/activites?commune=Le%20Moule' },
];


// Tappable terms: [[key:display]] in guide-details copy. Tap toggles a
// one-line definition inline under the paragraph (no separate dictionary).
function DetailParagraph({ text, details }: { text: string; details: GuideDetails }) {
  const [open, setOpen] = useState<string | null>(null);
  const parts = text.split(/(\[\[[a-z]+:[^\]]+\]\])/g);
  const term = open ? details.terms[open] : null;
  return (
    <div>
      <p className="leading-relaxed text-muted-foreground">
        {parts.map((part, i) => {
          const m = part.match(/^\[\[([a-z]+):([^\]]+)\]\]$/);
          if (!m || !details.terms[m[1]]) return <span key={i}>{part}</span>;
          const key = m[1];
          return (
            <button
              key={i}
              type="button"
              aria-expanded={open === key}
              onClick={() => setOpen(open === key ? null : key)}
              className="font-semibold text-foreground underline decoration-primary decoration-2 underline-offset-4 transition hover:text-primary"
            >
              {m[2]}
            </button>
          );
        })}
      </p>
      {term && (
        <p className="mt-2 rounded-xl bg-primary/10 px-4 py-3 text-sm leading-relaxed" role="note">
          <span className="font-bold">{term.label}</span> — {term.def}
        </p>
      )}
    </div>
  );
}

// Luis, 2027-01-01: start with the first part, add more step by step.
// Only "In the lineup" (sections[0]) renders for now; the sections below
// it and the history block keep their data/i18n and return by raising
// VISIBLE_SECTIONS / flipping SHOW_HISTORY.
const VISIBLE_SECTIONS = 1;
const SHOW_HISTORY = false;

export function SurfGuide() {
  const { lang } = useLanguage();
  // Guide body follows the site language (globe menu); EN fallback.
  const t = content[lang] ?? content.en;
  const details = guideDetails[lang] ?? guideDetails.en;
  return (
    <main className="mx-auto max-w-5xl px-4 pb-16 pt-24">
      <div className="flex items-start justify-between gap-4">
        <p className="text-sm font-semibold uppercase tracking-widest text-primary">{t.eyebrow}</p>
      </div>
      <h1 className="mt-1 max-w-2xl text-4xl font-extrabold leading-tight sm:text-5xl">{t.title}</h1>
      <p className="mt-3 max-w-2xl text-lg text-muted-foreground">{t.intro}</p>

      <div className="relative mt-8 aspect-[21/9] overflow-hidden rounded-3xl shadow-lg">
        <Image src={guideHeroSrc} alt="Surfing in Guadeloupe" fill priority unoptimized sizes="(max-width: 1024px) 100vw, 1024px" className="object-cover object-center" />
        <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent p-5 pt-14 text-white">
          <p className="text-xs font-semibold uppercase tracking-widest text-white/85">{t.shortTitle}</p>
          <p className="mt-1 font-semibold leading-snug">{t.short}</p>
        </div>
      </div>

      <section className="mt-12">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <Waves className="h-6 w-6 text-primary" /> {details.title}
        </h2>
        <p className="mt-1 text-sm text-muted-foreground">{details.hint}</p>
        <div className="mt-5 space-y-4">
          {details.sections.map((s, idx) => (
            <article key={s.title} className="rounded-3xl border bg-card p-6 shadow-sm sm:p-7">
              <h3 className="flex items-baseline gap-3 text-xl font-bold">
                <span className="text-primary">{idx + 1}.</span> {s.title}
              </h3>
              <div className="mt-3 space-y-3">
                {s.paras.map((para) => (
                  <DetailParagraph key={para.slice(0, 32)} text={para} details={details} />
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {t.sections.slice(0, VISIBLE_SECTIONS).map((s) => (
        <section key={s.title} className="mt-12">
          <h2 className="flex items-center gap-2 text-2xl font-bold">
            <s.icon className="h-6 w-6 text-primary" /> {s.title}
          </h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-2">
            {s.items.map(([head, body]) => (
              <article key={head} className="rounded-2xl border bg-card p-5 shadow-sm">
                <h3 className="font-bold">{head}</h3>
                <p className="mt-1 text-sm leading-relaxed text-muted-foreground">{body}</p>
              </article>
            ))}
          </div>
        </section>
      ))}

      {/* Paddle Out prototype (Luis, 2027-01-01): guide rules, playable. */}
      <p className="mt-12 text-center">
        <Link href="/paddle-out" className="inline-flex items-center gap-2 rounded-full border-2 border-pink-400/60 px-5 py-2.5 font-bold text-pink-600 transition hover:bg-pink-50 active:scale-95 dark:text-pink-300 dark:hover:bg-pink-950/40">
          <Waves className="h-5 w-5" /> Paddle Out — play level 1: point break
        </Link>
      </p>

      {SHOW_HISTORY && (
      <section className="mt-14 rounded-3xl bg-muted/60 p-6 sm:p-8">
        <h2 className="flex items-center gap-2 text-2xl font-bold">
          <BookOpen className="h-6 w-6 text-primary" /> {t.historyTitle}
        </h2>
        <p className="mt-3 leading-relaxed">{t.historyIntro}</p>
        <p className="mt-3 leading-relaxed">{t.historyLocal}</p>
        <p className="mt-3 leading-relaxed text-muted-foreground">{t.historyNote}</p>
        <h3 className="mt-5 text-sm font-bold uppercase tracking-wider">{t.sources}</h3>
        <ul className="mt-2 space-y-1 text-sm">
          {sources.map((s) => (
            <li key={s.href}>
              <a href={s.href} target="_blank" rel="noopener noreferrer" className="text-primary hover:underline">{s.label}</a>
            </li>
          ))}
        </ul>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/forum" className="inline-flex items-center gap-2 rounded-full bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground">
            <MessagesSquare className="h-4 w-4" /> {t.forumCta}
          </Link>
          <Link href="/directory" className="inline-flex items-center gap-2 rounded-full bg-muted px-4 py-2 text-sm font-semibold">
            {t.directoryCta}
          </Link>
        </div>
      </section>
      )}
    </main>
  );
}
