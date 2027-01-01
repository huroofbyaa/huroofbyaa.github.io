{
const $=i=>document.getElementById(i),E=(t,p={},...k)=>{const e=Object.assign(document.createElement(t),p);e.append(...k);return e};
const X=window.POSTS,C=window.HUROOF,LIVE=!!(C.url&&C.key),a=$('a'),m=$('m');
const CAT=[['gham','Gham aur ishq','Jo kaha nahi gaya, wo yahan likha hai.'],['zindagi','Zindagi','Daud, imaan, rishte, aur jeene ka matlab.'],['waqt','Waqt aur umar','Birthday, naya saal, aur haath se nikalta waqt.'],['samaj','Samaj','Jo sab dekhte hain, par kehte kam hain.']];
const M={beed:'Banjar zameen, jo kisi kaam ki nahi','veeran-e-zindagi':'Ujdi hui, sunsaan zindagi',"mutma'in":'Jise tasalli ho, sukoon mein',asra:'Sahara, panaah',astiyan:'Chita ke baad bachi haddiyan, jo ganga mein bahayi jaati hain',tasleem:'Maan lena, sar jhuka dena',nafs:'Andar ki khwahishein, jo bhatkati hain',firaun:'Zaalim, ghamandi raja. Yahan: apna ghamand',zameer:'Andar ki sachchi awaaz',parcham:'Jhanda',awaam:'Aam log, janta',hayat:'Zindagi',phakiri:'Kuch na hone ki zindagi, phir bhi befikr'};
let st;const store={get(k,d){try{return JSON.parse(localStorage.getItem('huroof.'+k))??d}catch{return d}},set(k,v){try{localStorage.setItem('huroof.'+k,JSON.stringify(v))}catch{}}};
const say=t=>{$('say').textContent=t;$('say').hidden=false;clearTimeout(st);st=setTimeout(()=>$('say').hidden=true,5000)};
const uuid=()=>crypto.randomUUID?crypto.randomUUID():'10000000-1000-4000-8000-100000000000'.replace(/[018]/g,c=>(c^crypto.getRandomValues(new Uint8Array(1))[0]&15>>c/4).toString(16));
const me=store.get('me',null)||uuid();store.set('me',me);
const mine=new Set(store.get('likes',[])),N={};X.forEach(p=>N[p.s]={views:0,likes:0,shares:0,comments:0});
let tok=null;try{tok=sessionStorage.getItem('huroof.tok')}catch{}
// --- database
const api=async(path,{method='GET',body,auth}={})=>{const h={apikey:C.key,'Content-Type':'application/json'};if(auth&&tok)h.Authorization='Bearer '+tok;
 const r=await fetch(C.url.replace(/\/$/,'')+path,{method,headers:h,body:body&&JSON.stringify(body)}),t=await r.text(),j=t?JSON.parse(t):null;
 if(!r.ok){const e=new Error(j?.message||j?.msg||j?.error_description||'Nahi ho paya.');e.status=r.status;throw e}return j};
const rpc=(f,b)=>api('/rest/v1/rpc/'+f,{method:'POST',body:b});
const local=store.get('local',{n:{},c:{}});const keep=()=>store.set('local',local);
const db=LIVE?{
 stats:()=>Promise.all([api('/rest/v1/posts?select=slug,views,likes,shares').then(r=>r.forEach(x=>N[x.slug]&&Object.assign(N[x.slug],x))),rpc('comment_counts',{}).then(r=>r.forEach(x=>N[x.slug]&&(N[x.slug].comments=x.n))).catch(()=>{})]),
 hit:(s,k)=>rpc('hit',{p_slug:s,p_kind:k,p_device:me}),like:(s,on)=>rpc('set_like',{p_slug:s,p_device:me,p_on:on}),
 comments:s=>api(`/rest/v1/comments?select=id,name,body,created_at&slug=eq.${s}&order=created_at.desc&limit=200`),
 add:(s,n,b)=>rpc('post_comment',{p_slug:s,p_name:n,p_body:b,p_device:me}).then(r=>r[0]),
 del:id=>api('/rest/v1/comments?id=eq.'+id+'&select=id',{method:'DELETE',auth:1}),report:id=>rpc('report_comment',{p_id:id,p_device:me})
}:{
 async stats(){for(const s in local.n)if(N[s])Object.assign(N[s],local.n[s]);for(const s in local.c)if(N[s])N[s].comments=local.c[s].length},async hit(s,k){local.n[s]={...N[s]};keep()},async like(s,on){local.n[s]={...N[s]};keep()},
 async comments(s){return local.c[s]||[]},async add(s,n,b){const c={id:Date.now(),name:n,body:b,created_at:new Date().toISOString()};(local.c[s]||=[]).unshift(c);keep();return c},
 async del(id){for(const s in local.c)local.c[s]=local.c[s].filter(c=>c.id!=id);keep()},async report(){}};
const isAdmin=()=>LIVE?!!tok:true;
$('pv').hidden=LIVE;
// --- home
const PH={'':'tircha',gham:'peeche',zindagi:'saamne',waqt:'side',samaj:'haath'};
const BP={8:'side',6:'peeche',13:'peeche',21:'tircha',22:'tircha',23:'side',30:'saamne',3:'side',4:'saamne',7:'side',9:'saamne',10:'tircha',17:'side',18:'saamne',19:'peeche',25:'peeche',26:'tircha',16:'tircha',12:'saamne',5:'side',14:'tircha',15:'peeche',35:'peeche'};
const SORT=[['views','Most viewed'],['likes','Most liked'],['shares','Most shared']];let topic='',sort='',homeY=0;
[['','Sab'],...CAT].forEach(([k,t])=>$('tabs').append(E('a',{href:'#'+(k||'home'),textContent:t},E('span',{textContent:' '+X.filter(p=>!k||p.c==k).length}))));
SORT.forEach(([k,t])=>$('sort').append(E('button',{textContent:t,onclick(){sort=sort==k?'':k;home()}})));
const mmss=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
const card=p=>{const s=N[p.s],th=E('div',{className:'th',innerHTML:scene(p.n,1)});
 if(p.a)th.append(E('span',{className:'pl',innerHTML:'<svg viewBox="0 0 20 20" aria-hidden="true"><path d="M5 2L18 10L5 18Z" fill="currentColor"/></svg>'}));th.append(E('span',{className:'du',textContent:p.a?mmss(p.a.d):'Padho'}));
 return E('a',{className:'item',href:'#'+p.s},E('h3',{textContent:p.t}),th,E('p',{textContent:p.x}),E('p',{className:'st',textContent:`${s.views} views, ${s.likes} likes, ${s.comments} comments, ${s.shares} shares`}))};
function hero(){const c=CAT.find(c=>c[0]==topic),f='photo/'+PH[topic]+'.webp',i=$('hp');$('hero').classList.toggle('tp',!!c);$('ht').hidden=!c;$('ht').textContent=c?c[1]:'';$('hd').textContent=c?c[2]:'Ishq, gham, zindagi aur samaj. Suno, padho, mehsoos karo.';
 i.className=topic;if(i.getAttribute('src')!=f){i.src=f;void i.offsetWidth;i.classList.add('in')}}
function home(){hero();const L=$('list'),all=topic?X.filter(p=>p.c==topic):X;L.textContent='';
 [...$('tabs').children].forEach((b,i)=>(i?CAT[i-1][0]:'')==topic?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));[...$('sort').children].forEach((b,i)=>b.setAttribute('aria-pressed',SORT[i][0]==sort));
 $('back').href='#'+(topic||'home');$('bt').textContent=topic?CAT.find(c=>c[0]==topic)[1]:'Sab shayari';
 if(sort){const r=all.filter(p=>N[p.s][sort]>0).sort((x,y)=>N[y.s][sort]-N[x.s][sort]);L.append(E('h2',{textContent:SORT.find(t=>t[0]==sort)[1]}),E('p',{className:'sub',textContent:r.length?'Sabse upar wali sabse aage hai.':'Yahan abhi ginti shuru nahi hui. Koi shayari kholo, phir dekho.'}),...r.map(card));return}
 CAT.filter(c=>!topic||c[0]==topic).forEach(([k,t,d])=>{const q=X.filter(p=>p.c==k),n=topic?q.length:2;L.append(E('section',{},...(topic?[]:[E('h2',{textContent:t}),E('p',{className:'sub',textContent:d})]),...q.slice(0,n).map(card),...(n<q.length?[E('a',{className:'all',href:'#'+k,textContent:`${t} ki saari ${q.length} shayari dekho`})]:[])))})}
