// Localized directory content (Luis, 2026-12-29: go global).
// Imported ONLY by src/lib/directory.ts — the one door for directory
// data. Place names stay original; stories/details/fact values are
// translated, English is the fallback.
import type { Lang } from '@/lib/i18n';

export type Localized = Partial<Record<Lang, string>>;

/** Spot descriptions by spot id. */
export const spotDescriptions: Record<string, Localized> = {
  'spot-1': {
    fr: "Reef break réputé à la pointe nord de Grande-Terre. Vagues de gauche sur fond de récif. Une vague de qualité qui attire les surfeurs expérimentés. Peut être bondé le week-end.",
    es: 'Rompiente de arrecife de renombre en la punta norte de Grande-Terre. Olas de izquierda sobre fondo de arrecife. Una ola de calidad que atrae a surfistas experimentados. Puede llenarse los fines de semana.',
  },
  'spot-6': {
    fr: "Plus au sud, sur la même plage qu'Anse Bertrand. Reef break aux houles régulières. Sections tubulaires et peu profondes. Moins bondé que le pic principal.",
    es: 'Más al sur, en la misma playa que Anse Bertrand. Rompiente de arrecife con oleajes constantes. Secciones tubulares y poco profundas. Menos gente que en el pico principal.',
  },
  'spot-9': {
    fr: "Reef break expert à la péninsule de la Pointe d'Antigues, près de Port-Louis. Droite puissante sur récif profond, tubes sur les grosses houles de nord. Tient bien les grosses houles.",
    es: 'Rompiente de arrecife experta en la península de Pointe d\'Antigues, cerca de Port Louis. Derecha potente sobre arrecife profundo, tubos con grandes oleajes del norte. Aguanta bien el oleaje grande.',
  },
  'spot-2': {
    fr: "Reef break en A-frame adapté aux débutants. Très populaire auprès des écoles de surf. Vagues douces jusqu'à 1 m par petite houle. Bien pour le longboard et l'apprentissage.",
    es: 'Rompiente de arrecife en A-frame apta para principiantes. Muy popular entre las escuelas de surf. Olas suaves de hasta 1 m con oleaje pequeño. Buena para longboard y para aprender.',
  },
  'spot-3': {
    fr: "La capitale du surf en Guadeloupe. Gauche puissante sur récif, sections rapides et creuses, potentiel de tube. Accueille des épreuves WSL et les championnats de France. Meilleur à marée moyenne à haute. Chaussons recommandés.",
    es: 'La capital del surf de Guadalupe. Izquierda potente sobre arrecife, secciones rápidas y huecas, potencial de tubo. Acoge pruebas WSL y los campeonatos de Francia. Mejor con marea media a alta. Escarpines recomendados.',
  },
  'spot-4': {
    fr: "Entre Anse à l'Eau et Anse à la Croix. Reef break protégé, gauches creuses et droites plus douces. Moins bondé que Damencourt. Zone générale — restons discrets.",
    es: 'Entre Anse à l\'Eau y Anse à la Croix. Rompiente de arrecife protegida, izquierdas huecas y derechas más suaves. Menos gente que en Damencourt. Zona general — mantengámoslo discreto.',
  },
  'spot-17': {
    fr: "Spot discret des locaux entre Anse Gros Morne et Anse Petite Savane. Zone générale — un des trésors cachés de la côte est de la Guadeloupe.",
    es: 'Spot discreto de los locales entre Anse Gros Morne y Anse Petite Savane. Zona general — uno de los tesoros escondidos de la costa este de Guadalupe.',
  },
  'spot-18': {
    fr: "Reef break au large, à l'ouest d'Alizé. Spot discret des locaux — un trésor pour qui le trouve. Respecte le line-up.",
    es: 'Rompiente de arrecife mar adentro, al oeste de Alizé. Spot discreto de los locales — un tesoro para quien lo encuentra. Respeta el pico.',
  },
  'spot-5': {
    fr: "Reef break discret à l'ouest de Caille Dehors. Joyau caché de la côte est. Pas un spot pour débutants — rame avec respect.",
    es: 'Rompiente de arrecife discreta al oeste de Caille Dehors. Joya escondida de la costa este. No es un spot para principiantes — rema con respeto.',
  },
  'spot-12': {
    fr: "Reef break juste en face de la plage d'Anse à la Gourde. Eau cristalline sur fond de corail. Fonctionne sur les houles d'est. Cadre magnifique près de la Pointe des Châteaux.",
    es: 'Rompiente de arrecife justo frente a la playa de Anse à la Gourde. Agua cristalina sobre fondo de coral. Funciona con oleajes del este. Entorno impresionante cerca de Pointe des Châteaux.',
  },
  'spot-24': {
    fr: "Pointe la plus à l'est de Grande-Terre. Reef break exposé qui capte des houles d'est régulières. Cadre turquoise magnifique avec vue sur La Désirade. Tient bien les grosses houles.",
    es: 'Punta más oriental de Grande-Terre. Rompiente de arrecife expuesta que recibe oleajes del este constantes. Impresionante entorno turquesa con vistas a La Désirade. Aguanta bien el oleaje grande.',
  },
  'spot-8': {
    fr: "Reef break discret sur la côte sud, sous Anse à la Gourde. Intermédiaires à avancés uniquement. Zone générale — un des trésors cachés.",
    es: 'Rompiente de arrecife discreta en la costa sur, bajo Anse à la Gourde. Solo intermedios a avanzados. Zona general — uno de los tesoros escondidos.',
  },
  'spot-11': {
    fr: "Devant la Gendarmerie Nationale, juste à l'est de la Plage des Raisins Clairs. Reef break aux vagues régulières. Eaux protégées, mais peut creuser sur les grosses houles.",
    es: 'Frente a la Gendarmerie Nationale, justo al este de la Plage des Raisins Clairs. Rompiente de arrecife con olas constantes. Aguas protegidas, pero puede ahuecarse con oleaje grande.',
  },
  'spot-10': {
    fr: "Juste à l'ouest de la péninsule et de la digue rocheuse près du Club Med La Caravelle. Reef break régulier sur la côte sud.",
    es: 'Justo al oeste de la península y la barrera rocosa junto al Club Med La Caravelle. Rompiente de arrecife constante en la costa sur.',
  },
  'spot-19': {
    fr: "À environ cinq cents mètres à l'ouest de La Caravelle, face au Club Med. Reef break de qualité pour surfeurs expérimentés.",
    es: 'A unos quinientos metros al oeste de La Caravelle, frente al Club Med. Rompiente de arrecife de calidad para surfistas experimentados.',
  },
  'spot-7': {
    fr: "Gauche de qualité sur récif près du Gosier. Tubes sur dalle quand les conditions s'alignent. Corail peu profond — chaussons essentiels. Intermédiaire à avancé.",
    es: 'Izquierda de calidad sobre arrecife cerca de Le Gosier. Tubos sobre laja cuando las condiciones se alinean. Coral poco profundo — escarpines esenciales. Intermedio a avanzado.',
  },
  'spot-20': {
    fr: "Reef break discret face à l'embouchure de la Rivière de l'Anse à la Barque. Un des trésors cachés du surf guadeloupéen.",
    es: 'Rompiente de arrecife discreta frente a la desembocadura del río de Anse à la Barque. Uno de los tesoros escondidos del surf de Guadalupe.',
  },
  'spot-21': {
    fr: "Break adapté aux débutants face à la Plage de Gros Sable. Écoles de surf et coaching sur place. Bien pour apprendre dans un cadre magnifique.",
    es: 'Rompiente apta para principiantes frente a la Plage de Gros Sable. Escuelas de surf y coaching en el mismo spot. Buena para aprender en un entorno precioso.',
  },
  'spot-22': {
    fr: "Reef break face à l'Hôtel Fleur d'Épée, juste au sud de la mini-péninsule près du Gosier. Vagues régulières, bonne option intermédiaire.",
    es: 'Rompiente de arrecife frente al Hotel Fleur d\'Épée, justo al sur de la minipenínsula cerca de Le Gosier. Olas constantes, buena opción intermedia.',
  },
  'spot-23': {
    fr: "Spot adapté aux débutants juste en face de la Plage de Salako. Vagues douces, bien pour apprendre et pour le longboard sur la côte sud.",
    es: 'Spot apto para principiantes justo frente a la Plage de Salako. Olas suaves, bueno para aprender y para longboard en la costa sur.',
  },
  'spot-13': {
    fr: "Plage de sable doré sur la côte nord-ouest de Basse-Terre. Fonctionne sur les houles de nord, avec la protection du récif au large. Près de Chez Loulous, du Madras et du Langley Resort Fort Royal à la Plage de Bas Vent.",
    es: 'Playa de arena dorada en la costa noroeste de Basse-Terre. Funciona con oleajes del norte, con la protección del arrecife mar adentro. Cerca de Chez Loulous, Le Madras y el Langley Resort Fort Royal en la Plage de Bas Vent.',
  },
  'spot-16': {
    fr: "Plage de sable volcanique noir à Capesterre-Belle-Eau. Populaire auprès des surfeurs et bodyboardeurs. Vue sur Marie-Galante. Écoles de surf à proximité.",
    es: 'Playa de arena volcánica negra en Capesterre-Belle-Eau. Popular entre surfistas y bodyboarders. Vistas a Marie-Galante. Escuelas de surf cerca.',
  },
};

