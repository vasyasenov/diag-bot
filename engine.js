// Разговор бота. Все цены, наличие, ссылки и совместимость берутся только из catalog.js.
import {ITEMS,SITE,TAKEN} from './catalog.js';
export const STALE_HOURS=24;
const many=new Set(ITEMS.map(i=>i.id).filter((x,n,a)=>!x||a.indexOf(x)!==n));
export const key=i=>many.has(i.id)?i.u:i.id; // без артикула или с повторным артикулом: по адресу карточки
export const byId=k=>ITEMS.find(i=>key(i)===k);
export const url=i=>SITE+i.u;
export const rub=n=>String(n).replace(/\B(?=(\d{3})+$)/g,'\u00a0')+'\u00a0₽';
const norm=s=>s.toLowerCase().replace(/ё/g,'е').replace(/[«»"“”(),!?;:]/g,' ').replace(/\s+/g,' ').trim();
const code=s=>s.toUpperCase().replace(/[^A-Z0-9]/g,'');

const BRANDS=[['volvo',/volvo|вольво/],['renault',/renault|рено(?![а-я])/],['daf',/\bdaf\b|(^| )даф/],['iveco',/iveco|ивеко/],['scania',/scania|скани[яюие]/],['man',/\bman\b|(^| )ман(а|у|ом)?( |$)/],['ru',/камаз|маз(а|у|ов|ы)?( |$)|газел|(^| )газ(а|у|ы)?( |$)|паз( |$)|урал|нефаз|лиаз|kamaz/]];
export const BNAME={volvo:'Volvo',renault:'Renault',daf:'DAF',iveco:'Iveco',scania:'Scania',man:'MAN',ru:'КАМАЗ, МАЗ, ГАЗ',mix:'разные марки',car:'легковые'};
const CONN=[['38',/(^|\D)38([- ]?(pin|пин|конт)|-?ти)?/],['30',/(^|\D)30([- ]?(pin|пин|конт)|-?ти)/],['19',/(^|\D)19([- ]?(pin|пин|конт)|-?ти)/],['16',/(^|\D)16([- ]?(pin|пин|конт)|-?ти)/],['12',/(^|\D)12([- ]?(pin|пин|конт)|-?ти)/],['8',/(^|\D)8([- ]?(pin|пин|конт)|-?ми)|восьми/],['obd',/obd ?-?(ii|2)?|обд/]];
const OPS=[['EBS',/\bebs\b|ебс/],['ECAS',/ecas|пневмоподвес|air suspension/],['ABS',/\babs\b|абс( |$)/],['EDC',/\bedc\b/],['АКПП/КПП',/кпп|коробк|gearbox|transmission/],['SRS',/\bsrs\b|подуш|airbag/],['TPMS',/tpms|давлени\S* в шин/],['чтение ошибок',/ошибк|dtc|fault|error code/],['сброс сервисных интервалов',/сервисн\S* (интервал|сброс)|сброс\S* (сервис|интервал|то)|service reset/],['программирование блоков',/программир|прошив|program/],['адаптация',/адаптац|адаптир|adapt/],['калибровка',/калибр|calibrat/]];
const EN_OP={'чтение ошибок':'reading fault codes','сброс сервисных интервалов':'service reset','программирование блоков':'ECU programming','адаптация':'adaptations','калибровка':'calibration','параметры в реальном времени':'live data','АКПП/КПП':'gearbox'};
const op=(k,l)=>l==='en'?EN_OP[k]||k:k;

// прибор под марку и кабели под разъём; у кабеля в карточке должен быть указан этот прибор (fit)
const DEV={volvo:{id:'88894000',c:{'8':'OEM09K023',obd:'OEM09K024'}},renault:{id:'88894000',c:{'12':'OEM09K022',obd:'OEM09K024'}},daf:{id:'1687801',c:{obd:'OEM09K003','16':'OEM09K002'}},iveco:{id:'99331057_1',c:{obd:'OEM09K008','19':'OEM09K005','30':'OEM09K006','38':'OEM09K007'}}};
const NOTE={
 '88894000':{ru:'Для компьютера нужна программа Premium Tech Tool от версии 2.06.',en:'The computer needs Premium Tech Tool 2.06 or newer.'},
 '88894200':{ru:'Вставляется прямо в разъём, кабель OBD2 не нужен. Для машин с 2002 года, Premium Tech Tool от 2.8.260.',en:'Plugs straight into the socket, no OBD2 cable. For vehicles from 2002, Premium Tech Tool 2.8.260 or newer.'},
 '7989020012':{ru:'Работает только с программой MAN CATS 3, она покупается отдельно.',en:'Works only with MAN CATS 3 software, sold separately.'},
 '99750_3':{ru:'По карточке подходит для машин с 2004 года.',en:'According to the product page, for vehicles from 2004.'},
 autokarg:{ru:'В комплекте адаптер ECU-Link 3, кабели OBD-II 24 и USB. Остальные кабели и программы докупаются.',en:'Includes ECU-Link 3, OBD-II 24 and USB cables. Other cables and software are extra.'},
 jtcv:{ru:'Грузовики, автобусы и прицепы, в комплекте программа CV и грузовые переходники.',en:'Trucks, buses and trailers; CV software and truck adapters included.'},
 jtv9:{ru:'Продаётся без программ, в комплекте только кабель OBD.',en:'Sold without software, OBD cable only.'}};
// прямые ответы «работает / не работает» из карточки ThinkDiag HML
const PAIR=[{a:'thinkhml',with:/master ?2|master(?! ?x)/,ok:1,ru:'THINKDIAG HML работает с THINKTOOL Master и Master 2.',en:'THINKDIAG HML works with THINKTOOL Master and Master 2.'},{a:'thinkhml',with:/master ?x|max/,ok:0,ru:'К THINKTOOL Max и Master X модуль HML не нужен: их штатный интерфейс уже работает с грузовиками.',en:'THINKTOOL Max and Master X do not need HML: their own interface already covers trucks.'},{a:'thinkhml',with:/lite|thinktool(?! ?(master|max))/,ok:0,ru:'С THINKTOOL и THINKTOOL Lite модуль HML не работает.',en:'HML does not work with THINKTOOL and THINKTOOL Lite.'}];

const T={ru:{
 hi:'Здравствуйте! Какую технику будете диагностировать? Можно сразу прислать артикул или фото маркировки.',
 brand:'Какая марка: Volvo, Renault, DAF, Iveco, Scania, MAN или техника разная?',
 conn:(b,l)=>`Какой диагностический разъём на ${b}: ${l}? Если не знаете, пришлите фото.`,
 year:'Какого года машина?',
 kit:'Подойдёт такой комплект:',one:'Подойдёт этот прибор:',choice:'Для такого парка есть варианты:',
 total:s=>`Вместе ${rub(s)}.`,fit:'Кабель и прибор совместимы по карточке кабеля.',
 ask:'Какой блок и что нужно сделать? Например: EBS, прочитать ошибки.',
 dup:a=>`Артикул ${a} в каталоге стоит у двух товаров:`,which:'Какой из них нужен?',
 stock:'в наличии',out:'сейчас нет в наличии',
 yes:'Всё передано. Дальше ответит сотрудник в этом же чате.',
 offer:'Передать вопрос менеджеру?',ok:'Хорошо. Что ещё подсказать?',
 stale:'Цены и наличие давно не обновлялись, поэтому назвать их точно не могу. Передать вопрос менеджеру?',
 nodata:n=>`По «${n}» данные неполные. Передать вопрос менеджеру?`,
 unknown:'В загруженных материалах ответа на это нет. Передать вопрос менеджеру?',
 fail:'Не получилось ответить автоматически. Передаю чат сотруднику.',
 has:(n,k)=>`В карточке «${n}» указано: ${k}.`,hasnt:(n,k)=>`Не указано: ${k}. Подтвердить это по карточке не могу.`,
 check:'Для вашей машины и блока это должен подтвердить менеджер. Передать ему?',
 fits:(a,b)=>`Да, в карточке «${a}» указан ${b}.`,nofit:(a,b)=>`В карточке «${a}» указано другое оборудование: ${b}.`,nosrc:'Подтверждённых данных о такой совместимости нет. Передать вопрос менеджеру?',
 blur:(m,l)=>`Вижу ${m}, один знак не читается. Какой он: ${l}?`,seen:m=>`На фото маркировка ${m}.`,nophoto:'Маркировку на фото не разобрать. Снимите её ближе или напишите код.',
 nocable:'Кабеля под такой разъём в каталоге не нашлось. Передать вопрос менеджеру?',
 noconn:'Не страшно. Пришлите фото разъёма или я передам вопрос менеджеру. Передать?'},
en:{
 hi:'Hello! What vehicles will you be diagnosing? You can also send a part number or a photo of the label.',
 brand:'Which make: Volvo, Renault, DAF, Iveco, Scania, MAN, or a mixed fleet?',
 conn:(b,l)=>`Which diagnostic socket does the ${b} have: ${l}? If you are not sure, send a photo.`,
 year:'What year is the vehicle?',
 kit:'This kit fits:',one:'This device fits:',choice:'Options for that fleet:',
 total:s=>`Together ${rub(s)}.`,fit:'The cable page lists this device as compatible.',
 ask:'Which control unit, and what do you need to do? For example: EBS, read fault codes.',
 dup:a=>`Part number ${a} belongs to two products in the catalogue:`,which:'Which one do you need?',
 stock:'in stock',out:'out of stock right now',
 yes:'Done. A colleague will continue in this chat.',
 offer:'Shall I pass this to a manager?',ok:'All right. What else can I check?',
 stale:'Prices and stock have not been updated for a while, so I cannot quote them. Shall I pass this to a manager?',
 nodata:n=>`The data for “${n}” is incomplete. Shall I pass this to a manager?`,
 unknown:'The loaded materials do not answer that. Shall I pass this to a manager?',
 fail:'I could not answer automatically. Passing the chat to a colleague.',
 has:(n,k)=>`The “${n}” page lists: ${k}.`,hasnt:(n,k)=>`Not listed: ${k}. I cannot confirm that from the page.`,
 check:'A manager should confirm this for your vehicle and unit. Shall I pass it on?',
 fits:(a,b)=>`Yes, the “${a}” page lists ${b}.`,nofit:(a,b)=>`The “${a}” page lists different equipment: ${b}.`,nosrc:'There is no confirmed data on that compatibility. Shall I pass this to a manager?',
 blur:(m,l)=>`I can see ${m}, but one character is unreadable. Is it ${l}?`,seen:m=>`The label reads ${m}.`,nophoto:'The label is not readable. Take a closer photo or type the code.',
 nocable:'There is no cable for that socket in the catalogue. Shall I pass this to a manager?',
 noconn:'No problem. Send a photo of the socket, or I can pass this to a manager. Shall I?'}};

export const fresh=()=>({lang:'ru',f:{},shown:[],kit:[],wait:null,done:false,reason:'',msgs:[{who:'bot',text:T.ru.hi,items:[]}]});
const langOf=(t,l)=>/[а-я]/i.test(t)?'ru':/\b(hi|hello|yes|no|thanks|thank|the|is|are|do|does|need|have|how|what|which|for|with|price|please|can|you|my|we|read|scanner|truck)\b/i.test(t)?'en':l;
const line=(i,l)=>`${i.n}, ${rub(i.p)}, ${i.s?T[l].stock:T[l].out}`;

// товары, названные в сообщении: сначала артикул, потом точное имя модели
const ALIAS=[['88894200',/vocom ?(ii|2)? ?mini/],['88894000',/vocom ?(ii|2)(?! ?mini)/],['88890300',/vocom ?(i|1)( |$)/],['thinkhml',/\bhml\b/],['jtcv',/jaltest ?cv/],['jtv9',/(link ?)?v9/],['7989020012',/t427/],['99750_3',/vci ?3/],['99750_1',/vci ?1/],['1687801',/vci ?-?560|mux ?560/],['99331057_1',/eltrac/],['LNC-190',/crp ?919/],['F9S-D',/f9s-?d/],['F9S-G',/f9s-?g/],['autokarg',/автоас-?карго/]];
export function find(text){const c=code(text),n=' '+norm(text)+' ';
 const r=ITEMS.filter(i=>code(i.id).length>4&&!/[а-я]/i.test(i.id)&&/\d/.test(i.id)&&c.includes(code(i.id))).filter((i,_,a)=>!a.some(j=>j!==i&&code(j.id)!==code(i.id)&&code(j.id).includes(code(i.id))));
 for(const[id,re]of ALIAS)if(re.test(n)&&!r.some(i=>i.id===id))r.push(byId(id));
 if(!r.length&&n.trim().length>6)r.push(...ITEMS.filter(i=>{const x=norm(i.n.replace(/ -.*| Диагност.*| диагност.*/,''));return x.length>6&&/[a-z0-9]/.test(x)&&n.includes(' '+x+' ')}).slice(0,1));
 return r}

const pick=(t,a)=>a.filter(([,re])=>re.test(t)).map(x=>x[0]);
const connList=(b,l)=>Object.keys(DEV[b].c).map(k=>k==='obd'?'OBD2':k+(l==='en'?' pins':' контактов')).join(l==='en'?' or ':' или ');

function kitFor(f){const b=f.brand;
 if(DEV[b]){const cable=DEV[b].c[f.conn];return cable?[DEV[b].id,cable]:null}
 if(b==='man')return['7989020012'];
 if(b==='scania')return[f.year>=2004?'99750_3':'99750_1'];
 if(b==='ru')return['autokarg','F16G29'];
 if(b==='mix')return['jtcv','F9S-D','D15520'];
 if(b==='car')return['LNC-190','thinkmaster2'];
 return null}

// один ход. env: {fail, limit, stale}
export function turn(s,input,env={}){
 if(s.done){s.msgs.push({who:'user',...input});return s}
 s.msgs.push({who:'user',...input});
 let text=input.text||'';s.lang=input.photo&&!text?s.lang:langOf(text,s.lang);const l=s.lang,t=T[l];
 const say=(text,items=[],x={})=>{const m={who:'bot',text,items:items.map(key),...x};const e=audit(m);if(e.length){hand('Ответ не прошёл сверку с каталогом: '+e.join(', '));return s}s.msgs.push(m);return s};
 const hand=(why,txt=t.yes)=>{s.done=true;s.wait=null;s.reason=why;s.msgs.push({who:'bot',text:txt,items:[]});return s};
 const offer=(txt,why)=>{s.wait='hand';s.reason=why;return say(txt)};
 if(env.fail)return hand('Сбой модели',t.fail);
 if(env.limit)return hand('Исчерпан лимит расходов',t.fail);
 let q=' '+norm(text)+' ',lead='';
 if(input.photo){const m=input.photo.mark;
  if(!m)return say(t.nophoto);
  if(m.includes('?')){const re=new RegExp('^'+m.replace('?','.')+'$'),c=ITEMS.filter(i=>re.test(i.id));if(!c.length)return say(t.nophoto);s.wait='char';s.mask=m;return say(t.blur(m,c.map(i=>i.id[m.indexOf('?')]).sort().join(', ')))}
  lead=t.seen(m)+' ';text=m;q=' '+norm(m)+' '}
 if(s.wait==='char'){const m=s.mask,d=q.trim().match(/^(?:это |цифра |it is |it's )?(\d)$/);
  if(d){const i=byId(m.replace('?',d[1]));s.wait=null;if(i)text=i.id,q=' '+norm(text)+' ';else return say(t.nophoto)}else if(find(text).length)s.wait=null}
 if(/^ (спасибо|благодарю|понятно|thanks|thank you)/.test(q)){s.wait=null;return say(t.ok)}
 const yes=/^ (да|давай|давайте|ага|конечно|передай|передайте|хорошо|ок|yes|yep|sure|ok|please do)( |\.|$)/.test(q),no=/^ (нет|не надо|не нужно|пока нет|no|not now)( |\.|$)/.test(q);
 if(s.wait==='hand'){if(yes)return hand(s.reason);s.wait=null;if(no&&q.trim().split(' ').length<4)return say(t.ok)}
 if(/менеджер|оператор|сотрудник|живо[йг]|человек|manager|human|operator/.test(q))return hand('Клиент попросил сотрудника');
 // что узнали
 const br=pick(q,BRANDS),cn=pick(q,CONN),ops=pick(q,OPS),y=q.match(/(^|\D)((?:19[89]|20[0-3])\d)(\D|$)/);let found=find(text);
 if(s.wait==='pick'&&!found.length){const p=s.pick.map(byId),w=q.trim().split(' ').filter(x=>x.length>1||/\d/.test(x)),n=/перв|first/.test(q)?0:/втор|second/.test(q)?1:p.findIndex(i=>w.some(x=>norm(i.n).split(/[ /]/).includes(x)&&!p.every(j=>norm(j.n).split(/[ /]/).includes(x))));s.wait=null;if(n>=0)found=[p[n]]}
 if(!found.length||br.length){if(br.length>1&&!(br.length===2&&br.includes('ru')&&/volvo/.test(q)))s.f.brand='mix';else if(br.length&&s.f.brand!==br[0]){s.f.brand=br[0];if(!found.length){s.kit=[];delete s.f.conn;delete s.f.year}}}
 if(/разн\S* (марк|марок|техник)|смешан|мультимар|всяк|mixed|different makes/.test(q)){s.f.brand='mix';s.kit=[]}
 if(!br.length&&/легков|passenger cars?/.test(q)&&!s.f.brand)s.f.brand='car';
 if(cn.length&&!found.length)s.f.conn=cn[0];
 if(y&&!found.length)s.f.year=+y[2];
 if(ops.length)s.f.ops=[...new Set([...(s.f.ops||[]),...ops])];
 if(/доставк|оплат|скидк|рассроч|гаранти|возврат|юрлиц|договор|delivery|payment|discount|warranty|refund/.test(q))return offer(t.unknown,'Условия покупки');
 // совместимость двух названных вещей
 if(/подойд|подход|совмест|работа\S* (.* )?(с|со|на) |\bfits?\b|compatib|works? with/.test(q)&&found.length){
  const p=PAIR.find(p=>found.some(i=>i.id===p.a)&&p.with.test(q.replace(/thinkdiag/g,'')));
  if(p){const i=byId(p.a);s.shown=[i.id];return say(p[l],[i])}
  const c=found.find(i=>i.fit),d=found.find(i=>i!==c&&!i.fit);
  if(c&&d){s.shown=[c.id,d.id];return c.fit.includes(d.id)?say(t.fits(c.n,d.n),[c,d]):say(t.nofit(c.n,c.fit.map(x=>byId(x)?.n||x.slice(1)).join(', ')),[c])}
  if(!ops.length&&(d||c||found.length)){s.shown=found.map(key);return offer(t.nosrc,'Совместимость не подтверждена источником')}}
 const dup=found.length>1&&found.every(i=>i.id&&i.id===found[0].id);
 const quote=(items,head,tail)=>{if(env.stale)return offer(t.stale,'Данные каталога устарели');const bad=items.find(i=>!i.p);if(bad)return offer(t.nodata(bad.n),'Неполные данные в каталоге');
  return say([head,...items.map(i=>line(i,l)+'.'+(NOTE[i.id]?' '+NOTE[i.id][l]:'')),tail].filter(Boolean).join('\n'),items)};
 if(found.length){s.shown=found.map(key);s.kit=found.slice(0,4).map(key);
  if(ops.length)return doOps(found);
  if(dup){s.kit=[];s.wait='pick';s.pick=s.shown;return quote(found,lead+t.dup(found[0].id),t.which)}
  const o=found.filter(i=>!i.s);if(o.length&&!env.stale&&o.every(i=>i.p)){s.wait='hand';s.reason='Товара нет в наличии'}
  return quote(found.slice(0,4),lead,o.length?t.offer:found[0].fit&&!lead?t.fit.replace(/.*/,l==='en'?`Listed for: ${found[0].fit.map(x=>byId(x)?.n||x.slice(1)).join(', ')}.`:`По карточке подходит к: ${found[0].fit.map(x=>byId(x)?.n||x.slice(1)).join(', ')}.`):'')}
 function opsText(i,ops){const k=i.k||[],a=ops.filter(o=>k.includes(o)),b=ops.filter(o=>!k.includes(o));s.wait='hand';s.reason='Подтвердить блок и операцию';
  return[a.length&&t.has(i.n,a.map(o=>op(o,l)).join(', ')),b.length&&(a.length?'':(l==='en'?`“${i.n}”. `:`«${i.n}». `))+t.hasnt(i.n,b.map(o=>op(o,l)).join(', ')),t.check].filter(Boolean).join(' ')}
 function doOps(items){return say(opsText(items[0],ops))}
 if(ops.length&&s.kit.length)return doOps(s.kit.map(byId));
 // подбор: один вопрос за раз
 const f=s.f;
 if(/не знаю|не уверен|don't know|not sure/.test(q)&&s.wait!=='hand'&&f.brand)return offer(t.noconn,'Клиент не знает разъём');
 if(!f.brand){if(br.length||cn.length||y||/сканер|диагност|прибор|комплект|подобр|подбер|грузов|scanner|diagnos|kit|truck/.test(q))return say(t.brand);
  if(/^ (привет|здравств|добрый|hi|hello)/.test(q)&&q.trim().split(' ').length<4)return say(t.brand);return offer(t.unknown,'Нет ответа в материалах')}
 if(!(br.length||cn.length||y||ops.length||f.brand==='mix'||f.brand==='car')&&!/сканер|диагност|прибор|комплект|подобр|подбер|кабел|scanner|kit|cable/.test(q))return offer(t.unknown,'Нет ответа в материалах');
 if(DEV[f.brand]&&!f.conn)return say(t.conn(BNAME[f.brand],connList(f.brand,l)));
 if(f.brand==='scania'&&!f.year)return say(t.year);
 const k=kitFor(f);if(!k)return offer(t.nocable,'Нет кабеля под разъём');
 const items=k.map(byId),many=['ru','mix','car'].includes(f.brand);s.kit=k;s.shown=k;
 const sum=items.reduce((a,i)=>a+i.p,0);
 return quote(items,many?t.choice:items.length>1?t.kit:t.one,[!many&&items.length>1&&t.total(sum)+' '+t.fit,!many&&(f.ops||[]).length?opsText(items[0],f.ops):t.ask].filter(Boolean).join('\n'))}

// Независимая сверка ответа с каталогом: каждая сумма, ссылка и статус должны быть из показанных товаров
export function audit(m){const it=(m.items||[]).map(byId),e=[];if(it.some(i=>!i))e.push('товара нет в каталоге');
 const ok=new Set(it.filter(Boolean).map(i=>i.p));ok.add(it.reduce((a,i)=>a+(i?.p||0),0));
 for(const x of m.text.matchAll(/([\d\u00a0]+)\u00a0₽/g))if(!ok.has(+x[1].replace(/\D/g,'')))e.push('цена '+x[0]);
 if(/₽/.test(m.text))for(const i of it)if(i&&!i.s&&!/нет в наличии|out of stock/.test(m.text))e.push('наличие '+i.id);
 for(const x of m.text.matchAll(/https?:\S+/g))if(!it.some(i=>i&&x[0].startsWith(url(i))))e.push('ссылка');
 return e}

export function summary(s){const f=s.f,k=s.kit.map(byId).filter(Boolean),many=['ru','mix','car'].includes(f.brand)&&k.length>1;
 const open=[!f.brand&&'марка',DEV[f.brand]&&!f.conn&&'разъём',f.brand&&!f.year&&'год',!(f.ops||[]).length&&'блок и операция'].filter(Boolean);
 return{reason:s.reason,brand:f.brand?BNAME[f.brand]:'',conn:f.conn?(f.conn==='obd'?'OBD2':f.conn+' контактов'):'',year:f.year||'',ops:(f.ops||[]).join(', '),items:k,many,sum:many?0:k.reduce((a,i)=>a+(i.p||0),0),open}}
// Поля лида для crm.item.add; создаётся, только когда известен товар или марка
export function leadOf(s){const u=summary(s);if(!u.items.length&&!u.brand)return null;
 return{TITLE:'Бот: '+(u.items.length?u.many?'подбор, '+u.brand:u.items.map(i=>i.n.replace(/ диагностический сканер/i,'')).join(' + '):'подбор, '+u.brand),SOURCE:'Telegram-бот',OPPORTUNITY:u.sum||null,COMMENTS:[u.brand,u.conn&&'разъём '+u.conn,u.year,u.ops].filter(Boolean).join(', '),PRODUCTS:u.many?[]:u.items.map(i=>({id:i.id,price:i.p}))}}

// Цены Cloud.ru с НДС за миллион токенов, прайс 261225, строки 161 и 162
export const MODEL={name:'Qwen3.6-35B-A3B',in:219.6,out:329.4,answer:[3500,250],photo:[2500,150]};
export const cost=([i,o],n=1)=>(i*MODEL.in+o*MODEL.out)/1e6*n;
export const month=(d=400,a=4,p=100)=>({text:cost(MODEL.answer,d*a),photo:cost(MODEL.photo,p)});
export const isStale=now=>now-new Date(TAKEN)>STALE_HOURS*36e5;
