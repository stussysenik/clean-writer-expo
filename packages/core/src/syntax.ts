/**
 * Word-class analysis.
 *
 * The web app runs `compromise` in a Web Worker. A phone has no worker and
 * must not ship a 200 KB tagger into the input path, so the port keeps the
 * same *surface* — twelve categories, unique lowercase tokens, O(1) lookup —
 * over a deterministic lexicon + suffix classifier. It is fast enough to run
 * on every debounced keystroke, pure, and unit-tested; the source's behavior
 * stays recognizable without pretending to be a statistical tagger.
 */

import { SYNTAX_KEYS, type SyntaxColorKey } from "./theme";

export type SyntaxType = SyntaxColorKey;

export type SyntaxCategory = {
  key: keyof SyntaxAnalysis;
  type: SyntaxType;
  label: string;
  short: string;
};

export type SyntaxAnalysis = {
  nouns: string[];
  pronouns: string[];
  verbs: string[];
  adjectives: string[];
  adverbs: string[];
  prepositions: string[];
  conjunctions: string[];
  articles: string[];
  interjections: string[];
  urls: string[];
  numbers: string[];
  hashtags: string[];
};

export type SyntaxSets = Record<keyof SyntaxAnalysis, Set<string>>;

export type HighlightConfig = Record<keyof SyntaxAnalysis, boolean>;

export const SYNTAX_CATEGORIES: SyntaxCategory[] = [
  { key: "nouns", type: "noun", label: "Nouns", short: "Noun" },
  { key: "pronouns", type: "pronoun", label: "Pronouns", short: "Pron" },
  { key: "verbs", type: "verb", label: "Verbs", short: "Verb" },
  { key: "adjectives", type: "adjective", label: "Adjectives", short: "Adj" },
  { key: "adverbs", type: "adverb", label: "Adverbs", short: "Adv" },
  { key: "prepositions", type: "preposition", label: "Prepositions", short: "Prep" },
  { key: "conjunctions", type: "conjunction", label: "Conjunctions", short: "Conj" },
  { key: "articles", type: "article", label: "Articles", short: "Art" },
  { key: "interjections", type: "interjection", label: "Interjections", short: "Intj" },
  { key: "urls", type: "url", label: "URLs", short: "URL" },
  { key: "numbers", type: "number", label: "Numbers", short: "Num" },
  { key: "hashtags", type: "hashtag", label: "Hashtags", short: "Tag" },
];

export function emptyAnalysis(): SyntaxAnalysis {
  return {
    nouns: [],
    pronouns: [],
    verbs: [],
    adjectives: [],
    adverbs: [],
    prepositions: [],
    conjunctions: [],
    articles: [],
    interjections: [],
    urls: [],
    numbers: [],
    hashtags: [],
  };
}

export const DEFAULT_HIGHLIGHT_CONFIG: HighlightConfig = {
  nouns: true,
  pronouns: true,
  verbs: true,
  adjectives: true,
  adverbs: true,
  prepositions: true,
  conjunctions: true,
  articles: true,
  interjections: true,
  urls: true,
  numbers: true,
  hashtags: true,
};

export function toSyntaxSets(analysis: SyntaxAnalysis): SyntaxSets {
  return {
    nouns: new Set(analysis.nouns),
    pronouns: new Set(analysis.pronouns),
    verbs: new Set(analysis.verbs),
    adjectives: new Set(analysis.adjectives),
    adverbs: new Set(analysis.adverbs),
    prepositions: new Set(analysis.prepositions),
    conjunctions: new Set(analysis.conjunctions),
    articles: new Set(analysis.articles),
    interjections: new Set(analysis.interjections),
    urls: new Set(analysis.urls),
    numbers: new Set(analysis.numbers),
    hashtags: new Set(analysis.hashtags),
  };
}

/** Category key for a highlighted word type, e.g. "noun" → "nouns". */
export function categoryKeyFor(type: SyntaxType): keyof SyntaxAnalysis {
  return `${type}s` as keyof SyntaxAnalysis;
}

const set = (words: string) => new Set(words.split(/\s+/).filter(Boolean));

const ARTICLES = set("a an the");