/** Amenity notes, keyed by the exact English note. */
export const amenityNotes: Record<string, Localized> = {
  'Beachside snack bar with drinks and light meals': {
    fr: 'Snack de plage, boissons et repas légers', es: 'Chiringuito de playa con bebidas y comidas ligeras',
  },
  'Local Creole cuisine': { fr: 'Cuisine créole locale', es: 'Cocina criolla local' },
  'Surf gear and accessories': { fr: 'Matériel de surf et accessoires', es: 'Material de surf y accesorios' },
  'Snacks, drinks, supplies': { fr: 'Snacks, boissons, provisions', es: 'Snacks, bebidas, provisiones' },
  'Beachfront guesthouses and vacation rentals': {
    fr: 'Gîtes et locations de vacances en bord de plage', es: 'Casas de huéspedes y alquileres vacacionales frente a la playa',
  },
  'Iconic post-surf spot — directly opposite the break. Local cuisine, ocean views.': {
    fr: 'Spot emblématique d\'après-session — juste en face du break. Cuisine locale, vue sur l\'océan.',
    es: 'Lugar emblemático post-surf — justo frente a la rompiente. Cocina local, vistas al océano.',
  },
  'Modern Creole cuisine, brunch, street food in the Damencourt business zone.': {
    fr: 'Cuisine créole moderne, brunch et street food dans la zone d\'activités de Damencourt.',
    es: 'Cocina criolla moderna, brunch y street food en la zona comercial de Damencourt.',
  },
  'Board rentals and surf lessons': { fr: 'Location de planches et cours de surf', es: 'Alquiler de tablas y clases de surf' },
  'Supermarket with full selection': { fr: 'Supermarché avec un choix complet', es: 'Supermercado con selección completa' },
  'Surf school and board rentals on the beach': {
    fr: 'École de surf et location de planches sur la plage', es: 'Escuela de surf y alquiler de tablas en la playa',
  },
  'Beachfront restaurant on Plage de la Chapelle. Seafood, Creole cuisine. Popular — reserve ahead.': {
    fr: 'Restaurant en bord de plage à la Plage de la Chapelle. Fruits de mer, cuisine créole. Populaire — réservez à l\'avance.',
    es: 'Restaurante frente a la Plage de la Chapelle. Marisco, cocina criolla. Popular — reserva con antelación.',
  },
  'Authentic local Creole. Accras, grilled fish, lobster. Beachside with ocean views.': {
    fr: 'Créole local authentique. Accras, poisson grillé, langouste. En bord de plage, vue sur l\'océan.',
    es: 'Criollo local auténtico. Accras, pescado a la parrilla, langosta. Junto a la playa con vistas al océano.',
  },
  'Local surf shop': { fr: 'Surf shop local', es: 'Tienda de surf local' },
  'Local market and grocery': { fr: 'Marché et épicerie locaux', es: 'Mercado y tienda locales' },
  'Beachside snack bar': { fr: 'Snack en bord de plage', es: 'Chiringuito junto a la playa' },
  'Popular restaurant in tourist area': { fr: 'Restaurant populaire en zone touristique', es: 'Restaurante popular en zona turística' },
  'Upscale dining option': { fr: 'Option gastronomique haut de gamme', es: 'Opción gastronómica de gama alta' },
  'Board rentals available': { fr: 'Location de planches disponible', es: 'Alquiler de tablas disponible' },
  'Full supermarket': { fr: 'Supermarché complet', es: 'Supermercado completo' },
  'Popular beachside restaurant on the sand at La Perle': {
    fr: 'Restaurant de plage populaire, sur le sable à La Perle', es: 'Popular restaurante de playa sobre la arena en La Perle',
  },
  'Snack bar and café on the beach': { fr: 'Snack-bar et café sur la plage', es: 'Snack-bar y café en la playa' },
  'Dining options in Le Gosier town': { fr: 'Options de restauration dans le bourg du Gosier', es: 'Opciones para comer en el pueblo de Le Gosier' },
  'Surf gear and board rentals': { fr: 'Matériel de surf et location de planches', es: 'Material de surf y alquiler de tablas' },
  'Multiple restaurants at the marina': { fr: 'Plusieurs restaurants à la marina', es: 'Varios restaurantes en la marina' },
  'Beachfront resort at Plage de Bas Vent with surf school': {
    fr: 'Resort en bord de plage à la Plage de Bas Vent, avec école de surf',
    es: 'Resort frente a la Plage de Bas Vent con escuela de surf',
  },
  'Local surf school with board rentals and lessons': {
    fr: 'École de surf locale, location de planches et cours', es: 'Escuela de surf local con alquiler de tablas y clases',
  },
  'Small beach bar': { fr: 'Petit bar de plage', es: 'Pequeño bar de playa' },
  'Small parking area near the beach': { fr: 'Petit parking près de la plage', es: 'Pequeño aparcamiento cerca de la playa' },
};

