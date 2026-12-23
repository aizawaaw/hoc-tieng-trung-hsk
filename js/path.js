'use strict';
/* Lộ trình người mới: màn chào, bản đồ chặng, bài học từng bước (dữ liệu ở data/path.js) */

/* chế độ: '' chưa chọn, 'moi' giao diện gọn, 'full' đủ mục. Người đã có tiến độ từ trước thì coi như 'full' */
const mode = () => S.mode || (S.persona || S.exams.length || S.draft || Object.keys(S.srs).length ? 'full' : '');
const setMode = m => { S.mode = m; save(); };

const Path = {
  /* mọi điểm trên bản đồ theo thứ tự: bài học, rồi ôn chặng */
  nodes: HSK.path.flatMap((c, i) => [...c.l.map((x, j) => ({ c: i + 1, l: String(j + 1), t: x.t, g: x.g })), { c: i + 1, l: 'on', t: 'Ôn lại chặng ' + (i + 1), g: 'Trộn lại từ và câu của cả chặng để nhớ lâu hơn.' }]),
  key: n => n.c + '.' + n.l,
  done(n) { return S.path[this.key(n)]; },
  next() { return this.nodes.find(n => !this.done(n)); },
  after(n) { return this.nodes[this.nodes.indexOf(n) + 1]; },
  count() { return this.nodes.filter(n => this.done(n)).length; },
  word(s) { const [w, vi] = s.split('|'), e = dict.get(w); return { w, vi, py: (e?.py || '').split('/')[0], id: e?.id }; },
  /* từ đã dạy tính đến bài này */
  upto(c, l) { return HSK.path.flatMap((x, i) => i + 1 > c ? [] : x.l.flatMap((y, j) => i + 1 == c && l != 'on' && j + 1 > l ? [] : y.w.map(this.word))); }
};
const url = n => `#/bai/${n.c}/${n.l}`;

/* ---- lần đầu mở web ---- */
function pathHello() {
  main().innerHTML = `<section class="hello">${meo('hi')}<h1>Chào bạn! Bạn đã học tiếng Trung chưa?</h1><p>Chọn một câu, mèo sẽ dẫn bạn đến đúng chỗ. Đổi lại lúc nào cũng được.</p>
 <div class="hc"><button data-h="moi"><b>Chưa biết gì</b><span>Học từ bài 1, mỗi lần một bài ngắn</span></button><button data-h="it"><b>Biết một ít</b><span>Trả lời vài câu để tìm cấp phù hợp</span></button><button data-h="thi"><b>Đang ôn thi HSK</b><span>Vào thẳng phần thi thử</span></button></div>
 <button class="lnk" data-h="full">Tôi muốn tự xem cả trang web</button></section>`;
  main().onclick = e => { const b = e.target.closest('[data-h]'); if (!b) return; const h = b.dataset.h; if (h == 'it') { location.hash = '#/start'; return; } if (h == 'moi') S.lv = 1; setMode(h == 'moi' ? 'moi' : 'full'); if (h == 'moi') location.hash = url(Path.next() || Path.nodes[0]); else if (h == 'thi') location.hash = '#/exam'; else route(); };
}