const PRONOUNS = set(`
  i me my mine myself you your yours yourself yourselves he him his himself
  she her hers herself it its itself we us our ours ourselves they them their
  theirs themselves this that these those who whom whose which what whatever
  whoever something anything nothing everything someone anyone everyone nobody
  somebody anybody everybody each either neither one oneself all both few many
  most several some any none another such
`);

const PREPOSITIONS = set(`
  about above across after against along alongside amid among around as at
  before behind below beneath beside besides between beyond by despite down
  during except for from in inside into like near of off on onto opposite out
  outside over past per since through throughout to toward towards under
  underneath unlike until up upon via with within without
`);

const CONJUNCTIONS = set(`
  and but or nor so yet because although though while whereas if unless than
  whether once whenever wherever until since lest
`);

const INTERJECTIONS = set(`
  ah aha alas bravo cheers ha hello hey hi hmm huh oh okay ok oops ouch please
  thanks thank wow whoa yay yes no uh um er eh hooray
`);

const ADVERBS = set(`
  not very really just also too only even never always often sometimes soon
  now then here there again still already almost perhaps maybe quite rather
  somewhat well thus hence therefore however moreover furthermore otherwise
  instead anyway indeed actually literally simply finally suddenly quickly
  slowly carefully quietly loudly softly gently barely hardly nearly scarcely
  together apart away back forth ahead behind upstairs downstairs today
  tomorrow yesterday always once twice ever forth
`);

/** -ly words that are adjectives, not adverbs. */
const LY_ADJECTIVES = set(`
  friendly lovely lonely silly holy ugly early daily weekly monthly yearly
  likely lively deadly elderly costly curly burly jolly kindly orderly
`);

/** Adverbs of manner end here; base adjectives that are common nouns stay put. */
const LY_NOUNS = set(`
  family apply reply supply rely ally bully fly july italy belly jelly rally
  tally folly holly lily molly polly
`);

const VERBS = set(`
  am is are was were be been being have has had having do does did done doing
  will would shall should can could may might must ought
  say says said saying go goes went gone going come comes came coming get gets
  got gotten getting make makes made making know knows knew known knowing think
  thinks thought thinking take takes took taken taking see sees saw seen seeing
  want wants wanted wanting use uses used using find finds found finding give
  gives gave given giving tell tells told telling work works worked working
  call calls called calling try tries tried trying ask asks asked asking need
  needs needed needing feel feels felt feeling become becomes became becoming
  leave leaves left leaving put puts putting mean means meant meaning keep
  keeps kept keeping let lets letting begin begins began begun beginning seem
  seems seemed seeming help helps helped helping show shows showed shown showing
  hear hears heard hearing play plays played playing run runs ran running move
  moves moved moving live lives lived living believe believes believed
  believing hold holds held holding bring brings brought bringing happen
  happens happened happening write writes wrote written writing provide
  provides provided providing sit sits sat sitting stand stands stood standing
  lose loses lost losing pay pays paid paying meet meets met meeting include
  includes included including continue continues continued continuing set sets
  learn learns learned learnt learning change changes changed changing lead
  leads led leading understand understands understood understanding watch
  watches watched watching follow follows followed following stop stops stopped
  stopping create creates created creating speak speaks spoke spoken speaking
  read reads reading allow allows allowed allowing add adds added adding spend
  spends spent spending grow grows grew grown growing open opens opened opening
  walk walks walked walking win wins won winning offer offers offered offering
  remember remembers remembered remembering love loves loved loving consider
  considers considered considering appear appears appeared appearing buy buys
  bought buying wait waits waited waiting serve serves served serving die dies
  died dying send sends sent sending expect expects expected expecting build
  builds built stay stays stayed staying fall falls fell fallen
  falling cut cuts cutting reach reaches reached reaching kill kills killed
  killing remain remains remained remaining turn turns turned turning start
  starts started starting might show keep seem look looks looked looking
  write wrote sits spoke eaten eat eats ate eating drink drinks drank drunk
  sleep sleeps slept sleeping wake wakes woke woken waking laugh laughs laughed
  smiling smile smiles smiled crying cry cries cried carry carries carried
  become feels watch listen listens listened listening talk talks talked talking
  thank thanks thanked arrive arrives arrived arriving return returns returned
  returned pass passes passed passing sell sells sold selling decide decides
  decided deciding hope hopes hoped hoping explain explains explained
  explaining wonder wonders wondered wondering imagine imagines imagined
  imagining choose chooses chose chosen choosing drive drives drove driven
  driving fly flies flew flown flying forget forgets forgot forgotten
  forgetting promise promises promised promising answer answers answered
  answering enter enters entered entering practice practices practiced
  practicing finish finishes finished finishing prepare prepares prepared
  preparing notice notices noticed noticing visit visits visited visiting
  marry marries married marrying ring rings rang rung ringing wear wears wore
  worn wearing throw throws threw thrown throwing catch catches caught
  catching fight fights fought fighting teach teaches taught teaching
  learn learnt send spent build built break breaks broke broken breaking
  hold held keep kept draw draws drew drawn drawing ride rides rode ridden
  riding swim swims swam swum swimming sing sings sang sung singing
`);

