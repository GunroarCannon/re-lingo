import type { Story } from '../types';

export const igStories: Story[] = [
  // ---------- Level 1: only words and phrases taught in units 1 to 3 ----------
  {
    id: 'ig-s-hello',
    title: 'Nnọọ!',
    titleEn: 'Hello!',
    level: 1,
    cover: '👋🏾',
    pages: [
      {
        scene: ['👧🏾', '👋🏾', '👦🏾'],
        bg: 'day',
        text: 'Nnọọ!',
        meaning: 'Ada: Hello!',
        gloss: [{ w: 'Nnọọ', m: 'hello / welcome' }],
      },
      {
        scene: ['👦🏾', '💬'],
        bg: 'day',
        text: 'Nnọọ. Kedu ka ị mere?',
        meaning: 'Obi: Hello. How are you?',
        gloss: [
          { w: 'kedu', m: 'how' },
          { w: 'ị mere', m: 'you are doing' },
        ],
      },
      {
        scene: ['👧🏾', '😊'],
        bg: 'day',
        text: 'Ọ dị mma, daalụ.',
        meaning: "Ada: I'm fine, thank you.",
        gloss: [
          { w: 'Ọ dị mma', m: "it's good / I'm fine" },
          { w: 'daalụ', m: 'thank you' },
        ],
      },
      {
        scene: ['⚽', '👦🏾'],
        bg: 'nature',
        text: 'Otu, abụọ, atọ!',
        meaning: 'Obi: One, two, three!',
        gloss: [
          { w: 'otu', m: 'one' },
          { w: 'abụọ', m: 'two' },
          { w: 'atọ', m: 'three' },
        ],
      },
      {
        scene: ['⚽', '👧🏾'],
        bg: 'nature',
        text: 'Anọ, ise!',
        meaning: 'Ada: Four, five!',
        gloss: [
          { w: 'anọ', m: 'four' },
          { w: 'ise', m: 'five' },
        ],
      },
      {
        scene: ['👧🏾', '👋🏾', '👦🏾'],
        bg: 'day',
        text: 'Daalụ nke ukwuu. Ka ọ dị!',
        meaning: 'Thank you very much. Bye!',
        gloss: [
          { w: 'nke ukwuu', m: 'very much' },
          { w: 'Ka ọ dị', m: 'goodbye' },
        ],
      },
    ],
    questions: [
      { q: 'What does Obi ask?', options: ['What is your name?', 'How are you?', 'Where are you from?'], answer: 1 },
      { q: 'How is Ada?', options: ['She is fine', 'She is tired', 'She is hungry'], answer: 0 },
      { q: 'How far do they count?', options: ['Three', 'Five', 'Ten'], answer: 1 },
    ],
  },
  {
    id: 'ig-s-day',
    title: 'Ụtụtụ ruo abalị',
    titleEn: 'From morning to night',
    level: 2,
    cover: '🌅',
    pages: [
      {
        scene: ['🌅', '👧🏾', '👩🏾'],
        bg: 'day',
        text: 'Ụtụtụ ọma, nne!',
        meaning: 'Ada: Good morning, Mum!',
        gloss: [
          { w: 'ụtụtụ', m: 'morning' },
          { w: 'ọma', m: 'good' },
          { w: 'nne', m: 'mother' },
        ],
      },
      {
        scene: ['👩🏾', '😊'],
        bg: 'home',
        text: 'Ị bọọla chi?',
        meaning: 'Mum: Did you wake well?',
        gloss: [{ w: 'Ị bọọla chi', m: 'good morning (did you wake well?)' }],
      },
      {
        scene: ['👧🏾'],
        bg: 'home',
        text: 'Ee. Gị kwanụ?',
        meaning: 'Ada: Yes. And you?',
        gloss: [
          { w: 'ee', m: 'yes' },
          { w: 'Gị kwanụ', m: 'and you?' },
        ],
      },
      {
        scene: ['☀️', '👨🏾', '👧🏾'],
        bg: 'day',
        text: 'Ehihie ọma, nna. Nnọọ, bịa!',
        meaning: 'Ada: Good afternoon, Dad. Welcome, come in!',
        gloss: [
          { w: 'ehihie', m: 'afternoon' },
          { w: 'nna', m: 'father' },
          { w: 'bịa', m: 'come' },
        ],
      },
      {
        scene: ['🌇', '👵🏾', '👧🏾'],
        bg: 'day',
        text: 'Mgbede ọma. Kedu ka ị mere taa?',
        meaning: 'Ada: Good evening. How are you today?',
        gloss: [
          { w: 'mgbede', m: 'evening' },
          { w: 'taa', m: 'today' },
        ],
      },
      {
        scene: ['🌙', '👧🏾', '🛏️'],
        bg: 'night',
        text: 'Ka chi foo. Ka emesịa!',
        meaning: 'Good night. See you later!',
        gloss: [
          { w: 'Ka chi foo', m: 'good night' },
          { w: 'Ka emesịa', m: 'see you later' },
        ],
      },
    ],
    questions: [
      { q: 'Who does Ada greet in the morning?', options: ['Her father', 'Her mother', 'Her friend'], answer: 1 },
      { q: 'What does "Gị kwanụ?" mean?', options: ['And you?', 'Come in!', 'Good night'], answer: 0 },
      { q: 'What does Ada say at night?', options: ['Ụtụtụ ọma', 'Ehihie ọma', 'Ka chi foo'], answer: 2 },
    ],
  },
  {
    id: 'ig-s-count',
    title: 'Ka anyị gụọ n\'ahịa',
    titleEn: "Let's count at the market",
    level: 3,
    cover: '🔢',
    pages: [
      {
        scene: ['👩🏾', '🧺'],
        bg: 'market',
        text: "Mama Nkechi na-ere nri n'ahịa.",
        meaning: 'Mama Nkechi sells food at the market.',
        gloss: [
          { w: 'na-ere', m: 'is selling' },
          { w: 'nri', m: 'food' },
          { w: "n'ahịa", m: 'at the market' },
        ],
      },
      {
        scene: ['🍊'],
        bg: 'market',
        text: 'Otu oroma.',
        meaning: 'One orange.',
        gloss: [
          { w: 'otu', m: 'one' },
          { w: 'oroma', m: 'orange' },
        ],
      },
      {
        scene: ['🍌', '🍌'],
        bg: 'market',
        text: 'Unere abụọ.',
        meaning: 'Two bananas.',
        gloss: [
          { w: 'unere', m: 'banana' },
          { w: 'abụọ', m: 'two' },
        ],
      },
      {
        scene: ['🍅', '🍅', '🍅'],
        bg: 'market',
        text: 'Tomato atọ.',
        meaning: 'Three tomatoes.',
        gloss: [{ w: 'atọ', m: 'three' }],
      },
      {
        scene: ['🍠', '🍠', '🍠', '🍠'],
        bg: 'market',
        text: 'Ji anọ.',
        meaning: 'Four yams.',
        gloss: [
          { w: 'ji', m: 'yam' },
          { w: 'anọ', m: 'four' },
        ],
      },
      {
        scene: ['🐟', '🖐🏾'],
        bg: 'market',
        text: 'Azụ ise.',
        meaning: 'Five fish.',
        gloss: [
          { w: 'azụ', m: 'fish' },
          { w: 'ise', m: 'five' },
        ],
      },
      {
        scene: ['🥚', '🔟'],
        bg: 'market',
        text: 'Akwa iri.',
        meaning: 'Ten eggs.',
        gloss: [
          { w: 'akwa', m: 'egg (àkwá)' },
          { w: 'iri', m: 'ten' },
        ],
      },
      {
        scene: ['👧🏾', '💰', '😊'],
        bg: 'market',
        text: 'Ada zụtara ha niile!',
        meaning: 'Ada bought them all!',
        gloss: [
          { w: 'zụtara', m: 'bought' },
          { w: 'ha niile', m: 'all of them' },
        ],
      },
    ],
    questions: [
      { q: 'How many bananas are there?', options: ['One', 'Two', 'Three'], answer: 1 },
      { q: 'What does "Ji anọ" mean?', options: ['Five fish', 'Four yams', 'Four eggs'], answer: 1 },
      { q: 'How many eggs are there?', options: ['Five', 'Eight', 'Ten'], answer: 2 },
      { q: 'What did Ada do at the end?', options: ['She bought everything', 'She went home empty-handed', 'She sold fish'], answer: 0 },
    ],
  },

  {
    id: 'ig-s-morning',
    title: "Ụtụtụ n'ụlọ",
    titleEn: 'Morning at home',
    level: 3,
    cover: '🌅',
    pages: [
      {
        scene: ['🌅', '🐓'],
        bg: 'day',
        text: 'Ọ bụ ụtụtụ.',
        meaning: 'It is morning.',
        gloss: [
          { w: 'ọ bụ', m: 'it is' },
          { w: 'ụtụtụ', m: 'morning' },
        ],
      },
      {
        scene: ['👦🏾', '🛏️'],
        bg: 'home',
        text: "Obi tetara n'ụra.",
        meaning: 'Obi woke up.',
        gloss: [
          { w: 'tetara', m: 'woke' },
          { w: "n'ụra", m: 'from sleep' },
        ],
      },
      {
        scene: ['👦🏾', '👩🏾'],
        bg: 'home',
        text: 'Ọ sị: "Nne, ụtụtụ ọma!"',
        meaning: 'He says: "Mum, good morning!"',
        gloss: [
          { w: 'ọ sị', m: 'he/she says' },
          { w: 'ụtụtụ ọma', m: 'good morning' },
        ],
      },
      {
        scene: ['👦🏾', '🚿'],
        bg: 'home',
        text: 'Ọ sara ahụ.',
        meaning: 'He had a bath.',
        gloss: [
          { w: 'sara', m: 'washed' },
          { w: 'ahụ', m: 'body' },
        ],
      },
      {
        scene: ['👦🏾', '🍞', '🥛'],
        bg: 'home',
        text: 'Ọ na-eri achịcha, na-aṅụ mmiri.',
        meaning: 'He is eating bread and drinking water.',
        gloss: [
          { w: 'na-eri', m: 'is eating' },
          { w: 'achịcha', m: 'bread' },
          { w: 'na-aṅụ', m: 'is drinking' },
        ],
      },
      {
        scene: ['👦🏾', '🎒'],
        bg: 'home',
        text: 'O were akpa ya.',
        meaning: 'He took his bag.',
        gloss: [
          { w: 'were', m: 'took' },
          { w: 'akpa ya', m: 'his/her bag' },
        ],
      },
      {
        scene: ['👦🏾', '🏫'],
        bg: 'school',
        text: 'Obi na-aga ụlọ akwụkwọ.',
        meaning: 'Obi is going to school.',
        gloss: [
          { w: 'na-aga', m: 'is going' },
          { w: 'ụlọ akwụkwọ', m: 'school' },
        ],
      },
      {
        scene: ['👩🏾', '👋🏾'],
        bg: 'home',
        text: 'Nne ya sị: "Ije ọma!"',
        meaning: 'His mother says: "Have a good trip!"',
        gloss: [
          { w: 'nne ya', m: 'his/her mother' },
          { w: 'ije ọma', m: 'safe journey' },
        ],
      },
    ],
    questions: [
      { q: 'What time of day is it?', options: ['Night', 'Morning', 'Evening'], answer: 1 },
      { q: 'What does Obi eat?', options: ['Yam', 'Rice', 'Bread'], answer: 2 },
      { q: 'Where is Obi going?', options: ['To school', 'To the market', 'To church'], answer: 0 },
    ],
  },

  {
    id: 'ig-s-ada-market',
    title: 'Ada na-aga ahịa',
    titleEn: 'Ada goes to the market',
    level: 3,
    cover: '🧺',
    pages: [
      {
        scene: ['👧🏾', '🏠'],
        bg: 'home',
        text: 'Nke a bụ Ada.',
        meaning: 'This is Ada.',
        gloss: [
          { w: 'nke a', m: 'this' },
          { w: 'bụ', m: 'is' },
        ],
      },
      {
        scene: ['👧🏾', '👩🏾'],
        bg: 'home',
        text: "Ada na nne ya nọ n'ụlọ.",
        meaning: 'Ada and her mother are at home.',
        gloss: [
          { w: 'na', m: 'and' },
          { w: 'nne ya', m: 'her mother' },
          { w: "nọ n'ụlọ", m: 'are at home' },
        ],
      },
      {
        scene: ['👩🏾', '🧺'],
        bg: 'home',
        text: 'Nne ya sị: "Ada, gaa ahịa."',
        meaning: 'Her mother says: "Ada, go to the market."',
        gloss: [
          { w: 'sị', m: 'says' },
          { w: 'gaa', m: 'go' },
        ],
      },
      {
        scene: ['👧🏾', '🛣️'],
        bg: 'day',
        text: 'Ada na-aga ahịa.',
        meaning: 'Ada is going to the market.',
        gloss: [
          { w: 'na-aga', m: 'is going' },
          { w: 'ahịa', m: 'market' },
        ],
      },
      {
        scene: ['👧🏾', '🍅', '🍠'],
        bg: 'market',
        text: 'Ọ zụtara tomato na ji.',
        meaning: 'She bought tomatoes and yam.',
        gloss: [
          { w: 'zụtara', m: 'bought' },
          { w: 'ji', m: 'yam' },
        ],
      },
      {
        scene: ['👧🏾', '💰'],
        bg: 'market',
        text: 'Ọ nyere ego.',
        meaning: 'She paid the money.',
        gloss: [
          { w: 'nyere', m: 'gave' },
          { w: 'ego', m: 'money' },
        ],
      },
      {
        scene: ['👧🏾', '🏠'],
        bg: 'home',
        text: "Ada lọtara n'ụlọ.",
        meaning: 'Ada came back home.',
        gloss: [{ w: 'lọtara', m: 'returned home' }],
      },
      {
        scene: ['👩🏾', '😊', '👧🏾'],
        bg: 'home',
        text: 'Nne ya sị: "Daalụ, Ada!"',
        meaning: 'Her mother says: "Thank you, Ada!"',
        gloss: [{ w: 'daalụ', m: 'thank you' }],
      },
    ],
    questions: [
      { q: 'Where does Ada go?', options: ['To school', 'To the market', 'To church'], answer: 1 },
      { q: 'What did Ada buy?', options: ['Tomatoes and yam', 'Fish and rice', 'Bread'], answer: 0 },
      { q: 'Who says "Daalụ" at the end?', options: ['Ada', 'A market seller', "Ada's mother"], answer: 2 },
    ],
  },

  {
    id: 'ig-s-goat',
    title: 'Nnamdi na ewu ya',
    titleEn: 'Nnamdi and his goat',
    level: 6,
    cover: '🐐',
    pages: [
      {
        scene: ['👦🏾', '🐐'],
        bg: 'nature',
        text: 'Nnamdi nwere ewu.',
        meaning: 'Nnamdi has a goat.',
        gloss: [
          { w: 'nwere', m: 'has' },
          { w: 'ewu', m: 'goat' },
        ],
      },
      {
        scene: ['🐐', '🌿'],
        bg: 'nature',
        text: 'Ewu na-eri ahịhịa.',
        meaning: 'The goat is eating grass.',
        gloss: [
          { w: 'na-eri', m: 'is eating' },
          { w: 'ahịhịa', m: 'grass' },
        ],
      },
      {
        scene: ['🐐', '💨'],
        bg: 'nature',
        text: 'Otu ụbọchị, ewu ahụ gbara ọsọ.',
        meaning: 'One day, the goat ran off.',
        gloss: [
          { w: 'otu ụbọchị', m: 'one day' },
          { w: 'gbara ọsọ', m: 'ran' },
        ],
      },
      {
        scene: ['👦🏾', '❓'],
        bg: 'nature',
        text: 'Nnamdi sị: "Ewu m, ebee ka ị nọ?"',
        meaning: 'Nnamdi says: "My goat, where are you?"',
        gloss: [
          { w: 'ewu m', m: 'my goat' },
          { w: 'ebee', m: 'where' },
          { w: 'ị nọ', m: 'you are (at)' },
        ],
      },
      {
        scene: ['👦🏾', '🌳'],
        bg: 'nature',
        text: 'Ọ chọrọ ya ebe niile.',
        meaning: 'He looked for it everywhere.',
        gloss: [
          { w: 'chọrọ', m: 'looked for' },
          { w: 'ebe niile', m: 'everywhere' },
        ],
      },
      {
        scene: ['👵🏾', '👦🏾'],
        bg: 'nature',
        text: 'Otu agadi nwaanyị sị: "Ewu gị nọ n\'ahịa!"',
        meaning: 'An old woman says: "Your goat is at the market!"',
        gloss: [
          { w: 'agadi nwaanyị', m: 'old woman' },
          { w: 'ewu gị', m: 'your goat' },
        ],
      },
      {
        scene: ['🐐', '🍠', '🧺'],
        bg: 'market',
        text: "Ewu ahụ na-eri ji n'ahịa!",
        meaning: 'That goat is eating yams at the market!',
        gloss: [
          { w: 'ahụ', m: 'that' },
          { w: 'ji', m: 'yam' },
        ],
      },
      {
        scene: ['👦🏾', '😂', '🐐'],
        bg: 'market',
        text: 'Nnamdi chịrị ọchị.',
        meaning: 'Nnamdi laughed.',
        gloss: [{ w: 'chịrị ọchị', m: 'laughed' }],
      },
      {
        scene: ['👦🏾', '🐐', '🏠'],
        bg: 'home',
        text: "Nnamdi na ewu ya lọtara n'ụlọ.",
        meaning: 'Nnamdi and his goat went back home.',
        gloss: [
          { w: 'na', m: 'and' },
          { w: 'lọtara', m: 'returned home' },
        ],
      },
    ],
    questions: [
      { q: 'What animal does Nnamdi have?', options: ['A dog', 'A goat', 'A chicken'], answer: 1 },
      { q: 'Who tells Nnamdi where the goat is?', options: ['His father', 'A teacher', 'An old woman'], answer: 2 },
      { q: 'What is the goat eating at the market?', options: ['Yams', 'Grass', 'Bread'], answer: 0 },
      { q: 'How does Nnamdi feel when he finds it?', options: ['Angry', 'He laughs', 'Scared'], answer: 1 },
    ],
  },

  {
    id: 'ig-s-rain',
    title: 'Ụbọchị mmiri ozuzo',
    titleEn: 'A rainy day',
    level: 5,
    cover: '🌧️',
    pages: [
      {
        scene: ['☁️', '🌧️'],
        bg: 'rain',
        text: 'Taa, mmiri na-ezo.',
        meaning: 'Today, it is raining.',
        gloss: [
          { w: 'taa', m: 'today' },
          { w: 'mmiri na-ezo', m: 'rain is falling' },
        ],
      },
      {
        scene: ['👧🏾', '🏠'],
        bg: 'home',
        text: "Chioma nọ n'ụlọ.",
        meaning: 'Chioma is at home.',
        gloss: [{ w: "nọ n'ụlọ", m: 'is at home' }],
      },
      {
        scene: ['👧🏾', '🥶'],
        bg: 'home',
        text: 'Oyi na-atụ ya.',
        meaning: 'She is cold.',
        gloss: [
          { w: 'oyi', m: 'cold' },
          { w: 'na-atụ ya', m: 'is striking her' },
        ],
      },
      {
        scene: ['👩🏾', '🧥', '👧🏾'],
        bg: 'home',
        text: 'Nne ya nyere ya uwe.',
        meaning: 'Her mother gave her a jumper.',
        gloss: [
          { w: 'nyere ya', m: 'gave her' },
          { w: 'uwe', m: 'clothes' },
        ],
      },
      {
        scene: ['⚡', '😨', '👧🏾'],
        bg: 'rain',
        text: 'Ọ nụrụ egbe eluigwe. Ụjọ tụrụ ya.',
        meaning: 'She heard thunder. She got scared.',
        gloss: [{ w: 'Ụjọ tụrụ ya', m: 'fear caught her (she got scared)' }, 
          { w: 'nụrụ', m: 'heard' },
          { w: 'egbe eluigwe', m: 'thunder' },
          { w: 'ụjọ', m: 'fear' },
        ],
      },
      {
        scene: ['👩🏾', '🤗', '👧🏾'],
        bg: 'home',
        text: 'Nne ya sị: "Atụla ụjọ."',
        meaning: 'Her mother says: "Don\'t be afraid."',
        gloss: [{ w: 'atụla', m: "don't (feel)" }],
      },
      {
        scene: ['☀️', '🌈'],
        bg: 'day',
        text: 'Mmiri kwụsịrị. Anwụ na-acha.',
        meaning: 'The rain stopped. The sun is shining.',
        gloss: [
          { w: 'kwụsịrị', m: 'stopped' },
          { w: 'anwụ na-acha', m: 'the sun is shining' },
        ],
      },
      {
        scene: ['👧🏾', '⚽', '😊'],
        bg: 'nature',
        text: 'Obi dị Chioma ụtọ.',
        meaning: 'Chioma is happy.',
        gloss: [{ w: 'obi … ụtọ', m: 'happy (sweet heart)' }],
      },
    ],
    questions: [
      { q: 'What is the weather at the start?', options: ['Sunny', 'Raining', 'Windy'], answer: 1 },
      { q: 'What scared Chioma?', options: ['Thunder', 'A dog', 'The dark'], answer: 0 },
      { q: 'What did her mother give her?', options: ['Food', 'Clothes', 'A book'], answer: 1 },
      { q: 'What happened at the end?', options: ['She fell asleep', 'The sun came out', 'It rained harder'], answer: 1 },
    ],
  },

  {
    id: 'ig-s-tortoise',
    title: 'Mbe na nnụnụ',
    titleEn: 'Tortoise and the birds',
    level: 8,
    cover: '🐢',
    pages: [
      {
        scene: ['🐦', '🐦', '☁️'],
        bg: 'nature',
        text: 'Nnụnụ niile ga-aga oriri na mbara igwe.',
        meaning: 'All the birds are going to a feast in the sky.',
        gloss: [{ w: 'ga-aga', m: 'will go' }, 
          { w: 'nnụnụ niile', m: 'all the birds' },
          { w: 'oriri', m: 'feast' },
          { w: 'mbara igwe', m: 'the sky' },
        ],
      },
      {
        scene: ['🐢', '🐦'],
        bg: 'nature',
        text: 'Mbe sị: "Biko, achọrọ m iso unu."',
        meaning: 'Tortoise says: "Please, I want to come with you."',
        gloss: [
          { w: 'mbe', m: 'tortoise' },
          { w: 'iso unu', m: 'to go with you all' },
        ],
      },
      {
        scene: ['🐦', '🪶', '🐢'],
        bg: 'nature',
        text: 'Nnụnụ nyere ya nku.',
        meaning: 'The birds gave him wings.',
        gloss: [{ w: 'nku', m: 'wing' }],
      },
      {
        scene: ['🐢', '🪽', '☁️'],
        bg: 'day',
        text: 'Mbe fere elu.',
        meaning: 'Tortoise flew up high.',
        gloss: [
          { w: 'fere', m: 'flew' },
          { w: 'elu', m: 'up, top' },
        ],
      },
      {
        scene: ['🐢', '😏'],
        bg: 'day',
        text: 'Mbe sị: "Aha m bụ Unu Niile."',
        meaning: 'Tortoise says: "My name is All Of You."',
        gloss: [{ w: 'unu niile', m: 'all of you' }],
      },
      {
        scene: ['🍲', '🐢', '🐦'],
        bg: 'day',
        text: 'Ha sị: "Nri a bụ maka unu niile."',
        meaning: 'The sky people say: "This food is for all of you."',
        gloss: [{ w: 'unu', m: 'you all' }, 
          { w: 'nri a', m: 'this food' },
          { w: 'maka', m: 'for' },
        ],
      },
      {
        scene: ['🐢', '🍲', '😋'],
        bg: 'day',
        text: 'Mbe sị: "Ọ bụ nke m!" O riri nri niile.',
        meaning: 'Tortoise says: "It\'s mine!" He ate all the food.',
        gloss: [
          { w: 'nke m', m: 'mine' },
          { w: 'riri', m: 'ate' },
        ],
      },
      {
        scene: ['🐦', '😠', '🪶'],
        bg: 'day',
        text: 'Iwe were nnụnụ. Ha weghachiri nku ha.',
        meaning: 'The birds got angry. They took their wings back.',
        gloss: [
          { w: 'iwe', m: 'anger' },
          { w: 'weghachiri', m: 'took back' },
        ],
      },
      {
        scene: ['🐢', '💥', '🪨'],
        bg: 'nature',
        text: 'Mbe dara n\'ala.',
        meaning: 'Tortoise fell to the ground.',
        gloss: [
          { w: 'dara', m: 'fell' },
          { w: "n'ala", m: 'to the ground' },
        ],
      },
    ],
    questions: [
      { q: 'Where are the birds going?', options: ['To the market', 'To a feast in the sky', 'To the river'], answer: 1 },
      { q: 'What name does Tortoise give himself?', options: ['King', 'All Of You', 'Bird'], answer: 1 },
      { q: 'Why were the birds angry?', options: ['He ate all the food', 'He was late', 'He sang badly'], answer: 0 },
      { q: 'What happened to Tortoise at the end?', options: ['He flew home', 'He fell to the ground', 'He became a bird'], answer: 1 },
    ],
  },
];
