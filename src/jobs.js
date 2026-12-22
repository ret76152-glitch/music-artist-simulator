/* ===================== РАБОТА ===================== */
// p — оплата смены, e — энергия, rq — требования к навыкам, max — выше этой популярности спокойно работать не дадут
const JOBS={
 barista:{n:'Бариста',i:'☕',d:'Без опыта, дружная команда',p:850,e:38,rq:{},max:30},
 shop:{n:'Продавец в музыкальном магазине',i:'🎸',d:'Между покупателями можно писать тексты',p:780,e:32,rq:{},max:32,sk:'write'},
 studio:{n:'Помощник звукорежиссёра',i:'🎚️',d:'Скидка 20% на запись ваших треков',p:1050,e:36,rq:{write:28},max:45,sk:'write'},
 teacher:{n:'Преподаватель вокала',i:'🎼',d:'Тренирует и ваш голос',p:1500,e:34,rq:{vocal:42},max:55,sk:'vocal'},
 dj:{n:'Резидент бара',i:'🎧',d:'Живая публика, немного новых фанатов',p:1700,e:40,rq:{stage:32},max:50,sk:'stage',f:3},
 radio:{n:'Ведущий на радио',i:'📻',d:'Эфир приносит фанатов и репутацию',p:3300,e:36,rq:{stage:48},pop:12,max:75,sk:'stage',f:14,r:.12},
 composer:{n:'Композитор для рекламы',i:'🎹',d:'Высокая оплата за профессионализм',p:6800,e:42,rq:{write:58},max:80,sk:'write'}};
const JG=[['Стажёр',0,1],['Специалист',8,1.3],['Старший',25,1.7],['Руководитель',60,2.2]];
const jobPay=j=>Math.round(JOBS[j.id].p*JG[j.g][2]/10)*10;
const isWork=d=>{const w=dateOf(d).getUTCDay();return w>0&&w<6};
const jobDue=()=>!!S.job&&isWork(S.day)&&S.job.last!==S.day&&S.job.off!==S.day;
const jobLack=id=>{const J=JOBS[id],r=Object.entries(J.rq).filter(([k,v])=>S.skill[k]<v).map(([k,v])=>`${TRAIN[k][0]} ${v}`);if(J.pop&&S.pop<J.pop)r.push('популярность '+J.pop);return r};
function jobTake(id){const J=JOBS[id];if(!J)return no('Вакансия закрыта');if(S.job)return no('Сначала увольтесь с текущей работы');if((S.jobs.cd[id]||0)>S.day)return no('Сюда можно вернуться '+dstr(S.jobs.cd[id]));const l=jobLack(id);if(l.length)return no('Нужно: '+l.join(', '));if(S.pop>J.max)return no('Вас слишком хорошо знают для этой работы');
  S.job={id,g:0,x:0,miss:0,since:S.day,last:0,off:S.day,offN:0};return ok(`Вы приняты: ${J.n}. Первая смена в ближайший будний день`)}
function jobQuit(){if(!S.job)return no('Вы нигде не работаете');S.jobs.cd[S.job.id]=S.day+14;S.job=null;return ok('Вы уволились')}
function jobShift(auto){
  const j=S.job;if(!j)return no('Сначала устройтесь на работу');if(j.last===S.day)return no('Сегодня смена уже отработана');if(!isWork(S.day))return no('Сегодня выходной');if(j.off===S.day)return no('Сегодня вы не на смене');
  const J=JOBS[j.id];if(S.energy<J.e)return no(`Мало энергии: нужно ${J.e}, есть ${Math.round(S.energy)}`);
  S.energy-=J.e;j.last=S.day;j.x++;S.jobs.n++;const p=Math.round(jobPay(j)*rnd(.95,1.12));S.jobs.earn+=p;earn(p,'job','Смена: '+J.n);
  if(J.sk)S.skill[J.sk]=Math.min(100,S.skill[J.sk]+.18*(1-S.skill[J.sk]/110));if(J.f)addFans(J.f*rnd(.6,1.4)*(1+j.g*.4));if(J.r)repUp(J.r);
  let m=`Смена закончена: +₴${money0(p)}`;if(JG[j.g+1]&&j.x>=JG[j.g+1][1]){j.g++;m=`Повышение: ${JG[j.g][0].toLowerCase()}! Ставка ₴${money0(jobPay(j))}`;FX.push(['good',m])}
  if(!auto&&R()<.16)S.events.push({id:'jobEv',c:{k:ri(0,2),b:Math.round(p*rnd(.3,.7))}});return ok(m)}