/** Hazard fact values, keyed by the exact English value. */
export const hazardValues: Record<string, Localized> = {
  'Sea urchins, wind picks up quickly': {
    fr: 'Oursins, le vent se lève vite', es: 'Erizos de mar, el viento sube rápido',
  },
  'Coral reef at low tide': { fr: 'Récif corallien à marée basse', es: 'Arrecife de coral con marea baja' },
  'Sharp coral reef, sea urchins, localism, crowded': {
    fr: 'Récif corallien coupant, oursins, localisme, monde', es: 'Arrecife de coral afilado, erizos, localismo, mucha gente',
  },
  'Sharp coral, sea urchins, strong currents': {
    fr: 'Corail coupant, oursins, courants forts', es: 'Coral afilado, erizos, corrientes fuertes',
  },
  'Shallow coral reef, fire coral, sea urchins': {
    fr: 'Récif peu profond, corail de feu, oursins', es: 'Arrecife poco profundo, coral de fuego, erizos',
  },
  'Rip currents, submerged rocks': { fr: 'Courants d\'arrachement, rochers immergés', es: 'Corrientes de resaca, rocas sumergidas' },
  'Strong currents, powerful waves — swimming not recommended': {
    fr: 'Courants forts, vagues puissantes — baignade déconseillée',
    es: 'Corrientes fuertes, olas potentes — baño no recomendado',
  },
};

