/* ===================== DATA ===================== */
const START = Date.UTC(2021, 0, 1);
// wealth = уровень цен, mix = доля мирового рынка, grp = языковая группа
const COUNTRIES = {
  UA:{n:'Украина',f:'🇺🇦',w:1,mix:.035,g:'cis'}, RU:{n:'Россия',f:'🇷🇺',w:1.3,mix:.1,g:'cis'},
  BY:{n:'Беларусь',f:'🇧🇾',w:.9,mix:.012,g:'cis'}, KZ:{n:'Казахстан',f:'🇰🇿',w:1.1,mix:.02,g:'cis'},
  PL:{n:'Польша',f:'🇵🇱',w:1.8,mix:.04,g:'eu'}, DE:{n:'Германия',f:'🇩🇪',w:2.8,mix:.08,g:'eu'},
  FR:{n:'Франция',f:'🇫🇷',w:2.7,mix:.07,g:'eu'}, GB:{n:'Великобритания',f:'🇬🇧',w:3.1,mix:.09,g:'en'},
  US:{n:'США',f:'🇺🇸',w:3.6,mix:.25,g:'en'}, CA:{n:'Канада',f:'🇨🇦',w:3.1,mix:.045,g:'en'},
  IT:{n:'Италия',f:'🇮🇹',w:2.4,mix:.045,g:'eu'}, ES:{n:'Испания',f:'🇪🇸',w:2.3,mix:.045,g:'eu'},
  NL:{n:'Нидерланды',f:'🇳🇱',w:2.9,mix:.025,g:'eu'}, TR:{n:'Турция',f:'🇹🇷',w:1.3,mix:.04,g:'as'},
  JP:{n:'Япония',f:'🇯🇵',w:2.8,mix:.05,g:'as'}, BR:{n:'Бразилия',f:'🇧🇷',w:1.4,mix:.06,g:'as'},
  AU:{n:'Австралия',f:'🇦🇺',w:3,mix:.028,g:'en'}
};
const HOMETOWN = {UA:'Киев',RU:'Москва',BY:'Минск',KZ:'Алматы',PL:'Варшава',DE:'Берлин',FR:'Париж',GB:'Лондон',US:'Нью-Йорк',CA:'Торонто',IT:'Милан',ES:'Мадрид',NL:'Амстердам',TR:'Стамбул',JP:'Токио',BR:'Сан-Паулу',AU:'Сидней'};
// город, страна, доля фанатов страны, площадки [название, вместимость (примерная)]
const CITIES = [
 ['Киев','UA',.34,[['Клуб на Подоле',150],['Caribbean Club',700],['Atlas',1800],['Дворец «Украина»',3700],['Дворец спорта',10000],['НСК «Олимпийский»',70000]]],
 ['Львов','UA',.14,[['Подвал на Рынке',120],['!FESTrepublic',1500],['Арена Львов',34900]]],
 ['Одесса','UA',.13,[['Бар у моря',150],['Дворец спорта',5000],['Стадион «Черноморец»',34000]]],
 ['Харьков','UA',.13,[['Арт-подвал',130],['Дворец спорта',4000],['Стадион «Металлист»',40000]]],
 ['Днепр','UA',.11,[['Лофт-клуб',140],['Дворец спорта «Шинник»',4000],['Днепр-Арена',31000]]],
 ['Москва','RU',.24,[['Клуб на Бауманской',200],['Клуб 1200',1200],['Adrenaline Stadium',8000],['ЦСКА Арена',13000],['Лужники',81000]]],
 ['Санкт-Петербург','RU',.14,[['Бар на Рубинштейна',150],['A2 Green Concert',5000],['Ледовый дворец',12300],['Газпром Арена',68000]]],
 ['Казань','RU',.05,[['Клуб у Кремля',200],['Татнефть Арена',10000],['Ак Барс Арена',45000]]],
 ['Минск','BY',.5,[['Клуб на Октябрьской',150],['Prime Hall',2500],['Минск-Арена',15000],['Стадион «Динамо»',22000]]],
 ['Алматы','KZ',.35,[['Клуб на Абая',150],['Дворец Республики',2500],['Almaty Arena',12000]]],
 ['Варшава','PL',.22,[['Клуб на Праге',200],['Progresja',2500],['Torwar',6500],['PGE Narodowy',72000]]],
 ['Краков','PL',.12,[['Клуб Казимеж',200],['Studio',1500],['Tauron Arena',18000]]],
 ['Берлин','DE',.16,[['Клуб в Кройцберге',300],['Columbiahalle',3500],['Uber Arena',17000],['Olympiastadion',74000]]],
 ['Гамбург','DE',.1,[['Клуб на Репербане',250],['Barclays Arena',16000],['Volksparkstadion',57000]]],
 ['Париж','FR',.26,[['La Boule Noire',250],['L’Olympia',2000],['Accor Arena',20000],['Stade de France',80000]]],
 ['Лондон','GB',.28,[['Клуб в Кэмдене',300],['O2 Academy Brixton',4900],['The O2 Arena',20000],['Wembley Stadium',90000]]],
 ['Манчестер','GB',.1,[['Клуб Northern Quarter',250],['Co-op Live',23500],['Etihad Stadium',60000]]],
 ['Нью-Йорк','US',.11,[['Bowery Ballroom',575],['Terminal 5',3000],['Madison Square Garden',20000],['MetLife Stadium',82000]]],
 ['Лос-Анджелес','US',.1,[['Troubadour',500],['The Wiltern',1850],['Crypto.com Arena',20000],['SoFi Stadium',70000]]],
 ['Лас-Вегас','US',.05,[['Клуб на Стрипе',800],['Sphere',18000],['Allegiant Stadium',65000]]],
 ['Майами','US',.05,[['Клуб в Винвуде',600],['Kaseya Center',19000],['Hard Rock Stadium',65000]]],
 ['Торонто','CA',.3,[['Danforth Music Hall',1400],['Scotiabank Arena',19800],['Rogers Centre',50000]]],
 ['Милан','IT',.18,[['Клуб Навильи',300],['Unipol Forum',12000],['San Siro',75000]]],
 ['Мадрид','ES',.2,[['Sala But',900],['Movistar Arena',17000],['Santiago Bernabéu',80000]]],
 ['Амстердам','NL',.35,[['Paradiso',1500],['Ziggo Dome',17000],['Johan Cruijff ArenA',68000]]],
 ['Стамбул','TR',.3,[['Клуб в Бейоглу',300],['Volkswagen Arena',5800],['Rams Park',52000]]],
 ['Токио','JP',.3,[['Клуб в Сибуе',300],['Nippon Budokan',14000],['Tokyo Dome',55000]]],
 ['Сан-Паулу','BR',.18,[['Клуб на Аугуста',400],['Espaço Unimed',8000],['Allianz Parque',48000]]],
 ['Сидней','AU',.3,[['Metro Theatre',1200],['Qudos Bank Arena',21000],['Accor Stadium',83000]]]
].map((c,i)=>({id:i,n:c[0],c:c[1],s:c[2],v:c[3].map((v,j)=>({id:j,n:v[0],cap:v[1]}))}));

