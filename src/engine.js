/* ===================== ENGINE ===================== */
let S = null;
const R = Math.random, rnd=(a,b)=>a+R()*(b-a), ri=(a,b)=>Math.floor(rnd(a,b+1)), pick=a=>a[Math.floor(R()*a.length)];
const clamp=(x,a,b)=>Math.max(a,Math.min(b,x)), gauss=()=>{let s=0;for(let i=0;i<6;i++)s+=R();return (s-3)/.707};
const lgn=s=>Math.exp(gauss()*s);
const nid=()=>S.nid++;
const dateOf=d=>new Date(START+(d-1)*864e5);
const dstr=(d,y)=>dateOf(d).toLocaleDateString('ru-RU',{day:'numeric',month:'short',year:y?'numeric':undefined,timeZone:'UTC'});
const track=id=>S.tracks.find(t=>t.id===id), rel=id=>S.releases.find(r=>r.id===id);
const eff=k=>{const s=S.staff[k];return s==null?0:STAFF[k].t[s][2]};
const skillAvg=()=>(S.skill.vocal+S.skill.write)/2;
const best=k=>S.best[k]||999;
const ok=(m)=>({ok:true,m}), no=(m)=>({ok:false,m});
const money0=n=>Math.round(n).toLocaleString('ru-RU');
let FX=[]; // визуальные эффекты для интерфейса