/** PT/DE/IT/NL continuations, merged by directory.ts. */
export const spotDescriptionsMore: Record<string, Localized> = {
  'spot-1': {
    pt: 'Reef break de renome na ponta norte de Grande-Terre. Ondas de esquerda sobre fundo de recife. Onda de qualidade que atrai surfistas experientes. Pode ficar cheio aos fins de semana.',
    de: 'Renommierter Riffbreak an der Nordspitze von Grande-Terre. Linkswellen über Riffgrund. Qualitätswelle, die erfahrene Surfer anzieht. Am Wochenende kann es voll werden.',
    it: 'Reef break rinomato sulla punta nord di Grande-Terre. Onde sinistre su fondo di reef. Onda di qualità che attira surfisti esperti. Nei weekend può affollarsi.',
    nl: 'Gerenommeerde rifbreak op de noordpunt van Grande-Terre. Linkergolven over rifbodem. Kwaliteitsgolf die ervaren surfers aantrekt. In het weekend kan het druk worden.',
  },
  'spot-6': {
    pt: 'Mais a sul, na mesma praia que Anse Bertrand. Reef break com ondulações consistentes. Secções tubulares e rasas. Menos cheio do que o pico principal.',
    de: 'Weiter südlich, am selben Strand wie Anse Bertrand. Riffbreak mit konstanten Swells. Tubulare, flache Abschnitte. Weniger voll als der Hauptpeak.',
    it: 'Più a sud, sulla stessa spiaggia di Anse Bertrand. Reef break con swell costanti. Sezioni tubolari e basse. Meno affollato del picco principale.',
    nl: 'Verder naar het zuiden, op hetzelfde strand als Anse Bertrand. Rifbreak met consistente swells. Buisvormige, ondiepe secties. Minder druk dan de hoofdpiek.',
  },
  'spot-9': {
    pt: "Reef break para especialistas na península de Pointe d'Antigues, perto de Port Louis. Direita potente sobre recife profundo, tubos em grandes ondulações de norte. Aguenta bem ondulação grande.",
    de: "Experten-Riffbreak an der Halbinsel Pointe d'Antigues bei Port Louis. Kraftvoller Rechtshänder über tiefem Riff, Barrels bei großen Nordswells. Verträgt großen Swell gut.",
    it: "Reef break da esperti sulla penisola di Pointe d'Antigues, vicino a Port Louis. Destra potente su reef profondo, tubi con grandi swell da nord. Regge bene lo swell grande.",
    nl: "Expert-rifbreak op het schiereiland Pointe d'Antigues bij Port Louis. Krachtige rechter over diep rif, barrels bij grote noordswells. Kan grote swell goed aan.",
  },
  'spot-2': {
    pt: 'Reef break em A-frame adequado a iniciantes. Muito popular junto das escolas de surf. Ondas suaves até 1 m com ondulação pequena. Bom para longboard e para aprender.',
    de: 'Anfängerfreundlicher A-Frame-Riffbreak. Sehr beliebt bei Surfschulen. Sanfte Wellen bis 1 m bei kleinerem Swell. Gut zum Longboarden und Lernen.',
    it: 'Reef break ad A-frame adatto ai principianti. Molto popolare tra le scuole di surf. Onde dolci fino a 1 m con swell piccolo. Buono per longboard e per imparare.',
    nl: 'Beginnersvriendelijke A-frame rifbreak. Erg populair bij surfscholen. Zachte golven tot 1 m bij kleinere swell. Goed om te longboarden en te leren.',
  },
  'spot-3': {
    pt: 'A capital do surf de Guadalupe. Esquerda potente sobre recife, secções rápidas e ocas, potencial de tubo. Recebe provas WSL e os campeonatos de França. Melhor a maré média a alta. Botas recomendadas.',
    de: 'Die Surfhauptstadt von Guadeloupe. Kraftvoller Linkshänder über Riff, schnelle hohle Abschnitte, Tube-Potenzial. Austragungsort von WSL-Events und französischen Meisterschaften. Am besten bei mittlerer bis hoher Tide. Booties empfohlen.',
    it: 'La capitale del surf di Guadalupa. Sinistra potente su reef, sezioni veloci e cave, potenziale di tubo. Ospita eventi WSL e i campionati francesi. Meglio con marea media-alta. Calzari consigliati.',
    nl: 'De surfhoofdstad van Guadeloupe. Krachtige linker over rif, snelle holle secties, tube-potentieel. Gastheer van WSL-events en Franse kampioenschappen. Best bij midden- tot hoogtij. Booties aanbevolen.',
  },
  'spot-4': {
    pt: "Entre Anse à l'Eau e Anse à la Croix. Reef break protegido, esquerdas ocas e direitas mais suaves. Menos cheio do que Damencourt. Zona geral — mantenhamos discreto.",
    de: "Zwischen Anse à l'Eau und Anse à la Croix. Geschützter Riffbreak, hohle Linke und sanftere Rechte. Weniger voll als Damencourt. Allgemeine Gegend — halten wir es diskret.",
    it: "Tra Anse à l'Eau e Anse à la Croix. Reef break protetto, sinistre cave e destre più dolci. Meno affollato di Damencourt. Zona generale — manteniamolo discreto.",
    nl: "Tussen Anse à l'Eau en Anse à la Croix. Beschermde rifbreak, holle linkers en zachtere rechters. Minder druk dan Damencourt. Algemene omgeving — houd het discreet.",
  },
  'spot-17': {
    pt: 'Spot discreto dos locais entre Anse Gros Morne e Anse Petite Savane. Zona geral — um dos tesouros escondidos da costa leste de Guadalupe.',
    de: 'Diskreter Local-Spot zwischen Anse Gros Morne und Anse Petite Savane. Allgemeine Gegend — einer der verborgenen Schätze der Ostküste Guadeloupes.',
    it: 'Spot discreto dei local tra Anse Gros Morne e Anse Petite Savane. Zona generale — uno dei tesori nascosti della costa est di Guadalupa.',
    nl: 'Discrete local-spot tussen Anse Gros Morne en Anse Petite Savane. Algemene omgeving — een van de verborgen schatten van de oostkust van Guadeloupe.',
  },
  'spot-18': {
    pt: 'Reef break ao largo, a oeste de Alizé. Spot discreto dos locais — um tesouro para quem o encontra. Respeita o line-up.',
    de: 'Offshore-Riffbreak westlich von Alizé. Diskreter Local-Spot — ein Schatz für alle, die ihn finden. Respektiere das Line-up.',
    it: 'Reef break al largo, a ovest di Alizé. Spot discreto dei local — un tesoro per chi lo trova. Rispetta il line-up.',
    nl: 'Offshore rifbreak ten westen van Alizé. Discrete local-spot — een schat voor wie hem vindt. Respecteer de line-up.',
  },
  'spot-5': {
    pt: 'Reef break discreto a oeste de Caille Dehors. Joia escondida da costa leste. Não é spot para iniciantes — rema com respeito.',
    de: 'Diskreter Riffbreak westlich von Caille Dehors. Verborgenes Juwel der Ostküste. Kein Anfängerspot — paddle mit Respekt raus.',
    it: 'Reef break discreto a ovest di Caille Dehors. Gioiello nascosto della costa est. Non è uno spot per principianti — rema con rispetto.',
    nl: 'Discrete rifbreak ten westen van Caille Dehors. Verborgen parel van de oostkust. Geen beginnersspot — peddel met respect uit.',
  },
  'spot-12': {
    pt: 'Reef break mesmo em frente à praia de Anse à la Gourde. Água cristalina sobre fundo de coral. Funciona com ondulações de leste. Cenário deslumbrante perto de Pointe des Châteaux.',
    de: 'Riffbreak direkt vor dem Strand von Anse à la Gourde. Kristallklares Wasser über Korallengrund. Funktioniert bei Ostswells. Atemberaubende Lage nahe Pointe des Châteaux.',
    it: 'Reef break proprio di fronte alla spiaggia di Anse à la Gourde. Acqua cristallina su fondo corallino. Funziona con swell da est. Scenario stupendo vicino a Pointe des Châteaux.',
    nl: 'Rifbreak recht voor het strand van Anse à la Gourde. Kristalhelder water over koraalbodem. Werkt op oostswells. Prachtige ligging nabij Pointe des Châteaux.',
  },
  'spot-24': {
    pt: 'Ponta mais oriental de Grande-Terre. Reef break exposto que capta ondulações de leste consistentes. Cenário turquesa deslumbrante com vista para La Désirade. Aguenta bem ondulação maior.',
    de: 'Östlichster Punkt von Grande-Terre. Exponierter Riffbreak, der konstante Ostswells einfängt. Atemberaubende türkisfarbene Kulisse mit Blick auf La Désirade. Verträgt größeren Swell gut.',
    it: 'Punta più orientale di Grande-Terre. Reef break esposto che cattura swell da est costanti. Scenario turchese stupendo con vista su La Désirade. Regge bene lo swell più grande.',
    nl: 'Oostelijkste punt van Grande-Terre. Blootgestelde rifbreak die consistente oostswells oppikt. Prachtige turquoise omgeving met uitzicht op La Désirade. Kan grotere swell goed aan.',
  },
  'spot-8': {
    pt: 'Reef break discreto na costa sul, abaixo de Anse à la Gourde. Só intermédios a avançados. Zona geral — um dos tesouros escondidos.',
    de: 'Diskreter Riffbreak an der Südküste unterhalb von Anse à la Gourde. Nur Fortgeschrittene. Allgemeine Gegend — einer der verborgenen Schätze.',
    it: 'Reef break discreto sulla costa sud, sotto Anse à la Gourde. Solo intermedi-avanzati. Zona generale — uno dei tesori nascosti.',
    nl: 'Discrete rifbreak aan de zuidkust onder Anse à la Gourde. Alleen gemiddeld tot gevorderd. Algemene omgeving — een van de verborgen schatten.',
  },
  'spot-11': {
    pt: 'Em frente à Gendarmerie Nationale, mesmo a leste da Plage des Raisins Clairs. Reef break com ondas consistentes. Águas protegidas, mas pode ficar oco com ondulação maior.',
    de: 'Vor der Gendarmerie Nationale, direkt östlich der Plage des Raisins Clairs. Riffbreak mit konstanten Wellen. Geschützte Gewässer, kann bei größerem Swell aber hohl werden.',
    it: 'Di fronte alla Gendarmerie Nationale, appena a est della Plage des Raisins Clairs. Reef break con onde costanti. Acque protette, ma con swell più grande può scavarsi.',
    nl: 'Voor de Gendarmerie Nationale, net ten oosten van Plage des Raisins Clairs. Rifbreak met consistente golven. Beschermd water, maar kan hol worden bij grotere swell.',
  },
  'spot-10': {
    pt: 'Mesmo a oeste da península e da barreira rochosa junto ao Club Med La Caravelle. Reef break consistente na costa sul.',
    de: 'Direkt westlich der Halbinsel und Felsbarriere neben dem Club Med La Caravelle. Konstanter Riffbreak an der Südküste.',
    it: 'Appena a ovest della penisola e della barriera rocciosa accanto al Club Med La Caravelle. Reef break costante sulla costa sud.',
    nl: 'Net ten westen van het schiereiland en de rotsbarrière naast Club Med La Caravelle. Consistente rifbreak aan de zuidkust.',
  },
  'spot-19': {
    pt: 'A cerca de quinhentos metros a oeste de La Caravelle, em frente ao Club Med. Reef break de qualidade para surfistas experientes.',
    de: 'Etwa fünfhundert Meter westlich von La Caravelle, gegenüber dem Club Med. Qualitäts-Riffbreak für erfahrene Surfer.',
    it: 'A circa cinquecento metri a ovest di La Caravelle, di fronte al Club Med. Reef break di qualità per surfisti esperti.',
    nl: 'Ongeveer vijfhonderd meter ten westen van La Caravelle, tegenover Club Med. Kwaliteits-rifbreak voor ervaren surfers.',
  },
  'spot-7': {
    pt: 'Esquerda de qualidade sobre recife perto de Le Gosier. Tubos sobre laje quando as condições alinham. Coral raso — botas essenciais. Intermédio a avançado.',
    de: 'Qualitäts-Linkshänder über Riff bei Le Gosier. Ledge-Barrels, wenn die Bedingungen stimmen. Flache Koralle — Booties unerlässlich. Mittel bis fortgeschritten.',
    it: 'Sinistra di qualità su reef vicino a Le Gosier. Tubi su lastra quando le condizioni si allineano. Corallo basso — calzari essenziali. Intermedio-avanzato.',
    nl: 'Kwaliteits-linker over rif bij Le Gosier. Ledge-barrels als de omstandigheden kloppen. Ondiep koraal — booties essentieel. Gemiddeld tot gevorderd.',
  },
  'spot-20': {
    pt: 'Reef break discreto em frente à foz do rio de Anse à la Barque. Um dos tesouros escondidos do surf de Guadalupe.',
    de: 'Diskreter Riffbreak vor der Flussmündung von Anse à la Barque. Einer der verborgenen Surfschätze Guadeloupes.',
    it: 'Reef break discreto di fronte alla foce del fiume di Anse à la Barque. Uno dei tesori nascosti del surf di Guadalupa.',
    nl: 'Discrete rifbreak voor de riviermonding van Anse à la Barque. Een van de verborgen surfschatten van Guadeloupe.',
  },
  'spot-21': {
    pt: 'Break adequado a iniciantes em frente à Plage de Gros Sable. Escolas de surf e coaching no próprio spot. Bom para aprender num cenário bonito.',
    de: 'Anfängerfreundlicher Break vor der Plage de Gros Sable. Surfschulen und Coaching direkt am Spot. Gut zum Lernen in schöner Umgebung.',
    it: 'Break adatto ai principianti di fronte alla Plage de Gros Sable. Scuole di surf e coaching proprio allo spot. Buono per imparare in un bellissimo scenario.',
    nl: 'Beginnersvriendelijke break voor Plage de Gros Sable. Surfscholen en coaching direct bij de spot. Goed om te leren in een prachtige omgeving.',
  },
  'spot-22': {
    pt: "Reef break em frente ao Hotel Fleur d'Épée, mesmo a sul da mini-península perto de Le Gosier. Ondas consistentes, boa opção intermédia.",
    de: "Riffbreak vor dem Hotel Fleur d'Épée, direkt südlich der Mini-Halbinsel bei Le Gosier. Konstante Wellen, gute Option für Fortgeschrittene.",
    it: "Reef break di fronte all'Hotel Fleur d'Épée, appena a sud della mini-penisola vicino a Le Gosier. Onde costanti, buona opzione intermedia.",
    nl: "Rifbreak voor Hotel Fleur d'Épée, net ten zuiden van het mini-schiereiland bij Le Gosier. Consistente golven, goede optie voor gemiddeld niveau.",
  },
  'spot-23': {
    pt: 'Spot adequado a iniciantes mesmo em frente à Plage de Salako. Ondas suaves, bom para aprender e para longboard na costa sul.',
    de: 'Anfängerfreundlicher Spot direkt vor der Plage de Salako. Sanfte Wellen, gut zum Lernen und Longboarden an der Südküste.',
    it: 'Spot adatto ai principianti proprio di fronte alla Plage de Salako. Onde dolci, buono per imparare e per il longboard sulla costa sud.',
    nl: 'Beginnersvriendelijke spot recht voor Plage de Salako. Zachte golven, goed om te leren en te longboarden aan de zuidkust.',
  },
  'spot-13': {
    pt: 'Praia de areia dourada na costa noroeste de Basse-Terre. Funciona com ondulações de norte, com proteção do recife ao largo. Perto de Chez Loulous, Le Madras e do Langley Resort Fort Royal na Plage de Bas Vent.',
    de: 'Goldener Sandstrand an der Nordwestküste von Basse-Terre. Funktioniert bei Nordswells, mit Riffschutz vor der Küste. Nahe Chez Loulous, Le Madras und dem Langley Resort Fort Royal an der Plage de Bas Vent.',
    it: 'Spiaggia di sabbia dorata sulla costa nord-ovest di Basse-Terre. Funziona con swell da nord, con protezione del reef al largo. Vicino a Chez Loulous, Le Madras e al Langley Resort Fort Royal alla Plage de Bas Vent.',
    nl: 'Gouden zandstrand aan de noordwestkust van Basse-Terre. Werkt op noordswells, met rifbescherming voor de kust. Nabij Chez Loulous, Le Madras en Langley Resort Fort Royal aan Plage de Bas Vent.',
  },
  'spot-16': {
    pt: 'Praia de areia vulcânica negra em Capesterre-Belle-Eau. Popular entre surfistas e bodyboarders. Vista para Marie-Galante. Escolas de surf por perto.',
    de: 'Schwarzer Vulkansandstrand in Capesterre-Belle-Eau. Beliebt bei Surfern und Bodyboardern. Blick auf Marie-Galante. Surfschulen in der Nähe.',
    it: 'Spiaggia di sabbia vulcanica nera a Capesterre-Belle-Eau. Popolare tra surfisti e bodyboarder. Vista su Marie-Galante. Scuole di surf nelle vicinanze.',
    nl: 'Zwart vulkanisch zandstrand in Capesterre-Belle-Eau. Populair bij surfers en bodyboarders. Uitzicht op Marie-Galante. Surfscholen in de buurt.',
  },
};

