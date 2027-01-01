import type { Phrase } from '../types';
import { toKana } from './util';

// [slug, text (furigana markup), romaji, meaning, tags (comma list), note?, literal?]
type P = [string, string, string, string, string, string?, string?];

const mk = (level: number, rows: P[]): Phrase[] =>
  rows.map(([slug, text, romaji, meaning, tags, note, literal]) => ({
    id: `ja-p-${slug}`,
    text,
    reading: toKana(text),
    romaji,
    meaning,
    ...(literal ? { literal } : {}),
    tags: tags.split(','),
    level,
    ...(note ? { note } : {}),
  }));

/** Phrases grouped by the unit that teaches them (index 0 = unit 1). */
export const phrasesByUnit: Phrase[][] = [
  // Unit 1
  mk(1, [
    ['ohayou-gozaimasu', 'おはようございます。', 'Ohayō gozaimasu.', 'Good morning.', 'greeting,polite', 'Polite. Friends just say おはよう.'],
    ['arigatou-gozaimasu', 'ありがとうございます。', 'Arigatō gozaimasu.', 'Thank you very much.', 'greeting,polite', 'For something already done, ありがとうございました is also common.'],
    ['douitashimashite', 'どういたしまして。', 'Dō itashimashite.', 'You\'re welcome.', 'greeting', 'A bit formal; a light いえいえ is more common in daily life.'],
    ['iieiie', 'いえいえ。', 'Ie ie.', 'Oh no, not at all.', 'aizuchi', 'Waves off thanks or a compliment.'],
    ['hajimemashite', 'はじめまして。', 'Hajimemashite.', 'Nice to meet you. (first meeting)', 'self-intro', 'Only the first time you meet someone.', 'for the first time'],
    ['watashi-wa-alex', '私[わたし]はアレックスです。', 'Watashi wa Arekkusu desu.', 'I\'m Alex.', 'self-intro', 'Swap in your own name. People often drop 私[わたし]は entirely.', 'I [topic] Alex am'],
    ['yoroshiku', 'よろしくお願[ねが]いします。', 'Yoroshiku onegai shimasu.', 'Nice to meet you. / I look forward to working with you.', 'self-intro,polite', 'Ends almost every introduction. Casual: よろしく！', 'well please-do-for-me'],
    ['jaa-mata', 'じゃあ、また。', 'Jā, mata.', 'See you later.', 'greeting,casual', 'Polite: では、また.', 'well then, again'],
  ]),
  // Unit 2
  mk(1, [
    ['kore-wa-nan', 'これは何[なん]ですか。', 'Kore wa nan desu ka?', 'What is this?', 'question,shopping', undefined, 'this [topic] what is [?]'],
    ['otearai-doko', 'お手洗[てあら]いはどこですか。', 'Otearai wa doko desu ka?', 'Where is the restroom?', 'question,survival', 'トイレはどこですか also works.', 'restroom [topic] where is [?]'],
    ['ikura-desu-ka', 'いくらですか。', 'Ikura desu ka?', 'How much is it?', 'question,shopping'],
    ['kore-kudasai', 'これをください。', 'Kore o kudasai.', 'This one, please.', 'shopping,request', 'Point and say it — works in any shop.', 'this [object] please give'],
    ['omizu-kudasai', 'お水[みず]をください。', 'Omizu o kudasai.', 'Water, please.', 'restaurant,request'],
    ['hai-sou-desu', 'はい、そうです。', 'Hai, sō desu.', 'Yes, that\'s right.', 'aizuchi', undefined, 'yes, so it is'],
    ['iie-chigaimasu', 'いいえ、違[ちが]います。', 'Iie, chigaimasu.', 'No, that\'s not right.', 'survival', 'Corrects a fact. To decline an offer, use 大丈夫[だいじょうぶ]です instead.', 'no, it differs'],
    ['sou-desu-ne', 'そうですね。', 'Sō desu ne.', 'That\'s true. / Let me see…', 'aizuchi', 'Agrees softly, or buys time while you think.'],
  ]),
  // Unit 3
  mk(2, [
    ['ima-nanji', '今[いま]何時[なんじ]ですか。', 'Ima nanji desu ka?', 'What time is it now?', 'time,question'],
    ['sanji-han', '三時半[さんじはん]です。', 'Sanji han desu.', 'It\'s half past three.', 'time', undefined, 'three-o\'clock half is'],
    ['mou-ichido', 'もう一度[いちど]お願[ねが]いします。', 'Mō ichido onegai shimasu.', 'One more time, please.', 'learner', 'Your most useful sentence as a learner!', 'more one-time please'],
    ['yukkuri', 'ゆっくり話[はな]してください。', 'Yukkuri hanashite kudasai.', 'Please speak slowly.', 'learner', undefined, 'slowly speak please'],
    ['wakarimashita', 'わかりました。', 'Wakarimashita.', 'Got it. / Understood.', 'learner,aizuchi', 'Past tense because you have just understood.'],
    ['wakarimasen', 'わかりません。', 'Wakarimasen.', 'I don\'t understand.', 'learner', 'Softer: ちょっとわかりません.'],
    ['chotto-matte', 'ちょっと待[ま]ってください。', 'Chotto matte kudasai.', 'Please wait a moment (polite).', 'request', 'Casual: ちょっと待[ま]って！'],
    ['nihongo-de-nan', 'これは日本語[にほんご]で何[なん]ですか。', 'Kore wa nihongo de nan desu ka?', 'What is this called in Japanese?', 'learner,question', 'Swap これ for an English word: "Apple" は日本語[にほんご]で何ですか.', 'this [topic] Japanese in what is [?]'],
  ]),
  // Unit 4
  mk(2, [
    ['onamae-wa', 'お名前[なまえ]は？', 'O-namae wa?', 'What\'s your name?', 'self-intro,question', 'The お makes it polite; never use お for your own name.', 'name [topic]?'],
    ['goshusshin', 'ご出身[しゅっしん]はどちらですか。', 'Go-shusshin wa dochira desu ka?', 'Where are you from?', 'self-intro,question,polite', 'どちら is the polite form of どこ.'],
    ['amerika-kara', 'アメリカから来[き]ました。', 'Amerika kara kimashita.', 'I\'m from America.', 'self-intro', 'Swap in your country.', 'America from came'],
    ['nannin-kazoku', '何人[なんにん]家族[かぞく]ですか。', 'Nannin kazoku desu ka?', 'How many people are in your family?', 'family,question', undefined, 'how-many-people family is [?]'],
    ['yonin-kazoku', '四人[よにん]家族[かぞく]です。', 'Yonin kazoku desu.', 'There are four of us in my family.', 'family'],
    ['haha-no-shashin', '母[はは]の写真[しゃしん]です。', 'Haha no shashin desu.', 'This is a photo of my mother.', 'family', undefined, 'my-mother \'s photo is'],
    ['hee-sugoi', 'へえ、すごいですね。', 'Hē, sugoi desu ne.', 'Wow, that\'s amazing.', 'aizuchi', 'へえ (stretched, rising) shows genuine interest.'],
    ['naruhodo', 'なるほど。', 'Naruhodo.', 'I see. / That makes sense.', 'aizuchi', 'Great for showing you\'re following. With a boss, そうなんですね is softer.'],
  ]),
  // Unit 5
  mk(3, [
    ['koohii-hitotsu', 'コーヒーを一[ひと]つお願[ねが]いします。', 'Kōhī o hitotsu onegai shimasu.', 'One coffee, please.', 'restaurant,request', 'Number + counter goes right before the verb.', 'coffee [object] one please'],
    ['menyuu-onegai', 'メニューをお願[ねが]いします。', 'Menyū o onegai shimasu.', 'The menu, please.', 'restaurant,request'],
    ['osusume', 'おすすめは何[なん]ですか。', 'Osusume wa nan desu ka?', 'What do you recommend?', 'restaurant,question', undefined, 'recommendation [topic] what is [?]'],
    ['koko-de-tabemasu', 'ここで食[た]べます。', 'Koko de tabemasu.', 'I\'ll eat here.', 'restaurant', 'Staff may ask 店内でお召[め]し上がりですか (eating in?).', 'here at eat'],
    ['mochikaeri', '持[も]ち帰[かえ]りで。', 'Mochikaeri de.', 'To go, please.', 'restaurant', 'テイクアウトで also works.', 'take-home with'],
    ['itadakimasu', 'いただきます。', 'Itadakimasu.', '(said before eating)', 'restaurant,manners', 'Literally "I humbly receive". Said even when alone.'],
    ['gochisousama', 'ごちそうさまでした。', 'Gochisōsama deshita.', 'Thank you for the meal. (after eating)', 'restaurant,manners', 'Say it to the host or the restaurant staff as you leave.'],
    ['oishii-desu', 'おいしいです！', 'Oishii desu!', 'It\'s delicious!', 'restaurant,feeling'],
  ]),
  // Unit 6
  mk(3, [
    ['irasshaimase', 'いらっしゃいませ。', 'Irasshaimase.', 'Welcome! (staff greeting)', 'shopping,keigo', 'You don\'t need to reply — a small nod is fine.'],
    ['fukuro-irimasen', '袋[ふくろ]はいりません。', 'Fukuro wa irimasen.', 'I don\'t need a bag.', 'shopping', '大丈夫[だいじょうぶ]です is an even softer way to decline.', 'bag [topic] not-needed'],
    ['atatamemasu-ka', 'お弁当[べんとう]、温[あたた]めますか。', 'O-bentō, atatamemasu ka?', 'Shall I heat up your bento?', 'shopping', 'A classic konbini question from staff.'],
    ['hai-onegaishimasu', 'はい、お願[ねが]いします。', 'Hai, onegai shimasu.', 'Yes, please.', 'request', 'Accepts an offer of a service.'],
    ['kaado-de', 'カードでお願[ねが]いします。', 'Kādo de onegai shimasu.', 'By card, please.', 'shopping', 'Cash: 現金で (genkin de).', 'card by please'],
    ['reshiito', 'レシートをください。', 'Reshīto o kudasai.', 'Receipt, please.', 'shopping,request'],
    ['daijoubu-desu', '大丈夫[だいじょうぶ]です。', 'Daijōbu desu.', 'I\'m fine. / No thank you.', 'shopping,polite', 'The everyday polite way to decline an offer.'],
    ['zenbu-de-ikura', '全部[ぜんぶ]でいくらですか。', 'Zenbu de ikura desu ka?', 'How much is it altogether?', 'shopping,question', undefined, 'all in how-much is [?]'],
  ]),
  // Unit 7
  mk(4, [
    ['kyou-nanyoubi', '今日[きょう]は何曜日[なんようび]ですか。', 'Kyō wa nan\'yōbi desu ka?', 'What day is it today?', 'time,question'],
    ['kinyoubi-desu', '金曜日[きんようび]です。', 'Kin\'yōbi desu.', 'It\'s Friday.', 'time'],
    ['ashita-jikan', '明日[あした]、時間[じかん]ありますか。', 'Ashita, jikan arimasu ka?', 'Do you have time tomorrow?', 'plans,question', 'A soft way to start an invitation.', 'tomorrow, time is-there [?]'],
    ['nanji-kara', '何時[なんじ]からですか。', 'Nanji kara desu ka?', 'From what time?', 'time,question'],
    ['kuji-kara-goji', '九時[くじ]から五時[ごじ]までです。', 'Kuji kara goji made desu.', 'It\'s from nine to five.', 'time', 'から = from, まで = until.'],
    ['tomodachi-to', '友[とも]だちと行[い]きます。', 'Tomodachi to ikimasu.', 'I\'m going with a friend.', 'plans', undefined, 'friend with go'],
    ['watashi-ga-ikimasu', '私[わたし]が行[い]きます。', 'Watashi ga ikimasu.', 'I\'ll go. (I\'m the one who\'ll go.)', 'grammar', 'が puts the focus on "I" — the answer to "who?".'],
    ['mainichi-benkyou', '毎日[まいにち]日本語[にほんご]を勉強[べんきょう]します。', 'Mainichi nihongo o benkyō shimasu.', 'I study Japanese every day.', 'routine,learner'],
  ]),
  // Unit 8
  mk(4, [
    ['eki-wa-doko', '駅[えき]はどこにありますか。', 'Eki wa doko ni arimasu ka?', 'Where is the station?', 'directions,question', undefined, 'station [topic] where at exists [?]'],
    ['migi-ni-arimasu', '右[みぎ]にあります。', 'Migi ni arimasu.', 'It\'s on the right.', 'directions'],
    ['tsukue-no-ue', '机[つくえ]の上[うえ]にあります。', 'Tsukue no ue ni arimasu.', 'It\'s on the desk.', 'position', undefined, 'desk \'s top at exists'],
    ['neko-ga-imasu', '公園[こうえん]に猫[ねこ]がいます。', 'Kōen ni neko ga imasu.', 'There\'s a cat in the park.', 'position', 'います — cats are alive!'],
    ['chikaku-ni-konbini', 'この近[ちか]くにコンビニはありますか。', 'Kono chikaku ni konbini wa arimasu ka?', 'Is there a convenience store near here?', 'directions,question'],
    ['nanmeisama', '何名様[なんめいさま]ですか。', 'Nanmei-sama desu ka?', 'How many in your party?', 'restaurant,keigo', 'What staff ask at the door. Answer with 一人[ひとり]です, 二人[ふたり]です….'],
    ['futari-desu', '二人[ふたり]です。', 'Futari desu.', 'Two people.', 'restaurant'],
    ['futatsu-kudasai', 'これを二[ふた]つください。', 'Kore o futatsu kudasai.', 'Two of these, please.', 'shopping,request'],
  ]),
  // Unit 9
  mk(5, [
    ['totemo-kirei', 'とてもきれいですね。', 'Totemo kirei desu ne.', 'It\'s really beautiful, isn\'t it?', 'feeling', 'ね invites the listener to agree.'],
    ['chotto-takai', 'ちょっと高[たか]いです。', 'Chotto takai desu.', 'It\'s a bit expensive.', 'shopping'],
    ['motto-yasui', 'もっと安[やす]いのはありますか。', 'Motto yasui no wa arimasu ka?', 'Do you have a cheaper one?', 'shopping,question', 'の here means "one": 安[やす]いの = a cheap one.', 'more cheap one [topic] exists [?]'],
    ['chigau-iro', '違[ちが]う色[いろ]はありますか。', 'Chigau iro wa arimasu ka?', 'Do you have a different colour?', 'shopping,question'],
    ['amari-karakunai', 'あまり辛[から]くないです。', 'Amari karakunai desu.', 'It\'s not very spicy.', 'food', 'あまり + negative = "not very".'],
    ['oishikatta', 'おいしかったです。', 'Oishikatta desu.', 'That was delicious.', 'food,feeling', 'Past of おいしい: おいしかった.'],
    ['sugoi', 'すごい！', 'Sugoi!', 'Amazing!', 'feeling,casual', 'Polite: すごいですね.'],
    ['kawaii', 'かわいい！', 'Kawaii!', 'So cute!', 'feeling,casual'],
  ]),
  // Unit 10
  mk(5, [
    ['raamen-tabetai', 'ラーメンが食[た]べたいです。', 'Rāmen ga tabetai desu.', 'I want to eat ramen.', 'food,plans', 'With たい, the object can take が or を.'],
    ['issho-ni-ikimasenka', '一緒[いっしょ]に行[い]きませんか。', 'Issho ni ikimasen ka?', 'Would you like to go together?', 'plans,invitation', 'A negative question is the polite way to invite.', 'together go-not [?]'],
    ['ikimashou', 'いいですね。行[い]きましょう！', 'Ii desu ne. Ikimashō!', 'Sounds good. Let\'s go!', 'plans'],
    ['onaka-suita', 'おなかがすきました。', 'Onaka ga sukimashita.', 'I\'m hungry.', 'food,feeling', 'Casual: おなかすいた.', 'stomach [subject] became-empty'],
    ['nodo-kawaita', 'のどが渇[かわ]きました。', 'Nodo ga kawakimashita.', 'I\'m thirsty.', 'food,feeling', undefined, 'throat [subject] dried'],
    ['nani-ga-suki', '何[なに]が好[す]きですか。', 'Nani ga suki desu ka?', 'What do you like?', 'question,feeling'],
    ['sushi-daisuki', 'すしが大好[だいす]きです。', 'Sushi ga daisuki desu.', 'I love sushi.', 'food,feeling', '大好[だいす]き = really like / love (for things and people).'],
    ['okaikei', 'お会計[かいけい]お願[ねが]いします。', 'O-kaikei onegai shimasu.', 'The bill, please.', 'restaurant,request', 'You can also cross your index fingers to signal it.'],
  ]),
  // Unit 11
  mk(6, [
    ['douyatte-ikimasu', '新宿[しんじゅく]までどうやって行[い]きますか。', 'Shinjuku made dō yatte ikimasu ka?', 'How do I get to Shinjuku?', 'directions,question', undefined, 'Shinjuku until how doing go [?]'],
    ['massugu-itte', 'まっすぐ行[い]って、右[みぎ]に曲[ま]がってください。', 'Massugu itte, migi ni magatte kudasai.', 'Go straight and turn right.', 'directions', 'Te-form links the steps in order.'],
    ['nanbansen', '何番線[なんばんせん]ですか。', 'Nanbansen desu ka?', 'Which platform is it?', 'transport,question'],
    ['tsugi-wa', '次[つぎ]は渋谷[しぶや]です。', 'Tsugi wa Shibuya desu.', 'Next stop: Shibuya.', 'transport', 'You\'ll hear this on every train.'],
    ['kono-densha', 'この電車[でんしゃ]は東京[とうきょう]に行[い]きますか。', 'Kono densha wa Tōkyō ni ikimasu ka?', 'Does this train go to Tokyo?', 'transport,question'],
    ['michi-ni-mayoi', '道[みち]に迷[まよ]いました。', 'Michi ni mayoimashita.', 'I\'m lost.', 'directions,survival', undefined, 'road in got-lost'],
    ['chizu-de', '地図[ちず]で教[おし]えてください。', 'Chizu de oshiete kudasai.', 'Please show me on the map.', 'directions,request', undefined, 'map with teach please'],
    ['aruite-nanpun', '歩[ある]いて何分[なんぷん]ですか。', 'Aruite nanpun desu ka?', 'How many minutes on foot?', 'directions,question'],
  ]),
  // Unit 12
  mk(6, [
    ['nanji-ni-okimasu', '何時[なんじ]に起[お]きますか。', 'Nanji ni okimasu ka?', 'What time do you get up?', 'routine,question'],
    ['shichiji-ni-okimasu', '毎朝[まいあさ]七時[しちじ]に起[お]きます。', 'Maiasa shichiji ni okimasu.', 'I get up at seven every morning.', 'routine'],
    ['nani-o-shite-imasu', '今[いま]、何[なに]をしていますか。', 'Ima, nani o shite imasu ka?', 'What are you doing now?', 'routine,question'],
    ['terebi-o-mite-imasu', 'テレビを見[み]ています。', 'Terebi o mite imasu.', 'I\'m watching TV.', 'routine'],
    ['tokyo-ni-sunde', '東京[とうきょう]に住[す]んでいます。', 'Tōkyō ni sunde imasu.', 'I live in Tokyo.', 'self-intro', '住[す]む almost always appears as 住[す]んでいます.'],
    ['shawaa-ii-desuka', 'シャワーを浴[あ]びてもいいですか。', 'Shawā o abite mo ii desu ka?', 'May I take a shower?', 'routine,request', undefined, 'shower [object] bathe-even good is [?]'],
    ['otsukaresama', 'お疲[つか]れ様[さま]です。', 'Otsukaresama desu.', 'Thanks for your hard work. / Hi (at work).', 'work,greeting', 'Colleagues use it as a greeting and when someone finishes a task.'],
    ['ittekimasu', '行[い]ってきます。', 'Ittekimasu.', 'I\'m off! (leaving home)', 'routine,greeting', 'The family answers 行[い]ってらっしゃい.', 'go and come back'],
    ['tadaima', 'ただいま。', 'Tadaima.', 'I\'m home!', 'routine,greeting', 'The family answers おかえり（なさい）.'],
  ]),
  // Unit 13
  mk(7, [
    ['ogenki-desuka', 'お元気[げんき]ですか。', 'O-genki desu ka?', 'How are you? (polite)', 'greeting,polite', 'Polite pair of 元気[げんき]？. Used when you haven\'t met in a while.'],
    ['genki', '元気[げんき]？', 'Genki?', 'How are you? (casual)', 'greeting,casual', 'Casual pair of お元気[げんき]ですか.'],
    ['un-genki', 'うん、元気[げんき]だよ。', 'Un, genki da yo.', 'Yeah, I\'m good.', 'casual', 'Polite: はい、元気[げんき]です.'],
    ['nani-shiteru', '何[なに]してる？', 'Nani shiteru?', 'What are you up to?', 'casual,question', 'Casual of 何をしていますか.'],
    ['itta-koto-ga', '日本[にほん]に行[い]ったことがありますか。', 'Nihon ni itta koto ga arimasu ka?', 'Have you ever been to Japan?', 'question,experience'],
    ['mada-nai-desu', 'まだないです。', 'Mada nai desu.', 'Not yet.', 'experience', 'Casual: まだない.'],
    ['maji-de', 'マジで？', 'Maji de?', 'Seriously?', 'casual,aizuchi', 'Slang — only with friends. Polite: 本当[ほんとう]ですか.'],
    ['sou-nanda', 'そうなんだ。', 'Sō nan da.', 'Oh, really? / I see.', 'casual,aizuchi', 'Polite: そうなんですね.'],
  ]),
  // Unit 14
  mk(7, [
    ['dou-omoimasu', 'どう思[おも]いますか。', 'Dō omoimasu ka?', 'What do you think?', 'opinion,question'],
    ['ii-to-omoimasu', 'いいと思[おも]います。', 'Ii to omoimasu.', 'I think it\'s good.', 'opinion'],
    ['watashi-mo-sou', '私[わたし]もそう思[おも]います。', 'Watashi mo sō omoimasu.', 'I think so too.', 'opinion,aizuchi'],
    ['chotto-muzukashii', 'それはちょっと難[むずか]しいですね。', 'Sore wa chotto muzukashii desu ne.', 'That would be a bit difficult…', 'opinion,polite', 'Often a polite way of saying no.'],
    ['muzukashii-kedo', '日本語[にほんご]は難[むずか]しいけど、楽[たの]しいです。', 'Nihongo wa muzukashii kedo, tanoshii desu.', 'Japanese is hard, but it\'s fun.', 'opinion,learner'],
    ['isogashii-node', '忙[いそが]しいので、行[い]けません。', 'Isogashii node, ikemasen.', 'I\'m busy, so I can\'t go.', 'plans,polite', 'ので sounds softer than から for excuses.'],
    ['tabun-daijoubu', 'たぶん大丈夫[だいじょうぶ]だと思[おも]います。', 'Tabun daijōbu da to omoimasu.', 'I think it\'ll probably be fine.', 'opinion'],
    ['sou-iu-koto', 'なるほど、そういうことですね。', 'Naruhodo, sō iu koto desu ne.', 'I see, so that\'s what it means.', 'aizuchi'],
  ]),
  // Unit 15
  mk(8, [
    ['osaki-ni', 'お先[さき]に失礼[しつれい]します。', 'Osaki ni shitsurei shimasu.', 'Excuse me for leaving before you.', 'work,polite', 'Said when leaving work while others stay. Reply: お疲[つか]れ様[さま]です.', 'ahead rudeness do'],
    ['oshigoto-wa', 'お仕事[しごと]は何[なに]をされていますか。', 'O-shigoto wa nani o sarete imasu ka?', 'What do you do for work?', 'work,question,polite', 'されて is a respectful form of して.'],
    ['kaisha-de-hataraite', '会社[かいしゃ]で働[はたら]いています。', 'Kaisha de hataraite imasu.', 'I work at a company.', 'work,self-intro'],
    ['ikanakereba', 'もう行[い]かなければなりません。', 'Mō ikanakereba narimasen.', 'I have to go now.', 'polite', 'Polite pair of 行[い]かなきゃ.'],
    ['ikanakya', 'もう行[い]かなきゃ。', 'Mō ikanakya.', 'Gotta go.', 'casual', 'Casual pair of 行[い]かなければなりません.'],
    ['eigo-hanasemasu', '英語[えいご]が話[はな]せますか。', 'Eigo ga hanasemasu ka?', 'Can you speak English?', 'learner,question'],
    ['sukoshi-hanasemasu', '日本語[にほんご]が少[すこ]し話[はな]せます。', 'Nihongo ga sukoshi hanasemasu.', 'I can speak a little Japanese.', 'learner'],
    ['yoroshiku-otsutae', 'よろしくお伝[つた]えください。', 'Yoroshiku otsutae kudasai.', 'Please give them my regards.', 'polite'],
  ]),
  // Unit 16
  mk(8, [
    ['ii-tenki', 'いい天気[てんき]ですね。', 'Ii tenki desu ne.', 'Nice weather, isn\'t it?', 'weather,small-talk', 'Classic small talk opener.'],
    ['kyou-wa-atsui', '今日[きょう]は暑[あつ]いですね。', 'Kyō wa atsui desu ne.', 'It\'s hot today, isn\'t it?', 'weather,small-talk'],
    ['ame-ga-furisou', '雨[あめ]が降[ふ]りそうですね。', 'Ame ga furisō desu ne.', 'It looks like it\'s going to rain.', 'weather'],
    ['ame-dattara', '雨[あめ]だったら、家[いえ]にいます。', 'Ame dattara, ie ni imasu.', 'If it rains, I\'ll stay home.', 'weather,plans'],
    ['harereba', '晴[は]れれば、山[やま]に登[のぼ]ります。', 'Harereba, yama ni noborimasu.', 'If it\'s sunny, I\'ll climb the mountain.', 'weather,plans'],
    ['kasa-motte', '傘[かさ]を持[も]って行[い]ったほうがいいですよ。', 'Kasa o motte itta hō ga ii desu yo.', 'You\'d better take an umbrella.', 'weather,advice', 'た-form + ほうがいい = "you\'d better".'],
    ['samuku-narimashita', '寒[さむ]くなりましたね。', 'Samuku narimashita ne.', 'It\'s gotten cold, hasn\'t it?', 'weather,small-talk'],
    ['sakura-kirei', '桜[さくら]がきれいに咲[さ]いていますね。', 'Sakura ga kirei ni saite imasu ne.', 'The cherry blossoms are blooming beautifully.', 'seasons,small-talk'],
  ]),
  // Unit 17
  mk(9, [
    ['shumi-wa', '趣味[しゅみ]は何[なん]ですか。', 'Shumi wa nan desu ka?', 'What are your hobbies?', 'hobby,question'],
    ['eiga-o-miru-noga', '映画[えいが]を見[み]るのが好[す]きです。', 'Eiga o miru no ga suki desu.', 'I like watching movies.', 'hobby', 'Verb + のが好[す]き = like doing.'],
    ['kikinagara', '音楽[おんがく]を聞[き]きながら走[はし]ります。', 'Ongaku o kikinagara hashirimasu.', 'I run while listening to music.', 'hobby'],
    ['omoshirosou', '面白[おもしろ]そうですね。', 'Omoshirosō desu ne.', 'That sounds interesting.', 'aizuchi,hobby'],
    ['omoshiroi-rashii', 'このアニメ、面白[おもしろ]いらしいよ。', 'Kono anime, omoshiroi rashii yo.', 'I hear this anime is good.', 'hobby,casual'],
    ['shuumatsu-nani', '週末[しゅうまつ]は何[なに]をしましたか。', 'Shūmatsu wa nani o shimashita ka?', 'What did you do on the weekend?', 'small-talk,question'],
    ['asobou-yo', '今度[こんど]一緒[いっしょ]に遊[あそ]ぼうよ。', 'Kondo issho ni asobō yo.', 'Let\'s hang out sometime.', 'plans,casual', 'Casual volitional form. Polite: 今度一緒に遊[あそ]びましょう.'],
    ['tanoshimi', '楽[たの]しみにしています。', 'Tanoshimi ni shite imasu.', 'I\'m looking forward to it.', 'plans,feeling'],
  ]),
  // Unit 18
  mk(9, [
    ['doushimashita', 'どうしましたか。', 'Dō shimashita ka?', 'What seems to be the problem?', 'health,question', 'What a doctor or helper asks first.'],
    ['atama-ga-itai', '頭[あたま]が痛[いた]いです。', 'Atama ga itai desu.', 'I have a headache.', 'health', undefined, 'head [subject] painful is'],
    ['netsu-ga-arimasu', '熱[ねつ]があります。', 'Netsu ga arimasu.', 'I have a fever.', 'health', undefined, 'fever [subject] exists'],
    ['kinou-kara', '昨日[きのう]からです。', 'Kinō kara desu.', 'Since yesterday.', 'health,time'],
    ['kusuri-sankai', 'この薬[くすり]を一日[いちにち]三回[さんかい]飲[の]んでください。', 'Kono kusuri o ichinichi sankai nonde kudasai.', 'Take this medicine three times a day.', 'health', 'Medicine is "drunk" (飲[の]む) in Japanese.'],
    ['odaijini', 'お大事[だいじ]に。', 'O-daiji ni.', 'Take care. / Get well soon.', 'health,polite'],
    ['saifu-nusumareta', '財布[さいふ]を盗[ぬす]まれました。', 'Saifu o nusumaremashita.', 'My wallet was stolen.', 'survival,grammar', 'Passive: something was done to you.'],
    ['yasumasete', '今日[きょう]は休[やす]ませてください。', 'Kyō wa yasumasete kudasai.', 'Please let me take today off.', 'work,polite', 'Causative + てください = please let me….'],
  ]),
  // Unit 19
  mk(10, [
    ['shoushou-omachi', '少々[しょうしょう]お待[ま]ちください。', 'Shōshō omachi kudasai.', 'Please wait a moment (formal, said by staff).', 'keigo,shopping', 'Formal version of ちょっと待[ま]ってください.'],
    ['kashikomarimashita', 'かしこまりました。', 'Kashikomarimashita.', 'Certainly. (staff)', 'keigo', 'Humble "understood" — what staff say to customers.'],
    ['tanaka-san-irasshaimasu', '田中[たなか]さんはいらっしゃいますか。', 'Tanaka-san wa irasshaimasu ka?', 'Is Mr/Ms Tanaka in?', 'keigo,work,question'],
    ['to-moushimasu', '私[わたし]はアレックスと申[もう]します。', 'Watashi wa Arekkusu to mōshimasu.', 'My name is Alex. (humble)', 'keigo,self-intro'],
    ['shitsurei-shimasu', '失礼[しつれい]します。', 'Shitsurei shimasu.', 'Excuse me. (entering / leaving / hanging up)', 'keigo,polite'],
    ['kaeru-tokoro', '今[いま]、帰[かえ]るところです。', 'Ima, kaeru tokoro desu.', 'I\'m just about to go home.', 'grammar'],
    ['otetsudai', 'お手伝[てつだ]いしましょうか。', 'O-tetsudai shimashō ka?', 'Shall I help you?', 'keigo,polite', 'お + stem + する is humble.'],
    ['shichaku', '試着[しちゃく]してもいいですか。', 'Shichaku shite mo ii desu ka?', 'May I try it on?', 'shopping,request'],
  ]),
  // Unit 20
  mk(10, [
    ['wake-ja-nai', 'そういうわけじゃないです。', 'Sō iu wake ja nai desu.', 'That\'s not what I mean. / It\'s not like that.', 'reasoning'],
    ['kuru-hazu', '田中[たなか]さんはもうすぐ来[く]るはずです。', 'Tanaka-san wa mōsugu kuru hazu desu.', 'Tanaka should be here soon.', 'reasoning'],
    ['nete-bakari', '最近[さいきん]、寝[ね]てばかりです。', 'Saikin, nete bakari desu.', 'Lately I do nothing but sleep.', 'grammar,casual'],
    ['doushite', 'どうしてですか。', 'Dōshite desu ka?', 'Why is that?', 'reasoning,question', 'Casual: どうして？ or なんで？'],
    ['tatoeba', '例[たと]えば？', 'Tatoeba?', 'For example?', 'reasoning'],
    ['tsumari', 'つまり、どういうことですか。', 'Tsumari, dō iu koto desu ka?', 'So, in short, what does that mean?', 'reasoning,learner'],
    ['shoujiki', '正直[しょうじき]に言[い]うと、よくわかりません。', 'Shōjiki ni iu to, yoku wakarimasen.', 'To be honest, I don\'t really understand.', 'reasoning,learner'],
    ['kangaete-okimasu', '考[かんが]えておきます。', 'Kangaete okimasu.', 'I\'ll think about it.', 'reasoning,polite', 'Often a soft "no".'],
  ]),
];

export const phrases: Phrase[] = phrasesByUnit.flat();