// --- player
let cur=null,W=[],LN=[],cw=-1,cl=-1,music=true,sp=1,gen=0;const SP=[.55,.7,.85,1,1.15,1.3,1.5];let fade=0;
const place=()=>{const d=LN[cl];if(d)$('roll').style.transform=`translateY(${Math.round($('view').clientHeight*.46-d.offsetTop+$('roll').offsetTop-d.offsetHeight/2)}px)`};
function draw(){if(!cur)return;const t=a.currentTime||0;let w=-1;while(w+1<W.length&&W[w+1].t<=t+.04)w++;
 const lit=w>=0&&t<W[w].t+1.1&&t<cur.a.d-.05?w:-1;
 if(lit!==cw){W[cw]?.e.forEach(e=>e.classList.remove('now'));W[lit]?.e.forEach(e=>e.classList.add('now'));cw=lit}
 let l=w<0?0:W[w].i;if(w>=0&&w+1<W.length&&W[w+1].i>l&&W[w+1].t-t<.5)l++;
 if(l!==cl){cl=l;LN.forEach((d,i)=>d.className='ln'+(i==l?' on':i<l?' past':''));place()}$('seek').value=t;$('time').textContent=mmss(t)}
const per=()=>Math.max(5,(m.duration||7)-2);
const sync=()=>{if(a.readyState&&m.readyState)m.currentTime=a.currentTime%per()};
m.ontimeupdate=()=>{if(!a.paused&&m.currentTime>=per())m.currentTime=.5};m.onended=()=>{if(!a.paused){m.currentTime=.5;m.play().catch(()=>{})}};
const ui=p=>{$('pi').setAttribute('d',p?'M4 2H8V18H4ZM12 2H16V18H12Z':'M4 2L18 10L4 18Z');$('play').setAttribute('aria-label',p?'Roko':'Chalao');$('big').style.display=p||a.currentTime>0&&!a.ended?'none':'flex'};
const loop=()=>{draw();if(!a.paused)requestAnimationFrame(loop)};
const rate=()=>{for(const x of[a,m]){x.preservesPitch=true;x.defaultPlaybackRate=x.playbackRate=sp}$('spd').textContent=sp+'x';$('sm').setAttribute('aria-disabled',sp==SP[0]);$('sx').setAttribute('aria-disabled',sp==SP.at(-1))};
const stop=()=>{a.pause();m.pause();clearInterval(fade);fade=0;m.volume=1};
const calm=()=>{clearInterval(fade);fade=0;m.volume=1};
const toggle=()=>{if(!a.paused)return stop();calm();if(a.ended)a.currentTime=0;sync();m.muted=!music;m.play().catch(()=>{});a.play().catch(()=>{m.pause();say('Awaaz nahi chali. Dobara dabao.')})};
const tap=()=>{const p=a.paused;toggle();$('fi').setAttribute('d',p?'M4 2L18 10L4 18Z':'M4 2H8V18H4ZM12 2H16V18H12Z');$('fl').classList.remove('go');void $('fl').offsetWidth;$('fl').classList.add('go')};
$('play').onclick=$('big').onclick=toggle;$('hit').onclick=tap;
addEventListener('keydown',e=>{if(e.code=='Space'&&cur&&!$('post').hidden&&!e.target.closest('input,textarea,button,a')){e.preventDefault();tap()}});
a.onplay=()=>{ui(true);loop()};a.onpause=()=>{if(!a.ended)m.pause();ui(false)};a.onended=()=>{ui(false);draw();clearInterval(fade);let v=1;fade=setInterval(()=>{v-=.1;if(v<=0||!a.ended){const e=a.ended;calm();if(e){m.pause();m.currentTime=0}}else m.volume=v},100)};a.onseeked=draw;a.onloadedmetadata=m.onloadedmetadata=rate;
$('seek').oninput=e=>{a.currentTime=+e.target.value;sync();draw()};const step=d=>{const n=SP[SP.indexOf(sp)+d];if(n){sp=n;rate();sync()}};$('sm').onclick=()=>step(-1);$('sx').onclick=()=>step(1);
$('saaz').onclick=()=>{music=!music;m.muted=!music;$('saaz').setAttribute('aria-pressed',music);$('cut').style.display=music?'none':'block'};
addEventListener('resize',()=>cl>=0&&place());
const load=(x,f)=>{const g=gen;x.src=f;fetch(f).then(r=>r.ok?r.blob():0).then(b=>{if(b&&g==gen&&x.paused&&!x.currentTime)x.src=URL.createObjectURL(new Blob([b],{type:'audio/mpeg'}))}).catch(()=>{})};
// --- shayari page
const year=p=>p.d.slice(-4),credit=p=>`Shayari: AA (© ${year(p)} AA)\nHuroof by AA`;
const words=(h,arr)=>arr.forEach(t=>{const k=M[t.toLowerCase().replace(/[^a-z'-]/g,'')];k?h.append(E('button',{className:'g',textContent:t,onclick:()=>say(t.replace(/[^a-z'-]/gi,'')+': '+k)}),' '):h.append(t+' ')});
function counts(){const s=N[cur0.s];$('lc').textContent=s.likes;$('sc').textContent=s.shares;$('vc').textContent=s.views+' views';$('like').setAttribute('aria-pressed',mine.has(cur0.s))}
let cur0=null;
function post(p){gen++;stop();cur0=p;cur=p.a?p:null;document.title=p.t+', Huroof by AA';
 $('pic').innerHTML=scene(p.n,0,1);$('stage').style.setProperty('--bi',`url(photo/${BP[p.n]}.webp)`);$('stage').classList.toggle('mute',!p.a);for(const i of['bar','big','mark'])$(i).hidden=!p.a;$('soon').hidden=!!p.a;
 const R=$('roll');R.textContent='';R.style.transform='';W=[];LN=[];cw=cl=-1;
 const L=p.a?p.l:[[p.st[0][0].split(' ').slice(0,26).concat(p.pr?['...']:[]),null]];
 L.forEach(([r,h],i)=>{const d=E('div',{className:'ln on'}),mk=(x,c)=>{const q=E('p',{className:c});if(c=='h')q.lang='hi';const o=x.map(t=>{const s=E('span',{className:'w',textContent:t});q.append(s,' ');return s});d.append(q);return o};
  const x=mk(r,'r'),y=h?mk(h,'h'):[];if(p.a)p.a.t[i].forEach((t,k)=>W.push({t,i,e:[x[k],y[k]]}));R.append(d);LN.push(d)});
 if(p.a){sp=p.c=='gham'||p.sl?.85:1;$('seek').max=p.a.d;a.currentTime=0;load(a,p.a.f);load(m,p.a.m);rate();draw();ui(false)}else{cl=0;place()}
 $('ti').textContent=p.t;const T=$('poem');T.textContent='';T.className=p.pr?'pr':'';let at=0,gl=false;
 p.st.forEach((s,i)=>{const h=E('p',{className:'hin'}),b=E('div',{className:'sh'},h);
  if(p.l){const v=E('p',{className:'dev',lang:'hi'});p.l.slice(at,at+=p.g[i]).forEach(([r,d],q)=>{if(q){h.append(E('br'));v.append(E('br'))}words(h,r);v.append(d.join(' '))});b.append(v)}
  else s.forEach((l,q)=>{if(q)h.append(E('br'));words(h,l.split(' '))});gl||=!!b.querySelector('.g');T.append(b)});
 $('by').textContent=`AA, ${p.d}.`+(gl?' Dotted lafz par tap karke matlab dekho.':'');
 $('cr').textContent=`© ${year(p)} AA. Ye rachna AA ki hai. Kahin bhi share ya istemal karo to "Shayari: AA" likhkar credit zaroor do.`;
 const same=X.filter(q=>q.c==p.c&&q!=p),k=X.indexOf(p);$('nl').textContent='';[...same.filter(q=>X.indexOf(q)>k),...same.filter(q=>X.indexOf(q)<k)].slice(0,3).forEach(q=>$('nl').append(E('a',{href:'#'+q.s,textContent:q.t})));
 counts();$('err').hidden=true;$('cl').textContent='';$('cnt').textContent='0';showComments(p);
 let seen={};try{seen=JSON.parse(sessionStorage.getItem('huroof.seen')||'{}')}catch{}if(!(Date.now()-seen[p.s]<18e5)){seen[p.s]=Date.now();try{sessionStorage.setItem('huroof.seen',JSON.stringify(seen))}catch{}N[p.s].views++;counts();db.hit(p.s,'view').catch(()=>{})}}
