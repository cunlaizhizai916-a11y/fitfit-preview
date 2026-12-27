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
  cheer: '<path d="M4 10v4h3l8 4V6l-8 4zM18.500 9a4 4 0 0 1 0 6"/>', plus: '<path d="M12 5v14M5 12h14"/>',
  send: '<path d="M21 4L3 10.500l7 3.500 3.500 7zM21 4L10 14"/>', talk: '<path d="M12 4a8 8 0 1 1-3.600 15.100L4 20l1-4.200A8 8 0 0 1 12 4z"/>', heart: '<path d="M12 20S4 15 4 9.300A4.300 4.300 0 0 1 12 7.200 4.300 4.300 0 0 1 20 9.300C20 15 12 20 12 20z"/>', save: '<path d="M6 4h12v16l-6-4.500L6 20z"/>', grid: '<path d="M4 4h7v7H4zM13 4h7v7h-7zM4 13h7v7H4zM13 13h7v7h-7z"/>', pen: '<path d="M4 20l1-5L16 4l4 4L9 19z"/>',
  tune: '<path d="M4 8h9M19 8h1M4 16h1M11 16h9"/><circle cx="16" cy="8" r="2.500"/><circle cx="8" cy="16" r="2.500"/>',
  up: '<path d="M12 19V5M6 11l6-6 6 6"/>' };
/* 画面の色。中身は index.html の data-c */
const COLORS = [['black', '黒', '#000'], ['sumi', '墨', '#26282a'], ['kon', '紺', '#0f1c30'], ['white', '白', '#fff'], ['cream', 'クリーム', '#f7f2e6'], ['sora', '空色', '#e6f0f6']];
let color = 'black';
const pal = () => COLORS.map(([k, n, c]) => `<button data-a="color:${k}" aria-pressed="${k === color}"><span class="sw" style="background:${c}"><i></i></span>${n}</button>`).join('');
function paint(k, save) { const c = COLORS.find(c => c[0] === k); if (!c) return; color = k; document.documentElement.dataset.c = k; $('meta[name=theme-color]').content = c[2]; document.querySelectorAll('.cols').forEach(e => { e.innerHTML = pal(); }); if (save) try { localStorage.setItem('fitfit-color', k); } catch {} }
const ic = k => `<svg class="i" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true">${I[k]}</svg>`;
const TABS = [['today', '今日'], ['chat', '相談'], ['people', 'みんな'], ['events', 'イベント'], ['shop', 'ショップ']];

/* 写真。すべてAIで作った物で、実在の人・商品ではない */
const src = k => `ph/${k}.jpg`, img = (k, alt = '') => `<img src="${src(k)}" alt="${alt}" loading="lazy" draggable="false">`;
const pic = (k, c = '') => `<span class="pic ${c}">${img(k)}</span>`;
/* 保存。k は 投稿のid／ev:id／it:id */
const mark = (k, c = '') => `<button class="sv ${c}" data-a="save:${k}" aria-pressed="${S.saved.includes(k)}" aria-label="保存する">${ic('save')}</button>`;
const day = e => { const [, m, d] = e.d.split('-').map(Number); return `<span class="date">${m}月<b class="n">${d}</b>${'日月火水木金土'[new Date(e.d + 'T00:00').getDay()]}曜</span>`; };
const dt = e => { const [, m, d] = e.d.split('-').map(Number); return `${m}月${d}日（${'日月火水木金土'[new Date(e.d + 'T00:00').getDay()]}）${esc(e.time)}`; };
const mini = e => `<button class="mini" data-a="ev:${e.id}">${day(e)}<span><span class="t">${esc(e.title)}</span><span class="sub">${esc(e.place)}　${fee(e.fee)}</span></span>${ic('go')}</button>`;
/* 一緒に行く人。見えない設定の人は出さない */
const goes = e => { const l = (e.go || []).filter(w => !S.hidden.includes(w)); return l.length ? `<span class="gos"><span class="fs">${l.map(face).join('')}</span><span class="sub">${l[0]}さん${l.length > 1 ? `たち${l.length}人` : ''}が参加します</span></span>` : ''; };
const fee = n => n ? yen(n) : '無料';

/* 専属トレーナー。set=作り終えた、likes=好きなこと、type=診断の文字、off=使わない記録、no=苦手な言い方。端末の外へは出さない */
function fresh() { return { set: false, likes: [], type: {}, shot: null, tone: null, how: null, praise: null, rest: null, off: [], no: [], sit: 'am' }; }
/* トレーナーの姿。use=いまの姿、made=作った姿、left=残りの回数。u は最初の設定の答え */
function look0() { return { use: null, name: '', made: [], left: 3, kind: 'w', mood: '0', wish: '' }; }
const S = { pt: 2940, trained: false, ads: 0, goal: 'protein', cart: [], log: [['s', 'こんにちは、SORAです。体のことでも、続かない悩みでも、そのまま話してください。']], reps: {}, nu: 0, seg: 'ev', tag: 'すべて', joined: [], groups: ['c1'], cheer: [], posts: [], mine: [], draft: {}, rest: false, did: [3, 'スクワット'], pv: 'posts', dm: null, dms: DMS.map(t => ({ ...t })), agreed: false, hidden: [], off: [], got: {}, saved: [], seen: [], prof: null, one: null, ptab: 'grid', me: fresh(), u: {}, tr: look0() };
let tab = 'today', opener = null, timer = 0, clock = 0;
const prod = id => PRODUCTS.find(p => p.id === id), events = () => [...S.mine, ...EVENTS], ev = id => events().find(e => e.id === id);
const NOTE = '<p class="sub note">見本の画面です。商品・人・イベントは架空で、数字は仮です。写真はAIで作りました。</p>';
const SORA = '<span class="face"><img src="sora.webp" alt=""></span>';
/* 作った姿と名前に差し替える。画面に出す直前の1か所だけで行う */
const named = t => S.tr.name ? t.replaceAll('SORA', () => S.tr.name) : t;
const skin = h => { const t = S.tr; if (t.use) h = h.replaceAll(SORA, `<span class="face"><img src="tr/${t.use}_f.jpg" alt=""></span>`).replaceAll('<img src="sora.webp"', `<img class="own" src="tr/${t.use}.jpg"`); return t.name ? h.replaceAll('SORA', () => esc(t.name)) : h; };