/* ---- bản đồ lộ trình ---- */
const FAQ = [
  ['Người mới nên bắt đầu từ đâu?', 'Từ âm. Nghe quen bốn thanh và đọc được pinyin trước, rồi học những câu dùng hằng ngày, sau đó mới tới ngữ pháp và chữ viết. Bảy chặng ở trên đi đúng thứ tự này.'],
  ['Mỗi ngày học bao nhiêu là đủ?', 'Một bài mới và phần ôn từ cũ. Học ít mà đều dễ nhớ hơn học dồn vào cuối tuần.'],
  ['Có phải tập viết tay ngay không?', 'Không bắt buộc. HSK 1 không thi viết tay. Mỗi bài chỉ có một chữ để tô cho quen, bạn bỏ qua cũng được.'],
  ['Quên hết từ bài trước thì sao?', 'Bình thường. Từ đã học sẽ tự quay lại trong mục Ôn tập đúng lúc bạn sắp quên. Bạn không cần học lại từ đầu.'],
  ['Học xong lộ trình thì làm gì?', 'Bạn đã có hơn một nửa số từ của HSK 1. Học nốt phần còn lại trong mục Từ vựng, rồi thử đề HSK 1.']
];
function pathHome(home) {
  const nx = Path.next(), n = Path.count(), tot = Path.nodes.length, d = due().length, today1 = Path.nodes.filter(x => Path.done(x) == today()).length, simple = mode() != 'full';
  let tag, h, p, btn;
  if (d && n) { tag = 'Việc hôm nay'; h = `Ôn ${d} từ đã học`; p = 'Ôn trước rồi học bài mới, từ cũ sẽ nhớ lâu hơn.'; btn = `<a class="btn" href="#/review">Ôn ngay</a>${nx ? `<a class="btn ghost" href="${url(nx)}">Vào bài mới luôn</a>` : ''}`; }
  else if (!nx) { tag = 'Hoàn thành'; h = 'Bạn đã đi hết lộ trình!'; p = 'Bước tiếp theo: học nốt từ của HSK 1 rồi làm thử một đề.'; btn = '<a class="btn" href="#/vocab/1">Học nốt từ HSK 1</a><a class="btn ghost" href="#/exam/1">Thử đề HSK 1</a>'; }
  else if (today1) { tag = 'Hôm nay'; h = `Xong ${today1} bài rồi, giỏi quá!`; p = `Nghỉ ở đây là vừa đủ. Bài tiếp theo: ${nx.t}`; btn = `<a class="btn ghost" href="${url(nx)}">Học thêm bài nữa</a>`; }
  else { tag = `Chặng ${nx.c}, ${nx.l == 'on' ? 'ôn tập' : 'bài ' + nx.l}`; h = esc(nx.t); p = esc(nx.g); btn = `<a class="btn" href="${url(nx)}">${n ? 'Học bài này' : 'Bắt đầu bài đầu tiên'}</a>`; }
  main().innerHTML = `<section class="hero todo"><div class="ht"><span class="tag">${tag}</span><h1>${h}</h1><p>${p}</p><p class="acts">${btn}</p></div>${meo(!nx || today1 && !d ? 'yay' : 'hi')}</section>
 <div class="lvrow"><h2>Lộ trình cho người mới</h2><span class="mut">${n}/${tot} bài</span></div><div class="bar"><i style="width:${100 * n / tot}%"></i></div>
 ${HSK.path.map((c, i) => { const ns = Path.nodes.filter(x => x.c == i + 1), k = ns.filter(x => Path.done(x)).length, cur = nx && nx.c == i + 1; return `<details class="stg${k == ns.length ? ' ok' : ''}" ${cur ? 'open' : ''}><summary><span class="sn">${k == ns.length ? '✓' : i + 1}</span><span><b>${c.t}</b><small>${c.d}</small></span><em>${k}/${ns.length}</em></summary><ol>${ns.map(x => `<li class="${Path.done(x) ? 'ok' : x === nx ? 'cur' : ''}"><a href="${url(x)}"><span class="nd">${Path.done(x) ? '✓' : x.l == 'on' ? '★' : x.l}</span><span>${esc(x.t)}</span>${x === nx ? '<em>Bài tiếp theo</em>' : ''}</a></li>`).join('')}</ol></details>`; }).join('')}
 <h2>Người mới hay hỏi</h2>${FAQ.map(x => `<details class="g"><summary><b>${x[0]}</b></summary><p>${x[1]}</p></details>`).join('')}
 <p class="acts sw">${simple ? '<span class="mut">Trang đang ẩn bớt mục cho đỡ rối.</span><button class="lnk" id="md">Mở tất cả mục</button>' : '<button class="lnk" id="md">Dùng giao diện gọn cho người mới</button>'}</p>`;
  $('#md').onclick = () => { const full = mode() != 'full'; setMode(full ? 'full' : 'moi'); toast(full ? 'Đã mở tất cả mục. Lộ trình vẫn nằm trong menu.' : 'Đã chuyển sang giao diện gọn.'); if (location.hash == (full ? '#/path' : '#/')) route(); else location.hash = full ? '#/path' : '#/'; };
}