const GENRES = {rap:'Рэп',trap:'Трэп',drill:'Дрилл',pop:'Поп',hiphop:'Хип-хоп',rnb:'R&B',electro:'Электронная музыка',poprock:'Поп-рок',alt:'Альтернатива',phonk:'Фонк'};
const NEAR = {rap:'trap hiphop drill',trap:'rap drill hiphop phonk',drill:'rap trap',pop:'rnb electro poprock',hiphop:'rap rnb trap',rnb:'pop hiphop',electro:'pop phonk',poprock:'pop alt',alt:'poprock',phonk:'electro trap'};
const MOODS = {party:['🎉','Вечеринка'],sad:['💔','Грусть'],love:['❤️','Любовь'],aggr:['🔥','Агрессия'],chill:['🌙','Чилл'],motiv:['🚀','Мотивация'],nost:['📼','Ностальгия'],dark:['🖤','Мрак']};
const STUDIOS = [
 {n:'Домашняя запись',d:'Микрофон, шкаф и мечта',c:400,q:8},{n:'Районная студия',d:'Звукорежиссёр Витя и нормальный конденсатор',c:5000,q:18},
 {n:'Профессиональная студия',d:'Акустика, аналоговый тракт',c:32000,q:29},{n:'Премиум-студия',d:'Сведение и мастеринг топ-инженеров',c:170000,q:38},
 {n:'Легендарная студия в Лос-Анджелесе',d:'Здесь записывали мировые хиты',c:950000,q:45}];