const V = {
  today() { const g = prod(S.goal), r = Math.min(1, S.pt / g.pt);
    return `<div class="hero"><img src="sora.webp" alt="担当トレーナーのSORA"><button class="pal" data-a="look" aria-label="画面の色を変える">${ic('color')}</button><button class="ghost mine" data-a="me">${S.me.set || S.tr.use ? 'あなたのSORA' : '専属にする'}</button><button class="ghost bal" data-a="tab:shop"><span class="n">${num(S.pt)}</span>&nbsp;ポイント</button><div>
    <h1>${S.rest ? '今日は、<br>休む日にしましょう' : S.trained ? '今日の分、<br>できました' : '3回だけ、<br>動きましょう'}</h1><p class="sub" style="margin:10px 0 28px">${S.rest ? '休むのも、続けるうちの1つです。' : S.trained ? 'また明日、お待ちしています。' : S.me.set ? hooks()[0] : `終わると${RULE.train}ポイントもらえます。`}</p>
    ${S.rest ? '<button class="main" data-a="tab:chat">SORAに相談する</button>' : `<button class="main" data-a="train">${S.trained ? 'もう一度、動く' : 'はじめる'}</button>`}
    <button class="goal" data-a="tab:shop"><span class="ring" style="--r:${r}">${img(g.id)}</span><span>${g.name}まで、${r < 1 ? `あと${num(g.pt - S.pt)}` : '届きました'}</span>${ic('go')}</button></div></div>`; },
  chat() { const first = S.log.length === 1, next = [...(S.me.set && REPLY[S.last]?.k ? ['別の説明で'] : []), ...(REPLY[S.last]?.next || [])];
    return `<div class="chead">${SORA}<div><h2>SORAに相談</h2><p class="sub">見本です。決まった返事です</p></div><button class="dot" data-a="me" aria-label="${S.me.set ? 'SORAの話し方を直す' : 'SORAを、あなた専属にする'}">${ic('tune')}</button></div><div id="log" aria-live="polite"${first ? ' class="first"' : ''}>${first ? `<div class="hi"><img src="sora.webp" alt=""><h1>今日は、<br>どうしましたか</h1></div>${asks().map(q => `<button class="q" data-a="${ASK.includes(q) ? 'ask:' + ASK.indexOf(q) : 'say:' + q}">${q}${ic('go')}</button>`).join('')}<p class="sub">SORAはAIです。診断や治療はできません。</p>` : S.log.map(line).join('')}</div>
    <div class="cfoot">${next.length && !first ? `<div class="row">${next.map(q => `<button class="chip" data-a="say:${q}">${q}</button>`).join('')}</div>` : ''}<form id="cf"><input id="ci" aria-label="相談を書く" placeholder="悩みを、そのまま書いてください" autocomplete="off" maxlength="300"><button aria-label="送る">${ic('up')}</button></form></div>`; },
  people() { if (S.dm) return thread(S.dm); if (S.one) return `${head('投稿')}${post(findP(S.one))}`; if (S.prof) return profile(S.prof); if (S.pv === 'dm') return inbox(); const n = unread();
    return `<div class="top ph0"><h1>みんな</h1><span class="acts"><button class="dot" data-a="write" aria-label="投稿する">${ic('plus')}</button><button class="dot" data-a="pv:dm" aria-label="メッセージ${n ? `、未読${n}件` : ''}">${ic('send')}${n ? `<i class="bdg n">${n}</i>` : ''}</button><button class="dot" data-a="prof:あなた" aria-label="自分のページ">${face('あなた')}</button></span></div>${circles()}${feed()}
    ${NOTE}<button class="link" style="margin-top:8px" data-a="guide">コミュニティガイドライン</button>`; },
  events() { const list = events().filter(e => S.tag === 'すべて' || e.tag.includes(S.tag)), my = events().filter(e => S.joined.includes(e.id));
    return `<h1>イベント</h1><div class="seg">${[['ev', '見つける'], ['co', 'コミュニティ']].map(([k, n]) => `<button data-a="seg:${k}" aria-pressed="${S.seg === k}">${n}</button>`).join('')}</div>
    ${S.seg === 'ev' ? `${my.length ? `<h2>参加する予定</h2>${my.map(mini).join('')}<h2 class="gap" style="margin-bottom:28px">ほかの予定</h2>` : ''}<div class="row tags">${['すべて', '無料', '初めて', '家族で'].map(t => `<button class="chip" data-a="tag:${t}" aria-pressed="${S.tag === t}">${t}</button>`).join('')}</div>${(l => l.length ? card(l[0], true) + `<div class="duo">${l.slice(1).map(e => card(e)).join('')}</div>` : '<p class="sub" style="padding:16px 0">ほかの予定は、いまありません。</p>')(list.filter(e => !my.includes(e)))}`
      : `<div class="duo">${COMMUNITIES.map(c => { const on = S.groups.includes(c.id); return `<div><button class="card" data-a="co:${c.id}">${pic(c.pic, 'sq')}<h3>${c.name}</h3><span class="sub">${c.about}</span></button><button class="ghost full${on ? ' on' : ''}" aria-pressed="${on}" data-a="group:${c.id}">${on ? '参加中' : '入る'}</button></div>`; }).join('')}</div>`}
    <button class="host" data-a="host"><span><b>イベントを開く方へ</b><span class="sub">載せて、参加者を集める</span></span>${ic('go')}</button>${NOTE}`; },
  shop() { const g = prod(S.goal), r = Math.min(1, S.pt / g.pt), n = S.cart.length;
    return `<div class="top ph0"><h1>ショップ</h1><button class="dot" data-a="cart" aria-label="かご${n ? `、${n}点` : ''}">${ic('shop')}${n ? `<i class="bdg n">${n}</i>` : ''}</button></div>
    <button class="want" data-a="item:${g.id}" aria-label="${g.name}の詳細">${img(g.id, g.name)}</button>
    <div class="big"><h2>${g.name}</h2><p class="n">${num(S.pt)}<small> / ${num(g.pt)}ポイント</small></p><span class="bar"><i style="width:${r * 100}%"></i></span><p class="sub" style="margin:12px 0 24px">${r < 1 ? `あと${num(g.pt - S.pt)}ポイントで、商品代が0円になります` : '商品代0円で交換できます。送料は別です'}</p>
    ${r === 1 ? `<button class="main" data-a="swap:${g.id}">ポイントで交換する</button>` : !S.trained ? `<button class="main" data-a="train">運動して、${RULE.train}ポイントためる</button>` : S.ads < RULE.adMax ? `<button class="main" data-a="ad">広告を見て、${RULE.ad}ポイントためる</button>` : '<button class="main" disabled>今日の分は、ため終わりました</button>'}</div>
    <div class="sec"><h2>今日、ためる</h2></div>
    ${earn('train', '運動する', S.trained ? '今日の分を受け取りました' : '3回だけでも、もらえます', RULE.train, S.trained)}${earn('ad', '広告を見る', `今日 ${S.ads} / ${RULE.adMax}回`, RULE.ad, S.ads >= RULE.adMax)}
    <div class="sec"><h2>商品</h2></div><div class="goods">${PRODUCTS.map(p => `<div><button class="card" data-a="item:${p.id}">${pic(p.id)}<h3>${p.name}</h3><span class="sub">${p.id === S.goal ? 'いまの目標' : num(p.pt) + 'ポイント'}</span></button>${mark('it:' + p.id)}</div>`).join('')}</div>${NOTE}`; } };

/* みんな：投稿 */
const face = w => `<span class="face" style="background:${PEOPLE[w] || '#4a4d50'}">${FACE[w] ? img(FACE[w]) : w[0]}</span>`;
const mineP = () => [...S.posts, ...POSTS].filter(p => p.me && !S.off.includes(p.id)), got = p => [...(S.got[p.id] || []), ...(p.by || [])];
const unread = () => S.dms.filter(t => !S.hidden.includes(t.who)).reduce((a, t) => a + (t.unread || (t.st === 'ask' ? 1 : 0)), 0);
const reps = p => [...(p.rep ? [p.rep] : []), ...(S.reps[p.id] || [])].filter(r => !S.hidden.includes(r[0]));
function feed() { return [...S.posts, ...POSTS].filter(p => !S.off.includes(p.id) && !S.hidden.includes(p.who)).map(post).join('') || '<p class="sub" style="padding:32px 0">まだ投稿がありません。上の＋から、ひとこと書いてみませんか。</p>'; }
const head = (t, right = '') => `<div class="top sub0"><button class="dot" data-a="back" aria-label="戻る">${ic('back')}</button><h2>${t}</h2><span class="dot">${right}</span></div>`;
/* 今日の1枚。丸の輪が黄色い人は、まだ見ていない */
const todays = () => [...(S.trained ? [{ who: 'あなた', say: '今日の分、できました', did: S.did }] : []), ...TODAY].filter(t => !S.hidden.includes(t.who));
const circles = () => `<div class="row cir" role="group" aria-label="今日の1枚">${S.trained ? '' : `<button data-a="train"><span class="rg none">${face('あなた')}<i class="pl">${ic('plus')}</i></span>今日の分</button>`}${todays().map(t => `<button data-a="story:${t.who}"><span class="rg${S.seen.includes(t.who) ? ' seen' : ''}">${face(t.who)}</span>${t.who}</button>`).join('')}</div>`;
/* 人のページ。応援の数は、自分のページにだけ出す */
const tile = p => `<button data-a="one:${p.id}" aria-label="${p.who}の投稿：${esc((p.text || '写真').slice(0, 20))}">${p.photo ? `<img src="${p.photo}" alt="">` : p.pic ? img(p.pic[0]) : p.did ? `<span class="rec"><b class="n">${p.did[0]}</b>${wave(p.did[0])}</span>` : `<span class="txt">${esc(p.text)}</span>`}</button>`;
function profile(w) { const me = w === 'あなた', l = me ? mineP() : POSTS.filter(p => p.who === w && !S.off.includes(p.id)), gs = me ? COMMUNITIES.filter(c => S.groups.includes(c.id)) : COMMUNITIES.filter(c => c.who.includes(w)), sum = l.flatMap(got).length, sv = me && S.ptab === 'save';
  const kept = S.saved.map(k => k.startsWith('ev:') ? ev(k.slice(3)) && `<button data-a="${k}" aria-label="${esc(ev(k.slice(3)).title)}">${img(ev(k.slice(3)).pic)}</button>` : k.startsWith('it:') ? `<button data-a="item:${k.slice(3)}" aria-label="${prod(k.slice(3)).name}">${img(k.slice(3))}</button>` : findP(k) && !S.off.includes(k) && !S.hidden.includes(findP(k).who) ? tile(findP(k)) : '').join('');
  return `${head(w, me ? '' : `<button class="dot" data-a="person:${w}" aria-label="${w}のメニュー">${ic('more')}</button>`)}<div class="pro">${face(w)}<div><p><b class="n">${l.length}</b>投稿</p>${me ? `<p><b class="n">${sum}</b>応援</p>` : ''}<p><b class="n">${gs.length}</b>コミュニティ</p></div></div>
  <p class="sub">${gs.map(c => c.name).join('、') || 'まだコミュニティに入っていません'}${me ? '<br>応援の数は、あなたにだけ見えます。' : ''}</p><button class="ghost full" data-a="${me ? 'write' : 'dm:' + w}">${me ? '投稿する' : 'メッセージ'}</button>
  ${me ? `<div class="ptabs">${[['grid', '投稿'], ['save', '保存した物']].map(([k, n]) => `<button data-a="ptab:${k}" aria-pressed="${S.ptab === k}" aria-label="${n}">${ic(k)}</button>`).join('')}</div>` : '<div style="height:28px"></div>'}
  <div class="tiles">${sv ? kept : l.map(tile).join('')}</div>${(sv ? kept : l.length) ? '' : `<p class="sub" style="text-align:center;padding:36px 0">${sv ? '投稿、イベント、商品のしおりを押すと、<br>ここに集まります。' : 'まだ投稿がありません。'}</p>`}`; }