/* ---- bài học từng bước ---- */
const glosses = v => v.toLowerCase().replace(/\([^)]*\)/g, '').split(/[;,]/).map(x => x.trim()).filter(Boolean);
/* đáp án nhiễu: không trùng âm, không trùng nghĩa với đáp án đúng */
const wrongs = (w, near, all, n = 3) => { const g = glosses(w.vi), out = []; for (const x of [...shuffle(near), ...shuffle(all)]) { if (out.length == n) break; if (x.w == w.w || x.py == w.py || glosses(x.vi).some(y => g.includes(y)) || out.some(y => y.w == x.w || y.vi == x.vi)) continue; out.push(x); } return out; };
const TONES = [['妈', 'mā', 1, 'cao và ngang'], ['麻', 'má', 2, 'đi lên, như dấu sắc'], ['马', 'mǎ', 3, 'xuống rồi lên, như dấu hỏi'], ['骂', 'mà', 4, 'rơi nhanh, dứt khoát']];
const TQ = [['妈', 'mā', 1], ['马', 'mǎ', 3], ['骂', 'mà', 4], ['麻', 'má', 2], ['八', 'bā', 1], ['大', 'dà', 4]];
/* tách câu theo đúng những từ lộ trình dạy; số gộp thành một ô; 不 và 一 ghi theo cách đọc thật */
const PW = new Map(Path.upto(99, 'on').map(w => [w.w, w.py])); PW.set('王明', 'Wáng Míng').set('李月', 'Lǐ Yuè');
const NUM = /^[零一二三四五六七八九十]+/;
const tone4 = p => /^[^āáǎàēéěèīíǐìōóǒòūúǔùǖǘǚǜ]*[àèìòùǜ]/.test(p || '') || p == 'gè';
function pseg(s) {
  const o = []; for (let i = 0; i < s.length;) { const n = s.slice(i).match(NUM); let w = '', py; if (/^一点儿/.test(s.slice(i))) w = '一点儿'; else if (n) { w = n[0]; py = [...w].map(c => PW.get(c)).join(' '); } else for (let k = 4; k && !w; k--) if (PW.has(s.slice(i, i + k)) && s.slice(i, i + k).length == k) w = s.slice(i, i + k); if (w) { o.push({ w, py: py || PW.get(w) }); i += w.length; } else { o.push({ p: s[i] }); i++; } }
  o.forEach((x, i) => { const y = o[i + 1]; if (x.w == '不' && tone4(y?.py)) x.py = 'bú'; if (x.w == '一' && /^[个件]$/.test(y?.w)) x.py = 'yí'; });
  return o;
}
const tiles = s => pseg(s).filter(x => x.w).map(x => x.w);
const psent = s => pseg(s).map(x => x.p ? esc(x.p) : `<ruby${dict.has(x.w) ? ` class="w" data-w="${x.w}"` : ''}>${x.w}<rt>${esc(x.py)}</rt></ruby>`).join('');