const PRODUCERS = [
 {n:'Сам себе продюсер',c:0,q:0,g:'',e:'🎧'},{n:'Битмейкер из сети',c:1800,q:5,g:'trap phonk drill',e:'💻'},
 {n:'KYRYLO WAVE',c:14000,q:10,g:'pop electro rnb',e:'🌊'},{n:'808 Danylo',c:18000,q:11,g:'rap trap drill hiphop',e:'🥁'},
 {n:'Mira Sound',c:60000,q:15,g:'poprock alt pop',e:'🎸'},{n:'NOCTURN',c:140000,q:19,g:'phonk electro trap',e:'🌌'},
 {n:'Goldhand',c:480000,q:24,g:'rap hiphop rnb trap',e:'🏆'},{n:'Max Aurora',c:1900000,q:29,g:'pop rnb electro poprock',e:'👑'}];
const COVERS = [
 {k:'grad',n:'Градиент',c:0,b:0},{k:'type',n:'Типографика',c:0,b:0},{k:'sun',n:'Закат',c:1500,b:2},{k:'waves',n:'Волны',c:1500,b:2},
 {k:'city',n:'Ночной город',c:8000,b:4},{k:'eye',n:'Сюрреализм',c:12000,b:5},{k:'chrome',n:'Хром Y2K',c:35000,b:7},{k:'gold',n:'Премиум-арт',c:120000,b:10}];
const CLIPS = [
 {n:'Съёмка на телефон',c:2500,q:22},{n:'Инди-клип',c:45000,q:42},{n:'Профессиональный клип',c:350000,q:62},{n:'Блокбастер',c:2600000,q:80},{n:'Голливудский продакшн',c:14000000,q:94}];
