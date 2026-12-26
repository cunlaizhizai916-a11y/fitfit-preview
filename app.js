{
/* iPhoneのFitFitの中で開いた時だけ使う。運動・下のタブ・お休みは、アプリ本体に任せる */
const APP = window.webkit?.messageHandlers?.fitfit, tell = m => APP?.postMessage(m);
const $ = s => document.querySelector(s), view = $('#view'), sheet = $('#sheet'), box = sheet.firstElementChild;
const esc = t => String(t).replace(/[&<>"']/g, c => `&#${c.charCodeAt(0)};`);
const num = n => n.toLocaleString('ja-JP'), yen = n => '¥' + num(n);
const I = {
  today: '<circle cx="12" cy="5" r="2.2"/><path d="M12 8v6M7 10.5h10M12 14l-4 6M12 14l4 6"/>',
  chat: '<path d="M4 5h16v11H11l-5 4v-4H4z"/>', people: '<circle cx="9" cy="8" r="3"/><path d="M3 19c0-3.5 2.700-5.500 6-5.500s6 2 6 5.500M16 5.500a3 3 0 0 1 0 5.500M17.500 14c2.200.6 3.500 2.300 3.500 5"/>',
  events: '<rect x="4" y="5" width="16" height="15" rx="3"/><path d="M4 10h16M8 3v4M16 3v4"/>', shop: '<path d="M5 8h14l-1 12H6zM9 8V7a3 3 0 0 1 6 0v1"/>',
  color: '<circle cx="12" cy="12" r="8.500"/><path d="M12 3.500a8.500 8.500 0 0 1 0 17z" fill="currentColor"/>',
  x: '<path d="M6 6l12 12M18 6L6 18"/>', go: '<path d="M9 5l7 7-7 7"/>', ok: '<path d="M5 12.500l4.500 4.500L19 7.500"/>', more: '<circle cx="5" cy="12" r="1.200"/><circle cx="12" cy="12" r="1.200"/><circle cx="19" cy="12" r="1.200"/>', back: '<path d="M15 5l-7 7 7 7"/>', photo: '<rect x="3" y="5" width="18" height="14" rx="3"/><circle cx="8.500" cy="10" r="1.600"/><path d="M4 17l5-4 4 3 3-2.500 4 3.500"/>',
  cheer: '<path d="M4 10v4h3l8 4V6l-8 4zM18.500 9a4 4 0 0 1 0 6"/>', plus: '<path d="M12 5v14M5 12h14"/>', reply: '<path d="M10 7L4 12l6 5v-3.500c5 0 8 1 10 4.500 0-6-4-9-10-9z"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>' };
/* 画面の色。中身は index.html の data-c */
const COLORS = [['black', '黒', '#000'], ['sumi', '墨', '#26282a'], ['kon', '紺', '#0f1c30'], ['white', '白', '#fff'], ['cream', 'クリーム', '#f7f2e6'], ['sora', '空色', '#e6f0f6']];
let color = 'black';
const pal = () => COLORS.map(([k, n, c]) => `<button data-a="color:${k}" aria-pressed="${k === color}"><span class="sw" style="background:${c}"><i></i></span>${n}</button>`).join('');
function paint(k, save) { const c = COLORS.find(c => c[0] === k); if (!c) return; color = k; document.documentElement.dataset.c = k; $('meta[name=theme-color]').content = c[2]; document.querySelectorAll('.cols').forEach(e => { e.innerHTML = pal(); }); if (save) try { localStorage.setItem('fitfit-color', k); } catch {} }
const ic = k => `<svg class="i" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${I[k]}</svg>`;
const TABS = [['today', '今日'], ['chat', '相談'], ['people', 'みんな'], ['events', 'イベント'], ['shop', 'ショップ']];

/* 商品の絵。level を渡すと、黄色がそこまでたまる */
const SHAPE = {
  protein: ['M24 8h72l3 20 9 106q1 12-11 12H23q-12 0-11-12l9-106z', '<path d="M21 28h78"/><rect x="38" y="66" width="44" height="42" rx="7"/>'],
  tube: ['M18 14h26v14h-6v52a22 22 0 0 0 44 0V28h-6V14h26v14h-6v52a38 38 0 0 1-72 0V28h-6z', ''],
  shaker: ['M36 10h34l4 18h8v14l-8 96q-1 8-9 8H53q-8 0-9-8l-8-96V28h4z', '<path d="M36 42h46M46 74h16M48 92h12M49 110h9"/>'],
  mat: ['M34 26a26 10 0 0 1 52 0v102a26 10 0 0 1-52 0z', '<ellipse cx="60" cy="26" rx="26" ry="10"/><ellipse cx="60" cy="26" rx="15" ry="5.500"/><ellipse cx="60" cy="26" rx="5" ry="2"/><path d="M34 52a26 10 0 0 0 52 0M34 60a26 10 0 0 0 52 0M34 98a26 10 0 0 0 52 0M34 106a26 10 0 0 0 52 0"/>'],
  towel: ['M26 12h68v124H26z', '<path d="M26 26h68M26 110h68M26 118h68M60 26v84"/>'] };
let uid = 0;
const art = (id, level = 0) => { const k = 'g' + ++uid, [p, d] = SHAPE[id], y = 150 - 146 * level;
  return `<svg viewBox="0 0 120 152" aria-hidden="true"><clipPath id="${k}"><path d="${p}"/></clipPath><path d="${p}" fill="#2c2c2c"/>${level ? `<g clip-path="url(#${k})"><path fill="#f2e52e" d="M0 ${y}q30-5 60 0t60 0V152H0z"/></g>` : ''}<g fill="none" stroke="${level > .6 ? 'rgba(0,0,0,.45)' : 'rgba(255,255,255,.4)'}" stroke-width="1.200">${d}</g><path d="${p}" fill="none" stroke="rgba(255,255,255,.6)" stroke-width="1.200"/></svg>`; };

/* イベントの絵 */
const man = (x, y, s, pose) => `<g transform="translate(${x} ${y}) scale(${s})" fill="none" stroke="#111" stroke-width="7" stroke-linecap="round" stroke-linejoin="round"><circle cx="0" cy="-50" r="7" fill="#111" stroke="none"/><path d="${pose}"/></g>`;
const RUN = 'M0-38l-3 20M0-36l12 9 8-7M-1-36l-12 8 2 10M-3-18l13 7-3 15M-3-18l-8 12-12 2', WALK = 'M0-38v20M0-35l9 13M0-35l-9 13M0-18l8 20M0-18l-9 20', SIT = 'M0-38v24M0-34l-17-20M0-34l17-20M0-14l-22 8h44z';
const PIC = {
  river: `<rect width="320" height="180" fill="#8d9698"/><circle cx="236" cy="70" r="27" fill="#f2e52e"/><path d="M0 84h30V58h22v26h20V42h26v42h24V62h30v22h22V50h18v34h40V66h26v18h30V54h32v30z" fill="#667074"/><path d="M0 84h320v40H0z" fill="#b9bfbe"/><path d="M212 92h48M220 101h32M228 110h16" stroke="#f2e52e" stroke-width="3" stroke-linecap="round"/><path d="M0 122q160-18 320 0v58H0z" fill="#3c4346"/>` + man(120, 160, 1, RUN) + man(168, 157, .9, RUN),
  yoga: `<rect width="320" height="180" fill="#5b6163"/><rect x="186" y="18" width="100" height="96" rx="4" fill="#23282b"/><path d="M236 18v96M186 66h100" stroke="#5b6163" stroke-width="4"/><circle cx="262" cy="42" r="10" fill="#f2e52e"/><path d="M0 132h320v48H0z" fill="#a4a8a4"/><path d="M52 158h120l-10-10H64z" fill="#33393c"/>` + man(114, 158, 1.350, SIT),
  hill: `<rect width="320" height="180" fill="#b6bdbc"/><path d="M0 110l70-56 54 44 62-62 134 86v58H0z" fill="#8a9392"/><path d="M0 132q90-46 180-16t140-14v78H0z" fill="#5f6967"/><path d="M0 160q120-34 320-10v30H0z" fill="#343b3a"/><path d="M252 132v-32M252 100l-15 22h30zM252 86l-12 20h24z" fill="#232a29" stroke="#232a29" stroke-width="4"/>` + man(98, 152, .85, WALK) + man(132, 150, .85, WALK) + man(160, 150, .55, WALK),
  home: `<rect width="320" height="180" fill="#737a7b"/><path d="M0 134h320v46H0z" fill="#cfd1cc"/><rect x="150" y="38" width="122" height="84" rx="7" fill="#15191b"/><circle cx="211" cy="72" r="13" fill="#cfd1cc"/><path d="M184 116q0-26 27-26t27 26z" fill="#cfd1cc"/><path d="M134 134h154l-10-12H144z" fill="#3b4143"/><path d="M42 118h72q-4 32-36 32t-36-32z" fill="#f4f4f0"/><circle cx="66" cy="114" r="11" fill="#f2e52e"/><path d="M74 118q8-22 28 0z" fill="#59635b"/>`,
  mine: `<rect width="320" height="180" fill="#4b5255"/><circle cx="252" cy="62" r="34" fill="#f2e52e"/><path d="M0 140h320v40H0z" fill="#a7aca9"/>` + man(100, 160, 1, WALK) + man(144, 162, 1, WALK) + man(188, 160, 1, WALK) };
const day = e => { const [, m, d] = e.d.split('-').map(Number); return `<span class="date">${m}月<b class="n">${d}</b>${'日月火水木金土'[new Date(e.d + 'T00:00').getDay()]}曜</span>`; };
const dt = e => { const [, m, d] = e.d.split('-').map(Number); return `${m}月${d}日（${'日月火水木金土'[new Date(e.d + 'T00:00').getDay()]}）${esc(e.time)}`; };
const pic = e => `<span class="pic"><svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${PIC[e.kind]}</svg></span>`;
const mini = e => `<button class="mini" data-a="ev:${e.id}">${day(e)}<span><span class="t">${esc(e.title)}</span><span class="sub">${esc(e.place)}　${fee(e.fee)}</span></span>${ic('go')}</button>`;
/* 一緒に行く人。見えない設定の人は出さない */
const goes = e => { const l = (e.go || []).filter(w => !S.hidden.includes(w)); return l.length ? `<span class="gos"><span class="fs">${l.map(face).join('')}</span><span class="sub">${l[0]}さん${l.length > 1 ? `たち${l.length}人` : ''}が参加します</span></span>` : ''; };
const fee = n => n ? yen(n) : '無料';

const S = { pt: 2940, trained: false, ads: 0, goal: 'protein', cart: [], log: [['s', 'こんにちは、SORAです。体のことでも、続かない悩みでも、そのまま話してください。']], reps: {}, nu: 0, seg: 'ev', tag: 'すべて', joined: [], groups: ['c1'], cheer: [], posts: [], mine: [], draft: {}, rest: false, did: [3, 'スクワット'], pv: 'posts', dm: null, dms: DMS.map(t => ({ ...t })), agreed: false, hidden: [], off: [], got: {} };
let tab = 'today', opener = null, timer = 0, clock = 0;
const prod = id => PRODUCTS.find(p => p.id === id), events = () => [...S.mine, ...EVENTS], ev = id => events().find(e => e.id === id);
const NOTE = '<p class="sub note">見本の画面です。商品・人・イベントは架空で、数字は仮です。</p>';
const SORA = '<span class="face"><img src="sora.webp" alt=""></span>';

const V = {
  today() { const g = prod(S.goal), r = Math.min(1, S.pt / g.pt);
    return `<div class="hero"><img src="sora.webp" alt="担当トレーナーのSORA"><button class="pal" data-a="look" aria-label="画面の色を変える">${ic('color')}</button><button class="ghost bal" data-a="tab:shop"><span class="n">${num(S.pt)}</span>&nbsp;ポイント</button><div>
    <h1>${S.rest ? '今日は、<br>休む日にしましょう' : S.trained ? '今日の分、<br>できました' : '3回だけ、<br>動きましょう'}</h1><p class="sub" style="margin:10px 0 28px">${S.rest ? '休むのも、続けるうちの1つです。' : S.trained ? 'また明日、お待ちしています。' : `終わると${RULE.train}ポイントもらえます。`}</p>
    ${S.rest ? '<button class="main" data-a="tab:chat">SORAに相談する</button>' : `<button class="main" data-a="train">${S.trained ? 'もう一度、動く' : 'はじめる'}</button>`}
    <button class="goal" data-a="tab:shop">${art(g.id, r)}<span>${g.name}まで、${r < 1 ? `あと${num(g.pt - S.pt)}` : '届きました'}</span>${ic('go')}</button></div></div>`; },
  chat() { const first = S.log.length === 1, next = REPLY[S.last]?.next || [];
    return `<div class="chead">${SORA}<div><h2>SORAに相談</h2><p class="sub">見本です。決まった返事だけします。</p></div></div><div id="log" aria-live="polite"${first ? ' class="first"' : ''}>${first ? `<div class="hi"><img src="sora.webp" alt=""><h1>今日は、<br>どうしましたか</h1></div>${ASK.map((q, i) => `<button class="q" data-a="ask:${i}">${q}${ic('go')}</button>`).join('')}<p class="sub">SORAはAIです。診断や治療はできません。</p>` : S.log.map(line).join('')}</div>
    <div class="cfoot">${next.length && !first ? `<div class="row">${next.map(q => `<button class="chip" data-a="say:${q}">${q}</button>`).join('')}</div>` : ''}<form id="cf"><input id="ci" aria-label="相談を書く" placeholder="悩みを、そのまま書いてください" autocomplete="off" maxlength="300"><button aria-label="送る">${ic('up')}</button></form></div>`; },
  people() { if (S.dm) return thread(S.dm); const n = unread(), seg = (k, t) => `<button data-a="pv:${k}" aria-pressed="${S.pv === k}">${t}</button>`;
    return `<h1>みんな</h1><div class="seg">${seg('posts', '投稿')}${seg('me', '自分')}${seg('dm', `メッセージ${n ? `<i class="bdg n">${n}</i>` : ''}`)}</div>${S.pv === 'dm' ? inbox() : feed()}
    ${NOTE}<button class="link" style="margin-top:8px" data-a="guide">コミュニティガイドライン</button>`; },
  events() { const list = events().filter(e => S.tag === 'すべて' || e.tag.includes(S.tag)), my = events().filter(e => S.joined.includes(e.id));
    return `<h1>イベント</h1><div class="seg">${[['ev', '見つける'], ['co', 'コミュニティ']].map(([k, n]) => `<button data-a="seg:${k}" aria-pressed="${S.seg === k}">${n}</button>`).join('')}</div>
    ${S.seg === 'ev' ? `${my.length ? `<h2>参加する予定</h2>${my.map(mini).join('')}<h2 class="gap" style="margin-bottom:28px">ほかの予定</h2>` : ''}<div class="row tags">${['すべて', '無料', '初めて', '家族で'].map(t => `<button class="chip" data-a="tag:${t}" aria-pressed="${S.tag === t}">${t}</button>`).join('')}</div>${(l => l.length ? card(l[0]) + l.slice(1).map(mini).join('') : '<p class="sub" style="padding:16px 0">ほかの予定は、いまありません。</p>')(list.filter(e => !my.includes(e)))}`
      : COMMUNITIES.map(c => { const on = S.groups.includes(c.id); return `<div class="com"><span class="th"><svg viewBox="70 20 180 160" preserveAspectRatio="xMidYMid slice" aria-hidden="true">${PIC[c.kind]}</svg></span><div><h3>${c.name}</h3><p class="sub">${c.about}</p></div><button class="ghost${on ? ' on' : ''}" aria-pressed="${on}" data-a="group:${c.id}">${on ? '参加中' : '入る'}</button></div>`; }).join('')}
    <button class="host" data-a="host"><span><b>イベントを開く方へ</b><span class="sub">載せて、参加者を集める</span></span>${ic('go')}</button>${NOTE}`; },
  shop() { const g = prod(S.goal), r = Math.min(1, S.pt / g.pt), n = S.cart.length;
    return `<div class="top"><h1>${g.name}</h1><button class="ghost" data-a="cart">かご${n ? `&nbsp;<span class="n">${n}</span>` : ''}</button></div>
    <div class="big">${art(g.id, r)}<p class="n">${num(S.pt)}<small> / ${num(g.pt)}ポイント</small></p><p class="sub" style="margin:10px 0 28px">${r < 1 ? `あと${num(g.pt - S.pt)}ポイントで、商品代が0円になります` : '商品代0円で交換できます。送料は別です'}</p>
    ${r === 1 ? `<button class="main" data-a="swap:${g.id}">ポイントで交換する</button>` : !S.trained ? `<button class="main" data-a="train">運動して、${RULE.train}ポイントためる</button>` : S.ads < RULE.adMax ? `<button class="main" data-a="ad">広告を見て、${RULE.ad}ポイントためる</button>` : '<button class="main" disabled>今日の分は、ため終わりました</button>'}</div>
    <div class="sec"><h2>今日、ためる</h2></div>
    ${earn('train', '運動する', S.trained ? '今日の分を受け取りました' : '3回だけでも、もらえます', RULE.train, S.trained)}${earn('ad', '広告を見る', `今日 ${S.ads} / ${RULE.adMax}回`, RULE.ad, S.ads >= RULE.adMax)}
    <div class="sec"><h2>商品</h2></div><div class="grid">${PRODUCTS.map(p => `<button class="card" data-a="item:${p.id}"><span class="shelf">${art(p.id, p.id === S.goal ? r : 0)}</span><h3>${p.name}</h3><span class="sub">${num(p.pt)}ポイント</span></button>`).join('')}</div>${NOTE}`; } };

/* みんな：投稿 */
const face = w => `<span class="face" style="background:${PEOPLE[w] || '#4a4d50'}">${w[0]}</span>`;
const mineP = () => [...S.posts, ...POSTS].filter(p => p.me && !S.off.includes(p.id)), got = p => [...(S.got[p.id] || []), ...(p.by || [])];
const unread = () => S.dms.filter(t => !S.hidden.includes(t.who)).reduce((a, t) => a + (t.unread || (t.st === 'ask' ? 1 : 0)), 0);
const reps = p => [...(p.rep ? [p.rep] : []), ...(S.reps[p.id] || [])].filter(r => !S.hidden.includes(r[0]));
function feed() { const me = S.pv === 'me', all = [...S.posts, ...POSTS].filter(p => !S.off.includes(p.id) && !S.hidden.includes(p.who)), mine = mineP(), by = mine.flatMap(got), sum = by.length;
  return `${me ? `<div class="cheers"><p><b class="n">${sum}</b> 回の応援が届いています</p>${sum ? `<span class="fs">${[...new Set(by)].slice(0, 7).map(face).join('')}</span>` : ''}<p class="sub">この数は、あなたにだけ見えます。</p></div>` : ''}<button class="ask" data-a="write">${face('あなた')}<span>今日の体は、どうでしたか</span>${ic('photo')}</button>${(me ? mine : all).map(post).join('') || '<p class="sub" style="padding:32px 0">まだ投稿がありません。上の欄から、ひとこと書いてみませんか。</p>'}`; }
/* 記録の線。1つの谷が、1回のしゃがみ */
const wave = n => { const w = 320 / n; let d = 'M0 8'; for (let i = 0; i < n; i++) d += `C${w * (i + .32)} 8 ${w * (i + .28)} 56 ${w * (i + .5)} 56S${w * (i + .68)} 8 ${w * (i + 1)} 8`; return `<svg class="wv" viewBox="0 0 320 64" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke-width="2.200" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`; };
const did = ([n, name]) => `<div class="did"><p><b class="n">${n}</b> 回　${name}</p>${wave(n)}</div>`;
function post(p) { const e = p.ev && ev(p.ev), on = S.cheer.includes(p.id), g = got(p), r = reps(p), im = p.photo ? `<img class="ph" src="${p.photo}" alt="${p.who}が投稿した写真">` : p.pic ? `<span class="ph"><svg viewBox="0 0 320 180" preserveAspectRatio="xMidYMid slice" role="img" aria-label="山を歩く写真の代わりの絵">${PIC[p.pic]}</svg></span>` : '';
  return `<article class="post"><div class="who">${face(p.who)}<div style="flex:1"><b>${p.who}</b><br><span class="sub">${p.group}　${p.when}</span></div><button class="dot" data-a="${p.me ? 'own' : 'menu'}:${p.id}" aria-label="${p.who}の投稿のメニュー">${ic('more')}</button></div>
  ${p.text ? `<p style="overflow-wrap:anywhere;white-space:pre-line">${esc(p.text)}</p>` : ''}${im || p.did ? `<div class="media${im ? ' im' : ''}">${im}${p.did ? did(p.did) : ''}</div>` : ''}${e ? mini(e) : ''}
  ${p.me ? (g.length ? `<button class="by" data-a="who:${p.id}"><span class="fs">${g.slice(0, 3).map(face).join('')}</span><b>${g.length}人が応援</b>${ic('go')}</button>` : '<p class="sub" style="margin-top:14px">応援が届くと、ここに出ます。</p>') : ''}
  <div class="pa">${p.me ? '' : `<button aria-pressed="${on}" data-a="cheer:${p.id}">${ic('cheer')}${on ? '応援した' : '応援'}</button>`}<button data-a="reply:${p.id}" aria-label="返信${r.length ? r.length + '件' : ''}">${ic('reply')}${r.length ? ` <span class="n">${r.length}</span>` : ''}</button>${p.me ? '' : `<button data-a="dm:${p.who}" aria-label="${p.who}にメッセージ">${ic('chat')}</button>`}</div></article>`; }
const findP = id => [...S.posts, ...POSTS].find(p => p.id === id);
/* 写真は端末の中で小さく作り直す。撮った場所などの情報は、この時に消える */
function shrink(file) { return new Promise((ok, ng) => { const u = URL.createObjectURL(file), m = new Image(); m.onerror = () => { URL.revokeObjectURL(u); ng(); };
  m.onload = () => { const k = Math.min(1, 1080 / Math.max(m.naturalWidth, m.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(m.naturalWidth * k); c.height = Math.round(m.naturalHeight * k); c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8)); }; m.src = u; }); }

/* みんな：メッセージ */
const dmOf = w => S.dms.find(t => t.who === w);
function inbox() { const l = S.dms.filter(t => !S.hidden.includes(t.who)), row = t => `<button class="com dmr" data-a="dm:${t.who}">${face(t.who)}<div><h3>${t.who}</h3><p class="sub one">${esc(t.log.findLast(l => l[0] === 's' || l[0] === 'me')?.[1] || '')}</p></div><span class="sub" style="text-align:right">${t.when}${t.unread ? `<br><i class="bdg n">${t.unread}</i>` : ''}</span></button>`, ask = l.filter(t => t.st === 'ask'), ok = l.filter(t => t.st !== 'ask');
  return `${ask.length ? `<h2>はじめての人から</h2>${ask.map(row).join('')}<h2 class="gap">やり取り</h2>` : ''}${ok.map(row).join('') || '<p class="sub" style="padding:24px 0">まだメッセージがありません。</p>'}<button class="ghost wide" style="margin-top:36px" data-a="newdm">新しく送る</button>`; }
function thread(w) { const t = dmOf(w) || { who: w, st: 'new', log: [] }, l = [...t.log], qk = t.st === 'ok' && t.quick || [], c = POSTS.find(p => p.who === w)?.group; if (S.nu) l.splice(-S.nu, 0, ['d', 'ここから新しいメッセージ']);
  return `<div class="chead"><button class="dot" data-a="back" aria-label="戻る">${ic('back')}</button>${face(w)}<div style="flex:1"><h2>${w}</h2>${c ? `<p class="sub one">${c}</p>` : ''}</div><button class="dot" data-a="person:${w}" aria-label="${w}のメニュー">${ic('more')}</button></div><div id="log" aria-live="polite">${l.length ? l.map(line).join('') : `<p class="sub" style="margin:auto;text-align:center">初めての相手に送れるのは1通だけです。<br>相手が受け取ると、続けて送れます。</p>`}${t.st === 'wait' ? '<p class="sub" style="text-align:center;margin-top:8px">相手が受け取ると、続けて送れます。</p>' : ''}</div>
  <div class="cfoot">${t.st === 'ask' ? `<div style="padding:0 16px"><p class="sub" style="margin-bottom:10px">受け取るまで、相手は続けて送れません。断っても、相手には伝わりません。</p><button class="main" data-a="accept:${w}">受け取って返事をする</button><button class="ghost wide" data-a="deny:${w}">断る</button></div>` : `${qk.length ? `<div class="row">${qk.map((q, i) => `<button class="chip" data-a="quick:${i}">${q}</button>`).join('')}</div>` : ''}<form id="df"><input id="di" aria-label="メッセージを書く" placeholder="${t.st === 'wait' ? '相手の返事を待っています' : 'メッセージを書く'}" autocomplete="off" maxlength="500" ${t.st === 'wait' ? 'disabled' : ''}><button aria-label="送る" ${t.st === 'wait' ? 'disabled style="opacity:.4"' : ''}>${ic('up')}</button></form>`}</div>`; }
function sendDM(text) { text = text.trim(); if (!text) return; const w = S.dm; let t = dmOf(w); if (!t) S.dms.unshift(t = { who: w, st: 'new', log: [] }); if (t.st === 'wait' || t.st === 'ask') return;
  const first = t.st === 'new'; delete t.quick; S.nu = 0; if (t.when !== 'たった今' && t.log.length === 0) t.log.push(['d', '今日']); t.log.push(['me', text]); t.when = 'たった今'; if (first) t.st = 'wait'; draw();
  setTimeout(() => { if (S.hidden.includes(w)) return; t.st = 'ok'; t.log.push(['s', first ? 'メッセージありがとうございます。よろしくお願いします！（見本の返事）' : 'いいですね、そうしましょう！（見本の返事）']); if (tab === 'people' && S.dm === w) redraw('di'); else { t.unread = (t.unread || 0) + 1; if (tab === 'people') draw(true); else badge(); } }, first ? 3000 : 1300); }
/* 書きかけの文字を残して描き直す */
function redraw(id) { const v = $('#' + id)?.value || '', f = document.activeElement?.id === id; draw(); const e = $('#' + id); if (e) { e.value = v; if (f) e.focus(); } }

const earn = (a, t, s, p, done) => `<button class="earn${done ? ' done' : ''}" data-a="${a}" ${done ? 'disabled' : ''}><span class="ck">${done ? ic('ok') : ''}</span><span><b>${t}</b><span class="sub">${s}</span></span><b class="n">+${p}</b></button>`;
const card = e => `<button class="card ev" data-a="ev:${e.id}">${pic(e)}<span class="t"><h3>${esc(e.title)}</h3><span class="sub">${dt(e)}<br>${esc(e.place)}　${fee(e.fee)}</span></span></button>`;
const line = ([w, t, a]) => w === 'd' ? `<p class="dv"><span>${t}</span></p>` : w === 'e' || (w === 'a' && a.startsWith('ev:')) ? mini(ev(w === 'e' ? t : a.slice(3))) : w === 'a' ? `<button class="act" data-a="${a}">${t}${ic('go')}</button>` : `<div class="m${w === 'me' ? ' me' : ''}">${esc(t)}</div>`;

function draw(keep) { const y = view.scrollTop; view.className = tab === 'people' && S.dm ? 'chat dmv' : tab; view.innerHTML = V[tab](); view.scrollTop = keep ? y : 0;
  badge(); $('nav').hidden = tab === 'people' && !!S.dm; const l = $('#log'); if (l && !l.matches('.first')) l.scrollTop = 1e6; bar(); }
function badge() { tell('unread:' + unread()); $('nav').innerHTML = TABS.map(([k, n]) => `<button data-a="tab:${k}" ${k === tab ? 'aria-current="page"' : ''}>${ic(k)}${n}${k === 'people' && unread() ? '<i class="red" role="img" aria-label="未読あり"></i>' : ''}</button>`).join(''); }
const bar = () => tell('bar:' + (sheet.classList.contains('on') || (tab === 'people' && S.dm) ? 0 : 1));
function go(t) { if (APP && t === 'today') { close(); return tell('today'); } tell('tab:' + t); tab = t; S.dm = null; close(); hush(); draw(); if (!APP && location.hash.slice(1) !== t) history.replaceState(null, '', '#' + t); }
const hush = () => $('#toast').classList.remove('on');
function open(html) { clearInterval(clock); hush(); if (!sheet.classList.contains('on')) opener = document.activeElement?.dataset?.a; box.innerHTML = `<button class="x" data-a="close" aria-label="閉じる">${ic('x')}</button>` + html; box.scrollTop = 0; sheet.inert = false; view.inert = $('nav').inert = true; sheet.classList.add('on'); box.focus({ preventScroll: true }); bar(); }
function close() { clearInterval(clock); sheet.classList.remove('on'); sheet.inert = true; view.inert = $('nav').inert = false; if (opener) document.querySelector(`#view [data-a="${CSS.escape(opener)}"]`)?.focus({ preventScroll: true }); opener = null; bar(); }
function toast(t) { const e = $('#toast'); e.textContent = t; e.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => e.classList.remove('on'), 2400); }

function say(text) { text = text.trim(); if (!text) return; S.log.push(['me', text]); S.last = -1; draw(); S.last = REPLY.findIndex(r => r.re.test(text)); const r = REPLY[S.last], log = $('#log');
  log.insertAdjacentHTML('beforeend', '<div class="m dots" aria-label="入力中"><i></i><i></i><i></i></div>'); log.scrollTop = 1e6;
  setTimeout(() => { r.t.forEach(t => S.log.push(['s', t])); if (r.act) S.log.push(['a', ...r.act]); if (tab === 'chat') { const v = $('#ci').value, f = document.activeElement?.id === 'ci'; draw(); $('#ci').value = v; if (f) $('#ci').focus(); } }, 900); }

function cart() { const items = S.cart.map((c, i) => ({ ...prod(c.id), i, swap: c.swap })), sub = items.reduce((a, p) => a + (p.swap ? 0 : p.yen), 0), left = Math.max(0, RULE.free - sub), ship = left ? RULE.ship : 0;
  if (!items.length) return open('<h1>かごは空です</h1><p class="sub">商品を選ぶと、ここに入ります。</p><button class="main" data-a="close">商品を見る</button>');
  const more = PRODUCTS.filter(p => p.id !== 'protein' && !S.cart.some(c => c.id === p.id)).sort((a, b) => (a.yen < left) - (b.yen < left) || a.yen - b.yen), off = items.reduce((a, p) => a + (p.swap ? p.yen : 0), 0);
  open(`<h1>かご</h1>${items.map(p => `<div class="li"><span class="shelf">${art(p.id, p.swap ? 1 : 0)}</span><div><h3>${p.name}</h3><span class="sub">${p.swap ? `${num(p.pt)}ポイントで交換` : yen(p.yen)}</span></div><button class="ghost" data-a="del:${p.i}">外す</button></div>`).join('')}
  <div class="ship"><h2>${left ? `あと<span class="y n">${yen(left)}</span>で、送料が無料` : '送料が無料になりました'}</h2><div class="bar"><i style="width:${Math.min(100, sub / RULE.free * 100)}%"></i></div><p class="sub">${yen(RULE.free)}以上の買い物で無料。ポイントで交換した分は含みません。</p>
  ${left && more.length ? `<div class="row plus">${more.map(p => `<button data-a="add:${p.id}" aria-label="${p.name}を足す"><span class="shelf">${art(p.id)}<i class="pl">${ic('plus')}</i></span><b>${p.name}</b><span class="sub">${yen(p.yen)}</span>${p.yen >= left ? '<span class="y sub">これで無料</span>' : ''}</button>`).join('')}</div>` : ''}</div>
  <div class="sum"><span>商品</span><span class="n">${yen(sub + off)}</span></div>${off ? `<div class="sum y"><span>ポイントで交換</span><span class="n">−${yen(off)}</span></div>` : ''}<div class="sum"><span>送料</span><span class="n">${yen(ship)}</span></div>
  <p class="sub" style="margin-top:8px">見本なので、注文も支払いも発生しません。</p><div class="foot"><span><span class="sub">合計</span><b class="n">${yen(sub + ship)}</b></span><button class="main" data-a="buy">注文へ進む</button></div>`); }

function hostForm() { const d = S.draft; open(`<h1>イベントを載せる</h1><p class="sub">載せる前に、運営が内容を確かめます（案）。</p><form id="hf"><label>イベントの名前<input id="h-title" required maxlength="40" value="${esc(d.title || '')}" placeholder="例：公園で朝ストレッチ"></label><label>日にち<input id="h-d" type="date" required value="${esc(d.d || '2027-02-07')}"></label><label>時間<input id="h-time" maxlength="20" value="${esc(d.time || '9:00〜10:00')}"></label><label>場所<input id="h-place" required maxlength="30" value="${esc(d.place || '')}" placeholder="例：大阪市内の公園"></label><label>参加費（円）<input id="h-fee" type="number" inputmode="numeric" min="0" max="99999" value="${esc(d.fee || 0)}"></label><button class="main">この内容で載せる</button></form>`); }

const A = {
  look() { open(`<h1>画面の色</h1><div class="cols">${pal()}</div>`); }, color(k) { const f = document.activeElement?.closest('.cols'); paint(k, true); f?.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); },
  tab: go, close, today: () => go('today'), cart,
  train() { if (APP) { close(); return tell('train'); } if (S.rest) return go('today'); const first = !S.trained; S.trained = true; if (first) S.pt += RULE.train; draw(true);
    open(`<h1>お疲れ様でした！</h1><p class="n" style="font-size:112px;line-height:1.15;text-align:center;margin-top:12px">3<small style="font-size:20px"> 回</small></p><p style="text-align:center;font-weight:700" class="${first ? 'y' : ''}">${first ? `+${RULE.train}ポイント` : '今日のポイントは、受け取り済みです'}</p><p class="sub" style="text-align:center;margin-top:10px">運動の画面は今のアプリと同じなので、ここでは省いています。</p>
    ${S.ads < RULE.adMax ? `<button class="main" data-a="ad">広告を見て、あと${RULE.ad}ポイント</button>` : '<button class="main" data-a="tab:shop">ショップを見る</button>'}<button class="ghost wide" data-a="write">みんなに投稿する</button>`); },
  ad() { if (S.ads >= RULE.adMax) return; let s = 5; open(`<h2 style="line-height:32px">広告</h2><div class="ad"><b style="font-size:22px">ここに広告が流れます</b><span style="font-size:14px">見本では5秒です</span></div><button class="main" id="adb" data-a="adok" disabled>あと5秒</button>`);
    clock = setInterval(() => { const b = $('#adb'); if (--s > 0) b.textContent = `あと${s}秒`; else { clearInterval(clock); b.disabled = false; b.textContent = `${RULE.ad}ポイントを受け取る`; } }, 1000); },
  adok() { S.ads++; S.pt += RULE.ad; go('shop'); toast(`+${RULE.ad}ポイント。合計${num(S.pt)}ポイントです`); },
  item(id) { const p = prod(id), ok = S.pt >= p.pt, g = id === S.goal; open(`<div class="shelf top0">${art(id, g ? Math.min(1, S.pt / p.pt) : 0)}</div><h1>${p.name}</h1><p>${p.about}</p>
    <div class="facts"><div><span>交換</span><span><b class="n">${num(p.pt)}</b>ポイントで、商品代が0円${ok ? '' : `<br><span class="sub">あと${num(p.pt - S.pt)}ポイントです</span>`}</span></div><div><span>送料</span><span>${yen(RULE.ship)}。${yen(RULE.free)}以上の買い物で無料</span></div></div>
    <div class="foot two"><button class="ghost" data-a="add:${id}">${yen(p.yen)}で買う</button>${ok ? `<button class="main" data-a="swap:${id}">ポイントで交換</button>` : g ? '<button class="main" disabled>いまの目標です</button>' : `<button class="main" data-a="goal:${id}">目標にする</button>`}</div>`); },
  goal(id) { S.goal = id; close(); draw(); toast(`目標を「${prod(id).name}」にしました`); },
  swap(id) { const p = prod(id); if (S.pt < p.pt) return; S.pt -= p.pt; S.cart.push({ id, swap: true }); draw(true); cart(); },
  add(id) { S.cart.push({ id }); draw(true); cart(); },
  del(i) { const [c] = S.cart.splice(+i, 1); if (c?.swap) S.pt += prod(c.id).pt; draw(true); cart(); },
  buy() { S.cart = []; draw(); open('<h1>ここまでが見本です</h1><p>本番では、この後に届け先と支払い方法を選びます。いまは注文も支払いも発生していません。</p><button class="main" data-a="close">ショップに戻る</button>'); },
  ask: i => say(ASK[i]), say, rest() { if (APP) return tell('rest'); S.rest = true; go('today'); },
  seg(k) { S.seg = k; draw(); }, tag(t) { S.tag = t; draw(true); },
  group(id) { S.groups = S.groups.includes(id) ? S.groups.filter(g => g !== id) : [...S.groups, id]; draw(true); },
  cheer(id) { S.cheer = S.cheer.includes(id) ? S.cheer.filter(g => g !== id) : [...S.cheer, id]; draw(true); },
  ev(id) { const e = ev(id), on = S.joined.includes(id), h = e.host.replace('（見本）', ''), own = h === 'あなた';
    open(`${pic(e)}<h1>${esc(e.title)}</h1>${goes(e)}<p style="margin-top:12px">${esc(e.about)}</p><div class="facts"><div><span>日時</span><span>${dt(e)}</span></div><div><span>場所</span><span>${esc(e.place)}</span></div>${e.bring ? `<div><span>持ち物</span><span>${e.bring}</span></div>` : ''}</div>
    <div class="com" style="padding:0">${face(h)}<div><span class="sub">主催</span><h3>${esc(e.host)}</h3></div>${own ? '' : `<button class="ghost" data-a="dm:${h}">質問する</button>`}</div>
    <div class="foot"><span><span class="sub">参加費</span><b class="n">${fee(e.fee)}</b></span>${own ? `<button class="main" data-a="unhost:${id}">掲載を取り下げる</button>` : `<button class="main" data-a="join:${id}">${on ? '参加を取り消す' : '参加する'}</button>`}</div>`); },
  unhost(id) { S.mine = S.mine.filter(e => e.id !== id); close(); draw(true); toast('掲載を取り下げました'); },
  join(id) { const on = S.joined.includes(id); S.joined = on ? S.joined.filter(g => g !== id) : [...S.joined, id]; close(); draw(true); toast(on ? '参加を取り消しました' : '参加にしました（見本なので、申し込みはされません）'); },
  host: hostForm,
  pv(k) { S.pv = k; draw(); }, to(id) { S.draft.to = id; A.write(); },
  reply(id) { const p = findP(id), r = reps(p); S.rid = id; open(`<h1>返信</h1><p class="sub one">${p.who}　${esc(p.text || '写真の投稿')}</p>${r.map(([w, t]) => `<div class="com">${face(w)}<div><h3>${w}</h3><p style="overflow-wrap:anywhere">${esc(t)}</p></div></div>`).join('') || '<p style="padding:28px 0">まだ返信がありません。</p>'}<form id="rf" class="foot"><input id="ri" aria-label="返信を書く" placeholder="返信を書く" autocomplete="off" maxlength="200"><button aria-label="送る">${ic('up')}</button></form>`); },
  write() { const ph = S.draft.photo, gs = COMMUNITIES.filter(c => S.groups.includes(c.id)), to = gs.find(c => c.id === S.draft.to) || gs[0]; open(`<h1>投稿する</h1><form id="pf">${gs.length ? `<div class="row" style="margin-top:12px" role="group" aria-label="投稿先">${gs.map(c => `<button type="button" class="chip" data-a="to:${c.id}" aria-pressed="${c === to}">${c.name}</button>`).join('')}</div>` : '<p class="sub">コミュニティに入ると、投稿先を選べます。</p>'}
    <textarea id="p-text" class="wr" rows="3" maxlength="200" aria-label="ひとこと" placeholder="今日の体は、どうでしたか">${esc(S.draft.post || '')}</textarea>${ph || S.trained ? `<div class="media${ph ? ' im' : ''}">${ph ? `<img class="ph" src="${ph}" alt="選んだ写真"><button type="button" class="ghost" data-a="nophoto">写真を外す</button>` : ''}${S.trained ? did(S.did) : ''}</div>` : ''}${ph ? '<p class="sub" style="margin-top:14px">人が写っている時は、許可を取りましたか。撮った場所の情報は、自動で消しています。</p>' : `<label class="pick">${ic('photo')}写真を選ぶ<input id="p-file" type="file" accept="image/*"></label>`}
    ${S.agreed ? '' : '<label class="agree"><input id="p-ok" type="checkbox">コミュニティガイドラインを守ります</label>'}<button type="button" class="link" data-a="guide:write">ガイドラインを読む</button><div class="foot"><button class="main">投稿する</button></div></form>`); },
  nophoto() { delete S.draft.photo; A.write(); },
  who(id) { const g = got(findP(id)); open(`<h1>${g.length}人が応援</h1><p class="sub">だれが応援したかは、あなたにだけ見えます。</p>${g.map(w => `<div class="com">${face(w)}<div><h3>${w}</h3></div>${S.hidden.includes(w) ? '' : `<button class="ghost" data-a="dm:${w}">メッセージ</button>`}</div>`).join('')}`); },
  own(id) { open(`<h1>自分の投稿</h1><button class="ghost wide" data-a="erase:${id}">この投稿を消す</button>`); },
  erase(id) { S.off.push(id); close(); draw(true); toast('投稿を消しました'); },
  menu(id) { const w = findP(id).who; open(`<h1>${w}さんの投稿</h1><button class="ghost wide" data-a="report:${id}">この投稿を通報する</button><button class="ghost wide" data-a="hide:${w}">この人を表示しない</button><button class="ghost wide" data-a="guide">ガイドラインを読む</button>`); },
  person(w) { open(`<h1>${w}さん</h1><button class="ghost wide" data-a="report:@${w}">通報する</button><button class="ghost wide" data-a="hide:${w}">この人を表示しない</button><button class="ghost wide" data-a="guide">ガイドラインを読む</button>`); },
  report(id) { open(`<h1>通報の理由</h1><p class="sub">通報した人の名前は、相手に伝えません。</p>${REPORT.map((t, i) => `<button class="earn" data-a="sent:${i}|${id}"><b style="flex:1">${t}</b>${ic('go')}</button>`).join('')}`); },
  sent(x) { const id = x.slice(x.indexOf('|') + 1), w = id[0] === '@' ? id.slice(1) : findP(id).who; if (id[0] !== '@') S.off.push(id); draw(true); open(`<h1>通報を受け取りました</h1><p>${id[0] === '@' ? '運営が内容を確かめます。' : 'この投稿は、あなたの画面から消えました。運営が内容を確かめます。'}</p><p class="sub" style="margin-top:10px">見本なので、どこにも送られていません。</p><button class="main" data-a="close">閉じる</button><button class="ghost wide" data-a="hide:${w}">${w}さんを表示しない</button>`); },
  hide(w) { S.hidden = [...new Set([...S.hidden, w])]; S.dm = null; close(); draw(true); toast(`${w}さんを表示しません。ガイドラインの下で戻せます`); },
  unhide(w) { S.hidden = S.hidden.filter(x => x !== w); draw(true); A.guide(); },
  guide(from) { open(`<h1>コミュニティ<br>ガイドライン</h1><p class="sub">「みんな」「メッセージ」「イベント」で守ること（案・第1版）</p>${GUIDE.map(([t, l]) => `<h2 style="margin:26px 0 8px">${t}</h2><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}${S.hidden.length ? `<h2 style="margin:26px 0 0">表示しない人</h2>${S.hidden.map(w => `<div class="com">${face(w)}<div><h3>${w}</h3></div><button class="ghost" data-a="unhide:${w}">戻す</button></div>`).join('')}` : ''}<button class="main" data-a="${from === 'write' ? 'write' : 'close'}">${from === 'write' ? '投稿に戻る' : '閉じる'}</button>`); },
  dm(w) { close(); hush(); if (tab !== 'people') tell('tab:people'); tab = 'people'; S.pv = 'dm'; S.dm = w; const t = dmOf(w); S.nu = t?.unread || 0; if (t) t.unread = 0; draw(); }, quick: i => sendDM(dmOf(S.dm).quick[i]), back() { S.dm = null; draw(); },
  accept(w) { dmOf(w).st = 'ok'; draw(); $('#di').focus(); }, deny(w) { S.dms = S.dms.filter(t => t.who !== w); S.dm = null; draw(); toast('断りました。相手には伝わりません'); },
  newdm() { const l = Object.keys(PEOPLE).filter(w => !S.hidden.includes(w) && !dmOf(w)); open(`<h1>だれに送りますか</h1><p class="sub">同じコミュニティの人に送れます。</p>${l.map(w => `<button class="com dmr" data-a="dm:${w}">${face(w)}<div><h3>${w}</h3></div>${ic('go')}</button>`).join('') || '<p style="margin-top:16px">全員と、もうやり取りがあります。</p>'}`); } };

document.addEventListener('click', e => { if (e.target === sheet) return close(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const s = b.dataset.a, i = s.indexOf(':'); A[i < 0 ? s : s.slice(0, i)](i < 0 ? undefined : s.slice(i + 1)); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && sheet.classList.contains('on')) close(); });
document.addEventListener('input', e => { const id = e.target.id; if (id === 'p-text') S.draft.post = e.target.value; else if (id.startsWith('h-')) S.draft[id.slice(2)] = e.target.value; });
document.addEventListener('change', async e => { if (e.target.id !== 'p-file' || !e.target.files[0]) return; try { S.draft.photo = await shrink(e.target.files[0]); A.write(); } catch { toast('この写真は開けませんでした。別の写真を選んでください'); } });
document.addEventListener('submit', e => { e.preventDefault(); const v = id => $('#' + id).value.trim();
  if (e.target.id === 'cf') say($('#ci').value);
  if (e.target.id === 'rf' && v('ri')) { (S.reps[S.rid] ||= []).push(['あなた', v('ri')]); draw(true); A.reply(S.rid); toast('返信しました（見本なので、だれにも届きません）'); }
  if (e.target.id === 'df') sendDM($('#di').value);
  if (e.target.id === 'pf') { const text = v('p-text'), photo = S.draft.photo; if (!text && !photo) return toast('写真か、ひとことを入れてください'); if (!S.agreed && !$('#p-ok').checked) return $('#p-ok').scrollIntoView({ block: 'center' }), toast('ガイドラインを読んで、チェックを入れてください');
    S.agreed = true; const id = 'm' + Date.now(); S.posts.unshift({ id, who: 'あなた', me: true, when: 'たった今', group: (COMMUNITIES.find(c => c.id === S.draft.to && S.groups.includes(c.id)) || COMMUNITIES.find(c => S.groups.includes(c.id)))?.name || 'みんな', text, photo, did: S.trained ? S.did : null }); delete S.draft.post; delete S.draft.photo; S.pv = 'posts'; go('people'); toast('投稿しました（見本なので、だれにも届きません）');
    ['みお', 'はる'].forEach((w, i) => setTimeout(() => { if (S.off.includes(id)) return; S.got[id] = [w, ...(S.got[id] || [])]; if (tab === 'people' && !S.dm && !sheet.classList.contains('on')) draw(true); toast(`${w}さんが応援しました（見本）`); }, 3500 + i * 3000)); }
  if (e.target.id === 'hf' && v('h-title') && v('h-place')) { const f = Math.max(0, +v('h-fee') || 0); S.mine.unshift({ id: 'h' + Date.now(), kind: 'mine', title: v('h-title'), d: v('h-d'), time: v('h-time'), place: v('h-place'), fee: f, tag: f ? [] : ['無料'], host: 'あなた（見本）', about: '主催者が書いた説明が、ここに入ります。' }); S.draft = {}; S.seg = 'ev'; S.tag = 'すべて'; go('events'); toast('載せると、このように見えます'); } });
addEventListener('hashchange', () => { const t = location.hash.slice(1); if (V[t] && t !== tab) go(t); });

if (APP) { document.body.classList.add('app'); document.querySelector('meta[name=viewport]').content += ',viewport-fit=cover,user-scalable=no'; tab = 'chat';
  addEventListener('focusin', e => document.body.classList.toggle('kb', e.target.matches('input:not([type=checkbox],[type=file]),textarea'))); addEventListener('focusout', () => document.body.classList.remove('kb'));
  window.FitFit = { show(t) { if (t === tab || !V[t]) return; tab = t; S.dm = null; close(); hush(); draw(); },
    inset(t, b) { document.body.style.setProperty('--t', t + 'px'); document.body.style.setProperty('--b', b + 'px'); const l = $('#log'); if (l && !l.matches('.first')) l.scrollTop = 1e6; },
    trained(n, name, quiet) { S.did = [n, name]; const first = !S.trained; S.trained = true; if (first) S.pt += RULE.train; if (!sheet.classList.contains('on')) draw(true); if (first && !quiet) toast(`+${RULE.train}ポイント。合計${num(S.pt)}ポイントです`); } }; }
let kept = null; try { kept = localStorage.getItem('fitfit-color'); } catch {} paint(COLORS.some(c => c[0] === kept) ? kept : 'black');
const start = d => { if (d?.S) Object.assign(S, d.S); const t = d?.tab || location.hash.slice(1); if (V[t]) tab = t; draw(); }, hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, tab })); hot?.ready ? hot.ready(start) : start(hot?.data); tell('ready');
}
