// emoji (skin tone and FE0F removed) -> lucide icon name, or person preset "P:<kind>"
// colour groups: food, nature, animal, place, thing, body, feel, sign, time, travel
export const MAP = {
  '🏡':'house-plus|place','🏘':'house|place','🏠':'house|place','🏚':'house-plug|place','🏫':'school|place','⛪':'church|place','🏥':'hospital|place','🏪':'store|place','🏨':'hotel|place','🏢':'building-2|place','🏬':'building|place','🏦':'landmark|place','🏯':'castle|place','🚉':'train-front|travel','🚻':'toilet|thing','🏙':'building-2|place','🌇':'sunset|time','🌃':'moon-star|time','🌆':'sunset|time',
  '🍲':'cooking-pot|food','🍜':'bowl-chopsticks|food','🍛':'soup|food','🥣':'soup|food','🍚':'bowl-chopsticks|food','🍱':'bowl-chopsticks|food','🍽':'utensils-crossed|food','🍳':'egg-fried|food','🥚':'egg|food','🍞':'custom:bread|food','🥐':'croissant|food','🥛':'milk|food','🍊':'citrus|food','🍌':'banana|food','🍅':'custom:tomato|food','🍑':'custom:peach|food','🍠':'custom:yam|food','🥔':'custom:cassava|food','🌽':'custom:corn|food','🍖':'drumstick|food','🥩':'beef|food','🌶':'flame|food','🌰':'nut|food','🍯':'droplet|food','🥤':'cup-soda|food','🧃':'cup-soda|food','☕':'coffee|food','🍵':'coffee|food','🍰':'cake-slice|food','🎂':'cake|food','🍦':'ice-cream-cone|food','🥗':'salad|food','🍔':'hamburger|food','🍺':'beer|food','🥦':'leafy-green|food','🍬':'candy|food','🥞':'cake-slice|food','🐟':'fish|animal',
  '🐓':'bird|animal','🐔':'bird|animal','🐐':'custom:goat|animal','🐄':'custom:cow|animal','🐢':'turtle|animal','🐦':'bird|animal','🦉':'bird|animal','🐘':'custom:elephant|animal','🐜':'bug|animal','🐌':'snail|animal','🐕':'dog|animal','🐶':'dog|animal','🐈':'cat|animal','🐱':'cat|animal','🐍':'custom:snake|animal','🐒':'custom:monkey|animal','🐸':'custom:frog|animal','🐭':'rat|animal','🐙':'shell|animal','🦊':'paw-print|animal','🐼':'panda|animal','🪶':'feather|nature','🪽':'feather|nature',
  '🌅':'sunrise|time','🌄':'sunrise|time','🌙':'moon|time','🌌':'sparkles|time','☀':'sun|nature','🌞':'sun|nature','🌤':'cloud-sun|nature','☁':'cloud|nature','🌧':'cloud-rain|nature','☔':'umbrella|nature','🌂':'umbrella|thing','⚡':'zap|nature','🌈':'rainbow|nature','❄':'snowflake|nature','⛄':'snowflake|nature','🌬':'wind|nature','💨':'wind|nature','🌀':'tornado|nature','🌊':'waves|nature','💧':'droplet|nature','🔥':'flame|nature','🪨':'mountain|nature','⛰':'mountain-snow|nature','🏜':'sun|nature','🏞':'trees|nature','🏝':'tree-palm|nature','🏖':'tree-palm|nature','🌳':'tree-deciduous|nature','🎋':'tree-pine|nature','🌿':'leaf|nature','🍃':'leaf|nature','🍁':'leaf|nature','🌱':'sprout|nature','🍀':'clover|nature','🌸':'flower-2|nature','🌻':'flower|nature','🌷':'flower|nature','🌍':'earth|nature','🌏':'earth|nature','🌐':'globe|nature','🗾':'map|travel','🗺':'map|travel',
  '🛣':'route|travel','🚗':'car|travel','🚕':'car-taxi-front|travel','🚌':'bus|travel','🚃':'tram-front|travel','🚆':'train-front|travel','✈':'plane|travel','🧭':'compass|travel','📍':'map-pin|travel','🎫':'ticket|thing','🚶':'footprints|travel','🏃':'footprints|travel','🥾':'footprints|travel','🚀':'rocket|travel',
  '🛏':'bed|thing','🛋':'sofa|thing','🪑':'armchair|thing','🚪':'door-open|thing','🚿':'shower-head|thing','🚽':'toilet|thing','🪥':'brush|thing','🧼':'soap-dispenser-droplet|thing','🪞':'scan-face|thing','📱':'smartphone|thing','☎':'phone|thing','💻':'laptop|thing','📺':'tv|thing','📷':'camera|thing','🧺':'shopping-basket|thing','🛒':'shopping-cart|thing','🛍':'shopping-bag|thing','👜':'handbag|thing','🎒':'backpack|thing','💼':'briefcase|thing','🧥':'shirt|thing','👕':'shirt|thing','🧵':'shirt|thing','💍':'gem|thing','💎':'gem|thing','👑':'crown|thing','🎁':'gift|thing','📦':'package|thing','🏷':'tag|thing','🧾':'receipt|thing','💳':'credit-card|thing','💰':'coins|thing','💴':'banknote|thing','🔑':'key|thing','🗝':'key-round|thing','🔒':'lock|thing','🔓':'lock-open|thing','🔧':'wrench|thing','🛠':'hammer|thing','📏':'ruler|thing','💊':'pill|thing','🌡':'thermometer|thing','🛎':'bell|thing','🔔':'bell|thing','💡':'lightbulb|thing','🔎':'search|thing','🔭':'telescope|thing','🕵':'search|thing','🎣':'fishing-rod|thing','⚽':'volleyball|thing','🎮':'gamepad-2|thing','🎨':'palette|thing','🎬':'clapperboard|thing','🎵':'music|thing','🎤':'mic|thing','🎙':'mic-vocal|thing','🎧':'headphones|thing','🧩':'puzzle|thing','🪄':'wand-sparkles|thing','📜':'scroll|thing',
  '📖':'book-open|thing','📕':'book|thing','📚':'library|thing','📝':'notebook-pen|thing','✍':'pen-line|thing','📋':'clipboard|thing','🗂':'folder|thing','📌':'pin|thing','📊':'chart-column|thing','📧':'mail|thing','📛':'id-card|thing','🎓':'graduation-cap|thing','🔤':'a-large-small|sign','🈶':'languages|sign','🔢':'custom:n123|sign','🔟':'custom:n10|sign','💯':'custom:n100|sign',
  '📅':'calendar|time','📆':'calendar-days|time','🗓':'calendar-range|time','⏱':'timer|time','⏰':'alarm-clock|time','🕒':'clock-3|time','🕐':'clock-1|time','🕧':'clock-12|time','🕰':'clock|time','⏳':'hourglass|time',
  '🎉':'party-popper|feel','🎊':'party-popper|feel','🎆':'sparkles|feel','✨':'sparkles|feel','⭐':'star|feel','🌟':'star|feel','💛':'heart|feel','❤':'heart|feel','💕':'heart|feel','🏆':'trophy|feel','🏅':'medal|feel','🥇':'medal|feel','🎯':'target|feel','💥':'zap|feel','💤':'moon|feel','🏁':'flag|sign',
  '😊':'smile|feel','🙂':'smile|feel','😃':'laugh|feel','😂':'laugh|feel','🤗':'smile-plus|feel','😋':'smile|feel','😏':'meh|feel','😐':'meh|feel','🤔':'brain|feel','🧐':'search|feel','😨':'frown|feel','😢':'frown|feel','😣':'frown|feel','😫':'frown|feel','🥺':'frown|feel','😠':'angry|feel','🥶':'snowflake|feel','🥵':'thermometer-sun|feel','😴':'bed|feel','🥱':'moon|feel','🤒':'thermometer|feel','🤧':'wind|feel','🤕':'bandage|feel','😵‍💫':'tornado|feel','🤫':'volume-x|feel','🥳':'party-popper|feel','🤩':'star|feel','👹':'custom:oni|feel',
  '👁':'eye|body','👀':'eye|body','👂':'ear|body','👃':'scan-face|body','👄':'smile|body','🧠':'brain|body','🦵':'custom:leg|body','🦶':'footprints|body','💪':'biceps-flexed|body','✋':'hand|body','🖐':'hand|body','🤚':'hand|body','👋':'hand|body','🙏':'heart-handshake|body','👏':'thumbs-up|body','🤙':'hand|body','👉':'arrow-right|sign','👆':'arrow-up|sign','👇':'arrow-down|sign','☝':'arrow-up|sign','🤏':'hand|body','🫴':'hand-platter|body','🤲':'hand-heart|body','👍':'thumbs-up|body','👎':'thumbs-down|body','👌':'circle-check|body','✌':'hand|body','🫂':'heart-handshake|body','💇':'P:woman',
  '💬':'message-circle|sign','💭':'message-circle-more|sign','🗣':'megaphone|sign','❓':'circle-question-mark|sign','❔':'circle-question-mark|sign','❗':'circle-alert|sign','✅':'circle-check|sign','❌':'circle-x|sign','➡':'arrow-right|sign','⬅':'arrow-left|sign','⬆':'arrow-up|sign','⬇':'arrow-down|sign','↪':'corner-up-right|sign','🔁':'repeat|sign','🔄':'refresh-cw|sign','🟰':'equal|sign','⚪':'circle|sign','⚫':'circle|sign','🔴':'circle|sign','🟡':'circle|sign','🟢':'circle|sign','🔵':'circle|sign',
  '🧑‍🤝‍🧑':'users|body','👪':'users|body','👫':'users|body','👨‍👩‍👧':'users|body','🤝':'handshake|body',
  // people -> drawn avatars
  '👴':'P:oldman','👵':'P:oldwoman','🧑':'P:adult','👩':'P:woman','👨':'P:man','👧':'P:girl','👦':'P:boy','👶':'P:baby','🧒':'P:child','🧍':'P:adult','👤':'P:adult','🙋':'P:woman','🙇':'P:man','🙆':'user-round|body','🤷':'P:man','🧘':'P:woman','👷':'P:worker','💃':'P:dancer','👸':'P:princess','🤴':'P:prince','🫃':'P:man',
  '👩‍🍳':'P:cook','🧑‍🍳':'P:cook','🧑‍💼':'P:office','🧑‍✈':'P:pilot','🧑‍⚕':'P:doctor','🧑‍🎓':'P:student','🧑‍🏫':'P:teacher',
};