const ADJECTIVES = set(`
  good bad new old great little big large small long short high low right left
  young early late few many much more most other such same different important
  possible free full real sure clear strong hard easy beautiful happy sad warm
  cold dark light quiet loud soft fast slow first last next own whole white
  black red blue green yellow orange purple brown grey gray pink deep shallow
  bright dull rough smooth heavy thin thick wide narrow rich poor safe dangerous
  simple complex true false common rare fresh dry wet clean dirty empty open
  closed alive dead busy calm wild brave afraid angry glad kind mean nice polite
  rude smart stupid funny serious honest fair unfair perfect terrible wonderful
  amazing awful best better worse worst fine fine lovely silly
`);

const VERB_ING_NOUNS = set(`
  morning evening something anything nothing everything thing building wedding
  ceiling feeling meeting beginning ending painting drawing writing reading
  meaning being having doing going coming getting making taking seeing
  spring string wing ring king sing bring thing
`);

const VERB_ED_NOUNS = set(`
  red bed shed seed need feed speed creed greed breed weed deed hundred sacred
  wicked naked rugged kindred hatred bread head dead lead read instead
`);

const ADJECTIVE_Y_NOUNS = set(`
  day way key boy toy joy guy buy pay say may stay play fly try cry dry sky spy
  deny reply apply supply rely body study city story party family company
  country money honey valley monkey donkey turkey journey library memory
  history mystery victory philosophy poetry energy strategy sympathy empathy
  honesty beauty duty pity quality quantity safety privacy poverty luxury
  injury factory industry machinery grocery bakery delivery discovery recovery
  jewelry summary diary salary area idea media data extra opera umbrella pizza
  sofa villa gorilla banana
`);

const ADJECTIVE_SUFFIXES = [
  "ous",
  "ful",
  "less",
  "able",
  "ible",
  "ive",
  "al",
  "ic",
  "ish",
  "ary",
  "ant",
  "ent",
  "some",
] as const;