$('text').addEventListener('copy',e=>{const t=String(getSelection());if(t&&e.clipboardData&&cur0){e.clipboardData.setData('text/plain',t+'\n\n'+credit(cur0));e.preventDefault()}});
let busy=false;$('like').onclick=async()=>{if(busy)return;busy=true;const p=cur0,on=!mine.has(p.s);const set=o=>{o?mine.add(p.s):mine.delete(p.s);N[p.s].likes=Math.max(0,N[p.s].likes+(o?1:-1));store.set('likes',[...mine]);if(cur0==p)counts()};set(on);
 try{const n=await db.like(p.s,on);if(LIVE){N[p.s].likes=n;if(cur0==p)counts()}}catch{set(!on);say('Like nahi ho paya. Internet dekho.')}busy=false};
$('share').onclick=async()=>{const p=cur0,link=LIVE?location.href:'',t=(p.l?p.l.slice(0,2).map(l=>l[0].join(' ')):p.st[0].slice(0,2).map(s=>s.slice(0,160))).join('\n')+'\n\n'+credit(p);
 const done=()=>{N[p.s].shares++;if(cur0==p)counts();db.hit(p.s,'share').catch(()=>{})};
 if(LIVE&&navigator.share){try{await navigator.share({title:p.t,text:t,url:link});done()}catch{}return}
 const w=E('a',{href:'https://wa.me/?text='+encodeURIComponent(t+(link?'\n'+link:'')),target:'_blank',rel:'noopener'});document.body.append(w);w.click();w.remove();done()};