function jobOff(){const j=S.job;if(!jobDue())return no('Сегодня отгул не нужен');if((j.offN||0)>S.day)return no('Следующий отгул доступен '+dstr(j.offN));j.off=S.day;j.offN=S.day+10;return ok('Отгул согласован')}
// вызывается в конце каждого дня: автосмена, прогулы, увольнение
function jobDayEnd(){
  if(!S.job)return;const j=S.job,J=JOBS[j.id];if(jobDue()&&S.jobs.auto&&jobShift(true).ok){}
  if(jobDue()){j.miss++;if(j.miss>=3){news('📦',`${S.artist.stage} теряет работу: ${J.n}. Причина — прогулы`,1);FX.push(['bad','Вас уволили за прогулы: '+J.n]);S.jobs.cd[j.id]=S.day+30;S.job=null;return}FX.push(['bad',`Прогул на работе: ${j.miss} из 3`])}
  else if(j.x&&j.x%10===0&&j.last===S.day&&j.miss)j.miss--;
  if(S.pop>J.max){news('⭐',`${S.artist.stage} уходит с работы: фанаты не дают прохода`,1);FX.push(['good','Вы стали слишком известны для работы: '+J.n]);S.job=null}}
/* разовые заказы: три новых каждый день */
const GIGS=[
 {n:'Развезти заказы курьером',i:'🛵',p:1000,e:36,max:30},{n:'Раздать флаеры',i:'📄',p:520,e:20,max:22},{n:'Грузчик на чужом концерте',i:'📦',p:1250,e:44,max:28},{n:'Массовка в сериале',i:'🎬',p:900,e:30,max:40},
 {n:'Спеть на свадьбе',i:'💒',p:2300,e:38,sk:'vocal',lv:30,max:60},{n:'Бэк-вокал для чужого альбома',i:'🎙️',p:2900,e:32,sk:'vocal',lv:42,max:70},{n:'Написать поздравительную песню',i:'🎂',p:1500,e:24,sk:'write',lv:26,max:60},{n:'Текст для другого артиста',i:'✍️',p:4200,e:34,sk:'write',lv:46},{n:'Уличный концерт',i:'🎩',p:700,e:26,sk:'stage',lv:18,max:35,f:6},{n:'Ведущий мероприятия',i:'🎤',p:3100,e:36,sk:'stage',lv:40},
 {n:'Корпоратив крупной компании',i:'🥂',p:5000,e:42,min:16,k:7},{n:'Закрытая вечеринка',i:'💎',p:9000,e:40,min:28,k:11}];
function gigList(){if(S.gigs.d!==S.day){const L=GIGS.map((g,i)=>i).filter(i=>{const g=GIGS[i];return!(g.max&&S.pop>g.max)&&!(g.min&&S.pop<g.min)}),l=[],ez=L.filter(i=>!GIGS[i].sk||S.skill[GIGS[i].sk]>=GIGS[i].lv);if(ez.length){const i=pick(ez);l.push(i);L.splice(L.indexOf(i),1)}while(l.length<3&&L.length)l.push(L.splice(ri(0,L.length-1),1)[0]);S.gigs={d:S.day,l:l.map(i=>{const g=GIGS[i];return{g:i,p:Math.round((g.p*(g.sk?.7+S.skill[g.sk]/90:1)+(g.k?Math.pow(S.fans,.68)*g.k:0))*rnd(.85,1.25)/10)*10,x:0}})}}return S.gigs.l}
function gigDo(i){const o=gigList()[i];if(!o||o.x)return no('Заказ уже выполнен');const g=GIGS[o.g];if(g.sk&&S.skill[g.sk]<g.lv)return no(`Нужен навык «${TRAIN[g.sk][0]}» от ${g.lv}`);if(S.energy<g.e)return no(`Мало энергии: нужно ${g.e}, есть ${Math.round(S.energy)}`);
  S.energy-=g.e;o.x=1;S.jobs.n++;S.jobs.earn+=o.p;earn(o.p,'job',g.n);if(g.sk)S.skill[g.sk]=Math.min(100,S.skill[g.sk]+.35*(1-S.skill[g.sk]/110));if(g.f)addFans(g.f*rnd(.7,1.6));return ok(`${g.n}: +₴${money0(o.p)}`)}
