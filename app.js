'use strict';

const main = document.querySelector('main');
const nav = document.querySelector('nav');
const menu = document.querySelector('.menu');
const pin = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7"><path d="M19 10c0 5-7 11-7 11S5 15 5 10a7 7 0 0 1 14 0Z"/><circle cx="12" cy="10" r="2.2"/></svg>';
const atlasIcon = '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"><path d="m2 5 7-2 6 3 7-2v15l-7 2-6-3-7 2zM9 3v15m6-12v15"/></svg>';
const eras = { all: 'Все эпохи', old: 'XIX – начало XX века', new: 'XXI век' };
const titles = {home:'Главная',history:'История меценатства',epochs:'Сравнение эпох',people:'Меценаты',map:'Интерактивная карта',facts:'Это интересно',survey:'Результаты опроса',about:'О проекте и источниках'};
let peopleEra = 'all';
let mapEra = 'all';
let mapCategory = '';
let lastPage = '';
let activeAtlas = null;
const esc = value => String(value).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function image(id, alt, cls = '', eager = false) {
  return '<img src="media/'+esc(IMAGES[id].filename)+'" alt="'+esc(alt)+'" class="'+cls+'" '+(eager?'fetchpriority="high"':'loading="lazy"')+'>';
}
function linkOut(name, url) {
  return '<a href="'+esc(url)+'" target="_blank" rel="noopener noreferrer">'+esc(name)+'</a>';
}
function button(label, href, light = false, icon = '') {
  return '<a class="button'+(light?' light':'')+'" href="'+href+'">'+icon+label+'</a>';
}
function textLink(label, href) {
  return '<a class="textlink" href="'+href+'">'+label+'</a>';
}
function crumbs(label, parent) {
  return '<div class="crumb"><a href="#home">Главная</a> / '+(parent?'<a href="#people">Меценаты</a> / ':'')+esc(label)+'</div>';
}
function pagehead(title, lead) {
  return '<div class="pagehead wrap">'+crumbs(title)+'<h1>'+title+'</h1><p class="lead">'+lead+'</p></div>';
}
function personCard(p) {
  return '<a class="card" href="#people/'+p.id+'"><div class="cardimage">'+image(p.id,'Портрет. '+p.name)+'</div><span class="tag">'+esc(p.years)+'</span><h3>'+esc(p.name)+'</h3><p>'+esc(p.intro)+'</p></a>';
}
const projectTitle = 'Российское меценатство: традиции и современность';
const school = 'МАОУ Домодедовский лицей №3 им. Героя Советского Союза Ю.П. Максимова';
function homePage() {
  const featured = ['tretyakov','mamontov','potanin'].map(id => PEOPLE.find(p=>p.id === id));
  return `<section class="hero wrap">
    <div class="herotext">
      <div class="eyebrow">Проект по обществознанию</div>
      <h1>Российское меценатство: <em>традиции и современность</em></h1>
      <p class="lead">Как частное собрание картин стало городской галереей? И кто помогает музеям, театрам и учёным сегодня?</p>
      <div class="actions">${button('Исследовать карту','#map',false,atlasIcon)}${button('Это интересно','#facts',true)}</div>
      <div class="byline">
        <div class="author"><strong>Арсений Раков</strong><span class="dot"></span>10 «А» класс<span class="dot city"></span><span class="city">Домодедово</span></div>
        <div class="school">${school.replace(' им.', ' <br>им.')}</div>
      </div>
    </div>
    <a class="herofigure" href="#map/gallery" aria-label="Третьяковская галерея на карте">
      ${image('hero','Фасад Третьяковской галереи в Лаврушинском переулке','',true)}
      <div class="caption"><small>${pin} Москва · Лаврушинский переулок</small><b>Третьяковская галерея</b></div>
    </a>
  </section>
  <section class="band"><div class="wrap introband"><h2>Что такое меценатство?</h2>
    <div><p>Меценат помогает художнику написать картину, театру поставить спектакль, а музею — приобрести работу для коллекции. Так человек вкладывает собственные средства в искусство, науку и образование.</p>
    ${textLink('Как развивалось меценатство в России','#history')}</div></div></section>
  <section class="wrap content"><div class="sectionhead"><h2>Люди и их дела</h2>${textLink('Все биографии','#people')}</div>
    <div class="cards homecards">${featured.map(personCard).join('')}</div>
  </section>
  <section class="band"><div class="wrap introband"><h2>Это интересно</h2><div>
    <p>Владельцу мануфактуры Савве Морозову понадобились особые фонари и стёкла. С их помощью он собирался устроить восход луны прямо в театре.</p>
    ${textLink('Прочитать историю постановки','#facts/art-theatre')}
  </div></div></section>`;
}
function sourceDetails(rows, caption='Источники') {
  const links = rows.filter((item,index,list)=>list.findIndex(i=>i[1]===item[1])===index);
  return `<details class="biosources"><summary>${caption}</summary><ul>${links.map(s=>'<li>'+linkOut(...s)+'</li>').join('')}</ul></details>`;
}
function extraNote(text, placeId, compact=false) {
  return `<aside class="factnote${compact?' compact':''}">
    <span class="tag">Это интересно</span><p>${esc(text)}</p>
    ${textLink(compact?'Прочитать историю':esc(STORIES[placeId].title),'#facts/'+placeId)}
  </aside>`;
}
function storyTile(place) {
  const story = STORIES[place.id];
  return `<article><a class="storytile" href="#facts/${place.id}">
    <div class="storyphoto">${image(place.id,place.name)}</div>
    <div class="tag">${esc(place.city)}</div>
    <h2>${esc(story.title)}</h2>
    <p>${esc(story.text)}</p><span class="textlink">Читать дальше</span>
  </a></article>`;
}
function businessSection() {
  const museum = PLACES.find(v=>v.id==='hermitage');
  return `<section class="corporate" id="business">
    <div><div class="eyebrow">Бизнес и общество</div><h2>Как компании участвуют в жизни города</h2>
      <p>Корпоративная социальная ответственность (КСО) означает, что компания учитывает, как её работа влияет на сотрудников, жителей и природу. Сюда относятся и условия труда, и сокращение загрязнения, и поддержка городских проектов.</p>
    </div>
    <div><h3>Зачем библиотеке фрезерный станок?</h3>
      <p>В 2015 году в библиотеке № 3 Норильска открыли лабораторию «Фаблаб-Норильск». На средства программы «Мир новых возможностей» компании «Норникель» здесь оборудовали мастерскую с 3D-принтерами, лазерным и фрезерными станками. У горожан появилось место, где можно сделать деталь по собственному чертежу.</p>
      <h3>Кто именно помог?</h3>
      <p>Лабораторию поддержала компания «Норникель». С проектом «Добрый музей» Третьяковской галерее помог благотворительный фонд Владимира Потанина. А на покупку картины Малевича для Эрмитажа средства выделил сам предприниматель.</p>
      <div class="storylinks">${textLink('Биография Владимира Потанина','#people/potanin')}${textLink('Эрмитаж на карте','#map/hermitage')}</div>
      ${sourceDetails([REFERENCES.lab,REFERENCES.donors,REFERENCES.kind,[museum.source,museum.url]],'Источники о проектах бизнеса')}
    </div>
  </section>`;
}
function storyDetail(v) {
  const s = STORIES[v.id];
  const refs = [...s.sources.map(k=>REFERENCES[k]),[v.source,v.url],...(v.moreSources||[])];
  const nextId = storyIds[(storyIds.indexOf(v.id)+1)%storyIds.length];
  const people = v.people.map(id=>PEOPLE.find(p=>p.id===id));
  return `<div class="wrap pagehead">
    <div class="crumb"><a href="#home">Главная</a> / <a href="#facts">Это интересно</a></div>
    <article class="storydetail">
      <figure>${image(v.id,v.name,'',true)}<figcaption>${esc(v.name)} · ${credit(v.id)}</figcaption></figure>
      <div><div class="eyebrow">${esc(v.city)}</div><h1>${esc(s.title)}</h1>
        <p>${esc(s.text)}</p><p>${esc(s.extra)}</p>
        <div class="actions">${button('Показать на карте','#map/'+v.id,false,pin)}
        ${people.map(p=>button(esc(p.name),'#people/'+p.id,true)).join('')}</div>
        ${v.id==='gallery'?textLink('Другие примеры помощи компаний','#facts/business'):''}
        ${sourceDetails(refs,'Источники истории')}
      </div>
    </article>
    <div class="nextstory"><a href="#facts">Все истории</a><a href="#facts/${nextId}">${esc(STORIES[nextId].title)}</a></div>
    
  </div>`;
}
const storyIds = Object.keys(STORIES);
function factsPage(id) {
  const v=PLACES.find(p=>p.id===id);
  if(v) return storyDetail(v);
  if(id==='business') return `<div class="wrap pagehead"><div class="crumb"><a href="#home">Главная</a> / <a href="#facts">Это интересно</a></div><h1>Корпоративная социальная ответственность</h1>${businessSection()}</div>`;
  const featured=STORIES.gallery;
  return pagehead(titles.facts,'Откуда взялись персики на портрете Серова и сколько весили книги, проданные на красноярской ярмарке? У каждого из десяти мест на карте своя история.')+
  `<section class="wrap content storyindex">
    <article class="featurestory">
      <a class="storyportraits" href="#facts/gallery" aria-label="История картины Ильи Репина">${image('tretyakov','Павел Третьяков. Портрет работы Ильи Репина','',true)}</a>
      <div><div class="eyebrow">Москва · Две эпохи</div><h2><a href="#facts/gallery">${featured.title}</a></h2>
      <p>Павел Третьяков купил полотно Ильи Репина в XIX веке. Больше века спустя над той же картиной работали реставраторы. Почему понадобилась помощь транспортной группы?</p>
      <div class="actions">${button('История картины','#facts/gallery')}${textLink('Как помогают компании','#facts/business')}</div></div>
    </article>
    <div class="storygrid">${storyIds.slice(1).map(key=>storyTile(PLACES.find(v=>v.id===key))).join('')}</div>
    ${businessSection()}
  </section>`;
}
const historySources = [
 ['Культура.РФ. Кто такие меценаты','https://www.culture.ru/s/vopros/metsenaty/'],
 ['Музей Останкино. История усадьбы','https://www.ostankino-museum.ru/xronologiya-usadba'],
 ['Российская академия наук. История именных наград','https://www.ras.ru/rasawards/de109253-1d76-40a0-8087-badd1e0f5e1f.aspx?hidetoc=1'],
 ['Третьяковская галерея. Достояние Республики','https://www.tretyakovgallery.ru/about/history/dostoyanie-respubliki/'],
 ['Фонд Потанина. История','https://fondpotanin.ru/about/history/']
];
const timeline = [
 ['I век до н. э.','Имя становится нарицательным','В Древнем Риме Гай Цильний Меценат поддерживал поэтов, среди которых были Гораций и Вергилий. Его имя сохранилось в языке как обозначение покровителя искусств.',null],
 ['Конец XVIII века','Театр в усадьбе','Граф Николай Шереметев построил в Останкине дворец с театральным залом. В спектаклях играли крепостные артисты, а среди зрителей были гости хозяина. Усадебный театр зависел и от вкуса владельца, и от труда людей, лишённых личной свободы.',null],
 ['1831','Средства предпринимателя — учёным','Павел Демидов учредил премию за научные труды и доверил выбор лауреатов Академии наук. Так частное пожертвование превратилось в регулярную поддержку исследований.',null],
 ['1856–1892','Из семейного дома в городскую галерею','В 1856 году Павел Третьяков купил картину Василия Худякова. Этим годом музей датирует начало своей истории. В 1892 году Павел передал Москве здание и коллекции двух братьев. Город получил и картины, и место, где их можно увидеть.',['gallery','Третьяковская галерея']],
 ['Рубеж XIX–XX веков','У каждого дела свой меценат','Помощь могла принимать разные формы. В Абрамцеве Мамонтовы предоставляли художникам мастерские. В Москве Савва Морозов участвовал в переустройстве здания Художественного театра, а Юрий Нечаев-Мальцов оплачивал строительство музея изящных искусств.',['art-theatre','Художественный театр']],
 ['1918','Галерея переходит государству','После революции изменилось управление культурными учреждениями. В июне 1918 года Третьяковскую галерею национализировали. Частное собрание братьев, ранее переданное городу, вошло в государственную музейную систему.',['gallery','Третьяковская галерея']],
 ['С конца 1990-х','Фонды и новые частные музеи','В 1999 году Владимир Потанин создал благотворительный фонд. Его программы поддерживают студентов и музейных специалистов. Сохранилась и традиция частного коллекционирования. В 2013 году в Петербурге открылся Музей Фаберже.',['faberge','Музей Фаберже']]
];
function historyPage() {
  return pagehead(titles.history,'Как покровительство поэтам, домашние театры и коллекции картин связаны с сегодняшними музеями и фондами?')+'<section class="content wrap"><div class="timeline">'+timeline.map(([date,title,text,place])=>'<article class="entry"><div class="date">'+date+'</div><div><h2>'+title+'</h2><p>'+text+'</p>'+(place?textLink(place[1]+' на карте','#map/'+place[0]):'')+'</div></article>').join('')+'</div><div class="actions">'+button('Сравнить две эпохи','#epochs')+'</div></section>';
}
const museumStories = [
  {
    place: 'gallery', period: 'Москва · 1892', title: 'Собрания двух братьев',
    text: 'Павел Третьяков годами покупал работы русских художников. У его брата Сергея был свой интерес — западноевропейская живопись. По завещанию Сергея две коллекции предстояло объединить. В 1892 году Павел предложил Московской городской думе принять в дар и картины, и дом в Лаврушинском переулке. У галереи появился новый владелец — город, а Павел остался её попечителем и продолжил пополнять собрание.'
  },
  {
    place: 'faberge', period: 'Санкт-Петербург · 2004–2013', title: 'Коллекция, которую сохранили целиком',
    text: 'В 2004 году наследники Малкольма Форбса собирались выставить изделия Фаберже на торги. Покупатели могли приобрести предметы по отдельности. Виктор Вексельберг выкупил всё собрание до аукциона, а его фонд «Связь времён» взялся за реставрацию Шуваловского дворца. В 2013 году там открылся частный музей. Посетитель может увидеть рядом девять императорских пасхальных яиц и сравнить работу мастеров одной фирмы в разные годы.'
  }
];

