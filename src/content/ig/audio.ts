import type { AudioClip } from '../types';

// Native Igbo recordings by Chizoba Obasi, from the "Igbo Blind Spot Dataset"
// (github.com/chizkidd/igbo-asr-tonal-evaluation), CC BY 4.0.
// Changes made: some files are played as time segments to isolate single words.
const C = 'Chizoba Obasi, CC BY 4.0';
const f = (n: string) => `/audio/ig/${n}.m4a`;
const seg = (file: string, start: number, end: number, text: string): AudioClip => ({
  src: f(file),
  start,
  end,
  text,
  credit: C,
});
const whole = (file: string, text: string): AudioClip => ({ src: f(file), text, credit: C });

export const igAudio: Record<string, AudioClip> = {
  // Greetings
  'greet-all': whole('02_script_formal', 'Nnọọ. Kedu ka ị mere? Ọ dị mma. Daalụ.'),
  'greet-nnoo': seg('02_script_formal', 1.32, 1.85, 'Nnọọ'),
  'greet-kedu': seg('02_script_formal', 2.2, 3.15, 'Kedu ka ị mere?'),
  'greet-odimma': seg('02_script_formal', 3.58, 4.22, 'Ọ dị mma'),
  'greet-daalu': seg('02_script_formal', 4.78, 5.3, 'Daalụ'),
  // Introductions
  'intro-names': whole('01_script_names', 'Aha m bụ Chukwuemeka. Nna m bụ Obiora. Nne m bụ Ngozi.'),
  'intro-aham': seg('01_script_names', 1.6, 3.45, 'Aha m bụ Chukwuemeka.'),
  'intro-nnam': seg('01_script_names', 4.12, 5.92, 'Nna m bụ Obiora.'),
  'intro-nnem': seg('01_script_names', 6.48, 7.9, 'Nne m bụ Ngozi.'),
  'intro-slow': whole('05_script_slow', 'Aha m bụ Chizoba. Kedu ka ị mere taa? Ọ dị mma.'),
  // Numbers 1–10
  'num-all': whole('03_script_numbers', 'Otu, abụọ, atọ, anọ, ise, isii, asaa, asatọ, itoolu, iri.'),
  'num-1': seg('03_script_numbers', 1.84, 2.32, 'otu'),
  'num-2': seg('03_script_numbers', 2.59, 3.16, 'abụọ'),
  'num-3': seg('03_script_numbers', 3.56, 4.06, 'atọ'),
  'num-4': seg('03_script_numbers', 4.44, 4.98, 'anọ'),
  'num-5': seg('03_script_numbers', 5.45, 5.99, 'ise'),
  'num-6': seg('03_script_numbers', 6.5, 7.08, 'isii'),
  'num-7': seg('03_script_numbers', 7.63, 8.22, 'asaa'),
  'num-8': seg('03_script_numbers', 8.65, 9.41, 'asatọ'),
  'num-9': seg('03_script_numbers', 9.87, 10.49, 'itoolu'),
  'num-10': seg('03_script_numbers', 10.99, 11.46, 'iri'),
  // Tone: akwa
  'tone-akwa-all': whole('06_tonal_akwa', 'Akwa ×3, akwà ×3, àkwà ×3, ákwá ×3'),
  'tone-akwa-cloth': seg('06_tonal_akwa', 4.54, 7.64, 'akwà (cloth), three times'),
  'tone-akwa-bed': seg('06_tonal_akwa', 7.86, 11.27, 'àkwà (bed), three times'),
  'tone-akwa-cry': seg('06_tonal_akwa', 11.72, 15.1, 'ákwá (crying), three times'),
  'tone-akwa-cloth-1': seg('06_tonal_akwa', 4.54, 5.34, 'akwà (cloth)'),
  'tone-akwa-bed-1': seg('06_tonal_akwa', 7.86, 8.79, 'àkwà (bed)'),
  'tone-akwa-cry-1': seg('06_tonal_akwa', 11.72, 12.74, 'ákwá (crying)'),
  // Tone/vowel: oke
  'tone-oke-all': whole('07_tonal_oke', 'Oke ×3, òkè ×3, ọkè ×3'),
  'tone-oke-1': seg('07_tonal_oke', 0.86, 3.66, 'oke, three times'),
  'tone-oke-2': seg('07_tonal_oke', 4.33, 7.53, 'òkè, three times'),
  'tone-oke-3': seg('07_tonal_oke', 8.35, 11.2, 'ọkè, three times'),
  // Sentences
  'kola-morning': whole('08_tonal_dense', "Ọ nà-èrì ọ̀jị̀ n'ụ̀tụ̀tụ̀."),
  'kola-morning-flat': whole('09_tonal_flat', "O na-eri oji n'ututu."),
  'proverb-nwanne': whole('04_script_proverb', 'Onye aghala nwanne ya.'),
  'proverb-onwa': whole('18_context_proverb', 'Ọnwa na-agbanwe, anyanwụ na-agbanwe, ma ala adịghị agbanwe.'),
  places: whole('16_context_places', 'M bi na Enugu. Nnà m sị Owerri. M ga Onitsha.'),
  food: whole('17_context_food', 'M na-eri jollof rice na egusi soup. Ọ tọrọ ụtọ.'),
  'cs-shopping': whole('12_codeswitch_ig2en', 'M ga-eje shopping taa. M chọrọ credit card m.'),
  'cs-rice': whole('13_codeswitch_alternate', 'I need rice. M chọrọ ji. I want yam. M chọrọ akpu.'),
  'cs-ulo': whole('14_codeswitch_embedded', 'The ụlọ is beautiful. My ụmụaka are playing.'),
  'cs-ogbo': whole('11_codeswitch_en2ig', "I'm going to the ọgbọ today with my ụmụnne."),
};
