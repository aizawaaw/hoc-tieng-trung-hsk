'use strict';
/* Khung trang: biểu tượng tự vẽ, menu bên trái, thanh dưới trên điện thoại, ô tra từ ở đầu trang */
const ICONS = {
  home: '<path fill="#ffd166" d="M4 11l8-7 8 7v9H4z"/><path fill="#ff8787" d="M10 20v-6h4v6z"/>',
  vocab: '<rect fill="#ffc94d" x="8" y="3" width="12" height="15" rx="2"/><rect fill="#fff3bf" x="4" y="6" width="12" height="15" rx="2"/><path d="M7.5 11.5h5M7.5 15.5h3"/>',
  listen: '<path fill="none" d="M4.5 14v-2a7.5 7.5 0 0115 0v2"/><rect fill="#4dabf7" x="3" y="13" width="5" height="7.5" rx="2"/><rect fill="#4dabf7" x="16" y="13" width="5" height="7.5" rx="2"/>',
  speak: '<rect fill="#ffa26b" x="9" y="3" width="6" height="11" rx="3"/><path fill="none" d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3M9 21h6"/>',
  read: '<path fill="#69db7c" d="M12 6C10 4.5 7 4 3.5 4.5v14C7 18 10 18.5 12 20z"/><path fill="#c3f5ca" d="M12 6c2-1.5 5-2 8.5-1.5v14C17 18 14 18.5 12 20z"/>',
  write: '<path fill="#b99cfd" d="M4 20l1.2-5L16 4.2a1.8 1.8 0 012.6 0l1.2 1.2a1.8 1.8 0 010 2.6L9 18.8z"/><path d="M14 6.4l3.6 3.6"/>',
  grammar: '<rect fill="#ffa94d" x="3" y="13" width="8" height="8" rx="1.5"/><rect fill="#74c0fc" x="13" y="13" width="8" height="8" rx="1.5"/><rect fill="#8ce99a" x="8" y="3" width="8" height="8" rx="1.5"/>',
  pinyin: '<path fill="#99e9f2" d="M6 4h12a2 2 0 012 2v8a2 2 0 01-2 2h-7l-4 4v-4H6a2 2 0 01-2-2V6a2 2 0 012-2z"/><circle fill="none" cx="11.6" cy="11.4" r="2.1"/><path d="M14 9.2v4.4M9.4 6.8h5"/>',
  exam: '<rect fill="#dbe4ff" x="5" y="4" width="14" height="17" rx="2"/><rect fill="#ff8787" x="9" y="2.5" width="6" height="3.6" rx="1"/><path fill="none" d="M8.5 13.2l2.5 2.5 4.6-5.2"/>',
  review: '<path fill="#ffe066" d="M12 3a6 6 0 00-3.5 10.9V16h7v-2.1A6 6 0 0012 3z"/><path d="M9.5 19h5M10.6 21.5h2.8"/>',
  progress: '<rect fill="#69db7c" x="3.5" y="12" width="4.4" height="8.5" rx="1"/><rect fill="#4dabf7" x="9.8" y="7" width="4.4" height="13.5" rx="1"/><rect fill="#ff8787" x="16.1" y="3.5" width="4.4" height="17" rx="1"/>',
  start: '<circle fill="#ffd8d8" cx="12" cy="12" r="8.5"/><path fill="#ff6b6b" d="M15.8 8.2l-2.2 5.4-5.4 2.2 2.2-5.4z"/>',
  menu: '<path d="M4 7h16M4 12h16M4 17h16"/>'
};
const icon = n => `<svg class="ico" viewBox="0 0 24 24" aria-hidden="true">${ICONS[n]}</svg>`;
const NAV = [['', 'home', 'Trang chủ'], ['vocab', 'vocab', 'Từ vựng'], ['listen', 'listen', 'Luyện nghe'], ['speak', 'speak', 'Luyện nói'], ['read', 'read', 'Luyện đọc'], ['write', 'write', 'Luyện viết'], ['grammar', 'grammar', 'Ngữ pháp'], ['pinyin', 'pinyin', 'Pinyin'], ['exam', 'exam', 'Thi thử HSK'], ['review', 'review', 'Ôn tập'], ['progress', 'progress', 'Tiến độ']];
$('#nav').innerHTML = NAV.map(([h, i, t]) => `<a href="#/${h}">${icon(i)}<span>${t}</span>${h == 'review' ? '<em id="dueN" hidden></em>' : ''}</a>`).join('');
$('#tabbar').innerHTML = [['', 'home', 'Trang chủ'], ['vocab', 'vocab', 'Từ vựng'], ['listen', 'listen', 'Nghe'], ['exam', 'exam', 'Thi thử']].map(([h, i, t]) => `<a href="#/${h}">${icon(i)}<span>${t}</span></a>`).join('') + `<button id="menu" aria-expanded="false" aria-controls="side">${icon('menu')}<span>Thêm</span></button>`;

const drawer = o => { document.body.classList.toggle('drawer', o); $('#menu').setAttribute('aria-expanded', o); };
$('#menu').onclick = () => { const o = !document.body.classList.contains('drawer'); drawer(o); if (o) $('#nav a').focus(); };
$('#shade').onclick = () => drawer(false);
/* gọi mỗi khi đổi trang: đánh dấu mục đang mở và số từ cần ôn */
function navState(name) {
  drawer(false);
  $$('#nav a,#tabbar a').forEach(a => { const n = a.getAttribute('href').split('/')[1] || ''; if (n == name) a.setAttribute('aria-current', 'page'); else a.removeAttribute('aria-current'); });
  const d = due().length, b = $('#dueN'); b.hidden = !d; b.textContent = d > 99 ? '99+' : d;
}

/* tra từ: chữ Hán, pinyin không dấu hoặc nghĩa Việt */
function findWords(q) {
  q = q.trim().toLowerCase(); const pq = plain(q), latin = pq && /^[a-zü\s]+$/i.test(q), r = [];
  for (const w of byId.values()) { if (w.w.includes(q) || latin && plain(w.py).startsWith(pq) || w.vi.toLowerCase().includes(q)) r.push(w); if (r.length > 400) break; }
  return r.sort((a, b) => (a.w == q ? -1 : 0) - (b.w == q ? -1 : 0) || (plain(b.py) == pq) - (plain(a.py) == pq) || a.lv - b.lv);
}
const fq = $('#fq'), fr = $('#fr');
fq.oninput = fq.onfocus = () => {
  if (!fq.value.trim()) { fr.hidden = true; return; }
  const r = findWords(fq.value);
  fr.innerHTML = r.length ? `<ul class="wl">${r.slice(0, 40).map(w => `<li>${sayBtn(w.w)}<b class="hz" lang="zh">${w.w}</b><i>${esc(w.py)}</i><span>${esc(w.vi)}</span><small>${lvName(w.lv)}</small></li>`).join('')}</ul>` : '<p class="mut">Không tìm thấy trong danh sách HSK mới.</p>';
  fr.hidden = false; fr.scrollTop = 0;
};
$('#find').onsubmit = e => e.preventDefault();
addEventListener('pointerdown', e => { if (!e.target.closest('#find')) fr.hidden = true; });
addEventListener('keydown', e => { if (e.key == 'Escape') { fr.hidden = true; drawer(false); } });
addEventListener('hashchange', () => { fq.value = ''; fr.hidden = true; fq.blur(); });
