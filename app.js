'use strict';
const $ = id => document.getElementById(id);
const modal = $('dialog');
const safe = value => String(value??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const icon = key => `<span class="icon" aria-hidden="true">${icons[key]||''}</span>`;
const vector = new Set(['milk','rain','snow','cloud']);
const art = key => `<img src="${asset('art',key)}" alt="" draggable="false">`;
// A family photo of the real object replaces the drawing on its card (see Fotos).
const photoFor = key => localClips[key+'_foto']||clips[key+'_foto']||null;
const thumb = key => {const p=photoFor(key), src=p&&clipSrc(p);return `<img src="${src||asset('art',key)}" alt="" draggable="false"${src?' class="photo"':''}>`};
const fxDots = {drops:3,puffs:3,steam:3,zzz:3,glint:1,glow:1,flakes:7,rain:6,line:1};
// A picture that moves once when its word is heard (see animate). The square keeps effects on the drawing.
// bubble: the sound word («¡guau!») appears beside the picture when its name is heard.
const pic = (key,bubble=false) => {
  const c=cards.find(x=>x.key===key);
  const fx=c?.fx?`<span class="fx ${c.fx}" aria-hidden="true">${'<i></i>'.repeat(fxDots[c.fx]||0)}</span>`:'';
  const b=bubble&&c?.snd?`<span class="bubble" lang="${voice}" aria-hidden="true">${safe(sndShow(c))}</span>`:'';
  return `<span class="pic m-${c?.motion||'pop'}" data-k="${key}"><span class="sq">${thumb(key)}${fx}${b}</span></span>`;
};
const cap = t => t.charAt(0).toUpperCase()+t.slice(1);
const sndShow = (c,l=voice) => c.snd?(l==='es'?'¡'+cap(c.snd.es)+'!':cap(c.snd.ru)+'!'):'';
const askSound = (c,l=voice) => l==='es'?`¿Cómo hace ${articles[c.key]} ${wordOf(c,'es')}?`:(ruSay[c.key]?.[0]||`Как говорит ${wordOf(c,'ru')}?`);
const tellSound = (c,l=voice) => l==='es'?`${cap(articles[c.key])} ${wordOf(c,'es')} hace ¡${c.snd.es}!`:`${ruSay[c.key]?.[1]||cap(wordOf(c,'ru'))+' говорит'}: «${c.snd.ru}».`;
// Human recordings exist for every card in Spanish except a few, and in Russian where sources.js lists one.
for(const c of cards)c.voice={es:!noVoiceEs.has(c.key),ru:recordings.some(r=>r[0]===c.key)};
const asset = (type,key) => `media/${type}/${key}.${type==='art'?(vector.has(key)?'svg':'webp'):'mp3'}`;
const read = (key,fallback) => {
  try {return JSON.parse(localStorage.getItem('pp-'+key)) ?? fallback}
  catch {return fallback}
};
function save(key,value) {
  try {localStorage.setItem('pp-'+key,JSON.stringify(value))}
  catch {notice(L('El navegador no pudo guardar. Los cambios durarán solo esta sesión.','Браузер не сохранил изменения. Они действуют до закрытия страницы.'))}
}
const L=(es,ru)=>ui==='ru'?ru:es;
const phrase=(es,ru)=>voice==='ru'?ru:es;
const label=(arr,i=0)=>L(arr[i],arr[i+1]);
let ui=read('ui','es')==='ru'?'ru':'es';
let voice=read('sp',ui)==='ru'?'ru':'es';
let data=read('data',{});
let topic=0, idea=0, activity=0, current=0, page='jugar', query='', waitTimer;
let session=null, player=null, previousFocus, call=null, callTick, pending=null, clipFilter='all', clipQuery='';
// Family videos: shared ones live in the artifact (db + assets), local ones in this browser (IndexedDB).
let clips={}, localClips={}; const clipUrls={}, cloud={db:null,assets:null};
const tabs=[['jugar','Jugar','Игры','blocks'],['hoy','Semana','Неделя','star'],['palabras','Diario','Дневник','notebook-pen'],['videos','Fotos','Фото','camera'],['guia','Guía','Советы','book-open']];
const button=(action,txt,cls='',attr='')=>`<button type="button" data-action="${action}" class="${cls}" ${attr}>${txt}</button>`;
const link=(name,url)=>`<a href="${safe(url)}" target="_blank" rel="noopener noreferrer">${safe(name)}</a>`;
const day=(n=0)=>{const d=new Date();d.setDate(d.getDate()-n);return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
const all=()=>[...W,...Object.entries(data).filter(([k,v])=>/^words\/c_[a-z0-9_-]+$/i.test(k)&&v&&!v.gone)
  .map(([k,v])=>({id:k.slice(6),es:v.wes||'',ru:v.wru||'',own:true}))];
const names=w=>[w[ui],w[ui==='es'?'ru':'es']].filter(Boolean).map(safe).join(' · ');
const statusOf=(id,l)=>Number(data['words/'+id]?.[l])||0;
const targets=()=>{let a=all(),t=(data['meta/plan']?.targets||['day','esche','myach','sobaka']).map(id=>a.find(w=>w.id===id)).filter(Boolean);return t.length?t:[W[0]]};
function notice(msg=''){$('notice').hidden=!msg;$('notice').textContent=msg}
function put(key,patch){data[key]={...data[key],...patch};save('data',data)}
function stopVoice(){
  if(player){player.onerror=null;player.onended=null;try{player.pause()}catch{}if(player.tagName==='VIDEO')player.remove();player=null}
}
// quiet: a spoken prompt that must not show which picture it names.
function listen(key,quiet=false) {
  stopVoice();
  const card=cards.find(c=>c.key===key);
  if(!card||document.hidden)return;
  if($('soundStatus')){$('soundStatus').textContent='';$('soundStatus').className=''}
  const clip=clipFor(key);
  if(clip&&clipSrc(clip)){playClip(key,clip,quiet);return}
  if(!card.voice[voice]){if(!quiet)animate(key);sayIt(card);return}
  const track=new Audio(asset(voice,key));
  track.volume=0.65;
  player=track;
  const failed=()=>{
    if(player!==track)return;
    const w=cards.find(c=>c.key===key);
    const msg=L('Audio no disponible. Dilo tú. ','Звук недоступен. Произнесите слово сами. ')+w[voice];
    if(modal.open && $('soundStatus'))$('soundStatus').textContent=msg;
    else notice(msg);
  };
  track.onerror=failed;
  if(!quiet)animate(key);
  track.play().catch(failed);
}
// No human recording for this word in this language: the adult says it (or records it under Fotos).
function sayIt(card){
  const msg=L('Dilo tú: ','Скажите сами: ')+'«'+wordOf(card)+'»';
  const st=$('soundStatus');
  if(modal.open&&st){st.textContent=msg;st.className='say'}else notice(msg);
}
function animate(key){
  (modal.open?modal:document).querySelectorAll(`.pic[data-k="${key}"]`).forEach(el=>{
    el.classList.remove('play');void el.offsetWidth;el.classList.add('play','talk');
    el.onanimationend=e=>{if(e.target===el.querySelector('img'))el.classList.remove('play')};
  });
}
// A family video plays inside its picture; a small picture or a prompt plays only its sound.
function playClip(key,clip,quiet){
  const v=document.createElement('video');
  v.src=clipSrc(clip);v.playsInline=true;v.setAttribute('playsinline','');v.preload='auto';
  const host=!quiet&&[...(modal.open?modal:document).querySelectorAll(`.pic[data-k="${key}"] .sq`)].find(el=>(el.getBoundingClientRect?.().height||0)>=110);
  if(host){v.className='clip';host.append(v)}else{v.className='clipHidden';document.body.append(v)}
  player=v;
  const fail=()=>{if(player!==v)return;stopVoice();notice(L('No se pudo reproducir el video. Dilo tú: ','Видео не воспроизводится. Скажите сами: ')+wordOf(cards.find(c=>c.key===key)))};
  v.onerror=fail;
  v.onended=()=>{if(player===v)stopVoice()};
  const p=v.play();if(p)p.catch(fail);
}
function show(content,kind='sheet') {
  if(!modal.open) previousFocus=document.activeElement;
  modal.className=kind;
  modal.innerHTML=content;
  if(!modal.open) modal.showModal();
  document.body.classList.add('inDialog');
  modal.scrollTop=0;
  modal.querySelector('#title')?.focus({preventScroll:true});
}
function closeModal(){
  clearTimeout(session?.timeout);clearTimeout(session?.waitT);
  clearInterval(callTick);call=null;
  session=null;
  stopVoice();
  modal.close();
  modal.innerHTML='';
  document.body.classList.remove('inDialog');
  if(previousFocus?.isConnected)previousFocus.focus({preventScroll:true});
}
const title=(name)=>`<h2 id="title" tabindex="-1">${name}</h2>`;
const closeBtn=()=>button('close',icon('x'),'circle',`aria-label="${L('Cerrar','Закрыть')}"`);
function languageSelect(inGame=false){
  return `<label class="voice">${icon('volume-2')}<select id="${inGame?'gameVoice':'voice'}" aria-label="${L('Idioma del juego','Язык игры')}">
  <option value="es" ${voice==='es'?'selected':''}>Español</option>
  <option value="ru" ${voice==='ru'?'selected':''}>Русский</option></select>${icon('chevron-down')}</label>`;
}
function render() {
  clearInterval(waitTimer);
  stopVoice();
  document.documentElement.lang=ui;
  $('header').innerHTML=`<div class="wrap bar"><a class="brand" href="#jugar">${art('book')}First Words - Demi</a>
    <nav>${tabs.map(([id,es,ru,i])=>`<a href="#${id}" ${id===page?'aria-current="page"':''}>${icon(i)}${L(es,ru)}</a>`).join('')}</nav>
    <div class="locale" role="group" aria-label="${L('Idioma del menú','Язык меню')}">${['es','ru'].map(l=>button('menu:'+l,l==='es'?'ES':'RU','',`lang="${l}" aria-label="${l==='es'?'Español':'Русский'}" aria-pressed="${l===ui}"`)).join('')}</div></div>`;
  $('main').innerHTML=({jugar:home,hoy:week,palabras:diary,videos,guia:guide})[page]();
  $('foot').innerHTML=installCard()+`<div class="wrap row between">${icon('shield-check')}<span>${L('Diario privado en este navegador','Дневник хранится в этом браузере')}</span>${button('credits',L('Fuentes y créditos','Источники и авторы'),'text')}</div>`;
  if(page==='palabras')listWords();
}
// Install offer at the foot of the page. Only on the app's own web address: not inside Claude,
// not in the single-file edition, and not once it is running as an installed app.
let installPrompt=null, installed=false;
const onSite=(()=>{try{return 'serviceWorker' in navigator&&window.top===window&&!window.claude&&(location.protocol==='https:'||location.hostname==='localhost')}catch{return false}})();
const standalone=()=>!!(navigator.standalone||window.matchMedia?.('(display-mode: standalone)').matches);
function installCard(){
  if(!onSite||installed||standalone())return '';
  return `<div class="wrap installWrap"><section class="install" id="install"><img src="media/icon/icon-192.png" alt="" width="88" height="88">
    <div><h2>${L('Instala la app','Установите приложение')}</h2>
    <p>${L('Gratis, con su ícono y para usarla sin internet.','Бесплатно, со своим значком и для игры без интернета.')}</p></div>
    ${button('install',icon('download')+L('Instalar','Установить'),'primary')}</section></div>`;
}
async function install(){
  const p=installPrompt;
  // The browser allows its own install window once per event; without it, show the steps.
  if(p){installPrompt=null;try{await p.prompt();return}catch{}}
  const ua=navigator.userAgent||'';
  const ios=/iPhone|iPad|iPod/.test(ua)||(/Macintosh/.test(ua)&&navigator.maxTouchPoints>1);
  const steps=ios?L('Abre esta página en Safari.|Toca Compartir (el cuadrado con la flecha hacia arriba).|Elige «Agregar a inicio» y confirma.|Abre la app desde su ícono una vez, todavía con internet.','Откройте эту страницу в Safari.|Нажмите «Поделиться» (квадрат со стрелкой вверх).|Выберите «На экран „Домой“» и подтвердите.|Один раз откройте приложение со значка, пока есть интернет.')
    :/Android/.test(ua)?L('Abre esta página en Chrome.|Toca el menú ⋮, arriba a la derecha.|Elige «Instalar app» o «Agregar a pantalla de inicio» y confirma.','Откройте эту страницу в Chrome.|Нажмите меню ⋮ справа вверху.|Выберите «Установить приложение» или «Добавить на главный экран» и подтвердите.')
    :L('Abre esta página en Chrome o Edge.|Pulsa el ícono de instalar, a la derecha de la barra de direcciones, o búscalo en el menú del navegador.|Confirma con «Instalar».','Откройте эту страницу в Chrome или Edge.|Нажмите значок установки справа в адресной строке или найдите его в меню браузера.|Подтвердите: «Установить».');
  show(`<div class="row between"><img class="installIcon" src="media/icon/icon-192.png" alt="" width="64" height="64">${closeBtn()}</div>
    ${title(L('Cómo instalarla','Как установить'))}<ol>${steps.split('|').map(x=>`<li>${x}</li>`).join('')}</ol>
    <p>${L('Si ya la instalaste, ábrela desde el ícono del perro.','Если приложение уже установлено, откройте его со значка с собакой.')}</p>`);
}
window.addEventListener('beforeinstallprompt',e=>{e.preventDefault();installPrompt=e});
window.addEventListener('appinstalled',()=>{installed=true;installPrompt=null;$('install')?.parentElement.remove();notice(L('App instalada. Búscala por el ícono del perro.','Приложение установлено. Ищите значок с собакой.'))});
function go(){
  if(session){finish();return}
  if(modal.open)closeModal();
  page=tabs.find(t=>t[0]===location.hash.slice(1))?.[0]||'jugar';
  notice();render();window.scrollTo(0,0);
  if(location.hash==='#instalar')$('install')?.scrollIntoView({block:'center'});
}
const ideasList=(m)=>games.map((a,i)=>a[0]===m?button('idea:'+i,`${icon(m==='v'?'video':'hand')}<span>${label(a,1)}</span>${icon('chevron-right')}`,'ideaLink'):'').join('');
function home(){
  return `<div class="wrap home">
    <section class="hero">
      <div class="heroText"><p class="eyebrow">${icon('leaf')}${L('Juego sin pantalla','Игра без экрана')}</p>
      <h1>${label(games[idea],1)}</h1><p>${label(ideas[idea],1)}</p>
      <div class="row">${button('idea:'+idea,L('Cómo jugar','Как играть')+icon('arrow-right'),'primary') }
      ${button('shuffle',icon('shuffle')+L('Otro juego','Другая игра'),'text')}</div></div>
      <div class="heroImage">${art(ideas[idea][0])}</div>
    </section>
    <section><div class="row between heading"><div><h2>${L('Juntos en pantalla','Вместе у экрана')}</h2>
    <p>${L('Siempre con un adulto · Hasta 2 min','Всегда со взрослым · До 2 минут')}</p></div>${languageSelect()}</div>
    <div class="modes">${modes.map((mode,i)=>button('mode:'+i,
      `<span class="picture">${art(mode[4])}</span><span class="cardText"><strong>${label(mode)}</strong><small>${label(mode,2)}</small></span><span class="go">${icon('arrow-right')}</span>`,'mode tone'+i)).join('')}</div></section>
    <section class="call"><div><p class="eyebrow">${icon('video')}${L('Videollamada','Видеозвонок')}</p>
      <h2>${L('Llamada guiada, paso a paso','Звонок по шагам')}</h2>
      <p>${L('Seis momentos cortos para hablar con él a distancia: las mismas tarjetas o juguetes en las dos casas y un adulto a su lado.','Шесть коротких шагов для разговора на расстоянии: одинаковые карточки или игрушки в обоих домах и взрослый рядом с малышом.')}</p>
      ${button('call:prep',L('Preparar la llamada','Подготовить звонок')+icon('arrow-right'),'primary')}</div>
      <div class="callPics" aria-hidden="true">${topicCards().map(c=>thumb(c.key)).join('')}</div></section>
    <section class="more"><h2>${L('Para jugar en familia','Семейные игры')}</h2>
    <details><summary>${L('Sin pantalla','Без экрана')}</summary><div class="grid">${ideasList('p')}</div></details>
    <details><summary>${L('Ideas para videollamada','Идеи для видеосвязи')}</summary><div class="grid">${ideasList('v')}</div></details></section></div>`;
}
function showIdea(i){
  const a=games[i];
  show(`<div class="row between"><p class="eyebrow">${a[0]==='p'?L('Sin pantalla','Без экрана'):L('Videollamada','Видеосвязь')}</p>${closeBtn()}</div>
    ${title(label(a,1))}<ol>${label(a,3).split('|').map(x=>`<li>${x}</li>`).join('')}</ol>
    <p class="quote" lang="${voice}">${phrase(a[6],a[5])}</p>
    <p>${L('Sigue su interés. Una mirada o un gesto también cuentan.','Следуйте за интересом малыша. Взгляд или жест — тоже ответ.')}</p>
    ${button('close',L('Listo','Готово'),'primary wide')}`);
}
function setup(){
  const m=modes[activity];
  show(`<div class="row between"><p class="eyebrow">${icon('hand')}${L('Para el adulto','Для взрослых')}</p>${closeBtn()}</div>
  ${title(label(m))}<p>${label(m,5)}</p>
  <div class="row between"><b>${L('Idioma del juego','Язык игры')}</b>${languageSelect(true)}</div>
  <label class="field">${L('Palabras para explorar','Слова для игры')}${topicSelect('topic')}</label>
  <div class="samples">${deckFor().map(c=>button('say:'+c.key,pic(c.key)+`<span lang="${voice}">${safe(wordOf(c))}</span>`+
    (activity===3?`<small lang="${voice}">${safe(sndShow(c))}</small>`:'')+
    (!c.voice[voice]&&!clipFor(c.key)?`<small class="tu">${L('dilo tú','скажите сами')}</small>`:''))).join('')}</div>
  <p class="soft">${L('Tres turnos o dos minutos. Siéntate a su lado: tú nombras, él señala y tú tocas si hace falta. Pantalla grande, sin reflejos y volumen bajo.','Три хода или две минуты. Сядьте рядом: вы называете, малыш показывает, а нажать можете вы. Большой экран без бликов и тихий звук.')}</p>
  <p id="soundStatus" role="status"></p>
  ${button('start',L('Empezar juntos','Начать игру')+icon('arrow-right'),'primary wide')}
  ${button('offline',L('Prefiero jugar sin pantalla','Лучше без экрана'),'text wide')}`);
}
function topicCards(i=topic){return topics[i][2].split(' ').map(k=>cards.find(c=>c.key===k))}
const byLevel=()=>topics.map((_,i)=>i).sort((a,b)=>topics[a][5]-topics[b][5]||a-b);
function topicSelect(id){
  return `<select id="${id}">${levels.map((lv,l)=>`<optgroup label="${safe(label(lv))}">${topics.map((t,i)=>t[5]===l+1?`<option value="${i}" ${i===topic?'selected':''}>${safe(label(t))}</option>`:'').join('')}</optgroup>`).join('')}</select>`;
}
// «¿Cómo hace…?» uses the topic's words that have a sound, then the nearest ones in level order.
function soundDeck(){
  const deck=topicCards().filter(c=>c.snd), order=byLevel(), from=order.indexOf(topic);
  for(const i of [...order.slice(from),...order.slice(0,from)])
    for(const c of topicCards(i))if(deck.length<3&&c.snd&&!deck.includes(c)&&!deck.some(d=>d.z===c.z))deck.push(c);
  return deck;
}
const deckFor=()=>activity===3?soundDeck():topicCards();
function start(){
  if(session)return;
  stopVoice();
  session={deck:deckFor(),index:0,until:Date.now()+120000,timeout:setTimeout(finish,120000)};
  turn();
}
function turn(){
  const s=session;
  s.card=s.deck[s.index];
  const other=s.deck[(s.index+1+Math.floor(Math.random()*2))%3];
  s.options=Math.random()<.5?[s.card,other]:[other,s.card];
  s.reveal=activity===2;
  s.said=false;
  clearTimeout(s.waitT);
  board();
  if(activity===1&&!s.muted)listen(s.card.key,true);
  if(activity===3)s.waitT=setTimeout(()=>{if(session===s&&!s.said&&$('hint'))$('hint').textContent=L('Ahora toca la imagen: suena el nombre y aparece el sonido.','Теперь нажмите на картинку: прозвучит слово и появится звук.')},5000);
}
function revealSound(){
  const s=session;
  if(!s.said){s.said=true;clearTimeout(s.waitT);board()}
  if(s.muted)return animate(s.card.key);
  sayWithSound(s.card.key);
}
// The family's own recording of the sound («¡muu!»), then the name, as in «la vaca hace muu».
const soundKey=(key,lang=voice)=>key+'_snd_'+lang;
const soundFor=(key,lang=voice)=>localClips[soundKey(key,lang)]||null;
function sayWithSound(key){
  const c=soundFor(key), src=c&&clipSrc(c);
  if(!src)return listen(key);
  stopVoice();
  const a=new Audio(src), s=session;
  player=a;animate(key);
  const next=()=>{if(player!==a)return;player=null;setTimeout(()=>{if(session===s&&!player)listen(key)},350)};
  a.onended=next;a.onerror=next;
  const p=a.play();if(p)p.catch(next);
}
function board(){
  const s=session, c=s.card;
  const single=activity===0||activity===3||s.reveal;
  const heading=activity===3?`<span lang="${voice}">${safe(askSound(c))}</span>`:activity===0?L('Toca y escucha','Нажми и слушай'):s.reveal?L('Mira conmigo','Посмотри со мной'):activity===1?L('¿Dónde está?','Где это?'):L('¿Cuál viste?','Что ты видел?');
  const tile=w=>button('choose:'+w.key,pic(w.key,activity===0||activity===3)+(single?`<strong lang="${voice}">${safe(wordOf(w))}</strong>`:''),'tile'+(activity===3&&s.said?' said':''),`aria-label="${safe(wordOf(w))}" lang="${voice}"`);
  const hint=activity===3?(s.said?`<span lang="${voice}">${safe(tellSound(c))}</span>`:L('Pregunta y espera. Cualquier sonido, mirada o gesto es su turno.','Спросите и подождите. Любой звук, взгляд или жест — это его ход.')+'<span class="waitbar" aria-hidden="true"><i></i></span>')
    :single?`<span lang="${voice}">${c.snd&&activity===0?safe(sndShow(c))+' ':''}${phraseOf(c)}</span>`:L('También puedes señalar.','Можно показать пальцем.');
  show(`<div class="gameWrap">
    <div class="row between gameTop">${button('finish',icon('circle-stop')+L('Terminar','Закончить'),'stop')}<span class="dots" aria-hidden="true">${s.deck.map((_,i)=>`<i class="${i===s.index?'here':''}"></i>`).join('')}</span>
    ${button('mute',icon(s.muted?'ear':'volume-2')+L(s.muted?'Activar voz':'Silenciar',s.muted?'Вкл. звук':'Без звука'),'stop',`aria-pressed="${!!s.muted}"`)}</div>
    <div class="question">${title(heading)}
    ${activity===1?button('repeat',icon('volume-2')+`<span lang="${voice}">${safe(wordOf(c))}</span>`,'repeat',s.muted?'disabled':''):''}</div>
    <div class="tiles ${single?'one':'pair'}">${(single?[c]:s.options).map(tile).join('')}</div>
    <div class="feedback"><p id="hint" aria-live="polite">${hint}</p><p role="status" id="soundStatus"></p></div>
    <div class="controls row">
    ${activity===2&&!s.reveal?button('look',icon('rotate-ccw')+L('Volver a ver','Посмотреть'),'text'):''}
    ${activity===3&&!s.said?button('show',L('Mostrar el sonido','Показать звук')+icon('arrow-right'),'primary'):s.reveal?button('hide',L('Ocultar y buscar','Спрятать и найти')+icon('arrow-right'),'primary'):
      button('next',(s.index===2?L('A descansar','Отдохнуть'):L('Siguiente','Дальше'))+icon('arrow-right'),'primary')}</div></div>`,'game');
}
function choose(key,b){
  const s=session, w=s.deck.find(c=>c.key===key);
  if(!w)return;
  if(activity===3)return revealSound();
  if(!s.muted)(activity===0?sayWithSound:listen)(key);
  if(activity===0||s.reveal)return;
  modal.querySelectorAll('.tile').forEach(el=>el.classList.remove('picked'));
  b.classList.add('picked');
  const right=key===s.card.key;
  $('hint').innerHTML=`<span lang="${voice}">${right?(w.snd?safe(sndShow(w))+' ':'')+phraseOf(w):safe(wordOf(w))}</span>`+
    (right?'':(activity===1?phrase(' · ¿Dónde está? ',' · Где? ')+safe(wordOf(s.card)):L(' · Mira de nuevo',' · Посмотри ещё раз')));
}
function finish(){
  if(!session||session.done)return;
  session.done=true;
  clearTimeout(session.timeout);clearTimeout(session.waitT);stopVoice();
  show(`<div class="end">${icon('leaf') }${title(L('Ahora, sin pantalla','Теперь без экрана'))}
    <p>${activity===3?L('Busquen juntos un animal de juguete o algo que suene y hagan su sonido. Espera a que él lo intente.','Найдите вместе игрушечное животное или то, что звучит, и издайте его звук. Подождите, пока малыш попробует.'):label(topics[topic],3)}</p>
    ${button('adult',L('Volver al menú de adultos','Вернуться в меню для взрослых'),'text')}</div>`,'game');
}
function adultReturn(){
  if(!session?.done)return;
  const a=3+Math.floor(Math.random()*5),b=2+Math.floor(Math.random()*4);
  session.answer=a+b;
  show(`<div class="end">${title(L('Para el adulto','Для взрослых'))}
    <label class="field">${L('Resuelve para volver al menú','Решите пример, чтобы вернуться')}<b>${a} + ${b}</b>
    <input id="answer" type="text" inputmode="numeric" maxlength="2" autocomplete="off"></label>
    <span role="status" id="answerStatus"></span>${button('return',L('Volver al menú','В меню'),'primary')}</div>`,'game');
  $('answer').focus();
}


// Adult tools. A game tap never changes these records.
function reps(id,d=day()){return data['reps/'+d+'_'+id]?.n||0}
const heading=(name,copy,extra='')=>`<div class="row between heading"><div><h1>${name}</h1><p>${copy}</p></div>${extra}</div>`;
function week(){
  const t=targets();
  if(current>=t.length)current=0;
  const w=t[current], n=reps(w.id), phrases=w['p'+voice]||[], card=cardOf(w);
  const days=[6,5,4,3,2,1,0].map(i=>{
    const d=day(i),date=new Date(d+'T12:00:00');
    return [date.toLocaleDateString(ui,{weekday:'short'}),Object.keys(data).filter(k=>k.startsWith('reps/'+d+'_')).reduce((sum,k)=>sum+Number(data[k].n||0),0)];
  });
  const max=Math.max(...days.map(d=>d[1]),1);
  const tip=tips[new Date().getDay()];
  return `<div class="wrap simple">${heading(L('Palabras de la semana','Слова недели'),L('Elige hasta seis con la estrella del diario.','Отметьте звёздочкой до шести слов в дневнике.'),languageSelect())}
    <div class="row picks">${t.map((item,i)=>button('pick:'+i,safe(item[voice]||item.es||item.ru),'',`aria-pressed="${i===current}"`)).join('')}</div>
    <section class="panel feature">
    ${card?pic(card.key):''}
    <div><h2 lang="${voice}">${safe(w[voice]||w.es||w.ru)}</h2>
    <p>${names(w)}</p>
    ${phrases.length?`<p class="example" lang="${voice}">${safe(phrases[n%phrases.length])}</p>`:''}
    <div class="row">${button('count',L('La dije','Произнесено')+' · '+n,'primary') }
    ${n?button('undo',icon('minus')+L('Quitar una','Убрать одно')):''}
    ${card?button('say:'+card.key,icon('volume-2')+safe(wordOf(card))):''}</div></div></section>
    <div class="grid"><section class="panel"><h2>${label(tip)}</h2><p>${label(tip,2)}</p>
    ${button('wait',icon('clock')+L('Pausa opcional · 10 s','Пауза по желанию · 10 с'))}
    <p id="waiting">${L('Si responde antes, contesta en ese momento.','Если ребёнок ответит раньше, сразу откликнитесь.')}</p></section>
    <section class="panel"><h2>${L('Últimos siete días','Последние семь дней')}</h2>
    <p>${L('Veces que anotaste haber dicho una palabra.','Сколько раз вы отметили, что произнесли слово.')}</p>
    <div class="bars">${days.map(([d,num])=>`<div><b>${num}</b><i style="height:${Math.max(3,num/max*76)}px"></i>${d}</div>`).join('')}</div></section></div>
    ${nextStep()}${levelPanel()}
    </div>`;
}
const cardOf=w=>cards.find(c=>c.id===w.id)||(w.key&&cards.find(c=>c.key===w.key))||null;
const stateOf=id=>Math.max(statusOf(id,'es'),statusOf(id,'ru'));
// Consonant sounds of a word, so that the next words can start with sounds the child already says.
const RU={'б':'b','п':'p','м':'m','в':'v','ф':'f','д':'d','т':'t','н':'n','л':'l','р':'r','г':'g','к':'k','х':'h','з':'z','с':'s','ж':'zh','ш':'sh','щ':'sh','ч':'ch','ц':'ts','й':'j','я':'j','ю':'j','е':'j','ё':'j'};
function soundsOf(word){
  const w=String(word||'').toLowerCase().replace(/[^a-zñáéíóúüа-яё]/g,''), out=[];
  for(let i=0;i<w.length;i++){
    const c=w[i],n=w[i+1]||'';
    if(c in RU){if(!('яюеё'.includes(c)&&i>0&&!'ьъаоуыиэяюеё'.includes(w[i-1])))out.push(RU[c]);continue}
    if('аоуыиэьъaeiouáéíóúüh'.includes(c))continue;
    if(c==='c'&&n==='h'){out.push('ch');i++;continue}
    if(c==='l'&&n==='l'){out.push('j');i++;continue}
    if(c==='r'&&n==='r'){out.push('r');i++;continue}
    if(c==='q'){out.push('k');if(n==='u')i++;continue}
    if(c==='c'){out.push('eéií'.includes(n)?'s':'k');continue}
    if(c==='g'){if('eéií'.includes(n))out.push('h');else{out.push('g');if(n==='u'&&'eéií'.includes(w[i+2]||''))i++}continue}
    out.push({j:'h',z:'s',v:'b','ñ':'n',y:i===w.length-1?'':'j',x:'ks'}[c]??c);
  }
  return out.filter(Boolean);
}
// A Spanish h is silent: «hoja» and «huevo» start with a vowel sound.
const firstSound=word=>{const w=String(word).replace(/^[¡«"\s]*h(?=[aeiouáéíóú])/i,'');return /^[¡«"\s]*[aeiouáéíóúüаоуыиэ]/i.test(w)?'V':(soundsOf(w)[0]||'V')};
// Three words for this week: first those he understands, then those that start with his sounds, earlier levels first.
function suggest(n=3){
  const said=new Set(['V']);
  for(const w of all())for(const l of ['es','ru'])if(w[l]&&statusOf(w.id,l)===2)for(const x of soundsOf(w[l]))said.add(x);
  const out=[],seen=new Set(targets().map(w=>w.id));
  byLevel().forEach(ti=>{
    for(const c of topicCards(ti))for(const id of [c.id,c.z]){
      const w=id&&W.find(x=>x.id===id);
      if(!w||seen.has(w.id))continue;
      seen.add(w.id);
      const st=stateOf(w.id);
      if(st===2)continue;
      out.push({w,c,st,easy:said.has(firstSound(w[voice]||w.es||w.ru)),snd:!!(w.sound||w.id==='bah'),lvl:topics[ti][5],pos:out.length});
    }
  });
  out.sort((a,b)=>(b.st-a.st)||(b.easy-a.easy)||(a.lvl-b.lvl)||(b.snd-a.snd)||(a.pos-b.pos));
  // At most two sound words, so that names keep growing too.
  const pick=[];let snd=0;
  for(const x of out){if(pick.length>=n)break;if(x.snd&&snd>=Math.max(1,n-1))continue;if(x.snd)snd++;pick.push(x)}
  return pick;
}
function nextStep(){
  const list=suggest();
  if(!list.length)return '';
  const tag=x=>[x.st===1&&L('Ya la entiende','Уже понимает'),x.easy&&L('Empieza con un sonido que ya usa','Начинается со звука, который он уже говорит'),x.snd&&L('Sonido de animal o cosa','Звукоподражание')].filter(Boolean).join(' · ');
  return `<section class="panel next"><h2>${L('Siguiente paso','Следующий шаг')}</h2>
    <p>${L('Tres palabras nuevas para practicar, elegidas con lo que anotaste en el diario.','Три новых слова для практики, выбранные по записям в дневнике.')}</p>
    <div class="sugg">${list.map(x=>`<div class="sug">${thumb(x.c.key)}<div><strong lang="${voice}">${safe(x.w[voice]||x.w.es||x.w.ru)}</strong><small>${tag(x)||safe(label(levels[x.lvl-1]))}</small></div></div>`).join('')}</div>
    ${button('plan:'+list.map(x=>x.w.id).join(','),L('Practicar estas tres','Учить эти три')+icon('arrow-right'),'primary')}
    <p class="soft">${L('Dilas muchas veces al día, en juegos y rutinas distintas, sin pedirle que las repita. Cuando las diga, márcalo en el diario y aparecerán otras.','Говорите их много раз в день, в разных играх и делах, не требуя повторять. Когда малыш их скажет, отметьте в дневнике, и появятся новые.')}</p></section>`;
}
function levelPanel(){
  const dot=id=>`<i class="d${stateOf(id)}"></i>`;
  return `<section class="panel levels"><h2>${L('Avance por niveles','Прогресс по уровням')}</h2>
    <p>${L('Según lo que marcaste en el diario. Toca un tema para jugar con él o elegirlo para la semana.','По отметкам в дневнике. Нажмите на тему, чтобы поиграть или выбрать её на неделю.')}</p>
    ${levels.map((lv,l)=>{
      const ids=[...new Set(topics.filter(t=>t[5]===l+1).flatMap(t=>t[2].split(' ')).map(k=>cards.find(c=>c.key===k).id))];
      const und=ids.filter(id=>stateOf(id)>=1).length, say=ids.filter(id=>stateOf(id)===2).length;
      return `<div class="level"><div class="row between"><b>${safe(label(lv))}</b><span>${L(`Dice ${say} · Entiende ${und} · de ${ids.length}`,`Говорит ${say} · Понимает ${und} · из ${ids.length}`)}</span></div>
      <div class="meter" aria-hidden="true"><i style="width:${say/ids.length*100}%"></i><i class="u" style="width:${(und-say)/ids.length*100}%"></i></div>
      <div class="chips">${topics.map((t,i)=>t[5]===l+1?button('lvtopic:'+i,`<span>${safe(label(t))}</span><span class="dots3" aria-hidden="true">${topicCards(i).map(c=>dot(c.id)).join('')}</span>`,'chip'):'').join('')}</div></div>`;
    }).join('')}</section>`;
}
function topicSheet(i){
  const st=id=>[L('Sin anotar','Нет записи'),L('Entiende','Понимает'),L('Dice','Говорит')][stateOf(id)];
  show(`<div class="row between"><p class="eyebrow">${safe(label(levels[topics[i][5]-1]))}</p>${closeBtn()}</div>
    ${title(safe(label(topics[i])))}
    <div class="samples">${topicCards(i).map(c=>`<span class="sample">${thumb(c.key)}<span lang="${voice}">${safe(wordOf(c))}</span><small>${st(c.id)}</small></span>`).join('')}</div>
    <p>${safe(label(topics[i],3))}</p>
    ${button('playtopic:'+i,L('Jugar con este tema','Играть с этой темой')+icon('arrow-right'),'primary wide')}
    ${button('targettopic:'+i,L('Usar como palabras de la semana','Сделать словами недели'),'wide')}`);
}
function counts(){
  let a=all();
  return ['es','ru'].map(l=>a.filter(w=>w[l]&&statusOf(w.id,l)===2).length);
}
function diary(){
  let [es,ru]=counts();
  return `<div class="wrap simple">
    ${heading(L('Diario de palabras','Дневник слов'),L('Anota lo que observas al jugar y hablar en familia.','Записывайте свои наблюдения за игрой и общением в семье.'),button('summary',icon('copy')+L('Ver resumen','Сводка')))}
    <div class="panel totals"><h2>${L('Palabras que dice','Слова, которые произносит')}</h2>
    <p class="big">${es} ES <span>+</span> ${ru} RU <span>=</span> ${es+ru}</p>
    <p>${L('Se cuentan las dos formas si usa ambos idiomas. Este registro familiar no evalúa el desarrollo.','Если малыш говорит слово на двух языках, учитываются обе формы. Дневник не оценивает развитие.')}</p></div>
    <details class="panel" id="addWord"><summary>${L('Agregar palabra','Добавить слово')}</summary>
    <form id="newWord"><div class="grid"><label>Español<input name="es" lang="es" maxlength="40" autocomplete="off"></label><label>Русский<input name="ru" lang="ru" maxlength="40" autocomplete="off"></label></div>
    <p>${L('Escribe una o ambas formas y después marca qué entiende o dice.','Введите слово на одном или двух языках, затем отметьте, понимает малыш его или произносит.')}</p>
    <button class="primary">${L('Guardar','Сохранить')}</button></form></details>
    <label class="field">${L('Buscar en el diario','Поиск в дневнике')}<input type="search" id="filter" value="${safe(query)}" autocomplete="off"></label>
    <p>${L('Toca cada idioma para cambiar entre «Sin anotar», «Entiende» y «Dice».','Нажмите на язык, чтобы выбрать «Нет записи», «Понимает» или «Говорит».')}</p>
    <div id="words"></div></div>`;
}
function listWords(){
  const ids=targets().map(w=>w.id);
  const labels=[L('Sin anotar','Нет записи'),L('Entiende','Понимает'),L('Dice','Говорит')];
  const result=all().filter(w=>[w.es,w.ru,w.id==='mashina'?'coche':''].join(' ').toLowerCase().includes(query.trim().toLowerCase()));
  $('words').innerHTML=result.map(w=>`<div class="wordRow">
    ${button('star:'+w.id,icon('star'),'star',`aria-pressed="${ids.includes(w.id)}" aria-label="${L('Practicar','Повторять')} ${names(w)}"`)}
    <strong>${names(w)} ${w.own?button('delete:'+w.id,L('Borrar','Удалить'),'text small'):''}</strong>
    <div class="states">${['es','ru'].map(l=>{
      const num=statusOf(w.id,l);
      return button('state:'+w.id+':'+l,l.toUpperCase()+' · '+labels[num],'s'+num,w[l]?'':'disabled');
    }).join('')}</div></div>`).join('')||L('Sin coincidencias','Нет совпадений');
}
function report(){
  const [es,ru]=counts();
  const lines=[L('Notas familiares','Семейные заметки')+' · '+day(),es+' ES + '+ru+' RU'];
  for(const lang of ['es','ru']){
    for(const num of [2,1]){
      const words=all().filter(w=>w[lang]&&statusOf(w.id,lang)===num).map(w=>w[lang]);
      lines.push(lang.toUpperCase()+' · '+(num===2?L('Dice','Говорит'):L('Entiende sin decir','Понимает, пока не говорит'))+' — '+(words.join(', ')||'—'));
    }
  }
  lines.push('',L('Observaciones para comentar en consulta','Для обсуждения с врачом'));
  for(const [k,es,ru] of checks)lines.push(L(es,ru)+' '+({y:L('Sí','Да'),n:L('No','Нет'),q:L('No sé','Не знаю')}[data['check/'+k]?.a]||'—'));
  return lines.join('\n');
}
function summary(){
  show(`<div class="row between">${title(L('Resumen familiar','Сводка для семьи'))}${closeBtn()}</div>
    <textarea id="summary" rows="12" readonly aria-label="${L('Resumen','Сводка')}">${safe(report())}</textarea>
    <p>${L('Incluye datos privados. Solo se copia cuando lo pides.','Здесь личные данные. Копирование только по вашей команде.')}</p>
    ${button('copy',L('Copiar resumen','Скопировать'),'primary wide')}`);
}
function guide(){
  return `<div class="wrap simple">
    ${heading(L('Guía para la familia','Советы для семьи'),L('Elige una idea y pruébala en una rutina de casa.','Выберите один приём и попробуйте его дома.'))}
    <section class="panel"><h2>${L('Cómo acompañarlo','Как играть вместе')}</h2>
    ${evidence.map(([es,ru,desc,descRu,...links])=>`<details><summary>${L(es,ru)}</summary><p>${L(desc,descRu)}</p><div class="row refs">${links.map(a=>link(...a)).join('')}</div></details>`).join('')}</section>
    <section class="panel"><h2>${L('Ideas para conversar','Идеи для общения')}</h2>
    ${tips.map(t=>`<details><summary>${label(t)}</summary><p>${label(t,2)}</p></details>`).join('')}</section>
    <section class="panel"><h2>${L('Para la consulta','К визиту к врачу')}</h2>
    <p>${L('Estas preguntas sirven para recordar ejemplos a los 2 años. No son una prueba clínica. Si ha perdido habilidades o te preocupa la audición o el lenguaje, coméntalo pronto con el pediatra.','Эти вопросы помогают вспомнить примеры к двум годам. Это не медицинская оценка. Если ребёнок потерял навыки или вас беспокоит его слух или речь, обратитесь к педиатру.')}</p>
    ${checks.map(([k,es,ru])=>`<div class="checkrow"><span>${L(es,ru)}</span><div class="row">${[['y','Sí','Да'],['n','No','Нет'],['q','No sé','Не знаю']].map(([v,x,y])=>button('check:'+k+':'+v,L(x,y),'',`aria-pressed="${data['check/'+k]?.a===v}"`)).join('')}</div></div>`).join('')}
    ${button('summary',L('Ver resumen','Сводка'),'primary')}
    </section>
    <section class="panel"><h2>${L('Privacidad','Конфиденциальность')}</h2>
    <p>${L('El diario solo está en este navegador y puede perderse si borras sus datos o cambias de dispositivo o archivo. Cualquier persona con acceso al navegador podría leerlo. No hay cuenta, micrófono, cámara ni analítica. Las fotos y los videos de casa que subas a la app los ve quien tenga acceso a ella; los que se guardan en el navegador quedan solo en ese dispositivo. Los enlaces de las fuentes abren sitios externos.','Дневник хранится в этом браузере и может пропасть при очистке данных или смене устройства или файла. Любой пользователь браузера может его прочесть. Нет аккаунта, микрофона, камеры или аналитики. Домашние фото и видео, загруженные в приложение, видят все, у кого есть доступ; сохранённые в браузере остаются только на этом устройстве. Ссылки на источники открывают внешние сайты.')}</p>
    ${button('reset',L('Borrar registros locales','Удалить местные записи'),'text')}</section></div>`;
}
function credits(){
  show(`<div class="row between">${title(L('Fuentes y créditos','Источники и авторы'))}${closeBtn()}</div>
    <p>${L('La guía reúne los estudios y las recomendaciones para familias.','Исследования и рекомендации собраны в разделе советов.')}</p>
    ${button('guide',L('Consultar estudios','К исследованиям'))}
    <h3>${L('Ilustraciones','Иллюстрации')}</h3>
    <p>© 2012 Art4Apps.org · © 2022 Timothée Giet · ${link('CC BY-SA 4.0','https://creativecommons.org/licenses/by-sa/4.0/')} · ${link('KDE / README',sourceBase+'words/words-webp/README')} · ${link('block.webp',sourceBase+'words/words-webp/block.webp')}</p>
    <p>${L('Leche, lluvia, nieve y nube: dibujos propios de First-Words, CC BY-SA 4.0.','Молоко, дождь, снег и облако: собственные рисунки First-Words, CC BY-SA 4.0.')}</p>
    <h3>${L('Grabaciones en español','Записи на испанском')}</h3>
    <p>© 2011 Smart4Kids.com · ${link('CC BY-SA',sourceBase+'voices/LICENSE')} · OGG → MP3</p>
    <h3>${L('Grabaciones en ruso','Записи на русском')}</h3>
    <p>Wikimedia Commons · ${link('Russian Intensive · MP3',voiceSource)}</p>
    <h3>${L('Por palabra','По словам')}</h3>
    ${cards.map(c=>{const r=recordings.find(x=>x[0]===c.key);return `<details><summary>${safe(c.es)} · ${safe(c.ru)}</summary>
      <p>${vector.has(c.key)?L('Dibujo propio','Свой рисунок'):link('Art4Apps',sourceBase+'words/words-webp/'+c.key+'.webp')} · ${c.voice.es?link('Smart4Kids',sourceBase+'voices/es/words/'+c.key+'.ogg'):L('sin grabación en español','нет записи на испанском')} · ${r?`${link(r[1],r[5])} © ${safe(r[2])} · ${link(r[3],r[4])}`:L('sin grabación en ruso','нет записи на русском')}</p></details>`}).join('')}
    <p>${link('Nunito · OFL','https://github.com/google/fonts/tree/main/ofl/nunito')} · ${link('Lucide · ISC / MIT','https://github.com/lucide-icons/lucide/blob/main/LICENSE')}</p>`);
}


// ---------- Family videos ----------
const clipKey=(key,lang)=>key+'_'+lang;
const clipFor=(key,lang=voice)=>localClips[clipKey(key,lang)]||clips[clipKey(key,lang)]||null;
function clipSrc(c){
  if(c.blob){try{return clipUrls[c.k]||(clipUrls[c.k]=URL.createObjectURL(c.blob))}catch{return ''}}
  return c.asset?'/_blob/'+c.asset:'';
}
// The word as the family says it (a family video can say «carro» where the recording says «coche»).
const wordOf=(card,lang=voice)=>clipFor(card.key,lang)?.word||card[lang];
function phraseOf(card){
  const text=card.phrase[voice], own=clipFor(card.key)?.word;
  return safe(own&&text.includes(card[voice])?text.split(card[voice]).join(own):text);
}
let base;
function idb(){
  return base||=new Promise((ok,no)=>{
    if(typeof indexedDB==='undefined')return no(new Error('no idb'));
    try{const r=indexedDB.open('pp-clips',1);r.onupgradeneeded=()=>r.result.createObjectStore('clips',{keyPath:'k'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)}catch(e){no(e)}
  });
}
async function idbDo(mode,fn){
  const d=await idb();
  return new Promise((ok,no)=>{const q=fn(d.transaction('clips',mode).objectStore('clips'));q.onsuccess=()=>ok(q.result);q.onerror=()=>no(q.error)});
}
async function loadLocal(){
  try{
    for(const r of await idbDo('readonly',st=>st.getAll()))
      if(r?.k&&r.blob&&cards.some(c=>c.key===r.key)&&(r.k===r.key+'_foto'||r.k===clipKey(r.key,r.lang)||r.k===soundKey(r.key,r.lang)))localClips[r.k]={...r,local:true};
    clipsChanged();
  }catch{}
}
async function connect(){
  loadLocal();
  if(!window.claude?.use)return;
  try{
    const db=await claude.use('db');
    if(db){
      cloud.db=db;
      db.collection('clips').onSnapshot(snap=>{
        const next={};
        for(const d of snap.docs){
          const v=d.data();
          if(!v||!cards.some(c=>c.key===v.key)||!/^[A-Za-z0-9_-]{8,64}$/.test(String(v.asset)))continue;
          const who=String(v.who||'').slice(0,24);
          if(v.kind==='photo'&&d.id===v.key+'_foto')next[d.id]={k:d.id,key:v.key,kind:'photo',asset:v.asset,who};
          else if((v.lang==='es'||v.lang==='ru')&&d.id===clipKey(v.key,v.lang))
            next[d.id]={k:d.id,key:v.key,lang:v.lang,asset:v.asset,word:String(v.word||'').slice(0,30),who};
        }
        clips=next;clipsChanged();
      },()=>{});
      importOld(db);
    }
    cloud.assets=await claude.use('assets');
    clipsChanged();
  }catch{}
}
function clipsChanged(){if(!modal.open&&['videos','jugar','hoy'].includes(page))render()}
// Notes saved by the first version of the app in its shared database come back once into this diary.
async function importOld(db){
  if(read('imported',0))return;
  try{
    let added=0;
    for(const col of ['words','reps','meta','check']){
      const snap=await db.collection(col).get();
      if(snap.metadata?.fromCache)return;
      for(const d of snap.docs){
        const k=col+'/'+d.id, v=d.data();
        if(v&&typeof v==='object'&&!(k in data)){data[k]=JSON.parse(JSON.stringify(v));added++}
      }
    }
    save('imported',1);
    if(added){save('data',data);if(!modal.open)render();notice(L('Se recuperaron las anotaciones guardadas antes en la app.','Восстановлены записи, сохранённые в приложении раньше.'))}
  }catch{}
}
function videos(){
  const shared=!!(cloud.assets&&cloud.db);
  const tips=[
    ['Fotografía el objeto de su casa: su vaso, su pelota, su zapato. De cerca, con buena luz y fondo liso.','Сфотографируйте его вещь: его чашку, мяч, ботинок. Крупно, при хорошем свете, на простом фоне.'],
    ['La foto reemplaza el dibujo en su tarjeta. Así ve en la pantalla lo mismo que toca en casa.','Фото заменит рисунок на карточке. Так малыш видит на экране то же, что трогает дома.'],
    ['En los videos, mira a la cámara y di la palabra despacio, dos o tres veces, con pausas.','В видео смотрите в камеру и скажите слово медленно, два-три раза, с паузами.'],
    ['Añade una idea corta con acción: «¡Carro! El carro va. ¡Pi-pi!»','Добавьте короткую фразу с действием: «Машина! Машина едет. Би-би!»'],
    ['Graba con luz y sin tele ni música de fondo. De 5 a 10 segundos.','Снимайте при хорошем свете, без телевизора и музыки. 5–10 секунд.'],
    ['Papá en español y mamá en ruso: cada quien en el idioma en que habla con él.','Папа по-испански, мама по-русски: каждый на том языке, на котором говорит с малышом.'],
    ['Para los sonidos (filtro «Sonidos»), toca «Grabar sonido» y elige la grabadora del teléfono. Di el sonido con alegría, dos veces, como se lo dirías a él: «¡Muu! ¡Muu!». En el juego «¿Cómo hace…?» suena tu voz y después el nombre.','Для звуков (фильтр «Звукоподражания») нажмите «Записать звук» и выберите диктофон телефона. Скажите звук весело, два раза, как сказали бы малышу: «Му-у! Му-у!». В игре «Кто как говорит?» прозвучит ваш голос, а потом слово.']];
  const filters=[['all',L('Todas','Все')],['snd',L('Sonidos de animales y cosas','Звукоподражания')],['novoice',L('Sin voz grabada','Без записи')],['mine',L('Con foto, video o sonido','С фото, видео или звуком')]];
  const missing=cards.filter(c=>!c.voice[voice]).length;
  return `<div class="wrap simple">
  ${heading(L('Fotos y videos de casa','Домашние фото и видео'),L('Pon la foto del objeto real en su tarjeta, o graba tu voz diciendo la palabra. Los juegos usarán lo de casa en lugar del dibujo y de la voz grabada.','Поставьте на карточку фото настоящего предмета или запишите видео, где вы говорите слово. В играх домашние фото и видео заменят рисунок и записанный голос.'),languageSelect())}
  <section class="panel tips"><h2>${L('Cómo hacerlo','Как снимать')}</h2>
  <ol>${tips.map(t=>`<li>${L(...t)}</li>`).join('')}</ol>
  <p class="soft">${shared?L('Se guardan en la app: los ve quien tenga acceso a ella. Fotos JPG, PNG o WebP; videos MP4 o WebM, hasta 32 MB. No fotografíes ni grabes al niño.','Сохраняются в приложении, их видят все, у кого есть доступ. Фото JPG, PNG или WebP; видео MP4 или WebM, до 32 МБ. Не снимайте малыша.'):L('Se guardan solo en este navegador. No fotografíes ni grabes al niño.','Сохраняются только в этом браузере. Не снимайте малыша.')}
  ${L('Las fotos se reducen y pierden sus datos de ubicación al guardarse.','Фото уменьшаются, данные о месте съёмки удаляются.')}</p>
  ${missing?`<p class="soft">${L(`${missing} palabras no tienen voz grabada en ${voice==='es'?'español':'ruso'}: en ellas la app te pide «Dilo tú». Un video tuyo las completa.`,`У ${missing} слов нет записи на ${voice==='es'?'испанском':'русском'}: для них приложение просит «Скажите сами». Ваше видео заполнит пробел.`)}</p>`:''}</section>
  <section class="panel"><div class="row between wraprow"><h2>${L('Palabras','Слова')}</h2>
  <label class="field inline"><span>${L('Buscar','Поиск')}</span><input type="search" id="clipFind" value="${safe(clipQuery)}" autocomplete="off"></label></div>
  <div class="row filters">${filters.map(([k,n])=>button('cf:'+k,n,'',`aria-pressed="${clipFilter===k}"`)).join('')}</div>
  <div id="clipList">${clipList()}</div></section></div>`;
}
function clipList(){
  const q=clipQuery.trim().toLowerCase();
  const list=cards.filter(c=>(clipFilter!=='novoice'||!c.voice[voice])&&(clipFilter!=='snd'||c.snd)&&(clipFilter!=='mine'||clipFor(c.key)||photoFor(c.key)||soundFor(c.key))&&
    (!q||[c.es,c.ru,wordOf(c,'es'),wordOf(c,'ru')].join(' ').toLowerCase().includes(q)));
  return list.map(clipRow).join('')||`<p>${L('Sin coincidencias','Нет совпадений')}</p>`;
}
function clipRow(card){
  const c=clipFor(card.key), ph=photoFor(card.key), snd=soundFor(card.key);
  const where=c?((c.who?safe(c.who)+' · ':'')+(c.local?L('video en este navegador','видео в этом браузере'):L('video en la app','видео в приложении'))):
    card.voice[voice]?L('Voz del juego','Голос игры'):L('Sin voz grabada: dilo tú','Нет записи: скажите сами');
  const pw=ph?(ph.local?L('Foto de casa · en este navegador','Домашнее фото · в этом браузере'):L('Foto de casa · en la app','Домашнее фото · в приложении')):L('Dibujo','Рисунок');
  const sw=card.snd?`<small>${safe(sndShow(card))} · ${snd?(snd.who?safe(snd.who)+' · ':'')+L('grabado por la familia','записано семьёй'):L('sin grabar','не записан')}</small>`:'';
  return `<div class="clipRow ${c||ph||snd?'has':''}">${thumb(card.key)}<div><strong lang="${voice}">${safe(wordOf(card))}</strong><small>${pw}</small><small class="${!c&&!card.voice[voice]?'tu':''}">${where}</small>${sw}</div>
  <div class="row">${c?button('clipview:'+card.key,icon('circle-play')+L('Ver','Смотреть'),'small')+button('clipdel:'+card.key,L('Quitar video','Удалить видео'),'text small'):''}
  ${ph?button('photodel:'+card.key,L('Quitar foto','Удалить фото'),'text small'):''}
  <label class="pick">${icon('camera')}<span>${ph?L('Cambiar foto','Заменить фото'):L('Foto','Фото')}</span><input type="file" accept="image/*" data-photo="${card.key}" aria-label="${L('Foto para','Фото для')} ${safe(card[voice])}"></label>
  <label class="pick">${icon('video')}<span>${c?L('Cambiar video','Заменить видео'):L('Video','Видео')}</span><input type="file" accept="video/*" data-clip="${card.key}" aria-label="${L('Video para','Видео для')} ${safe(card[voice])}"></label>
  ${card.snd?(snd?button('sndplay:'+card.key,icon('circle-play')+L('Oír','Слушать'),'small')+button('snddel:'+card.key,L('Quitar sonido','Удалить звук'),'text small'):'')+
    `<label class="pick">${icon('audio-lines')}<span>${snd?L('Grabar otra vez','Записать заново'):L('Grabar sonido','Записать звук')}</span><input type="file" accept="audio/*" data-sound="${card.key}" aria-label="${L('Sonido para','Звук для')} ${safe(card[voice])}"></label>`:''}</div></div>`;
}
// Photos are redrawn at most 720 px on a side as JPEG: smaller files and no location data.
async function shrink(file){
  let src;
  try{src=await createImageBitmap(file,{imageOrientation:'from-image'})}
  catch{
    const url=URL.createObjectURL(file);
    try{src=await new Promise((ok,no)=>{const im=new Image();im.onload=()=>ok(im);im.onerror=no;im.src=url})}finally{setTimeout(()=>URL.revokeObjectURL(url),1000)}
  }
  const w=src.width||src.naturalWidth, h=src.height||src.naturalHeight, k=Math.min(1,720/Math.max(w,h));
  const cv=document.createElement('canvas');cv.width=Math.max(1,Math.round(w*k));cv.height=Math.max(1,Math.round(h*k));
  const g=cv.getContext('2d');g.fillStyle='#fff';g.fillRect(0,0,cv.width,cv.height);g.drawImage(src,0,0,cv.width,cv.height);
  src.close?.();
  const blob=await new Promise(ok=>cv.toBlob(ok,'image/jpeg',.85));
  if(!blob)throw new Error('encode');
  return blob;
}
async function pickPhoto(input){
  const file=input.files?.[0], card=cards.find(c=>c.key===input.dataset.photo);
  input.value='';
  if(!file||!card)return;
  if(!/^image\//.test(file.type)&&!/\.(jpe?g|png|webp|heic|heif|gif)$/i.test(file.name))return notice(L('Elige una imagen.','Выберите изображение.'));
  notice(L('Guardando la foto…','Сохраняем фото…'));
  let blob;
  try{blob=await shrink(file)}catch{return notice(L('Este navegador no pudo abrir la imagen. Prueba con una foto JPG o PNG.','Браузер не смог открыть изображение. Попробуйте JPG или PNG.'))}
  const k=card.key+'_foto', who=read('who','');
  if(cloud.assets&&cloud.db){
    try{
      const r=await cloud.assets.upload(new File([blob],card.key+'.jpg',{type:'image/jpeg'}),{type:'image/jpeg'});
      const old=clips[k];
      await cloud.db.doc('clips/'+k).set({key:card.key,kind:'photo',who,asset:r.id,type:'image/jpeg',at:Date.now()});
      clips[k]={k,key:card.key,kind:'photo',asset:r.id,who};
      if(old?.asset&&old.asset!==r.id)cloud.assets.delete(old.asset).catch(()=>{});
      if(localClips[k]){delete localClips[k];idbDo('readwrite',st=>st.delete(k)).catch(()=>{})}
      render();return notice(L('Foto guardada en la app.','Фото сохранено в приложении.'));
    }catch{}
  }
  try{
    await idbDo('readwrite',st=>st.put({k,key:card.key,kind:'photo',who,type:'image/jpeg',blob,at:Date.now()}));
    if(clipUrls[k]){try{URL.revokeObjectURL(clipUrls[k])}catch{}delete clipUrls[k]}
    localClips[k]={k,key:card.key,kind:'photo',who,blob,local:true};
    render();notice(L('Foto guardada en este navegador.','Фото сохранено в этом браузере.'));
  }catch{notice(L('Este navegador no pudo guardar la foto.','Браузер не смог сохранить фото.'))}
}
// Sounds are recorded with the phone's recorder and kept in this browser (the app's shared storage takes no audio files).
async function pickSound(input){
  const file=input.files?.[0], card=cards.find(c=>c.key===input.dataset.sound);
  input.value='';
  if(!file||!card?.snd)return;
  if(!/^audio\//.test(file.type)&&!/\.(m4a|mp3|aac|ogg|oga|opus|wav|amr|3gp|webm)$/i.test(file.name))return notice(L('Elige una grabación de audio.','Выберите аудиозапись.'));
  if(file.size>5e6)return notice(L('La grabación es muy larga: basta con 2 o 3 segundos.','Запись слишком длинная: хватит 2–3 секунд.'));
  const k=soundKey(card.key), who=read('who','');
  try{
    await idbDo('readwrite',st=>st.put({k,key:card.key,lang:voice,kind:'sound',who,type:file.type,blob:file,at:Date.now()}));
    if(clipUrls[k]){try{URL.revokeObjectURL(clipUrls[k])}catch{}delete clipUrls[k]}
    localClips[k]={k,key:card.key,lang:voice,kind:'sound',who,blob:file,local:true};
    render();notice(L('Sonido guardado en este dispositivo.','Звук сохранён на этом устройстве.'));
  }catch{notice(L('Este navegador no pudo guardar el sonido.','Браузер не смог сохранить звук.'))}
}
function playOwnSound(key){
  const c=soundFor(key);if(!c)return;
  stopVoice();const a=new Audio(clipSrc(c));player=a;a.play()?.catch(()=>{});
}
async function removeOne(k){
  if(localClips[k]){
    try{await idbDo('readwrite',st=>st.delete(k))}catch{}
    if(clipUrls[k]){try{URL.revokeObjectURL(clipUrls[k])}catch{}delete clipUrls[k]}
    delete localClips[k];
  }else if(clips[k]&&cloud.db){
    try{
      const id=clips[k].asset;
      await cloud.db.doc('clips/'+k).delete();
      delete clips[k];
      if(id&&cloud.assets)await cloud.assets.delete(id).catch(()=>{});
    }catch{notice(L('No se pudo quitar.','Не удалось удалить.'))}
  }
}
async function deletePhoto(key,el){
  if(!el.dataset.confirm){el.dataset.confirm='1';el.textContent=L('¿Quitar? Confirmar','Удалить? Подтвердить');return}
  await removeOne(key+'_foto');
  render();
}
function pickClip(input){
  const file=input.files?.[0], card=cards.find(c=>c.key===input.dataset.clip);
  input.value='';
  if(!file||!card)return;
  if(!/^video\//.test(file.type)&&!/\.(mp4|webm|mov)$/i.test(file.name))return notice(L('Elige un archivo de video.','Выберите видеофайл.'));
  let url='';try{url=URL.createObjectURL(file)}catch{}
  pending={key:card.key,lang:voice,file,url};
  show(`<div class="row between">${title(L('Nuevo video','Новое видео'))}${closeBtn()}</div>
  ${url?`<video class="preview" src="${url}" controls playsinline></video>`:''}
  <label class="field">${L('Palabra tal como la dices','Слово, как вы его говорите')}<input id="clipWord" maxlength="30" lang="${voice}" autocomplete="off" value="${safe(card[voice])}"></label>
  <label class="field">${L('¿Quién habla?','Кто говорит?')}<input id="clipWho" maxlength="24" autocomplete="off" placeholder="${L('Papá','Мама')}" value="${safe(read('who',''))}"></label>
  <p class="soft" id="clipInfo"></p><p role="status" id="clipStatus"></p>
  ${button('clipsave',L('Guardar video','Сохранить видео'),'primary wide')}`);
  const v=modal.querySelector('video.preview');
  if(v)v.onloadedmetadata=()=>{if(v.duration>20&&$('clipInfo'))$('clipInfo').textContent=L('Dura más de 20 segundos. Mejor corto: de 5 a 10.','Видео длиннее 20 секунд. Лучше короче: 5–10 секунд.')};
}
async function saveClip(btn){
  const p=pending;if(!p)return;
  const card=cards.find(c=>c.key===p.key), k=clipKey(p.key,p.lang), status=$('clipStatus');
  const word=($('clipWord').value||'').trim().slice(0,30)||card[p.lang];
  const who=($('clipWho').value||'').trim().slice(0,24);
  save('who',who);
  const ext=(p.file.name.split('.').pop()||'').toLowerCase();
  const type=p.file.type||({mp4:'video/mp4',webm:'video/webm'})[ext]||'';
  const shareable=type==='video/mp4'||type==='video/webm';
  btn.disabled=true;status.textContent=L('Guardando…','Сохраняем…');
  if(cloud.assets&&cloud.db&&shareable){
    if(p.file.size>32*1024*1024){status.textContent=L('El video pesa más de 32 MB. Grábalo más corto o en menor calidad.','Видео больше 32 МБ. Снимите короче или в меньшем качестве.');btn.disabled=false;return}
    try{
      const r=await cloud.assets.upload(p.file,{type});
      const old=clips[k];
      await cloud.db.doc('clips/'+k).set({key:p.key,lang:p.lang,word,who,asset:r.id,type,at:Date.now()});
      clips[k]={k,key:p.key,lang:p.lang,word,who,asset:r.id};
      if(old?.asset&&old.asset!==r.id)cloud.assets.delete(old.asset).catch(()=>{});
      if(localClips[k]){delete localClips[k];idbDo('readwrite',st=>st.delete(k)).catch(()=>{})}
      return clipDone(L('Video guardado en la app.','Видео сохранено в приложении.'));
    }catch(e){
      if(e?.code==='unsupported_type'){status.textContent=e.message||'';btn.disabled=false;return}
      status.textContent=L('No se pudo subir a la app; se guarda en este navegador.','Не удалось загрузить в приложение; сохраняем в этом браузере.');
    }
  }
  try{
    await idbDo('readwrite',st=>st.put({k,key:p.key,lang:p.lang,word,who,type,blob:p.file,at:Date.now()}));
    if(clipUrls[k]){try{URL.revokeObjectURL(clipUrls[k])}catch{}delete clipUrls[k]}
    localClips[k]={k,key:p.key,lang:p.lang,word,who,blob:p.file,local:true};
    clipDone(cloud.assets&&!shareable?L('Este formato no se puede subir a la app (usa MP4 o WebM). Quedó guardado en este navegador.','Этот формат нельзя загрузить в приложение (нужен MP4 или WebM). Видео сохранено в этом браузере.'):L('Video guardado en este navegador.','Видео сохранено в этом браузере.'));
  }catch{status.textContent=L('Este navegador no pudo guardar el video.','Браузер не смог сохранить видео.');btn.disabled=false}
}
function clipDone(msg){
  if(pending?.url){try{URL.revokeObjectURL(pending.url)}catch{}}
  pending=null;closeModal();render();notice(msg);
}
async function deleteClip(key,el){
  if(!el.dataset.confirm){el.dataset.confirm='1';el.textContent=L('¿Quitar? Confirmar','Удалить? Подтвердить');return}
  await removeOne(clipKey(key,voice));
  render();
}
function viewClip(key){
  const card=cards.find(c=>c.key===key), c=card&&clipFor(key), src=c&&clipSrc(c);
  if(!src)return;
  show(`<div class="row between">${title(safe(wordOf(card)))}${closeBtn()}</div>
  <video class="preview" src="${src}" controls playsinline></video>
  <p>${L('Véanlo juntos: pausa, señala el objeto real y repite la palabra.','Смотрите вместе: поставьте паузу, покажите настоящий предмет и повторите слово.')}</p>
  ${button('close',L('Listo','Готово'),'primary wide')}`);
}
async function copyText(box,btn){
  try{await navigator.clipboard.writeText(box.value);btn.textContent=L('Copiado','Скопировано')}
  catch{box.select();btn.textContent=L('Copia el texto seleccionado','Скопируйте выделенный текст')}
}

// ---------- Guided video call ----------
const noteText=lang=>callNote[lang].replace('{words}',topicCards().map(c=>wordOf(c,lang)).join(', '));
function callPrep(){
  const note=call?.note||(ui==='ru'?'es':'ru');
  call={step:-1,turns:0,note};
  const checks=[
    ['Las mismas tres tarjetas o juguetes en las dos casas.','Одинаковые три карточки или игрушки в обоих домах.'],
    ['Un adulto sentado junto al niño, que señale y repita.','Взрослый сидит рядом с малышом, показывает и повторяет.'],
    ['Su teléfono fijo, a la altura de sus ojos y con luz de frente.','Телефон стоит неподвижно на уровне его глаз, свет падает на лицо.'],
    ['Sugerencia: de 5 a 10 minutos, o menos si pierde interés.','Совет: 5–10 минут или меньше, если интерес пропал.'],
    ['Abre esta guía en otra pantalla o tenla a la vista antes de llamar.','Откройте эту подсказку на другом экране или посмотрите её до звонка.']];
  show(`<div class="row between"><p class="eyebrow">${icon('video')}${L('Videollamada','Видеозвонок')}</p>${closeBtn()}</div>
  ${title(L('Preparar la llamada','Подготовка к звонку'))}
  <label class="field">${L('Palabras de hoy','Слова дня')}${topicSelect('callTopic')}</label>
  <div class="samples">${topicCards().map(c=>`<span class="sample">${thumb(c.key)}<span lang="${voice}">${safe(wordOf(c))}</span></span>`).join('')}</div>
  <div class="row between"><b>${L('Hablaré en','Я буду говорить на')}</b>${languageSelect(true)}</div>
  <ul class="checks">${checks.map(t=>`<li>${icon('check')}<span>${L(...t)}</span></li>`).join('')}</ul>
  <p class="soft">${L('Mensaje para el adulto que estará con él:','Сообщение для взрослого, который будет рядом:')}</p>
  <div class="row">${[['ru','Русский'],['es','Español']].map(([l,n])=>button('call:note:'+l,n,'',`aria-pressed="${note===l}"`)).join('')}</div>
  <textarea id="callNote" rows="7" readonly lang="${note}">${safe(noteText(note))}</textarea>
  ${button('call:copy',icon('copy')+L('Copiar mensaje','Скопировать сообщение'))}
  ${button('call:go',L('Empezar la guía','Начать')+icon('arrow-right'),'primary wide')}`);
}
function callStep(){
  const st=callSteps[call.step], deck=topicCards(), ws=deck.map(c=>wordOf(c));
  const fill=t=>safe(t).replace(/\{(\d)(a?)\}/g,(_,i,a)=>`<b>${a&&voice==='es'?articles[deck[i].key]+' ':''}${safe(ws[i])}</b>`);
  const n=/\{(\d)a?\}/.exec(st[1])?.[1], card=n!==undefined?deck[n]:null;
  const say=voice==='ru'?st[6]:st[5];
  show(`<div class="callWrap">
  <div class="row between gameTop">${button('call:end',icon('circle-stop')+L('Terminar','Закончить'),'stop')}
  <span class="dots" aria-hidden="true">${callSteps.map((_,i)=>`<i class="${i===call.step?'here':''}"></i>`).join('')}</span>
  <span class="clock" id="callClock" aria-label="${L('Tiempo','Время')}">${clockText()}</span></div>
  <div class="callBody ${card?'':'noPic'}">${card?`<div class="callPic">${pic(card.key)}</div>`:''}
  <div><p class="eyebrow">${icon(st[0])}${L('Paso','Шаг')} ${call.step+1} / ${callSteps.length}</p>
  ${title(fill(L(st[1],st[2])))}
  <p class="callText">${fill(L(st[3],st[4]))}</p>
  ${say?`<p class="quote" lang="${voice}">${fill(say)}</p>`:''}</div></div>
  <div class="callTools">${button('call:wait',icon('clock')+L('Esperar 5 s','Подождать 5 с'),'',`id="callWait"`)}
  ${button('call:turn',icon('plus')+L('Su turno','Его ход')+` · <span id="turns">${call.turns}</span>`)}</div>
  <p class="soft" id="callHint">${L('Cuenta como turno una mirada, un gesto, un sonido o una palabra.','Ходом считается взгляд, жест, звук или слово.')}</p>
  <div class="controls row">${call.step>0?button('call:back',L('Atrás','Назад'),'text'):''}
  ${button('call:next',(call.step===callSteps.length-1?L('Terminar','Завершить'):L('Siguiente','Дальше'))+icon('arrow-right'),'primary')}</div></div>`,'game');
  if(card)animate(card.key);
}
function clockText(){
  const s=call?.start?Math.floor((Date.now()-call.start)/1000):0;
  return Math.floor(s/60)+':'+String(s%60).padStart(2,'0');
}
function tickCall(){
  if(!call||!$('callClock'))return;
  $('callClock').textContent=clockText();
  if(Date.now()-call.start>=600000&&$('callHint'))$('callHint').textContent=L('Ya van 10 minutos: buen momento para despedirse.','Прошло 10 минут — хорошее время попрощаться.');
}
function callEnd(){
  clearInterval(callTick);
  const mins=Math.max(1,Math.round((Date.now()-(call.start||Date.now()))/60000)), turns=call.turns;
  call=null;
  show(`<div class="end">${icon('heart')}${title(L('Buena llamada','Хороший звонок'))}
  <p>${L(`${mins} min · ${turns} turnos de él`,`${mins} мин · ходов малыша: ${turns}`)}</p>
  <p class="soft">${L('Usen las mismas palabras en las próximas llamadas y busquen los objetos reales durante el día.','Используйте те же слова в следующих звонках и ищите настоящие предметы в течение дня.')}</p>
  ${button('close',L('Listo','Готово'),'primary wide')}</div>`,'game');
}
function callAction(arg,other,el){
  if(arg==='prep')return callPrep();
  if(!call)return;
  switch(arg){
    case 'note':
      call.note=other==='es'?'es':'ru';
      $('callNote').value=noteText(call.note);$('callNote').lang=call.note;
      modal.querySelectorAll('[data-action^="call:note"]').forEach(b=>b.setAttribute('aria-pressed',b===el));
      break;
    case 'copy':copyText($('callNote'),el);break;
    case 'go':call.step=0;call.turns=0;call.start=Date.now();clearInterval(callTick);callTick=setInterval(tickCall,1000);callStep();break;
    case 'next':if(call.step>=callSteps.length-1)callEnd();else{call.step++;callStep()}break;
    case 'back':if(call.step>0){call.step--;callStep()}break;
    case 'turn':call.turns++;$('turns').textContent=call.turns;break;
    case 'end':callEnd();break;
    case 'wait':{
      let secs=5;el.disabled=true;el.textContent=secs+' s';
      const t=setInterval(()=>{
        secs--;
        if(!el.isConnected)return clearInterval(t);
        if(secs>0)el.textContent=secs+' s';
        else{clearInterval(t);el.disabled=false;el.innerHTML=icon('clock')+L('Esperar 5 s','Подождать 5 с')}
      },1000);
      break;
    }
  }
}

function refresh(action){
  render();
  const old=[...document.querySelectorAll('[data-action]')].find(el=>el.dataset.action===action);
  old?.focus({preventScroll:true});
}
function waitTurn(el){
  clearInterval(waitTimer);
  let secs=10;
  el.disabled=true;
  waitTimer=setInterval(()=>{
    secs--;
    $('waiting').textContent=secs?secs+' s':L('Responde a lo que hizo o sigue jugando.','Откликнитесь или продолжайте игру.');
    if(!secs){el.disabled=false;clearInterval(waitTimer)}
  },1000);
}
function playAction(act,arg,el){
  const s=session;
  if(s.done){
    if(act==='adult')adultReturn();
    if(act==='return'&&$('answer')){
      if(Number($('answer').value)===s.answer){closeModal();go()}
      else {$('answerStatus').textContent=L('Prueba de nuevo','Попробуйте ещё раз');$('answer').select()}
    }
    return;
  }
  if(Date.now()>=s.until||act==='finish')return finish();
  switch(act){
    case 'repeat': if(!s.muted)listen(s.card.key,true); break;
    case 'show': revealSound(); break;
    case 'choose': choose(arg,el); break;
    case 'look': case 'hide': stopVoice();s.reveal=act==='look';board();break;
    case 'mute':
      stopVoice();s.muted=!s.muted;
      el.innerHTML=icon(s.muted?'ear':'volume-2')+L(s.muted?'Activar voz':'Silenciar',s.muted?'Вкл. звук':'Без звука');
      el.setAttribute('aria-pressed',s.muted);
      if($('dialog').querySelector('.repeat'))$('dialog').querySelector('.repeat').disabled=s.muted;
      break;
    case 'next': stopVoice();clearTimeout(s.waitT);if(++s.index>=s.deck.length)finish();else turn();break;
  }
}
document.addEventListener('click',async event=>{
  const el=event.target.closest('button[data-action]');
  if(!el||el.disabled)return;
  const action=el.dataset.action;
  const [act,arg,other]=action.split(':');
  if(session){playAction(act,arg,el);return}
  notice();
  if(act!=='say')stopVoice();
  switch(act){
    case 'menu': ui=arg;save('ui',ui);refresh(action);break;
    case 'install': install();break;
    case 'credits': credits();break;
    case 'guide': closeModal();location.hash='guia';go();break;
    case 'close':closeModal();break;
    case 'idea':showIdea(+arg);break;
    case 'offline':showIdea(idea);break;
    case 'shuffle':idea=(idea+1)%ideas.length;refresh(action);break;
    case 'mode':activity=+arg;setup();break;
    case 'start':start();break;
    case 'say':listen(arg);break;
    case 'pick':current=+arg;refresh(action);break;
    case 'wait':waitTurn(el);break;
    case 'count':case 'undo':{
      const id=targets()[current].id;
      put('reps/'+day()+'_'+id,{d:day(),n:Math.max(0,reps(id)+(act==='count'?1:-1))});
      refresh(action);break;
    }
    case 'state':put('words/'+arg,{[other]:(statusOf(arg,other)+1)%3});refresh(action);break;
    case 'star':{
      let ids=targets().map(w=>w.id);
      if(ids.includes(arg)){
        if(ids.length===1)return notice(L('Elige otra antes de quitar la última.','Сначала выберите другое слово.'));
        ids=ids.filter(id=>id!==arg);
      }else{
        if(ids.length>=6)return notice(L('Quita una estrella antes de añadir otra.','Сначала снимите одну звёздочку.'));
        ids.push(arg);
      }
      put('meta/plan',{targets:ids});current=0;refresh(action);break;
    }
    case 'delete':{
      if(!el.dataset.confirm){el.dataset.confirm='1';el.textContent=L('Confirmar','Подтвердить');break}
      if(!arg.startsWith('c_'))break;
      delete data['words/'+arg];
      for(const k of Object.keys(data))if(k.startsWith('reps/')&&k.endsWith('_'+arg))delete data[k];
      put('meta/plan',{targets:targets().map(w=>w.id)});
      try{localStorage.removeItem('pp-pend')}catch{}
      current=0;render();break;
    }
    case 'check':{
      const val=data['check/'+arg]?.a===other?'':other;
      put('check/'+arg,{a:val});
      el.parentElement.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b===el&&!!val));
      break;
    }
    case 'summary':summary();break;
    case 'copy':copyText($('summary'),el);break;
    case 'call':callAction(arg,other,el);break;
    case 'clipview':viewClip(arg);break;
    case 'clipdel':deleteClip(arg,el);break;
    case 'clipsave':saveClip(el);break;
    case 'photodel':deletePhoto(arg,el);break;
    case 'sndplay':playOwnSound(arg);break;
    case 'snddel':if(!el.dataset.confirm){el.dataset.confirm='1';el.textContent=L('¿Quitar? Confirmar','Удалить? Подтвердить')}else removeOne(soundKey(arg)).then(render);break;
    case 'cf':clipFilter=arg;refresh(action);break;
    case 'lvtopic':topicSheet(+arg);break;
    case 'playtopic':topic=+arg;activity=0;setup();break;
    case 'targettopic':case 'plan':{
      const ids=act==='plan'?arg.split(',').filter(id=>all().some(w=>w.id===id)):topicCards(+arg).map(c=>c.id);
      if(!ids.length)break;
      put('meta/plan',{targets:ids.slice(0,6)});current=0;
      if(modal.open)closeModal();
      page='hoy';try{if(location.hash!=='#hoy')history.replaceState(null,'','#hoy')}catch{}
      render();window.scrollTo(0,0);
      notice(L('Listo: son las palabras de la semana.','Готово: это слова недели.'));
      break;
    }
    case 'reset':show(`${title(L('¿Borrar el diario y las observaciones?','Удалить дневник и наблюдения?'))}<p>${L('También se borran el plan y los conteos de este navegador. Esta acción es irreversible.','Также удалятся план и счётчики из этого браузера. Действие необратимо.')}</p><div class="row">${button('close',L('Cancelar','Отмена'))}${button('erase',L('Sí, borrar','Удалить'),'primary')}</div>`);break;
    case 'erase':{
      try{for(const k of ['pp-data','pp-pend'])localStorage.removeItem(k);data={};query='';current=0}
      catch{notice(L('No se pudo borrar. Revisa el almacenamiento del navegador.','Не удалось удалить. Проверьте настройки браузера.'))}
      closeModal();render();break;
    }
  }
});
document.addEventListener('change',e=>{
  const el=e.target;
  if(el.matches?.('input[type=file][data-clip]'))pickClip(el);
  if(el.matches?.('input[type=file][data-photo]'))pickPhoto(el);
  if(el.matches?.('input[type=file][data-sound]'))pickSound(el);
  if(el.id==='callTopic'){topic=+el.value;callPrep();$('callTopic')?.focus()}
  if(el.id==='topic'){stopVoice();topic=+el.value;setup();$('topic').focus()}
  if(el.id==='voice'||el.id==='gameVoice'){
    stopVoice();voice=el.value;save('sp',voice);
    if(modal.open){
      const m=document.querySelector('main #voice');if(m)m.value=voice;
      if(call)callPrep();else setup();
      modal.querySelector('#gameVoice')?.focus();
    }else{render();$('voice').focus({preventScroll:true})}
  }
});
document.addEventListener('input',e=>{
  if(e.target.id==='filter'){query=e.target.value;listWords()}
  if(e.target.id==='clipFind'){clipQuery=e.target.value;$('clipList').innerHTML=clipList()}
});
document.addEventListener('submit',e=>{
  e.preventDefault();
  if(e.target.id!=='newWord')return;
  const form=new FormData(e.target);
  const es=form.get('es').trim(),ru=form.get('ru').trim();
  if(!es&&!ru){e.target.elements.es.focus();return}
  const same=all().find(w=>(!es||w.es.toLowerCase()===es.toLowerCase())&&(!ru||w.ru.toLowerCase()===ru.toLowerCase()));
  if(!same)put('words/c_'+Date.now().toString(36),{wes:es,wru:ru,es:0,ru:0});
  query=es||ru;render();$('filter').scrollIntoView({block:'center'});
});
modal.addEventListener('cancel',e=>{
  e.preventDefault();
  if(session){if(!session.done)finish();else if(!$('answer'))adultReturn()}
  else closeModal();
});
modal.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='answer')modal.querySelector('[data-action="return"]').click()});
function leave(){stopVoice();if(session&&!session.done)finish()}
document.addEventListener('visibilitychange',()=>{if(document.hidden)leave()});
window.addEventListener('pagehide',leave);
window.addEventListener('pageshow',()=>{if(session&&Date.now()>=session.until)finish()});
window.addEventListener('hashchange',go);
function boot(){go();connect()}
if(window.claude?.hot?.ready)window.claude.hot.ready(boot);else boot();
// Installed as an app (its own https address, not inside Claude): keep a copy of every file for offline use.
try{
  if(onSite){
    addEventListener('load',()=>{navigator.serviceWorker.register('sw.js').catch(()=>{});navigator.storage?.persist?.().catch(()=>{})});
  }
}catch{}

