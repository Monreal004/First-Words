// Run with Node 20+ and linkedom, using a synthetic family diary.
import {readFileSync,existsSync} from "node:fs";
import {strict as assert} from "node:assert";
import {createContext,runInContext} from "node:vm";
const {parseHTML}=await import(process.env.LINKEDOM_PATH||'linkedom');
const root=new URL('../',import.meta.url);
const read=name=>readFileSync(new URL(name,root),'utf8');
const bundle=process.argv[2] ? readFileSync(process.argv[2],'utf8') : null;
const html=bundle||read('index.html');
const {document,Event}=parseHTML(html);
const records=new Map([['pp-data',JSON.stringify({'words/mashina':{es:2,ru:1},'meta/plan':{targets:['mashina','day']}})]]);
const modal=document.getElementById('dialog');
modal.showModal=()=>modal.open=true;
modal.close=()=>modal.open=false;
const srcs=[];
const clock=new Map();
const env=createContext({
  document,window:{scrollTo(){},addEventListener(){}},location:{hash:''},console,
  localStorage:{getItem:k=>records.get(k),setItem:(k,v)=>records.set(k,v),removeItem:k=>records.delete(k)},
  setTimeout:(fn,ms)=>{clock.set(ms,fn);return ms},clearTimeout:id=>clock.delete(id),setInterval,clearInterval,
  URL:{createObjectURL:()=>'blob:foto',revokeObjectURL(){}},history:{replaceState(){}},
  Audio:class{constructor(url){this.src=url}pause(){}async play(){srcs.push(this.src)}},
  FormData:class{constructor(element){this.element=element}get(name){return this.element.querySelector('[name='+name+']').value}},
});
const run=code=>runInContext(code,env);
if(bundle)run(html.split('<script>\n')[1].split('</script>')[0]);
else for(const f of ['icons.js','content.js','sources.js','app.js'])run(read(f));
const el=selector=>{const b=document.querySelector(selector);assert.ok(b,selector);return b};
const action=k=>el('[data-action="'+k+'"]');
const click=k=>action(k).click();
const change=(e,type='change')=>e.dispatchEvent(new Event(type,{bubbles:true}));
const at=id=>run("location.hash='#"+id+"';go()");
const words=run('cards.map(c=>c.key)');
const N=words.length, T=run('topics.length'), M=run('modes.length');
assert.equal(N,91);assert.equal(T,32);assert.equal(M,4);
assert.equal(run('new Set(topics.flatMap(t=>t[2].split(" "))).size'),N);
assert.equal(run('topics.every(t=>new Set(t[2].split(" ")).size===3&&[1,2,3].includes(t[5]))'),true);
assert.equal(run('recordings.every(([k,w])=>cards.some(c=>c.key===k&&c.ru===w))'),true);
assert.equal(run('new Set(W.map(w=>w.id)).size===W.length&&new Set(cards.map(c=>c.id)).size===cards.length'),true);
assert.equal(run('cards.every(c=>motions[c.key]&&articles[c.key])'),true);
assert.equal(run('Object.keys(sounds).every(k=>cards.some(c=>c.key===k&&c.snd&&c.z&&W.some(w=>w.id===c.z)))'),true);
assert.equal(run('topics.every((_,i)=>{topic=i;const d=soundDeck();return d.length===3&&d.every(c=>c.snd)})'),true);
run('topic=0');
let silent=0;
for(const key of words)for(const group of ['es','ru','art']){
 const has=group==='art'||run("cards.find(c=>c.key==='"+key+"').voice."+group);
 if(!has){silent++;if(!bundle)assert.ok(!existsSync(new URL('media/'+group+'/'+key+'.mp3',root)),group+' '+key);continue}
 const url=run("asset('"+group+"','"+key+"')");
 if(bundle)assert.ok(url.startsWith('data:')&&url.length>1500);
 else assert.ok(existsSync(new URL(url,root)),url);
}
assert.equal(silent,12+46);
// Sound words in both languages.
assert.equal(run("askSound(cards.find(c=>c.key==='cow'),'es')"),'¿Cómo hace la vaca?');
assert.equal(run("tellSound(cards.find(c=>c.key==='dog'),'es')"),'El perro hace ¡guau!');
assert.equal(run("askSound(cards.find(c=>c.key==='clock'),'ru')"),'Как тикают часы?');
assert.equal(run("tellSound(cards.find(c=>c.key==='cow'),'ru')"),'Корова говорит: «му-у».');
assert.equal(run("sndShow(cards.find(c=>c.key==='duck'),'ru')"),'Кря-кря!');
assert.equal(run("soundsOf('мама').join()"),'m,m');
assert.equal(run("soundsOf('chu-chu').join()"),'ch,ch');
assert.equal(run("firstSound('утка')+firstSound('¡guau!')+firstSound('баба')"),'Vgb');
const play=mode=>{
 click('mode:'+mode);
 assert.equal(document.querySelector('#together'),null);
 assert.ok(!action('start').disabled);click('start');
 assert.equal(clock.size,mode===3?2:1);assert.ok(clock.has(120000));
};
let rounds=0;
const back=()=>{
 assert.ok(el('.end'));
 click('adult');el('#answer').select=()=>{};el('#answer').value='99';click('return');assert.ok(modal.open);
 el('#answer').value=String(run('session.answer'));click('return');assert.ok(!modal.open);
};
for(const language of ['es','ru']){
 click('menu:'+language);
 run("voice='"+language+"';render()");
 for(let i=0;i<7;i++){click('shuffle');click('idea:'+run('idea'));assert.ok(el('ol li'));click('close')}
 for(let topic=0;topic<T;topic++){
   run('topic='+topic);
   for(let mode=0;mode<M;mode++){
     play(mode);
     for(let i=0;i<3;i++){
       assert.equal(run('session.index'),i);
       let key=run('session.card.key');
       if(mode===2){click('hide');click('look');click('hide')}
       if(mode===1||mode===2){
         click('choose:'+run('session.options.find(x=>x!==session.card).key'));
         assert.ok(el('#hint').textContent);
       }
       const before=srcs.length;
       if(mode===3){
         assert.ok(el('.waitbar'));assert.equal(document.querySelector('.tile.said'),null);
         clock.get(5000)();assert.ok(!el('#hint').querySelector('.waitbar'));
         click('show');assert.ok(el('.tile.said .bubble'));
         assert.ok(el('#hint').textContent.includes(run('session.card.snd[voice]')));
       }else click('choose:'+key);
       if(run('session.card.voice[voice]'))assert.equal(srcs.at(-1),run("asset(voice,session.card.key)"));
       else{assert.equal(srcs.length,before);assert.ok(el('#soundStatus').textContent.includes(run('wordOf(session.card)')),'adult says it')}
       assert.ok(modal.querySelector('.pic[data-k="'+key+'"].play'),'picture moves with its word');
       click('next');rounds++;
     }
     assert.equal(clock.size,0);back();
   }
 }
 click('credits');assert.equal(modal.querySelectorAll('details').length,N);click('close');
}
assert.equal(run('counts().join()'),'1,0');
play(0);clock.get(120000)();back();
play(2);change(document,'visibilitychange');run('leave()');back();
play(1);click('mute');let count=srcs.length;click('next');click('choose:'+run('session.card.key'));assert.equal(srcs.length,count);
click('finish');back();
at('hoy');click('count');assert.equal(run("reps('mashina')"),1);click('undo');assert.equal(run("reps('mashina')"),0);
// Next step: three words not yet said, levels and topic sheets.
const sug=run('suggest().map(x=>x.w.id)');assert.equal(sug.length,3);
assert.ok(sug.every(id=>run("stateOf('"+id+"')")<2));
assert.equal(document.querySelectorAll('.levels .chip').length,T);
click('lvtopic:12');assert.ok(modal.open);click('playtopic:12');assert.equal(run('topic'),12);assert.ok(action('start'));click('close');
click('lvtopic:12');click('targettopic:12');assert.ok(!modal.open);
assert.equal(run("targets().map(w=>w.id).join()"),'korova,pig,sheep');
click('plan:'+sug.join(','));assert.equal(run("targets().map(w=>w.id).join()"),sug.join());
run("put('meta/plan',{targets:['mashina','day']});current=0");
at('palabras');click('state:mashina:ru');assert.equal(run('counts().join()'),'1,1');
click('star:sobaka');assert.ok(run("targets().some(x=>x.id==='sobaka')"));
el('input[name=es]').value='<b>palabra</b>';el('input[name=ru]').value='слово';
el('#filter').constructor.prototype.scrollIntoView=()=>{};
change(el('#newWord'),'submit');
assert.equal(run('counts().join()'),'1,1');assert.equal(document.querySelector('#words strong b'),null);
at('guia');click('check:dos:q');click('summary');assert.ok(el('#summary').value.includes('Не знаю'));click('close');
click('reset');click('close');assert.equal(run('counts().join()'),'1,1');
// Guided video call: preparation, message for the other adult, six steps and the end.
at('jugar');
click('menu:es');
click('call:prep');
assert.ok(el('#callNote').value.includes(run("cards.find(c=>c.key===topicCards()[0].key).ru")));
click('call:note:es');
assert.ok(el('#callNote').value.includes('Videollamada corta'));
click('call:go');
for(let i=0;i<6;i++){assert.ok(el('#callClock'));click('call:turn');click('call:next')}
assert.ok(modal.textContent.includes('6'));
click('close');assert.ok(!modal.open);
// Spanish article in call phrases.
run("topic=0;call={step:2,turns:0,start:Date.now()};voice='es';callStep()");
assert.ok(modal.textContent.includes('el gato'));
click('call:end');click('close');
// Family photos and videos: one row per card, filters, search, and a family word replaces the recorded one in text.
at('videos');
assert.equal(document.querySelectorAll('.clipRow').length,N);
assert.equal(document.querySelectorAll('input[type=file][data-clip]').length,N);
assert.equal(document.querySelectorAll('input[type=file][data-photo]').length,N);
run("voice='es';render()");click('cf:novoice');assert.equal(document.querySelectorAll('.clipRow').length,12);
click('cf:all');el('#clipFind').value='vaca';change(el('#clipFind'),'input');assert.equal(document.querySelectorAll('.clipRow').length,1);
el('#clipFind').value='';change(el('#clipFind'),'input');
run("localClips.cow_foto={k:'cow_foto',key:'cow',kind:'photo',blob:{},local:true}");
assert.ok(run("pic('cow')").includes('blob:foto')&&run("pic('cow')").includes('photo'));
click('cf:mine');assert.equal(document.querySelectorAll('.clipRow').length,1);click('cf:all');
run("delete localClips.cow_foto");
// Family recordings of the sounds: one picker per sound card, played before the name.
click('cf:snd');assert.equal(document.querySelectorAll('.clipRow').length,run('cards.filter(c=>c.snd).length'));
assert.equal(document.querySelectorAll('input[type=file][data-sound]').length,run('cards.filter(c=>c.snd).length'));click('cf:all');
run("localClips.cow_snd_es={k:'cow_snd_es',key:'cow',lang:'es',kind:'sound',blob:{},local:true};render()");
assert.ok(document.querySelector('[data-action="sndplay:cow"]'));
srcs.length=0;run("sayWithSound('cow')");assert.equal(srcs.at(-1),'blob:foto');
run("delete localClips.cow_snd_es");srcs.length=0;run("sayWithSound('cow')");assert.equal(srcs.at(-1),run("asset('es','cow')"));assert.ok(!run("pic('cow')").includes('blob:'));
run("voice='es';localClips.car_es={k:'car_es',key:'car',lang:'es',word:'carro',blob:{},local:true}");
assert.equal(run("wordOf(cards.find(c=>c.key==='car'))"),'carro');
assert.equal(run("phraseOf(cards.find(c=>c.key==='car'))"),'El carro va.');
assert.equal(run("wordOf(cards.find(c=>c.key==='car'),'ru')"),'машина');
run("delete localClips.car_es");
console.log('PASS', bundle?'offline':'source',`${T*M*2} sessions, ${rounds} rounds, ${N} cards, ${N*3-silent} media assets, sounds, levels, next step, photos, video call guide, family videos, timer, diary, adult guide`);