/* 記録の線。1つの谷が、1回のしゃがみ */
const wave = n => { const w = 320 / n; let d = 'M0 8'; for (let i = 0; i < n; i++) d += `C${w * (i + .32)} 8 ${w * (i + .28)} 56 ${w * (i + .5)} 56S${w * (i + .68)} 8 ${w * (i + 1)} 8`; return `<svg class="wv" viewBox="0 0 320 64" preserveAspectRatio="none" aria-hidden="true"><path d="${d}" fill="none" stroke-width="2.200" stroke-linecap="round" vector-effect="non-scaling-stroke"/></svg>`; };
const did = ([n, name]) => `<div class="did"><p><b class="n">${n}</b> 回　${name}</p>${wave(n)}</div>`;
function post(p) { const e = p.ev && ev(p.ev), on = S.cheer.includes(p.id), g = got(p), r = reps(p), u = p.use && prod(p.use), ims = p.photo ? [`<img src="${p.photo}" alt="${p.who}が投稿した写真" draggable="false">`] : (p.pic || []).map((k, i) => img(k, `${p.who}の写真${p.pic.length > 1 ? i + 1 : ''}`)), im = ims.length;
  return `<article class="post"><div class="who"><button class="nm" data-a="prof:${p.who}">${face(p.who)}<span><b>${p.who}</b><span class="sub">${p.group}</span></span></button><button class="dot" data-a="${p.me ? 'own' : 'menu'}:${p.id}" aria-label="${p.who}の投稿のメニュー">${ic('more')}</button></div>
  ${im ? '' : `<p class="say">${esc(p.text)}</p>`}${im || p.did ? `<div class="media${im ? ' im' : ''}"${im && !p.me ? ` data-dt="${p.id}"` : ''}>${im ? `<div class="car">${ims.join('')}</div>` : ''}${p.did ? did(p.did) : ''}${im > 1 ? `<span class="dts">${ims.map((_, i) => `<i${i ? '' : ' class="on"'}></i>`).join('')}</span>` : ''}${u ? `<button class="use" data-a="item:${u.id}">${ic('shop')}${u.name}</button>` : ''}</div>` : ''}
  <div class="pa">${p.me ? '' : `<button aria-pressed="${on}" data-a="cheer:${p.id}" aria-label="応援する">${ic('heart')}</button>`}<button data-a="reply:${p.id}" aria-label="返信${r.length ? r.length + '件' : ''}">${ic('talk')}</button>${p.me ? '' : `<button data-a="dm:${p.who}" aria-label="${p.who}にメッセージ">${ic('send')}</button>`}${mark(p.id)}</div>
  ${p.me ? (g.length ? `<button class="by" data-a="who:${p.id}"><span class="fs">${g.slice(0, 3).map(face).join('')}</span><b>${g.length}人が応援</b></button>` : '<p class="sub">応援が届くと、ここに出ます。</p>') : ''}${im && p.text ? `<p class="cap"><b>${p.who}</b>　${esc(p.text)}</p>` : ''}${r.length ? `<button class="quiet" data-a="reply:${p.id}">返信${r.length}件を見る</button>` : ''}<p class="when">${p.when}</p>${e ? mini(e) : ''}</article>`; }
const findP = id => [...S.posts, ...POSTS].find(p => p.id === id);
/* 写真は端末の中で小さく作り直す。撮った場所などの情報は、この時に消える */
function shrink(file) { return new Promise((ok, ng) => { const u = URL.createObjectURL(file), m = new Image(); m.onerror = () => { URL.revokeObjectURL(u); ng(); };
  m.onload = () => { const k = Math.min(1, 1080 / Math.max(m.naturalWidth, m.naturalHeight)), c = document.createElement('canvas'); c.width = Math.round(m.naturalWidth * k); c.height = Math.round(m.naturalHeight * k); c.getContext('2d').drawImage(m, 0, 0, c.width, c.height); URL.revokeObjectURL(u); ok(c.toDataURL('image/jpeg', .8)); }; m.src = u; }); }

/* みんな：メッセージ */
const dmOf = w => S.dms.find(t => t.who === w);
function inbox() { const l = S.dms.filter(t => !S.hidden.includes(t.who)), row = t => `<button class="com dmr${t.unread || t.st === 'ask' ? ' new' : ''}" data-a="dm:${t.who}">${face(t.who)}<div><h3>${t.who}</h3><p class="sub one">${esc(t.log.findLast(l => l[0] === 's' || l[0] === 'me')?.[1] || '')}</p></div><span class="sub">${t.when}</span>${t.unread || t.st === 'ask' ? `<i class="bdg n">${t.unread || 1}</i>` : ''}</button>`, ask = l.filter(t => t.st === 'ask'), ok = l.filter(t => t.st !== 'ask');
  return `${head('メッセージ', `<button class="dot" data-a="newdm" aria-label="新しく送る">${ic('pen')}</button>`)}${ok.map(row).join('') || '<p class="sub" style="padding:24px 0">まだメッセージがありません。右上から送れます。</p>'}${ask.length ? `<h2 class="gap" style="margin-bottom:8px">はじめての人から</h2>${ask.map(row).join('')}` : ''}`; }
function thread(w) { const t = dmOf(w) || { who: w, st: 'new', log: [] }, l = [...t.log], qk = t.st === 'ok' && t.quick || [], c = POSTS.find(p => p.who === w)?.group; if (S.nu) l.splice(-S.nu, 0, ['d', 'ここから新しいメッセージ']);
  return `<div class="chead"><button class="dot" data-a="back" aria-label="戻る">${ic('back')}</button>${face(w)}<div style="flex:1"><h2>${w}</h2>${c ? `<p class="sub one">${c}</p>` : ''}</div><button class="dot" data-a="person:${w}" aria-label="${w}のメニュー">${ic('more')}</button></div><div id="log" aria-live="polite">${l.length ? l.map(line).join('') : `<p class="sub" style="margin:auto;text-align:center">初めての相手に送れるのは1通だけです。<br>相手が受け取ると、続けて送れます。</p>`}${t.st === 'wait' ? '<p class="sub" style="text-align:center;margin-top:8px">相手が受け取ると、続けて送れます。</p>' : ''}</div>
  <div class="cfoot">${t.st === 'ask' ? `<div style="padding:0 16px"><p class="sub" style="margin-bottom:10px">受け取るまで、相手は続けて送れません。断っても、相手には伝わりません。</p><button class="main" data-a="accept:${w}">受け取って返事をする</button><button class="ghost wide" data-a="deny:${w}">断る</button></div>` : `${qk.length ? `<div class="row">${qk.map((q, i) => `<button class="chip" data-a="quick:${i}">${q}</button>`).join('')}</div>` : ''}<form id="df"><input id="di" aria-label="メッセージを書く" placeholder="${t.st === 'wait' ? '相手の返事を待っています' : 'メッセージを書く'}" autocomplete="off" maxlength="500" ${t.st === 'wait' ? 'disabled' : ''}><button aria-label="送る" ${t.st === 'wait' ? 'disabled style="opacity:.4"' : ''}>${ic('up')}</button></form>`}</div>`; }
function sendDM(text, w = S.dm, about) { text = text.trim(); if (!text) return; let t = dmOf(w); if (!t) S.dms.unshift(t = { who: w, st: 'new', log: [] }); if (t.st === 'wait' || t.st === 'ask') return;
  if (about) t.log.push(['d', about]);
  const first = t.st === 'new'; delete t.quick; S.nu = 0; if (t.when !== 'たった今' && t.log.length === 0) t.log.push(['d', '今日']); t.log.push(['me', text]); t.when = 'たった今'; if (first) t.st = 'wait'; draw(!!about);
  setTimeout(() => { if (S.hidden.includes(w)) return; t.st = 'ok'; t.log.push(['s', first ? 'メッセージありがとうございます。よろしくお願いします！（見本の返事）' : 'いいですね、そうしましょう！（見本の返事）']); if (tab === 'people' && S.dm === w) redraw('di'); else { t.unread = (t.unread || 0) + 1; if (tab === 'people') draw(true); else badge(); } }, first ? 3000 : 1300); return true; }
/* 書きかけの文字を残して描き直す */
function redraw(id) { const v = $('#' + id)?.value || '', f = document.activeElement?.id === id; draw(); const e = $('#' + id); if (e) { e.value = v; if (f) e.focus(); } }

const earn = (a, t, s, p, done) => `<button class="earn${done ? ' done' : ''}" data-a="${a}" ${done ? 'disabled' : ''}><span class="ck">${done ? ic('ok') : ''}</span><span><b>${t}</b><span class="sub">${s}</span></span><b class="n">+${p}</b></button>`;
const card = (e, big) => `<div class="ev${big ? ' one' : ''}"><button class="card" data-a="ev:${e.id}">${pic(e.pic)}<span class="t"><h3>${esc(e.title)}</h3><span class="sub">${big ? dt(e) : dt(e).split('）')[0] + '）'}<br>${esc(e.place)}　${fee(e.fee)}</span></span></button>${mark('ev:' + e.id)}</div>`;
const line = ([w, t, a]) => w === 'd' ? `<p class="dv"><span>${t}</span></p>` : w === 'e' || (w === 'a' && a.startsWith('ev:')) ? mini(ev(w === 'e' ? t : a.slice(3))) : w === 'w' ? `<button class="why" data-a="${a}">${t}</button>` : w === 'a' ? `<button class="act" data-a="${a}">${t}${ic('go')}</button>` : `<div class="m${w === 'me' ? ' me' : ''}">${esc(t)}</div>`;

function draw(keep) { const y = view.scrollTop; view.className = tab === 'people' && S.dm ? 'chat dmv' : tab; view.innerHTML = skin(V[tab]()); view.scrollTop = keep ? y : 0;
  badge(); $('nav').hidden = tab === 'people' && !!S.dm; const l = $('#log'); if (l && !l.matches('.first')) l.scrollTop = 1e6; bar(); }
function badge() { tell('unread:' + unread()); $('nav').innerHTML = TABS.map(([k, n]) => `<button data-a="tab:${k}" ${k === tab ? 'aria-current="page"' : ''}>${ic(k)}${n}${k === 'people' && unread() ? '<i class="red" role="img" aria-label="未読あり"></i>' : ''}</button>`).join(''); }
const bar = () => tell('bar:' + (st || sheet.classList.contains('on') || (tab === 'people' && S.dm) ? 0 : 1));
function go(t) { if (APP && t === 'today') { close(); return tell('today'); } tell('tab:' + t); tab = t; S.dm = S.prof = S.one = null; S.pv = 'posts'; endStory(); close(); hush(); draw(); if (!APP && location.hash.slice(1) !== t) history.replaceState(null, '', '#' + t); }
const hush = () => $('#toast').classList.remove('on');
function open(html, full) { sheet.classList.toggle('full', !!full); clearInterval(clock); hush(); if (!sheet.classList.contains('on')) opener = document.activeElement?.dataset?.a; box.innerHTML = `<button class="x" data-a="close" aria-label="閉じる">${ic('x')}</button>` + skin(html); box.scrollTop = 0; sheet.inert = false; view.inert = $('nav').inert = true; sheet.classList.add('on'); box.focus({ preventScroll: true }); bar(); }
function close() { clearInterval(clock); sheet.classList.remove('on'); sheet.inert = true; view.inert = $('nav').inert = false; if (opener) document.querySelector(`#view [data-a="${CSS.escape(opener)}"]`)?.focus({ preventScroll: true }); opener = null; bar(); }
function toast(t) { const e = $('#toast'); e.textContent = named(t); e.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => e.classList.remove('on'), 2400); }