function buildSteps(c, l) {
  const st = [], all = Path.upto(c, l), voice = TTS.ok;
  const ask = (w, near, i) => { const k = voice ? ['zv', 'av', 'vz'][i % 3] : ['zv', 'vz'][i % 2]; return { k, w, o: shuffle([w, ...wrongs(w, near, all)]) }; };
  if (l == 'on') {
    const L = HSK.path[c - 1].l, W = L.flatMap(x => x.w.map(Path.word));
    st.push({ k: 'goal' });
    const qs = sample(W, 9).map((w, i) => ask(w, W, i)), bs = sample(L.flatMap(x => x.s || []).filter(s => tiles(s[0]).length > 2), 4).map(s => ({ k: 'build', s }));
    qs.forEach((q, i) => { st.push(q); if (i % 2 && bs.length) st.push(bs.pop()); });
    return [...st, { k: 'end', W }];
  }
  const x = HSK.path[c - 1].l[l - 1], W = x.w.map(Path.word);
  st.push({ k: 'goal' }); (x.i || []).forEach(i => st.push({ k: 'info', i }));
  if (x.tone) { st.push({ k: 'tones' }); TQ.forEach(t => st.push({ k: 'tone', t })); }
  if (x.snd) { for (let i = 0; i < x.snd.length; i += 4) st.push({ k: 'snd', s: x.snd.slice(i, i + 4) }); }
  if (x.pair && voice) x.pair.forEach((p, i) => st.push({ k: 'pair', p, a: i % 2 }));
  /* dạy từng nhóm ba từ, hỏi lại ngay nhóm đó */
  for (let i = 0; i < W.length; i += 3) { const g = W.slice(i, i + 3); g.forEach(w => st.push({ k: 'word', w })); shuffle(g).forEach(w => st.push({ k: 'zv', w, o: shuffle([w, ...wrongs(w, W, all)]) })); }
  if (x.n) st.push({ k: 'info', i: x.n, n: 1 });
  const s = x.s || []; s.forEach(y => { st.push({ k: 'sent', s: y }); if (tiles(y[0]).length > 2) st.push({ k: 'build', s: y }); });
  sample(W, Math.min(4, W.length)).forEach((w, i) => st.push(ask(w, W, i + 1)));
  if (s.length) st.push({ k: 'say', s: s[1] || s[0] });
  (x.wr || []).forEach(h => st.push({ k: 'write', h }));
  return [...st, { k: 'end', W }];
}