// имя, популярность, жанр, регион
const ARTISTS = [
 ['Скалли Милано',64,'trap','ru'],['MAYOT',66,'trap','ru'],['OG Buda',67,'rap','ru'],['FRIENDLY THUG 52 NGG',65,'drill','ru'],['Моргенштерн',70,'trap','ru'],['Элджей',63,'hiphop','ru'],['MACAN',74,'rap','ru'],['Miyagi',75,'hiphop','ru'],['Big Baby Tape',69,'trap','ru'],['PHARAOH',66,'alt','ru'],['Баста',72,'hiphop','ru'],['FACE',58,'rap','ru'],['Oxxxymiron',66,'rap','ru'],['Монеточка',56,'pop','ru'],['INSTASAMKA',68,'pop','ru'],['ANNA ASTI',74,'pop','ru'],['Татьяна Куртукова',62,'pop','ru'],['Скриптонит',69,'hiphop','ru'],['Zivert',66,'pop','ru'],['Kizaru',66,'trap','ru'],['Jony',68,'rnb','ru'],['Xcho',68,'rap','ru'],['Icegergert',61,'rap','ru'],['Земфира',62,'poprock','ru'],
 ['KALUSH',58,'hiphop','ua'],['Артём Пивоваров',57,'pop','ua'],['DOROFEEVA',55,'pop','ua'],['KOLA',52,'pop','ua'],['Jerry Heil',56,'pop','ua'],['alyona alyona',54,'rap','ua'],['Океан Эльзы',62,'poprock','ua'],['MONATIK',56,'pop','ua'],['YAKTAK',50,'pop','ua'],['Wellboy',46,'pop','ua'],['SKOFKA',53,'hiphop','ua'],['SHUMEI',49,'rnb','ua'],['Klavdia Petrivna',54,'pop','ua'],['LATEXFAUNA',44,'alt','ua'],['БЕЗ ОБМЕЖЕНЬ',48,'poprock','ua'],['MAX BARSKIH',58,'pop','ua'],['ONUKA',45,'electro','ua'],['The Hardkiss',51,'alt','ua'],
 ['Billie Eilish',95,'alt','in'],['Drake',97,'hiphop','in'],['Travis Scott',94,'trap','in'],['The Weeknd',98,'rnb','in'],['Kendrick Lamar',95,'rap','in'],['Kanye West',93,'hiphop','in'],['Playboi Carti',89,'trap','in'],['Central Cee',85,'drill','in'],['21 Savage',89,'trap','in'],['Taylor Swift',99,'pop','in'],['Bad Bunny',97,'trap','in'],['Bruno Mars',97,'pop','in'],['Dua Lipa',92,'pop','in'],['SZA',92,'rnb','in'],['Post Malone',91,'poprock','in'],['Sabrina Carpenter',93,'pop','in'],['Ariana Grande',94,'pop','in'],['Ed Sheeran',93,'pop','in'],['Rihanna',93,'rnb','in'],['Future',88,'trap','in'],['Metro Boomin',87,'trap','in'],['Coldplay',92,'poprock','in'],['Lana Del Rey',90,'alt','in'],['Doja Cat',88,'pop','in'],['Tyler, The Creator',89,'hiphop','in'],['Don Toliver',85,'rnb','in'],['Stromae',76,'electro','in'],['Kordhell',72,'phonk','in'],['Calvin Harris',87,'electro','in'],['David Guetta',89,'electro','in'],['Arctic Monkeys',90,'alt','in'],['Imagine Dragons',89,'poprock','in'],['Lil Baby',84,'trap','in'],['Stray Kids',84,'pop','in'],['Rosalía',86,'pop','in'],['Peso Pluma',85,'pop','in'],['Olivia Rodrigo',91,'poprock','in'],['Chappell Roan',88,'pop','in']
].map((a,i)=>({id:i,n:a[0],p:a[1],g:a[2],r:a[3],fee:Math.round(8000*10**((a[1]-32)/20.5)/1000)*1000,L:Math.round(1300*10**(a[1]/20))}));
const W1={ru:['Ночь','Пепел','Город','Дождь','Огни','Без тебя','Лето','Зеркала','Космос','Магнит','Тени','Берег','Звонок','Неон','Высота','Сны','Искры','Мимо','Океан','Февраль','Скорость','Корона','Туман','Рассвет'],
 ua:['Небо','Весна','Дім','Мрія','Світло','Поруч','Зорі','Вітер','Серце','Дотик','Ранок','Хвилі','Шлях','Літо','Тиша','Море','Вогонь','Тінь','Крила','Сонце'],
 in:['Midnight','Gravity','Fever','Paradise','Echo','Velvet','Runaway','Afterglow','Diamonds','Ghost','Summer','Horizon','Mirror','Lonely','Electric','Wasted','Stardust','Karma','Heaven','Violet','Overdrive','Bloodline','Honey','Satellite','Tokyo','Champagne']};