function say(text) { text = text.trim(); if (!text) return; S.log.push(['me', text]); const was = S.last, again = text === '別の説明で' && S.me.set && REPLY[was]?.k; S.last = -1; draw(); S.last = again ? was : REPLY.findIndex(r => r.re.test(text)); const r = REPLY[S.last], log = $('#log'), o = QS[1].o; let as = S.me.how; if (again) { const l = Object.keys(o); as = l[(l.indexOf(S.as || as) + 1) % l.length]; } S.as = as;
  log.insertAdjacentHTML('beforeend', '<div class="m dots" aria-label="入力中"><i></i><i></i><i></i></div>'); log.scrollTop = 1e6;
  setTimeout(() => { const mine = S.me.set && r.k; (mine ? talk(r.k, as, again) : r.t).forEach(t => S.log.push(['s', t])); if (r.act && !again) S.log.push(['a', ...r.act]);
    if (mine) S.log.push(as === S.me.how ? ['w', `あなたに合わせて、${o[as][0]}話しました`, 'me'] : ['a', `これからも、${o[as][0]}話して`, 'keep:' + as]); if (tab === 'chat') { const v = $('#ci').value, f = document.activeElement?.id === 'ci'; draw(); $('#ci').value = v; if (f) $('#ci').focus(); } }, 900); }

/* 言い方を組み立てる。中身（すすめる運動・注意）は、だれでも同じ */
const hooks = () => { const m = S.me, l = m.likes.map(k => LIKES[k][0]); return [...l, ADD[m.how], ADD[m.praise]].filter(Boolean); };
function talk(k, as, again) { const p = PARTS[k], like = k === '続' && S.me.likes[0] ? LIKES[S.me.likes[0]][1] : p.like, t = { ...p, like }; return [again ? '' : OPEN[S.me.tone], ...(as === 'do' ? [t.do, t.why] : [t[as], t.do]), p.note].filter(Boolean); }
const sits = () => SITS.filter(([k]) => k !== 'tue' || !S.me.off.includes('tue'));
function notice(k) { const m = S.me, n = NOTICE[k], base = (k === 'gap' ? n[m.rest] : n)[m.tone], add = k === 'gap' && m.rest === 'wait' ? '' : k === 'tue' ? '' : hooks().find(h => !m.no.includes(h) && !(k === 'gap' && h === ADD.num)) || ''; return { base, add }; }

/* 専属にする質問。1画面に1つ。QN=好きなこと・診断・せりふ4つ */
const QN = QS.length + 2;
function ask(i, one) { const m = S.me, top = one ? '' : `<div class="qtop">${i ? `<button class="dot" data-a="mq:${i - 1}" aria-label="前の質問へ">${ic('back')}</button>` : ''}<span class="bar" role="img" aria-label="${QN}問のうち${i + 1}問目"><i style="width:${(i + 1) / QN * 100}%"></i></span></div>`, next = one ? 'me' : `mq:${i + 1}`;
  if (i === 0) return open(`${top}<h1>好きなことは、<br>何ですか</h1><p class="sub">3つまで。たとえ話と、お知らせに使います。</p><div class="lk">${Object.keys(LIKES).map(k => `<button class="chip" data-a="like:${k}" aria-pressed="${m.likes.includes(k)}">${k}</button>`).join('')}</div><div class="foot"><button class="main" data-a="${next}">${one ? '決める' : m.likes.length ? '次へ' : 'とばす'}</button></div>`);
  if (i === 1) return open(`${top}<h1>性格診断の結果は、<br>ありますか</h1><p class="sub">MBTIなどの結果を、話し方の最初の見当に使います。違っていたら、あとで直せます。</p>
    ${m.shot ? `<div class="shot"><img src="${m.shot}" alt="載せた診断結果"><button class="ghost" data-a="noshot">外す</button></div>` : ''}<label class="pick upl">${ic('photo')}<span>${m.shot ? '別の画面を選ぶ' : '結果の画面を載せる'}</span><input id="me-file" type="file" accept="image/*"></label>
    ${m.shot ? '<p class="sub">本番では、AIが画面から読み取ります。見本では読み取れないので、下で選んでください。</p>' : ''}<div class="ty">${TYPES.map(([a, an, b, bn], j) => [[a, an], [b, bn]].map(([c, n]) => `<button data-a="type:${j}${c}" aria-pressed="${m.type[j] === c}"><b>${c}</b><span>${n}</span></button>`).join('')).join('')}</div>
    <div class="foot"><button class="main" data-a="${next}">${one ? '決める' : Object.keys(m.type).length ? '次へ' : 'とばす'}</button></div>`);
  const q = QS[i - 2], g = !one ? Object.values(m.type).map(c => q.by[c]).find(Boolean) : null;
  open(`${top}<h1>${q.q}</h1>${g ? '<p class="sub">診断の結果から、近そうな方に印を付けました。</p>' : ''}<div class="ops">${Object.entries(q.o).map(([k, [n, t]]) => `<button data-a="pick:${i}:${k}${one ? ':1' : ''}" aria-pressed="${m[q.k] === k}"><span class="sub">${n}${g === k ? '<i>診断から</i>' : ''}</span><b>${t}</b></button>`).join('')}</div>`); }

/* 専属にする入口。姿と話し方は、片方だけでもよい */
function hub() { const t = S.tr; open(`<h1>あなただけの<br>トレーナーに</h1><p class="sub">どちらか1つでも、始められます。</p><div class="hub"><button data-a="make"><span class="fs">${t.use ? SORA : ['w1', 'd0', 'r0'].map(k => `<span class="face"><img src="tr/${k}_f.jpg" alt=""></span>`).join('')}</span><span><b>姿を作る</b><span class="sub">${t.use ? '作りました。変えられます' : '人でも、動物でも、ロボットでも'}</span></span>${ic('go')}</button><button data-a="talk"><span class="q0">「」</span><span><b>話し方を合わせる</b><span class="sub">好きなことや性格から、6問</span></span>${ic('go')}</button></div>`); }

/* 姿を作る。1人1体、作り直しを含めて3回まで */
const trPic = k => `<img src="tr/${k}.jpg" alt="${KINDS.find(x => x[0] === k[0])[1]}のトレーナー">`;
function make() { const t = S.tr; if (!t.left) return made(t.use || t.made.at(-1));
  open(`<h1>どんなトレーナーと、<br>動きたいですか</h1><div class="kinds">${KINDS.map(([k, n]) => `<button data-a="kind:${k}" aria-pressed="${t.kind === k}"><img src="tr/${k}${t.mood}_f.jpg" alt=""><span>${n}</span></button>`).join('')}</div>
  <div class="seg sm" role="group" aria-label="雰囲気">${MOODS.map(([k, n]) => `<button data-a="mood:${k}" aria-pressed="${t.mood === k}">${n}</button>`).join('')}</div>
  <label>ほかの希望（任意）<input id="t-wish" maxlength="60" value="${esc(t.wish)}" placeholder="例：釣りが好きそうな人" autocomplete="off"></label>
  <div class="foot col"><p class="sub">本番では、選んだ内容を画像生成AIに送ります。実在の人やキャラクターには似せられません。</p><button class="main" data-a="born">同意して作る（あと${t.left}回）</button></div>`, true); }
function made(k, fresh) { const t = S.tr; t.see = k; t.fresh = !!fresh;
  open(`<div class="born${fresh ? ' new' : ''}">${trPic(k)}</div><h1>${fresh ? 'できました' : 'この姿にしますか'}</h1>${t.made.length > 1 ? `<div class="tries">${t.made.map(m => `<button data-a="see:${m}" aria-pressed="${m === k}" aria-label="作った姿を見る"><img src="tr/${m}_f.jpg" alt=""></button>`).join('')}</div>` : ''}
  <label>名前<input id="t-name" maxlength="10" value="${esc(t.name)}" placeholder="例：ソラ" autocomplete="off"></label>
  <p class="sub" style="margin-top:14px">あなただけに見えます。運動の内容と安全の決まりは、どの姿でも同じです。${t.wish ? '見本では、書いた希望は絵に入りません。' : ''}</p>
  <div class="foot col"><button class="main" data-a="wear:${k}">このトレーナーにする</button>${t.left ? `<button class="link" data-a="make">作り直す（あと${t.left}回）</button>` : '<span class="sub">3回、作り終えました</span>'}</div>`, true); }

