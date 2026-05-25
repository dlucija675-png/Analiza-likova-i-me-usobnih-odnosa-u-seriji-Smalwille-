import { CharacterNode, CharacterLink } from './types';

export const INITIAL_CHARACTERS: CharacterNode[] = [
  {
    id: 'clark',
    name: 'Clark Kent',
    species: 'Kryptonac',
    alignment: 'Heroj',
    origin: 'Krypton',
    actor: 'Tom Welling',
    status: 'Živ',
    description: 'Protagonist serije, rođen na Kryptonu kao Kal-El. Odrastao na obiteljskoj farmi u Smallvilleu. Kroz seriju uči kontrolirati svoje moći i prihvaća svoju sudbinu kao najveći zaštitnik Zemlje (Superman).',
  },
  {
    id: 'lex',
    name: 'Lex Luthor',
    species: 'Čovjek',
    alignment: 'Zlikovac',
    origin: 'Metropolis',
    actor: 'Michael Rosenbaum',
    status: 'Živ',
    description: 'Clarkov najbolji prijatelj u ranoj mladosti koji s vremenom postaje njegov najveći neprijatelj. Inteligentan, ambiciozan i opterećen Clarkovim tajnama i podrijetlom te potragom za moći.',
  },
  {
    id: 'lana',
    name: 'Lana Lang',
    species: 'Čovjek',
    alignment: 'Neutralan',
    origin: 'Smallville',
    actor: 'Kristin Kreuk',
    status: 'Živ',
    description: 'Clarkova prva velika ljubav iz srednjoškolskih dana. Njezin je život obilježen tragedijama uzrokovanim meteorskim kišama, a potraga za neovisnošću i sigurnošću često ju je dovodila u sukob s Lexom i Clarkom.',
  },
  {
    id: 'chloe',
    name: 'Chloe Sullivan',
    species: 'Meteor-Infect',
    alignment: 'Heroj',
    origin: 'Smallville',
    actor: 'Allison Mack',
    status: 'Živ',
    description: 'Clarkova odana prijateljica, novinarka školskog lista "The Torch", a kasnije osnivačica baze podataka "Watchtower". Ona prva otkriva Clarkovu tajnu i postaje njegova ključna logistička podrška.',
  },
  {
    id: 'lois',
    name: 'Lois Lane',
    species: 'Čovjek',
    alignment: 'Heroj',
    origin: 'Metropolis',
    actor: 'Erica Durance',
    status: 'Živ',
    description: 'Chloeina rođakinja, odvažna i ambiciozna istraživačka novinarka Daily Planeta. Iako je u početku prkosna prema Clarku, s vremenom postaje njegova najveća ljubav i partnerica.',
  },
  {
    id: 'lionel',
    name: 'Lionel Luthor',
    species: 'Čovjek',
    alignment: 'Zlikovac',
    origin: 'Metropolis',
    actor: 'John Glover',
    status: 'Pokojni',
    description: 'Lexov otac i osnivač LuthorCorpa. Nemilosrdni korporativni moćnik koji je manipulirao svima oko sebe. Kasnije prolazi djelomično iskupljenje pod utjecajem spoznaja o Kryptonu i postaje Jor-Elov izaslanik.',
  },
  {
    id: 'jonathan',
    name: 'Jonathan Kent',
    species: 'Čovjek',
    alignment: 'Heroj',
    origin: 'Smallville',
    actor: 'John Schneider',
    status: 'Pokojni',
    description: 'Clarkov posvojitelj. Častan i radišan poljoprivrednik koji je dao sve od sebe da zaštiti Clarkovu tajnu i usadi mu snažne moralne vrijednosti. Umire od srčanog udara u petoj sezoni.',
  },
  {
    id: 'martha',
    name: 'Martha Kent',
    species: 'Čovjek',
    alignment: 'Heroj',
    origin: 'Smallville',
    actor: 'Annette O\'Toole',
    status: 'Živ',
    description: 'Clarkova posvojiteljica, brižna majka puna ljubavi i mudrosti. Kasnije preuzima ulogu državne senatorice (pod imenom Red Queen) kako bi politički zaštitila superheroje.',
  },
  {
    id: 'pete',
    name: 'Pete Ross',
    species: 'Čovjek',
    alignment: 'Heroj',
    origin: 'Smallville',
    actor: 'Sam Jones III',
    status: 'Živ',
    description: 'Clarkov najbolji prijatelj iz djetinjstva u ranoj fazi serije (sezone 1-3). Prva osoba izvan obitelji kojoj Clark povjerava svoju tajnu. Odlazi iz Smallvillea zbog pritiska čuvanja te tajne.',
  },
  {
    id: 'oliver',
    name: 'Oliver Queen',
    species: 'Čovjek',
    alignment: 'Heroj',
    origin: 'Metropolis',
    actor: 'Justin Hartley',
    status: 'Živ',
    description: 'Milijarder i borac protiv kriminala pod pseudonimom Green Arrow. Osnovao je Justice League i usmjerio Clarka prema globalnijem herojstvu. Oženio se Chloe Sullivan u kasnijim sezonama.',
  },
  {
    id: 'tess',
    name: 'Tess Mercer',
    species: 'Čovjek',
    alignment: 'Neutralan',
    origin: 'Metropolis',
    actor: 'Cassidy Freeman',
    status: 'Pokojni',
    description: 'Lexova izabrana nasljednica na čelu LuthorCorpa i Daily Planeta. Luthorovo izvanbračno dijete. Započinje kao antagonist, no njezino se savezništvo pomiče prema Clarku i radu u Watchtoweru.',
  },
];