function newGame(a,capital){
  S={v:1,nid:1,day:1,artist:a,money:capital,capital,rep:50,hype:3,energy:100,pop:0,fans:a.age<18?25:20,level:0,
    skill:{vocal:22,write:22,stage:18},fol:{sp:5,am:2,sc:4,ig:60,tt:25,tg:0,yt:0},act:{ig:-99,tt:-99,tg:-99,sc:-99,yt:-99},
    tracks:[],releases:[],videos:[],posts:[],concerts:[],tours:[],staff:{},feats:{},featCd:{},promos:[],brands:[],offers:[],merch:{},
    label:null,awards:[],noms:[],news:[],log:[],hist:[],cat:{inc:{},exp:{}},today:{inc:{},exp:{}},events:[],lastRelease:-30,debt:0,
    geo:{},trend:{},mtrend:{},best:{},charts:{},goals:{},apps:{tg:false,yt:false,sc:true},yt:{mon:false,hist:[],watch:0,shorts:0},tot:{st:0,sp:0,am:0,sc:0,ytv:0,tickets:0,shows:0,merch:0,roy:{sp:0,am:0,sc:0,ot:0}},
    day_n:{},cityCd:{},loan:0,set:{auto:true,sound:true,anim:true},ann:{},evCd:{}};
  migrate(S);for(const c in COUNTRIES) S.geo[c]=0; S.geo[a.country]=1;
  for(const g in GENRES) S.trend[g]=rnd(.8,1.25); for(const m in MOODS) S.mtrend[m]=rnd(.85,1.2);
  initWorld(); genOffers(); updateGeo(1); calcPop(); boards(true);
  news('🎤',`${a.stage} начинает карьеру: ${a.city}, ${COUNTRIES[a.country].n}. Пока об этом знают только друзья.`,1);
  pushHist({st:0,yt:0});
  return S;
}
// дополняет старые сохранения полями новых версий
function migrate(s){s.fol.tw??=0;s.act.tw??=-99;s.apps.tw??=false;s.tw??={n:0,subs:0,gear:0,hist:[],live:null,don:0,sub:0,ads:0,peak:0,hours:0};return s}
function news(i,t,own){S.news.unshift({d:S.day,i,t,o:own?1:0});if(S.news.length>70)S.news.length=70}
function earn(n,cat,desc){n=Math.round(n);if(!n)return;S.money+=n;S.today.inc[cat]=(S.today.inc[cat]||0)+n;S.cat.inc[cat]=(S.cat.inc[cat]||0)+n;if(desc)logT(n,cat,desc)}
function pay(n,cat,desc){n=Math.round(n);if(!n)return;S.money-=n;S.today.exp[cat]=(S.today.exp[cat]||0)+n;S.cat.exp[cat]=(S.cat.exp[cat]||0)+n;if(desc)logT(-n,cat,desc)}
function logT(n,c,t){S.log.unshift({d:S.day,n,c,t});if(S.log.length>150)S.log.length=150}
function need(cost,en){if(cost>0&&S.money<cost)return no(`Не хватает денег: нужно ₴${money0(cost)}`);if(en&&S.energy<en)return no(`Мало энергии: нужно ${en}, есть ${Math.round(S.energy)}. Начните следующий день.`);return null}
const hypeUp=n=>{S.hype=clamp(S.hype+n*(n>0?Math.max(0,1-S.hype/104):1),0,100)}, repUp=n=>{S.rep=clamp(S.rep+n,0,100)};
// дневной прирост фанатов насыщается: чем больше «сырой» приток за день, тем слабее отдача
function addFans(n){
  if(!(n>0)){S.fans=Math.max(10,S.fans+(n||0));return}
  const g=S.gain&&S.gain.d===S.day?S.gain:(S.gain={d:S.day,b:S.fans,r:0}),c=.016*(g.b+900)/(1+Math.pow(g.b/2.5e6,.35)),f=x=>c*Math.log(1+x/c);
  const a=(f(g.r+n)-f(g.r))*Math.max(0,1-S.fans/3.2e8);g.r+=n;S.fans+=a;
}
function calcPop(){S.pop=clamp(80*Math.pow(Math.max(0,(Math.log10(S.fans+10)-1)/7.5),1.35)+S.hype*.2,0,100);S.peakPop=Math.max(S.peakPop||0,S.pop)}
function updateGeo(k){
  const h=S.artist.country,hg=COUNTRIES[h].g,p=S.pop/100,hs=.85*Math.pow(1-p,1.1)+.06;let sum=0;const t={};
  for(const c in COUNTRIES){const C=COUNTRIES[c];t[c]=C.mix*(C.g===hg?1+7*(1-p):1);if(c!==h)sum+=t[c]}
  let z=0;for(const c in COUNTRIES){const x=c===h?hs:(1-hs)*t[c]/sum;S.geo[c]+=(x-S.geo[c])*k;z+=S.geo[c]}
  for(const c in COUNTRIES)S.geo[c]/=z;
}
/* ---------- музыка ---------- */
function recordCost(o){let c=STUDIOS[o.studio].c+PRODUCERS[o.producer].c;const f=S.feats[o.feat];return c}
function expectQ(o){
  const P=PRODUCERS[o.producer];
  let q=6+skillAvg()*.34+STUDIOS[o.studio].q+P.q*(P.g.includes(o.genre)?1:.65)+eff('producer')*6+(o.genre===S.artist.genre?3:NEAR[S.artist.genre].includes(o.genre)?0:-4);
  if(o.feat!=null)q+=3; return clamp(q,5,99);
}
function recordTrack(o){
  const c=recordCost(o),e=need(c,30);if(e)return e;
  const title=(o.title||'').trim();if(!title)return no('Введите название трека');
  if(S.tracks.some(t=>t.title.toLowerCase()===title.toLowerCase()))return no('Трек с таким названием уже есть');
  if(o.feat!=null&&!S.feats[o.feat])return no('Сначала договоритесь о фите');
  pay(c,'rec','Запись «'+title+'»');S.energy-=30;
  const q=clamp(expectQ(o)+(o.takes||0)+gauss()*4,5,100);
  const T=(S.trend[o.genre]-1)*30+(S.mtrend[o.mood]-1)*22;
  const t={id:nid(),title,genre:o.genre,mood:o.mood,q:Math.round(q),hit:Math.round(clamp(q*.62+14+T+gauss()*13+(o.feat!=null?4:0),4,100)),feat:o.feat??null,prod:o.producer,made:S.day,st:'draft',tot:{sp:0,am:0,sc:0,ot:0},d:{sp:0,am:0,sc:0,ot:0},h:[],viral:0,tt:0,pre:0,promo:0,w:1,sc:false,pl:[],peak:{},cert:0,ugc:0,cover:'grad',seed:ri(1,99999)};
  if(o.feat!=null)delete S.feats[o.feat];
  S.tracks.push(t);S.skill.vocal=Math.min(100,S.skill.vocal+rnd(.3,.8)*(1-S.skill.vocal/110));S.skill.write=Math.min(100,S.skill.write+rnd(.3,.8)*(1-S.skill.write/110));
  return {ok:true,t,m:`«${title}» записан. Качество: ${t.q}/100`};
}
const featChance=a=>clamp(.5+(S.pop-a.p)*.015+(S.rep-50)/220+eff('manager')*.12+(a.g===S.artist.genre?.07:0),.01,.95);
function askFeat(id){
  const a=ARTISTS[id];if(S.feats[id])return no('Фит уже согласован, выбирайте его в студии');
  if((S.featCd[id]||0)>S.day)return no(`${a.n}: новый запрос можно отправить ${dstr(S.featCd[id])}`);
  const e=need(a.fee,5);if(e)return e;S.energy-=5;
  if(R()<featChance(a)){pay(a.fee,'feat','Фит: '+a.n);S.feats[id]=1;news('🤝',`${S.artist.stage} и ${a.n} готовят совместный трек`,1);hypeUp(1+a.p/15);return ok(`${a.n} соглашается на фит!`)}
  S.featCd[id]=S.day+10;return no(`${a.n}: команда вежливо отказала. Повторить можно через 10 дней.`);
}
const RT={single:['Сингл',1,1,500],ep:['EP',3,6,1500],album:['Альбом',7,16,4000]};
function makeRelease(o){
  const [tn,mi,mx,fee]=RT[o.type],c=fee+COVERS.find(x=>x.k===o.cover).c,e=need(c,10);if(e)return e;
  if(o.tracks.length<mi||o.tracks.length>mx)return no(`${tn}: нужно треков ${mi===mx?mi:mi+'–'+mx}, выбрано ${o.tracks.length}`);
  const title=o.type==='single'?((o.title||'').trim()||track(o.tracks[0]).title):(o.title||'').trim();if(!title)return no('Введите название релиза');
  if(o.tracks.some(i=>track(i).st!=='draft'))return no('Один из треков уже занят в другом релизе');
  if(o.day<S.day)return no('Дата уже прошла');
  pay(c,'rec','Дистрибуция и обложка: '+title);S.energy-=10;
  const r={id:nid(),type:o.type,title,cover:o.cover,img:o.img||null,seed:ri(1,99999),day:o.day,tracks:[...o.tracks],st:'sched',sales:0,units:0,wk:0,pitch:{},crit:0,peak:{},ann:0,cert:0};
  S.releases.push(r);r.tracks.forEach(i=>{const t=track(i);t.st='sched';t.rid=r.id});
  if(o.day===S.day){dropRelease(r);boards();return ok(`${tn} «${title}» уже на всех площадках!`)}
  news('🗓️',`${S.artist.stage} анонсирует ${tn.toLowerCase()} «${title}» — ${dstr(o.day)}`,1);return ok(`Релиз «${title}» назначен на ${dstr(o.day)}`);
}
function cancelRelease(id){const r=rel(id);if(!r||r.st!=='sched')return no('Релиз уже вышел');r.tracks.forEach(i=>{track(i).st='draft';delete track(i).rid});S.releases=S.releases.filter(x=>x!==r);if(r.ann){repUp(-3);hypeUp(-3)}return ok('Релиз отменён, треки вернулись в черновики')}
function dropRelease(r){
  r.st='out';r.day=S.day;const cb=COVERS.find(c=>c.k===r.cover).b+(r.img?3:0);
  const recent=S.releases.filter(x=>x!==r&&x.st==='out'&&S.day-x.day<12).length;
  const ts=r.tracks.map(track).sort((a,b)=>b.hit-a.hit);
  ts.forEach((t,i)=>{t.st='out';t.rel=S.day;t.w=(1+cb/60)/(1+.22*i)/(1+.4*recent);t.viral+=t.pre*.5;t.pre=0});
  const q=ts.reduce((s,t)=>s+t.q,0)/ts.length;r.crit=Math.round(clamp(q+gauss()*7,8,100));
  hypeUp({single:4,ep:7,album:13}[r.type]*(q/60)+(r.ann?3:0));repUp((r.crit-(20+S.pop*.65))/12);S.lastRelease=S.day;
  Object.keys(r.pitch).forEach(pid=>{const p=PLAYLISTS.find(x=>x.id===pid);if(R()<plChance(ts[0],p,r)){ts[0].pl.push({id:pid,till:S.day+ri(10,24)});news('🎧',`«${ts[0].title}» в плейлисте «${p.n}»`,1);FX.push(['good',`Плейлист «${p.n}» добавил ваш трек`])}});
  if(r.type!=='single'){r.sales=Math.round(S.fans*.004*lgn(.3));r.units+=r.sales;earn(r.sales*140,'stream','Продажи альбома «'+r.title+'»')}
  news('💿',`${RT[r.type][0]} «${r.title}» вышел. Критики: ${r.crit}/100`,1);FX.push(['release',`Релиз «${r.title}» вышел!`]);
}
const plChance=(t,p,r)=>clamp(.42+(t.q-p.q)/45+(S.pop-p.p)/45+eff('pr')*.18+(r&&r.lead>=7?.12:0),.02,.92);
function pitch(rid,pid){const r=rel(rid);if(!r||r.st!=='sched')return no('Питчить можно только запланированный релиз');if(r.pitch[pid])return no('Заявка уже отправлена');if(Object.keys(r.pitch).length>=3)return no('Не больше трёх заявок на релиз');if(S.energy<4)return no('Мало энергии');S.energy-=4;r.pitch[pid]=1;r.lead=r.day-S.day;return ok('Заявка редакторам отправлена. Ответ придёт в день релиза.')}
function uploadSC(id){const t=track(id);if(t.sc)return no('Уже на SoundCloud');const e=need(0,5);if(e)return e;S.energy-=5;t.sc=true;t.scDay=S.day;S.act.sc=S.day;return ok('Трек загружен на SoundCloud')}
function trackStreams(t){
  const live=t.st==='out',a=S.day-(live?t.rel:t.scDay),d=.045*Math.exp(-a/420)+.955*Math.exp(-a/(8+t.hit*.2));
  const qf=Math.pow(t.q/60,1.3),hf=Math.pow(t.hit/55,2.2),tr=(S.trend[t.genre]*.6+S.mtrend[t.mood]*.4);
  const act=Math.pow(S.fans,.96)*(.5+S.hype/200);
  let fan=act*.26*qf*d*t.w, disc=(14+1.5*Math.pow(S.fans,.86))*hf*d*tr*t.w;
  if(t.feat!=null)disc+=ARTISTS[t.feat].L*.0045*qf*d*t.w;
  t.pl=t.pl.filter(p=>p.till>S.day);t.pl.forEach(p=>disc+=PLAYLISTS.find(x=>x.id===p.id).r*.16*qf);
  t.promo=Math.min(t.promo,2e4+S.fans*.35);t.tt=Math.min(t.tt,3e4+S.fans*.5);disc+=t.viral+t.tt+t.promo;t.viral*=.88;t.tt*=.82;if(t.tt<1)t.tt=0;if(t.viral<1)t.viral=0;t.promo=0;
  if(S.label)disc*=1+S.label.boost;
  const n=rnd(.88,1.12);return [fan*n,disc*n,qf];
}
function dayMusic(){
  let st=0,nf=0,sf=0,sd=0;const roy={sp:0,am:0,sc:0,ot:0},act=Math.pow(S.fans,.96)*(.5+S.hype/200)*.9,cd=2.5e6+1.1*Math.pow(S.fans,.92),sat=(x,c)=>x>1?c*Math.log(1+x/c)/x:1;
  const raw=new Map();for(const t of S.tracks)if(t.st==='out'){const r=trackStreams(t);raw.set(t,r);sf+=r[0];sd+=r[1]}
  const kf=sat(sf,act),kd=sat(sd,cd);
  for(const t of S.tracks){
    t.d={sp:0,am:0,sc:0,ot:0};
    if(t.st!=='out'){if(t.sc){const[f,d]=trackStreams(t);t.d.sc=Math.round((f+d)*.3);t.tot.sc+=t.d.sc;st+=t.d.sc;roy.sc+=t.d.sc*.05;nf+=d*.012}continue}
    let[f,d,qf]=raw.get(t);f*=kf;d*=kd;const x=f+d;
    t.d.sp=Math.round(x*.56);t.d.am=Math.round(x*.21);t.d.ot=Math.round(x*.17);if(t.sc)t.d.sc=Math.round(x*.08);
    nf+=d*.033*clamp(qf,.3,1.6);
    let s=0;for(const k in t.d){t.tot[k]+=t.d[k];s+=t.d[k]}st+=s;
    const cut=t.feat!=null?.75:1;roy.sp+=t.d.sp*.19*cut;roy.am+=t.d.am*.4*cut;roy.ot+=t.d.ot*.16*cut;roy.sc+=t.d.sc*.08*cut;
    t.h.push(s);if(t.h.length>30)t.h.shift();
    const T=t.tot.sp+t.tot.am+t.tot.ot+t.tot.sc,L=[5e7,1.5e8,1.5e9],N=['Золото','Платина','Бриллиант'];
    while(t.cert<3&&T>=L[t.cert]){news('💿',`«${t.title}» получает сертификат: ${N[t.cert]}!`,1);FX.push(['big',`${N[t.cert]}: «${t.title}»`]);t.cert++;hypeUp(5)}
    const r=rel(t.rid);if(r&&r.type!=='single'){r.wk+=s/1500;r.units+=s/1500}
  }
  for(const r of S.releases)if(r.type!=='single'&&r.st==='out'){const L=[1e5,3e5,3e6],N=['золотым','платиновым','бриллиантовым'];while(r.cert<3&&r.units>=L[r.cert]){news('🏆',`Альбом «${r.title}» стал ${N[r.cert]}!`,1);FX.push(['big',`Альбом стал ${N[r.cert]}!`]);r.cert++;repUp(3)}}
  const share=S.label?1-S.label.cut:1;for(const k in roy){roy[k]*=share;S.tot.roy[k]+=roy[k]}
  const sum=roy.sp+roy.am+roy.sc+roy.ot;S.today.roy=roy;earn(sum,'stream');
  for(const k of['sp','am','sc'])S.tot[k]=S.tracks.reduce((s,t)=>s+t.tot[k],0);
  S.tot.st+=st;S.today.st=st;addFans(nf);return st;
}
/* ---------- посты ---------- */
const PK={
 ig_photo:{a:'ig',n:'Фото',e:6,b:.16,q:.4},ig_story:{a:'ig',n:'Stories',e:3,b:.1,q:.2},ig_reel:{a:'ig',n:'Reels',e:11,b:.26,q:.8,v:.05},
 tt_snip:{a:'tt',n:'Сниппет трека',e:12,b:.24,q:.9,v:.075},tt_chal:{a:'tt',n:'Танцевальный челлендж',e:18,b:.26,q:1,v:.11},tt_fun:{a:'tt',n:'Юмор',e:10,b:.26,q:.7,v:.08},tt_back:{a:'tt',n:'Закулисье',e:7,b:.2,q:.5,v:.045},
 tg_post:{a:'tg',n:'Пост',e:3,b:.5,q:.2},tg_ann:{a:'tg',n:'Анонс релиза',e:5,b:.65,q:.3},tg_poll:{a:'tg',n:'Опрос',e:4,b:.6,q:.3},tg_voice:{a:'tg',n:'Голосовое',e:4,b:.6,q:.4},tg_ad:{a:'tg',n:'Реклама',e:2,b:.42,q:0}
};
function mkPost(kind,o={}){
  const K=PK[kind];if(K.a==='tg'&&!S.apps.tg)return no('Сначала создайте канал');
  if((kind==='tt_snip'||kind==='tt_chal'||kind==='tg_ann')&&!o.track&&!o.rel)return no(kind==='tg_ann'?'Нет релиза для анонса':'Выберите трек');
  if(o.collab!=null){const a=ARTISTS[o.collab],c=Math.round(a.fee*.12),e=need(c,K.e);if(e)return e;if(R()>featChance(a)+.15){S.energy-=2;return no(`${a.n}: сейчас не до коллабораций`)}pay(c,'promo','Коллаборация: '+a.n)}
  else if(o.boost){const e=need(o.boost,K.e);if(e)return e;pay(o.boost,'promo','Продвижение поста')} else {const e=need(0,K.e);if(e)return e}
  S.energy-=K.e;const n=S.day_n[kind]=(S.day_n[kind]||0)+1,smm=eff('smm'),t=o.track?track(o.track):null;
  const fol=S.fol[K.a];let v=((K.a==='tg'?0:rnd(60,260)+S.fans*.02)+fol*K.b*rnd(.6,1.4))*(1+smm*.35)/(1+(n-1)*.6),viral=false;
  if(K.v){const p=K.v*(1+smm)+(t?t.hit/1400:0)+(S.hype/1500);if(R()<p/(1+(n-1)*.5)){viral=true;v=(v+900)*Math.min(220,6/Math.pow(R(),.85))}}
  if(o.collab!=null)v+=ARTISTS[o.collab].L*rnd(.01,.04);
  if(o.boost)v+=o.boost*rnd(2.5,4.5)/(1+o.boost/(4e4+S.fans*2));
  v=Math.min(v,3.2e8);
  const p={id:nid(),k:kind,a:K.a,d:S.day,txt:(o.text||'').slice(0,400),art:o.art||0,seed:ri(1,99999),track:o.track||null,rel:o.rel||null,collab:o.collab??null,goal:Math.round(v),v:0,l:0,rp:0,viral,opts:o.opts||null,brand:o.brand||null};
  p.com=mkComments(t?t.q:S.rep+10,K.a==='tt'?4:3);
  S.posts.unshift(p);if(S.posts.length>160)S.posts.length=160;S.act[K.a]=S.day;
  tickPost(p,.35);if(o.rel){const r=rel(o.rel);if(r&&r.st==='sched'){r.ann=(r.ann||0)+1;hypeUp(2);r.tracks.forEach(i=>track(i).pre+=S.fol.tg*.12)}}
  if(kind==='tg_poll'){const a=ri(25,75);p.res=[a,100-a];repUp(.4)}
  if(kind==='tg_voice')repUp(.5);
  return {ok:true,p,m:o.brand?'Рекламный пост опубликован':'Опубликовано: '+K.n};
}
function mkComments(q,n){const r=[];for(let i=0;i<n;i++)r.push([pick(NICKS),R()<.3?pick(COM_N):R()<clamp(q/85,.15,.95)?pick(COM_G):pick(COM_B)]);return r}
function tickPost(p,f){
  const left=p.goal-p.v;if(left<1)return;const dv=f>=1?left:Math.ceil(left*f*rnd(.8,1.1));const K=PK[p.k],t=p.track&&track(p.track);p.v+=dv;
  p.l=Math.round(p.v*({ig:.11,tt:.095,tg:.07}[p.a])*(1+(p.seed%50)/100));p.rp=Math.round(p.v*(p.a==='tt'?.012:.004)*(1+(p.seed%30)/30));
  if(p.brand)return;
  const g=dv*.0022*K.q/(1+dv/4e6);addFans(g);S.fol[p.a]+=dv*(p.a==='tt'?.006:p.a==='ig'?.005:0)*K.q/(1+dv/3e6);hypeUp(Math.min(2.5,Math.log10(1+8*dv/(S.fans+2500))*K.q));
  if(t){const s=dv*(p.k==='tt_chal'?.03:.022)*(.4+t.hit/80);if(t.st==='out'||t.sc){t.tt+=s;t.ugc=(t.ugc||0)+Math.round(dv*.0012*(p.k==='tt_chal'?3:1))}else t.pre+=s*1.6}
}
function daySocial(){
  const tr=Object.values(S.tracks).filter(t=>t.ugc);tr.forEach(t=>{t.ugc=t.ugc*.97;if(t.st==='out')t.tt+=t.ugc*rnd(.05,.2)});
  for(const p of S.posts){if(S.day-p.d<9)tickPost(p,.45)}
  const T={sp:.45,am:.17,sc:.1,ig:.75,tt:.8,tg:.14,yt:.38,tw:.1},smm=eff('smm');
  for(const k in T){if((k==='tg'||k==='yt'||k==='tw')&&!S.apps[k])continue;
    let tg=S.fans*T[k];const live=k==='sp'||k==='am'||S.day-S.act[k]<10,f=S.fol[k];
    if(f<tg)S.fol[k]+=(tg-f)*(live?.035:.006)*(1+smm*.5);else S.fol[k]-=(f-tg)*.0015;
    if(live&&k!=='sp'&&k!=='am')S.fol[k]+=f*.0012*smm;
  }
}
function replyFans(id){const p=S.posts.find(x=>x.id===id)||S.videos.find(x=>x.id===id);if(!p)return no('Пост не найден');if(p.rep)return no('Вы уже ответили здесь');if(S.energy<4)return no('Мало энергии');S.energy-=4;p.rep=1;repUp(.6);addFans(S.fans*.0008+1);return ok('Фанаты в восторге: вы ответили на комментарии')}
function sellAd(kind){ // разовая реклама в своих соцсетях
  const f=S.fol[kind];if(f<1000)return no('Рекламодателям нужно минимум 1 000 подписчиков');if((S.ann[kind]||-99)>S.day-4)return no('Рекламу можно ставить раз в 4 дня');
  const fee=Math.round(f*({ig:.55,tt:.35,tg:1.1}[kind])*rnd(.8,1.2)*(1+eff('manager')*.25)/(1+f/2e7)),b=pick(BRANDS);
  const r=mkPost(kind==='ig'?'ig_story':kind==='tt'?'tt_back':'tg_ad',{text:`Реклама: ${b[0]} ${b[1]} — ${b[2]}, которым пользуюсь сам(а)`,brand:b[0]});if(!r.ok)return r;
  S.ann[kind]=S.day;earn(fee,'ads',`Реклама ${b[0]} в ${{ig:'Instagram',tt:'TikTok',tg:'Telegram'}[kind]}`);repUp(-.6);S.fol[kind]*=.997;return ok(`Рекламный пост вышел: +₴${money0(fee)}`);
}
/* ---------- youtube ---------- */
function mkVideo(o){
  if(!S.apps.yt)return no('Сначала создайте канал');const t=o.track&&track(o.track);let c=0,e=0,q=0;
  if(o.type==='clip'){if(!t)return no('Выберите трек');if(t.st!=='out'&&!(o.day>S.day))return no('Клип можно выпустить после релиза трека или назначить премьеру');c=CLIPS[o.tier].c;e=25;q=CLIPS[o.tier].q+eff('producer')*4+gauss()*5}
  if(o.type==='short'){e=9;q=40+S.skill.stage*.3+eff('smm')*10+gauss()*8}
  if(o.type==='vlog'){c=1500;e=18;q=35+S.skill.stage*.3+eff('smm')*12+gauss()*8}
  const er=need(c,e);if(er)return er;const title=(o.title||'').trim()||(t?`${S.artist.stage} — ${t.title}${o.type==='clip'?' (Official Video)':''}`:'Видео');
  if(t&&t.st!=='out'&&o.day){const r=rel(t.rid);if(!r)return no('Сначала назначьте дату релиза трека');if(o.day<r.day)return no('Премьера клипа не может быть раньше релиза трека')}
  pay(c,'clip','Видео: '+title);S.energy-=e;
  const v={id:nid(),type:o.type,title,track:o.track||null,q:Math.round(clamp(q,5,100)),day:o.day>S.day?o.day:S.day,st:o.day>S.day?'sched':'out',v:0,d:0,l:0,rev:0,h:[],vir:0,seed:ri(1,99999),prem:o.day>S.day?1:0,mult:1};
  S.videos.unshift(v);S.act.yt=S.day;if(v.st==='out')openVideo(v);else news('🎬',`Премьера клипа «${title}» назначена на ${dstr(v.day)}`,1);
  return ok(v.st==='out'?'Видео опубликовано':'Премьера назначена на '+dstr(v.day));
}
function openVideo(v){v.st='out';v.com=mkComments(v.q,4);const n=S.day_n['yt'+v.type]=(S.day_n['yt'+v.type]||0)+1;v.mult=1/(1+(n-1)*.6);
  if(R()<(v.type==='short'?.08:.05)*(v.q/60)*(1+eff('smm')*.5)*v.mult){v.vir=(700+S.fans*.12)*Math.min(60,4/Math.pow(R(),.8));v.viral=1}
  if(v.type==='clip')hypeUp(v.q/16+(v.prem?3:0))}