EV.jobEv={v:c=>[
 {i:'🤳',h:'Вас узнали на работе',t:'Посетитель слышал ваш трек и просит селфи.',o:[['Сфотографироваться','Несколько новых фанатов',()=>{addFans(4+S.fans*.002);repUp(1);return'Фото уже в сторис.'}],['Включить свой трек в зале','Риск разозлить начальника',()=>{if(R()<.6){addFans(10+S.fans*.004);hypeUp(2);return'Залу понравилось, спрашивают название.'}if(S.job)S.job.miss++;return'Начальник недоволен: записан как прогул.'}]]},
 {i:'💰',h:'Щедрый клиент',t:'Вам оставили чаевые сверх смены.',o:[['Забрать себе','+₴'+money0(c.b),()=>{earn(c.b,'job','Чаевые');return'Приятный бонус.'}],['Разделить с коллегами','Половина суммы, репутация +2',()=>{earn(c.b/2,'job','Чаевые');repUp(2);return'Коллеги придут на ваш концерт.'}]]},
 {i:'😤',h:'Сложная смена',t:'Коллега заболел, просят подменить ещё на пару часов.',o:[['Помочь','−15 энергии, +₴'+money0(c.b),()=>{S.energy=Math.max(0,S.energy-15);earn(c.b,'job','Сверхурочные');if(S.job)S.job.miss=Math.max(0,S.job.miss-1);return'Начальник это запомнил: один прогул списан.'}],['Отказаться','Без последствий',()=>'Вы ушли вовремя.']]}][c.k]};
GOALS.splice(4,0,['job','Отработайте 5 смен или заказов',()=>S.jobs.n>=5,1500]);
function workV(){const j=S.job,J=j&&JOBS[j.id],nx=j&&JG[j.g+1],L=gigList();
 return `<div class="grid g2"><section class="card"><h2>Постоянная работа</h2>${j?`<div class="row"><span style="font-size:32px">${J.i}</span><div class="g"><b>${J.n}</b><div class="sm mut">${JG[j.g][0]} · ₴${money0(jobPay(j))} за смену · пн–пт</div></div></div><div class="stats s2 mt">${stat('Отработано смен',j.x)}${stat('Прогулы',j.miss+' из 3')}</div>${nx?`<div class="sb xs mut mt"><span>До повышения: ${nx[0].toLowerCase()}</span><b>${j.x}/${nx[1]}</b></div><div class="pb mt6"><i style="width:${Math.min(100,j.x/nx[1]*100)}%"></i></div>`:''}<div class="btns mt">${jobDue()?act('shift','','Выйти на смену · '+J.e+'⚡','pri')+act('jobOff','','Взять отгул','gh'):`<span class="tag ${j.last===S.day?'g':''}">${j.last===S.day?'Смена отработана':isWork(S.day)?'Сегодня свободно':'Выходной'}</span>`}</div><div class="row mt"><div class="g"><b class="sm">Ходить автоматически</b><div class="xs mut">Смена засчитается в конце дня, если хватит энергии</div></div><button class="sw ${S.jobs.auto?'on':''}" role="switch" aria-checked="${!!S.jobs.auto}" aria-label="Ходить автоматически" data-a="jobAuto"></button></div><div class="mt">${act('jobQuit','','Уволиться','s red')}</div>`:`<p class="mut">Стабильный доход с понедельника по пятницу. За опыт повышают, за три прогула увольняют.</p>`}</section>
 <section class="card"><h2>Заказы на сегодня</h2><div class="list">${L.map((o,i)=>{const g=GIGS[o.g],lk=g.sk&&S.skill[g.sk]<g.lv;return `<div class="row"><span style="font-size:24px">${g.i}</span><div class="g"><b class="sm">${g.n}</b><div class="xs mut">${g.e}⚡${g.sk?` · ${TRAIN[g.sk][0].toLowerCase()} от ${g.lv}`:''}</div></div>${o.x?'<span class="tag g">Готово</span>':`<button class="btn s ${lk?'gh':'pri'}" data-a="gig" data-v="${i}" ${lk?'disabled':''}>₴${fmt(o.p)}</button>`}</div>`}).join('')}</div><p class="sm mut mt">Завтра появятся новые. Всего заработано: ₴${fmt(S.jobs.earn)}</p></section></div>
 <section class="card"><h2>Вакансии</h2><div class="list">${Object.entries(JOBS).map(([k,o])=>{const l=jobLack(k),me=j&&j.id===k,big=S.pop>o.max;return `<div class="row"><span style="font-size:26px">${o.i}</span><div class="g"><b>${o.n}</b><div class="xs mut">${o.d}</div><div class="xs mut">₴${money0(o.p)} за смену · ${o.e}⚡${l.length?' · нужно: '+l.join(', '):''}</div></div>${me?'<span class="tag g">Работаете</span>':`<button class="btn s" data-a="jobTake" data-v="${k}" ${j||l.length||big?'disabled':''}>${big?'Вы звезда':'Устроиться'}</button>`}</div>`}).join('')}</div></section>`}
Object.assign(A,{jobTake(v){done(jobTake(v))},shift(){const r=done(jobShift());if(r.ok&&S.events.length)showEvent()},jobOff(){done(jobOff())},gig(v){done(gigDo(+v))},jobAuto(){S.jobs.auto=!S.jobs.auto;autosave();render()},jobQuit(){ask('Уволиться?','Вернуться на это место можно будет через 14 дней.','jobQuit2','','Уволиться')},jobQuit2(){modal('');done(jobQuit())}});
