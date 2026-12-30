import type { Phrase } from '../types';

const p = (
  slug: string,
  text: string,
  meaning: string,
  tags: string[],
  level: number,
  extra: Partial<Phrase> = {},
): Phrase => ({ id: `ig-p-${slug}`, text, meaning, tags, level, ...extra });

export const igPhrases: Phrase[] = [
  // ── Greetings ─────────────────────────────────────────────────────
  p('greet-all', 'Nnọọ. Kedu ka ị mere? Ọ dị mma. Daalụ.', "Welcome. How are you? I'm fine. Thank you.", ['greeting', 'listening'], 1, {
    audio: 'greet-all',
    note: 'A whole mini-greeting by a native speaker — listen for the rhythm, then shadow it.',
  }),
  p('kedu-ka-i-mere', 'Kedu ka ị mere?', 'How are you?', ['greeting'], 1, {
    audio: 'greet-kedu',
    literal: 'how that you did',
    note: 'Also written "Kedụ ka i mere?". The usual reply is Ọ dị mma.',
  }),
  p('o-di-mma', 'Ọ dị mma.', "I'm fine. / It's good.", ['greeting'], 1, {
    audio: 'greet-odimma',
    literal: 'it is good',
  }),
  p('o-di-mma-daalu', 'Ọ dị mma, daalụ.', "I'm fine, thank you.", ['greeting'], 1, { literal: 'it is good, thanks' }),
  p('gi-kwanu', 'Gị kwanụ?', 'And you? / What about you?', ['greeting'], 2, {
    literal: 'you how-about',
    note: 'Bounce the question back after answering.',
  }),
  p('ututu-oma', 'Ụtụtụ ọma.', 'Good morning.', ['greeting', 'time'], 2, { literal: 'morning good' }),
  p('ehihie-oma', 'Ehihie ọma.', 'Good afternoon.', ['greeting', 'time'], 2, { literal: 'afternoon good' }),
  p('mgbede-oma', 'Mgbede ọma.', 'Good evening.', ['greeting', 'time'], 2, { literal: 'evening good' }),
  p('ka-chi-foo', 'Ka chi foo.', 'Good night.', ['greeting', 'time'], 2, {
    literal: 'let day dawn',
    note: 'Said when parting at night or going to bed.',
  }),
  p('i-boola-chi', 'Ị bọọla chi?', 'Good morning! (Did you wake well?)', ['greeting', 'time'], 2, {
    literal: 'you have-met dawn',
    note: 'A homely morning greeting, often used in the family.',
  }),
  p('ka-o-di', 'Ka ọ dị.', 'Goodbye. / See you.', ['greeting'], 1, { literal: 'let it be' }),
  p('ka-emesia', 'Ka emesịa.', 'See you later.', ['greeting'], 2, { literal: 'until later' }),
  p('daalu-nke-ukwuu', 'Daalụ nke ukwuu.', 'Thank you very much.', ['greeting'], 1, { literal: 'thanks of big' }),
  p('o-nweghi-nsogbu', 'O nweghị nsogbu.', "No problem. / You're welcome.", ['greeting'], 2, {
    literal: 'it has-not problem',
  }),
  p('gbaghara-m', 'Gbaghara m.', 'Forgive me. / Excuse me.', ['greeting'], 2, { literal: 'forgive me' }),
  p('ndo-o-ga-adi-mma', 'Ndo, ọ ga-adị mma.', 'Sorry, it will be all right.', ['feeling', 'health'], 6, {
    literal: 'sorry, it will-be good',
  }),
  p('o-di-m-nwute', 'Ọ dị m nwute.', "I'm sorry. (I regret it.)", ['feeling'], 6, {
    note: 'For apologising for something you did. Ndo is for sympathy.',
  }),
  p('chukwu-gozie-gi', 'Chukwu gozie gị.', 'God bless you.', ['greeting', 'culture'], 2, {
    literal: 'God bless you',
    note: 'Elders often say this to younger people. A good reply: Ise! (Amen).',
  }),
  p('ije-oma', 'Ije ọma.', 'Safe journey. / Go well.', ['greeting'], 4, { literal: 'journey good' }),
  p('kedu-maka-ezinulo', 'Kedu maka ezinụlọ gị?', 'How is your family?', ['greeting', 'family'], 2, {
    literal: 'how about family your',
    note: 'Asking after the family is a big part of a polite greeting.',
  }),
  p('ha-di-mma', 'Ha dị mma.', 'They are fine.', ['greeting', 'family'], 2, { literal: 'they are good' }),

  // ── Introductions ─────────────────────────────────────────────────
  p('aha-m', 'Aha m bụ Chukwuemeka.', 'My name is Chukwuemeka.', ['intro'], 1, {
    audio: 'intro-aham',
    literal: 'name my is Chukwuemeka',
    note: 'Swap in your own name. "Aha m" runs together and sounds like "aham".',
  }),
  p('nna-m', 'Nna m bụ Obiora.', 'My father is Obiora.', ['intro', 'family'], 1, {
    audio: 'intro-nnam',
    literal: 'father my is Obiora',
  }),
  p('nne-m', 'Nne m bụ Ngozi.', 'My mother is Ngozi.', ['intro', 'family'], 1, {
    audio: 'intro-nnem',
    literal: 'mother my is Ngozi',
  }),
  p('intro-slow', 'Aha m bụ Chizoba. Kedu ka ị mere taa? Ọ dị mma.', "My name is Chizoba. How are you today? I'm fine.", ['intro', 'listening'], 1, {
    audio: 'intro-slow',
    note: 'Spoken slowly — great for shadowing.',
  }),
  p('kedu-aha-gi', 'Kedu aha gị?', "What's your name?", ['intro'], 1, { literal: 'how name your' }),
  p('gini-bu-aha-gi', 'Gịnị bụ aha gị?', 'What is your name?', ['intro'], 1, { literal: 'what is name your' }),
  p('ebee-ka-i-si', 'Ebee ka i si?', 'Where are you from?', ['intro'], 2, {
    literal: 'where that you come-from',
    note: 'Answer with M si… (I am from…).',
  }),
  p('m-si-enugu', 'M si Enugu.', "I'm from Enugu.", ['intro'], 2, { literal: 'I from Enugu' }),
  p('m-bi-na-enugu', 'M bi na Enugu.', 'I live in Enugu.', ['intro'], 2, { literal: 'I live in Enugu' }),
  p('places', 'M bi na Enugu. Nna m si Owerri. M ga Onitsha.', "I live in Enugu. My father is from Owerri. I'm going to Onitsha.", ['intro', 'place', 'listening'], 7, {
    audio: 'places',
    note: 'Real, quick speech — listen for the three city names and "Nna m".',
  }),
  p('m-na-amu-igbo', 'M na-amụ Igbo.', "I'm learning Igbo.", ['intro', 'learning'], 2, { literal: 'I am-learning Igbo' }),
  p('ana-m-amu-igbo', 'Ana m amụ Igbo.', "I'm learning Igbo.", ['intro', 'learning'], 7, {
    literal: 'am I learning Igbo',
    note: 'Ana m + verb is another common way to say "I am …ing".',
  }),
  p('m-na-asu-ntakiri', 'M na-asụ Igbo ntakịrị.', 'I speak a little Igbo.', ['intro', 'learning'], 2, {
    literal: 'I am-speaking Igbo a-little',
  }),
  p('i-na-asu-bekee', 'Ị na-asụ Bekee?', 'Do you speak English?', ['intro', 'learning'], 2, {
    literal: 'you are-speaking English',
    note: 'A question can be just a statement said with a rising, questioning voice.',
  }),
  p('afo-ole', 'Afọ ole ka ị dị?', 'How old are you?', ['intro'], 4, {
    literal: 'years how-many that you are',
    note: 'Fine with children and friends; asking an elder their age can seem rude.',
  }),
  p('adi-m-afo', 'Adị m afọ iri abụọ.', 'I am twenty years old.', ['intro', 'number'], 4, {
    literal: 'am I years ten two',
  }),
  p('nke-a-bu-nwanne-m', 'Nke a bụ nwanne m.', 'This is my sibling.', ['intro', 'family'], 1, {
    literal: 'this is sibling my',
  }),
  p('nke-a-bu-enyi-m', 'Nke a bụ enyi m.', 'This is my friend.', ['intro'], 1, { literal: 'this is friend my' }),
  p('enwere-m-umunne', 'Enwere m ụmụnne atọ.', 'I have three siblings.', ['family', 'number'], 7, {
    literal: 'have I siblings three',
  }),
  p('i-nwere-umuaka', 'I nwere ụmụaka?', 'Do you have children?', ['family'], 7, {
    literal: 'you have children',
    note: '"You" is i here, not ị, to match the vowels in nwere (vowel harmony).',
  }),
  p('nne-m-no-nulo', "Nne m nọ n'ụlọ.", 'My mother is at home.', ['family'], 7, { literal: 'mother my is-at at-home' }),

  // ── Food ──────────────────────────────────────────────────────────
  p('aguu', 'Agụụ na-agụ m.', "I'm hungry.", ['food', 'feeling'], 3, { literal: 'hunger is-hungering me' }),
  p('akpiri', 'Akpịrị na-akpọ m nkụ.', "I'm thirsty.", ['food', 'feeling'], 3, { literal: 'throat is-going dry on-me' }),
  p('achoro-m-iri-nri', 'Achọrọ m iri nri.', 'I want to eat.', ['food'], 3, { literal: 'want I to-eat food' }),
  p('nye-m-mmiri', 'Nye m mmiri, biko.', 'Give me water, please.', ['food'], 3, { literal: 'give me water, please' }),
  p('nri-a-toro-uto', 'Nri a tọrọ ụtọ.', 'This food is delicious.', ['food'], 3, {
    literal: 'food this tasted sweet',
    note: 'Praising the food is the best thank-you to a cook.',
  }),
  p('gini-ka-anyi-ga-eri', 'Gịnị ka anyị ga-eri?', 'What are we going to eat?', ['food'], 3, {
    literal: 'what that we will-eat',
  }),
  p('anyi-ga-eri-akpu', 'Anyị ga-eri akpụ na ofe egwusi.', "We'll eat fufu and egusi soup.", ['food'], 3, {
    literal: 'we will-eat fufu and soup egusi',
  }),
  p('bia-rie-nri', 'Bịa rie nri.', 'Come and eat.', ['food'], 3, {
    literal: 'come eat food',
    note: 'A warm invitation you will hear at mealtimes — even to visitors passing by.',
  }),
  p('food', 'M na-eri jollof rice na egusi soup. Ọ tọrọ ụtọ.', "I'm eating jollof rice and egusi soup. It's delicious.", ['food', 'mixed', 'listening'], 3, {
    audio: 'food',
    note: 'Real speech often mixes in English words. Catch the Igbo frame: M na-eri … na … Ọ tọrọ ụtọ.',
  }),
  p('kola', "Ọ na-eri ọjị n'ụtụtụ.", 'He/She eats kola nut in the morning.', ['food', 'culture', 'tone'], 6, {
    reading: "Ọ nà-èrì ọ̀jị̀ n'ụ̀tụ̀tụ̀.",
    audio: 'kola-morning',
    literal: 'he/she is-eating kola in-morning',
    note: 'The reading marks low tones with `. Listen to how the low tones fall.',
  }),
  p('anaghi-m-eri-anu', 'Anaghị m eri anụ.', "I don't eat meat.", ['food'], 7, {
    literal: 'am-not I eating meat',
  }),

  // ── Market ────────────────────────────────────────────────────────
  p('ole-ka-o-bu', 'Ole ka ọ bụ?', 'How much is it?', ['market'], 3, { literal: 'how-much that it is' }),
  p('ego-ole', 'Ego ole?', 'How much money?', ['market'], 3, { literal: 'money how-much' }),
  p('belata', 'Belata ya, biko.', 'Please reduce it (the price).', ['market'], 3, {
    literal: 'reduce it, please',
    note: 'Haggling is normal and friendly at the market — smile and say biko.',
  }),
  p('oke-onu', 'Ọ dị oke ọnụ.', "It's too expensive.", ['market'], 3, { literal: 'it is big price' }),
  p('achoro-m-izuta', 'Achọrọ m ịzụta tomato.', 'I want to buy tomatoes.', ['market'], 3, {
    literal: 'want I to-buy tomato',
  }),
  p('m-ga-azuta', 'M ga-azụta ya.', 'I will buy it.', ['market'], 3, { literal: 'I will-buy it' }),
  p('nye-m-ji-abuo', 'Nye m ji abụọ.', 'Give me two yams.', ['market', 'number'], 3, {
    literal: 'give me yam two',
    note: 'The number comes after the noun.',
  }),
  p('i-nwere-ose', 'I nwere ose?', 'Do you have pepper?', ['market'], 3, { literal: 'you have pepper' }),
  p('i-na-ere-ji', 'Ị na-ere ji?', 'Do you sell yam?', ['market'], 3, { literal: 'you are-selling yam' }),
  p('m-ga-ewere', 'Ọ dị mma, m ga-ewere ya.', "OK, I'll take it.", ['market'], 3, { literal: 'it is good, I will-take it' }),
  p('were-ya', 'Were ya.', 'Take it. / Here you are.', ['market'], 4, { literal: 'take it' }),
  p('bia-ozo', 'Bịa ọzọ.', 'Come again.', ['market'], 4, { literal: 'come again' }),
  p('cs-shopping', 'M ga-eje shopping taa. M chọrọ credit card m.', "I'm going shopping today. I need my credit card.", ['market', 'mixed', 'listening'], 4, {
    audio: 'cs-shopping',
    note: 'Igbo with English words mixed in. M ga-eje = I will go; M chọrọ = I want/need.',
  }),

  // ── Getting around ────────────────────────────────────────────────
  p('ebee-ahia', 'Ebee ka ahịa dị?', 'Where is the market?', ['direction'], 4, { literal: 'where that market is' }),
  p('ebee-uka', 'Biko, ebee ka ụka dị?', 'Excuse me, where is the church?', ['direction'], 4, {
    literal: 'please, where that church is',
  }),
  p('gaa-nihu', "Gaa n'ihu.", 'Go straight ahead.', ['direction'], 4, { literal: 'go to-front' }),
  p('aka-nri', "Tụgharịa n'aka nri.", 'Turn right.', ['direction'], 4, { literal: 'turn to-hand right' }),
  p('aka-ekpe', "Tụgharịa n'aka ekpe.", 'Turn left.', ['direction'], 4, { literal: 'turn to-hand left' }),
  p('o-di-nso', 'Ọ dị nso.', "It's near.", ['direction'], 4, { literal: 'it is near' }),
  p('o-di-anya', 'Ọ dị anya.', "It's far.", ['direction'], 4, { literal: 'it is far' }),
  p('ebee-ka-i-na-aga', 'Ebee ka ị na-aga?', 'Where are you going?', ['direction'], 4, {
    literal: 'where that you are-going',
  }),
  p('m-na-aga-ahia', 'M na-aga ahịa.', "I'm going to the market.", ['direction', 'market'], 4, {
    literal: 'I am-going market',
  }),
  p('ka-anyi-gaa', 'Ka anyị gaa.', "Let's go.", ['direction'], 4, { literal: 'let we go' }),
  p('chere-m', 'Chere m.', 'Wait for me.', ['direction'], 4, { literal: 'wait me' }),
  p('nwayoo', 'Nwayọọ nwayọọ.', 'Slowly, gently. / Take it easy.', ['feeling'], 6),

  // ── Time ──────────────────────────────────────────────────────────
  p('olee-mgbe', 'Olee mgbe?', 'When?', ['time', 'question'], 4, { literal: 'which time' }),
  p('elekere-ole', 'Elekere ole ka ọ bụ?', 'What time is it?', ['time', 'question'], 4, {
    literal: "o'clock how-many that it is",
  }),
  p('elekere-ato', 'Ọ bụ elekere atọ.', "It's three o'clock.", ['time', 'number'], 4, { literal: "it is o'clock three" }),

  // ── Feelings & health ─────────────────────────────────────────────
  p('ike-gwuru-m', 'Ike gwụrụ m.', "I'm tired.", ['feeling'], 5, { literal: 'strength finished me' }),
  p('obi-di-m-uto', 'Obi dị m ụtọ.', "I'm happy.", ['feeling'], 5, { literal: 'heart is me sweet' }),
  p('ahu-adighi-m', 'Ahụ adịghị m.', "I'm not feeling well.", ['feeling', 'health'], 5, { literal: 'body is-not (well) me' }),
  p('isi-na-awa-m', 'Isi na-awa m.', 'I have a headache.', ['feeling', 'health'], 5, { literal: 'head is-splitting me' }),
  p('oyi', 'Oyi na-atụ m.', "I'm cold.", ['feeling', 'weather'], 5, { literal: 'cold is-striking me' }),
  p('ujo', 'Ụjọ na-atụ m.', "I'm scared.", ['feeling'], 5, { literal: 'fear is-striking me' }),
  p('iwe', 'Iwe na-ewe m.', "I'm angry.", ['feeling'], 5, { literal: 'anger is-taking me' }),
  p('gini-mere', 'Gịnị mere?', 'What happened?', ['feeling', 'question'], 5, { literal: 'what happened' }),
  p('zuo-ike', 'Zuo ike.', 'Rest. / Take a rest.', ['health'], 5, { literal: 'rest strength' }),
  p('gbakee', 'Gbakee ngwa ngwa.', 'Get well soon.', ['health'], 5, { literal: 'recover quickly' }),
  p('love', "A hụrụ m gị n'anya.", 'I love you.', ['feeling'], 7, {
    literal: 'saw I you in-eye',
    note: 'Literally "I see you in the eye".',
  }),

  // ── Weather ───────────────────────────────────────────────────────
  p('mmiri-na-ezo', 'Mmiri na-ezo.', "It's raining.", ['weather'], 6, { literal: 'water is-falling' }),
  p('anwu-na-acha', 'Anwụ na-acha.', 'The sun is shining.', ['weather'], 6, { literal: 'sun is-shining' }),
  p('o-na-ekpo-oku', 'Ọ na-ekpo ọkụ.', "It's hot.", ['weather'], 6, { literal: 'it is-burning heat' }),

  // ── Learning Igbo ─────────────────────────────────────────────────
  p('kwuo-ya-ozo', 'Kwuo ya ọzọ.', 'Say it again.', ['learning'], 1, { literal: 'say it again' }),
  p('jiri-nwayoo', 'Jiri nwayọọ kwuo.', 'Please speak slowly.', ['learning'], 1, {
    literal: 'use slowness say',
    note: 'Add biko in front to be extra polite.',
  }),
  p('gini-bu-n-igbo', "Gịnị bụ \"water\" n'Igbo?", 'What is "water" in Igbo?', ['learning'], 1, {
    literal: 'what is "water" in-Igbo',
    note: 'Put any English word in the gap — the most useful question a learner has.',
  }),
  p('kedu-ka-e-si-ekwu', "Kedu ka e si ekwu \"thank you\" n'Igbo?", 'How do you say "thank you" in Igbo?', ['learning'], 2, {
    literal: 'how that one way says "thank you" in-Igbo',
  }),
  p('aghotaghi-m', 'Aghọtaghị m.', "I don't understand.", ['learning'], 1, { literal: 'understand-not I' }),
  p('aghotara-m', 'Aghọtara m.', 'I understand.', ['learning'], 2, { literal: 'understood I' }),
  p('amaghi-m', 'Amaghị m.', "I don't know.", ['learning'], 1, { literal: 'know-not I' }),
  p('kuziere-m', 'Kụziere m Igbo.', 'Teach me Igbo.', ['learning'], 7, { literal: 'teach-for me Igbo' }),
  p('gini-bu-nke-a', 'Gịnị bụ nke a?', 'What is this?', ['learning', 'question'], 3, { literal: 'what is this' }),
  p('nyere-m-aka', 'Biko, nyere m aka.', 'Please help me.', ['learning'], 7, { literal: 'please, give-for me hand' }),

  // ── Numbers & mixed listening ─────────────────────────────────────
  p('num-all', 'Otu, abụọ, atọ, anọ, ise, isii, asaa, asatọ, itoolu, iri.', 'One, two, three, four, five, six, seven, eight, nine, ten.', ['number', 'listening'], 1, {
    audio: 'num-all',
  }),
  p('cs-ulo', 'The ụlọ is beautiful. My ụmụaka are playing.', 'The house is beautiful. My children are playing.', ['mixed', 'listening'], 6, {
    audio: 'cs-ulo',
    note: 'English with Igbo words dropped in — very common at home. Spot ụlọ and ụmụaka.',
  }),

  // ── Proverbs ──────────────────────────────────────────────────────
  p('onye-aghala', 'Onye aghala nwanne ya.', 'Let no one abandon their own kin.', ['proverb', 'culture'], 8, {
    audio: 'proverb-nwanne',
    literal: 'person should-not-abandon sibling his/her',
    note: 'A call to look after family and community. Also a well-known song title.',
  }),
  p('onye-wetara-oji', 'Onye wetara ọjị, wetara ndụ.', 'Whoever brings kola brings life.', ['proverb', 'culture'], 8, {
    literal: 'person brought kola, brought life',
    note: 'Said when kola nut is presented to guests.',
  }),
  p('egbe-bere', 'Egbe bere, ugo bere. Nke sị ibe ya ebela, nku kwaa ya.', 'Let the kite perch and let the eagle perch. Whichever says the other may not, may its wing break.', ['proverb', 'culture'], 8, {
    literal: 'kite perch, eagle perch. one-that says fellow its perch-not, wing break it',
    note: 'Live and let live — there is room for everyone.',
  }),
  p('onye-ajuju', 'Onye ajụjụ adịghị efu ụzọ.', 'Someone who asks questions never loses the way.', ['proverb', 'learning'], 8, {
    literal: 'person question does-not lose road',
    note: 'A perfect motto for a learner: keep asking!',
  }),
  p('igwe-bu-ike', 'Igwe bụ ike.', 'Unity is strength.', ['proverb'], 8, { literal: 'crowd is strength' }),
  p('onwa', 'Ọnwa na-agbanwe, anyanwụ na-agbanwe, ma ala adịghị agbanwe.', 'The moon changes, the sun changes, but the land does not change.', ['proverb', 'listening'], 8, {
    audio: 'proverb-onwa',
    literal: 'moon is-changing, sun is-changing, but land is-not changing',
    note: 'Listen for na- (is …ing) and adịghị (is not) — the same verb, positive then negative.',
  }),
];