function dayYT(){
  const h={d:S.day,v:0,sv:0,sub:Math.round(S.fol.yt),rev:0,w:0,src:{browse:0,search:0,suggest:0,ext:0,notif:0}};
  const seen={};
  if(S.videos.length>70){const old=[...S.videos].reverse().sort((a,b)=>(a.type==='clip')-(b.type==='clip')||a.v-b.v).filter(v=>v.st==='out'&&S.day-v.day>20).slice(0,S.videos.length-70);S.videos=S.videos.filter(v=>!old.includes(v))}
  for(const v of S.videos){
    if(v.st!=='out')continue;const sk=v.track?(seen[v.track]=(seen[v.track]||0)+1)>2?0:1:0;const t=v.track&&track(v.track),a=S.day-v.day,sh=v.type==='short',d=.03*Math.exp(-a/500)+.97*Math.exp(-a/(sh?4:v.type==='clip'?16:7)),qf=Math.pow(v.q/60,1.2)*v.mult;
    const x={notif:S.fol.yt*.16*d*qf*(v.prem&&a<3?1.5:1),browse:(25+Math.pow(S.fans,.88)*.22)*d*qf,suggest:v.vir+(18+1.2*Math.pow(S.fol.yt,.85))*d*qf*(t?t.hit/60:.7),search:t&&!sh?(t.d.sp+t.d.am)*.22*qf*sk:3*d*qf,ext:(t?t.tt*.4*sk:0)+S.fol.tt*.01*d*qf};
    v.vir*=.8;if(v.vir<1)v.vir=0;let n=0;for(const k in x){x[k]=Math.round(x[k]*rnd(.85,1.15));n+=x[k];h.src[k]+=x[k]}
    v.d=n;v.v+=n;v.l=Math.round(v.v*(.045+v.q/3000));v.h.push(n);if(v.h.length>30)v.h.shift();h.v+=n;if(sh){h.sv+=n;S.yt.shorts+=n}
    const len=sh?24:v.type==='clip'?190:640,ret=clamp(.22+v.q/210,.2,.75);v.avg=Math.round(len*ret);h.w+=n*v.avg;S.yt.watch+=sh?0:n*v.avg/3600;
    if(S.yt.mon){let g=0;for(const c in S.geo)g+=S.geo[c]*COUNTRIES[c].w;const r=n*(sh?.0022:.034)*(.4+g*.6);v.rev+=r;h.rev+=r}
    if(t&&t.st==='out'&&v.type==='clip')t.promo+=n*.035;if(t&&sh){if(t.st==='out')t.tt+=n*.006;else t.pre+=n*.008}
    addFans(n*(sh?.0006:.0018)/(1+n/3e6));S.fol.yt+=n*(sh?.0015:.005)/(1+n/3e6);
  }
  if(!S.yt.mon&&S.apps.yt&&S.fol.yt>=1000&&(S.yt.watch>=4000||S.yt.shorts>=1e7)){S.yt.mon=true;news('💸','YouTube одобрил монетизацию канала '+S.artist.stage,1);FX.push(['good','YouTube включил монетизацию'])}
  h.rev=Math.round(h.rev);h.w=Math.round(h.w);earn(h.rev,'yt');S.tot.ytv+=h.v;if(S.apps.yt){S.yt.hist.push(h);if(S.yt.hist.length>90)S.yt.hist.shift()}return h.v;
}
/* ---------- продвижение, мерч, бренды, команда ---------- */
function promo(id,kind,budget){
  const t=track(id),P=PROMOS[kind];if(!t||t.st!=='out')return no('Продвигать можно только вышедший трек');if(P.min&&S.pop<P.min)return no(`Доступно с популярности ${P.min}`);
  const e=need(budget,4);if(e)return e;pay(budget,'promo',P.n+': '+t.title);S.energy-=4;
  const tot=budget*1.25*P.k*Math.pow(t.hit/55,1.2)/(1+budget/(3e4+S.fans*3))*rnd(.8,1.25);
  S.promos.push({t:id,k:kind,b:budget,day:Math.round(tot/P.d),left:P.d});if(P.hype)hypeUp(Math.min(10,budget/3e4));return ok(`Кампания запущена на ${P.d} дн.`);
}
const adEst=(t,k,b)=>Math.round(b*1.25*PROMOS[k].k*Math.pow(t.hit/55,1.2)/(1+b/(3e4+S.fans*3)));
function dayPromos(){for(const p of S.promos){const t=track(p.t);if(t){t.promo+=p.day;if(p.k==='blog')t.ugc+=p.day*.02}p.left--}S.promos=S.promos.filter(p=>p.left>0)}
function merchMake(k,q){const M=MERCH[k],c=Math.round(M.c*q*(q>=1000?.85:q>=300?.93:1)),e=need(c,3);if(e)return e;pay(c,'merch','Партия: '+M.n+' ×'+q);S.energy-=3;const m=S.merch[k]=S.merch[k]||{q:0,p:M.p,sold:0,d:0};m.q+=q;return ok(`${M.n}: +${q} шт. на складе`)}
const merchDemand=(k,p,aud)=>{const M=MERCH[k];return aud*M.k*Math.min(1.6,Math.exp(-1.15*(p/M.p-1)))*(.5+S.hype/100)};
function sellMerch(aud,live){let sum=0;for(const k in S.merch){const m=S.merch[k],n=Math.min(m.q,Math.floor(merchDemand(k,m.p,aud)*rnd(.7,1.3)+R()));m.q-=n;m.sold+=n;if(!live)m.d=n;else m.d+=n;sum+=n*m.p;S.tot.merch+=n}earn(sum,'merch',live&&sum?'Мерч на концерте':null);return sum}
function genOffers(){S.offers=S.offers.filter(o=>o.till>S.day);const n=(S.pop>4?1:0)+(R()<.3+eff('manager')*.6?1:0)+(R()<S.pop/90?1:0);
  for(let i=0;i<n&&S.offers.length<5;i++){const b=pick(BRANDS);if([...S.offers,...S.brands].some(o=>o.b===b[0]))continue;const posts=ri(2,5),d=ri(10,24);S.offers.push({id:nid(),b:b[0],i:b[1],w:b[2],posts,days:d,pay:Math.round((1200+Math.pow(S.fans,.86)*2.1+S.hype*60)*(posts/3)*rnd(.8,1.4)*(1+eff('manager')*.35)/100)*100,till:S.day+ri(5,12)})}}