// --- comments
const when=d=>{const s=(Date.now()-new Date(d))/1e3;return s<60?'Abhi':s<3600?Math.floor(s/60)+' minute pehle':s<86400?Math.floor(s/3600)+' ghante pehle':s<2592e3?Math.floor(s/86400)+' din pehle':new Date(d).toLocaleDateString('en-IN',{day:'numeric',month:'long',year:'numeric'})};
const row=(c,gone)=>{const r=E('article',{},E('i',{textContent:[...c.name][0].toUpperCase()}),E('b',{textContent:c.name}),E('p',{textContent:c.body}),E('small',{textContent:when(c.created_at)}));let arm=0;
 r.append(isAdmin()?E('button',{className:'ad',textContent:'Hatao',async onclick(){if(!arm){arm=1;this.textContent='Pakka?';setTimeout(()=>{arm=0;this.textContent='Hatao'},3000);return}try{const x=await db.del(c.id);if(LIVE&&!x?.length&&x!==null)throw 0;r.remove();gone?.();say('Comment hata diya.')}catch(e){if(e.status==401){tok=null;say('Login khatam ho gaya. Dobara login karo.')}else say('Comment nahi hata.')}}})
  :E('button',{textContent:'Report',async onclick(){try{await db.report(c.id);this.textContent='Bata diya';this.onclick=null}catch{say('Report nahi gaya.')}}}));return r};