const comparison = [
  [
    'Кто выбирает проект?',
    'Савва Морозов знал нужды труппы Московского Художественного театра. Для переезда в Камергерский переулок он снял здание и пригласил архитектора Фёдора Шехтеля. Морозов участвовал и в устройстве сцены. Труппа получила зал, приспособленный для её постановок.',
    'В программе Фонда Потанина «Музей без границ» исходная идея может принадлежать сотрудникам музея. Команда предлагает проект и объясняет, кому он нужен. Конкурс даёт возможность получить средства коллективу, с которым учредитель фонда лично не знаком.'
  ],
  [
    'Как учатся на практике?',
    'Во Владимире Иван Мальцов завещал деньги на содержание ремесленного училища. Его племянник Юрий Нечаев-Мальцов приобрёл участок, построил здания и снабдил мастерские оборудованием. Для ученика ценность училища заключалась в возможности самому работать на станке.',
    'В программе «Робототехника» фонда Олега Дерипаски участники собирали и программировали роботов, а затем проверяли свои решения на соревнованиях. Принцип обучения через практику сохранился. При этом команды из разных регионов готовились в своих городах и встречались на общих соревнованиях.'
  ],
  [
    'Кого объединяет проект?',
    'В Абрамцеве Савва и Елизавета Мамонтовы собирали художников, которые вместе работали в мастерских и ставили домашние спектакли. В Русской частной опере Саввы Мамонтова зрители видели результат такого сотрудничества на сцене. Художники, с которыми Мамонтов познакомился в усадьбе, создавали декорации к оперным постановкам.',
    'Фонд Михаила Прохорова устроил в Красноярске встречу другого рода. На ярмарку книжной культуры приезжали издатели и авторы из разных городов. Для издательства это была возможность представить книги в Сибири, а для читателя — полистать издания и поговорить с теми, кто над ними работал.'
  ],
  [
    'Что остаётся после пожертвования?',
    'Алексей Бахрушин собирал афиши, костюмы, письма и другие следы театральной жизни. В 1913 году он передал свой музей Императорской Академии наук. Спектакль заканчивался, но по сохранённым вещам и документам следующие поколения могли восстановить его историю.',
    'В Фанагории фонд «Вольное Дело» поддерживает работу археологической экспедиции с 2004 года. Рядом с раскопом появились лаборатории и библиотека. Благодаря этому путь находки продолжается после полевого сезона — её можно изучить, сопоставить с другими предметами и описать в научной публикации.'
  ]
];

