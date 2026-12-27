import {fresh,turn,audit,summary,leadOf,byId,url,rub,month,cost,MODEL,BNAME} from './engine.js';
import {ITEMS} from './catalog.js';import {CASES,PHOTOS,run} from './scenarios.js';
const $=q=>document.querySelector(q),el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e};
let s=fresh(),staff=[],n=0,photos=0;
const env=()=>Object.fromEntries([...document.querySelectorAll('#env input')].map(i=>[i.name,i.checked]));
// снимок маркировки: рисуем бирку кабеля, нечитаемый знак затёрт
const shot=k=>{const p=PHOTOS[k],x=k==='blur'?'OEM09K0':p.mark;return`<svg viewBox="0 0 200 110" role="img" aria-label="${p.label}"><rect width="200" height="110" fill="#59636a"/><path d="M-5 30Q60 5 105 40T210 75" stroke="#14181b" stroke-width="22" fill="none"/><g transform="rotate(-6 100 60)"><rect x="32" y="38" width="136" height="44" rx="3" fill="#f2efe6"/>${k==='bad'?'<g filter="url(#b)"><text x="44" y="67" font-size="21" font-weight="700" fill="#333">OEM09K</text></g><defs><filter id="b"><feGaussianBlur stdDeviation="6"/></filter></defs>':k==='blur'?'<text x="38" y="67" font-size="21" font-weight="700" fill="#222" textLength="88">OEM09K0</text><path d="M128 52l12 14M130 66l10-15M127 60h14" stroke="#8d877b" stroke-width="5"/><text x="143" y="67" font-size="21" font-weight="700" fill="#222">3</text>':`<text x="42" y="67" font-size="21" font-weight="700" fill="#222" textLength="116">${x}</text>`}</g></svg>`};
const HINTS=['Нужен сканер на Volvo, 8 контактов','Сколько стоит OEM09K023?','Подойдёт HML к THINKTOOL Lite?','OEM09K018 цена?','Scanner for a DAF truck, OBD2'];
function msg(m){const d=el('div','m '+m.who);if(m.photo){const f=el('div','ph');f.innerHTML=shot(m.photo.k);d.append(f)}
 if(m.text)for(const l of m.text.split('\n'))d.append(el('p','',l));
 const it=(m.items||[]).map(byId).filter(Boolean);if(it.length){const u=el('ul');for(const i of it){const a=el('a','',i.n.replace(/ [-–] .*| диагностический сканер/i,''));a.href=url(i);a.target='_blank';a.rel='noopener';const li=el('li');li.append(a);u.append(li)}d.append(u)}
 return d}
const PINS=[['Марка',u=>u.brand],['Разъём',u=>u.conn],['Год',u=>u.year],['Прибор',u=>u.items.length?(u.many?'варианты':'выбран'):''],['Блок и операция',u=>u.ops]];
function draw(){
 const log=$('#log');log.replaceChildren(...s.msgs.map(msg));log.scrollTop=log.scrollHeight;
 $('#state').textContent=s.done?'Передано сотруднику, бот молчит':'Отвечает бот';$('#state').className=s.done?'off':'';
 $('#hints').replaceChildren(...(s.done||s.msgs.length>1?[]:HINTS).map(h=>{const b=el('button','',h);b.type='button';b.onclick=()=>send({text:h});return b}));
 const u=summary(s),x=$('#sum');$('#pins').replaceChildren(...PINS.map(([k,f])=>{const v=f(u),p=el('div',v?'on':'');p.append(el('i'),el('b','',k),el('span','',v?String(v):'неизвестно'));return p}));
 x.replaceChildren();
 if(!s.done)x.append(el('p','wait','Бот собирает данные. Резюме и лид появятся после передачи.'));
 else{const dl=el('dl'),row=(k,v)=>{if(!v)return;dl.append(el('dt','',k),el('dd','',v))};row('Почему передано',s.reason);row(u.many?'Показаны варианты':'Товары',u.items.map(i=>`${i.n}, ${rub(i.p)}`).join('; '));row('Сумма',u.sum?rub(u.sum):'');row('Осталось узнать',u.open.join(', '));
  const L=leadOf(s);row('Лид в CRM',L?`${L.TITLE}${L.OPPORTUNITY?', '+rub(L.OPPORTUNITY):''}`:'не создан: марка и товар неизвестны');x.append(dl)}
 $('#r').hidden=!s.done;
 const c=n*cost(MODEL.answer)+photos*cost(MODEL.photo);x.append(el('p','use',`Этот диалог: ${n} ${pl(n,'ответ','ответа','ответов')}${photos?`, ${photos} фото`:''}, примерно ${c.toFixed(2).replace('.',',')} ₽ за модель`))}
