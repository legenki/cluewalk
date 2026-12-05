import type { Adventure } from './cluewalk';

export interface RouteReview {
  name: string;
  date: string;
  stars: number;
  headline?: string;
  bodyEn: string;
  bodySv: string;
  fun: number;
  difficulty: number;
  recommends: boolean;
}

export interface LeaderboardEntry {
  rank: number;
  team: string;
  leader: string;
  points: number;
  solved: number;
}

export interface AdventureExtras {
  paragraphsEn: string[];
  paragraphsSv: string[];
  noteEn: string;
  noteSv: string;
  highlightsEn: string[];
  highlightsSv: string[];
  reviews: RouteReview[];
  leaderboard: LeaderboardEntry[];
}

const DEFAULT_REVIEWS: RouteReview[] = [
  {
    name: 'Kristen',
    date: '2026-08-18',
    stars: 5,
    headline: 'Brilliant!',
    bodyEn:
      'We (2 adults, 2 older teens) loved the Cluewalk! The stories were interesting enough to hold the tasks together, and the variety meant all members of our team could contribute. We liked not needing to download an app.',
    bodySv:
      'Vi (2 vuxna, 2 tonåringar) älskade denna Cluewalk! Lagom kluriga uppgifter och skönt att slippa ladda ner en app. Alla i laget kunde bidra!',
    fun: 5,
    difficulty: 4,
    recommends: true,
  },
  {
    name: 'Johan',
    date: '2026-08-15',
    stars: 5,
    headline: 'Great team walk',
    bodyEn: 'Fun, challenging, and brought the whole group together with clever stops along the route.',
    bodySv: 'Roligt, utmanande och sammansvetsande med smarta stopp längs hela vägen.',
    fun: 5,
    difficulty: 3,
    recommends: true,
  },
  {
    name: 'Sofia K.',
    date: '2026-08-09',
    stars: 4,
    bodyEn: 'Really nice way to see details we usually walk right past. Paused for coffee halfway through!',
    bodySv: 'Jättefint sätt att upptäcka detaljer man annars går förbi. Vi tog en fikapaus halvvägs!',
    fun: 4,
    difficulty: 3,
    recommends: true,
  },
];

const GALOPP_REVIEWS: RouteReview[] = [
  ...DEFAULT_REVIEWS.slice(0, 1),
  {
    name: 'Maryia',
    date: '2026-08-16',
    stars: 4,
    headline: 'Good for kids',
    bodyEn: 'Good for kids and easy to follow at a relaxed pace along the waterfront.',
    bodySv: 'Bra för barn och lagom tempo längs vattnet.',
    fun: 5,
    difficulty: 2,
    recommends: true,
  },
  {
    name: 'Anonym',
    date: '2026-08-15',
    stars: 3,
    bodyEn: 'Mostly aimed at younger players, though nice scenery.',
    bodySv: 'Mest för barn, men väldigt trevlig promenad.',
    fun: 3,
    difficulty: 3,
    recommends: true,
  },
  DEFAULT_REVIEWS[1],
];