function takeBrand(id){const o=S.offers.find(x=>x.id===id);if(!o)return no('Предложение истекло');if(S.brands.length>=3)return no('Одновременно можно вести три контракта');S.offers=S.offers.filter(x=>x!==o);S.brands.push({...o,done:0,end:S.day+o.days});earn(o.pay*.3,'brand','Аванс: '+o.b);return ok(`Контракт с ${o.b}: аванс 30% получен`)}
function brandPost(id,where){const b=S.brands.find(x=>x.id===id);if(!b)return no('Контракт закрыт');if(b.last===S.day)return no('Один пост для бренда в день');
  const r=mkPost(where==='tt'?'tt_back':where==='tg'?'tg_post':'ig_photo',{text:`${b.i} Вместе с ${b.b}. #реклама`,art:5,brand:b.b});if(!r.ok)return r;b.last=S.day;b.done++;repUp(-.2);
  if(b.done>=b.posts){earn(b.pay*.7,'brand','Контракт выполнен: '+b.b);S.brands=S.brands.filter(x=>x!==b);S.ann.brands=(S.ann.brands||0)+1;return ok(`Контракт с ${b.b} выполнен: +₴${money0(b.pay*.7)}`)}return ok(`${b.b}: пост ${b.done} из ${b.posts}`)}