export const amenityNotesMore: Record<string, Localized> = {
  'Beachside snack bar with drinks and light meals': { pt: 'Bar de praia com bebidas e refeições leves', de: 'Strandsnackbar mit Getränken und leichten Mahlzeiten', it: 'Snack bar in spiaggia con bevande e pasti leggeri', nl: 'Strandsnackbar met drankjes en lichte maaltijden' },
  'Local Creole cuisine': { pt: 'Cozinha crioula local', de: 'Lokale kreolische Küche', it: 'Cucina creola locale', nl: 'Lokale Creoolse keuken' },
  'Surf gear and accessories': { pt: 'Equipamento de surf e acessórios', de: 'Surfausrüstung und Zubehör', it: 'Attrezzatura da surf e accessori', nl: 'Surfmateriaal en accessoires' },
  'Snacks, drinks, supplies': { pt: 'Snacks, bebidas, provisões', de: 'Snacks, Getränke, Vorräte', it: 'Snack, bevande, provviste', nl: 'Snacks, drankjes, voorraden' },
  'Beachfront guesthouses and vacation rentals': { pt: 'Casas de hóspedes e aluguéis de férias em frente à praia', de: 'Gästehäuser und Ferienwohnungen am Strand', it: 'Guesthouse e affitti vacanze fronte spiaggia', nl: 'Gastenverblijven en vakantieverhuur aan het strand' },
  'Iconic post-surf spot — directly opposite the break. Local cuisine, ocean views.': { pt: 'Lugar icónico pós-surf — mesmo em frente ao break. Cozinha local, vista para o oceano.', de: 'Ikonischer Post-Surf-Spot — direkt gegenüber dem Break. Lokale Küche, Meerblick.', it: 'Luogo iconico post-surf — proprio di fronte al break. Cucina locale, vista oceano.', nl: 'Iconische post-surfplek — recht tegenover de break. Lokale keuken, uitzicht op zee.' },
  'Modern Creole cuisine, brunch, street food in the Damencourt business zone.': { pt: 'Cozinha crioula moderna, brunch e street food na zona comercial de Damencourt.', de: 'Moderne kreolische Küche, Brunch und Streetfood in der Gewerbezone Damencourt.', it: 'Cucina creola moderna, brunch e street food nella zona commerciale di Damencourt.', nl: 'Moderne Creoolse keuken, brunch en streetfood in de Damencourt-bedrijvenzone.' },
  'Board rentals and surf lessons': { pt: 'Aluguer de pranchas e aulas de surf', de: 'Boardverleih und Surfkurse', it: 'Noleggio tavole e lezioni di surf', nl: 'Boardverhuur en surflessen' },
  'Supermarket with full selection': { pt: 'Supermercado com seleção completa', de: 'Supermarkt mit voller Auswahl', it: 'Supermercato con selezione completa', nl: 'Supermarkt met volledig assortiment' },
  'Surf school and board rentals on the beach': { pt: 'Escola de surf e aluguer de pranchas na praia', de: 'Surfschule und Boardverleih am Strand', it: 'Scuola di surf e noleggio tavole in spiaggia', nl: 'Surfschool en boardverhuur op het strand' },
  'Beachfront restaurant on Plage de la Chapelle. Seafood, Creole cuisine. Popular — reserve ahead.': { pt: 'Restaurante em frente à Plage de la Chapelle. Marisco, cozinha crioula. Popular — reserva com antecedência.', de: 'Strandrestaurant an der Plage de la Chapelle. Meeresfrüchte, kreolische Küche. Beliebt — vorher reservieren.', it: 'Ristorante fronte spiaggia alla Plage de la Chapelle. Frutti di mare, cucina creola. Popolare — prenota in anticipo.', nl: 'Strandrestaurant aan Plage de la Chapelle. Zeevruchten, Creoolse keuken. Populair — reserveer vooraf.' },
  'Authentic local Creole. Accras, grilled fish, lobster. Beachside with ocean views.': { pt: 'Crioulo local autêntico. Accras, peixe grelhado, lagosta. Junto à praia com vista para o oceano.', de: 'Authentisch lokal kreolisch. Accras, gegrillter Fisch, Languste. Am Strand mit Meerblick.', it: 'Creolo locale autentico. Accras, pesce alla griglia, aragosta. In spiaggia con vista oceano.', nl: 'Authentiek lokaal Creools. Accras, gegrilde vis, kreeft. Aan het strand met uitzicht op zee.' },
  'Local surf shop': { pt: 'Loja de surf local', de: 'Lokaler Surfshop', it: 'Surf shop locale', nl: 'Lokale surfshop' },
  'Local market and grocery': { pt: 'Mercado e mercearia locais', de: 'Lokaler Markt und Lebensmittelgeschäft', it: 'Mercato e alimentari locali', nl: 'Lokale markt en kruidenier' },
  'Beachside snack bar': { pt: 'Bar de praia', de: 'Strandsnackbar', it: 'Snack bar in spiaggia', nl: 'Strandsnackbar' },
  'Popular restaurant in tourist area': { pt: 'Restaurante popular em zona turística', de: 'Beliebtes Restaurant in Touristengegend', it: 'Ristorante popolare in zona turistica', nl: 'Populair restaurant in toeristische zone' },
  'Upscale dining option': { pt: 'Opção gastronómica requintada', de: 'Gehobene Gastronomie', it: 'Opzione gastronomica raffinata', nl: 'Verfijnde eetoptie' },
  'Board rentals available': { pt: 'Aluguer de pranchas disponível', de: 'Boardverleih verfügbar', it: 'Noleggio tavole disponibile', nl: 'Boardverhuur beschikbaar' },
  'Full supermarket': { pt: 'Supermercado completo', de: 'Vollständiger Supermarkt', it: 'Supermercato completo', nl: 'Volledige supermarkt' },
  'Popular beachside restaurant on the sand at La Perle': { pt: 'Restaurante de praia popular sobre a areia em La Perle', de: 'Beliebtes Strandrestaurant auf dem Sand von La Perle', it: 'Popolare ristorante in spiaggia sulla sabbia a La Perle', nl: 'Populair strandrestaurant op het zand van La Perle' },
  'Snack bar and café on the beach': { pt: 'Snack-bar e café na praia', de: 'Snackbar und Café am Strand', it: 'Snack bar e caffè in spiaggia', nl: 'Snackbar en café op het strand' },
  'Dining options in Le Gosier town': { pt: 'Opções para comer na vila de Le Gosier', de: 'Essensmöglichkeiten in Le Gosier', it: 'Opzioni per mangiare nel paese di Le Gosier', nl: 'Eetopties in het dorp Le Gosier' },
  'Surf gear and board rentals': { pt: 'Equipamento de surf e aluguer de pranchas', de: 'Surfausrüstung und Boardverleih', it: 'Attrezzatura da surf e noleggio tavole', nl: 'Surfmateriaal en boardverhuur' },
  'Multiple restaurants at the marina': { pt: 'Vários restaurantes na marina', de: 'Mehrere Restaurants an der Marina', it: 'Diversi ristoranti alla marina', nl: 'Meerdere restaurants aan de marina' },
  'Beachfront resort at Plage de Bas Vent with surf school': { pt: 'Resort em frente à Plage de Bas Vent com escola de surf', de: 'Strandresort an der Plage de Bas Vent mit Surfschule', it: 'Resort fronte spiaggia alla Plage de Bas Vent con scuola di surf', nl: 'Strandresort aan Plage de Bas Vent met surfschool' },
  'Local surf school with board rentals and lessons': { pt: 'Escola de surf local com aluguer de pranchas e aulas', de: 'Lokale Surfschule mit Boardverleih und Kursen', it: 'Scuola di surf locale con noleggio tavole e lezioni', nl: 'Lokale surfschool met boardverhuur en lessen' },
  'Small beach bar': { pt: 'Pequeno bar de praia', de: 'Kleine Strandbar', it: 'Piccolo bar in spiaggia', nl: 'Kleine strandbar' },
  'Small parking area near the beach': { pt: 'Pequeno estacionamento perto da praia', de: 'Kleiner Parkplatz nahe dem Strand', it: 'Piccolo parcheggio vicino alla spiaggia', nl: 'Kleine parkeerplaats bij het strand' },
};

