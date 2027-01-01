import type { GrammarPoint } from '../types';

export const igGrammar: GrammarPoint[] = [
  {
    id: 'ig-g-pronouns',
    title: 'Pronouns — m, ị/i, ọ/o, anyị, unu, ha',
    level: 1,
    pattern: 'm (I) · ị/i (you) · ọ/o (he/she/it) · anyị (we) · unu (you all) · ha (they)',
    explanation:
      'Igbo has one word for he, she and it: ọ (or o). "You" and "he/she" each have two spellings that change to match the vowels of the verb (ị/ọ before a, ị, ọ, ụ; i/o before e, i, o, u). After a noun, the same short words mean "my, your, our…", and mụ / gị / ya are the stressed forms ("me", "you", "him/her").',
    examples: [
      { text: 'Ọ dị mma.', meaning: "It's good. / She's fine." },
      { text: 'O nwere nkịta.', meaning: 'She/He has a dog. (o matches the e in nwere)' },
      { text: 'Anyị na-aga ahịa.', meaning: 'We are going to the market.' },
      { text: 'Ha dị mma.', meaning: 'They are fine.' },
    ],
  },
  {
    id: 'ig-g-bu',
    title: 'bụ — "is" between two nouns',
    level: 1,
    pattern: 'X bụ Y',
    explanation:
      'Use bụ to say that one thing IS another: a name, a job, a person. It does not change for I / you / they. For "is not", use bụghị.',
    examples: [
      { text: 'Aha m bụ Ada.', meaning: 'My name is Ada.' },
      { text: 'Nke a bụ nwanne m.', meaning: 'This is my sibling.' },
      { text: 'Ọ bụghị nke m.', meaning: "It isn't mine." },
    ],
  },
  {
    id: 'ig-g-possession',
    title: 'Possession — aha m, nne gị, ụlọ anyị',
    level: 1,
    pattern: 'thing + owner',
    explanation:
      'Put the owner after the thing: "name my", "mother your". In speech the two run together, so "aha m" sounds like "aham". To say "mine" on its own, use nke m (the one of me).',
    examples: [
      { text: 'aha m', meaning: 'my name' },
      { text: 'nne gị', meaning: 'your mother' },
      { text: 'ụlọ anyị', meaning: 'our house' },
      { text: 'Nke a bụ nke m.', meaning: 'This one is mine.' },
    ],
  },
  {
    id: 'ig-g-vowel-harmony',
    title: 'Vowel harmony — two teams of vowels',
    level: 2,
    pattern: 'Team 1: i e o u · Team 2: ị a ọ ụ',
    explanation:
      'Igbo vowels come in two teams, and the small words and prefixes next to a verb pick the team that matches it. The dotted vowels ị ọ ụ are said with a more open, relaxed mouth than i o u. Hearing which team a word belongs to helps you catch whether it is ọ or o, ị or i.',
    examples: [
      { text: 'Ọ dị mma.', meaning: 'It is good. (ọ goes with dị)' },
      { text: 'O riri nri.', meaning: 'She/He ate food. (o goes with riri)' },
      { text: 'Achọrọ m.', meaning: 'I want. (a- goes with chọ)' },
      { text: 'Enwere m.', meaning: 'I have. (e- goes with nwe)' },
    ],
  },
  {
    id: 'ig-g-tones',
    title: 'Tones — the same letters, different words',
    level: 1,
    pattern: 'high (á or unmarked) · low (à) · downstep',
    explanation:
      'Every Igbo syllable has a high or low pitch, and pitch can change the meaning. Everyday writing leaves tones out, so you learn them by ear. A "downstep" is a high tone said a little lower than the high before it.',
    examples: [
      { text: 'àkwà', meaning: 'bed (low-low)' },
      { text: 'ákwà', meaning: 'cloth (high-low)' },
      { text: 'àkwá', meaning: 'egg (low-high)' },
      { text: 'ákwá', meaning: 'crying (high-high)' },
    ],
  },
  {
    id: 'ig-g-na-progressive',
    title: 'na- — "is …ing" (now or usually)',
    level: 2,
    pattern: 'subject + na- + vowel + verb',
    explanation:
      'Put na- before the verb (with a matching vowel in front of it) to say something is happening now or happens regularly. Another common form puts the pronoun after: Ana m eri = I am eating.',
    examples: [
      { text: 'M na-eri nri.', meaning: 'I am eating (food).' },
      { text: 'Ọ na-aga ahịa.', meaning: 'She/He is going to the market.' },
      { text: 'Ana m amụ Igbo.', meaning: 'I am learning Igbo.' },
    ],
  },
  {
    id: 'ig-g-ga-future',
    title: 'ga- — "will"',
    level: 3,
    pattern: 'subject + ga- + vowel + verb',
    explanation:
      'Put ga- before the verb to talk about the future. Like na-, it brings a vowel onto the front of the verb: ga-eri (will eat), ga-aga (will go).',
    examples: [
      { text: 'M ga-eje ahịa echi.', meaning: 'I will go to the market tomorrow.' },
      { text: 'Anyị ga-eri ji.', meaning: 'We will eat yam.' },
      { text: 'Ọ ga-adị mma.', meaning: 'It will be fine.' },
    ],
  },
  {
    id: 'ig-g-past',
    title: 'Past — the -rV ending',
    level: 3,
    pattern: 'verb + r + copy of its last vowel',
    explanation:
      'For a finished action, add r plus a copy of the verb\'s vowel: ri → riri, hụ → hụrụ, bịa → bịara, ga → gara. For "has already…", use -la / -le: Ọ bịala (she/he has come).',
    examples: [
      { text: 'O riri nri.', meaning: 'She/He ate food.' },
      { text: 'M hụrụ ya.', meaning: 'I saw her/him.' },
      { text: 'Ọ gara ahịa.', meaning: 'She/He went to the market.' },
    ],
  },
  {
    id: 'ig-g-negation',
    title: 'Not — a-/e- … -ghị',
    level: 2,
    pattern: 'a-/e- + verb + -ghị (+ m)',
    explanation:
      'To say "not", put a- or e- in front of the verb and -ghị on the end. With "I", the m comes after: Amaghị m (I don\'t know). For "not …ing", use anaghị.',
    examples: [
      { text: 'Amaghị m.', meaning: "I don't know." },
      { text: 'Ọ dịghị mma.', meaning: "It's not good." },
      { text: 'Enweghị m ego.', meaning: "I don't have money." },
      { text: 'Anaghị m eri anụ.', meaning: "I don't eat meat." },
    ],
  },
  {
    id: 'ig-g-questions',
    title: 'Question words',
    level: 2,
    pattern: 'kedu (how) · gịnị (what) · ebee (where) · onye (who) · ole (how many) · olee (which) · maka gịnị (why)',
    explanation:
      'Question words usually come first, often followed by ka (roughly "that"). Yes/no questions can be a normal sentence said with a questioning voice.',
    examples: [
      { text: 'Gịnị bụ aha gị?', meaning: 'What is your name?' },
      { text: 'Ebee ka ahịa dị?', meaning: 'Where is the market?' },
      { text: 'Ole ka ọ bụ?', meaning: 'How much is it?' },
      { text: 'Onye ka ọ bụ?', meaning: 'Who is it?' },
    ],
  },
  {
    id: 'ig-g-imperative',
    title: 'Commands — Bịa! Rie nri! Agala!',
    level: 2,
    pattern: 'verb (+ vowel ending) · don\'t: a-/e- + verb + -la · let\'s: ka anyị + verb',
    explanation:
      'The command form is the plain verb, often with a vowel added (ri → rie, ṅụ → ṅụọ). For "don\'t", put a- or e- in front and -la on the end. Ka means "let": Ka anyị gaa = let\'s go.',
    examples: [
      { text: 'Bịa rie nri.', meaning: 'Come and eat.' },
      { text: 'Agala!', meaning: "Don't go!" },
      { text: 'Atụla ụjọ.', meaning: "Don't be afraid." },
      { text: 'Ka anyị gaa.', meaning: "Let's go." },
    ],
  },
  {
    id: 'ig-g-nwere',
    title: 'nwere — "have"',
    level: 3,
    pattern: 'Enwere m … / O nwere … · not: Enweghị m …',
    explanation:
      'Nwere means have. With "I" it is usually Enwere m (I have) and Enweghị m (I don\'t have). With other people, the pronoun comes first.',
    examples: [
      { text: 'Enwere m ụmụnne atọ.', meaning: 'I have three siblings.' },
      { text: 'I nwere ose?', meaning: 'Do you have pepper?' },
      { text: 'Enweghị m ego.', meaning: "I don't have money." },
    ],
  },
  {
    id: 'ig-g-di-no',
    title: 'dị and nọ — how and where things are',
    level: 3,
    pattern: 'X dị + state/place · person nọ + place',
    explanation:
      'Use dị for how something is (good, near, expensive) or where a thing is. For where a person is, Igbo often uses nọ. Neither one is used between two nouns — that job belongs to bụ.',
    examples: [
      { text: 'Ọ dị nso.', meaning: "It's near." },
      { text: 'Ebee ka ụka dị?', meaning: 'Where is the church?' },
      { text: "Nne m nọ n'ụlọ.", meaning: 'My mother is at home.' },
    ],
  },
  {
    id: 'ig-g-na-and',
    title: "na and n' — \"and\", \"in / at\"",
    level: 2,
    pattern: "X na Y (X and Y) · na / n' + place (in, at)",
    explanation:
      "The little word na joins nouns (ji na ofe = yam and soup) and also means in, at or to. Before a vowel it often shrinks to n', so na ụlọ becomes n'ụlọ. Before a name it usually stays whole: M bi na Enugu. Don't mix it up with na- glued to a verb, which means \"is …ing\".",
    examples: [
      { text: 'ji na ofe', meaning: 'yam and soup' },
      { text: 'M bi na Enugu.', meaning: 'I live in Enugu.' },
      { text: "Ọ nọ n'ụlọ.", meaning: 'She/He is at home.' },
    ],
  },
  {
    id: 'ig-g-numbers',
    title: 'Counting — ji abụọ, otu oroma',
    level: 1,
    pattern: 'noun + number (but otu + noun)',
    explanation:
      'Numbers usually come after the noun, and nouns have no plural ending: ji abụọ = two yams. Otu (one) comes before the noun. Above ten, add with na: iri na otu = 11; iri abụọ = 20.',
    examples: [
      { text: 'otu oroma', meaning: 'one orange' },
      { text: 'ji abụọ', meaning: 'two yams' },
      { text: 'ụmụnne atọ', meaning: 'three siblings' },
      { text: 'iri na ise', meaning: 'fifteen' },
    ],
  },
  {
    id: 'ig-g-plurals',
    title: 'Plurals — ụmụ and ndị',
    level: 4,
    pattern: 'ụmụ + child/young · ndị + people',
    explanation:
      'Most nouns stay the same in the plural; a number or the context shows how many. For groups of children or young people use ụmụ; for groups of people use ndị.',
    examples: [
      { text: 'ụmụaka', meaning: 'children' },
      { text: 'ụmụnne', meaning: 'siblings / relatives' },
      { text: 'ndị Igbo', meaning: 'Igbo people' },
    ],
  },
];