function hire(k,t){const T=STAFF[k].t[t],c=T[1]*3,e=need(c);if(e)return e;pay(c,'team','Найм: '+T[0]);S.staff[k]=t;return ok(`${T[0]} теперь в вашей команде`)}
function fire(k){delete S.staff[k];return ok('Контракт с сотрудником расторгнут')}
const TRAIN={vocal:['Вокал','🎙️'],write:['Тексты','✍️'],stage:['Сцена','🕺']};
const trainCost=k=>Math.round(250*Math.pow(1.062,S.skill[k])/50)*50;
function train(k){const v=S.skill[k];if(v>=100)return no('Навык на максимуме');const c=trainCost(k),e=need(c,20);if(e)return e;pay(c,'train','Занятие: '+TRAIN[k][0]);S.energy-=20;const g=rnd(1,2)*(1-v/125);S.skill[k]=Math.min(100,v+g);return ok(`${TRAIN[k][0]} +${g.toFixed(1)}`)}
function work(){if(S.pop>30)return no('С вашей известностью подработка уже не нужна');const e=need(-1e12,40);if(e)return e;S.energy-=40;const g=ri(900,1700);earn(g,'other','Подработка');return ok(`Смена закончена: +₴${g}`)}
function rest(){if(S.day_n.rest)return no('Сегодня вы уже отдыхали');const c=Math.round(200+S.pop*40),e=need(c);if(e)return e;S.day_n.rest=1;pay(c,'life','Отдых');S.energy=Math.min(100,S.energy+30);return ok('Энергия +30')}
const loanMax=()=>Math.round((8000+S.fans*1.2+S.tot.st*.004)/1000)*1000;
function takeLoan(n){n=Math.round(n);if(S.loan>0)return no('Сначала погасите текущий кредит');if(!(n>0)||n>loanMax())return no('Банк не одобрит такую сумму');S.loan=Math.round(n*1.12);S.money+=n;logT(n,'other','Кредит в банке');return ok(`Получено ₴${money0(n)}. Вернуть: ₴${money0(S.loan)}`)}
function payLoan(){const n=Math.min(S.loan,S.money);if(n<=0)return no('Нечем платить');S.money-=n;S.loan-=n;logT(-n,'other','Погашение кредита');return ok(S.loan?'Часть кредита погашена':'Кредит погашен полностью')}
function dayCosts(){
  let s=0;for(const k in S.staff)s+=STAFF[k].t[S.staff[k]][1]/7;if(s)pay(s,'team');
  pay(150+Math.pow(S.fans,.6)*3,'life');if(S.loan){const i=Math.ceil(S.loan*.003);S.loan+=i}
  const roy=(S.today.inc.stream||0)+(S.today.inc.yt||0);if(roy>100)pay(roy*.06,'tax');
  if(S.money<0){S.debt++;if(S.debt===3)FX.push(['bad','Вы в долгах. Команда может уйти']);if(S.debt>=7&&Object.keys(S.staff).length){const k=pick(Object.keys(S.staff));news('🚪',`${STAFF[k].n} уходит из-за невыплат`,1);delete S.staff[k];repUp(-3);S.debt=3}}else S.debt=0;
  for(const b of S.brands)if(b.end<S.day){pay(b.pay*.4,'brand','Штраф за срыв контракта: '+b.b);repUp(-4);news('📉',`${S.artist.stage} срывает рекламный контракт с ${b.b}`,1);b.x=1}S.brands=S.brands.filter(b=>!b.x);
  if(S.label){S.label.left--;if(S.label.left<=0){news('📜',`Контракт с лейблом ${S.label.n} завершён`,1);S.label=null}}
}
/* ---------- концерты ---------- */
const fairPrice=c=>Math.round(130*COUNTRIES[c].w*(1+Math.pow(S.pop/18,1.7))/10)*10;
function concertPlan(o){
  const C=CITIES[o.city],V=C.v[o.venue],w=COUNTRIES[C.c].w,P=PROD[o.prod],dir=eff('director'),cap=V.cap;
  const rent=(1200+cap*36*(1+Math.min(cap,20000)/22000))*w*(1-dir*.15),prod=P.c*cap*Math.sqrt(w)*(1-dir*.12),dist=C.c===S.artist.country?(C.n===S.artist.city?0:1500):COUNTRIES[C.c].g===COUNTRIES[S.artist.country].g?12000:45000;
  const travel=dist*(1+S.pop/12)*(o.tour?.55:1),ads=o.ads||0,cost=Math.round(rent+prod+travel+ads);
  const loc=S.fans*S.geo[C.c]*C.s,fair=fairPrice(C.c),cd=S.cityCd[o.city],rec=cd?clamp((o.day-cd)/90,.25,1):1;
  const pf=Math.min(1.55,Math.exp(-.95*(o.price/fair-1))),adf=1+.75*(1-Math.exp(-ads/(cap*14*w+2000)));
  const dem=(12+loc*.12*(.55+S.hype/110+S.rep/220))*pf*adf*rec*(o.tour?1.1:1);
  const sold=Math.min(cap,Math.round(dem)),gross=sold*o.price;return{cost,rent,prod,travel,dem:Math.round(dem),sold,gross,net:gross*.72-cost,fair,cap};
}
function book(o,quiet){
  if(!(o.price>0))return no('Укажите цену билета');if(o.day<S.day+3)return no('Нужно минимум 3 дня на подготовку');if(S.concerts.some(c=>c.st==='sell'&&c.day===o.day))return no('На эту дату уже есть концерт');
  const V=CITIES[o.city].v[o.venue];if(V.cap>=9000&&S.pop<18)return no('Площадка не верит в вас: нужна популярность от 18');if(V.cap>=30000&&S.pop<34)return no('Стадионы доступны с популярности 34');
  const p=concertPlan(o),e=need(p.cost,quiet?0:8);if(e)return e;pay(p.cost,'show',`Концерт: ${CITIES[o.city].n}, ${V.n}`);if(!quiet)S.energy-=8;
  const c={id:nid(),city:o.city,venue:o.venue,day:o.day,price:o.price,ads:o.ads||0,prod:o.prod,cost:p.cost,sold:0,st:'sell',tour:o.tour||null,made:S.day,noise:lgn(.16)};S.concerts.push(c);
  if(!quiet)news('🎟️',`${S.artist.stage}: концерт в городе ${CITIES[o.city].n} (${V.n}), ${dstr(o.day)}`,1);return {ok:true,c,m:'Концерт назначен, билеты в продаже'};
}
function moreAds(id,n){const c=S.concerts.find(x=>x.id===id);if(!c||c.st!=='sell')return no('Концерт уже прошёл');const e=need(n);if(e)return e;pay(n,'show','Реклама концерта');c.ads+=n;c.cost+=n;return ok('Реклама концерта усилена')}
function cancelShow(id,force){const c=S.concerts.find(x=>x.id===id);if(!c||c.st!=='sell')return no('Концерт уже прошёл');c.st='cancel';const back=force?c.cost*.5:c.cost*.35;earn(back,'show','Частичный возврат за отмену');repUp(force?-2:-3-c.sold/20000);return ok(`Концерт отменён. Возвращено ₴${money0(back)}`)}
function makeTour(o){
  if(o.stops.length<2)return no('В туре должно быть минимум два города');const name=(o.name||'').trim();if(!name)return no('Назовите тур');
  let sum=0;for(let i=0;i<o.stops.length;i++){const s=o.stops[i],V=CITIES[s.city].v[s.venue];if(V.cap>=9000&&S.pop<18||V.cap>=30000&&S.pop<34)return no(`${CITIES[s.city].n}: площадка ${V.n} пока недоступна`);const d=o.day+i*o.gap;if(S.concerts.some(c=>c.st==='sell'&&c.day===d))return no(`${dstr(d)} уже занято другим концертом`);sum+=concertPlan({...s,day:d,tour:1,prod:o.prod,price:tourPrice(s,o)}).cost}
  if(o.day<S.day+5)return no('Туру нужно минимум 5 дней подготовки');const e=need(sum,15);if(e)return e;S.energy-=15;
  const T={id:nid(),n:name,shows:[],st:'on'};S.tours.push(T);
  o.stops.forEach((s,i)=>{const r=book({...s,day:o.day+i*o.gap,tour:T.id,prod:o.prod,price:tourPrice(s,o)},true);if(r.ok)T.shows.push(r.c.id)});
  hypeUp(6);news('🌍',`${S.artist.stage} объявляет тур «${name}»: ${o.stops.length} городов`,1);return ok(`Тур «${name}» объявлен`);
}
const tourPrice=(s,o)=>Math.round(fairPrice(CITIES[s.city].c)*o.pm/10)*10;
function dayShows(){
  for(const c of S.concerts){if(c.st!=='sell')continue;
    const p=concertPlan({...c}),t=Math.min(p.cap,p.dem*c.noise),left=c.day-S.day;
    c.d=Math.max(0,Math.round((t-c.sold)*(left<=0?1:Math.min(1,1/(left*.45+1)))));c.sold=Math.min(p.cap,c.sold+c.d);
    if(left<=0)playShow(c,p);
  }
  for(const T of S.tours)if(T.st==='on'){const cs=T.shows.map(i=>S.concerts.find(c=>c.id===i)).filter(Boolean);if(cs.every(c=>c.st!=='sell')){T.st='done';const net=cs.reduce((s,c)=>s+(c.net||0),0),tk=cs.reduce((s,c)=>s+(c.st==='done'?c.sold:0),0);T.net=net;T.tk=tk;T.fill=tk/cs.reduce((s,c)=>s+CITIES[c.city].v[c.venue].cap,0);news('🌍',`Тур «${T.n}» завершён: ${money0(tk)} билетов`,1);S.events.push({id:'tourEnd',c:{n:T.n,net,tk,f:T.fill}});if(T.fill>.6){hypeUp(12);repUp(4)}}}
}
function playShow(c,p){
  const P=PROD[c.prod],C=CITIES[c.city],V=C.v[c.venue],fill=c.sold/p.cap,en=S.energy;
  let q=P.q*.45+S.skill.stage*.35+eff('director')*14+(en/100)*12+fill*10-6+gauss()*5;
  c.inc=null;if(R()<.12*(1-eff('guard')*.85)*(1+V.cap/40000)){c.inc=pick(['Давка у сцены, пришлось делать паузу','Фанат прорвался на сцену','Задержали начало на два часа','Отключился звук на третьей песне','Драка в фан-зоне']);q-=rnd(9,20);repUp(-1.5)}
  q=clamp(q,5,100);S.energy=Math.max(5,S.energy-35);const gross=c.sold*c.price;earn(gross*.72,'show',`Билеты: ${C.n}, ${V.n}`);const m=sellMerch(c.sold*.1,true);
  c.st='done';c.q=Math.round(q);c.gross=gross;c.net=Math.round(gross*.72+m-c.cost);S.cityCd[c.city]=S.day;S.tot.tickets+=c.sold;S.tot.shows++;
  S.skill.stage=Math.min(100,S.skill.stage+1.6*(1-S.skill.stage/110));repUp((q-(24+S.pop*.45))/10-(fill<.3?1.2:0));hypeUp(Math.log10(c.sold+1)*1.6*(q/60)*(fill>.9?1.4:1));addFans(c.sold*(q/100)*.35);
  S.geo[C.c]+=Math.min(.012,c.sold/(S.fans+1)*.1);
  news(fill>.95?'🔥':'🎤',`${C.n}, ${V.n}: ${money0(c.sold)} из ${money0(V.cap)}${fill>.95?' — солд-аут':''}. Оценка шоу ${c.q}/100${c.inc?'. '+c.inc:''}`,1);FX.push([fill>.95?'big':'show',`${C.n}: ${money0(c.sold)} зрителей, ${c.net>=0?'+':'−'}₴${money0(Math.abs(c.net))}`]);
}
/* ---------- мир и чарты ---------- */
const SHARE={in:{UA:.004,RU:.03,US:.34},ru:{RU:.66,UA:.02,US:.008},ua:{UA:.55,RU:.015,US:.015}};
const wsRange={in:[1.1e6,6e6],ru:[7e4,5.5e5],ua:[7e3,7e4]};
function mkSong(g,old){const A=ARTISTS.filter(a=>a.r===g),a=pick(A),[lo,hi]=wsRange[g];const f=Math.pow(R(),2.1);return{i:'w'+nid(),a:a.id,t:pick(W1[g])+pick(W2[g]),s:Math.round((lo+(hi-lo)*f)*(.75+a.p/300)*(g==='in'&&R()<.05?1.7:1)),r:S.day-(old?ri(0,70):0),k:ri(25,120)}}
function initWorld(){S.world=[];for(const[g,n]of[['in',125],['ru',62],['ua',62]])for(let i=0;i<n;i++)S.world.push(mkSong(g,1));
  S.alb=[];for(let i=0;i<215;i++)S.alb.push(mkAlb(1))}
function mkAlb(old){const g=R()<.94?'in':'ru',real=R()<.6,a=pick(ARTISTS.filter(a=>a.r===g));return{i:'a'+nid(),a:real?a.n:pick(FICT),t:pick(W1.in)+pick(['','',' & Smoke',' Season',' (Deluxe)',' Tapes',' Vol. 2',' Diaries']),u:Math.round(6500+9e4*Math.pow(R(),4)),k:ri(20,200)}}
const wsNow=(s,d)=>{const a=d-s.r;return s.s*(.35+.65*Math.min(1,(a+1)/4))*Math.exp(-Math.max(0,a-6)/s.k)*(1+.06*Math.sin(d*1.7+s.s))};
function dayWorld(){S.world=S.world.map(s=>{const g=ARTISTS[s.a].r;if(wsNow(s,S.day)<wsRange[g][0]*.5){const n=mkSong(g);if(ARTISTS[n.a].p>90&&R()<.3)news('🌐',`${ARTISTS[n.a].n} выпускает новый трек «${n.t}»`);return n}return s});
  if(S.day%7===0){S.alb=S.alb.map(a=>{a.u=Math.round(a.u*(1-1/a.k*4));return a.u<5500?mkAlb():a})}
  if(S.day%30===0){for(const g in S.trend)S.trend[g]=clamp(S.trend[g]+rnd(-.16,.16),.72,1.35);for(const m in S.mtrend)S.mtrend[m]=clamp(S.mtrend[m]+rnd(-.14,.14),.78,1.28);const top=Object.keys(S.trend).sort((a,b)=>S.trend[b]-S.trend[a])[0];news('📈',`Тренд месяца: ${GENRES[top]}`)}
  if(R()<.1)news('🌐',pick([()=>`${pick(ARTISTS).n} анонсирует мировой тур`,()=>`${pick(ARTISTS).n} возвращается в студию`,()=>`Продажи винила снова растут`,()=>`Стриминги сообщают о рекордном числе новых подписчиков`,()=>`Фанаты обсуждают возможный фит: ${pick(ARTISTS).n} и ${pick(ARTISTS).n}`])())}
