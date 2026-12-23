'use strict';
/* Trạng thái, giọng đọc, pinyin, tiện ích dùng chung */
const $=(s,r=document)=>r.querySelector(s),$$=(s,r=document)=>[...r.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const LV=[1,2,3,4,5,6,7],lvName=l=>l==7?'HSK 7–9':'HSK '+l;
const hanziOnly=s=>(s.match(/[\u3400-\u9fff]/g)||[]);
const today=(d=0)=>{const t=new Date();t.setDate(t.getDate()+d);return `${t.getFullYear()}-${String(t.getMonth()+1).padStart(2,'0')}-${String(t.getDate()).padStart(2,'0')}`};
const rng=seed=>()=>{seed|=0;seed=seed+0x6D2B79F5|0;let t=Math.imul(seed^seed>>>15,1|seed);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuffle=(a,r=Math.random)=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
const sample=(a,n,r)=>shuffle(a,r).slice(0,n);

/* ---------- lưu tiến độ ---------- */
const KEY='hsk9';
const blank=()=>({v:1,lv:1,persona:'',srs:{},days:{},exams:[],done:{},py:true,rate:.9,theme:'',fs:1,goal:20,draft:null,mode:'',path:{}});
let S=blank();
try{S=Object.assign(blank(),JSON.parse(localStorage.getItem(KEY)||'{}'))}catch(e){}
function save(){try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){toast('Trình duyệt không cho lưu tiến độ.')}}
function tick(n=1){const d=today();S.days[d]=(S.days[d]||0)+n;save()}
function streak(){let n=0,i=S.days[today()]?0:-1;while(S.days[today(i)]){n++;i--}return n}
/* lặp lại ngắt quãng: hộp 1–6, khoảng cách tính bằng ngày */
const GAP=[0,1,2,4,8,16,40];
function grade(id,ok){const c=S.srs[id]||[0,''];const b=ok?Math.min(6,c[0]+1):1;S.srs[id]=[b,today(ok?GAP[b]:0)];tick()}
const due=()=>{const t=today();return Object.keys(S.srs).filter(id=>S.srs[id][1]<=t).map(Number)};

/* ---------- từ điển và pinyin ---------- */
const byId=new Map(),dict=new Map();
for(const l of LV)for(const r of HSK.vocab[l]){const w=r[1].replace(/\d+$/,'');const o={id:r[0],w,py:r[2],pos:r[3],vi:r[4],mw:r[5]||'',lv:l};byId.set(r[0],o);if(!dict.has(w))dict.set(w,o);if(w.endsWith('儿')&&w.length>2&&!dict.has(w.slice(0,-1)))dict.set(w.slice(0,-1),{...o,w:w.slice(0,-1),py:o.py.replace(/r$/,'')})}
for(const w in HSK.extra)if(!dict.has(w))dict.set(w,{w,py:HSK.extra[w][0],vi:HSK.extra[w][1],lv:0});
[['一个','yí gè','một cái, một'],['点儿','diǎnr','một chút'],['早点儿','zǎodiǎnr','sớm một chút'],['小王','Xiǎo Wáng','cậu Vương, cô Vương (cách gọi thân mật)'],['这种','zhè zhǒng','loại này'],['长大','zhǎngdà','lớn lên'],['还给','huán gěi','trả lại cho'],['李月','Lǐ Yuè','Lý Nguyệt (tên người)'],['王明','Wáng Míng','Vương Minh (tên người)'],['了解','liǎojiě','hiểu, tìm hiểu'],['睡着','shuìzháo','ngủ thiếp đi'],['只猫','zhī māo','con mèo'],['两只','liǎng zhī','hai con']].forEach(([w,py,vi])=>{if(!dict.has(w))dict.set(w,{w,py,vi,lv:0})});
const words=l=>HSK.vocab[l].map(r=>byId.get(r[0]));
/* tách từ: chọn cách chia ít từ nhất, ưu tiên từ cấp thấp ("你有时间" là 有+时间, không phải 有时+间) */
function segHan(s){const n=s.length,best=[[0,-1]];for(let i=1;i<=n;i++){best[i]=[1e9,0];for(let k=1;k<=6&&k<=i;k++){const w=s.slice(i-k,i),e=dict.get(w);if(!e&&k>1)continue;const c=best[i-k][0]+(e?1+(e.lv||8)*.06+(k==1?.02:0):1.8);if(c<best[i][0])best[i]=[c,i-k]}}const o=[];for(let i=n;i>0;i=best[i][1]){const w=s.slice(best[i][1],i);o.unshift([w,dict.get(w)||null])}return o}
/* chữ nhiều âm: chọn âm theo từ đứng cạnh */
const PRON=/^(我|你|您|他|她|它|咱|我们|你们|他们|她们|咱们|大家|还|就|也|都|可|总|只|明天|今天)$/;
function sound(a,i){const w=a[i][0],p=a[i-1]?.[0]||'',x=a[i+1]?.[0]||'',edge=!/^[\u3400-\u9fff]/.test(x);switch(w){
case'得':return PRON.test(p)&&!edge?'děi':'de';
case'地':return edge||/^(上|下|里|面)/.test(x)||/^(扫|拖|擦|种|在|这块|块)$/.test(p)?'dì':'de';
case'只':return /[一二两三四五六七八九十几这那每半百]$/.test(p)?'zhī':'zhǐ';
case'长':return /^(得|大|高|胖|着|在|满|出)/.test(x)?'zhǎng':'cháng';
case'还':return /^(给|书|钱|回去|掉)/.test(x)||/^(要|得|去|来|没|忘了|按时|借)$/.test(p)&&/^(了|书|钱|给)/.test(x)?'huán':'hái';
case'为':return a.slice(Math.max(0,i-4),i).some(y=>y[0]=='以')||/^(分|成|称|视|改|变)$/.test(p)?'wéi':'wèi';
case'种':return /^(了|树|花|菜|地|的|在|着|橘子|水果|茶)/.test(x)&&!/[一二两三四五六七八九十几这那每各多]$/.test(p)?'zhòng':'zhǒng';
case'重':return /^(新|做|写|来|说)/.test(x)?'chóng':'zhòng';
case'行':return /[一二两三四五六七八九十几这那每第]$/.test(p)?'háng':'xíng';
case'着':return /^(睡|点|找|猜)$/.test(p)?'zháo':'zhe';
case'儿':return 'ér';
case'了':return /^(不|得)$/.test(p)&&edge?'liǎo':'le'}}
function seg(t){const out=[];for(const m of t.matchAll(/[\u3400-\u9fff]+|[^\u3400-\u9fff]+/g)){if(/[\u3400-\u9fff]/.test(m[0]))out.push(...segHan(m[0]));else out.push([m[0]])}out.forEach((x,i)=>{if(x[1]&&x[0].length==1){const s=sound(out,i);if(s)x[2]=s}});return out}
/* chữ Hán bấm tra được, kèm pinyin nếu bật */
/* py: 'a' = theo cài đặt (ẩn bằng CSS), true = luôn hiện, false = không có */
function zh(t,py='a',click=true){return seg(t).map(([w,e,s])=>{if(e===undefined)return esc(w).replace(/\n/g,'<br>');const k=[click&&e?'w':'',py==='a'?'ap':''].filter(Boolean).join(' '),a=(k?` class="${k}"`:'')+(click&&e?` data-w="${esc(w)}"`:'');return py&&e?`<ruby${a}>${w}<rt>${esc((s||e.py).split('/')[0])}</rt></ruby>`:`<span${a}>${w}</span>`}).join('')}
const charPy=c=>(dict.get(c)?.py||'').toLowerCase();
const plain=p=>p.normalize('NFD').replace(/[\u0300\u0301\u0304\u030c]/g,'').normalize('NFC').toLowerCase().replace(/[^a-zü]/g,'');

/* ---------- giọng đọc ---------- */
const TTS={voices:[],f:null,m:null,run:0,
 load(){if(!('speechSynthesis'in window))return;const v=speechSynthesis.getVoices().filter(x=>/^zh([-_](CN|Hans)|$)/i.test(x.lang)||/cmn/i.test(x.lang));this.voices=v;const g=r=>v.find(x=>r.test(x.name));this.f=g(/xiaoxiao|xiaoyi|晓晓|晓伊/i)||g(/huihui|yaoyao|tingting|普通话|google/i)||v[0]||null;this.m=g(/yunxi|yunjian|yunyang|云希|云健|云扬/i)||g(/kangkang/i)||this.f;document.documentElement.classList.toggle('novoice',!v.length)},
 get ok(){return this.voices.length>0},
 stop(){this.run++;if('speechSynthesis'in window)speechSynthesis.cancel()},
 say(text,{rate=S.rate,who=''}={}){return new Promise(res=>{if(!this.ok)return res(false);const u=new SpeechSynthesisUtterance(text);const v=who=='男'?this.m:this.f;u.voice=v;u.lang='zh-CN';u.rate=rate;if(this.m===this.f)u.pitch=who=='男'?.72:1.08;let end=false;const fin=()=>{if(!end){end=true;clearTimeout(t);res(true)}};const t=setTimeout(fin,4000+text.length*650/rate);u.onend=fin;u.onerror=fin;this._u=u;speechSynthesis.speak(u)})},
 /* đọc cả hội thoại: đổi giọng theo vai, tách câu để không bị ngắt giữa chừng */
 async play(script,{rate=S.rate,onend}={}){this.stop();const id=this.run;if(!this.ok){toast('Trình duyệt này chưa có giọng đọc tiếng Trung. Hãy mở bằng Edge hoặc Chrome.');onend&&onend(false);return false}
  for(const line of script.split('\n')){let who='',t=line.trim();const m=t.match(/^(男|女|问)[：:]/);if(m){who=m[1];t=t.slice(m[0].length)}
   for(const p of t.replace(/（[^）]*）/g,' ').match(/[^。！？；!?]+[。！？；!?”]*/g)||[]){if(this.run!==id)return false;await this.say(p,{rate,who})}
   if(this.run!==id)return false;await new Promise(r=>setTimeout(r,who?260:180))}
  if(this.run!==id)return false;onend&&onend(true);return true}};
TTS.load();if('speechSynthesis'in window)speechSynthesis.onvoiceschanged=()=>{const had=TTS.ok;TTS.load();/* Chrome nạp giọng trễ: vẽ lại trang đang báo thiếu giọng */if(!had&&TTS.ok&&document.querySelector('#main .warn')){if(EX.cur&&!EX.cur.done)EX.show();else route()}};

/* ---------- thu âm và nhận dạng ---------- */
const SR=window.SpeechRecognition||window.webkitSpeechRecognition;
const Mic={async start(useSR,cb){TTS.stop();this.text='';this.url='';const o=this;let stream=null;
  try{stream=await navigator.mediaDevices.getUserMedia({audio:true});const mr=new MediaRecorder(stream),ch=[];mr.ondataavailable=e=>ch.push(e.data);mr.onstop=()=>{o.url=URL.createObjectURL(new Blob(ch,{type:mr.mimeType}));stream.getTracks().forEach(t=>t.stop());cb('audio',o.url)};mr.start();this.mr=mr}catch(e){this.mr=null;cb('error','Chưa dùng được micro. Hãy bấm cho phép micro trên trình duyệt.');return false}
  if(useSR&&SR){try{const r=new SR();r.lang='zh-CN';r.interimResults=true;r.continuous=true;r.onresult=e=>{o.text=[...e.results].map(x=>x[0].transcript).join('');cb('text',o.text)};r.onerror=e=>{if(e.error!='no-speech'&&e.error!='aborted')cb('srerror','Không nhận dạng được giọng nói ('+e.error+'). Bạn vẫn nghe lại bản ghi được.')};r.onend=()=>cb('srend',o.text);r.start();this.r=r}catch(e){this.r=null}}else this.r=null;return true},
 stop(){try{this.r&&this.r.stop()}catch(e){}try{this.mr&&this.mr.state!='inactive'&&this.mr.stop()}catch(e){}this.mr=this.r=null}};
/* so câu nói với câu mẫu: khớp chữ hoặc khớp âm đều tính đúng */
const DG='零一二三四五六七八九';
const numZh=s=>s.replace(/\d+/g,n=>{n=+n;if(n<10)return DG[n];if(n<100)return(n>19?DG[Math.floor(n/10)]:'')+'十'+(n%10?DG[n%10]:'');return[...String(n)].map(c=>DG[c]).join('')});
function compare(target,said){const a=hanziOnly(target),b=hanziOnly(numZh(said)),eq=(x,y)=>x===y||(charPy(x)&&charPy(x)===charPy(y));const n=a.length,m=b.length,d=Array.from({length:n+1},()=>new Uint16Array(m+1));for(let i=n-1;i>=0;i--)for(let j=m-1;j>=0;j--)d[i][j]=eq(a[i],b[j])?d[i+1][j+1]+1:Math.max(d[i+1][j],d[i][j+1]);const ok=new Array(n).fill(false);let i=0,j=0;while(i<n&&j<m){if(eq(a[i],b[j])){ok[i]=true;i++;j++}else if(d[i+1][j]>=d[i][j+1])i++;else j++}
 let k=0;const html=[...target].map(c=>/[\u3400-\u9fff]/.test(c)?`<span class="${ok[k++]?'hit':'miss'}">${c}</span>`:esc(c)).join('');return{score:n?Math.round(100*ok.filter(Boolean).length/n):0,html}}

/* ---------- nét chữ ---------- */
const NCH=48;const strokeData={},strokeWait={};
HSK.addStrokes=(i,o)=>{Object.assign(strokeData,o);(strokeWait[i]||[]).forEach(f=>f());strokeWait[i]='done'};
function loadChar(c){return new Promise((res,rej)=>{const i=c.codePointAt(0)%NCH;const fin=()=>strokeData[c]?res(strokeData[c]):rej(new Error('Chưa có nét cho chữ '+c));if(strokeWait[i]==='done')return fin();if(strokeWait[i])return strokeWait[i].push(fin);strokeWait[i]=[fin];const s=document.createElement('script');s.src=`data/strokes/${i}.js`;s.onerror=()=>rej(new Error('Không tải được nét chữ'));document.head.append(s)})}
const strokeSvg=(d,idx,cls='')=>`<svg viewBox="0 0 1024 1024" class="${cls}" aria-hidden="true"><g transform="translate(0,900) scale(1,-1)">${d.strokes.map((p,i)=>idx(i)?`<path d="${p}"${idx(i)===2?' class="dim"':''}/>`:'').join('')}</g></svg>`;
const grid=`<svg class="grid" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><path d="M50 0V100M0 50H100M0 0L100 100M100 0L0 100"/></svg>`;

/* ---------- giao diện nhỏ ---------- */
let toastT;function toast(m){const t=$('#toast');t.textContent=m;t.classList.add('on');clearTimeout(toastT);toastT=setTimeout(()=>t.classList.remove('on'),3800)}
const ic={play:'<svg viewBox="0 0 24 24" class="ic"><path d="M4 9v6h4l5 4V5L8 9z"/><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>',mic:'<svg viewBox="0 0 24 24" class="ic"><rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.5a6.5 6.5 0 0013 0M12 18v3" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"/></svg>'};
const sayBtn=(t,label='Nghe',cls='')=>`<button class="say ${cls}" data-say="${esc(t)}" aria-label="${esc(label)}">${ic.play}${cls.includes('txt')?`<span>${esc(label)}</span>`:''}</button>`;
/* thẻ tra từ */
function popWord(el){const w=el.dataset.w,e=dict.get(w);if(!e)return;const p=$('#pop');const r=el.getBoundingClientRect();p.innerHTML=`<div class="pw"><b lang="zh">${w}</b>${sayBtn(w)}</div><div class="ppy">${esc(e.py)}</div><p>${esc(e.vi)}</p>${e.mw?`<p class="mut">Lượng từ: ${esc(e.mw)}</p>`:''}<div class="pf"><span class="tag">${e.lv?lvName(e.lv):'Ngoài danh sách HSK'}</span>${e.id?`<button class="lnk" data-add="${e.id}">${S.srs[e.id]?'Đã có trong sổ ôn':'Thêm vào sổ ôn'}</button>`:''}</div>`;p.hidden=false;const W=p.offsetWidth,H=p.offsetHeight;p.style.left=Math.max(8,Math.min(innerWidth-W-8,r.left+r.width/2-W/2))+'px';p.style.top=(r.bottom+H+14<innerHeight?r.bottom+8:Math.max(8,r.top-H-8))+'px'}
document.addEventListener('click',e=>{const s=e.target.closest('[data-say]');if(s){e.preventDefault();e.stopPropagation();s.classList.add('on');TTS.play(s.dataset.say,{onend:()=>s.classList.remove('on')}).then(()=>s.classList.remove('on'));return}
 const a=e.target.closest('[data-add]');if(a){const id=a.dataset.add;if(!S.srs[id]){S.srs[id]=[0,today()];save()}a.textContent='Đã có trong sổ ôn';return}
 const w=e.target.closest('.w');if(w&&!e.target.closest('button,label,.noclick'))return popWord(w);if(!e.target.closest('#pop'))$('#pop').hidden=true});
document.addEventListener('keydown',e=>{if(e.key=='Escape')$('#pop').hidden=true});
addEventListener('scroll',()=>{$('#pop').hidden=true},{passive:true});
