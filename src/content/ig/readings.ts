import type { ReadingPassage } from '../types';

export const igReadings: ReadingPassage[] = [
  {
    id: 'ig-r-aha-m',
    title: 'Aha m bụ Ada',
    level: 1,
    text: 'Aha m bụ Ada. M si Enugu. Nne m bụ Ngozi. Nna m bụ Obi. Enwere m ụmụnne atọ.',
    translation:
      'My name is Ada. I am from Enugu. My mother is Ngozi. My father is Obi. I have three siblings.',
    questions: [
      { q: 'Where is Ada from?', options: ['Lagos', 'Enugu', 'Owerri'], answer: 1 },
      { q: "What is Ada's mother called?", options: ['Ngozi', 'Ada', 'Obi'], answer: 0 },
      { q: 'How many siblings does Ada have?', options: ['Two', 'Three', 'Four'], answer: 1 },
    ],
  },
  {
    id: 'ig-r-nahia',
    title: "N'ahịa",
    level: 2,
    text: 'Taa, anyị na-aga ahịa. Nne m chọrọ ịzụta ji na ose. Ji dị oke ọnụ taa. Nne m sị: "Belata ya, biko!" Anyị zụtara ji abụọ.',
    translation:
      'Today we are going to the market. My mother wants to buy yam and pepper. Yam is very expensive today. My mother says: "Please lower the price!" We bought two yams.',
    questions: [
      { q: 'What does the mother want to buy?', options: ['Fish and rice', 'Yam and pepper', 'Bread and tea'], answer: 1 },
      { q: 'What is the problem with the yam?', options: ['It is too expensive', 'It is too small', 'There is none'], answer: 0 },
      { q: 'How many yams did they buy?', options: ['One', 'Two', 'Ten'], answer: 1 },
    ],
  },
  {
    id: 'ig-r-ezinulo',
    title: 'Ezinụlọ m',
    level: 3,
    text: 'Anyị bụ mmadụ isii n\'ezinụlọ m. Nna m bụ onye nkụzi. Nne m na-ere akwa n\'ahịa. Nwanne m nwoke na-agụ akwụkwọ. Anyị na-eri nri ọnụ n\'abalị.',
    translation:
      'There are six people in my family. My father is a teacher. My mother sells cloth (ákwà) at the market. My brother is studying. We eat together at night.',
    questions: [
      { q: 'How many people are in the family?', options: ['Four', 'Five', 'Six'], answer: 2 },
      { q: 'What is the father\'s job?', options: ['Teacher', 'Doctor', 'Trader'], answer: 0 },
      {
        q: 'Written without tones, "akwa" can mean several things. What does the mother most likely sell at the market?',
        options: ['Beds', 'Cloth', 'Crying'],
        answer: 1,
      },
    ],
  },
  {
    id: 'ig-r-ubochi-m',
    title: 'Ụbọchị m',
    level: 4,
    text: "N'ụtụtụ, m na-eteta n'elekere isii. M na-asa ahụ. M na-eri nri ụtụtụ. Emesịa, m na-aga ọrụ. N'abalị, m na-agụ akwụkwọ Igbo. Ka chi foo!",
    translation:
      "In the morning I wake up at six o'clock. I have a bath. I eat breakfast. After that, I go to work. At night I read an Igbo book. Good night!",
    questions: [
      { q: 'What time does the writer wake up?', options: ['Five', 'Six', 'Seven'], answer: 1 },
      { q: 'Where does the writer go after breakfast?', options: ['To work', 'To school', 'To church'], answer: 0 },
      { q: 'What does the writer do at night?', options: ['Cooks', 'Reads an Igbo book', 'Goes to the market'], answer: 1 },
    ],
  },
];