function boards(silent){for(const k in CHARTS){const C=CHARTS[k];if(C.wk&&S.day%7!==0&&S.charts[k])continue;board(k,silent)}}
function board(k,silent){
  const C=CHARTS[k];let L=[];const out=S.tracks.filter(t=>t.st==='out');
  if(k==='b200'){L=S.alb.map(a=>[a.i,a.u]);for(const r of S.releases)if(r.type!=='single'&&r.st==='out'){const u=r.wk*S.geo.US*1.15+(S.day-r.day<7?r.sales*S.geo.US:0);r.wk=0;if(u>1)L.push(['r'+r.id,Math.round(u)])}}
  else{const f={spg:(g)=>1,spua:g=>SHARE[g].UA,spru:g=>SHARE[g].RU,apple:g=>.38,hot:g=>SHARE[g].US*9.5}[k];L=S.world.map(s=>[s.i,Math.round(wsNow(s,S.day)*f(ARTISTS[s.a].r))]);
    for(const t of out){const v={spg:t.d.sp,spua:t.d.sp*S.geo.UA,spru:t.d.sp*S.geo.RU,apple:t.d.am,hot:(t.d.sp+t.d.am)*S.geo.US*7}[k];if(v>1)L.push(['t'+t.id,Math.round(v)])}}
  L.sort((a,b)=>b[1]-a[1]);L.length=Math.min(L.length,C.N);const old=S.charts[k],prev=old?Object.fromEntries(old.l.map((x,i)=>[x[0],i+1])):{};
  S.charts[k]={l:L,p:prev,d:S.day};
  L.forEach(([id,v],i)=>{if(!/^[tr]\d/.test(id))return;const pos=i+1,o=id[0]==='t'?track(+id.slice(1)):rel(+id.slice(1)),pk=o.peak[k]||999;if(pos<pk){o.peak[k]=pos;S.best[k]=Math.min(best(k),pos);if(!silent){
    if(pk===999){news('📊',`«${o.title}» дебютирует в ${C.n} на #${pos}`,1);FX.push(['good',`${C.n}: дебют на #${pos}`]);hypeUp(k==='spua'||k==='spru'?3:6)}
    else if(pos===1){news('👑',`«${o.title}» — №1 в ${C.n}!`,1);FX.push(['big',`№1 в ${C.n}!`]);hypeUp(10);repUp(2)}
    else if(pos<=10&&pk>10){news('📊',`«${o.title}» входит в топ-10 ${C.n}`,1);hypeUp(5)}}}});
}
function chartRow(id){if(id[0]==='t'){const t=track(+id.slice(1));return{t:t.title,a:S.artist.stage+(t.feat!=null?', '+ARTISTS[t.feat].n:''),me:1,o:t}}if(id[0]==='r'){const r=rel(+id.slice(1));return{t:r.title,a:S.artist.stage,me:1,o:r}}if(id[0]==='a'){const a=S.alb.find(x=>x.i===id);return a?{t:a.t,a:a.a}:null}const s=S.world.find(x=>x.i===id);return s?{t:s.t,a:ARTISTS[s.a].n,s}:null}
/* ---------- награды ---------- */
const awDay=(a,y)=>Math.round((Date.UTC(y,a.m,a.d)-START)/864e5)+1;
function nextAward(a){let y=dateOf(S.day).getUTCFullYear();return awDay(a,y)>=S.day?awDay(a,y):awDay(a,y+1)}
function awScore(cat){
  const Y=S.tracks.filter(t=>t.st==='out'&&S.day-t.rel<365);const bt=[...Y].sort((a,b)=>(b.tot.sp+b.tot.am)-(a.tot.sp+a.tot.am))[0];const sst=t=>clamp((Math.log10(t.tot.sp+t.tot.am+1)-4)*17,0,100);
  const P=clamp(S.pop*1.15,0,100);
  switch(cat){
    case'q':{const b=[...Y].sort((a,b)=>b.q*.6+sst(b)*.4-a.q*.6-sst(a)*.4)[0];return b?[b.q*.45+sst(b)*.35+P*.2,b.title]:null}
    case'str':return bt?[sst(bt)*.7+P*.3,bt.title]:null;
    case'alb':{const b=S.releases.filter(r=>r.type==='album'&&r.st==='out'&&S.day-r.day<365).sort((a,b)=>b.crit-a.crit)[0];return b?[b.crit*.45+clamp(Math.log10(b.units+1)*15,0,100)*.35+P*.2,b.title]:null}
    case'new':return S.day<760&&S.tot.st>1e6?[P*.8+S.hype*.35+10,S.artist.stage]:null;
    case'genre':return bt?[bt.q*.4+P*.45+S.rep*.15+6,bt.title]:null;
    case'clip':{const v=S.videos.filter(v=>v.type==='clip'&&v.st==='out'&&S.day-v.day<365).sort((a,b)=>b.v*b.q-a.v*a.q)[0];return v?[v.q*.5+clamp((Math.log10(v.v+1)-3)*18,0,100)*.5,v.title]:null}
    case'pop':return[P*.75+S.hype*.25,S.artist.stage];
    case'feat':{const b=Y.filter(t=>t.feat!=null).sort((a,b)=>b.tot.sp-a.tot.sp)[0];return b?[sst(b)*.5+b.q*.3+ARTISTS[b.feat].p*.2,b.title]:null}
    case'home':return S.pop>18?[P*.6+S.rep*.25+30,S.artist.stage]:null;
    case'live':{const n=S.concerts.filter(c=>c.st==='done'&&S.day-c.day<365);if(n.length<3)return null;const tk=n.reduce((s,c)=>s+c.sold,0),q=n.reduce((s,c)=>s+c.q,0)/n.length;return[clamp(Math.log10(tk+1)*13,0,100)*.6+q*.4,S.artist.stage]}
    case'fans':return[P*.6+S.rep*.4,S.artist.stage];
  }}
function dayAwards(){for(const a of AWARDS){const d=nextAward(a);
  if(d-S.day===14){const N=[];a.cats.forEach(([n,c])=>{const s=awScore(c);if(s&&s[0]+gauss()*5>a.r-14)N.push({c:n,k:c,w:s[1],s:s[0]})});S.noms=S.noms.filter(x=>x.a!==a.id);if(N.length){S.noms.push({a:a.id,d,N});news(a.i,`${S.artist.stage}: номинаций на ${a.n} — ${N.length}`,1);hypeUp(4+N.length*2);S.events.push({id:'nom',c:{n:a.n,N:N.map(x=>x.c+' — '+x.w),d}})}else news(a.i,`Объявлены номинанты ${a.n}. Вас в списке нет.`)}
  if(d===S.day){const m=S.noms.find(x=>x.a===a.id);if(!m){news(a.i,`Прошла церемония ${a.n}`);continue}S.noms=S.noms.filter(x=>x!==m);const res=m.N.map(n=>{const win=R()<1/(1+Math.exp(-(n.s-a.r-2)/6));const riv=pick(ARTISTS.filter(x=>x.p>80)).n;S.awards.push({a:a.id,n:a.n,c:n.c,w:n.w,d:S.day,y:dateOf(S.day).getUTCFullYear(),win});return[n.c,win,win?S.artist.stage:riv]});const w=res.filter(r=>r[1]).length;if(w){hypeUp(8+w*5);repUp(w*4);addFans(S.fans*.01*w);news('🏆',`${S.artist.stage} получает ${a.n}: ${res.filter(r=>r[1]).map(r=>r[0]).join(', ')}`,1);FX.push(['big',`Победа на ${a.n}!`])}S.events.push({id:'cer',c:{n:a.n,i:a.i,res}})}}}