export const hazardValuesMore: Record<string, Localized> = {
  'Sea urchins, wind picks up quickly': { pt: 'Ouriços-do-mar, o vento levanta depressa', de: 'Seeigel, Wind frischt schnell auf', it: 'Ricci di mare, il vento sale in fretta', nl: 'Zee-egels, wind trekt snel aan' },
  'Coral reef at low tide': { pt: 'Recife de coral na maré baixa', de: 'Korallenriff bei Ebbe', it: 'Barriera corallina con bassa marea', nl: 'Koraalrif bij eb' },
  'Sharp coral reef, sea urchins, localism, crowded': { pt: 'Recife de coral afiado, ouriços, localismo, cheio', de: 'Scharfes Korallenriff, Seeigel, Localism, voll', it: 'Reef corallino affilato, ricci, localismo, affollato', nl: 'Scherp koraalrif, zee-egels, localisme, druk' },
  'Sharp coral, sea urchins, strong currents': { pt: 'Coral afiado, ouriços, correntes fortes', de: 'Scharfe Koralle, Seeigel, starke Strömungen', it: 'Corallo affilato, ricci, correnti forti', nl: 'Scherp koraal, zee-egels, sterke stromingen' },
  'Shallow coral reef, fire coral, sea urchins': { pt: 'Recife raso, coral-de-fogo, ouriços', de: 'Flaches Korallenriff, Feuerkoralle, Seeigel', it: 'Reef basso, corallo di fuoco, ricci', nl: 'Ondiep koraalrif, vuurkoraal, zee-egels' },
  'Rip currents, submerged rocks': { pt: 'Correntes de retorno, rochas submersas', de: 'Rückströmungen, untergetauchte Felsen', it: 'Correnti di risacca, rocce sommerse', nl: 'Muistromen, onderwaterrotsen' },
  'Strong currents, powerful waves — swimming not recommended': { pt: 'Correntes fortes, ondas potentes — nadar não recomendado', de: 'Starke Strömungen, kraftvolle Wellen — Schwimmen nicht empfohlen', it: 'Correnti forti, onde potenti — nuoto sconsigliato', nl: 'Sterke stromingen, krachtige golven — zwemmen afgeraden' },
};