function lesson(c, l) {
  c = +c; const node = Path.nodes.find(n => n.c == c && n.l == l); if (!node) { location.hash = '#/path'; return; }
  document.body.classList.add('focus');
  let st = buildSteps(c, l), i = 0, right = 0, asked = 0;
  const back = mode() == 'moi' ? '#/' : '#/path', m = main();
  const say = t => { if (TTS.ok) TTS.play(t); };
  const frame = (body, btn = 'Tiếp tục', cls = '') => {
    m.innerHTML = `<div class="bai"><header class="bh"><a href="${back}" class="bx" aria-label="Thoát bài học">✕</a><div class="bar" role="progressbar" aria-valuemin="0" aria-valuemax="${st.length - 1}" aria-valuenow="${i}" aria-label="Tiến độ bài học"><i style="width:${100 * i / (st.length - 1)}%"></i></div></header><div class="bb ${cls}">${body}</div><footer class="bf"><div class="fbk" aria-live="polite"></div>${btn ? `<button class="btn" id="go">${btn}</button>` : ''}</footer></div>`;
    if ($('#go')) $('#go').onclick = go; scrollTo(0, 0);
  };
  const go = () => { TTS.stop(); Mic.stop(); if (i < st.length - 1) { i++; draw(); } };
  /* chấm một câu; sai thì cho gặp lại sau vài bước */
  const mark = (ok, ans, txt) => {
    const q = st[i]; if (!q.again) { asked++; if (ok) right++; }
    if (!ok && (q.again || 0) < 2) st.splice(Math.min(i + 4, st.length - 1), 0, { ...q, again: (q.again || 0) + 1, o: q.o && shuffle(q.o) });
    const f = $('.bf', m); f.classList.add(ok ? 'yes' : 'no');
    f.innerHTML = `<div class="fbk" aria-live="polite">${meo(ok ? 'yay' : 'oops', 1)}<div><b>${ok ? ['Đúng rồi!', 'Chính xác!', 'Giỏi lắm!'][i % 3] : 'Chưa đúng, không sao'}</b>${ans && !ok ? `<span>${ans}</span>` : ''}</div></div><button class="btn${ok ? ' good' : ''}" id="go">Tiếp tục</button>`;
    $('#go').onclick = go; $('#go').focus({ preventScroll: true }); if (txt) say(txt);
  };
  const choose = (list, good, ans, txt) => { const bs = $$('[data-j]', m); bs.forEach(b => b.onclick = () => { bs.forEach((x, j) => { x.disabled = true; if (list[j] === good) x.classList.add('right'); }); const ok = list[+b.dataset.j] === good; if (!ok) b.classList.add('wrong'); mark(ok, ans, txt); }); };
  const opts = (list, f, cls = '') => `<div class="opts ${cls}">${list.map((o, j) => `<button class="opt" data-j="${j}"><span class="ol">${j + 1}</span><span>${f(o)}</span></button>`).join('')}</div>`;
  const hz = w => `<span class="hz" lang="zh">${w.w}</span> <span class="ppy">${esc(w.py)}</span>`;

  const draw = () => {
    const s = st[i], w = s.w, info = l == 'on' ? null : HSK.path[c - 1].l[l - 1];
    switch (s.k) {
      case 'goal': frame(`${meo('hi')}<p class="mut">Chặng ${c}, ${l == 'on' ? 'ôn tập' : 'bài ' + l}</p><h1>${esc(node.t)}</h1><p class="lead">${esc(node.g)}</p>${info ? `<p class="mut">${info.w.length} từ mới${info.s ? `, ${info.s.length} câu` : ''}. Sai cũng không sao, câu đó sẽ quay lại.</p>` : ''}${TTS.ok ? '' : '<p class="warn">Trình duyệt này chưa có giọng đọc tiếng Trung. Mở web bằng Microsoft Edge hoặc Chrome để nghe được.</p>'}`, 'Bắt đầu', 'center'); document.title = node.t + ' | HSK 1–9'; break;
      case 'info': frame(`<div class="card pad tip">${s.n ? '<span class="tag">Điểm cần nhớ</span>' : ''}<h2>${s.i[0]}</h2><p>${esc(s.i[1])}</p>${s.i[2] ? `<div class="demo"><p class="hz" lang="zh">${s.i[2][0]}</p><p class="ppy">${esc(dict.get(s.i[2][0]).py)}</p><p>${s.i[2][1]}</p>${sayBtn(s.i[2][0])}</div>` : ''}</div>`, 'Đã hiểu'); break;
      case 'tones': frame(`<h2>Bấm từng ô để nghe</h2><div class="tones">${TONES.map(t => `<button data-say="${t[0]}">${toneSvg(t[2])}<b>${t[1]}</b><small>${t[3]}</small></button>`).join('')}</div><p class="mut center">Nghe mỗi ô hai, ba lần rồi đọc theo.</p>`); break;
      case 'tone': frame(`<h2>${TTS.ok ? 'Bạn nghe thấy thanh nào?' : 'Dấu này là thanh nào?'}</h2><p class="center big1">${TTS.ok ? sayBtn(s.t[0], 'Nghe lại', 'lg') : `<span class="ppy huge">${s.t[1]}</span>`}</p><div class="tones">${[1, 2, 3, 4].map((t, j) => `<button class="opt1" data-j="${j}">${toneSvg(t)}<b>Thanh ${t}</b></button>`).join('')}</div>`, ''); choose([1, 2, 3, 4], s.t[2], `Đây là ${s.t[1]}, thanh ${s.t[2]}: ${TONES[s.t[2] - 1][3]}.`); say(s.t[0]); break;
      case 'snd': frame(`<h2>Bấm để nghe, rồi đọc theo</h2><div class="pys">${s.s.map(x => `<button data-say="${x[1]}"><b>${x[0]}</b><span lang="zh">${x[1]} ${esc((dict.get(x[1])?.py || '').split('/')[0])}</span><small>${x[2]}</small></button>`).join('')}</div>`); break;
      case 'pair': { const P2 = [[s.p[0], s.p[1]], [s.p[2], s.p[3]]], g = P2[s.a]; frame(`<h2>Bạn nghe thấy âm nào?</h2><p class="center big1">${sayBtn(g[0], 'Nghe lại', 'lg')}</p>${opts(P2, x => `<span class="ppy">${x[1]}</span>`, 'two2')}`, ''); choose(P2, g, `Đây là ${g[1]}.`); say(g[0]); break; }
      case 'word': frame(`<div class="flash"><span class="tag">Từ mới</span><p class="huge hz" lang="zh">${w.w}</p><p class="ppy">${esc(w.py)}</p>${sayBtn(w.w, 'Nghe từ', 'lg')}<p class="mean">${esc(w.vi)}</p></div>`); say(w.w); break;
      case 'zv': frame(`<h2>Từ này nghĩa là gì?</h2><div class="qz"><p class="huge hz" lang="zh">${w.w}</p><p class="ppy">${esc(w.py)}</p>${sayBtn(w.w)}</div>${opts(s.o, o => esc(o.vi))}`, ''); choose(s.o, w, `${w.w} (${esc(w.py)}) nghĩa là: ${esc(w.vi)}`); say(w.w); break;
      case 'av': frame(`<h2>Bạn vừa nghe từ nào?</h2><p class="center big1">${sayBtn(w.w, 'Nghe lại', 'lg')}</p>${opts(s.o, hz)}`, ''); choose(s.o, w, `${w.w} (${esc(w.py)}): ${esc(w.vi)}`); say(w.w); break;
      case 'vz': frame(`<h2>Từ nào có nghĩa này?</h2><div class="qz"><p class="mean">${esc(w.vi)}</p></div>${opts(s.o, hz)}`, ''); choose(s.o, w, `${w.w} (${esc(w.py)}): ${esc(w.vi)}`, w.w); break;
      case 'sent': frame(`<div class="flash"><span class="tag">Câu mẫu</span><p class="zl big2" lang="zh">${psent(s.s[0])}</p>${sayBtn(s.s[0], 'Nghe câu', 'lg')}<p class="mean">${esc(s.s[1])}</p><p class="mut">Bấm vào từng từ để xem lại nghĩa.</p></div>`); say(s.s[0]); break;
      case 'build': build(s); break;
      case 'say': frame(`<h2>Đọc to câu này</h2><p class="mut">Nghe rồi đọc theo vài lần. Nếu muốn, bấm Nói để máy nghe thử.</p><div class="card pad" id="sy">${shLine(s.s[0], s.s[1])}</div>${SR ? '<p class="mut"><small>Khi chấm, trình duyệt gửi giọng nói tới dịch vụ nhận dạng của hãng trình duyệt.</small></p>' : ''}`, 'Tôi đọc xong rồi'); $('#sy .zl').innerHTML = psent(s.s[0]); wireShadow($('#sy')); say(s.s[0]); break;
      case 'write': write(s.h); break;
      case 'end': end(s.W);
    }
  };

  function build(s) {
    const good = tiles(s.s[0]).join(''), T = shuffle(tiles(s.s[0])); if (T.join('') == good) T.reverse(); const pick = [];
    frame(`<h2>Xếp thành câu</h2><p class="mean center">${esc(s.s[1])}</p><div class="slot" lang="zh" aria-label="Câu của bạn"></div><div class="tls" lang="zh"></div>`, '');
    const btn = (t, j, on) => `<button class="chip" data-t="${j}" ${on ? '' : 'disabled'}><ruby>${t}<rt>${esc(pseg(s.s[0]).find(x => x.w == t).py)}</rt></ruby></button>`;
    const paint = () => {
      $('.slot', m).innerHTML = pick.map(j => btn(T[j], j, true)).join('') || '<span class="mut">Bấm các từ bên dưới theo thứ tự</span>'; $('.tls', m).innerHTML = T.map((t, j) => btn(t, j, !pick.includes(j))).join('');
      if (pick.length == T.length) { const ok = pick.map(j => T[j]).join('') == good; $$('.slot button,.tls button', m).forEach(b => b.disabled = true); $('.slot', m).classList.add(ok ? 'right' : 'wrong'); mark(ok, `Câu đúng: <b lang="zh">${esc(s.s[0])}</b>`, s.s[0]); }
    };
    $('.slot', m).onclick = e => { const b = e.target.closest('[data-t]'); if (b && pick.length < T.length) { pick.splice(pick.indexOf(+b.dataset.t), 1); paint(); } };
    $('.tls', m).onclick = e => { const b = e.target.closest('[data-t]'); if (b && !b.disabled) { pick.push(+b.dataset.t); if (pick.length < T.length) say(T[+b.dataset.t]); paint(); } };
    paint();
  }

  function write(h) {
    const e = dict.get(h);
    frame(`<h2>Tô theo từng nét</h2><p class="mut center"><span class="hz" lang="zh">${h}</span> ${esc((e?.py || '').split('/')[0])}, ${esc((e?.vi || '').split(/[;,]/)[0])}. Xem mẫu một lần, rồi tô theo.</p><div class="tian big" id="wp"></div><p class="acts c"><button class="btn ghost sm" id="rw">Xem lại mẫu</button></p>`, 'Bỏ qua');
    const at = i, still = () => i == at && $('#wp');
    loadChar(h).then(() => {
      if (!still()) return; const host = $('#wp'); host.innerHTML = grid;
      const w = EX.hw = HanziWriter.create(host, h, { width: 300, height: 300, padding: 18, showCharacter: false, strokeColor: css('--ink'), outlineColor: css('--guide'), drawingColor: css('--ink'), highlightColor: css('--hint'), drawingWidth: 24, delayBetweenStrokes: 200, charDataLoader: (x, ok) => loadChar(x).then(ok) });
      const quiz = () => { if (!still()) return; w.hideCharacter(); w.quiz({ showHintAfterMisses: 1, onComplete: () => { if (!still()) return; $('.fbk', m).innerHTML = `${meo('yay', 1)}<div><b>Viết xong rồi!</b></div>`; $('.bf', m).classList.add('yes'); $('#go').textContent = 'Tiếp tục'; $('#go').classList.add('good'); } }); };
      const demo = () => { w.cancelQuiz(); w.animateCharacter({ onComplete: quiz }); };
      $('#rw').onclick = demo; matchMedia('(prefers-reduced-motion:reduce)').matches ? quiz() : demo();
    }).catch(() => { if (still()) go(); });
  }

  function end(W) {
    const first = !Path.done(node); S.path[Path.key(node)] = S.path[Path.key(node)] || today(); if (first) S.pathDay = today();
    W.forEach(w => { if (w.id && !S.srs[w.id]) S.srs[w.id] = [1, today(1)]; }); tick(W.length);
    const nx = Path.after(node), rs = asked ? Math.round(100 * right / asked) : 100;
    frame(`${meo('yay')}<h1>${nx ? 'Xong bài rồi!' : 'Bạn đã đi hết lộ trình!'}</h1><p class="lead">${rs >= 80 ? 'Bạn nhớ tốt lắm.' : 'Sai vài câu là bình thường, mai ôn lại sẽ nhớ hơn.'} Đúng ngay lần đầu ${right}/${asked} câu.</p>${l == 'on' ? '' : `<ul class="wl">${W.map(w => `<li>${sayBtn(w.w)}<b class="hz" lang="zh">${w.w}</b><i>${esc(w.py)}</i><span>${esc(w.vi)}</span></li>`).join('')}</ul>`}<p class="mut">Các từ này sẽ quay lại trong mục Ôn tập từ ngày mai.</p>`, '', 'center');
    $('.bf', m).innerHTML = `<a class="btn" href="${back}">Về lộ trình</a>${nx ? `<a class="btn ghost" href="${url(nx)}">Học thêm bài nữa</a>` : '<a class="btn ghost" href="#/exam/1">Thử đề HSK 1</a>'}`;
  }

  keyH = e => {
    if (e.target.matches('input,textarea,select')) return;
    if (/^[1-9]$/.test(e.key)) { const b = $(`.bb [data-j="${e.key - 1}"]`, m); if (b && !b.disabled) b.click(); }
    else if (e.key == 'Enter' && !e.target.closest('button,a') && $('#go')) { e.preventDefault(); $('#go').click(); }
  };
  draw();
}