const W2={ru:['','','',' 2.0',' навсегда',' внутри',' (Outro)',' не спит',' на двоих'],ua:['','','',' в мені',' навколо',' (Live)',' для двох'],in:['','','',' Love',' Nights',' (Interlude)',' Drive',' Season',' Again',' Forever']};
const FICT=['Nova Hale','Rico Vandal','Luma','The Paper Tigers','Ashen Kid','Mila Fontaine','K-Rush','Ocean Drive 84','Yung Meridian','Sable','Juno West','The Velvet Riot','DJ Halcyon','Tessa Blume','Lowkey Saint','Neon Prophet','Marlo Gray','Ivy Monroe','Duke Santana','Solar Youth'];
const STAFF = {
 manager:{n:'Менеджер',i:'💼',d:'Больше согласий на фиты и рекламных контрактов, выше гонорары',t:[['Соседский предприниматель',900,.35],['Олег Громов',6500,.65],['Victoria Stern',52000,1]]},
 producer:{n:'Продюсер',i:'🎛️',d:'Повышает качество записи и оценивает хитовый потенциал треков',t:[['Студент-звукарь',800,.35],['Артур Бит',7000,.65],['Dr. Loud',60000,1]]},
 pr:{n:'PR-агент',i:'📣',d:'Медленнее падает хайп, мягче скандалы, выше шанс попасть в редакторские плейлисты',t:[['Стажёр PR',700,.35],['Марина Лайт',6000,.65],['Blackstone PR',48000,1]]},
 smm:{n:'SMM-специалист',i:'📱',d:'Больше охватов и вирусных видео, ежедневный прирост подписчиков',t:[['Подруга с Reels',600,.35],['Дима Тренд',5000,.65],['VIRAL Agency',42000,1]]},
 director:{n:'Концертный директор',i:'🎪',d:'Дешевле площадки, выше качество шоу, меньше накладок',t:[['Промоутер-новичок',900,.35],['Игорь Сцена',7500,.65],['Global Tour Co.',65000,1]]},
 guard:{n:'Охрана',i:'🛡️',d:'Защищает от инцидентов на концертах и в жизни',t:[['Друг из качалки',500,.35],['ЧОП «Щит»',4000,.65],['Elite Security',30000,1]]}
};
const LEVELS = [
 {n:'Начинающий артист',fans:0,st:0},{n:'Локальная известность',fans:1000,st:2e4},{n:'Популярный исполнитель',fans:25000,st:1e6},{n:'Национальная звезда',fans:3e5,st:3e7},
 {n:'Международная звезда',fans:3e6,st:5e8},{n:'Мировая суперзвезда',fans:2.5e7,st:5e9,x:['Место в топ-10 Spotify Global или Billboard',s=>Math.min(best('spg'),best('hot'),best('b200'))<=10]},
 {n:'Легенда музыки',fans:1e8,st:3e10,x:['3 крупные награды',s=>s.awards.filter(a=>a.win).length>=3]}];
const MERCH = {tee:{n:'Футболка',i:'👕',c:220,p:650,k:1},hoodie:{n:'Худи',i:'🧥',c:620,p:1700,k:.55},cap:{n:'Кепка',i:'🧢',c:170,p:520,k:.6},poster:{n:'Постер',i:'🖼️',c:45,p:200,k:.7},vinyl:{n:'Винил',i:'💿',c:520,p:1500,k:.4},box:{n:'Фан-бокс',i:'📦',c:1300,p:3900,k:.18}};
const BRANDS=[['VOLT Energy','⚡','энергетик'],['Krossy','👟','кроссовки'],['Pixelon','📱','смартфоны'],['Bubble&Co','🥤','газировка'],['UrbanFit','🧢','одежда'],['MonoCard Pro','💳','финтех'],['SoundPeak','🎧','наушники'],['Gamezone','🎮','игры'],['Aurum','⌚','часы'],['Velar Motors','🚗','автомобили'],['Noir Parfum','🧴','парфюм'],['BurgerLab','🍔','фастфуд']];
const PROMOS={target:{n:'Таргет в Instagram',i:'🎯',k:1,d:7},blog:{n:'Блогеры TikTok',i:'🕺',k:1.15,d:4,tt:1},lists:{n:'Независимые плейлисты',i:'🎶',k:1.05,d:10},radio:{n:'Радиоротация',i:'📻',k:.95,d:14,min:15},bill:{n:'Билборды в городах',i:'🏙️',k:.75,d:10,min:25,hype:1}};
const PROD=[{n:'Минимум',c:12,q:28},{n:'Стандарт',c:45,q:52},{n:'Премиум',c:115,q:74},{n:'Мега-шоу',c:260,q:94}];
const PLAYLISTS=[
 {id:'freshua',n:'Свежая волна',r:4000,q:45,p:0,ap:0},{id:'indie',n:'Новые имена',r:9000,q:50,p:4,ap:0},{id:'mood',n:'Под настроение',r:30000,q:55,p:12,ap:0},{id:'hits',n:'Главные хиты недели',r:120000,q:62,p:24,ap:0},{id:'viral',n:'Viral Radar',r:260000,q:66,p:34,ap:0},{id:'global',n:'Today’s Biggest Hits',r:2200000,q:74,p:52,ap:0},
 {id:'apnew',n:'Новая музыка: ежедневно',r:6000,q:48,p:2,ap:1},{id:'apnext',n:'Up Next: открытие месяца',r:60000,q:60,p:16,ap:1},{id:'aplist',n:'A-List',r:900000,q:72,p:45,ap:1}];