/** Normalize for lookup: lowercase, straight apostrophes, trim punctuation. */
export function normalizeToken(token: string): string {
  const normalized = token.toLowerCase().trim().replace(/[’‘]/g, "'");
  if (!normalized) return "";
  return normalized.replace(/^[^\p{L}\p{N}%#]+|[^\p{L}\p{N}%#]+$/gu, "");
}

/**
 * Classify one alphabetic token. Falls back to noun, which is what the web
 * app's tagger does for most content words and what makes the page read as
 * "dense editorial syntax" rather than a sparse highlight.
 */
export function classifyWord(raw: string): SyntaxType | null {
  const word = normalizeToken(raw);
  if (!word || !/[\p{L}]/u.test(word)) return null;

  if (ARTICLES.has(word)) return "article";
  if (PRONOUNS.has(word)) return "pronoun";
  if (PREPOSITIONS.has(word)) return "preposition";
  if (CONJUNCTIONS.has(word)) return "conjunction";
  if (INTERJECTIONS.has(word)) return "interjection";
  if (ADVERBS.has(word)) return "adverb";
  if (VERBS.has(word)) return "verb";
  if (ADJECTIVES.has(word)) return "adjective";

  if (word.endsWith("ly")) {
    if (LY_ADJECTIVES.has(word)) return "adjective";
    if (!LY_NOUNS.has(word) && word.length > 3) return "adverb";
  }

  if (word.endsWith("ing") && word.length > 5 && !VERB_ING_NOUNS.has(word)) {
    return "verb";
  }

  if (word.endsWith("ed") && word.length > 4 && !VERB_ED_NOUNS.has(word)) {
    return "verb";
  }

  for (const suffix of ADJECTIVE_SUFFIXES) {
    if (word.endsWith(suffix) && word.length > suffix.length + 2) {
      return "adjective";
    }
  }

  if (word.endsWith("y") && word.length > 3 && !ADJECTIVE_Y_NOUNS.has(word)) {
    return "adjective";
  }

  return "noun";
}

export type TextToken = {
  text: string;
  start: number;
  end: number;
  type: SyntaxType | null;
};

const DOMAIN_TLDS = "com|org|net|io|dev|co|app|ai|edu|gov|me|info|biz|us|uk|ca";
const NUMBER_SUFFIXES = "px|em|rem|vh|vw|pt|kg|lb|mi|km|ft|in|cm|mm|m|s|ms|hz|gb|mb|kb|tb";

const TOKEN_PATTERN = new RegExp(
  [
    "https?:\\/\\/\\S+",
    "www\\.\\S+",
    `(?:[a-zA-Z0-9-]+\\.)+(?:${DOMAIN_TLDS})(?:\\/\\S*)?`,
    "#[\\p{L}\\p{M}\\p{N}_-]+",
    `\\b\\d+(?:[.,]\\d+)*(?:%|${NUMBER_SUFFIXES})?\\b`,
    "[\\p{L}\\p{M}]+(?:['’\\-][\\p{L}\\p{M}]+)*",
  ].join("|"),
  "gu",
);

function typeForMatch(text: string): SyntaxType | null {
  if (
    /^(?:https?:\/\/|www\.)/i.test(text) ||
    new RegExp(`\\.(?:${DOMAIN_TLDS})$`, "i").test(text)
  ) {
    return "url";
  }
  if (text.startsWith("#")) return "hashtag";
  if (/^\d/.test(text)) return "number";
  return classifyWord(text);
}

/** Split text into typed tokens; gaps between tokens are plain text. */
export function tokenize(text: string): TextToken[] {
  const tokens: TextToken[] = [];
  if (!text) return tokens;

  for (const match of text.matchAll(TOKEN_PATTERN)) {
    const value = match[0];
    const start = match.index ?? 0;
    tokens.push({ text: value, start, end: start + value.length, type: typeForMatch(value) });
  }

  return tokens;
}

/** Unique lowercase tokens per category, in document order. */
export function analyze(text: string): SyntaxAnalysis {
  const analysis = emptyAnalysis();
  if (!text.trim()) return analysis;

  const seen = {} as Record<keyof SyntaxAnalysis, Set<string>>;
  for (const category of SYNTAX_CATEGORIES) {
    seen[category.key] = new Set<string>();
  }

  for (const token of tokenize(text)) {
    if (!token.type) continue;
    const key = categoryKeyFor(token.type);
    const normalized = normalizeToken(token.text);
    if (!normalized || seen[key].has(normalized)) continue;
    seen[key].add(normalized);
    analysis[key].push(normalized);
  }

  return analysis;
}

/** Occurrence counts for a category — used by the receipt and the panel. */
export function countTypeOccurrences(tokens: TextToken[], category: keyof SyntaxAnalysis): number {
  const wanted = SYNTAX_KEYS.find((type) => categoryKeyFor(type) === category);
  if (!wanted) return 0;
  let count = 0;
  for (const token of tokens) {
    if (token.type === wanted) count += 1;
  }
  return count;
}

/**
 * Effective highlight config: solo mode narrows every other category off,
 * exactly like the web app's solo preview.
 */
export function withSolo(
  config: HighlightConfig,
  solo: keyof HighlightConfig | null,
): HighlightConfig {
  if (!solo) return config;
  const next = { ...DEFAULT_HIGHLIGHT_CONFIG };
  for (const key of Object.keys(next) as (keyof HighlightConfig)[]) {
    next[key] = key === solo;
  }
  return next;
}
