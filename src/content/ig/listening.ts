// Listening lab: one task per native recording (Chizoba Obasi, CC BY 4.0).
export interface ListenTask {
  audio: string; // key in igAudio
  title: string;
  level: number;
  translation: string;
  gist: { q: string; options: string[]; answer: number };
  heard: string[]; // words that are in the clip
  notHeard: string[]; // plausible words that are not
}

export const igListening: ListenTask[] = [
  {
    audio: 'greet-all',
    title: 'A quick hello',
    level: 1,
    translation: 'Welcome. How are you? I’m fine. Thank you.',
    gist: { q: 'What is this?', options: ['A greeting and a thank-you', 'Counting to ten', 'Asking for directions'], answer: 0 },
    heard: ['Nnọọ', 'Kedu', 'mma', 'Daalụ'],
    notHeard: ['Biko', 'ahịa', 'ụlọ'],
  },
  {
    audio: 'num-all',
    title: 'One to ten',
    level: 1,
    translation: 'One, two, three, four, five, six, seven, eight, nine, ten.',
    gist: { q: 'What is the speaker doing?', options: ['Counting from one to ten', 'Naming family members', 'Greeting someone'], answer: 0 },
    heard: ['otu', 'atọ', 'ise', 'iri'],
    notHeard: ['nne', 'mmiri', 'ji'],
  },
  {
    audio: 'intro-names',
    title: 'Names in the family',
    level: 2,
    translation: 'My name is Chukwuemeka. My father is Obiora. My mother is Ngozi.',
    gist: { q: 'Who does the speaker talk about?', options: ['Themselves, their father and their mother', 'Their teacher', 'Their friends at the market'], answer: 0 },
    heard: ['Aha', 'Nna', 'Nne', 'bụ'],
    notHeard: ['nwanne', 'ahịa', 'taa'],
  },
  {
    audio: 'intro-slow',
    title: 'Introducing yourself, slowly',
    level: 2,
    translation: 'My name is Chizoba. How are you today? I’m fine.',
    gist: { q: 'Which word means “today”?', options: ['taa', 'aha', 'mma'], answer: 0 },
    heard: ['Aha m bụ', 'Kedu', 'taa', 'Ọ dị mma'],
    notHeard: ['echi', 'Daalụ', 'nne'],
  },
  {
    audio: 'places',
    title: 'Where I live',
    level: 3,
    translation: 'I live in Enugu. My father is from Owerri. I’m going to Onitsha.',
    gist: { q: 'Which towns do you hear?', options: ['Enugu, Owerri and Onitsha', 'Lagos and Abuja', 'Aba and Nsukka'], answer: 0 },
    heard: ['bi', 'Enugu', 'Owerri', 'Onitsha'],
    notHeard: ['Lagos', 'ahịa', 'ụlọ akwụkwọ'],
  },
  {
    audio: 'food',
    title: 'What I eat',
    level: 3,
    translation: 'I’m eating jollof rice and egusi soup. It’s delicious.',
    gist: { q: 'How does the speaker feel about the food?', options: ['It tastes good', 'It is too hot', 'It is expensive'], answer: 0 },
    heard: ['na-eri', 'egusi', 'ụtọ'],
    notHeard: ['ji', 'mmiri', 'anụ'],
  },
  {
    audio: 'kola-morning',
    title: 'Kola in the morning',
    level: 4,
    translation: 'She/he eats kola nut in the morning.',
    gist: { q: 'When does it happen?', options: ['In the morning', 'At night', 'Tomorrow'], answer: 0 },
    heard: ['na-eri', 'ọjị', 'ụtụtụ'],
    notHeard: ['abalị', 'echi', 'ji'],
  },
  {
    audio: 'cs-rice',
    title: 'Mixing English and Igbo',
    level: 3,
    translation: 'English and Igbo mixed: “I need rice. I want yam (M chọrọ ji). I want yam. I want cassava (M chọrọ akpu).”',
    gist: { q: 'What does “M chọrọ” mean?', options: ['I want', 'I ate', 'I sold'], answer: 0 },
    heard: ['M chọrọ', 'ji', 'akpu'],
    notHeard: ['ofe', 'mmiri', 'anụ'],
  },
  {
    audio: 'cs-shopping',
    title: 'Going shopping',
    level: 4,
    translation: 'I’m going shopping today. I need my credit card.',
    gist: { q: 'What is the plan?', options: ['Going shopping today', 'Cooking dinner', 'Visiting grandma'], answer: 0 },
    heard: ['M ga-eje', 'taa', 'M chọrọ'],
    notHeard: ['echi', 'ahịa', 'ụlọ'],
  },
  {
    audio: 'cs-ulo',
    title: 'The house and the children',
    level: 4,
    translation: 'The house is beautiful. My children are playing.',
    gist: { q: 'What does “ụmụaka” mean?', options: ['children', 'parents', 'friends'], answer: 0 },
    heard: ['ụlọ', 'ụmụaka'],
    notHeard: ['nne', 'ahịa', 'nri'],
  },
  {
    audio: 'cs-ogbo',
    title: 'With my siblings',
    level: 4,
    translation: 'I’m going to the age-grade meeting (ọgbọ) today with my siblings.',
    gist: { q: 'Who is the speaker going with?', options: ['Their siblings (ụmụnne)', 'Their teacher', 'Their neighbours'], answer: 0 },
    heard: ['ọgbọ', 'ụmụnne'],
    notHeard: ['ahịa', 'nna', 'ụka'],
  },
  {
    audio: 'proverb-nwanne',
    title: 'Proverb: don’t forget your sibling',
    level: 5,
    translation: '“Onye aghala nwanne ya”: Let nobody abandon their brother or sister. (Stand by your people.)',
    gist: { q: 'What is the proverb about?', options: ['Not abandoning family', 'Working hard at the farm', 'Saving money'], answer: 0 },
    heard: ['Onye', 'nwanne'],
    notHeard: ['ego', 'ọrụ', 'ahịa'],
  },
  {
    audio: 'proverb-onwa',
    title: 'Proverb: the land does not change',
    level: 6,
    translation: 'The moon changes, the sun changes, but the land does not change.',
    gist: { q: 'What stays the same in the proverb?', options: ['The land', 'The moon', 'The sun'], answer: 0 },
    heard: ['Ọnwa', 'anyanwụ', 'ala'],
    notHeard: ['mmiri', 'osisi', 'ụzọ'],
  },
];