/* 最初の設定。必ず聞くのは3つだけ。押すと次へ進む */
const MUST = Object.keys(ASKS).filter(k => ASKS[k].must), kid = () => S.u.age === '17歳以下';
const more = () => { const no = /分からない|使わない/.test(S.u.want || ''); return kid() ? ['want', no ? 'cond' : 'why'] : ['want', no ? 'cond' : 'why', 'pay', 'body']; };
const rest1 = () => ['want', 'why', 'cond', 'pay'].find(k => !S.u[k] && !(k === 'pay' && kid()));
const asks = () => { const q = TALK[S.u.worry]; return q ? [q, ...ASK.filter(x => x !== q)].slice(0, 4).map((x, i, l) => i === 3 && !l.includes(ASK[3]) ? ASK[3] : x) : ASK; };
const seen = () => { try { localStorage.setItem('fitfit-setup', '1'); } catch {} };
const wel = '<div class="wel"><img src="sora.webp" alt=""></div>';
function setup(k = 'hi', one) {
  if (k === 'hi') return open(`${wel}<h1>はじめまして、<br>SORAです</h1><p class="sub" style="margin-top:10px">3つだけ教えてください。15秒で終わります。</p><div class="foot col"><button class="main" data-a="setup:age">はじめる</button><button class="link" data-a="skip">設定をとばして、見本を見る</button></div>`, true);
  if (k === 'done') { seen(); return open(`${wel}<h1>準備ができました</h1><p style="margin-top:10px">${FIRST[S.u.freq] || '3回だけ、一緒に動きましょう。'}</p><p class="sub" style="margin-top:6px">${kid() ? '保護者の方と一緒に使ってください。' : ''}治療中の方や、運動を止められている方は、先に医師に相談してください。</p>
    <div class="nexts"><button class="q" data-a="make">トレーナーの姿を作る${ic('go')}</button><button class="q" data-a="setup:want">もう少し教える（${more().length}問・とばせます）${ic('go')}</button></div><div class="foot"><button class="main" data-a="close">今日の画面へ</button></div>`, true); }
  const q = ASKS[k], l = q.must ? MUST : more(), i = l.indexOf(k), back = i > 0 ? l[i - 1] : q.must ? 'hi' : 'done';
  const top = one ? '' : `<div class="qtop"><button class="dot" data-a="setup:${back}" aria-label="前へ戻る">${ic('back')}</button><span class="bar" role="img" aria-label="${l.length}問のうち${i + 1}問目"><i style="width:${(i + 1) / l.length * 100}%"></i></span></div>`, h = `${top}<h1>${q.q}</h1><p class="sub" style="margin-top:8px">${q.why}</p>`, t = one ? `:${one}` : '';
  if (k === 'body') { const b = S.u; return open(`${h}<form id="bf"><label>性別</label><div class="lk sx">${['女性', '男性', 'その他', '答えない'].map(x => `<button type="button" class="chip" data-a="sex:${x}" aria-pressed="${b.sex === x}">${x}</button>`).join('')}</div>
    <div class="hw"><label>身長（cm）<input id="b-h" type="number" inputmode="decimal" step="0.1" min="100" max="230" value="${b.h || ''}" placeholder="任意"></label><label>体重（kg）<input id="b-w" type="number" inputmode="decimal" step="0.1" min="25" max="250" value="${b.w || ''}" placeholder="任意"></label></div>
    <p class="sub" style="margin-top:20px">分かるものだけで大丈夫です。</p><input type="hidden" id="b-one" value="${one || ''}"><div class="foot col"><button class="main">保存する</button>${one ? '' : '<button type="button" class="link" data-a="fin">とばして終わる</button>'}</div></form>`, true); }
  open(`${h}<div class="ops s${q.two ? ' two' : ''}">${q.o.map((x, j) => `<button data-a="ans:${k}:${j}${t}" aria-pressed="${S.u[k] === x}"><b>${x}</b></button>`).join('')}</div>${q.must || one ? '' : `<div class="foot col"><button class="link" data-a="${l[i + 1] ? 'setup:' + l[i + 1] : 'fin'}">とばす</button></div>`}`, true); }
/* 答えを見直す。1つずつ直せて、全部消せる */
function info() { const u = S.u, bd = [u.sex, u.h && u.h + 'cm', u.w && u.w + 'kg'].filter(Boolean).join('、');
  open(`<h1>あなたの設定</h1><p class="sub">押すと直せます。ほかの人には見えません。</p><div style="margin-top:20px">${Object.entries(ASKS).filter(([k]) => !kid() || !['pay', 'body'].includes(k)).map(([k, q]) => `<button class="set" data-a="setup:${k}:info"><span>${q.name}</span><b>${(k === 'body' ? bd : u[k]) || '<span class="sub">まだ答えていません</span>'}</b>${ic('go')}</button>`).join('')}</div><button class="link" style="margin-top:20px" data-a="wipe">答えを、全部消す</button>`); }

/* できあがり。どう話すか、なぜそうするかを全部見せて、直せるようにする */
function mine(keep) { const m = S.me, y = box.scrollTop; if (!sits().some(([k]) => k === m.sit)) m.sit = 'am'; const n = notice(m.sit), t = m.off.includes('time') ? '9:00' : '7:00';
  open(`<h1>あなたのSORA</h1><p class="sub">性格で変わるのは、話し方だけです。回数は運動の記録から決め、安全の決まりは変わりません。</p>
  <h2 class="gap">届くお知らせ</h2><div class="seg sm">${sits().map(([k, s]) => `<button data-a="sit:${k}" aria-pressed="${m.sit === k}">${s}</button>`).join('')}</div>
  <div class="push">${SORA}<div><p><b>SORA</b><span class="sub">${t}</span></p><p>${n.base}${n.add}</p></div></div>${n.add ? `<button class="quiet" data-a="nope">この言い方は苦手</button>` : '<p class="sub" style="padding:10px 0">短く、これだけ送ります。</p>'}
  <h2 class="gap">姿</h2><button class="set" data-a="make"><span class="fs">${SORA}</span><b>${S.tr.use ? '姿を変える' : '姿を作る'}</b>${ic('go')}</button>${S.tr.use ? '<button class="link" data-a="undress">最初の姿に戻す</button>' : ''}
  <h2 class="gap">話し方</h2><button class="set" data-a="mq:0:1"><span>好きなこと</span><b>${m.likes.join('、') || '選んでいません'}</b>${ic('go')}</button>${QS.map((q, i) => `<button class="set" data-a="mq:${i + 2}:1"><span>${q.name}</span><b>${q.o[m[q.k]][0]}</b>${ic('go')}</button>`).join('')}
  <h2 class="gap">運動の記録から</h2>${FACTS.map(f => { const on = !m.off.includes(f.id); return `<button class="fact" role="switch" aria-checked="${on}" data-a="fact:${f.id}"><span><b>${f.see}</b><span class="sub">${on ? f.so : 'この記録は、使いません'}</span></span><i></i></button>`; }).join('')}
  <p class="sub note">見本の記録と文です。本番では、続くほど、あなたに合う言い方が増えます。</p><button class="link" data-a="forget">覚えたことを、全部消す</button>`); if (keep) box.scrollTop = y; }

function cart() { const items = S.cart.map((c, i) => ({ ...prod(c.id), i, swap: c.swap })), sub = items.reduce((a, p) => a + (p.swap ? 0 : p.yen), 0), left = Math.max(0, RULE.free - sub), ship = left ? RULE.ship : 0;
  if (!items.length) return open('<h1>かごは空です</h1><p class="sub">商品を選ぶと、ここに入ります。</p><button class="main" data-a="close">商品を見る</button>');
  const more = PRODUCTS.filter(p => p.id !== 'protein' && !S.cart.some(c => c.id === p.id)).sort((a, b) => (a.yen < left) - (b.yen < left) || a.yen - b.yen), off = items.reduce((a, p) => a + (p.swap ? p.yen : 0), 0);
  open(`<h1>かご</h1>${items.map(p => `<div class="li">${pic(p.id)}<div><h3>${p.name}</h3><span class="sub">${p.swap ? `${num(p.pt)}ポイントで交換` : yen(p.yen)}</span></div><button class="ghost" data-a="del:${p.i}">外す</button></div>`).join('')}
  <div class="ship"><h2>${left ? `あと<span class="y n">${yen(left)}</span>で、送料が無料` : '送料が無料になりました'}</h2><div class="bar"><i style="width:${Math.min(100, sub / RULE.free * 100)}%"></i></div><p class="sub">${yen(RULE.free)}以上の買い物で無料。ポイントで交換した分は含みません。</p>
  ${left && more.length ? `<div class="row plus">${more.map(p => `<button data-a="add:${p.id}" aria-label="${p.name}を足す"><span class="pic">${img(p.id)}<i class="pl">${ic('plus')}</i></span><b>${p.name}</b><span class="sub">${yen(p.yen)}</span>${p.yen >= left ? '<span class="y sub">これで無料</span>' : ''}</button>`).join('')}</div>` : ''}</div>
  <div class="sum"><span>商品</span><span class="n">${yen(sub + off)}</span></div>${off ? `<div class="sum y"><span>ポイントで交換</span><span class="n">−${yen(off)}</span></div>` : ''}<div class="sum"><span>送料</span><span class="n">${yen(ship)}</span></div>
  <p class="sub" style="margin-top:8px">見本なので、注文も支払いも発生しません。</p><div class="foot"><span><span class="sub">合計</span><b class="n">${yen(sub + ship)}</b></span><button class="main" data-a="buy">注文へ進む</button></div>`); }

function hostForm() { const d = S.draft; open(`<h1>イベントを載せる</h1><p class="sub">載せる前に、運営が内容を確かめます（案）。</p><form id="hf"><label>イベントの名前<input id="h-title" required maxlength="40" value="${esc(d.title || '')}" placeholder="例：公園で朝ストレッチ"></label><label>日にち<input id="h-d" type="date" required value="${esc(d.d || '2027-02-07')}"></label><label>時間<input id="h-time" maxlength="20" value="${esc(d.time || '9:00〜10:00')}"></label><label>場所<input id="h-place" required maxlength="30" value="${esc(d.place || '')}" placeholder="例：大阪市内の公園"></label><label>参加費（円）<input id="h-fee" type="number" inputmode="numeric" min="0" max="99999" value="${esc(d.fee || 0)}"></label><button class="main">この内容で載せる</button></form>`); }