const EXTRAS_BY_SLUG: Record<string, Partial<AdventureExtras>> = {
  'stockholm-turistens-klagan': {
    paragraphsEn: [
      "The Tourist's Lament is a Cluewalk through Södermalm where you follow a troubadour’s trail from Södra Station via Medborgarplatsen and Götgatsbacken toward Mosebacke and Katarina Church.",
      'Along a 2–3 km walk you solve location-bound riddles and mobile puzzles — word hunts, visual puzzles, memory games, and ciphers — inspired by Cornelis Vreeswijk’s world, language, and city pulse.',
      'Every stop ties directly to real plaques, facades, and viewpoints around you, with built-in hints whenever your team wants a nudge.',
    ],
    paragraphsSv: [
      'Turistens klagan är en cluewalk genom Södermalm där ni följer en trubadurs spår från Södra Station via Medborgarplatsen och Götgatsbacken till Mosebacke och vidare mot Katarina kyrka.',
      'På en 2–3 km promenad löser ni platsbundna gåtor och mobilpussel – ordjakt, bildpussel, minnesspel och chiffer – inspirerade av Cornelis värld, språk och stadspuls.',
      'Varje stopp sitter fast i verkliga miljöer runt er, med stegvisa ledtrådar om laget vill ha en knuff i rätt riktning.',
    ],
    highlightsEn: [
      'Södra Station to Mosebacke & Katarina Church',
      'Location-based riddles + mobile word & cipher puzzles',
      'Scenic viewpoints over Stockholm',
      'Pause anytime for fika along Götgatsbacken',
    ],
    highlightsSv: [
      'Från Södra Station till Mosebacke & Katarina kyrka',
      'Platsbundna gåtor, ordjakt & chiffer',
      'Vackra utsikter över Stockholm',
      'Pausa för fika längs Götgatsbacken när ni vill',
    ],
  },
  'stockholm-konstnaren-fran-sodermalm': {
    paragraphsEn: [
      'In a bush in Kungsträdgården you discover an abandoned sketchbook filled with detailed drawings of nearby landmarks. Who does it belong to — and why was it left behind?',
      'Using the sketches as your compass between Kungsträdgården and Strömparterren, your team pieces together clues hidden in architecture, bridges, and quiet water views.',
      'A scenic, story-driven walk through central Stockholm that rewards sharp eyes and teamwork.',
    ],
    paragraphsSv: [
      'I en buske i Kungsträdgården hittar ni ett övergivet skissblock. I blocket finns flera motiv på detaljer i omgivningen. Men vem tillhör blocket? Varför ligger det slängt här?',
      'Ta hjälp av skisserna mellan Kungsträdgården och Strömparterren för att lista ut var konstnären befinner sig och vad som egentligen har hänt.',
      'En trevlig promenad i vacker Stockholmsmiljö med kluriga visuella ledtrådar.',
    ],
    highlightsEn: [
      'Sketchbook-driven visual mystery',
      'Kungsträdgården to Strömparterren',
      'Bridges, waterfront & historic facades',
      'Built-in progressive hints',
    ],
    highlightsSv: [
      'Visuellt mysterium med konstnärens skissblock',
      'Mellan Kungsträdgården och Strömparterren',
      'Broar, vattenutsikt och historiska fasader',
      'Stegvisa ledtrådar vid varje stopp',
    ],
  },
  'stockholm-jakten-pa-den-forlorade-masken': {
    paragraphsEn: [
      'An 18th-century Venetian mask said to have belonged to King Gustav III has suddenly resurfaced in Stockholm — and rumors say it is about to be sold on the black market.',
      'A detective has narrowed the trail down to the historic streets around Slussen and Gamla Stan. Your mission is to follow the clues and locate the mask before it vanishes for good.',
      'Expect crisp deduction, historical atmosphere, and real architectural details hiding in plain sight.',
    ],
    paragraphsSv: [
      'En venetiansk mask från 1700-talet som sägs ha tillhört Gustav III har plötsligt dykt upp här i stan. Rykten gör gällande att masken kommer säljas på den svarta marknaden.',
      'En detektiv har upptäckt att allt pekar på att masken finns någonstans i området runt Slussen och Gamla Stan. Men var är den gömd?',
      'Ett spännande mysterium fyllt av historia, kluriga koder och dolda detaljer i kvarteren.',
    ],
    highlightsEn: [
      '18th-century Gustav III masquerade intrigue',
      'Historic alleys around Slussen & Gamla Stan',
      'Great balance of logic & observation',
      'Instant mobile browser start',
    ],
    highlightsSv: [
      '1700-talsintrig kring Gustav III:s mask',
      'Kvarteren kring Slussen & Gamla Stan',
      'Perfekt balans mellan logik och spaning',
      'Spelas direkt i mobilens webbläsare',
    ],
  },
  'stockholm-brodoren-fran-sachsen': {
    paragraphsEn: [
      'The Embroiderer from Saxony is a gripping Cluewalk through central Stockholm starting outside Centralstationen and finishing at Sergels torg.',
      'Who was the mysterious embroiderer from Saxony? As you walk, you follow a thread through Stockholm’s history past places linked to some of the city’s most fascinating figures.',
      'One of them stands out and holds a direct connection to the enigma — if your team can decode the patterns.',
    ],
    paragraphsSv: [
      'Brodören från Sachsen är en spännande cluewalk i centrala Stockholm med start utanför Centralstationen och mål vid Sergels torg.',
      'Vem var egentligen den mystiske brodören från Sachsen? Under vandringen följer ni ett spår genom stadens historia och passerar platser knutna till några av Stockholms mest fascinerande personligheter.',
      'Men en av dem sticker ut och har en direkt koppling till den gåtfulla brodören.',
    ],
    highlightsEn: [
      'Centralstationen to Sergels torg',
      'Historic personalities & hidden guild marks',
      'Rewarding challenge for puzzle fans',
      'Play anytime without booking a slot',
    ],
    highlightsSv: [
      'Från Centralstationen till Sergels torg',
      'Historiska personligheter & dolda spår',
      'Klurig utmaning för pusselälskare',
      'Starta när ni vill utan tidsbokning',
    ],
  },
  'stockholm-hasten-som-hoppade-for-langt': {
    paragraphsEn: [
      'Galopp is no ordinary horse. He is a chess horse — a knight, the kind that can jump over everything and everyone on the board. On the Culture Festival’s giant chessboard, he is the bravest piece of all.',
      'But Galopp has grown tired of always jumping in the same old L-shape. One morning he catches sight of the children, colors, statues, flowers, and secret spots in the city — and leaps straight off the board into Stockholm.',
      'At first it’s pure joy, until he realizes he has jumped so far he can’t find his way back. To get home, he needs your help gathering seven small clues that show which way to jump next.',
    ],
    paragraphsSv: [
      'Galopp är ingen vanlig häst. Han är en schackhäst — en springare, en sådan som kan hoppa över allt och alla på brädet. På Kulturfestivalens stora schackbräde är han den modigaste pjäsen av alla.',
      'Men Galopp har tröttnat på att alltid hoppa i samma gamla L-form. En morgon får han syn på alla barn, färger, statyer, blommor och hemliga platser i stan. Han tar sats, hoppar rakt ut från schackbrädet — och landar mitt i Stockholm.',
      'Först är det jättekul. Men snart märker Galopp att han hoppat så långt att han inte hittar tillbaka. För att komma hem måste han minnas sitt stora äventyrsdrag: sju små ledtrådar som tillsammans visar åt vilket håll han ska hoppa.',
    ],
    noteEn:
      'Note: This Cluewalk is roughly half the length of our standard routes and is great for younger participants as well as adults. After finishing, you get a walkthrough of the three trickiest tasks!',
    noteSv:
      'Notera att detta cluewalk är ungefär hälften så långt som våra vanliga cluewalks. Det är lämpligt för yngre deltagare, men funkar även fint för vuxna. När ni gått klart får ni en genomgång av lösningarna på de tre lurigaste uppgifterna!',
    highlightsEn: [
      'Shorter, family-friendly route along Strandvägen',
      '7 playful clues with statues & waterfront views',
      'Flat & stroller-friendly path',
      'Walkthrough of trickiest clues at the finish',
    ],
    highlightsSv: [
      'Kortare familjevänlig runda längs Strandvägen',
      '7 lekfulla ledtrådar bland statyer och vatten',
      'Plan och barnvagnsvänlig väg',
      'Genomgång av de lurigaste lösningarna i mål',
    ],
    reviews: GALOPP_REVIEWS,
  },
};

