const starter=[
 {jp:"こんにちは",romaji:"Konnichiwa",fa:"سلام"},
 {jp:"ありがとう",romaji:"Arigatou",fa:"ممنون"},
 {jp:"ねこ",romaji:"Neko",fa:"گربه"},
 {jp:"いぬ",romaji:"Inu",fa:"سگ"},
 {jp:"みず",romaji:"Mizu",fa:"آب"},
 {jp:"さくら",romaji:"Sakura",fa:"شکوفه گیلاس"},
 {jp:"ともだち",romaji:"Tomodachi",fa:"دوست"},
 {jp:"おはよう",romaji:"Ohayou",fa:"صبح بخیر"}
];
const load=(key,fallback)=>{try{return JSON.parse(localStorage.getItem(key))??fallback}catch{return fallback}};
let words=load("nq_words",starter),xp=load("nq_xp",0),missed=load("nq_missed",[]),mode="flash",index=0,flipped=false,selected=null;
const $=s=>document.querySelector(s), game=$("#game");
function save(){localStorage.setItem("nq_words",JSON.stringify(words));localStorage.setItem("nq_xp",xp);localStorage.setItem("nq_missed",JSON.stringify(missed));}
function stats(){let level=Math.floor(xp/50)+1;$("#xp").textContent=xp;$("#level").textContent=level;$("#count").textContent=words.length;$("#progressBar").style.width=(xp%50)*2+"%";$("#progressLabel").textContent=`پیشرفت مرحله ${level} · ${xp%50}/50 XP`;}
function addXP(n=10){xp+=n;save();stats();}
function remember(w){if(!missed.some(x=>x.jp===w.jp)){missed.push(w);save();}}
function current(){return words[index%words.length]}
function feedback(msg){return `<div class="feedback">${msg}</div>`}
function render(){
 stats();document.querySelectorAll(".mode").forEach(b=>b.classList.toggle("active",b.dataset.mode===mode));
 if(!words.length){game.innerHTML="<p>هنوز کلمه‌ای نداری. یک کلمه اضافه کن.</p>";return}
 const w=current();
 if(mode==="flash"){
  game.innerHTML=`<h3>🃏 فلش‌کارت <span class="muted">${index%words.length+1} / ${words.length}</span></h3><div class="card" id="flip">${flipped?`<div class="meaning">${w.fa}</div><div class="jp">${w.jp}</div><div class="romaji">${w.romaji}</div>`:`<div class="jp">${w.jp}</div><div class="romaji">${w.romaji}</div><div class="hint">برای دیدن معنی لمس کن 👆</div>`}</div><div class="actions"><button class="btn secondary" id="prev">قبلی</button><button class="btn" id="next">بعدی ←</button></div>`;
  $("#flip").onclick=()=>{flipped=!flipped;render()};$("#prev").onclick=()=>{index=(index+words.length-1)%words.length;flipped=false;render()};$("#next").onclick=()=>{index=(index+1)%words.length;flipped=false;render()};
 }else if(mode==="quiz"){
  let opts=[...words].sort((a,b)=>a.jp===w.jp?-1:b.jp===w.jp?1:0).slice(0,4);if(!opts.some(x=>x.jp===w.jp))opts[0]=w;
  game.innerHTML=`<h3>🎯 معنی این کلمه چیه؟</h3><div class="card"><div class="jp">${w.jp}</div><div class="romaji">${w.romaji}</div></div><div class="options">${opts.sort(()=>Math.random()-.5).map(x=>`<button class="option" data-answer="${escapeHTML(x.jp)}">${x.fa}</button>`).join("")}</div><div id="result"></div>`;
  game.querySelectorAll("[data-answer]").forEach(b=>b.onclick=()=>{let ok=b.dataset.answer===w.jp;if(ok)addXP();else remember(w);$("#result").innerHTML=feedback(ok?"درست گفتی! 🎉 +10 XP":`اشکالی نداره! جواب درست: ${w.fa}`)+`<button class="btn" id="continue">سؤال بعدی ←</button>`;$("#continue").onclick=()=>{index++;render()};game.querySelectorAll("[data-answer]").forEach(x=>x.disabled=true)});
 }else if(mode==="type"){
  game.innerHTML=`<h3>⌨️ کلمه ژاپنی را بنویس</h3><div class="card"><div class="meaning">${w.fa}</div><div class="romaji">راهنما: ${w.romaji}</div></div><input id="typed" placeholder="کلمه ژاپنی..." autocomplete="off"><button class="btn" id="check">بررسی جواب</button><div id="result"></div>`;
  $("#check").onclick=()=>{let ok=$("#typed").value.trim()===w.jp;if(ok)addXP();else remember(w);$("#result").innerHTML=feedback(ok?"آفرین! کاملاً درست بود 🎉 +10 XP":`جواب درست: ${w.jp}`)+`<button class="btn" id="continue">کلمه بعدی ←</button>`;$("#continue").onclick=()=>{index++;render()}};
 }else if(mode==="review"){
  game.innerHTML=`<h3>🔁 مرور اشتباهات (${missed.length})</h3>`+(missed.length?missed.map(x=>`<div class="wordrow"><div><b>${x.jp}</b><small>${x.romaji} · ${x.fa}</small></div><button class="btn secondary tiny" data-remove="${escapeHTML(x.jp)}">بلدم ✓</button></div>`).join(""):"<p class='muted'>هنوز اشتباهی ثبت نشده. عالیه! 🌟</p>");
  game.querySelectorAll("[data-remove]").forEach(b=>b.onclick=()=>{missed=missed.filter(x=>x.jp!==b.dataset.remove);save();render()});
 }else if(mode==="add"){
  game.innerHTML=`<h3>✏️ افزودن کلمه جدید</h3><label>کلمه ژاپنی</label><input id="jp" placeholder="مثلاً ねこ"><label>تلفظ (Romaji)</label><input id="romaji" placeholder="مثلاً Neko"><label>معنی فارسی</label><input id="fa" placeholder="مثلاً گربه"><button class="btn" id="add">＋ افزودن کلمه</button><div id="result"></div><h3 style="margin-top:22px">دفتر لغات من</h3>`+words.map(x=>`<div class="wordrow"><div><b>${x.jp}</b><small>${x.romaji} · ${x.fa}</small></div></div>`).join("");
  $("#add").onclick=()=>{let jp=$("#jp").value.trim(),fa=$("#fa").value.trim(),romaji=$("#romaji").value.trim()||"—";if(!jp||!fa){$("#result").innerHTML=feedback("کلمه و معنی را وارد کن.");return}if(words.some(x=>x.jp===jp)){$("#result").innerHTML=feedback("این کلمه قبلاً اضافه شده.");return}words.push({jp,fa,romaji});save();render();$("#result").innerHTML=feedback("کلمه اضافه شد! 🌸")};
 }else if(mode==="match"){
  let pool=words.slice(0,Math.min(4,words.length));game.innerHTML=`<h3>🧩 کلمه ژاپنی را به معنی‌اش وصل کن</h3><p class="muted">اول یک کلمه ژاپنی، بعد معنی فارسی آن را انتخاب کن.</p><div class="options">${pool.map(x=>`<button class="option" data-jp="${escapeHTML(x.jp)}">${x.jp} · ${x.romaji}</button>`).join("")}</div><hr style="border:0;border-top:1px solid #eee;margin:16px 0"><div class="options">${[...pool].sort(()=>Math.random()-.5).map(x=>`<button class="option" data-fa="${escapeHTML(x.jp)}">${x.fa}</button>`).join("")}</div><div id="result"></div>`;
  game.querySelectorAll("[data-jp]").forEach(b=>b.onclick=()=>{selected=b.dataset.jp;game.querySelectorAll("[data-jp]").forEach(x=>x.style.borderColor=x===b?"#a77bd5":"#e8def5")});
  game.querySelectorAll("[data-fa]").forEach(b=>b.onclick=()=>{if(!selected){$("#result").innerHTML=feedback("اول یک کلمه ژاپنی انتخاب کن.");return}let ok=b.dataset.fa===selected;if(ok){addXP();$("#result").innerHTML=feedback("درست وصل کردی! +10 XP 🎉")}else{remember(words.find(x=>x.jp===selected));$("#result").innerHTML=feedback("این جفت درست نیست؛ دوباره تلاش کن.")}selected=null;game.querySelectorAll("[data-jp]").forEach(x=>x.style.borderColor="#e8def5")});
 }
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
document.querySelectorAll(".mode").forEach(b=>b.addEventListener("click",()=>{mode=b.dataset.mode;flipped=false;selected=null;render()}));
if("serviceWorker" in navigator){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(console.error))}
render();