/* 押した印だけを変える。写真の送り位置を戻さないため、描き直さない */
const press = (a, on) => document.querySelectorAll(`[data-a="${CSS.escape(a)}"]`).forEach(b => { b.setAttribute('aria-pressed', on); if (on) b.animate?.([{ transform: 'scale(.8)' }, { transform: 'scale(1.15)' }, { transform: 'scale(1)' }], 240); });
let feedY = 0, st = null;
/* 今日の1枚を、画面いっぱいで見る。左右を押して送る。押さえている間は止まる */
function story(w) { const t = todays().find(t => t.who === w), el = $('#story'), k = 'st' + w, me = w === 'あなた', on = S.cheer.includes(k); if (!t) return endStory(); st = w; S.seen = [...new Set([...S.seen, w])]; const l = todays(), i = l.indexOf(t);
  el.className = 'on'; el.innerHTML = `${t.pic ? img(t.pic) : FACE[w] ? `<img class="soft" src="${src(FACE[w])}" alt="">` : ''}<div class="bars">${l.map((_, j) => `<i class="${j < i ? 'past' : j === i ? 'now' : ''}"><b></b></i>`).join('')}</div><div class="sh">${face(w)}<b>${w}</b><span>今日</span><button class="dot" data-a="endStory" aria-label="閉じる">${ic('x')}</button></div>
  <button class="hit l" data-a="prev" aria-label="前の人"></button><button class="hit r" data-a="next" aria-label="次の人"></button><div class="sb"><p class="sy">${t.say}</p>${t.did ? did(t.did) : ''}${me ? '' : `<form id="sf"><input id="si" aria-label="${w}さんへのひとこと" placeholder="${w}さんに、ひとこと" autocomplete="off" maxlength="200"><button type="button" class="dot" data-a="cheer:${k}" aria-pressed="${on}" aria-label="応援する">${ic('heart')}</button></form>`}</div>`;
  view.inert = $('nav').inert = sheet.inert = true; el.focus({ preventScroll: true }); tell('bar:0'); }
function step(n) { const l = todays(), t = l[l.findIndex(t => t.who === st) + n]; if (t) story(t.who); else if (n > 0) endStory(); else story(st); }
function endStory() { if (!st) return; const w = st; st = null; const el = $('#story'); el.className = ''; el.innerHTML = ''; view.inert = $('nav').inert = false; if (tab === 'people') { const x = $('.cir')?.scrollLeft; draw(true); if (x) $('.cir').scrollLeft = x; } else bar(); document.querySelector(`[data-a="story:${w}"]`)?.focus({ preventScroll: true }); }