export function getAdventureExtras(adv: Adventure): AdventureExtras {
  const custom = EXTRAS_BY_SLUG[adv.slug] ?? {};

  const defaultParagraphsEn = [
    adv.teaserEn,
    adv.storyEn,
    `Designed for 2–5 players walking together at your own pace in ${adv.city}. Every riddle connects directly to real surroundings, with progressive hints ready whenever needed.`,
  ];

  const defaultParagraphsSv = [
    adv.teaserSv,
    adv.storySv,
    `Utformat för 2–5 spelare i egen takt i ${adv.city}. Varje gåta bygger på omgivningen runt er, med inbyggda ledtrådar om ni behöver hjälp.`,
  ];

  return {
    paragraphsEn: custom.paragraphsEn ?? defaultParagraphsEn,
    paragraphsSv: custom.paragraphsSv ?? defaultParagraphsSv,
    noteEn:
      custom.noteEn ??
      'Wondering about a solution? Once you finish, you receive a walkthrough of the three trickiest tasks!',
    noteSv:
      custom.noteSv ??
      'Undrar ni över någon lösning? När ni gått klart får ni en genomgång av lösningarna på de tre lurigaste uppgifterna!',
    highlightsEn: custom.highlightsEn ?? [
      `Explore ${adv.neighborhood} on foot (${adv.distanceKm} km)`,
      'Location-based riddles + mobile puzzles',
      'Start anytime — valid for 12 months',
      'One purchase covers your whole team',
    ],
    highlightsSv: custom.highlightsSv ?? [
      `Upptäck ${adv.neighborhood} till fots (${adv.distanceKm} km)`,
      'Platsbundna gåtor & mobilpussel',
      'Starta när ni vill — giltig i 12 månader',
      'Ett köp täcker hela laget',
    ],
    reviews: custom.reviews ?? DEFAULT_REVIEWS,
    leaderboard: [
      { rank: 1, team: "Per's Team", leader: 'Pelle', points: 50, solved: 7 },
      { rank: 2, team: "Maryia's Team", leader: 'Maryia', points: 46, solved: 7 },
      { rank: 3, team: "Zara's Team", leader: 'Zara', points: 46, solved: 7 },
      { rank: 4, team: 'Stureplan', leader: '–', points: 46, solved: 7 },
      { rank: 5, team: "Sofia's Team", leader: 'Sofia', points: 46, solved: 7 },
      { rank: 6, team: 'Dana', leader: '–', points: 46, solved: 7 },
      { rank: 7, team: "Ania's Team", leader: 'Ania', points: 46, solved: 7 },
      { rank: 8, team: 'Potatisarna', leader: 'Jimmy', points: 46, solved: 7 },
    ],
  };
}