const comparisonSources = [
  ['Третьяковская галерея. Дар Москве','https://www.tretyakovgallery.ru/about/history/peredacha-galerei-p-m-tretyakova-v-dar-moskve/'],
  ['Музей Фаберже. История собрания','https://fabergemuseum.ru/kollekczii/istoriya-sobraniya'],
  ['МХТ. Сцена в Камергерском переулке','https://mxat.ru/o-teatre/novosti/material/vozvrashchenie-v-kamergerskiy-rekonstruktsiya-osnovnoy-stseny-zavershena/'],
  ['Фонд Потанина. Конкурсы программы «Музей без границ»','https://fondpotanin.ru/press/news/startovali-konkursy-programmy-muzey-bez-granits-2026-27/'],
  ['«Владимирские ведомости». Мальцовское ремесленное училище','https://vedom.ru/news/2022/12/12/58059-kak-zarozhdalis-tradicii-otvetstvennogo-biznesa-vo-vladimirskoy'],
  ['Практический тур олимпиады «Робофест». Примеры заданий','https://tasks.olimpiada.ru/upload/files/tasks/5405/2023/5405-taskskrit-phys-7-11-prak-final-23-24.pdf'],
  ['Фонд Михаила Прохорова. Красноярская ярмарка книжной культуры','https://www.prokhorovfund.ru/projects/own/detail/169/'],
  ['Фанагорийская экспедиция. Помощь фонда','https://phanagoria.info/expedition/expedition-support/podderzhka-fondom-volnoe-delo/']
];