const tally=()=>{const n=$('cl').querySelectorAll('article').length;$('cnt').textContent=n;if(cur0&&n<200)N[cur0.s].comments=n;if(!n)$('cl').replaceChildren(E('p',{className:'note',style:'margin-top:18px',textContent:'Abhi koi comment nahi hai. Pehla comment tumhara ho sakta hai.'}))};
async function showComments(p){try{const r=await db.comments(p.s);if(cur0!=p)return;$('cl').replaceChildren(...r.map(c=>row(c,tally)));tally()}catch{$('cl').replaceChildren(E('p',{className:'note',textContent:'Comments nahi khule. Page dobara kholo.'}))}}
$('nm').value=store.get('name','');
$('f').onsubmit=async e=>{e.preventDefault();const p=cur0,n=$('nm').value.trim(),c=$('ct').value.trim(),bad=t=>{$('err').textContent=t;$('err').hidden=!t};if(!n||!c)return bad(n?'Comment likho.':'Apna naam likho.');bad('');$('go').disabled=true;
 try{const x=await db.add(p.s,n,c);store.set('name',n);$('ct').value='';if(cur0==p){$('cl').querySelector('.note')?.remove();$('cl').prepend(row(x,tally));tally()}}catch(x){bad(x.status?x.message:'Comment nahi gaya. Internet dekho.')}$('go').disabled=false};
