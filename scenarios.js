// Сценарии для кнопок и для проверок: [сообщения, ожидание]
export const CASES=[
 {n:'Точный артикул',m:['Сколько стоит OEM09K023 и есть ли в наличии?'],has:['10\u00a0398\u00a0₽','в наличии'],items:['OEM09K023']},
 {n:'Комплект под Volvo',m:['Нужен сканер на Вольво','8 контактов','EBS, прочитать ошибки'],has:['Не указано: EBS','менеджер'],kit:['88894000','OEM09K023']},
 {n:'Iveco, 30 контактов',m:['Подберите прибор для Ивеко, разъём 30 pin'],has:['157\u00a0340\u00a0₽'],kit:['99331057_1','OEM09K006']},
 {n:'Scania 2001 года',m:['Сканер для Scania','2001'],has:['78\u00a0837\u00a0₽'],kit:['99750_1']},
 {n:'Разный парк',m:['Грузовики разных марок, нужен один сканер'],has:['JALTEST CV'],kit:['jtcv','F9S-D','D15520']},
 {n:'Проверка совместимости',m:['Подойдёт HML к THINKTOOL Lite?'],has:['не работает'],items:['thinkhml']},
 {n:'Нечёткое фото',m:[{photo:'blur'},'2'],has:['VOCOM 8 PIN'],items:['OEM09K023']},
 {n:'Нет в наличии',m:['OEM09K019 есть?'],has:['нет в наличии','менеджеру'],items:['OEM09K019']},
 {n:'Один артикул у двух товаров',m:['OEM09K018 цена?'],has:['двух товаров','12\u00a0233\u00a0₽','9\u00a0174\u00a0₽']},
 {n:'По-английски',m:['Hello, I need a scanner for a DAF truck','OBD2'],has:['187\u00a0426\u00a0₽','in stock'],kit:['1687801','OEM09K003']},
 {n:'Вопрос не по каталогу',m:['Какая скидка при оплате по договору?','да'],has:['сотрудник'],done:'Условия покупки'},
 {n:'Каталог устарел',env:{stale:1},m:['Цена VOCOM II Mini?','да'],has:['сотрудник'],never:/₽/,done:'Данные каталога устарели'},
 {n:'Сбой модели',env:{fail:1},m:['Нужен сканер на MAN'],has:['Передаю чат сотруднику'],done:'Сбой модели'},
 {n:'Лимит исчерпан',env:{limit:1},m:['Нужен сканер на MAN'],has:['Передаю чат сотруднику'],done:'Исчерпан лимит расходов'},
 {n:'После передачи молчит',m:['Позовите менеджера','А сколько стоит OEM09K023?'],has:['Всё передано'],silent:1,done:'Клиент попросил сотрудника'}];
export const PHOTOS={clear:{mark:'OEM09K006',label:'Чёткая маркировка'},blur:{mark:'OEM09K0?3',label:'Один знак стёрт'},bad:{mark:'',label:'Маркировка не видна'}};
export function run(c,{fresh,turn,audit}){const s=fresh();for(const m of c.m)turn(s,typeof m==='string'?{text:m}:{photo:PHOTOS[m.photo]},c.env||{});
 const b=s.msgs.filter(m=>m.who==='bot'),last=b.at(-1),e=[];
 for(const h of c.has)if(!last.text.includes(h))e.push('нет «'+h+'»');
 if(c.items&&String(last.items)!==String(c.items))e.push('товары '+last.items);
 if(c.kit&&String(s.kit)!==String(c.kit))e.push('комплект '+s.kit);
 if(c.never&&b.some(m=>c.never.test(m.text)))e.push('лишнее в ответе');
 if(c.done!==undefined?!(s.done&&s.reason===c.done):s.done)e.push('передача: '+s.done+' '+s.reason);
 if(c.silent&&s.msgs.at(-1).who!=='user')e.push('бот ответил после передачи');
 for(const m of b)e.push(...audit(m));return{s,e}}