export const INITIAL_LINKS: CharacterLink[] = [
  // Clark's family
  {
    source: 'clark',
    target: 'jonathan',
    type: 'Obitelj',
    strength: 5,
    seasons: [1, 2, 3, 4, 5],
    description: 'Roditeljska figura koja je oblikovala Clarkov moralni busen. Jonathan bi dao život za njega.',
  },
  {
    source: 'clark',
    target: 'martha',
    type: 'Obitelj',
    strength: 5,
    seasons: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    description: 'Neprestana podrška i utočište. Martha razumije Clarkovu ranjivost i pruža emocionalnu snagu.',
  },
  {
    source: 'jonathan',
    target: 'martha',
    type: 'Romansa',
    strength: 5,
    seasons: [1, 2, 3, 4, 5],
    description: 'Skladan brak utemeljen na ljubavi, žrtvi i zajedničkom cilju zaštite Clarka.',
  },

  // Clark & Lex
  {
    source: 'clark',
    target: 'lex',
    type: 'Prijateljstvo',
    strength: 4,
    seasons: [1, 2, 3, 4],
    description: 'Bratstvo koje je započelo Clarkovim spašavanjem Lexa iz rijeke. Prekinuto rastućim sumnjama i lažima.',
  },
  {
    source: 'clark',
    target: 'lex',
    type: 'Neprijateljstvo',
    strength: 5,
    seasons: [5, 6, 7, 10],
    description: 'Zakleti neprijatelji. Lexovo razočaranje prerasta u mračnu opsesiju Clarkovim uništenjem.',
  },

  // Clark & Lana
  {
    source: 'clark',
    target: 'lana',
    type: 'Romansa',
    strength: 4,
    seasons: [1, 2, 3, 4, 5, 6, 7, 8],
    description: 'Komplicirana ljubavna veza puna prekida. Sukobili su se zbog Clarkovog skrivanja istine.',
  },

  // Clark & Chloe
  {
    source: 'clark',
    target: 'chloe',
    type: 'Prijateljstvo',
    strength: 5,
    seasons: [1, 2, 3, 4, 5, 6, 7, 8, 9, 10],
    description: 'Najčvršće i najduže prijateljstvo u seriji. Chloe je bila Clarkov mozak i pouzdan zaštitnik tajne.',
  },

  // Clark & Lois
  {
    source: 'clark',
    target: 'lois',
    type: 'Romansa',
    strength: 5,
    seasons: [4, 5, 6, 7, 8, 9, 10],
    description: 'Supružnici srodnih duša. Počelo je zadirkivanjem, preraslo u duboko partnerstvo i sudbonosnu ljubav.',
  },

  // Clark & Pete
  {
    source: 'clark',
    target: 'pete',
    type: 'Prijateljstvo',
    strength: 4,
    seasons: [1, 2, 3],
    description: 'Bliski srednjoškolski prijatelj. Pete je teško podnosio teret tajne pa je napustio grad.',
  },

  // Clark & Oliver
  {
    source: 'clark',
    target: 'oliver',
    type: 'Savez',
    strength: 5,
    seasons: [6, 7, 8, 9, 10],
    description: 'Suosnivači tima superheroja. Oliver gura Clarka da prihvati globalnu ulogu spasitelja.',
  },

  // Lex & Lionel
  {
    source: 'lex',
    target: 'lionel',
    type: 'Rivalstvo',
    strength: 5,
    seasons: [1, 2, 3, 4, 5, 6, 7],
    description: 'Edipovski odnos ljubavi i mržnje. Lionel je odgajao Lexa surovo, što je naposljetku dovelo do tragedije.',
  },

  // Lex & Lana
  {
    source: 'lex',
    target: 'lana',
    type: 'Romansa',
    strength: 3,
    seasons: [5, 6],
    description: 'Manipulativan brak. Lex ju je oženio glumeći zaštitu, a Lana je koristila priliku da ga špijunira.',
  },
  {
    source: 'lex',
    target: 'lana',
    type: 'Rivalstvo',
    strength: 4,
    seasons: [7, 8],
    description: 'Ogorčeni rivali nakon bračnog brodoloma. Lana stvara Isis zakladu kako bi srušila Lexovo carstvo.',
  },

  // Lex & Chloe
  {
    source: 'lex',
    target: 'chloe',
    type: 'Rivalstvo',
    strength: 3,
    seasons: [2, 3, 4, 5, 6, 7],
    description: 'Intelektualna igra mačke i miša. Chloe je istraživala LuthorCorp, a Lex ju je pokušavao potkupiti.',
  },

  // Lionel & Clark
  {
    source: 'lionel',
    target: 'clark',
    type: 'Neprijateljstvo',
    strength: 4,
    seasons: [1, 2, 3, 4],
    description: 'Lionel je sumnjičav prema Clarku i pokušava ga iskoristiti za pristup špiljama i tehnologiji.',
  },
  {
    source: 'lionel',
    target: 'clark',
    type: 'Savez',
    strength: 4,
    seasons: [5, 6, 7],
    description: 'Postaje Jor-Elov posrednik na Zemlji i tajno štiti Clarka od zlokobnih vladinih skupina.',
  },

  // Oliver & Chloe
  {
    source: 'oliver',
    target: 'chloe',
    type: 'Romansa',
    strength: 5,
    seasons: [9, 10],
    description: 'Ljubavnici i borkinja za pravdu. Spontani flert se pretvorio u čvrst, odan i stabilan brak.',
  },

  // Oliver & Lois
  {
    source: 'oliver',
    target: 'lois',
    type: 'Romansa',
    strength: 4,
    seasons: [6, 7],
    description: 'Strastvena veza u Metropolisu. Lois ga napušta jer ne podnosi njegove stalne izostanke (kao Green Arrow).',
  },

  // Tess & Clark
  {
    source: 'tess',
    target: 'clark',
    type: 'Prijateljstvo',
    strength: 3,
    seasons: [8, 9],
    description: 'Počinje sumnjom i pokušajem testiranja Clarka, da bi ga kasnije prepoznala kao Spasitelja.',
  },
  {
    source: 'tess',
    target: 'clark',
    type: 'Savez',
    strength: 5,
    seasons: [10],
    description: 'Potpuna odanost Clarku i vođenje baze Watchtower nakon Chloeine privremene odsutnosti.',
  },

  // Tess & Lex
  {
    source: 'tess',
    target: 'lex',
    type: 'Rivalstvo',
    strength: 4,
    seasons: [8, 10],
    description: 'Tess otkriva da ju je Lex koristio kao objekt presadbe i špijuniranja, te mu naposljetku briše sjećanje.',
  },

  // Jonathan & Lionel
  {
    source: 'jonathan',
    target: 'lionel',
    type: 'Neprijateljstvo',
    strength: 5,
    seasons: [1, 2, 3, 4, 5],
    description: 'Ekstremno neprijateljstvo. Jonathan prezire obitelj Luthor i njihove nemoralne korporativne radnje.',
  },

  // Chloe & Lois
  {
    source: 'chloe',
    target: 'lois',
    type: 'Obitelj',
    strength: 5,
    seasons: [4, 5, 6, 7, 8, 9, 10],
    description: 'Sestrinska povezanost rođakinja. Dijele smisao za humor, strast prema novinarstvu i zaštitu heroja.',
  }
];
