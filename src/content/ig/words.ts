import type { Word } from '../types';

// Igbo vocabulary, Standard Igbo (Igbo Izugbe) spelling.
// `reading` carries tone marks only where they are well established.
const w = (
  slug: string,
  term: string,
  meaning: string,
  emoji: string | undefined,
  tags: string[],
  level: number,
  extra: Partial<Word> = {},
): Word => ({
  id: `ig-w-${slug}`,
  term,
  meaning,
  ...(emoji ? { emoji } : {}),
  tags,
  level,
  ...extra,
});

export const igWords: Word[] = [
  // ── Greetings & basics ────────────────────────────────────────────
  w('nnoo', 'Nnọọ', 'welcome / hello', '👋🏾', ['greeting'], 1, {
    audio: 'greet-nnoo',
    note: 'Said to someone arriving. To a group: Nnọọnụ. The nn is held: n-nọọ.',
  }),
  w('ndeewo', 'Ndeewo', 'hello / greetings (respectful)', '🙏🏾', ['greeting'], 1, {
    note: 'A warm, respectful hello — good for elders. Also spelled Ndewo.',
  }),
  w('daalu', 'Daalụ', 'thank you', '🙏🏾', ['greeting'], 1, {
    audio: 'greet-daalu',
    note: 'Daalụ nke ukwuu = thank you very much.',
  }),
  w('imeela', 'Imeela', 'thank you / well done', '👏🏾', ['greeting'], 2, {
    note: 'Literally "you have done (well)". Often written Imela.',
  }),
  w('biko', 'Biko', 'please', '🥺', ['greeting'], 1, {
    note: 'Goes before or after a request. Also used to calm someone down: "Biko, biko…"',
  }),
  w('ee', 'Ee', 'yes', '✅', ['greeting'], 1, { note: 'Said like "eh", often drawn out.' }),
  w('mba', 'Mba', 'no', '❌', ['greeting'], 1, {
    note: 'The m is a syllable of its own: m-ba. Add daalụ to soften it: Mba, daalụ.',
  }),
  w('ndo', 'Ndo', 'sorry (sympathy)', '🫂', ['greeting', 'feeling'], 2, {
    note: 'For when someone is hurt, sick or working hard — not for "excuse me". The n is its own syllable: n-do.',
  }),
  w('kedu', 'Kedu', 'how? / hi, how is it? (casual)', '🤙🏾', ['greeting', 'question'], 1, {
    note: 'Alone it means "how\'s it going?" — fine for friends, too short for elders. Also written Kedụ.',
  }),

  // ── Time ──────────────────────────────────────────────────────────
  w('ututu', 'ụtụtụ', 'morning', '🌅', ['time'], 2, {
    reading: 'ụ̀tụ̀tụ̀',
    note: "Three low tones. n'ụtụtụ = in the morning.",
  }),
  w('ehihie', 'ehihie', 'afternoon', '☀️', ['time'], 2, { note: 'Each h is breathed: e-hi-hi-e.' }),
  w('mgbede', 'mgbede', 'evening', '🌇', ['time'], 2, {
    note: 'Hum the m, then the gb (lips closed and back of the tongue up at the same time).',
  }),
  w('abali', 'abalị', 'night', '🌙', ['time'], 2),
  w('taa', 'taa', 'today', '📅', ['time'], 2),
  w('echi', 'echi', 'tomorrow', '➡️', ['time'], 2),
  w('unyaahu', 'ụnyaahụ', 'yesterday', '⬅️', ['time'], 2, { note: 'Say ụ-nya-a-hụ; the aa is long.' }),
  w('ugbu-a', 'ugbu a', 'now', '⏱️', ['time'], 2),
  w('ubochi', 'ụbọchị', 'day', '🗓️', ['time'], 2),
  w('elekere', 'elekere', "clock / hour / o'clock", '🕒', ['time'], 4, {
    note: "Ọ bụ elekere atọ = it's three o'clock.",
  }),
  w('izu', 'izu', 'week', '📆', ['time', 'culture'], 4, {
    note: 'The traditional Igbo week has four market days: Eke, Orie, Afọ, Nkwọ.',
  }),
  w('afo', 'afọ', 'year', '🎂', ['time'], 4, {
    note: 'Same letters as afọ "belly" — context tells you which.',
  }),

  // ── People & family ───────────────────────────────────────────────
  w('nne', 'nne', 'mother', '👩🏾', ['family'], 1, { note: 'Nne m = my mother. Hold the nn.' }),
  w('nna', 'nna', 'father', '👨🏾', ['family'], 1, {
    note: 'Nna m = my father. Also a respectful way to address an older man.',
  }),
  w('nwanne', 'nwanne', 'sibling / relative', '🧑🏾‍🤝‍🧑🏾', ['family'], 1, {
    note: 'Literally "child of mother". nwanne m nwoke = my brother, nwanne m nwaanyị = my sister.',
  }),
  w('umunne', 'ụmụnne', 'siblings / relatives', '👪', ['family'], 7, { note: 'ụmụ makes it plural.' }),
  w('nwa', 'nwa', 'child', '👶🏾', ['family'], 1, {
    note: 'Nwa m = my child — elders also use it warmly for any young person.',
  }),
  w('umuaka', 'ụmụaka', 'children', '🧒🏾', ['family'], 2),
  w('nwoke', 'nwoke', 'man', '👨🏾', ['people'], 1),
  w('nwaanyi', 'nwaanyị', 'woman', '👩🏾', ['people'], 1, { note: 'nwa-a-nyị: the aa is long.' }),
  w('enyi', 'enyi', 'friend', '🤝🏾', ['people'], 1, {
    note: 'Also means "elephant", said with different tones. Enyi m = my friend.',
  }),
  w('nne-ochie', 'nne ochie', 'grandmother', '👵🏾', ['family'], 7, {
    note: 'Many families say nne nne (literally "mother\'s mother").',
  }),
  w('nna-ochie', 'nna ochie', 'grandfather', '👴🏾', ['family'], 7, {
    note: 'Many families say nna nna.',
  }),
  w('onye', 'onye', 'person / who?', '🧑🏾', ['people', 'question'], 1, {
    note: 'As a question: Onye ka ọ bụ? = Who is it?',
  }),
  w('ezinulo', 'ezinụlọ', 'family / household', '👨🏾‍👩🏾‍👧🏾', ['family'], 2),
  w('aha', 'aha', 'name', '📛', ['people'], 1, { note: 'Aha m = my name — said together as "aham".' }),

  // ── Body ──────────────────────────────────────────────────────────
  w('isi', 'isi', 'head', '🙆🏾', ['body'], 5, {
    reading: 'ísí',
    note: 'Two high tones. Isi na-awa m = I have a headache.',
  }),
  w('anya', 'anya', 'eye', '👁️', ['body'], 4, { note: "Also 'far' in Ọ dị anya (it's far)." }),
  w('nti', 'ntị', 'ear', '👂🏾', ['body'], 5, { note: 'n-tị: the n is a syllable.' }),
  w('imi', 'imi', 'nose', '👃🏾', ['body'], 5),
  w('onu', 'ọnụ', 'mouth', '👄', ['body'], 5, {
    note: 'Also in ọnụ ahịa (price) and ọnụ ụzọ (doorway).',
  }),
  w('aka', 'aka', 'hand / arm', '✋🏾', ['body'], 5, { note: 'aka nri = right hand, aka ekpe = left hand.' }),
  w('ukwu', 'ụkwụ', 'leg / foot', '🦵🏾', ['body'], 5),
  w('ahu', 'ahụ', 'body', '🧍🏾', ['body'], 5, { note: 'Ahụ adịghị m = I am not well.' }),
  w('ntutu', 'ntutu', 'hair', '💇🏾', ['body'], 5),

  // ── Food ──────────────────────────────────────────────────────────
  w('nri', 'nri', 'food', '🍽️', ['food'], 3),
  w('ji', 'ji', 'yam', '🍠', ['food'], 3, {
    note: 'The king of crops — the New Yam Festival (Iri Ji) celebrates the harvest.',
  }),
  w('ofe', 'ofe', 'soup', '🍲', ['food'], 3, { note: 'ofe egwusi = egusi soup, ofe onugbu = bitterleaf soup.' }),
  w('akpu', 'akpụ', 'cassava / fufu', '🥔', ['food'], 3, {
    note: 'Means the cassava root and the soft fufu made from it.',
  }),
  w('oka', 'ọka', 'corn / maize', '🌽', ['food'], 3),
  w('mmiri', 'mmiri', 'water / rain', '💧', ['food', 'weather'], 3, {
    note: 'Also means rain: Mmiri na-ezo = it is raining. Hum the mm.',
  }),
  w('anu', 'anụ', 'meat / animal', '🍖', ['food'], 3, { note: 'Also means animal.' }),
  w('azu', 'azụ', 'fish', '🐟', ['food'], 3, { note: 'Also means "back" (body part), said with different tones.' }),
  w('akwa-egg', 'akwa', 'egg', '🥚', ['food', 'tone'], 3, {
    reading: 'àkwá',
    note: 'Low-high. Same letters as cloth, bed and crying — only the tone tells them apart.',
  }),
  w('osikapa', 'osikapa', 'rice', '🍚', ['food'], 3, { note: 'Many people simply say "rice".' }),
  w('ose', 'ose', 'pepper', '🌶️', ['food'], 3),
  w('oji', 'ọjị', 'kola nut', '🌰', ['food', 'culture'], 6, {
    reading: 'ọ̀jị̀',
    note: 'Breaking kola is the traditional welcome for guests. Low-low tones.',
  }),
  w('unere', 'unere', 'banana', '🍌', ['food'], 3),
  w('oroma', 'oroma', 'orange', '🍊', ['food'], 3),
  w('achicha', 'achịcha', 'bread', '🍞', ['food'], 3),
  w('tomato', 'tomato', 'tomato', '🍅', ['food', 'market'], 3, { note: 'Borrowed from English.' }),
  w('egwusi', 'egwusi', 'egusi (melon seeds)', '🥣', ['food'], 3, {
    note: 'Ground melon seeds that thicken the famous ofe egwusi.',
  }),

  // ── Market ────────────────────────────────────────────────────────
  w('ahia', 'ahịa', 'market', '🧺', ['market', 'place'], 3, { note: 'Breathe the h: a-hịa.' }),
  w('ego', 'ego', 'money', '💰', ['market'], 3),
  w('onu-ahia', 'ọnụ ahịa', 'price', '🏷️', ['market'], 3, { note: 'Literally "mouth of the market".' }),
  w('akpa', 'akpa', 'bag', '👜', ['market', 'home'], 7),

  // ── Numbers ───────────────────────────────────────────────────────
  w('otu', 'otu', 'one', '1️⃣', ['number'], 1, { audio: 'num-1', note: 'Comes before the noun: otu oroma = one orange.' }),
  w('abuo', 'abụọ', 'two', '2️⃣', ['number'], 1, { audio: 'num-2', note: 'Other numbers come after the noun: ji abụọ = two yams.' }),
  w('ato', 'atọ', 'three', '3️⃣', ['number'], 1, { audio: 'num-3' }),
  w('ano', 'anọ', 'four', '4️⃣', ['number'], 1, { audio: 'num-4' }),
  w('ise', 'ise', 'five', '5️⃣', ['number'], 1, { audio: 'num-5' }),
  w('isii', 'isii', 'six', '6️⃣', ['number'], 1, { audio: 'num-6', note: 'Long ii at the end.' }),
  w('asaa', 'asaa', 'seven', '7️⃣', ['number'], 1, { audio: 'num-7' }),
  w('asato', 'asatọ', 'eight', '8️⃣', ['number'], 1, { audio: 'num-8' }),
  w('itoolu', 'itoolu', 'nine', '9️⃣', ['number'], 1, { audio: 'num-9' }),
  w('iri', 'iri', 'ten', '🔟', ['number'], 1, { audio: 'num-10' }),
  w('iri-na-otu', 'iri na otu', 'eleven', '🔢', ['number'], 4, { note: 'Literally "ten and one".' }),
  w('iri-na-abuo', 'iri na abụọ', 'twelve', '🔢', ['number'], 4),
  w('iri-na-ato', 'iri na atọ', 'thirteen', '🔢', ['number'], 4),
  w('iri-na-ano', 'iri na anọ', 'fourteen', '🔢', ['number'], 4),
  w('iri-na-ise', 'iri na ise', 'fifteen', '🔢', ['number'], 4),
  w('iri-na-isii', 'iri na isii', 'sixteen', '🔢', ['number'], 4),
  w('iri-na-asaa', 'iri na asaa', 'seventeen', '🔢', ['number'], 4),
  w('iri-na-asato', 'iri na asatọ', 'eighteen', '🔢', ['number'], 4),
  w('iri-na-itoolu', 'iri na itoolu', 'nineteen', '🔢', ['number'], 4),
  w('iri-abuo', 'iri abụọ', 'twenty', '🔢', ['number'], 3, {
    note: 'Literally "two tens". The traditional word for twenty is ọgụ.',
  }),
  w('nari', 'narị', 'hundred', '💯', ['number', 'market'], 3, {
    note: 'otu narị = 100, narị abụọ = 200, narị ise = 500.',
  }),

  // ── Home ──────────────────────────────────────────────────────────
  w('ulo', 'ụlọ', 'house / home', '🏠', ['home', 'place'], 2, { note: "n'ụlọ = at home (na + ụlọ)." }),
  w('oche', 'oche', 'chair', '🪑', ['home'], 4),
  w('akwa-bed', 'akwa', 'bed', '🛏️', ['home', 'tone'], 4, {
    reading: 'àkwà',
    audio: 'tone-akwa-bed-1',
    note: 'Low-low tones. Compare ákwà (cloth) and ákwá (crying).',
  }),
  w('akwa-cloth', 'akwa', 'cloth / fabric', '🧵', ['home', 'tone'], 4, {
    reading: 'ákwà',
    audio: 'tone-akwa-cloth-1',
    note: 'High-low tones. Compare àkwà (bed) and àkwá (egg).',
  }),
  w('iko', 'iko', 'cup', '🥤', ['home'], 8),
  w('oku', 'ọkụ', 'fire / light / heat', '🔥', ['home', 'weather'], 6, {
    note: "Also electricity and heat: Ọ na-ekpo ọkụ = it's hot.",
  }),
  w('akwukwo', 'akwụkwọ', 'book / paper / leaf', '📖', ['home', 'school'], 7, {
    note: 'ụlọ akwụkwọ (house of books) = school.',
  }),
  w('ekwenti', 'ekwentị', 'phone', '📱', ['home'], 7),
  w('uwe', 'uwe', 'clothes / shirt', '👕', ['home'], 8),
  w('ugbo-ala', 'ụgbọ ala', 'car', '🚗', ['place'], 4, {
    note: 'ụgbọ = vehicle; ụgbọ elu (vessel of the sky) = airplane.',
  }),

  // ── Places & directions ───────────────────────────────────────────
  w('uka', 'ụka', 'church', '⛪', ['place'], 4),
  w('ulo-akwukwo', 'ụlọ akwụkwọ', 'school', '🏫', ['place', 'school'], 4),
  w('ulo-ogwu', 'ụlọ ọgwụ', 'hospital', '🏥', ['place', 'health'], 4, { note: 'Literally "house of medicine".' }),
  w('ogwu', 'ọgwụ', 'medicine', '💊', ['health'], 5, {
    note: 'In Igbo you "drink" medicine: ṅụọ ọgwụ.',
  }),
  w('obodo', 'obodo', 'town / hometown / country', '🏘️', ['place'], 4, {
    note: 'Going to "obodo" often means going home to the village.',
  }),
  w('uzo', 'ụzọ', 'road / way', '🛣️', ['place'], 4),
  w('ebe-a', 'ebe a', 'here', '📍', ['place'], 4, { note: 'Literally "this place".' }),
  w('ebe-ahu', 'ebe ahụ', 'there', '👉🏾', ['place'], 4, { note: 'Literally "that place".' }),
  w('aka-nri', 'aka nri', 'right (side)', '➡️', ['place', 'direction'], 4, {
    note: "Literally 'food hand' — the hand you eat with. n'aka nri = on the right.",
  }),
  w('aka-ekpe', 'aka ekpe', 'left (side)', '⬅️', ['place', 'direction'], 4, { note: "n'aka ekpe = on the left." }),
  w('nihu', "n'ihu", 'ahead / in front', '⬆️', ['place', 'direction'], 4, { note: "Gaa n'ihu = go straight on." }),
  w('nso', 'nso', 'near', '🤏🏾', ['place', 'direction'], 4, { note: "Ọ dị nso = it's near." }),
  w('ala', 'ala', 'ground / land', '🌍', ['place', 'nature'], 2, { note: 'Nọdụ ala = sit down (literally "sit the ground").' }),

  // ── Verbs (command forms) ─────────────────────────────────────────
  w('bia', 'bịa', 'come', '🫴🏾', ['verb'], 2, { note: 'Ọ bịara = she/he came.' }),
  w('gaa', 'gaa', 'go', '🚶🏾', ['verb'], 4, {
    note: 'Ọ gara = she/he went. Many people also say jee (go): M ga-eje = I will go.',
  }),
  w('rie', 'rie', 'eat', '😋', ['verb', 'food'], 3, { note: 'M na-eri = I am eating. O riri = she/he ate.' }),
  w('nuo', 'ṅụọ', 'drink', '🥤', ['verb', 'food'], 3, {
    note: 'ṅ is the "ng" in "sing" — even at the start of a word. M na-aṅụ = I am drinking.',
  }),
  w('hu', 'hụ', 'see', '👀', ['verb'], 7, { note: "hụ n'anya = love (literally 'see in the eye')." }),
  w('mara', 'mara', 'know', '🧠', ['verb'], 2, { note: "Amaghị m = I don't know." }),
  w('cho', 'chọ', 'want / look for', '🔎', ['verb'], 3, { note: 'Achọrọ m… or M chọrọ… = I want…' }),
  w('nye', 'nye', 'give', '🎁', ['verb'], 3, { note: 'Nye m = give me.' }),
  w('kwuo', 'kwuo', 'say / speak', '💬', ['verb'], 2, { note: 'Kwuo ya ọzọ = say it again.' }),
  w('si-said', 'sị', 'said (before quoted words)', '💬', ['verb', 'story'], 3, { note: 'Stories use it before speech: Nne ya sị: "Daalụ!" = Her mother said: "Thanks!"' }),
  w('niile', 'niile', 'all / every', undefined, ['story'], 3, { note: 'Comes after the noun: nri niile = all the food.' }),
  w('nu', 'nụ', 'hear', '👂🏾', ['verb'], 7, { note: 'Ị nụrụ? = Did you hear?' }),
  w('guo', 'gụọ', 'read / count', '📖', ['verb', 'school'], 7, { note: 'The same verb means read and count.' }),
  w('dee', 'dee', 'write', '✍🏾', ['verb', 'school'], 7),
  w('zuta', 'zụta', 'buy', '🛍️', ['verb', 'market'], 3, { note: 'M ga-azụta ya = I will buy it.' }),
  w('ree', 'ree', 'sell', '🏪', ['verb', 'market'], 3, { note: 'Ị na-ere ji? = Do you sell yam?' }),
  w('nodu', 'nọdụ', 'sit / stay', '🪑', ['verb'], 2, { note: 'Nọdụ ala = sit down — what a host says to a guest.' }),
  w('saa', 'saa', 'wash', '🧼', ['verb', 'home'], 7, { note: 'Saa aka = wash your hands; saa ahụ = bathe.' }),
  w('were', 'were', 'take', '✋🏾', ['verb', 'market'], 3, { note: 'Were ya = take it / here you are.' }),
  w('muta', 'mụta', 'learn', '🎓', ['verb', 'school'], 2, { note: 'M na-amụ Igbo = I am learning Igbo.' }),
  w('ghota', 'ghọta', 'understand', '💡', ['verb', 'school'], 1, {
    note: "Aghọtaghị m = I don't understand. gh is a soft, throaty g.",
  }),
  w('nwere', 'nwere', 'have', '🤲🏾', ['verb'], 2, { note: "Enwere m… = I have…; Enweghị m… = I don't have…" }),
  w('bu', 'bụ', 'be (is / am / are)', '🟰', ['verb'], 1, { note: 'Links two nouns: Aha m bụ Ada.' }),
  w('di-be', 'dị', 'be (a state or a place)', '📍', ['verb'], 2, {
    note: "For how or where something is: Ọ dị mma (it's good), Ọ dị nso (it's near).",
  }),
  w('no-be', 'nọ', 'be at (a place)', '🏡', ['verb'], 7, { note: "Mostly for people: Nne m nọ n'ụlọ = my mother is at home." }),
  w('bi', 'bi', 'live (reside)', '🏡', ['verb'], 2, { note: 'M bi na Enugu = I live in Enugu.' }),
  w('oru', 'ọrụ', 'work / job', '💼', ['verb', 'people'], 7, { note: 'Ọ na-arụ ọrụ = she/he is working.' }),

  // ── Describing & feelings ─────────────────────────────────────────
  w('oma', 'ọma', 'good', '✨', ['describe'], 2, { note: 'Comes after the noun: ụtụtụ ọma = good morning.' }),
  w('ojoo', 'ọjọọ', 'bad', '👎🏾', ['describe'], 8, { note: 'After the noun: ihe ọjọọ = a bad thing.' }),
  w('mma', 'mma', 'goodness / beauty', '🌸', ['describe'], 2, {
    note: "Ọ dị mma = it's good / I'm fine. With a different tone, mma also means knife.",
  }),
  w('nnukwu', 'nnukwu', 'big', '🐘', ['describe'], 7, { note: 'Before the noun: nnukwu ụlọ = a big house.' }),
  w('obere', 'obere', 'small', '🐜', ['describe'], 7, { note: 'Before the noun: obere nwa = a small child.' }),
  w('uto', 'ụtọ', 'sweetness / tasty', '🍯', ['describe', 'feeling'], 8, {
    note: "Ọ tọrọ ụtọ = it's delicious. Obi dị m ụtọ = I'm happy (my heart is sweet).",
  }),
  w('ezigbo', 'ezigbo', 'good / dear / true', '💛', ['describe'], 8, { note: 'Before the noun: ezigbo enyi = a true friend.' }),
  w('ngwa-ngwa', 'ngwa ngwa', 'quickly', '⚡', ['describe'], 5),
  w('nwayoo', 'nwayọọ', 'slowly / gently', '🐌', ['describe'], 5, {
    note: 'Jiri nwayọọ kwuo = speak slowly. Nwayọọ nwayọọ = take it easy.',
  }),
  w('ntakiri', 'ntakịrị', 'a little', '🤏🏾', ['describe'], 2),
  w('aguu', 'agụụ', 'hunger', '🍽️', ['feeling', 'food'], 3, { note: "Agụụ na-agụ m = I'm hungry." }),
  w('ike', 'ike', 'strength / energy', '💪🏾', ['feeling'], 5, { note: "Ike gwụrụ m = I'm tired (my strength has run out)." }),
  w('ujo', 'ụjọ', 'fear', '😨', ['feeling'], 5, { note: "Ụjọ na-atụ m = I'm afraid." }),
  w('iwe', 'iwe', 'anger', '😠', ['feeling'], 5, { note: "Iwe na-ewe m = I'm angry." }),
  w('oyi', 'oyi', 'cold', '🥶', ['feeling', 'weather'], 5, { note: "Oyi na-atụ m = I'm cold." }),

  // ── Colours ───────────────────────────────────────────────────────
  w('ocha', 'ọcha', 'white / clean', '⚪', ['colour'], 8),
  w('ojii', 'ojii', 'black', '⚫', ['colour'], 8, { note: 'Not ọjị (kola) — listen for the vowels.' }),
  w('uhie', 'uhie', 'red', '🔴', ['colour'], 8, { note: 'People also say ọbara ọbara ("like blood").' }),
  w('odo', 'odo', 'yellow', '🟡', ['colour'], 8),
  w('akwukwo-ndu', 'akwụkwọ ndụ', 'green', '🟢', ['colour'], 8, { note: 'Literally "living leaf".' }),

  // ── Animals ───────────────────────────────────────────────────────
  w('nkita', 'nkịta', 'dog', '🐕', ['animal'], 6),
  w('nwamba', 'nwamba', 'cat', '🐈', ['animal'], 6, { note: 'Also pusi.' }),
  w('ewu', 'ewu', 'goat', '🐐', ['animal'], 6),
  w('okuko', 'ọkụkọ', 'chicken', '🐔', ['animal'], 6),
  w('ehi', 'ehi', 'cow', '🐄', ['animal'], 6),
  w('mbe', 'mbe', 'tortoise', '🐢', ['animal', 'culture'], 6, {
    note: 'The clever trickster of many Igbo folktales. Hum the m: m-be.',
  }),
  w('nnunu', 'nnụnụ', 'bird', '🐦', ['animal'], 6),
  w('agwo', 'agwọ', 'snake', '🐍', ['animal'], 6, { note: 'gw is a g with rounded lips.' }),

  // ── Weather & nature ──────────────────────────────────────────────
  w('anwu', 'anwụ', 'sunshine / sun', '☀️', ['weather'], 6, { note: 'Anwụ na-acha = the sun is shining.' }),
  w('igwe', 'igwe', 'sky', '🌤️', ['weather'], 6, {
    note: 'Also means a crowd (Igwe bụ ike — unity is strength) and is a title for a traditional ruler.',
  }),
  w('osisi', 'osisi', 'tree / stick', '🌳', ['nature'], 6),
  w('udu-mmiri', 'udu mmiri', 'rainy season', '☔', ['weather'], 6),
  w('okochi', 'ọkọchị', 'dry season', '🏜️', ['weather'], 6),

  // ── Language ──────────────────────────────────────────────────────
  w('igbo', 'Igbo', 'Igbo (people / language)', '🇳🇬', ['language'], 1, {
    note: "n'Igbo = in Igbo. The gb is one sound: lips closed and back of the tongue up at once.",
  }),
  w('bekee', 'Bekee', 'English / a foreigner', '🇬🇧', ['language'], 2, {
    note: 'Means the English language, and also a white or foreign person.',
  }),
  w('asusu', 'asụsụ', 'language', '🗣️', ['language'], 2, { note: 'Asụsụ Igbo = the Igbo language.' }),
  w('okwu', 'okwu', 'word / speech', '💬', ['language'], 8),

  // ── Question words ────────────────────────────────────────────────
  w('gini', 'gịnị', 'what?', '🤔', ['question'], 1),
  w('ebee', 'ebee', 'where?', '🗺️', ['question'], 2, { note: 'Ebee ka ahịa dị? = Where is the market?' }),
  w('olee', 'olee', 'which? / where?', '👆🏾', ['question'], 4, { note: 'Olee mgbe? = When? (which time)' }),
  w('ole', 'ole', 'how many? / how much?', '🔢', ['question', 'market'], 3, { note: 'Ole ka ọ bụ? = How much is it?' }),
  w('maka-gini', 'maka gịnị', 'why?', '🤷🏾', ['question'], 8, { note: 'Literally "for what".' }),
];
