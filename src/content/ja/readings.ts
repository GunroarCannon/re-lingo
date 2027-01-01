import type { ReadingPassage } from '../types';

// Level 1: kana only (spaced for beginners). Level 2–3: every kanji has furigana.
// Level 4: furigana only on kanji outside the course's kanji list. Level 5: no furigana.

export const readings: ReadingPassage[] = [
  // ---------- Level 1 ----------
  {
    id: 'ja-r-jikoshoukai',
    title: 'じこしょうかい',
    level: 1,
    text: 'はじめまして。わたしは まりです。おおさかから きました。がくせいです。どうぞ よろしく おねがいします。',
    translation: 'Nice to meet you. I\'m Mari. I came from Osaka. I\'m a student. I look forward to getting to know you.',
    questions: [
      { q: 'Where is Mari from?', options: ['Tokyo', 'Osaka', 'Kyoto'], answer: 1 },
      { q: 'What does Mari do?', options: ['She is a student', 'She is a teacher', 'She is a doctor'], answer: 0 },
      { q: 'What does どうぞ よろしく おねがいします express here?', options: ['Goodbye', 'Thanks for the meal', 'Nice to meet you / please be kind to me'], answer: 2 },
    ],
  },
  {
    id: 'ja-r-watashinoie',
    title: 'わたしの いえ',
    level: 1,
    text: 'わたしの いえに ねこが います。なまえは もも です。ももは しろい ねこです。まいにち いっしょに ねます。',
    translation: 'There is a cat at my house. Her name is Momo. Momo is a white cat. We sleep together every day.',
    questions: [
      { q: 'What is the cat\'s name?', options: ['Tama', 'Momo', 'Hana'], answer: 1 },
      { q: 'What colour is the cat?', options: ['White', 'Black', 'Orange'], answer: 0 },
      { q: 'What do they do together every day?', options: ['Eat', 'Walk', 'Sleep'], answer: 2 },
    ],
  },
  {
    id: 'ja-r-asagohan',
    title: 'あさごはん',
    level: 1,
    text: 'わたしは まいあさ ろくじに おきます。あさごはんは ごはんと みそしると たまごです。おちゃも のみます。それから がっこうへ いきます。',
    translation: 'I get up at six every morning. Breakfast is rice, miso soup and an egg. I drink tea too. Then I go to school.',
    questions: [
      { q: 'What time does the writer get up?', options: ['Five', 'Six', 'Seven'], answer: 1 },
      { q: 'Which is NOT part of breakfast?', options: ['Rice', 'Bread', 'Miso soup'], answer: 1 },
      { q: 'Where does the writer go afterwards?', options: ['To school', 'To work', 'To the park'], answer: 0 },
    ],
  },
  {
    id: 'ja-r-kazoku',
    title: 'わたしの かぞく',
    level: 1,
    text: 'わたしの かぞくは よにんです。ちちと ははと あにと わたしです。ちちは かいしゃいんです。ははは せんせいです。あには だいがくせいです。',
    translation: 'There are four people in my family: my father, my mother, my older brother and me. My father is an office worker. My mother is a teacher. My older brother is a university student.',
    questions: [
      { q: 'How many people are in the family?', options: ['Three', 'Four', 'Five'], answer: 1 },
      { q: 'What does the mother do?', options: ['She is a teacher', 'She is a doctor', 'She is a student'], answer: 0 },
      { q: 'Who is a university student?', options: ['The father', 'The writer', 'The older brother'], answer: 2 },
    ],
  },
  {
    id: 'ja-r-sukina',
    title: 'すきな たべもの',
    level: 1,
    text: 'わたしは すしが すきです。でも、なっとうは すきじゃ ありません。ともだちは うどんが だいすきです。こんど いっしょに たべに いきます。',
    translation: 'I like sushi. But I don\'t like natto. My friend loves udon. Next time we\'ll go and eat together.',
    questions: [
      { q: 'What does the writer like?', options: ['Natto', 'Sushi', 'Udon'], answer: 1 },
      { q: 'What does the writer NOT like?', options: ['Natto', 'Sushi', 'Rice'], answer: 0 },
      { q: 'What does the friend love?', options: ['Sushi', 'Ramen', 'Udon'], answer: 2 },
    ],
  },
  // ---------- Level 2 ----------
  {
    id: 'ja-r-kafe',
    title: 'カフェで',
    level: 2,
    text: '日曜日[にちようび]に友[とも]だちとカフェへ行[い]きました。わたしはコーヒーを飲[の]みました。友[とも]だちはケーキを食[た]べました。ケーキは六百円[ろっぴゃくえん]でした。とてもおいしかったです。',
    translation: 'On Sunday I went to a café with a friend. I drank coffee. My friend ate cake. The cake was 600 yen. It was really delicious.',
    questions: [
      { q: 'When did they go to the café?', options: ['Saturday', 'Sunday', 'Monday'], answer: 1 },
      { q: 'What did the friend have?', options: ['Cake', 'Coffee', 'Tea'], answer: 0 },
      { q: 'How much was the cake?', options: ['500 yen', '800 yen', '600 yen'], answer: 2 },
    ],
  },
  {
    id: 'ja-r-isshuukan',
    title: 'わたしの一週間[いっしゅうかん]',
    level: 2,
    text: '月曜日[げつようび]から金曜日[きんようび]まで、会社[かいしゃ]へ行[い]きます。九時[くじ]から五時[ごじ]まで働[はたら]きます。土曜日[どようび]はテニスをします。日曜日[にちようび]は家[いえ]で休[やす]みます。',
    translation: 'From Monday to Friday I go to the office. I work from nine to five. On Saturday I play tennis. On Sunday I rest at home.',
    questions: [
      { q: 'How many days a week does the writer go to work?', options: ['Three', 'Six', 'Five'], answer: 2 },
      { q: 'What does the writer do on Saturday?', options: ['Plays tennis', 'Works', 'Goes shopping'], answer: 0 },
      { q: 'What does the writer do on Sunday?', options: ['Goes out', 'Rests at home', 'Studies'], answer: 1 },
    ],
  },
  {
    id: 'ja-r-eki',
    title: '駅[えき]の近[ちか]く',
    level: 2,
    text: 'わたしの家[いえ]は駅[えき]の近[ちか]くにあります。駅[えき]の前[まえ]に大[おお]きい本屋[ほんや]があります。本屋[ほんや]の右[みぎ]にコンビニがあります。コンビニの中[なか]にATMもあります。とても便利[べんり]です。',
    translation: 'My house is near the station. In front of the station there\'s a big bookshop. To the right of the bookshop there\'s a convenience store. There\'s an ATM inside the convenience store too. It\'s really convenient.',
    questions: [
      { q: 'Where is the bookshop?', options: ['Behind the house', 'In front of the station', 'Inside the convenience store'], answer: 1 },
      { q: 'What is to the right of the bookshop?', options: ['A convenience store', 'A bank', 'A café'], answer: 0 },
      { q: 'How does the writer feel about the area?', options: ['It\'s noisy', 'It\'s far from everything', 'It\'s very convenient'], answer: 2 },
    ],
  },
  {
    id: 'ja-r-kouen',
    title: '公園[こうえん]で',
    level: 2,
    text: '日曜日[にちようび]に 公園[こうえん]へ 行[い]きました。天気[てんき]が よかったです。犬[いぬ]と いっしょに 歩[ある]きました。木[き]の 下[した]で おべんとうを 食[た]べました。',
    translation: 'On Sunday I went to the park. The weather was good. I walked with my dog. I ate a packed lunch under a tree.',
    questions: [
      { q: 'When did the writer go to the park?', options: ['Saturday', 'Sunday', 'Monday'], answer: 1 },
      { q: 'Who did the writer walk with?', options: ['A friend', 'Their mother', 'Their dog'], answer: 2 },
      { q: 'Where did the writer eat lunch?', options: ['Under a tree', 'At home', 'At a restaurant'], answer: 0 },
    ],
  },
  {
    id: 'ja-r-kaimono',
    title: '買[か]い物[もの]',
    level: 2,
    text: 'きのう、スーパーで 買[か]い物[もの]を しました。りんごを 三[みっ]つと 牛乳[ぎゅうにゅう]を 一本[いっぽん] 買[か]いました。ぜんぶで 五百円[ごひゃくえん]でした。',
    translation: 'Yesterday I went shopping at the supermarket. I bought three apples and one carton of milk. It came to 500 yen in total.',
    questions: [
      { q: 'Where did the writer shop?', options: ['At a market', 'At a supermarket', 'At a convenience store'], answer: 1 },
      { q: 'How many apples did they buy?', options: ['One', 'Two', 'Three'], answer: 2 },
      { q: 'How much was it in total?', options: ['500 yen', '300 yen', '1,000 yen'], answer: 0 },
    ],
  },
  // ---------- Level 3 ----------
  {
    id: 'ja-r-resutoran',
    title: '新[あたら]しいレストラン',
    level: 3,
    text: '先週[せんしゅう]、駅[えき]の前[まえ]に新[あたら]しいイタリア料理[りょうり]の店[みせ]ができました。昨日[きのう]、母[はは]と一緒[いっしょ]に行[い]きました。店[みせ]はあまり大[おお]きくないですが、とてもきれいでした。私[わたし]はピザを、母[はは]はパスタを注文[ちゅうもん]しました。ピザはおいしかったですが、少[すこ]し高[たか]かったです。今度[こんど]は友[とも]だちと行[い]きたいです。',
    translation: 'Last week a new Italian restaurant opened in front of the station. Yesterday I went with my mother. The restaurant isn\'t very big, but it was really nice. I ordered pizza and my mother ordered pasta. The pizza was delicious, but a little expensive. Next time I want to go with friends.',
    questions: [
      { q: 'What kind of restaurant is it?', options: ['Chinese', 'Italian', 'French'], answer: 1 },
      { q: 'Who did the writer go with?', options: ['Their mother', 'A friend', 'Nobody'], answer: 0 },
      { q: 'What was the downside of the pizza?', options: ['It was cold', 'It was too small', 'It was a bit expensive'], answer: 2 },
    ],
  },
  {
    id: 'ja-r-kyoto',
    title: '京都[きょうと]旅行[りょこう]',
    level: 3,
    text: '夏休[なつやす]みに、新幹線[しんかんせん]で京都[きょうと]へ行[い]きました。東京[とうきょう]から二時間[にじかん]ぐらいかかりました。京都[きょうと]には古[ふる]いお寺[てら]がたくさんあります。金閣寺[きんかくじ]はとてもきれいでした。でも、人[ひと]が多[おお]くて、暑[あつ]かったです。夜[よる]は旅館[りょかん]に泊[と]まって、おいしい料理[りょうり]を食[た]べました。また行[い]きたいです。',
    translation: 'During the summer holidays I went to Kyoto by bullet train. It took about two hours from Tokyo. Kyoto has lots of old temples. Kinkaku-ji was beautiful. But it was crowded and hot. At night I stayed at a traditional inn and ate delicious food. I want to go again.',
    questions: [
      { q: 'How did the writer travel?', options: ['By bus', 'By plane', 'By bullet train'], answer: 2 },
      { q: 'How long did the trip from Tokyo take?', options: ['About two hours', 'About five hours', 'Thirty minutes'], answer: 0 },
      { q: 'What was the downside?', options: ['It rained', 'It was crowded and hot', 'It was expensive'], answer: 1 },
    ],
  },
  {
    id: 'ja-r-ichinichi',
    title: '私[わたし]の一日[いちにち]',
    level: 3,
    text: '私[わたし]は毎朝[まいあさ]六時半[ろくじはん]に起[お]きます。朝[あさ]ご飯[はん]を食[た]べてから、電車[でんしゃ]で会社[かいしゃ]へ行[い]きます。電車[でんしゃ]の中[なか]で、日本語[にほんご]のポッドキャストを聞[き]いています。昼[ひる]ご飯[はん]は同僚[どうりょう]と食[た]べます。仕事[しごと]は六時[ろくじ]に終[お]わります。夜[よる]は料理[りょうり]を作[つく]って、少[すこ]しテレビを見[み]ます。十一時[じゅういちじ]ごろ寝[ね]ます。',
    translation: 'I get up at 6:30 every morning. After breakfast I go to the office by train. On the train I listen to a Japanese podcast. I eat lunch with my co-workers. Work ends at six. In the evening I cook and watch a little TV. I go to bed around eleven.',
    questions: [
      { q: 'What does the writer do on the train?', options: ['Sleeps', 'Listens to a Japanese podcast', 'Reads a book'], answer: 1 },
      { q: 'What time does work end?', options: ['Six', 'Five', 'Seven'], answer: 0 },
      { q: 'Around when does the writer go to bed?', options: ['Ten', 'Midnight', 'Eleven'], answer: 2 },
    ],
  },
  // ---------- Level 4 ----------
  {
    id: 'ja-r-tegami',
    title: 'おばあちゃんへの手紙[てがみ]',
    level: 4,
    text: 'おばあちゃん、お元気[げんき]ですか。東京[とうきょう]に来て、もう三か月になりました。毎日、大学で日本語を勉強しています。漢字は難[むずか]しいですが、少しずつ読めるようになりました。先週、クラスの友達[ともだち]と一緒[いっしょ]に、山へ紅葉[こうよう]を見に行きました。赤や黄色[きいろ]の葉[は]がとてもきれいでした。冬休みには国へ帰[かえ]る予定[よてい]です。おばあちゃんの料理が食べたいです。体[からだ]に気をつけてください。',
    translation: 'Grandma, how are you? It\'s already been three months since I came to Tokyo. Every day I study Japanese at university. Kanji are hard, but little by little I\'ve become able to read them. Last week I went to the mountains with friends from class to see the autumn leaves. The red and yellow leaves were beautiful. I\'m planning to go back home for the winter break. I want to eat your cooking. Please take care of yourself.',
    questions: [
      { q: 'How long has the writer been in Tokyo?', options: ['Three weeks', 'Three months', 'Three years'], answer: 1 },
      { q: 'What did the writer do last week?', options: ['Went to the sea', 'Visited Grandma', 'Went to see autumn leaves in the mountains'], answer: 2 },
      { q: 'What is the plan for the winter break?', options: ['Go back home', 'Travel to Kyoto', 'Work part-time'], answer: 0 },
    ],
  },
  {
    id: 'ja-r-benkyouhou',
    title: '私の日本語の勉強法[べんきょうほう]',
    level: 4,
    text: '私は毎日十五分だけ日本語を勉強しています。短[みじか]い時間ですが、毎日続[つづ]けることが大切[たいせつ]だと思います。朝はアプリで新しい言葉[ことば]を覚[おぼ]えます。電車の中では、聞いた文[ぶん]を声[こえ]に出して繰[く]り返[かえ]します。これを「シャドーイング」と言います。夜は簡単[かんたん]な本を読みます。分からない言葉[ことば]があっても、すぐに辞書[じしょ]を使わないで、まず意味を考[かんが]えます。間違[まちが]えてもいいので、日本人の友達[ともだち]とたくさん話すようにしています。',
    translation: 'I study Japanese for just fifteen minutes every day. It\'s a short time, but I think keeping it up daily is what matters. In the morning I learn new words with an app. On the train I repeat sentences I hear out loud. This is called "shadowing". At night I read easy books. Even when there are words I don\'t know, I don\'t reach for the dictionary straight away — first I think about the meaning. It\'s fine to make mistakes, so I try to talk a lot with my Japanese friends.',
    questions: [
      { q: 'How long does the writer study each day?', options: ['Fifteen minutes', 'One hour', 'Three hours'], answer: 0 },
      { q: 'What does the writer do on the train?', options: ['Reads manga', 'Sleeps', 'Repeats sentences aloud (shadowing)'], answer: 2 },
      { q: 'What does the writer do with unknown words while reading?', options: ['Looks them up immediately', 'Thinks about the meaning first', 'Stops reading'], answer: 1 },
    ],
  },
  {
    id: 'ja-r-atarashii-shigoto',
    title: '新しい仕事',
    level: 4,
    text: '今月から、新しい会社で働き始めました。会社は駅から歩いて五分なので、とても便利[べんり]です。仕事は大変[たいへん]ですが、同僚[どうりょう]はみんな親切[しんせつ]です。昨日[きのう]、初[はじ]めて会議[かいぎ]で発表[はっぴょう]しました。緊張[きんちょう]して、声[こえ]が小さくなってしまいました。でも、部長[ぶちょう]に「よく準備[じゅんび]しましたね」と言われて、うれしかったです。来週は大阪[おおさか]へ出張[しゅっちょう]する予定[よてい]です。',
    translation: 'This month I started working at a new company. It\'s a five-minute walk from the station, so it\'s very convenient. The work is tough, but my co-workers are all kind. Yesterday I gave a presentation at a meeting for the first time. I was nervous and my voice got quiet. But my manager said, "You prepared well," and I was happy. Next week I\'m going on a business trip to Osaka.',
    questions: [
      { q: 'How far is the company from the station?', options: ['Five minutes on foot', 'Fifteen minutes by bus', 'Right next door'], answer: 0 },
      { q: 'What happened at the meeting?', options: ['The writer arrived late', 'The writer was nervous and spoke quietly', 'It was cancelled'], answer: 1 },
      { q: 'What is the plan for next week?', options: ['A holiday', 'A party', 'A business trip to Osaka'], answer: 2 },
    ],
  },
  // ---------- Level 5 (no furigana) ----------
  {
    id: 'ja-r-blog',
    title: '週末の散歩ブログ',
    level: 5,
    text: 'こんにちは、ミカです。今日は久しぶりに晴れたので、近所の川沿いを散歩しました。桜はもう散ってしまいましたが、新緑がとてもきれいでした。途中で小さなカフェを見つけて、思わず入ってしまいました。店主のおじいさんが一人で経営しているそうで、店内には古いレコードがたくさん並んでいました。おすすめの抹茶ラテを注文したら、甘さ控えめで、私の好みにぴったりでした。窓際の席で本を読んでいると、時間があっという間に過ぎてしまいました。帰り道、夕日が川に映って、まるで絵のようでした。皆さんの近所にも、まだ知らない素敵な場所があるかもしれませんね。来週もまた、新しい道を歩いてみようと思います。',
    translation: 'Hi, it\'s Mika. Today it was sunny for the first time in a while, so I took a walk along the river near my place. The cherry blossoms have already fallen, but the fresh green leaves were lovely. Along the way I found a small café and couldn\'t help going in. Apparently an old man runs it all by himself, and inside there were rows and rows of old records. I ordered the recommended matcha latte, and it wasn\'t too sweet — exactly to my taste. Reading a book in a window seat, I lost track of time. On the way home, the sunset reflected in the river looked just like a painting. There might be wonderful places in your neighbourhood you don\'t know about yet. Next week I think I\'ll try walking a new route again.',
    questions: [
      { q: 'Why did Mika go for a walk?', options: ['A friend invited Mika', 'It was sunny for the first time in a while', 'Mika needed to buy something'], answer: 1 },
      { q: 'What was special about the café?', options: ['It had lots of old records', 'It was very large', 'It had just opened'], answer: 0 },
      { q: 'How was the matcha latte?', options: ['Far too sweet', 'Cold and bitter', 'Not too sweet — just right'], answer: 2 },
    ],
  },
  {
    id: 'ja-r-oshirase',
    title: 'インフルエンザ流行に関するお知らせ',
    level: 5,
    text: '市の保健所によると、今月に入ってからインフルエンザの患者が急増している。特に小学生の間で感染が広がっており、市内の三つの小学校では学級閉鎖が行われた。専門家は、例年より流行が二週間ほど早いと指摘している。保健所は、外出後の手洗いとうがいを徹底するよう呼びかけている。また、熱やせきなどの症状がある場合は、無理に出勤や登校をせず、早めに医療機関を受診してほしいとしている。受診の際は、事前に電話で連絡することが勧められている。予防接種は市内の病院や診療所で受けることができ、六十五歳以上の人は費用の一部が補助される。保健所の担当者は「一人一人の心がけが、家族や地域を守ることにつながります」と話している。詳しくは市のホームページで確認できる。',
    translation: 'According to the city health centre, flu cases have risen sharply since the start of this month. Infections are spreading especially among elementary school pupils, and classes have been suspended at three elementary schools in the city. Experts point out that the outbreak is about two weeks earlier than usual. The health centre is urging people to wash their hands and gargle thoroughly after going out. It also asks that anyone with symptoms such as fever or a cough not push themselves to go to work or school, and see a medical facility early. Patients are advised to phone ahead before visiting. Vaccinations are available at hospitals and clinics in the city, and part of the cost is covered for people aged 65 and over. A health centre official said, "Each person\'s care helps protect families and the community." Details can be found on the city\'s website.',
    questions: [
      { q: 'Among whom is the flu spreading most?', options: ['Elderly people', 'Office workers', 'Elementary school pupils'], answer: 2 },
      { q: 'What do experts say about this year\'s outbreak?', options: ['It started about two weeks earlier than usual', 'It is milder than usual', 'It is already over'], answer: 0 },
      { q: 'Who gets help with vaccination costs?', options: ['Children under five', 'People aged 65 and over', 'Everyone in the city'], answer: 1 },
    ],
  },
  {
    id: 'ja-r-shiki',
    title: '日本の四季について',
    level: 5,
    text: '日本には四季があると、よく言われる。春になると桜が咲き、人々は公園に集まって花見を楽しむ。夏は蒸し暑く、各地で祭りや花火大会が開かれる。秋は紅葉の季節で、食べ物がおいしいことから「食欲の秋」とも呼ばれている。冬は北の地方を中心に雪が降り、温泉で体を温めるのが楽しみの一つだ。しかし、最近は気候の変化によって、季節の境目がはっきりしなくなってきたと感じる人も多い。春と秋が短くなり、夏が長くなっているという声もよく聞く。それでも、季節ごとの行事や食べ物を大切にする習慣は、今も生活の中に残っている。季節の変化に敏感であることは、日本文化の大きな特徴なのかもしれない。',
    translation: 'It is often said that Japan has four distinct seasons. When spring comes the cherry trees bloom, and people gather in parks to enjoy flower viewing. Summer is hot and humid, and festivals and fireworks displays are held all over the country. Autumn is the season of red leaves, and because food tastes so good it is also called "the autumn of appetite". In winter snow falls, mainly in the northern regions, and warming up in a hot spring is one of the pleasures of the season. Recently, however, many people feel that because of climate change the boundaries between the seasons have become less clear. You often hear people say that spring and autumn are getting shorter and summer longer. Even so, the custom of treasuring each season\'s events and foods still lives on in daily life. Being sensitive to the changing seasons may be one of the great features of Japanese culture.',
    questions: [
      { q: 'What is autumn sometimes called?', options: ['The rainy season', '"The autumn of appetite"', 'The season of fireworks'], answer: 1 },
      { q: 'What change do many people feel recently?', options: ['Winters are getting longer', 'Festivals are disappearing', 'The seasons are becoming less distinct'], answer: 2 },
      { q: 'What does the writer suggest is a feature of Japanese culture?', options: ['Sensitivity to seasonal change', 'Disliking summer', 'Eating the same food all year'], answer: 0 },
    ],
  },
];