/* ---------- события ---------- */
const topTrack=()=>S.tracks.filter(t=>t.st==='out').sort((a,b)=>(b.d.sp+b.d.am)-(a.d.sp+a.d.am))[0];
const scale=()=>1+Math.pow(S.fans,.62)/60;
const kM=n=>Math.max(100,Math.round(n/100)*100);
const EV={
 viral:{w:3,if:()=>topTrack(),mk:()=>{const o=S.tracks.filter(t=>t.st==='out');return{t:pick(o).id,c:kM(1500*scale())}},v:c=>({i:'🚀',h:'Трек стал вирусным',t:`«${track(c.t)?.title}» неожиданно взлетел в TikTok: под него снимают тысячи видео.`,o:[
   ['Вложиться в волну','−₴'+money0(c.c)+', максимум охвата',()=>{if(S.money<c.c)return'Денег не хватило, волна прошла сама. Небольшой прирост вы всё же получили.'+vir(c.t,1);pay(c.c,'promo','Разгон вирусного трека');vir(c.t,3);hypeUp(8);return'Волна накрыла рекомендации. Прослушивания растут!'}],
   ['Снять ответный челлендж','−15 энергии',()=>{S.energy=Math.max(0,S.energy-15);vir(c.t,2);hypeUp(5);return'Ваш челлендж подхватили блогеры.'}],
   ['Ничего не делать','Бесплатно',()=>{vir(c.t,1);return'Трек получил свою порцию внимания.'}]]})},
 featOffer:{w:2,if:()=>S.pop>6,mk:()=>{const L=ARTISTS.filter(a=>a.p<S.pop+32&&a.p>S.pop-5&&!S.feats[a.id]);const a=pick(L.length?L:ARTISTS.filter(a=>a.p<50));return{a:a.id,f:kM(a.fee*.45)}},v:c=>{const a=ARTISTS[c.a];return{i:'🤝',h:`${a.n} предлагает фит`,t:'Команда артиста послушала ваши треки и готова записаться дешевле обычного.',o:[
   ['Согласиться','−₴'+money0(c.f),()=>{if(S.money<c.f)return'Денег не хватило, договорённость сорвалась.';pay(c.f,'feat','Фит: '+a.n);S.feats[c.a]=1;hypeUp(3);return`Фит с ${a.n} доступен в студии.`}],
   ['Попросить бесплатно','Шанс 30%',()=>{if(R()<.3+eff('manager')*.2){S.feats[c.a]=1;repUp(1);return`Сработало! ${a.n} запишется без гонорара.`}S.featCd[c.a]=S.day+20;return'Там посчитали это несерьёзным.'}],['Отказаться','Без последствий',()=>'Вы вежливо отказались.']]}}},
 blogger:{w:3,if:()=>topTrack(),mk:()=>({t:topTrack().id,b:pick(['@kate.travels','@max_reacts','@danceroom','@foodhunter','@lizadaily'])}),v:c=>({i:'📸',h:'Блогер использует вашу музыку',t:`${c.b} выложил ролик под «${track(c.t)?.title}».`,o:[
   ['Поблагодарить публично','Репутация +',()=>{vir(c.t,1);repUp(2);return'Тёплый жест: подписчики блогера пришли к вам.'}],['Предложить коллаборацию','−10 энергии, больше охвата',()=>{S.energy=Math.max(0,S.energy-10);vir(c.t,1.8);S.fol.ig+=S.fol.ig*.04+50;return'Совместный ролик собрал отличные просмотры.'}],['Потребовать отчисления','Деньги сейчас, репутация −',()=>{const m=kM(700*scale());earn(m,'ads','Лицензия на трек');repUp(-4);return`Получено ₴${money0(m)}, но в комментариях недовольны.`}]]})},
 playlist:{w:2,if:()=>topTrack()&&topTrack().q>38,mk:()=>{const L=PLAYLISTS.filter(p=>p.p<=S.pop+6);return{t:topTrack().id,p:pick(L).id}},v:c=>{const p=PLAYLISTS.find(x=>x.id===c.p);return{i:'🎧',h:'Крупный плейлист',t:`Редакторы добавили «${track(c.t)?.title}» в плейлист «${p.n}».`,o:[['Рассказать подписчикам','Дольше в плейлисте',()=>{addPl(c,22);hypeUp(3);return'Фанаты поддержали: трек держится в плейлисте.'}],['Просто порадоваться','',()=>{addPl(c,12);return'Прослушивания пошли вверх.'}]]}}},
 scandal:{w:2,if:()=>S.pop>7,mk:()=>({k:pick(['Старый твит с грубой шуткой разлетелся по пабликам.','Вас обвиняют в том, что бит похож на чужой.','Фанат выложил видео, где вы отказываете в автографе.','В сети обсуждают вашу перепалку с журналистом.']),c:kM(2500*scale())}),v:c=>({i:'🔥',h:'Скандал в соцсетях',t:c.k,o:[
   ['Извиниться','Репутация почти не пострадает',()=>{repUp(-2+eff('pr')*1.5);hypeUp(2);return'Извинения приняли. История утихает.'}],['Подлить масла','Хайп ++, репутация −−',()=>{repUp(-9+eff('pr')*3);hypeUp(14);addFans(S.fans*.012);return'О вас говорят все. Не все хорошо.'}],['Нанять кризисный PR','−₴'+money0(c.c),()=>{if(S.money<c.c){repUp(-6);return'На агентство не хватило денег. Репутация пострадала.'}pay(c.c,'promo','Кризисный PR');repUp(1);return'Новость исчезла из повестки за день.'}],['Молчать','Риск',()=>{if(R()<.5){repUp(-7+eff('pr')*2);return'Молчание приняли за признание вины.'}return'Через день все забыли.'}]]})},
 beef:{w:1.5,if:()=>S.pop>10,mk:()=>({a:pick(FICT),q:track&&S.day}),v:c=>({i:'⚔️',h:'Конфликт с другим артистом',t:`${c.a} высмеял ваш последний релиз в интервью.`,o:[
   ['Записать дисс','−₴1 500, −20 энергии',()=>{pay(1500,'rec','Дисс');S.energy=Math.max(0,S.energy-20);if(R()*70<S.skill.write+15){hypeUp(18);addFans(S.fans*.03+40);return'Дисс разнёс интернет. Победа за вами!'}hypeUp(6);repUp(-6);return'Дисс вышел слабым, и вас завалили мемами.'}],['Ответить с юмором','Репутация +',()=>{repUp(3);hypeUp(4);return'Ваш ответ разошёлся на цитаты.'}],['Предложить мир','Шанс на дружбу',()=>{repUp(4);return'Конфликт исчерпан, фанаты уважают.'}]]})},
 label:{w:1.6,if:()=>!S.label&&S.pop>9&&S.releases.some(r=>r.st==='out'),mk:()=>{const L=[['Black Harbor Records',.45,.35],['Північ Music',.32,.22],['Sunset Major',.5,.5],['Warp Street',.28,.18]];const l=pick(L);return{n:l[0],cut:l[1],b:l[2],adv:kM((6000+Math.pow(S.fans,.88)*5)*rnd(.8,1.3)),d:pick([120,180,300])}},v:c=>({i:'📜',h:`${c.n} предлагает контракт`,t:`Аванс ₴${money0(c.adv)}, лейбл забирает ${Math.round(c.cut*100)}% роялти на ${c.d} дней и усиливает продвижение на ${Math.round(c.b*100)}%.`,o:[
   ['Подписать','Аванс сразу',()=>{S.label={n:c.n,cut:c.cut,boost:c.b,left:c.d,adv:c.adv};earn(c.adv,'other','Аванс лейбла '+c.n);news('📜',`${S.artist.stage} подписывает контракт с ${c.n}`,1);hypeUp(5);return'Контракт подписан.'}],['Торговаться','Шанс 45% на лучшие условия',()=>{if(R()<.45+eff('manager')*.25){S.label={n:c.n,cut:c.cut*.75,boost:c.b,left:c.d,adv:c.adv*1.3};earn(c.adv*1.3,'other','Аванс лейбла '+c.n);news('📜',`${S.artist.stage} подписывает контракт с ${c.n}`,1);return'Условия улучшены: доля лейбла ниже, аванс выше. Подписано!'}return'Лейбл отозвал предложение.'}],['Остаться независимым','Репутация +1',()=>{repUp(1);return'Все права остаются у вас.'}]]})},
 brand:{w:2,if:()=>S.pop>5,mk:()=>{const b=pick(BRANDS);return{b:b[0],i:b[1],w:b[2],p:kM((1500+Math.pow(S.fans,.86)*1.6)*rnd(.8,1.3))}},v:c=>({i:c.i,h:`${c.b} хочет рекламу`,t:`Бренд (${c.w}) предлагает съёмку в рекламном ролике за ₴${money0(c.p)}.`,o:[
   ['Сняться','−20 энергии, репутация −1',()=>{S.energy=Math.max(0,S.energy-20);earn(c.p,'brand','Съёмка для '+c.b);repUp(-1);hypeUp(2);return'Ролик вышел, гонорар на счету.'}],['Поднять цену вдвое','Шанс 35%',()=>{if(R()<.35+eff('manager')*.25){earn(c.p*2,'brand','Съёмка для '+c.b);return'Бренд согласился на двойную ставку!'}return'Бренд ушёл к другому артисту.'}],['Отказаться','Репутация +1',()=>{repUp(1);return'Фанаты ценят, что вы не продаётесь.'}]]})},
 showCancel:{w:1.3,if:()=>S.concerts.some(c=>c.st==='sell'&&c.day>S.day),mk:()=>{const c=pick(S.concerts.filter(c=>c.st==='sell'&&c.day>S.day));return{id:c.id,f:kM(c.cost*.3)}},v:c=>{const s=S.concerts.find(x=>x.id===c.id);if(!s||s.st!=='sell')return null;return{i:'🚧',h:'Концерт под угрозой',t:`${CITIES[s.city].v[s.venue].n} (${CITIES[s.city].n}): площадка сообщила о технической аварии.`,o:[
   ['Оплатить срочный ремонт','−₴'+money0(c.f),()=>{if(S.money<c.f){cancelShow(c.id,1);return'Денег не хватило, концерт отменён.'}pay(c.f,'show','Срочный ремонт площадки');s.cost+=c.f;return'Концерт состоится!'}],['Перенести на неделю','Часть билетов сдадут',()=>{let d=s.day+7;while(S.concerts.some(x=>x!==s&&x.st==='sell'&&x.day===d))d++;s.day=d;s.sold=Math.round(s.sold*.8);return'Новая дата: '+dstr(d)}],['Отменить','Возврат половины расходов',()=>{cancelShow(c.id,1);return'Концерт отменён.'}]]}}},
 charity:{w:1.1,if:()=>S.pop>8,mk:()=>({c:kM(1800*scale())}),v:c=>({i:'💛',h:'Благотворительный эфир',t:'Детская больница просит поддержать сбор.',o:[['Пожертвовать','−₴'+money0(c.c)+', репутация ++',()=>{if(S.money<c.c){repUp(1);return'Денег мало, но вы помогли репостом.'}pay(c.c,'life','Благотворительность');repUp(7);return'Сбор закрыт благодаря вам.'}],['Спеть в эфире','−15 энергии, репутация +',()=>{S.energy=Math.max(0,S.energy-15);repUp(4);addFans(S.fans*.004+5);return'Эфир посмотрели тысячи людей.'}],['Пропустить','',()=>'Вы промолчали.']]})},
 leak:{w:1,if:()=>S.tracks.some(t=>t.st!=='out'&&!t.sc),mk:()=>({t:pick(S.tracks.filter(t=>t.st!=='out'&&!t.sc)).id}),v:c=>{const t=track(c.t);if(!t||t.st==='out')return null;return{i:'💧',h:'Слив трека',t:`Демо «${t.title}» попало в сеть.`,o:[['Обернуть в хайп','Трек получит интерес до релиза',()=>{t.pre+=150+S.fans*.06;hypeUp(5);return'Все ждут официальную версию.'}],['Удалять копии','Репутация +1',()=>{repUp(1);return'Копии удалены, интрига сохранилась.'}]]}}},
 ill:{w:1,if:()=>S.day>10,mk:()=>({c:kM(900+S.pop*120)}),v:c=>({i:'🤒',h:'Пропал голос',t:'Утром вы проснулись без голоса.',o:[['Хороший врач','−₴'+money0(c.c),()=>{pay(c.c,'life','Врач');return'К вечеру всё прошло.'}],['Отлежаться','Энергия −50',()=>{S.energy=Math.max(0,S.energy-50);return'День потерян, зато бесплатно.'}]]})},
 tv:{w:1.4,if:()=>S.pop>14,mk:()=>({s:pick(['вечернее шоу','утренний эфир','популярный подкаст','музыкальное интервью'])}),v:c=>({i:'📺',h:'Приглашение в эфир',t:`Вас зовут в ${c.s}.`,o:[['Пойти и быть собой','−15 энергии',()=>{S.energy=Math.max(0,S.energy-15);repUp(3);hypeUp(6);addFans(S.fans*.01+30);return'Эфир получился живым, зрители запомнили вас.'}],['Устроить провокацию','Хайп ++, риск',()=>{hypeUp(12);const g=R()<.5;repUp(g?1:-8);return g?'Нарезки разлетелись по сети.':'Шутку не поняли.'}],['Отказаться','',()=>'Вы остались в студии.']]})},
 tourEnd:{v:c=>({i:'🌍',h:`Тур «${c.n}» завершён`,t:`Продано билетов: ${money0(c.tk)}. Заполняемость ${Math.round(c.f*100)}%. Итог: ${c.net>=0?'+':'−'}₴${money0(Math.abs(c.net))}.`,o:[['Премия команде','−5% прибыли, репутация +4',()=>{pay(Math.max(0,c.net*.05),'team','Премия за тур');repUp(4);return'Команда готова хоть завтра в новый тур.'}],['Выпустить фильм о туре','Хайп +',()=>{hypeUp(7);return'Фанаты пересматривают лучшие моменты.'}]]})},
 nom:{v:c=>({i:'🏆',h:`Вас номинировали на ${c.n}!`,t:`Церемония ${dstr(c.d,1)}.`,li:c.N,o:[['Отпраздновать с фанатами','Репутация +2',()=>{repUp(2);return'Фанаты держат кулаки.'}],['Провести кампанию','−20 энергии, хайп +',()=>{S.energy=Math.max(0,S.energy-20);S.noms.forEach(n=>n.N.forEach(x=>x.s+=3));return'Академики запомнили ваше имя. Шансы выросли.'}]]})},
 cer:{v:c=>{const w=c.res.some(r=>r[1]);return{i:c.i,h:`Церемония ${c.n}`,t:w?'Вы поднимаетесь на сцену за статуэткой!':'В этот раз без победы, но вы были в одном зале с лучшими.',li:c.res.map(r=>`${r[1]?'🏆':'▫️'} ${r[0]}: ${r[2]}`),o:w?[['Поблагодарить фанатов','Репутация +3',()=>{repUp(3);return'Зал аплодирует стоя.'}],['Дерзкая речь','Хайп +10',()=>{hypeUp(10);repUp(-2);return'Речь обсуждают неделю.'}]]:[['Поздравить победителей','Репутация +2',()=>{repUp(2);return'Достойно.'}]]}}},
 level:{v:c=>({i:'⭐',h:`Новый уровень: ${LEVELS[c.l].n}`,t:'Карьера выходит на новый этап. Открываются более крупные площадки, контракты и фиты.',o:[['Продолжить','',()=>{hypeUp(5);return''}]]})}
};
function vir(id,m){const t=track(id);if(t){t.viral+=(300+Math.pow(S.fans,.9)*.7)*m*rnd(.7,1.6);t.ugc+=40*m}return''}
function addPl(c,d){const t=track(c.t);if(t&&!t.pl.some(p=>p.id===c.p))t.pl.push({id:c.p,till:S.day+d})}
function evView(){while(S.events.length){const e=S.events[0],v=EV[e.id]&&EV[e.id].v(e.c);if(v)return v;S.events.shift()}return null}
function evPick(i){const v=evView();if(!v)return'';const o=v.o[i];if(!o)return'';S.events.shift();const r=o[2]();calcPop();return r}
function dayEvents(){
  if(R()<.23&&S.day>2){const L=Object.keys(EV).filter(k=>EV[k].w&&(S.evCd[k]||0)<=S.day&&EV[k].if());let s=L.reduce((a,k)=>a+EV[k].w,0)*R();for(const k of L){s-=EV[k].w;if(s<=0){S.evCd[k]=S.day+ri(9,18);S.events.push({id:k,c:EV[k].mk()});break}}}
}
/* ---------- уровни и цели ---------- */
function levelReq(i){const L=LEVELS[i];const r=[[`Фанаты: ${money0(L.fans)}`,S.fans,L.fans],[`Прослушивания: ${money0(L.st)}`,S.tot.st,L.st]];if(L.x)r.push([L.x[0],L.x[1](S)?1:0,1]);return r}
function checkLevel(){while(S.level<LEVELS.length-1&&levelReq(S.level+1).every(r=>r[1]>=r[2])){S.level++;S.events.push({id:'level',c:{l:S.level}});news('⭐',`${S.artist.stage}: статус «${LEVELS[S.level].n}»`,1);FX.push(['big',LEVELS[S.level].n])}}
const GOALS=[
 ['rec','Запишите первый трек',()=>S.tracks.length>0,500],['rel','Выпустите первый релиз',()=>S.releases.some(r=>r.st==='out'),1000],['tt','Опубликуйте видео в TikTok',()=>S.posts.some(p=>p.a==='tt'),500],['yt','Создайте канал на YouTube',()=>S.apps.yt,500],['tg','Откройте Telegram-канал',()=>S.apps.tg,500],
 ['f500','500 фанатов',()=>S.fans>=500,2500],['show','Отыграйте первый концерт',()=>S.tot.shows>0,3000],['st100','100 тысяч прослушиваний',()=>S.tot.st>=1e5,5000],['clip','Снимите клип',()=>S.videos.some(v=>v.type==='clip'),3000],['mon','Включите монетизацию YouTube',()=>S.yt.mon,5000],['staff','Наймите сотрудника',()=>Object.keys(S.staff).length>0,3000],['feat','Выпустите трек с фитом',()=>S.tracks.some(t=>t.feat!=null&&t.st==='out'),8000],
 ['f10k','10 тысяч фанатов',()=>S.fans>=1e4,12000],['merch','Продайте 100 единиц мерча',()=>S.tot.merch>=100,8000],['chart','Попадите в любой чарт',()=>Object.keys(S.best).length>0,15000],['album','Выпустите альбом',()=>S.releases.some(r=>r.type==='album'&&r.st==='out'),20000],['tour','Завершите тур',()=>S.tours.some(t=>t.st==='done'),40000],['f100k','100 тысяч фанатов',()=>S.fans>=1e5,60000],['gold','Золотой сертификат',()=>S.tracks.some(t=>t.cert>0),150000],['f1m','Миллион фанатов',()=>S.fans>=1e6,300000],
 ['stad','Соберите стадион (30 000+ зрителей)',()=>S.concerts.some(c=>c.st==='done'&&c.sold>=30000),500000],['award','Получите музыкальную награду',()=>S.awards.some(a=>a.win),600000],['no1','Первое место в любом чарте',()=>Object.values(S.best).some(x=>x===1),1e6],['b1','Миллиард прослушиваний',()=>S.tot.st>=1e9,3e6],['leg','Станьте легендой музыки',()=>S.level===6,1e7]];
