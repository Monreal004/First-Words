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
assert.equal(words.length,30);
assert.equal(run('new Set(topics.flatMap(t=>t[2].split(" "))).size'),30);
assert.equal(run('topics.every(t=>new Set(t[2].split(" ")).size===3)'),true);
assert.equal(run('recordings.every(([k,w])=>cards.some(c=>c.key===k&&c.ru===w))'),true);
for(const key of words)for(const group of ['es','ru','art']){
 const url=run("asset('"+group+"','"+key+"')");
 if(bundle)assert.ok(url.startsWith('data:')&&url.length>1500);
 else assert.ok(existsSync(new URL(url,root)));
}
const play=mode=>{
 click('mode:'+mode);
 assert.equal(document.querySelector('#together'),null);
 assert.ok(!action('start').disabled);click('start');
 assert.equal(clock.size,1);assert.ok(clock.has(120000));
};
const back=()=>{
 assert.ok(el('.end'));
 click('adult');el('#answer').select=()=>{};el('#answer').value='99';click('return');assert.ok(modal.open);
 el('#answer').value=String(run('session.answer'));click('return');assert.ok(!modal.open);
};
for(const language of ['es','ru']){
 click('menu:'+language);
 run("voice='"+language+"';render()");
 for(let i=0;i<7;i++){click('shuffle');click('idea:'+run('idea'));assert.ok(el('ol li'));click('close')}
 for(let topic=0;topic<12;topic++){
   run('topic='+topic);
   for(let mode=0;mode<3;mode++){
     play(mode);
     for(let i=0;i<3;i++){
       assert.equal(run('session.index'),i);
       let key=run('session.card.key');
       if(mode===2){click('hide');click('look');click('hide')}
       if(mode!==0){
         click('choose:'+run('session.options.find(x=>x!==session.card).key'));
         assert.ok(el('#hint').textContent);
       }
       click('choose:'+key);
       assert.equal(srcs.at(-1),run("asset(voice,session.card.key)"));
       assert.ok(modal.querySelector('.pic[data-k="'+key+'"].play'),'picture moves with its word');
       click('next');
     }
     assert.equal(clock.size,0);back();
   }
 }
 click('credits');assert.ok(modal.querySelectorAll('details').length===30);click('close');
}
assert.equal(run('counts().join()'),'1,0');
play(0);clock.get(120000)();back();
play(2);change(document,'visibilitychange');run('leave()');back();
play(1);click('mute');let count=srcs.length;click('next');click('choose:'+run('session.card.key'));assert.equal(srcs.length,count);
click('finish');back();
at('hoy');click('count');assert.equal(run("reps('mashina')"),1);click('undo');assert.equal(run("reps('mashina')"),0);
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
// Family videos: thirty rows, and a family word replaces the recorded one in text.
at('videos');
assert.equal(document.querySelectorAll('.clipRow').length,30);
assert.equal(document.querySelectorAll('input[type=file][data-clip]').length,30);
run("voice='es';localClips.car_es={k:'car_es',key:'car',lang:'es',word:'carro',blob:{},local:true}");
assert.equal(run("wordOf(cards.find(c=>c.key==='car'))"),'carro');
assert.equal(run("phraseOf(cards.find(c=>c.key==='car'))"),'El carro va.');
assert.equal(run("wordOf(cards.find(c=>c.key==='car'),'ru')"),'машина');
run("delete localClips.car_es");
console.log('PASS', bundle?'offline':'source','72 sessions, 216 rounds, 90 media assets, motion, video call guide, family videos, timer, sound, diary, adult guide');