const CHARTS={spg:{n:'Spotify Global',s:'Топ-50 дня, мир',N:50,wk:0},spua:{n:'Spotify Ukraine',s:'Топ-50 дня, Украина',N:50,wk:0},spru:{n:'Spotify Russia',s:'Топ-50 дня, Россия',N:50,wk:0},apple:{n:'Apple Music Charts',s:'Топ-100 дня, мир',N:100,wk:0},hot:{n:'Billboard Hot 100',s:'Песни недели, США',N:100,wk:1},b200:{n:'Billboard 200',s:'Альбомы недели, США',N:200,wk:1}};
const AWARDS=[
 {id:'grammy',n:'Grammy',i:'🎺',m:1,d:5,r:88,cats:[['Запись года','q'],['Альбом года','alb'],['Песня года','q'],['Лучший новый артист','new'],['Лучшее жанровое исполнение','genre']]},
 {id:'vma',n:'MTV Music Awards',i:'🚀',m:8,d:7,r:80,cats:[['Видео года','clip'],['Артист года','pop'],['Песня года','str'],['Прорыв года','new'],['Лучшая коллаборация','feat']]},
 {id:'ema',n:'MTV EMA',i:'🌍',m:10,d:10,r:74,cats:[['Лучшая песня','str'],['Лучший артист страны','home'],['Лучший концертный артист','live'],['Самые преданные фанаты','fans']]},
 {id:'bma',n:'Billboard Music Awards',i:'🏅',m:11,d:12,r:84,cats:[['Лучший артист','pop'],['Топ-песня Hot 100','str'],['Топ-альбом Billboard 200','alb'],['Топ-гастролёр','live']]}];
const NICKS=['mad_lena','kr1stal','dimasik07','nochnoy.ezh','sofi_wave','vova.beats','anya.moon','trueheads','kotik_808','m4rkus','lil.kasha','zhenya_ok','alina.v','bassboi','oleg_na_basu','no_sleep_kate','ruslan.fm','mila.mp3','pavuk','d1ana'];
const COM_G=['Это на репите уже третий день 🔥','Как же это качает','Мурашки 😭','Лучший артист этого года, спорить не буду','Когда концерт в моём городе??','Я тут до миллиона, запомните','Мама спросила, кто это поёт 😂','Припев не выходит из головы','Дождались!!','Ну это хит, что сказать','Голос нереальный ❤️','Звук космос','Ставлю на звонок'];
const COM_B=['Раньше было лучше','Сведение хромает…','Не моё, но респект за старания','Скучновато, ждал большего','Ну такое','Скип','Опять то же самое'];
const COM_N=['Где новый трек?','Красиво 😍','Привет из Одессы!','Сделай трек с MACAN','Ого, как ты вырос','Лайк не глядя','Поздравь меня с др 🥳','Образ огонь','Скинь минус','Жду альбом 🙏'];
