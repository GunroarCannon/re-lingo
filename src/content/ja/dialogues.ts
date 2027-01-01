import type { Dialogue, DialogueNode } from '../types';
import { toKana } from './util';

type Choice = NonNullable<DialogueNode['choices']>[number];

/** NPC line. */
const npc = (text: string, romaji: string, meaning: string, next?: string): DialogueNode => ({
  speaker: 'npc',
  text,
  reading: toKana(text),
  romaji,
  meaning,
  ...(next ? { next } : { end: true }),
});

/** One option for the learner. */
const opt = (
  text: string,
  romaji: string,
  meaning: string,
  correct: boolean,
  feedback: string,
  next: string,
): Choice => ({ text, reading: toKana(text), romaji, meaning, correct, feedback, next });

/** Learner turn: the model answer is the correct option. */
const you = (...choices: Choice[]): DialogueNode => {
  const best = choices.find((c) => c.correct) ?? choices[0];
  return { speaker: 'you', text: best.text, reading: best.reading, romaji: best.romaji, meaning: best.meaning, choices };
};

export const dialogues: Dialogue[] = [
  // 0 — First greetings (unit 1)
  {
    id: 'ja-d-aisatsu',
    title: 'A new classmate',
    level: 1,
    scene: '🎉',
    npc: { name: 'Tanaka', emoji: '🧑' },
    intro: 'It is your first morning at a language school. A classmate comes over. Say good morning, introduce yourself and thank him for a pen.',
    start: 'a1',
    nodes: {
      a1: npc('おはようございます。', 'Ohayō gozaimasu.', 'Good morning.', 'b1'),
      b1: you(
        opt('おはようございます。', 'Ohayō gozaimasu.', 'Good morning.', true, 'Answer a greeting with the same greeting.', 'a2'),
        opt('さようなら。', 'Sayōnara.', 'Goodbye.', false, 'That is goodbye, and the day has just started.', 'a1b'),
        opt('ありがとうございます。', 'Arigatō gozaimasu.', 'Thank you.', false, 'There is nothing to thank him for yet.', 'a2'),
      ),
      a1b: npc('え？おはようございます。', 'E? Ohayō gozaimasu.', 'Huh? Good morning.', 'b1'),
      a2: npc('はじめまして。たなかです。', 'Hajimemashite. Tanaka desu.', "Nice to meet you. I'm Tanaka.", 'b2'),
      b2: you(
        opt('はじめまして。まりです。', 'Hajimemashite. Mari desu.', "Nice to meet you. I'm Mari.", true, 'Say your own name before です.', 'a3'),
        opt('たなかです。', 'Tanaka desu.', "I'm Tanaka.", false, 'That is his name, not yours.', 'a3'),
        opt('すみません。', 'Sumimasen.', 'Excuse me. / Sorry.', false, 'すみません gets attention or says sorry. Give your name.', 'a3'),
      ),
      a3: npc('よろしくお願[ねが]いします。', 'Yoroshiku onegai shimasu.', 'Nice to meet you. (Let’s get along.)', 'b3'),
      b3: you(
        opt('よろしくお願[ねが]いします。', 'Yoroshiku onegai shimasu.', 'Nice to meet you too.', true, 'Say it back. It closes almost every introduction.', 'a4'),
        opt('おはようございます。', 'Ohayō gozaimasu.', 'Good morning.', false, 'You already said good morning.', 'a4'),
        opt('さようなら。', 'Sayōnara.', 'Goodbye.', false, 'Too early for goodbye.', 'a4'),
      ),
      a4: npc('あ、これ、どうぞ。', 'A, kore, dōzo.', 'Oh, here, this is for you. (He hands you a pen.)', 'b4'),
      b4: you(
        opt('ありがとうございます。', 'Arigatō gozaimasu.', 'Thank you very much.', true, 'The polite thank you.', 'a5'),
        opt('どうぞ。', 'Dōzo.', 'Here you go.', false, 'どうぞ offers something. You are the one receiving.', 'a5'),
        opt('はじめまして。', 'Hajimemashite.', 'Nice to meet you.', false, 'You have already met.', 'a5'),
      ),
      a5: npc('いいえ。じゃ、また。', 'Iie. Ja, mata.', 'Not at all. See you later.'),
    },
  },
  // 0b — Asking the time at a bus stop (unit 3)
  {
    id: 'ja-d-nanji',
    title: 'What time is it?',
    level: 2,
    scene: '🏘️',
    npc: { name: 'Sato', emoji: '🧑' },
    intro: 'Your phone has died and you need to know the time. Ask the person at the bus stop, and ask them to say it again slowly.',
    start: 'a1',
    nodes: {
      a0: npc('はい？', 'Hai?', 'Yes?', 'b1'),
      a1: npc('…', '…', '(Someone is waiting next to you.)', 'b0'),
      b0: you(
        opt('すみません。', 'Sumimasen.', 'Excuse me.', true, 'すみません gets a stranger\'s attention politely.', 'a0'),
        opt('さようなら。', 'Sayōnara.', 'Goodbye.', false, 'You haven\'t started talking yet.', 'a0'),
        opt('わかりました。', 'Wakarimashita.', 'Got it.', false, 'Nobody has said anything yet.', 'a0'),
      ),
      b1: you(
        opt('今[いま]何時[なんじ]ですか。', 'Ima nanji desu ka?', 'What time is it now?', true, '何時[なんじ] = what time. 今[いま] = now.', 'a2'),
        opt('三時半[さんじはん]です。', 'Sanji han desu.', "It's half past three.", false, "That tells the time. You're the one asking.", 'a2'),
        opt('これは日本語[にほんご]で何[なん]ですか。', 'Kore wa nihongo de nan desu ka?', 'What is this called in Japanese?', false, 'That asks for a word, not the time.', 'a2'),
      ),
      a2: npc('ええと、三時[さんじ]二十五分[にじゅうごふん]です。', 'Ēto, sanji nijūgo fun desu.', "Um, it's 3:25. (Very fast.)", 'b2'),
      b2: you(
        opt('もう一度[いちど]お願[ねが]いします。', 'Mō ichido onegai shimasu.', 'One more time, please.', true, 'Your most useful sentence as a learner.', 'a3'),
        opt('わかりました。', 'Wakarimashita.', 'Got it.', false, "You didn't catch it. Ask for one more time.", 'a3'),
        opt('ちょっと待[ま]ってください。', 'Chotto matte kudasai.', 'Please wait a moment.', false, 'That asks them to wait. Ask them to say it again.', 'a3'),
      ),
      a3: npc('三時[さんじ]…二十五分[にじゅうごふん]です。', 'Sanji… nijūgo fun desu.', "Three… twenty-five. (Slowly.)", 'b3'),
      b3: you(
        opt('わかりました。ありがとうございます。', 'Wakarimashita. Arigatō gozaimasu.', 'Got it. Thank you very much.', true, 'Say you understood, then thank them.', 'a4'),
        opt('わかりません。', 'Wakarimasen.', "I don't understand.", false, 'They said it slowly and you caught it this time.', 'a4'),
        opt('今[いま]何時[なんじ]ですか。', 'Ima nanji desu ka?', 'What time is it now?', false, 'You just asked that. Thank them.', 'a4'),
      ),
      a4: npc('いいえ。', 'Iie.', 'Not at all.'),
    },
  },
  // 1 — Konbini checkout
  {
    id: 'ja-d-konbini',
    title: 'Konbini checkout',
    level: 1,
    scene: '🏪',
    npc: { name: 'Clerk', emoji: '🧑‍💼' },
    intro: 'You\'re at a convenience store with an onigiri and a bottle of tea. Get through the checkout politely.',
    start: 'n1',
    nodes: {
      n1: npc('いらっしゃいませ。', 'Irasshaimase.', 'Welcome!', 'y1'),
      y1: you(
        opt('これをお願[ねが]いします。', 'Kore o onegai shimasu.', 'These, please.', true, 'Putting your items down with これをお願[ねが]いします is perfect.', 'n2'),
        opt('いらっしゃいませ。', 'Irasshaimase.', 'Welcome!', false, 'That\'s what staff say to customers — you don\'t say it back.', 'n1b'),
        opt('さようなら。', 'Sayōnara.', 'Goodbye.', false, 'You just arrived! That\'s a farewell.', 'n1b'),
      ),
      n1b: npc('…はい？', '…Hai?', '…Sorry? (The clerk looks puzzled.)', 'y1'),
      n2: npc('おにぎりは温[あたた]めますか。', 'Onigiri wa atatamemasu ka?', 'Shall I heat the onigiri?', 'y2'),
      y2: you(
        opt('はい、お願[ねが]いします。', 'Hai, onegai shimasu.', 'Yes, please.', true, 'お願[ねが]いします accepts a service politely.', 'n3'),
        opt('はい、ください。', 'Hai, kudasai.', 'Yes, give me.', false, 'ください asks to be handed an item. For a service like heating, use お願[ねが]いします.', 'n3'),
        opt('温[あたた]めます。', 'Atatamemasu.', 'I will heat it.', false, 'That says YOU will heat it. Just answer はい、お願[ねが]いします.', 'n3'),
      ),
      n3: npc('袋[ふくろ]はご利用[りよう]ですか。', 'Fukuro wa goriyō desu ka?', 'Will you need a bag?', 'y3'),
      y3: you(
        opt('いいえ、大丈夫[だいじょうぶ]です。', 'Iie, daijōbu desu.', 'No, I\'m fine.', true, 'The everyday polite "no thanks". Bags cost a few yen.', 'n4'),
        opt('いいえ、違[ちが]います。', 'Iie, chigaimasu.', 'No, that\'s wrong.', false, '違[ちが]います corrects a fact — it doesn\'t decline an offer.', 'n4'),
        opt('袋[ふくろ]です。', 'Fukuro desu.', 'It\'s a bag.', false, 'That only says "It is a bag."', 'n4'),
      ),
      n4: npc('三百五十円[さんびゃくごじゅうえん]です。', 'Sanbyaku gojū en desu.', 'That\'s 350 yen.', 'y4'),
      y4: you(
        opt('カードでお願[ねが]いします。', 'Kādo de onegai shimasu.', 'By card, please.', true, 'で marks the means of payment. Clear and polite.', 'n5'),
        opt('カードをください。', 'Kādo o kudasai.', 'Please give me a card.', false, 'That asks the clerk to give YOU a card.', 'n5'),
        opt('三百円[さんびゃくえん]です。', 'Sanbyaku en desu.', 'It\'s 300 yen.', false, 'Haggling isn\'t a thing at the konbini — and the price was 350.', 'n5'),
      ),
      n5: npc('ありがとうございました。', 'Arigatō gozaimashita.', 'Thank you very much.', 'y5'),
      y5: you(
        opt('どうも。', 'Dōmo.', 'Thanks.', true, 'A light "thanks" as you leave a shop is just right.', 'n6'),
        opt('いただきます。', 'Itadakimasu.', '(before eating)', false, 'That\'s said right before you eat.', 'n6'),
        opt('おやすみなさい。', 'Oyasuminasai.', 'Good night.', false, 'That\'s for bedtime.', 'n6'),
      ),
      n6: npc('またお越[こ]しくださいませ。', 'Mata okoshi kudasaimase.', 'Please come again.'),
    },
  },
  // 2 — Self-introduction at a meetup
  {
    id: 'ja-d-meetup',
    title: 'Meeting someone new',
    level: 2,
    scene: '🎉',
    npc: { name: 'Yuki', emoji: '🧑' },
    intro: 'At a language-exchange meetup in Tokyo. Introduce yourself to Yuki and keep the chat going.',
    start: 'n1',
    nodes: {
      n1: npc('はじめまして。ゆきです。', 'Hajimemashite. Yuki desu.', 'Nice to meet you. I\'m Yuki.', 'y1'),
      y1: you(
        opt('はじめまして。アレックスです。よろしくお願[ねが]いします。', 'Hajimemashite. Arekkusu desu. Yoroshiku onegai shimasu.', 'Nice to meet you. I\'m Alex. Pleased to meet you.', true, 'The classic three-part introduction.', 'n2'),
        opt('おはよう。アレックスだ。', 'Ohayō. Arekkusu da.', 'Mornin\'. I\'m Alex.', false, 'Too casual for a first meeting, and おはよう is only for mornings.', 'n2'),
        opt('ありがとうございます。', 'Arigatō gozaimasu.', 'Thank you.', false, 'That\'s "thank you" — it doesn\'t introduce you.', 'n2'),
      ),
      n2: npc('よろしくお願[ねが]いします。ご出身[しゅっしん]はどちらですか。', 'Yoroshiku onegai shimasu. Go-shusshin wa dochira desu ka?', 'Nice to meet you. Where are you from?', 'y2'),
      y2: you(
        opt('アメリカから来[き]ました。', 'Amerika kara kimashita.', 'I\'m from America.', true, '〜から来ました, "came from…", is the natural answer.', 'n3'),
        opt('アメリカに行[い]きます。', 'Amerika ni ikimasu.', 'I\'m going to America.', false, 'That says where you\'re going, not where you\'re from.', 'n3'),
        opt('アメリカ人[じん]はどこですか。', 'Amerikajin wa doko desu ka?', 'Where is the American?', false, 'That asks a question instead of answering one.', 'n3'),
      ),
      n3: npc('へえ、そうですか。お仕事[しごと]は？', 'Hē, sō desu ka. O-shigoto wa?', 'Oh, really? And what do you do?', 'y3'),
      y3: you(
        opt('エンジニアです。ゆきさんは？', 'Enjinia desu. Yuki-san wa?', 'I\'m an engineer. And you, Yuki?', true, 'Turning the question back with ゆきさんは？ keeps the conversation going.', 'n4'),
        opt('ゆきです。', 'Yuki desu.', 'I\'m Yuki.', false, 'That\'s the other person\'s name!', 'n4'),
        opt('エンジニアさんです。', 'Enjinia-san desu.', 'I\'m Mr/Ms Engineer.', false, 'Never put さん on yourself or your own job.', 'n4'),
      ),
      n4: npc('私[わたし]は学生[がくせい]です。日本語[にほんご]、上手[じょうず]ですね！', 'Watashi wa gakusei desu. Nihongo, jōzu desu ne!', 'I\'m a student. Your Japanese is great!', 'y4'),
      y4: you(
        opt('いえいえ、まだまだです。', 'Ie ie, mada mada desu.', 'Oh no, I still have a long way to go.', true, 'Modesty is the natural reply to a compliment.', 'n5'),
        opt('はい、上手[じょうず]です。', 'Hai, jōzu desu.', 'Yes, I\'m skilful.', false, 'Agreeing that you\'re skilled sounds boastful in Japanese.', 'n5'),
        opt('すみません。', 'Sumimasen.', 'Sorry.', false, 'No need to apologise for a compliment.', 'n5'),
      ),
      n5: npc('あ、もう時間[じかん]ですね。またお話[はな]ししましょう。', 'A, mō jikan desu ne. Mata o-hanashi shimashō.', 'Oh, it\'s time already. Let\'s talk again.', 'y5'),
      y5: you(
        opt('はい、ぜひ！', 'Hai, zehi!', 'Yes, definitely!', true, 'ぜひ, "by all means", sounds warm and keen.', 'n6'),
        opt('いいえ。', 'Iie.', 'No.', false, 'A flat no would shut the door on a friendly offer.', 'n6'),
        opt('どういたしまして。', 'Dō itashimashite.', 'You\'re welcome.', false, 'Nobody thanked you — that doesn\'t fit.', 'n6'),
      ),
      n6: npc('じゃあ、また。', 'Jā, mata.', 'See you then.'),
    },
  },
  // 3 — Hotel check-in
  {
    id: 'ja-d-hotel',
    title: 'Hotel check-in',
    level: 3,
    scene: '🏨',
    npc: { name: 'Front desk', emoji: '🛎️' },
    intro: 'You\'ve arrived at your hotel in Osaka with a reservation for two nights. Check in and find out what you need.',
    start: 'n1',
    nodes: {
      n1: npc('いらっしゃいませ。チェックインですか。', 'Irasshaimase. Chekkuin desu ka?', 'Welcome. Are you checking in?', 'y1'),
      y1: you(
        opt('はい。予約[よやく]したスミスです。', 'Hai. Yoyaku shita Sumisu desu.', 'Yes. I\'m Smith, I have a reservation.', true, 'Say you have a booking and give your name.', 'n2'),
        opt('はい、チェックアウトです。', 'Hai, chekkuauto desu.', 'Yes, checking out.', false, 'Check-out is the opposite!', 'n2'),
        opt('いいえ、スミスです。', 'Iie, Sumisu desu.', 'No, I\'m Smith.', false, 'いいえ says you\'re NOT checking in.', 'n2'),
      ),
      n2: npc('スミス様[さま]ですね。二泊[にはく]でよろしいですか。', 'Sumisu-sama desu ne. Nihaku de yoroshii desu ka?', 'Ms/Mr Smith. Two nights, correct?', 'y2'),
      y2: you(
        opt('はい、二泊[にはく]です。', 'Hai, nihaku desu.', 'Yes, two nights.', true, '〜泊[はく] counts nights at a hotel.', 'n3'),
        opt('はい、二人[ふたり]です。', 'Hai, futari desu.', 'Yes, two people.', false, '二人[ふたり] means two people; 二泊[にはく] means two nights.', 'n3'),
        opt('二時[にじ]です。', 'Niji desu.', 'It\'s two o\'clock.', false, 'That\'s a time, not a length of stay.', 'n3'),
      ),
      n3: npc('パスポートをお願[ねが]いします。', 'Pasupōto o onegai shimasu.', 'Your passport, please.', 'y3'),
      y3: you(
        opt('はい、どうぞ。', 'Hai, dōzo.', 'Here you are.', true, 'どうぞ is what you say when handing something over.', 'n4'),
        opt('はい、ください。', 'Hai, kudasai.', 'Yes, please give me.', false, 'ください asks to be given something.', 'n4'),
        opt('パスポートはどこですか。', 'Pasupōto wa doko desu ka?', 'Where is the passport?', false, 'You\'re holding it! Just hand it over with どうぞ.', 'n4'),
      ),
      n4: npc('ありがとうございます。お部屋[へや]は五階[ごかい]です。朝食[ちょうしょく]は七時[しちじ]からです。', 'Arigatō gozaimasu. O-heya wa gokai desu. Chōshoku wa shichiji kara desu.', 'Thank you. Your room is on the 5th floor. Breakfast is from seven.', 'y4'),
      y4: you(
        opt('Wi-Fiはありますか。', 'Waifai wa arimasu ka?', 'Is there Wi-Fi?', true, 'Things that exist take あります.', 'n5'),
        opt('Wi-Fiはいますか。', 'Waifai wa imasu ka?', 'Is Wi-Fi (alive) here?', false, 'います is for people and animals. Wi-Fi is a thing: あります.', 'n5'),
        opt('Wi-Fiをください。', 'Waifai o kudasai.', 'Give me Wi-Fi.', false, 'Understandable, but blunt. Ask whether it exists first.', 'n5'),
      ),
      n5: npc('はい、こちらがパスワードです。', 'Hai, kochira ga pasuwādo desu.', 'Yes, here is the password.', 'y5'),
      y5: you(
        opt('エレベーターはどこですか。', 'Erebētā wa doko desu ka?', 'Where is the elevator?', true, 'Xはどこですか — the all-purpose "where is X?".', 'n6'),
        opt('エレベーターはいくらですか。', 'Erebētā wa ikura desu ka?', 'How much is the elevator?', false, 'That asks the price of the elevator!', 'n6'),
        opt('エレベーターをください。', 'Erebētā o kudasai.', 'Please give me an elevator.', false, 'You\'re asking to be handed an elevator.', 'n6'),
      ),
      n6: npc('あちらの右[みぎ]にございます。ごゆっくりどうぞ。', 'Achira no migi ni gozaimasu. Go-yukkuri dōzo.', 'It\'s over there on the right. Please enjoy your stay.'),
    },
  },
  // 4 — Ordering ramen
  {
    id: 'ja-d-ramen',
    title: 'At the ramen shop',
    level: 4,
    scene: '🍜',
    npc: { name: 'Ramen chef', emoji: '🧑‍🍳' },
    intro: 'You walk into a small ramen shop on your own. Get a seat, order a bowl and thank the chef.',
    start: 'n1',
    nodes: {
      n1: npc('いらっしゃいませ！何名様[なんめいさま]ですか。', 'Irasshaimase! Nanmei-sama desu ka?', 'Welcome! How many?', 'y1'),
      y1: you(
        opt('一人[ひとり]です。', 'Hitori desu.', 'Just one.', true, '一人[ひとり] is the counter for one person.', 'n2'),
        opt('一[ひと]つです。', 'Hitotsu desu.', 'One (thing).', false, '一[ひと]つ counts things. People use 一人[ひとり].', 'n2'),
        opt('一時[いちじ]です。', 'Ichiji desu.', 'It\'s one o\'clock.', false, 'That\'s the time, not the number of people.', 'n2'),
      ),
      n2: npc('カウンター席[せき]へどうぞ。ご注文[ちゅうもん]は？', 'Kauntā-seki e dōzo. Go-chūmon wa?', 'Please take a counter seat. What would you like?', 'y2'),
      y2: you(
        opt('しょうゆラーメンを一[ひと]つお願[ねが]いします。', 'Shōyu rāmen o hitotsu onegai shimasu.', 'One soy-sauce ramen, please.', true, 'Item を number お願[ねが]いします — the ordering formula.', 'n3'),
        opt('しょうゆラーメンが食[た]べます。', 'Shōyu rāmen ga tabemasu.', 'Soy ramen eats.', false, 'This needs を, and "I eat" isn\'t an order. Use をお願[ねが]いします.', 'n3'),
        opt('しょうゆラーメンはどこですか。', 'Shōyu rāmen wa doko desu ka?', 'Where is the soy ramen?', false, 'It\'s on its way once you order it!', 'n3'),
      ),
      n3: npc('麺[めん]の硬[かた]さはどうしますか。', 'Men no katasa wa dō shimasu ka?', 'How firm would you like your noodles?', 'y3'),
      y3: you(
        opt('普通[ふつう]でお願[ねが]いします。', 'Futsū de onegai shimasu.', 'Regular, please.', true, '普通[ふつう]で is the safe choice. Firm is 硬[かた]めで, soft is 柔らかめで.', 'n4'),
        opt('はい。', 'Hai.', 'Yes.', false, 'It\'s a "how" question, so はい doesn\'t answer it.', 'n4'),
        opt('硬[かた]いです。', 'Katai desu.', 'It\'s hard.', false, 'That describes something. To order, say 硬[かた]めでお願[ねが]いします.', 'n4'),
      ),
      n4: npc('お待[ま]たせしました！熱[あつ]いので気[き]をつけてください。', 'Omatase shimashita! Atsui node ki o tsukete kudasai.', 'Sorry for the wait! It\'s hot, so be careful.', 'y4'),
      y4: you(
        opt('いただきます！', 'Itadakimasu!', '(before eating)', true, 'Exactly what to say as the bowl arrives.', 'n5'),
        opt('ごちそうさまでした。', 'Gochisōsama deshita.', 'Thanks for the meal.', false, 'That\'s for AFTER you finish.', 'n5'),
        opt('おかえりなさい。', 'Okaerinasai.', 'Welcome home.', false, 'That greets someone coming home.', 'n5'),
      ),
      n5: npc('いかがでしたか。', 'Ikaga deshita ka?', 'How was it?', 'y5'),
      y5: you(
        opt('とてもおいしかったです。ごちそうさまでした。', 'Totemo oishikatta desu. Gochisōsama deshita.', 'It was really delicious. Thank you for the meal.', true, 'Past adjective + ごちそうさま — the perfect goodbye.', 'n6'),
        opt('とてもおいしいでした。', 'Totemo oishii deshita.', 'It was delicious (wrong form).', false, 'The past of おいしい is おいしかった, not おいしいでした.', 'n6'),
        opt('まずいです。', 'Mazui desu.', 'It tastes bad.', false, 'まずい means it tastes bad. Ouch!', 'n6'),
      ),
      n6: npc('ありがとうございました！', 'Arigatō gozaimashita!', 'Thank you very much!'),
    },
  },
  // 5 — Shopping for clothes
  {
    id: 'ja-d-clothes',
    title: 'Shopping for a shirt',
    level: 5,
    scene: '👕',
    npc: { name: 'Shop assistant', emoji: '🧑‍💼' },
    intro: 'You\'re in a clothes shop looking for a white shirt. Describe what you want, try it on and buy it.',
    start: 'n1',
    nodes: {
      n1: npc('いらっしゃいませ。何[なに]かお探[さが]しですか。', 'Irasshaimase. Nanika o-sagashi desu ka?', 'Welcome. Are you looking for anything?', 'y1'),
      y1: you(
        opt('はい、白[しろ]いシャツを探[さが]しています。', 'Hai, shiroi shatsu o sagashite imasu.', 'Yes, I\'m looking for a white shirt.', true, '〜を探[さが]しています, "I\'m looking for…", is ideal in shops.', 'n2'),
        opt('白[しろ]いのシャツをください。', 'Shiroi no shatsu o kudasai.', 'White-of shirt, please.', false, 'No の between an い-adjective and its noun: 白[しろ]いシャツ.', 'n2'),
        opt('いいえ、シャツを探[さが]しています。', 'Iie, shatsu o sagashite imasu.', 'No, I\'m looking for a shirt.', false, 'Starting with いいえ contradicts what you say next.', 'n2'),
      ),
      n2: npc('こちらはいかがですか。', 'Kochira wa ikaga desu ka?', 'How about this one?', 'y2'),
      y2: you(
        opt('ちょっと大[おお]きいですね。もっと小[ちい]さいのはありますか。', 'Chotto ōkii desu ne. Motto chiisai no wa arimasu ka?', 'It\'s a bit big. Do you have a smaller one?', true, '小[ちい]さいの = "a small one". Very natural.', 'n3'),
        opt('ちょっと大[おお]きいなです。', 'Chotto ōkii na desu.', 'It\'s a bit big (wrong form).', false, 'い-adjectives never take な before です.', 'n3'),
        opt('大[おお]きくないです。小[ちい]さいのはありますか。', 'Ōkikunai desu. Chiisai no wa arimasu ka?', 'It\'s not big. Do you have a smaller one?', false, 'If it isn\'t big, why ask for a smaller one?', 'n3'),
      ),
      n3: npc('はい、Sサイズもございます。', 'Hai, esu saizu mo gozaimasu.', 'Yes, we also have a size S.', 'y3'),
      y3: you(
        opt('試着[しちゃく]してもいいですか。', 'Shichaku shite mo ii desu ka?', 'May I try it on?', true, 'てもいいですか asks permission.', 'n4'),
        opt('試着[しちゃく]しますか。', 'Shichaku shimasu ka?', 'Will you try it on?', false, 'That asks the assistant whether THEY will try it on.', 'n4'),
        opt('試着[しちゃく]はいくらですか。', 'Shichaku wa ikura desu ka?', 'How much is trying on?', false, 'Trying on is free!', 'n4'),
      ),
      n4: npc('はい、どうぞ。…いかがですか。', 'Hai, dōzo. …Ikaga desu ka?', 'Sure, go ahead. …How is it?', 'y4'),
      y4: you(
        opt('ちょうどいいです。これにします。', 'Chōdo ii desu. Kore ni shimasu.', 'It fits just right. I\'ll take this one.', true, 'これにします = "I\'ll go with this one".', 'n5'),
        opt('ちょうどいいでした。', 'Chōdo ii deshita.', 'It was just right (wrong form).', false, 'The past of いい is よかった — and it still fits now, so use the present.', 'n5'),
        opt('これをします。', 'Kore o shimasu.', 'I\'ll do this.', false, 'To choose something, say これにします with に.', 'n5'),
      ),
      n5: npc('ありがとうございます。三千円[さんぜんえん]になります。', 'Arigatō gozaimasu. Sanzen en ni narimasu.', 'Thank you. That comes to 3,000 yen.', 'y5'),
      y5: you(
        opt('カードでもいいですか。', 'Kādo de mo ii desu ka?', 'Is a card OK?', true, 'でもいいですか checks whether something is acceptable.', 'n6'),
        opt('カードがありますか。', 'Kādo ga arimasu ka?', 'Do you have a card?', false, 'That asks whether THEY have a card.', 'n6'),
        opt('高[たか]かったです。', 'Takakatta desu.', 'It was expensive.', false, 'A bit rude to say at the till!', 'n6'),
      ),
      n6: npc('はい、もちろんです。ありがとうございました！', 'Hai, mochiron desu. Arigatō gozaimashita!', 'Yes, of course. Thank you very much!'),
    },
  },
  // 6 — Directions at a station
  {
    id: 'ja-d-directions',
    title: 'Lost at the station',
    level: 6,
    scene: '🚉',
    npc: { name: 'Station staff', emoji: '🧑‍✈️' },
    intro: 'You\'re at Ueno Station and want to reach Asakusa. Stop a member of staff and get directions.',
    start: 'y1',
    nodes: {
      y1: you(
        opt('すみません、ちょっといいですか。', 'Sumimasen, chotto ii desu ka?', 'Excuse me, do you have a moment?', true, 'The polite way to stop someone.', 'n1'),
        opt('おい！', 'Oi!', 'Hey, you!', false, 'Very rude — only for close friends, if at all.', 'n1'),
        opt('さようなら。', 'Sayōnara.', 'Goodbye.', false, 'You haven\'t even started talking!', 'n1'),
      ),
      n1: npc('はい、どうしましたか。', 'Hai, dō shimashita ka?', 'Yes, how can I help?', 'y2'),
      y2: you(
        opt('浅草[あさくさ]へはどうやって行[い]きますか。', 'Asakusa e wa dō yatte ikimasu ka?', 'How do I get to Asakusa?', true, 'どうやって行[い]きますか asks for the route.', 'n2'),
        opt('浅草[あさくさ]はどうですか。', 'Asakusa wa dō desu ka?', 'How is Asakusa?', false, 'That asks for an opinion of Asakusa.', 'n2'),
        opt('浅草[あさくさ]に来[き]ました。', 'Asakusa ni kimashita.', 'I came to Asakusa.', false, 'That says you\'ve already arrived.', 'n2'),
      ),
      n2: npc('銀座線[ぎんざせん]に乗[の]ってください。三番線[さんばんせん]です。', 'Ginza-sen ni notte kudasai. Sanbansen desu.', 'Take the Ginza Line. It\'s platform 3.', 'y3'),
      y3: you(
        opt('三番線[さんばんせん]はどこですか。', 'Sanbansen wa doko desu ka?', 'Where is platform 3?', true, 'A natural follow-up question.', 'n3'),
        opt('銀座線[ぎんざせん]に乗[の]りました。', 'Ginza-sen ni norimashita.', 'I rode the Ginza Line.', false, 'Past tense — you haven\'t ridden it yet.', 'n3'),
        opt('三番[さんばん]をください。', 'Sanban o kudasai.', 'Number three, please.', false, 'You\'re not ordering a meal!', 'n3'),
      ),
      n3: npc('この階段[かいだん]を下[お]りて、左[ひだり]に行[い]ってください。', 'Kono kaidan o orite, hidari ni itte kudasai.', 'Go down these stairs and then go left.', 'y4'),
      y4: you(
        opt('下[お]りて、左[ひだり]ですね。', 'Orite, hidari desu ne.', 'Down, then left — right?', true, 'Repeating key info with ね to confirm is very natural.', 'n4'),
        opt('上[のぼ]って、右[みぎ]ですね。', 'Nobotte, migi desu ne.', 'Up, then right — right?', false, 'Opposite! The directions were down and left.', 'n4'),
        opt('左[ひだり]が下[お]りますか。', 'Hidari ga orimasu ka?', 'Does the left go down?', false, 'Confusing — just repeat the steps back.', 'n4'),
      ),
      n4: npc('そうです。浅草[あさくさ]まで十五分[じゅうごふん]ぐらいです。', 'Sō desu. Asakusa made jūgofun gurai desu.', 'That\'s right. It\'s about 15 minutes to Asakusa.', 'y5'),
      y5: you(
        opt('乗[の]り換[か]えはありますか。', 'Norikae wa arimasu ka?', 'Is there a transfer?', true, 'Always worth asking on Tokyo\'s trains.', 'n5'),
        opt('乗[の]り換[か]えがいますか。', 'Norikae ga imasu ka?', 'Is a transfer (alive) there?', false, 'います is for living things. A transfer takes あります.', 'n5'),
        opt('十五分[じゅうごふん]ください。', 'Jūgofun kudasai.', 'Give me 15 minutes.', false, 'That doesn\'t fit here.', 'n5'),
      ),
      n5: npc('いいえ、乗[の]り換[か]えなしで行[い]けますよ。', 'Iie, norikae nashi de ikemasu yo.', 'No, you can go without changing.', 'y6'),
      y6: you(
        opt('助[たす]かりました。ありがとうございます。', 'Tasukarimashita. Arigatō gozaimasu.', 'That really helped. Thank you.', true, '助[たす]かりました is a warm "you saved me".', 'n6'),
        opt('どういたしまして。', 'Dō itashimashite.', 'You\'re welcome.', false, 'That\'s what the helper says, not you.', 'n6'),
        opt('行[い]ってきます。', 'Ittekimasu.', 'I\'m off!', false, 'That\'s for leaving home.', 'n6'),
      ),
      n6: npc('お気[き]をつけて。', 'O-ki o tsukete.', 'Take care.'),
    },
  },
  // 7 — Weekend plans (casual)
  {
    id: 'ja-d-weekend',
    title: 'Weekend plans with a friend',
    level: 7,
    scene: '🎆',
    npc: { name: 'Kenta', emoji: '🧑' },
    intro: 'Your friend Kenta messages you about the weekend. Friends talk in casual (plain) Japanese, so answer casually.',
    start: 'n1',
    nodes: {
      n1: npc('ねえ、週末[しゅうまつ]、何[なに]か予定[よてい]ある？', 'Nē, shūmatsu, nanika yotei aru?', 'Hey, got any plans this weekend?', 'y1'),
      y1: you(
        opt('ううん、特[とく]にないよ。どうして？', 'Uun, toku ni nai yo. Dōshite?', 'Nah, nothing special. Why?', true, 'ううん = casual "no"; よ adds a friendly push.', 'n2'),
        opt('いいえ、ございません。', 'Iie, gozaimasen.', 'No, I have none (very formal).', false, 'Super-formal keigo with a friend sounds cold — or like a joke.', 'n2'),
        opt('週末[しゅうまつ]です。', 'Shūmatsu desu.', 'It\'s the weekend.', false, 'That doesn\'t answer the question.', 'n2'),
      ),
      n2: npc('土曜日[どようび]に花火大会[はなびたいかい]があるんだ。一緒[いっしょ]に行[い]かない？', 'Doyōbi ni hanabi taikai ga aru n da. Issho ni ikanai?', 'There\'s a fireworks festival on Saturday. Wanna go together?', 'y2'),
      y2: you(
        opt('いいね！行[い]こう！', 'Ii ne! Ikō!', 'Sounds great! Let\'s go!', true, '行[い]こう is the casual "let\'s go" (volitional form).', 'n3'),
        opt('行[い]きません。', 'Ikimasen.', 'I won\'t go.', false, 'A flat polite refusal — sounds like a rejection.', 'n3'),
        opt('花火[はなび]を食[た]べたい！', 'Hanabi o tabetai!', 'I want to eat fireworks!', false, 'You can\'t eat fireworks!', 'n3'),
      ),
      n3: npc('何時[なんじ]に会[あ]う？', 'Nanji ni au?', 'What time shall we meet?', 'y3'),
      y3: you(
        opt('六時[ろくじ]はどう？', 'Rokuji wa dō?', 'How about six?', true, '〜はどう？ is a casual "how about…?"', 'n4'),
        opt('六時[ろくじ]でございます。', 'Rokuji de gozaimasu.', 'It is six o\'clock (very formal).', false, 'Way too formal for a friend.', 'n4'),
        opt('六時間[ろくじかん]会[あ]おう。', 'Rokujikan aō.', 'Let\'s meet for six hours.', false, '六時間[ろくじかん] means six HOURS. Six o\'clock is 六時[ろくじ].', 'n4'),
      ),
      n4: npc('いいよ。駅[えき]の改札[かいさつ]で待[ま]ってるね。浴衣[ゆかた]、着[き]る？', 'Ii yo. Eki no kaisatsu de matteru ne. Yukata, kiru?', 'OK. I\'ll wait at the station ticket gates. Will you wear a yukata?', 'y4'),
      y4: you(
        opt('着[き]たいけど、持[も]ってないんだ。', 'Kitai kedo, mottenai n da.', 'I\'d like to, but I don\'t have one.', true, 'けど softens it, and 〜んだ explains.', 'n5'),
        opt('着[き]たことがある。', 'Kita koto ga aru.', 'I have worn one before.', false, 'That\'s about past experience, not Saturday.', 'n5'),
        opt('浴衣[ゆかた]は着[き]ませんでした。', 'Yukata wa kimasen deshita.', 'I didn\'t wear a yukata.', false, 'Past and polite — doesn\'t fit a plan for Saturday.', 'n5'),
      ),
      n5: npc('じゃあ、うちに一枚[いちまい]あるから、貸[か]してあげるよ。', 'Jā, uchi ni ichimai aru kara, kashite ageru yo.', 'Then I\'ll lend you one — we have a spare at home.', 'y5'),
      y5: you(
        opt('本当[ほんとう]？ありがとう！助[たす]かる！', 'Hontō? Arigatō! Tasukaru!', 'Really? Thanks! That\'s a big help!', true, 'Warm, casual thanks.', 'n6'),
        opt('結構[けっこう]です。', 'Kekkō desu.', 'No, thank you (formal).', false, 'A stiff, formal refusal of a kind offer.', 'n6'),
        opt('貸[か]してくださいませ。', 'Kashite kudasaimase.', 'Kindly lend it (shop-staff style).', false, 'That\'s shop-staff keigo — odd between friends.', 'n6'),
      ),
      n6: npc('じゃあ、土曜日[どようび]ね！楽[たの]しみ！', 'Jā, doyōbi ne! Tanoshimi!', 'Saturday, then! Can\'t wait!'),
    },
  },
  // 8 — LINE chat about a movie (casual)
  {
    id: 'ja-d-line-movie',
    title: 'LINE chat: that movie',
    level: 8,
    scene: '💬',
    npc: { name: 'Mio', emoji: '🙂' },
    intro: 'Your friend Mio messages you on LINE about the film you saw yesterday. Keep it casual and avoid spoilers.',
    start: 'n1',
    nodes: {
      n1: npc('昨日[きのう]の映画[えいが]、どうだった？', 'Kinō no eiga, dō datta?', 'How was the movie yesterday?', 'y1'),
      y1: you(
        opt('めっちゃ面白[おもしろ]かった！', 'Metcha omoshirokatta!', 'It was SO good!', true, 'めっちゃ = "super" in casual speech.', 'n2'),
        opt('面白[おもしろ]いでした。', 'Omoshiroi deshita.', 'It was interesting (wrong form).', false, 'The past of 面白[おもしろ]い is 面白[おもしろ]かった.', 'n2'),
        opt('映画[えいが]を見[み]ることができる。', 'Eiga o miru koto ga dekiru.', 'I can watch movies.', false, 'That\'s about ability, not the film.', 'n2'),
      ),
      n2: npc('いいなあ。最後[さいご]、泣[な]いた？', 'Ii nā. Saigo, naita?', 'Lucky you. Did you cry at the end?', 'y2'),
      y2: you(
        opt('ちょっと泣[な]いちゃった（笑[わら]）', 'Chotto naichatta (wara)', 'I cried a little, haha.', true, '〜ちゃった = "ended up doing"; （笑[わら]） works like "lol".', 'n3'),
        opt('泣[な]かせた。', 'Nakaseta.', 'I made someone cry.', false, 'That\'s the causative: you made someone else cry!', 'n3'),
        opt('泣[な]かれた。', 'Nakareta.', 'Someone cried on me.', false, 'That\'s the passive — someone cried and it bothered you.', 'n3'),
      ),
      n3: npc('主人公[しゅじんこう]の声[こえ]、あの俳優[はいゆう]らしいよ。', 'Shujinkō no koe, ano haiyū rashii yo.', 'Apparently the main character is voiced by that actor.', 'y3'),
      y3: you(
        opt('え、そうなの？知[し]らなかった！', 'E, sō na no? Shiranakatta!', 'What, really? I had no idea!', true, 'Casual surprise plus plain past negative.', 'n4'),
        opt('え、そうですか。存[ぞん]じませんでした。', 'E, sō desu ka. Zonjimasen deshita.', 'Oh, is that so. I was not aware (humble).', false, 'Humble keigo in a LINE chat with a friend is far too stiff.', 'n4'),
        opt('知[し]らないはずだ。', 'Shiranai hazu da.', 'I\'m supposed not to know.', false, 'はず expresses expectation — strange here.', 'n4'),
      ),
      n4: npc('私[わたし]も見[み]に行[い]こうかな。一人[ひとり]でも楽[たの]しめるかな？', 'Watashi mo mi ni ikō ka na. Hitori demo tanoshimeru ka na?', 'Maybe I\'ll go see it too. Would it be fun on my own?', 'y4'),
      y4: you(
        opt('うん、一人[ひとり]でも絶対[ぜったい]楽[たの]しめるよ！', 'Un, hitori demo zettai tanoshimeru yo!', 'Yeah, you\'ll definitely enjoy it even alone!', true, 'Potential 楽[たの]しめる = "can enjoy".', 'n5'),
        opt('一人[ひとり]で行[い]かなければならない。', 'Hitori de ikanakereba naranai.', 'You must go alone.', false, '"You must go alone" sounds harsh!', 'n5'),
        opt('楽[たの]しみそう。', 'Tanoshimisō.', 'Looks enjoyment-ish.', false, 'Not natural — you\'d say 楽[たの]しそう (looks fun).', 'n5'),
      ),
      n5: npc('じゃあ週末[しゅうまつ]行[い]ってくる！ネタバレしないでね。', 'Jā shūmatsu itte kuru! Netabare shinaide ne.', 'Then I\'ll go this weekend! No spoilers, OK?', 'y5'),
      y5: you(
        opt('わかった、絶対[ぜったい]言[い]わない！', 'Wakatta, zettai iwanai!', 'Got it, I won\'t say a thing!', true, 'Plain negative 言[い]わない — a casual promise.', 'n6'),
        opt('言[い]わせない！', 'Iwasenai!', 'I won\'t let you say it!', false, 'Causative — "I won\'t let YOU speak"!', 'n6'),
        opt('ネタバレしてもいいよ。', 'Netabare shite mo ii yo.', 'It\'s fine to spoil it.', false, 'The opposite of what Mio asked.', 'n6'),
      ),
      n6: npc('ありがとう！見[み]たら感想[かんそう]送[おく]るね。', 'Arigatō! Mitara kansō okuru ne.', 'Thanks! I\'ll send you my thoughts after I see it.'),
    },
  },
  // 9 — At the doctor
  {
    id: 'ja-d-doctor',
    title: 'At the clinic',
    level: 8,
    scene: '🏥',
    npc: { name: 'Dr. Sato', emoji: '🧑‍⚕️' },
    intro: 'You\'ve had a sore throat and a fever since yesterday. Explain your symptoms to the doctor and understand the advice.',
    start: 'n1',
    nodes: {
      n1: npc('今日[きょう]はどうしましたか。', 'Kyō wa dō shimashita ka?', 'What brings you in today?', 'y1'),
      y1: you(
        opt('昨日[きのう]から喉[のど]が痛[いた]くて、熱[ねつ]もあります。', 'Kinō kara nodo ga itakute, netsu mo arimasu.', 'My throat has hurt since yesterday, and I have a fever too.', true, 'Te-form of 痛[いた]い (痛[いた]くて) links the symptoms.', 'n2'),
        opt('喉[のど]が痛[いた]かったです。', 'Nodo ga itakatta desu.', 'My throat hurt.', false, 'Past only — it sounds like it\'s already better.', 'n2'),
        opt('熱[ねつ]がいます。', 'Netsu ga imasu.', 'A fever is (alive) here.', false, 'A fever is a thing: 熱があります.', 'n2'),
      ),
      n2: npc('何度[なんど]ぐらいありますか。', 'Nando gurai arimasu ka?', 'About how high is it?', 'y2'),
      y2: you(
        opt('三十八度[さんじゅうはちど]ぐらいです。', 'Sanjūhachi-do gurai desu.', 'About 38 degrees.', true, '〜度 counts degrees.', 'n3'),
        opt('三十八回[さんじゅうはっかい]です。', 'Sanjūhakkai desu.', '38 times.', false, '回 counts times; temperatures use 度.', 'n3'),
        opt('三十八歳[さんじゅうはっさい]です。', 'Sanjūhassai desu.', 'I\'m 38 years old.', false, 'That\'s your age!', 'n3'),
      ),
      n3: npc('風邪[かぜ]のようですね。薬[くすり]を出[だ]しておきます。', 'Kaze no yō desu ne. Kusuri o dashite okimasu.', 'It seems to be a cold. I\'ll prescribe some medicine.', 'y3'),
      y3: you(
        opt('一日[いちにち]何回[なんかい]飲[の]めばいいですか。', 'Ichinichi nankai nomeba ii desu ka?', 'How many times a day should I take it?', true, '〜ばいいですか asks what you should do.', 'n4'),
        opt('薬[くすり]を食[た]べますか。', 'Kusuri o tabemasu ka?', 'Do you eat medicine?', false, 'Medicine is "drunk" (飲[の]む), and this asks the doctor.', 'n4'),
        opt('一日[いちにち]何回[なんかい]飲[の]まれますか。', 'Ichinichi nankai nomaremasu ka?', 'How many times a day do you (honoured) drink?', false, 'That asks about the doctor\'s own habits.', 'n4'),
      ),
      n4: npc('一日[いちにち]三回[さんかい]、食後[しょくご]に飲[の]んでください。二[に]、三日[さんにち]はゆっくり休[やす]んでくださいね。', 'Ichinichi sankai, shokugo ni nonde kudasai. Ni-sannichi wa yukkuri yasunde kudasai ne.', 'Three times a day, after meals. And rest well for two or three days.', 'y4'),
      y4: you(
        opt('仕事[しごと]を休[やす]まなければなりませんか。', 'Shigoto o yasumanakereba narimasen ka?', 'Do I have to take time off work?', true, '〜なければなりませんか asks "must I…?"', 'n5'),
        opt('仕事[しごと]に休[やす]みますか。', 'Shigoto ni yasumimasu ka?', 'Do I rest to work?', false, 'Use を: 仕事[しごと]を休[やす]む = take time off work.', 'n5'),
        opt('仕事[しごと]は休[やす]みたくないでした。', 'Shigoto wa yasumitakunai deshita.', '(broken past form)', false, 'たくない + でした is wrong; it would be たくなかったです.', 'n5'),
      ),
      n5: npc('できれば、明日[あした]まで休[やす]んだほうがいいですよ。', 'Dekireba, ashita made yasunda hō ga ii desu yo.', 'If you can, you\'d better rest until tomorrow.', 'y5'),
      y5: you(
        opt('わかりました。ありがとうございました。', 'Wakarimashita. Arigatō gozaimashita.', 'Understood. Thank you very much.', true, 'Polite and clear.', 'n6'),
        opt('お大事[だいじ]に。', 'O-daiji ni.', 'Take care (get well).', false, 'That\'s what the doctor says to YOU.', 'n6'),
        opt('いただきます。', 'Itadakimasu.', '(before eating)', false, 'That\'s for meals.', 'n6'),
      ),
      n6: npc('お大事[だいじ]に。', 'O-daiji ni.', 'Take care of yourself.'),
    },
  },
  // 10 — Job interview (polite)
  {
    id: 'ja-d-interview',
    title: 'A job interview',
    level: 9,
    scene: '🏢',
    npc: { name: 'Interviewer', emoji: '🧑‍💼' },
    intro: 'You\'re interviewing at a Japanese company. Use humble, polished language and make a good impression.',
    start: 'n2',
    nodes: {
      n2: npc('どうぞ、おかけください。では、簡単[かんたん]に自己紹介[じこしょうかい]をお願[ねが]いします。', 'Dōzo, okake kudasai. Dewa, kantan ni jikoshōkai o onegai shimasu.', 'Please have a seat. Now, please introduce yourself briefly.', 'y2'),
      y2: you(
        opt('アレックス・スミスと申[もう]します。大学[だいがく]で経済[けいざい]を勉強[べんきょう]しておりました。', 'Arekkusu Sumisu to mōshimasu. Daigaku de keizai o benkyō shite orimashita.', 'My name is Alex Smith. I studied economics at university.', true, '申[もう]します and しておりました are humble forms — ideal here.', 'n3'),
        opt('アレックスだよ。よろしく！', 'Arekkusu da yo. Yoroshiku!', 'I\'m Alex. Nice to meet ya!', false, 'Far too casual for an interview.', 'n3'),
        opt('アレックス様[さま]でいらっしゃいます。', 'Arekkusu-sama de irasshaimasu.', 'I am the honourable Alex.', false, 'Honorifics raise OTHER people — never use them about yourself.', 'n3'),
      ),
      n3: npc('なぜ弊社[へいしゃ]を志望[しぼう]されたのですか。', 'Naze heisha o shibō sareta no desu ka?', 'Why did you apply to our company?', 'y3'),
      y3: you(
        opt('御社[おんしゃ]の製品[せいひん]を使[つか]って、感動[かんどう]したからです。', 'Onsha no seihin o tsukatte, kandō shita kara desu.', 'Because I used your company\'s products and was impressed.', true, '御社[おんしゃ] = "your company" in speech; から gives the reason.', 'n4'),
        opt('弊社[へいしゃ]の製品[せいひん]が好[す]きだからです。', 'Heisha no seihin ga suki da kara desu.', 'Because I like our (humble) company\'s products.', false, '弊社[へいしゃ] means OUR company. For theirs, say 御社[おんしゃ].', 'n4'),
        opt('給料[きゅうりょう]が高[たか]いはずだからです。', 'Kyūryō ga takai hazu da kara desu.', 'Because the salary should be high.', false, 'Leading with money makes a poor impression.', 'n4'),
      ),
      n4: npc('日本語[にほんご]はどのくらい話[はな]せますか。', 'Nihongo wa dono kurai hanasemasu ka?', 'How well can you speak Japanese?', 'y4'),
      y4: you(
        opt('日常会話[にちじょうかいわ]はできますが、敬語[けいご]はまだ勉強中[べんきょうちゅう]です。', 'Nichijō kaiwa wa dekimasu ga, keigo wa mada benkyōchū desu.', 'I can handle everyday conversation, but I\'m still studying keigo.', true, 'Honest and modest, with が for "but".', 'n5'),
        opt('全部[ぜんぶ]話[はな]せるわけです。', 'Zenbu hanaseru wake desu.', 'That\'s why I can speak it all.', false, 'わけです means "that\'s why" — it doesn\'t fit, and it sounds arrogant.', 'n5'),
        opt('話[はな]されます。', 'Hanasaremasu.', 'It is spoken.', false, 'Passive/honorific of 話す — not "I can speak".', 'n5'),
      ),
      n5: npc('最後[さいご]に、何[なに]か質問[しつもん]はありますか。', 'Saigo ni, nanika shitsumon wa arimasu ka?', 'Lastly, do you have any questions?', 'y5'),
      y5: you(
        opt('入社[にゅうしゃ]までに勉強[べんきょう]しておいたほうがいいことはありますか。', 'Nyūsha made ni benkyō shite oita hō ga ii koto wa arimasu ka?', 'Is there anything I should study before joining?', true, 'Shows motivation — a strong closing question.', 'n6'),
        opt('いいえ、ありません。', 'Iie, arimasen.', 'No, none.', false, 'Having no questions can seem uninterested.', 'n6'),
        opt('お昼[ひる]ご飯[はん]は何時[なんじ]ですか。', 'O-hiru gohan wa nanji desu ka?', 'What time is lunch?', false, 'Not the impression you want to leave!', 'n6'),
      ),
      n6: npc('いい質問[しつもん]ですね。業界[ぎょうかい]のニュースを読[よ]んでおくといいですよ。本日[ほんじつ]はありがとうございました。', 'Ii shitsumon desu ne. Gyōkai no nyūsu o yonde oku to ii desu yo. Honjitsu wa arigatō gozaimashita.', 'Good question. It would help to read up on industry news. Thank you for coming today.', 'y6'),
      y6: you(
        opt('本日[ほんじつ]はお忙[いそが]しいところ、ありがとうございました。', 'Honjitsu wa o-isogashii tokoro, arigatō gozaimashita.', 'Thank you for your time today despite your busy schedule.', true, 'お忙[いそが]しいところ is a polished thank-you.', 'n7'),
        opt('じゃあね！', 'Jā ne!', 'See ya!', false, 'Casual goodbye — not for an interview.', 'n7'),
        opt('どういたしまして。', 'Dō itashimashite.', 'You\'re welcome.', false, 'You\'re the one who should be thanking them.', 'n7'),
      ),
      n7: npc('結果[けっか]は一週間[いっしゅうかん]以内[いない]にご連絡[れんらく]します。', 'Kekka wa isshūkan inai ni go-renraku shimasu.', 'We\'ll contact you with the result within a week.'),
    },
  },
];