// --- admin
async function admin(){const B=$('ab');document.title='AA ka kamra';if(!LIVE){B.replaceChildren(E('p',{className:'note',textContent:'Database judne ke baad yahan login aur report kiye gaye comments dikhenge.'}));return}
 if(!tok){const em=E('input',{id:'em',type:'email',autocomplete:'username'}),pw=E('input',{id:'pw',type:'password',autocomplete:'current-password'}),er=E('p',{className:'note'});
  B.replaceChildren(E('form',{async onsubmit(e){e.preventDefault();try{const r=await api('/auth/v1/token?grant_type=password',{method:'POST',body:{email:em.value.trim(),password:pw.value}});tok=r.access_token;if(!await api('/rest/v1/rpc/is_admin',{method:'POST',body:{},auth:1})){tok=null;throw new Error('Ye account admin nahi hai.')}try{sessionStorage.setItem('huroof.tok',tok)}catch{}admin()}catch(x){er.textContent=x.message}}},E('label',{},'Email',em),E('label',{},'Password',pw),er,E('button',{textContent:'Login'})));return}
 const out=E('button',{className:'btn',textContent:'Logout',onclick(){tok=null;try{sessionStorage.removeItem('huroof.tok')}catch{}admin()}}),box=E('div',{id:'cl2'});B.replaceChildren(E('p',{className:'note',style:'margin:14px 0',textContent:'Login ho. Ab har comment par Hatao button dikhega.'}),out,E('h2',{style:'margin-top:34px',textContent:'Report kiye gaye comments'}),box);
 try{const r=await api('/rest/v1/reports?select=comment_id',{auth:1}),q={};r.forEach(x=>q[x.comment_id]=(q[x.comment_id]||0)+1);const ids=Object.keys(q);if(!ids.length){box.append(E('p',{className:'note',textContent:'Koi report nahi.'}));return}
  (await api('/rest/v1/comments?select=id,slug,name,body,created_at&id=in.('+ids+')')).sort((x,y)=>q[y.id]-q[x.id]).forEach(c=>{const w=E('div',{id:'cl'},row(c));w.querySelector('small').textContent=`${q[c.id]} report, ${X.find(p=>p.s==c.slug)?.t}`;box.append(w)})}catch(e){if(e.status==401){tok=null;try{sessionStorage.removeItem('huroof.tok')}catch{}admin()}else box.append(E('p',{className:'note',textContent:'Reports nahi khule.'}))}}
// --- pages
function route(){const h=location.hash.slice(1),p=X.find(x=>x.s==h),ad=h=='aa-admin',was=topic,open=!$('home').hidden;if(open&&(p||ad))homeY=scrollY;if(!p&&!ad){topic=CAT.some(c=>c[0]==h)?h:'';if(open||topic!=was){homeY=0;if(topic!=was)sort=''}}
 $('home').hidden=!!p||ad;$('post').hidden=!p;$('admin').hidden=!ad;if(p){post(p);scrollTo(0,0)}else{gen++;stop();cur=cur0=null;if(ad){admin();scrollTo(0,0)}else{document.title='Huroof by AA';home();scrollTo(0,homeY)}}}
addEventListener('hashchange',route);route();document.fonts?.ready.then(()=>cl>=0&&place());
db.stats().then(()=>{if(cur0)counts();else if(!$('home').hidden)home()}).catch(()=>{});
}