const redo = a => { const y = box.scrollTop; make(); box.scrollTop = y; box.querySelector(`[data-a="${a}"]`).focus({ preventScroll: true }); };
const A = {
  me() { S.me.set ? mine() : hub(); }, talk: () => ask(0), make, info,
  kind(k) { S.tr.kind = k; redo('kind:' + k); }, mood(k) { S.tr.mood = k; redo('mood:' + k); }, see: k => made(k),
  born() { const t = S.tr, k = t.kind + t.mood; if (t.made.includes(k)) return toast('見本では同じ姿になります。種類か雰囲気を変えてください'); t.left--; t.made.push(k); made(k, true); },
  wear(k) { const t = S.tr, first = !t.use; t.use = k; t.name = $('#t-name').value.trim(); seen(); if (APP) { close(); draw(true); } else go('today'); toast(S.me.set || !first ? 'トレーナーを変えました' : 'はじめまして、SORAです'); },
  undress() { S.tr.use = null; S.tr.name = ''; draw(true); mine(true); toast('最初の姿に戻しました'); },
  setup(v) { const [k, one] = (v || 'hi').split(':'); setup(k, one); }, skip() { seen(); close(); }, fin() { close(); draw(true); toast('ありがとうございます。あとで直せます'); },
  ans(v) { const [k, j, one] = v.split(':'), u = S.u; u[k] = ASKS[k].o[j]; if (kid()) ['pay', 'sex', 'h', 'w'].forEach(x => delete u[x]); draw(true); if (one === 'info') return info(); if (one) return A.fin(); const l = ASKS[k].must ? MUST : more(), n = l[l.indexOf(k) + 1]; n ? setup(n) : ASKS[k].must ? setup('done') : A.fin(); },
  sex(x) { const u = S.u; u.sex = u.sex === x ? null : x; document.querySelectorAll('.sx button').forEach(b => b.setAttribute('aria-pressed', b.textContent === u.sex)); },
  wipe() { S.u = {}; draw(true); info(); toast('答えを、全部消しました'); }, mq(v) { const [i, one] = v.split(':'); if (+i >= QN) { S.me.set = true; draw(true); return mine(); } ask(+i, one); },
  like(k) { const m = S.me; if (m.likes.includes(k)) m.likes = m.likes.filter(x => x !== k); else if (m.likes.length < 3) m.likes.push(k); else return toast('3つまでです。どれかを外してください'); const y = box.scrollTop; ask(0, m.set); box.scrollTop = y; box.querySelector(`[data-a="like:${k}"]`).focus({ preventScroll: true }); if (m.set) draw(true); },
  type(v) { const m = S.me, y = box.scrollTop; if (m.type[v[0]] === v[1]) delete m.type[v[0]]; else m.type[v[0]] = v[1]; ask(1); box.scrollTop = y; box.querySelector(`[data-a="type:${v}"]`).focus({ preventScroll: true }); }, noshot() { S.me.shot = null; ask(1); },
  pick(v) { const [i, k, one] = v.split(':'), q = QS[i - 2]; S.me[q.k] = k; if (one) { draw(true); mine(); toast('話し方を変えました'); } else A.mq(String(+i + 1)); },
  sit(k) { S.me.sit = k; mine(true); }, nope() { const m = S.me; m.no.push(notice(m.sit).add); mine(true); toast('この言い方は、もう使いません'); }, fact(id) { const m = S.me; m.off = m.off.includes(id) ? m.off.filter(x => x !== id) : [...m.off, id]; mine(true); box.querySelector(`[data-a="fact:${id}"]`).focus({ preventScroll: true }); },
  keep(k) { S.me.how = S.as = k; draw(); toast(`これからは、${QS[1].o[k][0]}話します`); }, forget() { S.me = fresh(); close(); draw(true); toast('SORAが覚えたことを、全部消しました'); },
  look() { open(`<h1>画面の色</h1><div class="cols">${pal()}</div>${APP ? '' : `<button class="q" style="margin-top:28px" data-a="${S.u.age ? 'info' : 'setup:hi'}">${S.u.age ? 'あなたの設定を見直す' : '最初の設定をする'}${ic('go')}</button>`}`); }, color(k) { const f = document.activeElement?.closest('.cols'); paint(k, true); f?.querySelector('[aria-pressed=true]')?.focus({ preventScroll: true }); },
  tab: go, close, today: () => go('today'), cart,
  train() { if (APP) { close(); return tell('train'); } if (S.rest) return go('today'); const first = !S.trained; S.trained = true; if (first) S.pt += RULE.train; draw(true);
    open(`<h1>お疲れ様でした！</h1><p class="n" style="font-size:112px;line-height:1.15;text-align:center;margin-top:12px">3<small style="font-size:20px"> 回</small></p>${S.me.set ? `<p style="text-align:center;margin-bottom:10px">${QS[2].o[S.me.praise][1]}</p>` : ''}<p style="text-align:center;font-weight:700" class="${first ? 'y' : ''}">${first ? `+${RULE.train}ポイント` : '今日のポイントは、受け取り済みです'}</p><p class="sub" style="text-align:center;margin-top:10px">運動の画面は今のアプリと同じなので、ここでは省いています。</p>
    ${S.ads < RULE.adMax ? `<button class="main" data-a="ad">広告を見て、あと${RULE.ad}ポイント</button>` : '<button class="main" data-a="tab:shop">ショップを見る</button>'}<button class="ghost wide" data-a="write">みんなに投稿する</button>${S.u.age && rest1() ? `<button class="q one1" data-a="setup:${rest1()}:1">1問だけ、教えてください${ic('go')}</button>` : ''}`); },
  ad() { if (S.ads >= RULE.adMax) return; let s = 5; open(`<h2 style="line-height:32px">広告</h2><div class="ad"><b style="font-size:22px">ここに広告が流れます</b><span style="font-size:14px">見本では5秒です</span></div><button class="main" id="adb" data-a="adok" disabled>あと5秒</button>`);
    clock = setInterval(() => { const b = $('#adb'); if (--s > 0) b.textContent = `あと${s}秒`; else { clearInterval(clock); b.disabled = false; b.textContent = `${RULE.ad}ポイントを受け取る`; } }, 1000); },
  adok() { S.ads++; S.pt += RULE.ad; go('shop'); toast(`+${RULE.ad}ポイント。合計${num(S.pt)}ポイントです`); },
  item(id) { const p = prod(id), ok = S.pt >= p.pt, g = id === S.goal; const us = POSTS.filter(x => x.use === id && !S.off.includes(x.id) && !S.hidden.includes(x.who)); open(`${pic(id, 'top0')}<div class="ti"><h1>${p.name}</h1>${mark('it:' + id)}</div><p>${p.about}</p>
    <div class="facts"><div><span>交換</span><span><b class="n">${num(p.pt)}</b>ポイントで、商品代が0円${ok ? '' : `<br><span class="sub">あと${num(p.pt - S.pt)}ポイントです</span>`}</span></div><div><span>送料</span><span>${yen(RULE.ship)}。${yen(RULE.free)}以上の買い物で無料</span></div></div>${us.length ? `<h2 class="gap" style="margin-bottom:14px">使っている人</h2><div class="tiles">${us.map(tile).join('')}</div>` : ''}
    <div class="foot two"><button class="ghost" data-a="add:${id}">${yen(p.yen)}で買う</button>${ok ? `<button class="main" data-a="swap:${id}">ポイントで交換</button>` : g ? '<button class="main" disabled>いまの目標です</button>' : `<button class="main" data-a="goal:${id}">目標にする</button>`}</div>`); },
  goal(id) { S.goal = id; close(); draw(); toast(`目標を「${prod(id).name}」にしました`); },
  swap(id) { const p = prod(id); if (S.pt < p.pt) return; S.pt -= p.pt; S.cart.push({ id, swap: true }); draw(true); cart(); },
  add(id) { S.cart.push({ id }); draw(true); cart(); },
  del(i) { const [c] = S.cart.splice(+i, 1); if (c?.swap) S.pt += prod(c.id).pt; draw(true); cart(); },
  buy() { S.cart = []; draw(); open('<h1>ここまでが見本です</h1><p>本番では、この後に届け先と支払い方法を選びます。いまは注文も支払いも発生していません。</p><button class="main" data-a="close">ショップに戻る</button>'); },
  ask: i => say(ASK[i]), say, rest() { if (APP) return tell('rest'); S.rest = true; go('today'); },
  seg(k) { S.seg = k; draw(); }, tag(t) { S.tag = t; draw(true); },
  group(id) { S.groups = S.groups.includes(id) ? S.groups.filter(g => g !== id) : [...S.groups, id]; draw(true); },
  cheer(id) { const on = !S.cheer.includes(id); S.cheer = on ? [...S.cheer, id] : S.cheer.filter(g => g !== id); press('cheer:' + id, on); },
  save(k) { const on = !S.saved.includes(k); S.saved = on ? [k, ...S.saved] : S.saved.filter(x => x !== k); press('save:' + k, on); if (S.prof && S.ptab === 'save') draw(true); toast(on ? '保存しました。自分のページで見られます' : '保存を外しました'); },
  prof(w) { if (!S.prof && !S.one) feedY = view.scrollTop; if (w !== 'あなた' && !FACE[w]) return; S.one = null; S.prof = w; S.ptab = 'grid'; draw(); }, ptab(k) { S.ptab = k; draw(true); },
  one(id) { const s = sheet.classList.contains('on'); if (s) { opener = null; close(); } if (tab !== 'people') { tab = 'people'; tell('tab:people'); S.prof = null; } S.one = id; draw(); },
  co(id) { const c = COMMUNITIES.find(c => c.id === id), on = S.groups.includes(id), l = [...S.posts, ...POSTS].filter(p => p.group === c.name && !S.off.includes(p.id) && !S.hidden.includes(p.who)), m = c.who.filter(w => !S.hidden.includes(w));
    open(`${pic(c.pic, 'top0')}<h1>${c.name}</h1><p>${c.about}</p>${m.length ? `<span class="gos"><span class="fs">${m.map(face).join('')}</span><span class="sub">${m[0]}さん${m.length > 1 ? `たち${m.length}人` : ''}がいます</span></span>` : ''}${l.length ? `<div class="tiles" style="margin-top:28px">${l.map(tile).join('')}</div>` : ''}<div class="foot"><button class="main" data-a="joinco:${id}">${on ? 'コミュニティを出る' : '入る'}</button></div>`); },
  joinco(id) { A.group(id); close(); toast(S.groups.includes(id) ? '入りました。投稿先に選べます' : 'コミュニティを出ました'); },
  story, next: () => step(1), prev: () => step(-1), endStory,
  ev(id) { const e = ev(id), on = S.joined.includes(id), h = e.host.replace('（見本）', ''), own = h === 'あなた';
    open(`${pic(e.pic, 'top0')}<div class="ti"><h1>${esc(e.title)}</h1>${mark('ev:' + id)}</div>${goes(e)}<p style="margin-top:12px">${esc(e.about)}</p><div class="facts"><div><span>日時</span><span>${dt(e)}</span></div><div><span>場所</span><span>${esc(e.place)}</span></div>${e.bring ? `<div><span>持ち物</span><span>${e.bring}</span></div>` : ''}</div>
    <div class="com" style="padding:0">${face(h)}<div><span class="sub">主催</span><h3>${esc(e.host)}</h3></div>${own ? '' : `<button class="ghost" data-a="dm:${h}">質問する</button>`}</div>
    <div class="foot"><span><span class="sub">参加費</span><b class="n">${fee(e.fee)}</b></span>${own ? `<button class="main" data-a="unhost:${id}">掲載を取り下げる</button>` : `<button class="main" data-a="join:${id}">${on ? '参加を取り消す' : '参加する'}</button>`}</div>`); },
  unhost(id) { S.mine = S.mine.filter(e => e.id !== id); close(); draw(true); toast('掲載を取り下げました'); },
  join(id) { const on = S.joined.includes(id); S.joined = on ? S.joined.filter(g => g !== id) : [...S.joined, id]; close(); draw(true); toast(on ? '参加を取り消しました' : '参加にしました（見本なので、申し込みはされません）'); },
  host: hostForm,
  pv(k) { S.pv = k; S.prof = S.one = null; draw(); }, to(id) { S.draft.to = id; A.write(); },
  reply(id) { const p = findP(id), r = reps(p); S.rid = id; open(`<h1>返信</h1><p class="sub one">${p.who}　${esc(p.text || '写真の投稿')}</p>${r.map(([w, t]) => `<div class="com">${face(w)}<div><h3>${w}</h3><p style="overflow-wrap:anywhere">${esc(t)}</p></div></div>`).join('') || '<p style="padding:28px 0">まだ返信がありません。</p>'}<form id="rf" class="foot"><input id="ri" aria-label="返信を書く" placeholder="返信を書く" autocomplete="off" maxlength="200"><button aria-label="送る">${ic('up')}</button></form>`); },
  write() { const ph = S.draft.photo, gs = COMMUNITIES.filter(c => S.groups.includes(c.id)), to = gs.find(c => c.id === S.draft.to) || gs[0]; open(`<h1>投稿する</h1><form id="pf">${gs.length ? `<div class="row" style="margin-top:12px" role="group" aria-label="投稿先">${gs.map(c => `<button type="button" class="chip" data-a="to:${c.id}" aria-pressed="${c === to}">${c.name}</button>`).join('')}</div>` : '<p class="sub">コミュニティに入ると、投稿先を選べます。</p>'}
    <textarea id="p-text" class="wr" rows="3" maxlength="200" aria-label="ひとこと" placeholder="今日の体は、どうでしたか">${esc(S.draft.post || '')}</textarea>${ph || S.trained ? `<div class="media${ph ? ' im' : ''}">${ph ? `<img class="ph" src="${ph}" alt="選んだ写真"><button type="button" class="ghost" data-a="nophoto">写真を外す</button>` : ''}${S.trained ? did(S.did) : ''}</div>` : ''}${ph ? '<p class="sub" style="margin-top:14px">人が写っている時は、許可を取りましたか。撮った場所の情報は、自動で消しています。</p>' : `<label class="pick">${ic('photo')}写真を選ぶ<input id="p-file" type="file" accept="image/*"></label>`}
    ${S.agreed ? '' : '<label class="agree"><input id="p-ok" type="checkbox">コミュニティガイドラインを守ります</label>'}<button type="button" class="link" data-a="guide:write">ガイドラインを読む</button><div class="foot"><button class="main">投稿する</button></div></form>`); },
  nophoto() { delete S.draft.photo; A.write(); },
  who(id) { const g = got(findP(id)); open(`<h1>${g.length}人が応援</h1><p class="sub">だれが応援したかは、あなたにだけ見えます。</p>${g.map(w => `<div class="com">${face(w)}<div><h3>${w}</h3></div>${S.hidden.includes(w) ? '' : `<button class="ghost" data-a="dm:${w}">メッセージ</button>`}</div>`).join('')}`); },
  own(id) { open(`<h1>自分の投稿</h1><button class="ghost wide" data-a="erase:${id}">この投稿を消す</button>`); },
  erase(id) { S.off.push(id); S.one = null; close(); draw(true); toast('投稿を消しました'); },
  menu(id) { const w = findP(id).who; open(`<h1>${w}さんの投稿</h1><button class="ghost wide" data-a="report:${id}">この投稿を通報する</button><button class="ghost wide" data-a="hide:${w}">この人を表示しない</button><button class="ghost wide" data-a="guide">ガイドラインを読む</button>`); },
  person(w) { open(`<h1>${w}さん</h1><button class="ghost wide" data-a="report:@${w}">通報する</button><button class="ghost wide" data-a="hide:${w}">この人を表示しない</button><button class="ghost wide" data-a="guide">ガイドラインを読む</button>`); },
  report(id) { open(`<h1>通報の理由</h1><p class="sub">通報した人の名前は、相手に伝えません。</p>${REPORT.map((t, i) => `<button class="earn" data-a="sent:${i}|${id}"><b style="flex:1">${t}</b>${ic('go')}</button>`).join('')}`); },
  sent(x) { const id = x.slice(x.indexOf('|') + 1), w = id[0] === '@' ? id.slice(1) : findP(id).who; if (id[0] !== '@') { S.off.push(id); S.one = null; } draw(true); open(`<h1>通報を受け取りました</h1><p>${id[0] === '@' ? '運営が内容を確かめます。' : 'この投稿は、あなたの画面から消えました。運営が内容を確かめます。'}</p><p class="sub" style="margin-top:10px">見本なので、どこにも送られていません。</p><button class="main" data-a="close">閉じる</button><button class="ghost wide" data-a="hide:${w}">${w}さんを表示しない</button>`); },
  hide(w) { S.hidden = [...new Set([...S.hidden, w])]; S.dm = S.prof = S.one = null; close(); draw(true); toast(`${w}さんを表示しません。「みんな」の下のガイドラインで戻せます`); },
  unhide(w) { S.hidden = S.hidden.filter(x => x !== w); draw(true); A.guide(); },
  guide(from) { open(`<h1>コミュニティ<br>ガイドライン</h1><p class="sub">「みんな」「メッセージ」「イベント」で守ること（案・第1版）</p>${GUIDE.map(([t, l]) => `<h2 style="margin:26px 0 8px">${t}</h2><ul>${l.map(x => `<li>${x}</li>`).join('')}</ul>`).join('')}${S.hidden.length ? `<h2 style="margin:26px 0 0">表示しない人</h2>${S.hidden.map(w => `<div class="com">${face(w)}<div><h3>${w}</h3></div><button class="ghost" data-a="unhide:${w}">戻す</button></div>`).join('')}` : ''}<button class="main" data-a="${from === 'write' ? 'write' : 'close'}">${from === 'write' ? '投稿に戻る' : '閉じる'}</button>`); },
  dm(w) { close(); hush(); if (tab !== 'people') tell('tab:people'); tab = 'people'; S.pv = 'dm'; S.prof = S.one = null; S.dm = w; const t = dmOf(w); S.nu = t?.unread || 0; if (t) t.unread = 0; draw(); }, quick: i => sendDM(dmOf(S.dm).quick[i]), back() { if (S.dm) S.dm = null; else if (S.one) S.one = null; else if (S.prof) S.prof = null; else S.pv = 'posts'; draw(); if (!S.prof && !S.one && S.pv === 'posts') view.scrollTop = feedY; },
  accept(w) { dmOf(w).st = 'ok'; draw(); $('#di').focus(); }, deny(w) { S.dms = S.dms.filter(t => t.who !== w); S.dm = null; draw(); toast('断りました。相手には伝わりません'); },
  newdm() { const l = Object.keys(PEOPLE).filter(w => !S.hidden.includes(w) && !dmOf(w)); open(`<h1>だれに送りますか</h1><p class="sub">同じコミュニティの人に送れます。</p>${l.map(w => `<button class="com dmr" data-a="dm:${w}">${face(w)}<div><h3>${w}</h3></div>${ic('go')}</button>`).join('') || '<p style="margin-top:16px">全員と、もうやり取りがあります。</p>'}`); } };