// Hand-drawn 24x24 line pictures for things Lucide has no icon for, in the same style.
// Elements may carry their own fill or stroke; `_text` adds text content.
const INK = '#2a1660';
const num = (t, size) => [['text', { x: 12, y: 12 + size * 0.36, 'text-anchor': 'middle', 'font-size': size, 'font-weight': 800, 'font-family': 'Fredoka, Nunito, Arial, sans-serif', fill: INK, stroke: 'none', _text: t }]];
export const CUSTOM = {
  tomato: [
    ['path', { d: 'M12 7.5c4.4 0 8 3 8 6.8S16.4 21 12 21s-8-2.9-8-6.7 3.6-6.8 8-6.8z', fill: '#ff5a4d' }],
    ['path', { d: 'M12 7.5V4.5M12 7.5 9.5 5.5M12 7.5l2.5-2M12 7.5l-3.8.3M12 7.5l3.8.3', stroke: '#2f8a3e' }],
  ],
  yam: [
    ['path', { d: 'M4.5 17.5c-1.6-2.2.3-5.6 3.6-8.2S15.6 3.6 18 4.8s1.2 4.6-1.6 7.6-8.6 7.8-11.9 5.1z', fill: '#b9825a' }],
    ['path', { d: 'M8.5 13.5l1.2.4M11.5 10.8l1.2.4M14.4 8.2l1.2.4M18 4.8l1.6-1.6M4.5 17.5 3 19' }],
  ],
  cassava: [
    ['path', { d: 'M3.8 18.6c1.3-3.4 6.4-9.2 11-12.2 2.4-1.5 4.6-1.4 4.8.6.3 2.4-4 7-9.4 10.6-3.3 2.2-7.2 3-6.4 1z', fill: '#8f5b3a' }],
    ['ellipse', { cx: 18.2, cy: 6.4, rx: 1.9, ry: 1.3, transform: 'rotate(-40 18.2 6.4)', fill: '#fff3dd' }],
  ],
  corn: [
    ['path', { d: 'M12 3c2.4 0 3.9 3.6 3.9 8s-1.5 8-3.9 8-3.9-3.6-3.9-8S9.6 3 12 3z', fill: '#ffd23f' }],
    ['path', { d: 'M10 7h4M9.4 10h5.2M9.4 13h5.2M10 16h4M12 3.5v15' }],
    ['path', { d: 'M8.4 12.5C5 13.4 3.8 17 4.6 21c2.3-1.2 5-3 7.4-2M15.6 12.5c3.4.9 4.6 4.5 3.8 8.5-2.3-1.2-5-3-7.4-2', fill: '#7ed957' }],
  ],
  bread: [
    ['path', { d: 'M4 11c0-3 3.6-5 8-5s8 2 8 5c0 1.2-.7 2-1.7 2.3V19a1 1 0 0 1-1 1H6.7a1 1 0 0 1-1-1v-5.7C4.7 13 4 12.2 4 11z', fill: '#e8b26a' }],
    ['path', { d: 'M9 8.6 10 10.6M12 8.2l1 2M15 8.6l1 2' }],
  ],
  peach: [
    ['path', { d: 'M12 7.5c4 0 7 3 7 6.8S16 21 12 21s-7-2.9-7-6.7 3-6.8 7-6.8z', fill: '#ffb08a' }],
    ['path', { d: 'M12 8.5c-1.6 3-1.6 8.5 0 12' }],
    ['path', { d: 'M12 7.5c1-2.6 3.5-3.6 6-3.1-1 2.6-3.5 3.6-6 3.1z', fill: '#7ed957' }],
  ],
  goat: [
    ['path', { d: 'M9 8c-1-3 .2-5 2-5.5M15 8c1-3-.2-5-2-5.5', stroke: INK }],
    ['path', { d: 'M8.4 9.2C6.4 9.4 4.6 8.6 4 7.4c1.5-.7 3.2-.5 4.6.4M15.6 9.2c2 .2 3.8-.6 4.4-1.8-1.5-.7-3.2-.5-4.6.4', fill: '#f5efe6' }],
    ['path', { d: 'M8 8.5C8 14 9.8 19 12 19s4-5 4-10.5c0-1.2-1.8-2-4-2s-4 .8-4 2z', fill: '#f5efe6' }],
    ['path', { d: 'M11 19 12 22l1-3' }],
    ['circle', { cx: 10.4, cy: 11, r: 0.6, fill: INK }],
    ['circle', { cx: 13.6, cy: 11, r: 0.6, fill: INK }],
  ],
  cow: [
    ['path', { d: 'M8.3 6.5c-1-2-.4-3.2.6-3.7M15.7 6.5c1-2 .4-3.2-.6-3.7' }],
    ['path', { d: 'M7 8C5 7.5 3.2 8 2.7 9.4c1.5 1 3 1 4.4.4M17 8c2-.5 3.8 0 4.3 1.4-1.5 1-3 1-4.4.4', fill: '#fff' }],
    ['path', { d: 'M7 7.5c0-1 1-1.5 2-1.5h6c1 0 2 .5 2 1.5V14H7z', fill: '#fff' }],
    ['path', { d: 'M13 7c1 0 2 .8 2 2s-1 1.5-2 1.2-1.2-1-1-1.7.2-1.5 1-1.5z', fill: '#4a3a5a', stroke: 'none' }],
    ['path', { d: 'M6.5 14h11a2 2 0 0 1 2 2v1.5a3 3 0 0 1-3 3h-9a3 3 0 0 1-3-3V16a2 2 0 0 1 2-2z', fill: '#ffbfd4' }],
    ['circle', { cx: 9.5, cy: 17, r: 0.8, fill: INK }],
    ['circle', { cx: 14.5, cy: 17, r: 0.8, fill: INK }],
    ['circle', { cx: 9.6, cy: 10.4, r: 0.6, fill: INK }],
  ],
  elephant: [
    ['path', { d: 'M7.5 7C4 6 2 8 2.3 11.5c.3 3 2.6 4.2 5 3.6M16.5 7C20 6 22 8 21.7 11.5c-.3 3-2.6 4.2-5 3.6', fill: '#cfc8ea' }],
    ['path', { d: 'M7 9.5C7 6.5 9.2 4.5 12 4.5s5 2 5 5V13c0 1.6-1.2 2.6-2.4 3v3.2c0 1.2.8 1.8 1.8 1.6', fill: '#cfc8ea' }],
    ['path', { d: 'M7 9.5V13c0 1.6 1.2 2.6 2.4 3M9.4 16c1.2.6 4 .6 5.2 0', fill: 'none' }],
    ['circle', { cx: 10, cy: 10, r: 0.6, fill: INK }],
    ['circle', { cx: 14, cy: 10, r: 0.6, fill: INK }],
  ],
  monkey: [
    ['circle', { cx: 4.8, cy: 11, r: 2.6, fill: '#e7b48a' }],
    ['circle', { cx: 19.2, cy: 11, r: 2.6, fill: '#e7b48a' }],
    ['circle', { cx: 12, cy: 11.5, r: 7.2, fill: '#b9825a' }],
    ['path', { d: 'M7.6 14.3c0-2.2 2-3.2 4.4-3.2s4.4 1 4.4 3.2-2 3.8-4.4 3.8-4.4-1.6-4.4-3.8zM8.6 9.6c0-1.6 1.4-2.6 3.4-1.4 2-1.2 3.4-.2 3.4 1.4 0 1.4-1.2 1.8-3.4 1.8s-3.4-.4-3.4-1.8z', fill: '#f2d3b1' }],
    ['circle', { cx: 10.4, cy: 9.6, r: 0.6, fill: INK }],
    ['circle', { cx: 13.6, cy: 9.6, r: 0.6, fill: INK }],
    ['path', { d: 'M10.4 15.4q1.6 1.2 3.2 0' }],
  ],
  frog: [
    ['circle', { cx: 7.8, cy: 8.2, r: 2.8, fill: '#7ed957' }],
    ['circle', { cx: 16.2, cy: 8.2, r: 2.8, fill: '#7ed957' }],
    ['path', { d: 'M3.5 15c0-4 3.8-6 8.5-6s8.5 2 8.5 6-3.8 5.2-8.5 5.2S3.5 19 3.5 15z', fill: '#7ed957' }],
    ['circle', { cx: 7.8, cy: 8.2, r: 1, fill: INK }],
    ['circle', { cx: 16.2, cy: 8.2, r: 1, fill: INK }],
    ['path', { d: 'M8 15.2q4 3 8 0' }],
  ],
  snake: [
    ['path', { d: 'M4.5 19.5c3 0 4.5-1.8 4.5-4s-2.2-3.2-2.2-5.4S8.6 6 11.5 6s4.6 1.6 4.6 3.2', stroke: '#35b46a', 'stroke-width': 4 }],
    ['path', { d: 'M4.5 19.5c3 0 4.5-1.8 4.5-4s-2.2-3.2-2.2-5.4S8.6 6 11.5 6s4.6 1.6 4.6 3.2', 'stroke-width': 1.2 }],
    ['ellipse', { cx: 17, cy: 9.6, rx: 2.4, ry: 1.8, fill: '#35b46a' }],
    ['path', { d: 'M19.3 10h1.8M21.1 10l.8-.8M21.1 10l.8.8', stroke: '#e53950' }],
    ['circle', { cx: 17.6, cy: 9, r: 0.5, fill: INK }],
  ],
  oni: [
    ['path', { d: 'M7.6 7 6 2.6l3.6 2.8M16.4 7 18 2.6l-3.6 2.8', fill: '#ffd23f' }],
    ['circle', { cx: 12, cy: 13, r: 8, fill: '#ff6b6b' }],
    ['path', { d: 'M8 10.5l2.5 1M16 10.5l-2.5 1' }],
    ['circle', { cx: 9.8, cy: 12.6, r: 0.7, fill: INK }],
    ['circle', { cx: 14.2, cy: 12.6, r: 0.7, fill: INK }],
    ['path', { d: 'M8.5 16.2h7M10 16.2v1.5M14 16.2v1.5' }],
  ],
  leg: [
    ['path', { d: 'M9.5 2.5V12c0 2.2-.4 4.2-1 6.2l-.4 1.4c-.3 1 .4 1.6 1.5 1.6h7.6c.9 0 1.1-.9.4-1.4L14.2 18c-.3-.3-.5-.8-.5-1.3V2.5', fill: '#e7b48a' }],
  ],
  n10: num('10', 11),
  n100: num('100', 9),
  n123: num('123', 8.5),
};
