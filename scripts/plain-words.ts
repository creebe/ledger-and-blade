// The plain-words list: terms the owner decided against in player-facing text
// (docs/plan/DECISIONS.md, docs/STORY.md §2 "Plain names") and British
// spellings. scripts/style-lint.ts fails `npm run check` on any of them;
// tests/plain-words.test.ts keeps the patterns honest. Add a term here with the
// word to use instead, and a test case.
/** Decided terms (docs/plan/DECISIONS.md, docs/STORY.md §2 "Plain names") and American spelling. */
export const BANNED: { id: string; re: RegExp; use: string }[] = [
  { id: 'crowns', re: /\bcrowns?\b|◉/, use: 'silver ("200 silver"). "the Crown" (capital C) is the government and stays.' },
  { id: 'crown-penny', re: /\bCrown Penny\b/, use: "the Crown's coins, or the silver penny" },
  { id: 'weighhouse', re: /\bWeighhouse\b/, use: 'the lender' },
  { id: 'exchequer', re: /\bExchequer\b/, use: 'the Treasury' },
  { id: 'charter', re: /\b[Cc]harter(?:ed|s)?\b/, use: 'guild license (licensed). The law is the Reagents Act.' },
  { id: 'arrears', re: /\b[Aa]rrears\b/, use: 'late payments' },
  { id: 'quarter-day', re: /\b[Qq]uarter[- ]?[Dd]ays?\b|\b[Pp]aydays?\b/, use: "the Crown's payment day" },
  { id: 'kell', re: /\bthe Kell\b(?! [Mm]ines)/, use: 'the Kell mines' },
  { id: 'guild-treasury', re: /\b(?:guild's|your|our|the guild) treasury\b/, use: 'your silver (the Treasury is the Crown office)' },
  { id: 'callings', re: /\bCallings?\b/, use: 'Professions' },
  { id: 'ward', re: /\b[Ww]ard(?:s|ed|ing|stones?)?\b/, use: 'protected, guarded or protective spells (playtest note 38). A hospital ward is the fever beds.' },
  {
    id: 'british-spelling',
    re: /\b\w*(?:colour|honour|armour|harbour|favour|labour|neighbour|rumour|vapour|odour|valour|splendour|behaviour)\w*|\b(?:centres?|defences?|offences?|licences?|licenced|travell(?:ed|ing|ers?)|cancell(?:ed|ing)|jewellery|draughts?|greys?|grey(?:ed|ing|ish)|catalogue[sd]?|ploughs?|kerbs?|cheques?|metres?|litres?|theatres?|programmes?|sceptic\w*|tyres?|storeys?|moulds?|mouldy|smoulder\w*|whilst|amongst|learnt|spelt|dreamt|gaols?|(?:real|organ|recogn|apolog|critic|emphas|special|minim|maxim|categor|memor|summar|util|author|prior|symbol|sympath|agon|patron|civil|theor|fertil|steril|stabil|mobil|neutral|central|formal|normal|legal|equal|final|scrutin|harmon|jeopard)is(?:e|ed|es|ing|ation))\b/i,
    use: 'American spelling (color, harbor, armor, gray, draft, license, traveled, -ize)',
  },
];