document.addEventListener('click', e => { if (e.target === sheet) return close(); const b = e.target.closest('[data-a]'); if (!b || b.disabled) return; const s = b.dataset.a, i = s.indexOf(':'); A[i < 0 ? s : s.slice(0, i)](i < 0 ? undefined : s.slice(i + 1)); });
document.addEventListener('animationend', e => { if (e.animationName === 'st') step(1); });
let downAt = 0; const hold = on => $('#story').classList.toggle('hold', on || document.activeElement?.id === 'si');
$('#story').addEventListener('pointerdown', () => { downAt = Date.now(); hold(true); }); addEventListener('pointerup', () => hold(false)); addEventListener('pointercancel', () => hold(false));
$('#story').addEventListener('click', e => { if (e.detail && Date.now() - downAt > 400 && e.target.closest('.hit')) e.stopPropagation(); }); $('#story').addEventListener('focusin', () => hold(false)); $('#story').addEventListener('focusout', () => setTimeout(hold, 0, false));
/* 写真を2回続けて押すと応援。横に送ると、下の点が動く */
let tapAt = 0, tapOn = ''; document.addEventListener('click', e => { const m = e.target.closest('[data-dt]'); if (!m || e.target.closest('button')) return; const id = m.dataset.dt, n = Date.now(); if (tapOn === id && n - tapAt < 350) { if (!S.cheer.includes(id)) A.cheer(id); m.insertAdjacentHTML('beforeend', `<span class="pop">${ic('heart')}</span>`); setTimeout(() => m.querySelector('.pop')?.remove(), 700); tapOn = ''; } else { tapOn = id; tapAt = n; } });
document.addEventListener('scroll', e => { const c = e.target; if (!c.classList?.contains('car')) return; const i = Math.round(c.scrollLeft / c.clientWidth); c.parentElement.querySelectorAll('.dts i').forEach((d, j) => d.classList.toggle('on', i === j)); }, true);
document.addEventListener('keydown', e => { if (st) { if (e.key === 'Escape') endStory(); else if (e.target.id !== 'si' && e.key === 'ArrowRight') step(1); else if (e.target.id !== 'si' && e.key === 'ArrowLeft') step(-1); return; } if (e.key === 'Escape' && sheet.classList.contains('on')) close(); });
document.addEventListener('input', e => { const id = e.target.id; if (id === 'p-text') S.draft.post = e.target.value; else if (id === 't-wish') S.tr.wish = e.target.value; else if (id.startsWith('h-')) S.draft[id.slice(2)] = e.target.value; });
document.addEventListener('change', async e => { if (e.target.id === 'me-file' && e.target.files[0]) { try { S.me.shot = await shrink(e.target.files[0]); ask(1); } catch { toast('この画像は開けませんでした。別の画像を選んでください'); } return; } if (e.target.id !== 'p-file' || !e.target.files[0]) return; try { S.draft.photo = await shrink(e.target.files[0]); A.write(); } catch { toast('この写真は開けませんでした。別の写真を選んでください'); } });
document.addEventListener('submit', e => { e.preventDefault(); const v = id => $('#' + id).value.trim();
  if (e.target.id === 'sf' && v('si')) { const w = st, ok = sendDM($('#si').value, w, `${w}さんの「今日の1枚」への返信`); if (ok) $('#si').value = ''; $('#si').blur(); toast(ok ? `${w}さんに送りました（見本）` : '相手が受け取ると、続けて送れます'); }
  if (e.target.id === 'bf') { S.u.h = +v('b-h') || null; S.u.w = +v('b-w') || null; return v('b-one') === 'info' ? info() : A.fin(); }
  if (e.target.id === 'cf') say($('#ci').value);
  if (e.target.id === 'rf' && v('ri')) { (S.reps[S.rid] ||= []).push(['あなた', v('ri')]); draw(true); A.reply(S.rid); toast('返信しました（見本なので、だれにも届きません）'); }
  if (e.target.id === 'df') sendDM($('#di').value);
  if (e.target.id === 'pf') { const text = v('p-text'), photo = S.draft.photo; if (!text && !photo) return toast('写真か、ひとことを入れてください'); if (!S.agreed && !$('#p-ok').checked) return $('#p-ok').scrollIntoView({ block: 'center' }), toast('ガイドラインを読んで、チェックを入れてください');
    S.agreed = true; const id = 'm' + Date.now(); S.posts.unshift({ id, who: 'あなた', me: true, when: 'たった今', group: (COMMUNITIES.find(c => c.id === S.draft.to && S.groups.includes(c.id)) || COMMUNITIES.find(c => S.groups.includes(c.id)))?.name || 'みんな', text, photo, did: S.trained ? S.did : null }); delete S.draft.post; delete S.draft.photo; S.pv = 'posts'; go('people'); toast('投稿しました（見本なので、だれにも届きません）');
    ['みお', 'はる'].forEach((w, i) => setTimeout(() => { if (S.off.includes(id)) return; S.got[id] = [w, ...(S.got[id] || [])]; if (tab === 'people' && !S.dm && !st && !sheet.classList.contains('on')) draw(true); toast(`${w}さんが応援しました（見本）`); }, 3500 + i * 3000)); }
  if (e.target.id === 'hf' && v('h-title') && v('h-place')) { const f = Math.max(0, +v('h-fee') || 0); S.mine.unshift({ id: 'h' + Date.now(), pic: 'park', title: v('h-title'), d: v('h-d'), time: v('h-time'), place: v('h-place'), fee: f, tag: f ? [] : ['無料'], host: 'あなた（見本）', about: '主催者が書いた説明が、ここに入ります。' }); S.draft = {}; S.seg = 'ev'; S.tag = 'すべて'; go('events'); toast('載せると、このように見えます'); } });
addEventListener('hashchange', () => { const t = location.hash.slice(1); if (V[t] && t !== tab) go(t); else if (t === 'start') setup(); else if (t === 'trainer') make(); });

if (APP) { document.body.classList.add('app'); document.querySelector('meta[name=viewport]').content += ',viewport-fit=cover,user-scalable=no'; tab = 'chat';
  addEventListener('focusin', e => document.body.classList.toggle('kb', e.target.matches('input:not([type=checkbox],[type=file]),textarea'))); addEventListener('focusout', () => document.body.classList.remove('kb'));
  window.FitFit = { show(t) { if (t === tab || !V[t]) return; tab = t; S.dm = S.prof = S.one = null; endStory(); close(); hush(); draw(); },
    inset(t, b) { document.body.style.setProperty('--t', t + 'px'); document.body.style.setProperty('--b', b + 'px'); const l = $('#log'); if (l && !l.matches('.first')) l.scrollTop = 1e6; },
    trained(n, name, quiet) { S.did = [n, name]; const first = !S.trained; S.trained = true; if (first) S.pt += RULE.train; if (!sheet.classList.contains('on')) draw(true); if (first && !quiet) toast(`+${RULE.train}ポイント。合計${num(S.pt)}ポイントです`); } }; }
let kept = null; try { kept = localStorage.getItem('fitfit-color'); } catch {} paint(COLORS.some(c => c[0] === kept) ? kept : 'black');
const start = d => { if (d?.S) Object.assign(S, d.S); const t = d?.tab || location.hash.slice(1); if (V[t]) tab = t; draw(); if (APP || d) return; let done = 1; try { done = localStorage.getItem('fitfit-setup'); } catch {} if (t === 'trainer') make(); else if (t === 'start' || (!V[t] && !done)) setup(); }, hot = window.claude?.hot;
hot?.snapshot?.(() => ({ S, tab })); hot?.ready ? hot.ready(start) : start(hot?.data); tell('ready');
}