function museumStory(story) {
  const place = PLACES.find(item => item.id === story.place);
  return `<article class="museum-story">
    <a href="#map/${place.id}" aria-label="${esc(place.name)} на карте">${image(place.id,place.name)}</a>
    <div class="tag">${story.period}</div><h3>${story.title}</h3>
    <p>${story.text}</p>${textLink(place.name+' на карте','#map/'+place.id)}
  </article>`;
}

function epochPage() {
  const columns = ['Конец XIX – начало XX века','XXI век'];
  const rows = comparison.map(([question,past,present]) =>
    `<tr><th scope="row">${question}</th><td>${past}</td><td>${present}</td></tr>`).join('');
  const stacked = comparison.map(([question,past,present]) =>
    `<section><h3>${question}</h3><b>${columns[0]}</b><p>${past}</p><b>${columns[1]}</b><p>${present}</p></section>`).join('');
  return pagehead(titles.epochs,'Что общего у меценатов двух эпох? Сравним, кто выбирал проекты, как работали с художниками и учёными и что в итоге получали горожане.')+
    `<div class="content wrap epochs">
      <section><h2>Как частная коллекция становится музеем</h2>
      <div class="museum-pair">${museumStories.map(museumStory).join('')}</div>
      <p class="pair-note">В обоих городах публика получила доступ к произведениям из частных собраний. В Москве за дальнейшую судьбу дара взялся город. В Петербурге частный фонд сохранил собрание и создал для него музей.</p></section>
      <section class="means"><h2>Как была устроена помощь</h2>
      <table class="compare"><thead><tr><th scope="col">Вопрос</th><th scope="col">${columns[0]}</th><th scope="col">${columns[1]}</th></tr></thead><tbody>${rows}</tbody></table>
      <div class="compare-mobile">${stacked}</div></section>
      <div class="conclusion"><h2>В чём преемственность?</h2>
      <p>Преемственность особенно хорошо видна в практическом образовании. Для ученика владимирского училища первым шагом к профессии была работа в мастерской. Участник современной команды по робототехнике тоже осваивает инженерное дело, когда собирает и испытывает собственную конструкцию. За полтора столетия изменились инструменты и круг участников, а задача, которую помогли решить предприниматели, осталась узнаваемой.</p>
      <p>Изменился и порядок выбора проектов. Фонд Потанина даёт музейным командам возможность самим предлагать проекты. Но в 2002 году тот же Потанин лично выделил средства на покупку одного из вариантов «Чёрного квадрата» для Эрмитажа. Один предприниматель пользуется обеими формами поддержки. Поэтому по рассмотренным примерам можно говорить о том, как конкурсы и гранты дополнили традицию личного дара.</p>
      <p>У парка Сергея Галицкого своя роль в этом сравнении. Горожанин может прийти туда ради прогулки, тренировки или концерта в амфитеатре. На таком примере видна граница между меценатством в узком смысле — поддержкой искусства и науки — и более широким участием предпринимателя в жизни своего города.</p>
      <p>К инициативам отдельных предпринимателей добавляются программы компаний. Например, в Норильске промышленная компания оборудовала техническую лабораторию прямо в библиотеке.</p>
      ${textLink('Как устроена корпоративная социальная ответственность','#facts/business')}</div>
      <div class="sourcebox"><details><summary>Источники к сравнению</summary><ul>${comparisonSources.map(([name,url])=>'<li>'+linkOut(name,url)+'</li>').join('')}</ul></details></div>
    </div>`;
}
function eraTabs(active,kind) {
  return '<div class="tabs" role="group" aria-label="Период">'+Object.entries(eras).map(([id,label])=>'<button class="tab" data-'+kind+'="'+id+'" aria-pressed="'+(id===active)+'">'+label+'</button>').join('')+'</div>';
}
function peoplePage() {
  const people=PEOPLE.filter(p=>peopleEra==='all'||p.era===peopleEra);
  return pagehead(titles.people,'Истории предпринимателей, их собраний и учреждений, которые они поддерживали.')+'<section class="wrap content">'+eraTabs(peopleEra,'era')+'<div class="cards peoplegrid">'+people.map(personCard).join('')+'</div></section>';
}
function credit(id) {
  const c=IMAGES[id];
  return linkOut(c.credit,c.source)+' · '+(c.licenseUrl?linkOut(c.license,c.licenseUrl):esc(c.license));
}
function personPage(p) {
  const places=PLACES.filter(v=>v.people.includes(p.id));
  const [note, ...refKeys] = BIO_NOTES[p.id];
  const sources=[[p.source,p.url],...(p.moreSources || []),...refKeys.map(key=>REFERENCES[key])];
  return '<div class="wrap pagehead">'+crumbs(p.name,true)+'</div><article class="bio wrap content" style="padding-top:0"><figure>'+image(p.id,'Портрет. '+p.name,'portrait',true)+'<figcaption>'+credit(p.id)+'</figcaption></figure><div class="biotext"><div class="eyebrow">'+eras[p.era]+'</div><h1>'+esc(p.name)+'</h1><div class="date">'+esc(p.years)+'</div><p class="lead">'+esc(p.intro)+'</p>'+p.bio.map((s,i)=>'<p>'+esc(s)+'</p>'+(i===1?extraNote(note,places[0].id):'')).join('')+sourceDetails(sources,'Источники биографии')+'<h2>Места на карте</h2><div class="actions">'+places.map(v=>button(esc(v.name),'#map/'+v.id,true,pin)).join('')+'</div></div></article>';
}
function mapPage() {
  const options=[...new Set(PLACES.map(v=>v.category))].sort((a,b)=>a.localeCompare(b,'ru'));
  return pagehead(titles.map,'Для сравнения двух эпох я выбрал по пять мест для каждой. Включил только те проекты, для которых источники подтверждают вклад предпринимателя и результат его помощи. Выберите точку на карте или название в списке, чтобы узнать подробности.')+'<section class="wrap content map-content"><div class="maptools">'+eraTabs(mapEra,'mapera')+'<label>Сфера <select id="category"><option value="">Все сферы</option>'+options.map(v=>'<option '+(mapCategory===v?'selected ':'')+'value="'+esc(v)+'">'+esc(v)+'</option>').join('')+'</select></label></div><div class="atlaslayout"><div class="atlasview" id="atlas"></div><aside class="atlaspanel" aria-label="Места на карте" tabindex="-1"></aside></div></section>';
}
function visiblePlaces(){return PLACES.filter(v=>(mapEra==='all'||v.era===mapEra)&&(!mapCategory||v.category===mapCategory));}
function mapDates(v, compact=false) {
  const events = v.events || [[v.year, '']];
  const rows = events.map(([year, event]) =>
    '<span class="map-event"><time datetime="'+esc(year)+'">'+esc(year)+'</time><span>'+esc(event)+'</span></span>'
  ).join('');
  return '<span class="map-dates'+(compact?' compact':'')+'">'+rows+'</span>';
}
function selectedPlaceCard(v) {
  const officialLink = '<a class="button project-website" href="'+esc(v.website)+'" target="_blank" rel="noopener noreferrer">'+esc(v.websiteLabel)+'</a>';
  return '<button class="panelback" data-showlist>К списку мест</button><button type="button" class="viewpin" data-viewpin>Показать точку на карте</button><span class="tag">'+esc(v.city)+'</span><h2>'+esc(v.name)+'</h2>'+mapDates(v)+image(v.id,v.name,'placephoto')+'<p>'+esc(v.text)+'</p>'+extraNote(STORIES[v.id].note,v.id,true)+officialLink+'<h3>С этим местом связаны</h3>'+v.people.map(id=>'<a class="placeperson" href="#people/'+id+'">'+esc(PEOPLE.find(p=>p.id===id).name)+'</a>').join('')+sourceDetails([[v.source,v.url],...(v.moreSources || []),...STORIES[v.id].sources.map(k=>REFERENCES[k])],'Источники о месте');
}
// Keep the regional map data off reading pages. Ordered classic scripts also work in a local copy.
const atlasScripts = [
  'map-data/leaflet.js','map-data/geography.js','map-data/protomaps.js',
  'map-data/regional.js','map-data/basemap.js','map.js'
];
const atlasDownloads = new Map();
let mapRequest = 0;
function loadAtlasScript(url) {
  if (!atlasDownloads.has(url)) {
    const download = new Promise((resolve,reject) => {
      const script = document.createElement('script');
      script.async = false;
      script.onload = resolve;
      script.onerror = () => {
        script.remove();
        atlasDownloads.delete(url);
        reject(new Error(url));
      };
      script.src = url;
      document.head.appendChild(script);
    });
    atlasDownloads.set(url,download);
  }
  return atlasDownloads.get(url);
}
async function showMap(id,scrollCard=false) {
  const request = ++mapRequest;
  const container = document.getElementById('atlas');
  const selected=PLACES.find(v=>v.id===id);
  const items=visiblePlaces();
  const panel=document.querySelector('.atlaspanel');
  panel.innerHTML=selected?selectedPlaceCard(selected):'<span class="tag">Указатель</span><h2>Места на карте</h2>'+(items.length?items.map(v=>'<button class="placebtn" data-place="'+v.id+'">'+esc(v.name)+'<small>'+esc(v.city)+'</small>'+mapDates(v,true)+'</button>').join(''):'<p class="empty">В этой эпохе пока нет мест выбранной сферы.</p><button class="tab" data-reset>Сбросить фильтры</button>');
  panel.scrollTop=0;
  if(scrollCard){panel.focus({preventScroll:true});panel.scrollIntoView({block:'nearest'});if(window.matchMedia('(max-width:700px)').matches)panel.scrollIntoView({block:'start'});}
  if (!activeAtlas && !window.drawAtlas) {
    container.innerHTML = '<div class="map-status" role="status">Загружается карта…</div>';
  }
  try {
    await Promise.all(atlasScripts.map(loadAtlasScript));
  } catch {
    if (container.isConnected && request === mapRequest) {
      container.innerHTML = '<div class="map-status" role="status">Не удалось загрузить карту. Карточки мест доступны в списке. <button class="tab" data-map-retry>Повторить</button></div>';
    }
    return;
  }
  if (!container.isConnected || request !== mapRequest) return;
  if (!activeAtlas) container.replaceChildren();
  activeAtlas=drawAtlas(container,items,selected?.id||null,openMapPlace);
}
function openMapPlace(id) {
  if(location.hash==='#map/'+id){showMap(id,true);return;}
  location.hash='map/'+id;
}
function surveyPage() {
  return pagehead(titles.survey,'Каких российских меценатов знают участники и видят ли они связь между предпринимателями двух эпох?') +
    `<div class="content wrap survey">
      <section class="survey-overview" aria-labelledby="survey-participants">
        <h2 id="survey-participants">Кто участвовал</h2>
        <div><p><strong>44 человека</strong> заполнили анкету с 5 по 9 декабря 2026 года. Большинство опрошенных были младше 18 лет.</p></div>
      </section>
      <section class="survey-findings" aria-label="Основные результаты">
        <article><h2>Знакомо ли слово «меценатство»?</h2>
          <p>Около двух третей участников ответили, что могут объяснить его своими словами. Среди остальных чаще встречался ответ «Слышал(а) это слово, но затрудняюсь объяснить». Несколько человек встретили его впервые.</p>
        </article>
        <article><h2>Чьи имена узнают?</h2>
          <p>Среди меценатов прошлого участники чаще всего отмечали братьев Третьяковых. Из современных предпринимателей больше всего опрошенных указали, что знали о меценатской или благотворительной деятельности Сергея Галицкого до опроса. В обоих вопросах можно было выбрать несколько имён.</p>
          <div class="survey-links">${textLink('Третьяковская галерея на карте','#map/gallery')}${textLink('Парк «Краснодар» на карте','#map/krasnodar')}</div>
        </article>
      </section>
      <section class="survey-overview observation">
        <div><h2>Узнать фамилию и вспомнить дело</h2></div>
        <div><p>В списке меценатов братьев Третьяковых отметили 29 человек. Когда я попросил самостоятельно назвать любое учреждение, связанное с меценатством, 15 из этих 29 участников указали Третьяковскую галерею, ещё шестеро привели другие примеры. Восемь человек не назвали ни одного учреждения.</p>
          <p>Похожая картина сложилась с современными проектами. Из 19 человек, которые не выбрали ни одной фамилии современного предпринимателя, 12 слышали хотя бы об одном виде помощи бизнеса. Поэтому в атласе от портрета можно перейти к месту на карте и узнать, что именно сделал человек.</p>
          ${textLink('Посмотреть биографии','#people')}</div>
      </section>
      <section class="survey-result" aria-labelledby="survey-main-result">
        <div class="survey-stat"><strong>75 %</strong><span>участников видят преемственность хотя бы в малой мере</span></div>
        <div><h2 id="survey-main-result">Продолжается ли традиция?</h2>
        <p>Самым частым ответом на этот вопрос стало «Отчасти». В число тех, кто видит связь между эпохами, вошли также выбравшие «В значительной мере» и «В малой мере». Остальные считали, что традиция прервалась, или затруднились ответить.</p>
        <p>Так оценили преемственность участники этой анкеты. В разделе о двух эпохах можно сопоставить их мнение с конкретными делами меценатов.</p>${textLink('Перейти к сравнению эпох','#epochs')}</div>
      </section>
    </div>`;
}
function aboutPage() {
  const resources=[...Object.values(REFERENCES),...historySources,...comparisonSources,...[...PEOPLE,...PLACES].flatMap(p=>p.moreSources || []),...[...PLACES,...PEOPLE].map(v=>[v.source,v.url])].filter((s,i,a)=>a.findIndex(v=>v[1]===s[1])===i);
  return pagehead(titles.about,projectTitle)+'<section class="wrap content"><div class="article"><h2>Об исследовании</h2><p>«Атлас меценатства» — практическая часть учебно-исследовательской работы по обществознанию.</p><p>Автор — Арсений Раков, ученик 10 «А» класса '+school+'. Научный руководитель — Светлана Юрьевна Гурьянова.</p><p>Цель проекта — проследить преемственность российского меценатства на примерах предпринимателей конца XIX — начала XX века и XXI века. Сравнение опирается на примеры из истории музеев, театров, научных экспедиций и образовательных программ.</p><p>Парк «Краснодар» включён как пример того, как предприниматель может повлиять на городскую среду. Он помогает увидеть, где поддержка культуры соприкасается с более широкими общественными инициативами.</p></div><div class="sourcebox"><h2>Источники</h2><ul>'+resources.map(([name,url])=>'<li>'+linkOut(name,url)+'</li>').join('')+'</ul></div><div class="sourcebox"><details><summary>Фотографии и портреты</summary><p>Изображения уменьшены и сохранены в формате WebP.</p><ul>'+[...PEOPLE,...PLACES].map(v=>'<li>'+esc(v.name)+' — '+credit(v.id)+'</li>').join('')+'</ul></details></div></section>';
}
function render() {
  const [route='home',id] = location.hash.slice(1).split('/');
  const page=Object.hasOwn(titles,route)?route:'home';
  const p=page==='people'&&PEOPLE.find(v=>v.id===id);
  const selected=page==='map'&&PLACES.find(v=>v.id===id);
  const alreadyMap=lastPage==='map'&&page==='map';
  if(selected&&!visiblePlaces().includes(selected)){mapEra='all';mapCategory='';}
  const storyTitle=page==='facts'&&(id==='business'?'Корпоративная социальная ответственность':Object.hasOwn(STORIES,id)&&STORIES[id].title);
  document.title=(page==='home'?projectTitle:p?p.name:storyTitle||selected?.name||titles[page])+' · Атлас меценатства';
  nav.querySelectorAll('a').forEach(a=>{if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');});
  nav.classList.remove('open'); menu.setAttribute('aria-expanded','false');
  if(alreadyMap){
    document.querySelectorAll('[data-mapera]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mapera===mapEra)));
    document.getElementById('category').value=mapCategory;
    showMap(id,Boolean(selected));return;
  }
  if(lastPage==='map'&&activeAtlas){activeAtlas.remove?.();activeAtlas=null;}
  const routes={home:homePage,history:historyPage,epochs:epochPage,people:()=>p?personPage(p):peoplePage(),map:mapPage,facts:()=>factsPage(id),survey:surveyPage,about:aboutPage};
  main.innerHTML=routes[page]();
  if(page==='map')showMap(id,false);
  window.scrollTo({top:0,behavior:'instant'});
  if(lastPage)main.focus({preventScroll:true});
  if(selected && matchMedia('(max-width:700px)').matches) {
    document.querySelector('.atlaspanel')?.scrollIntoView({block:'start',behavior:'instant'});
  }
  lastPage=page;
}
function changeMapFilters(era,category) {
  mapEra=era;mapCategory=category;
  if(location.hash!=='#map')history.replaceState(null,'','#map');
  document.querySelectorAll('[data-mapera]').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.mapera===era)));
  document.getElementById('category').value=category;
  showMap(null);
}
document.querySelector('.skip').addEventListener('click',e=>{e.preventDefault();main.focus();});
menu.addEventListener('click',()=>menu.setAttribute('aria-expanded',String(nav.classList.toggle('open'))));
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&nav.classList.contains('open')){nav.classList.remove('open');menu.setAttribute('aria-expanded','false');menu.focus();}});
document.addEventListener('click',e=>{
  if(e.target.closest('#nav a') && nav.classList.contains('open')) {
    nav.classList.remove('open'); menu.setAttribute('aria-expanded','false');
  }
  const b=e.target.closest('button');
  if(!b)return;
  if(b.dataset.era){peopleEra=b.dataset.era;const top=window.scrollY;main.innerHTML=peoplePage();document.querySelector('[data-era="'+peopleEra+'"]').focus({preventScroll:true});window.scrollTo({top,behavior:'instant'});}
  if(b.hasAttribute('data-map-retry'))showMap(location.hash.split('/')[1]);
  if(b.dataset.mapera)changeMapFilters(b.dataset.mapera,mapCategory);
  if(b.dataset.place)openMapPlace(b.dataset.place);
  if(b.hasAttribute('data-showlist'))location.hash='map';
  if(b.hasAttribute('data-viewpin'))document.querySelector('.atlasview')?.scrollIntoView({block:'center'});
  if(b.hasAttribute('data-reset'))changeMapFilters('all','');
});
main.addEventListener('change',e=>{if(e.target.id==='category')changeMapFilters(mapEra,e.target.value);});
window.addEventListener('hashchange',render);
render();