const pl=(n,a,b,c)=>n%10===1&&n%100!==11?a:n%10>1&&n%10<5&&(n%100<10||n%100>20)?b:c;
function send(i){const was=s.done;turn(s,i,env());if(!was&&!env().fail&&!env().limit){n++;if(i.photo)photos++}draw()}
$('#f').onsubmit=e=>{e.preventDefault();const v=$('#q').value.trim();if(!v)return $('#q').focus();$('#q').value='';send({text:v})};
$('#r').onsubmit=e=>{e.preventDefault();const v=$('#a').value.trim();if(!v)return $('#a').focus();$('#a').value='';s.msgs.push({who:'staff',text:v});draw()};
$('#new').onclick=()=>{s=fresh();n=photos=0;draw();$('#q').focus()};
$('#photo').onclick=()=>{const p=$('#photos');p.hidden=!p.hidden;$('#photo').setAttribute('aria-expanded',String(!p.hidden))};
$('#shots').append(...Object.keys(PHOTOS).map(k=>{const b=el('button');b.type='button';b.innerHTML=shot(k);b.append(el('span','',PHOTOS[k].label));b.onclick=()=>{$('#photos').hidden=true;$('#photo').setAttribute('aria-expanded','false');send({photo:{...PHOTOS[k],k}})};return b}));
const r0=x=>rub(Math.round(x));
function calc(){const f=$('#c').elements,v=k=>Math.max(0,+f[k].value||0),m=month(v('d'),v('a'),v('p')),rows=[[`Модель, ${rub(v('d')*v('a')).replace(/\D+$/,'')} ${pl(v('d')*v('a'),'ответ','ответа','ответов')}`,m.text],[`Доплата за ${v('p')} фото`,m.photo],['Сервер',v('s')],['Подписка Битрикс24',v('b')]];
 $('#cost').replaceChildren(...rows.map(([a,b])=>{const t=el('tr');t.append(el('th','',a),el('td','',r0(b)));return t}),(()=>{const t=el('tr','sum');t.append(el('th','','Всего'),el('td','',r0(rows.reduce((a,x)=>a+Math.round(x[1]),0))));return t})())}
$('#c').oninput=calc;calc();$('#c').onsubmit=e=>e.preventDefault();
const R=CASES.map(c=>({c,...run(c,{fresh,turn,audit})})),ok=R.filter(r=>!r.e.length).length;$('#res').textContent=`Пройдено ${ok} из ${R.length}. Нажмите на проверку, чтобы увидеть переписку.`;
$('#cases').append(...R.map(r=>{const li=el('li',r.e.length?'bad':''),b=el('button','',r.c.n);b.type='button';b.append(el('span','',r.e.length?r.e.join('; '):'пройдена'));b.onclick=()=>{s=r.s=run(r.c,{fresh,turn,audit}).s;n=s.msgs.filter(m=>m.who==='user').length;photos=s.msgs.filter(m=>m.photo).length;for(const m of s.msgs)if(m.photo)m.photo.k=Object.keys(PHOTOS).find(k=>PHOTOS[k].mark===m.photo.mark);draw();$('#h1').scrollIntoView({block:'start'})};li.append(b);return li}));
$('#cnt').textContent=`${ITEMS.length} ${pl(ITEMS.length,'товар','товара','товаров')}`;
$('#spec').innerHTML=[
['Точный товар: цена, наличие, ссылка','Работает на вашем каталоге','Выгрузка с сайта или API, срок свежести задаёте вы'],
['Устаревшие или неполные данные','Бот не называет цену и предлагает менеджера','То же'],
['Помнит ответы и уточняет','Марка, разъём, год, блок, один вопрос за раз','То же, на ваших материалах'],
['Любой язык','Русский и английский','Язык клиента определяет модель'],
['Инструкции, буклеты, совместимость','Из карточек товаров, со ссылкой','Плюс ваши утверждённые файлы'],
['Маркировка на фото','Три примера, неясный знак бот уточняет','Настоящие фото в Telegram, затем в открытой линии'],
['Блок, комплектация, операция','Только то, что есть в карточке, остальное менеджеру','То же'],
['Передача менеджеру','Тот же чат, резюме видит только сотрудник, бот замолкает','Перевод сессии в очередь открытой линии'],
['Сбой или лимит','Чат уходит сотруднику','В очередь открытой линии'],
['Лид с данными заказа','Показан состав полей','Создаётся в CRM по согласованному правилу'],
['Учёт расхода и лимит','Счётчик диалога и расчёт на месяц','Журнал расходов и ваш месячный лимит'],
['Telegram, затем открытая линия','Окно чата на странице','Отдельный бот, потом одна тестовая линия'],
['Чат сайта и другие каналы, расширение каталога','Нет','Оценю каждый отдельно, с проверкой доставки фото'],
['Повторные касания, TikTok','Нет','Отдельные опции. Для TikTok сначала проверю доступ аккаунта, комментарии и личные сообщения оцениваю раздельно'],
['Владение и хранение','Нет','Всё в ваших аккаунтах, исходники и инструкция. Доступ к перепискам согласуем до теста']
].map(r=>`<tr>${r.map((c,i)=>i?`<td data-l="${i===1?'Здесь':'В пилоте'}">${c}</td>`:`<th scope="row">${c}</th>`).join('')}</tr>`).join('');
for(const i of document.querySelectorAll('#env input'))i.onchange=()=>{if(s.done){s=fresh();n=photos=0}draw()};
draw();