function claim(id){const g=GOALS.find(x=>x[0]===id);if(!g||S.goals[id]||!g[2]())return no('Цель ещё не выполнена');S.goals[id]=S.day;earn(g[3],'other','Награда за цель');return ok('Награда получена: +₴'+money0(g[3]))}
/* ---------- день ---------- */
function pushHist(o){const s=x=>Object.values(x).reduce((a,b)=>a+b,0);S.hist.push({d:S.day,f:Math.round(S.fans),m:Math.round(S.money),i:Math.round(s(S.today.inc)),e:Math.round(s(S.today.exp)),s:Math.round(o.st),y:Math.round(o.yt),p:+S.pop.toFixed(1),a:['sp','am','sc'].map(k=>S.tracks.reduce((q,t)=>q+t.d[k],0)),fo:Math.round(folSum())});if(S.hist.length>365)S.hist.shift()}
const folSum=()=>Object.values(S.fol).reduce((a,b)=>a+b,0);
function nextDay(){
  if(S.events.length)return false;if(S.tw.live)twEnd();const b={f:S.fans,fo:folSum(),p:S.pop,m:S.money,r:S.rep};
  S.carry=S.today;S.day++;S.today={inc:{},exp:{}};S.day_n={};S.energy=Math.min(100,S.energy+(S.energy<20?62:75));
  for(const r of S.releases)if(r.st==='sched'&&r.day<=S.day)dropRelease(r);
  for(const v of S.videos)if(v.st==='sched'&&v.day<=S.day){openVideo(v);news('🎬',`Состоялась премьера «${v.title}»`,1)}
  dayPromos();const st=dayMusic();const y=dayYT();daySocial();dayTwitch();sellMerch(Math.pow(S.fans,.93)*.00075);dayShows();dayCosts();
  const idle=Math.max(0,S.day-S.lastRelease-30);addFans(-S.fans*(.0004+.0026*Math.min(1,idle/90)+(S.rep<25?.002:0)));
  S.hype*=1-.055*(1-eff('pr')*.3);S.rep+=(50-S.rep)*.012;
  calcPop();updateGeo(.02);dayWorld();boards();if(S.day%6===0)genOffers();dayAwards();dayEvents();checkLevel();calcPop();pushHist({st,yt:y});
  S.sum={d:S.day,fans:S.fans-b.f,fol:folSum()-b.fo,pop:S.pop-b.p,money:S.money-b.m,rep:S.rep-b.r,st,y};return true;
}
if(typeof module!=='undefined')module.exports={};
function scRepost(id){const t=track(id);if(!t.sc)return no('Трека нет на SoundCloud');if(S.day_n['rp'+id])return no('Сегодня вы уже продвигали этот трек');const e=need(0,3);if(e)return e;S.energy-=3;S.day_n['rp'+id]=1;S.act.sc=S.day;const n=Math.round(15+S.fol.sc*rnd(.05,.12));t.viral+=n;S.fol.sc+=n*.04;return ok(`Репост сообществу: +${n} прослушиваний`)}
function openChannel(k,name,about){name=(name||'').trim();if(!name)return no('Введите название');S.apps[k]=true;S[k+'Info']={n:name.slice(0,60),d:(about||'').slice(0,200)};S.fol[k]=Math.max(S.fol[k],Math.round(S.fans*(k==='tg'?.05:.08)+3));S.act[k]=S.day;return ok('Канал создан')}
const FANQ=[['Когда новый альбом?',[['Скоро, обещаю!',1,3],['Когда будет готов',2,0],['Не знаю, отстаньте',-4,1]]],['Можно фото с тобой после концерта?',[['Конечно, подходи!',3,1],['Если охрана пустит 😂',1,1],['Нет времени',-3,0]]],['Я пишу музыку, послушаешь демо?',[['Кидай, послушаю',4,0],['Дам совет: не сдавайся',2,0],['Не беру чужое',-2,0]]],['Правда, что у тебя фит с мировой звездой?',[['Скоро узнаете 👀',0,5],['Нет, это слухи',2,0],['Без комментариев',0,2]]],['Твоя песня помогла мне пережить сложный год',[['Спасибо, это лучшее, что я слышал(а)',5,1],['Держись, я рядом',4,1],['👍',0,0]]],['Почему билеты такие дорогие?',[['Подумаем над скидками',3,0],['Шоу стоит этих денег',0,1],['Не нравится — не ходи',-6,4]]],['Какой трек твой любимый?',[['Тот, что ещё не вышел',1,4],['Самый первый',2,1],['Все',1,0]]],['Поставь оценку моему каверу!',[['10/10, выложу в сторис',4,2],['Неплохо, работай над голосом',1,0],['Лучше не надо',-4,2]]]];
function fanQ(){if(!S.fq||S.fq.d!==S.day)S.fq={d:S.day,l:[0,1,2].map(i=>({q:(S.day*3+i*3+i)%FANQ.length,n:NICKS[(S.day*7+i*5)%NICKS.length],a:null}))};return S.fq.l}
function answerFan(i,j){const x=fanQ()[i];if(!x||x.a!=null)return no('Вы уже ответили');if(S.energy<2)return no('Мало энергии');const o=FANQ[x.q][1][j];S.energy-=2;x.a=j;repUp(o[1]*.4);hypeUp(o[2]*.5);if(o[1]>0)addFans(1+S.fans*.0004*o[1]);return ok(o[1]>1?'Фанат счастлив, скриншот уже гуляет по чатам':o[1]<0?'Ответ задел людей':'Ответ отправлен')}
