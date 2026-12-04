const $ = (id) => document.getElementById(id);
const STORE = "studyflow_entries_v1";
let entries = JSON.parse(localStorage.getItem(STORE) || "[]");
let duration = 25 * 60, remaining = duration, interval = null, running = false;
const circumference = 2 * Math.PI * 106;

function todayKey(){ const d=new Date(); return `${d.getFullYear()}-${d.getMonth()+1}-${d.getDate()}`; }
function todayEntries(){ return entries.filter(e=>e.day===todayKey()); }
function render(){
  const todays=todayEntries(), minutes=todays.reduce((s,e)=>s+Number(e.minutes),0);
  $("focusTotal").innerHTML=`${minutes}<span>m</span>`;
  $("sessionTotal").textContent=todays.length;
  const pct=Math.min(100,Math.round(minutes/120*100));
  $("goalProgress").textContent=pct; $("goalBar").style.width=pct+"%";
  $("entries").innerHTML=entries.length?entries.slice().reverse().map(e=>`
    <article class="entry"><div class="entry-top"><h3>${escapeHTML(e.subject)}</h3><span class="mood">${escapeHTML(e.mood)}</span></div>
    <p>${escapeHTML(e.note||"A focused session. Keep going.")}</p><div class="entry-foot"><span>${e.minutes} MIN FOCUSED</span><time>${escapeHTML(e.date)}</time></div></article>`).join(""):`<div class="empty-state"><span>✳</span><p>Your first study session is waiting here.</p><small>Start the timer or add a journal entry.</small></div>`;
}
function escapeHTML(s){return String(s).replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));}
function save(){localStorage.setItem(STORE,JSON.stringify(entries));render();}
function toast(msg){const t=$("toast");t.textContent=msg;t.classList.add("show");setTimeout(()=>t.classList.remove("show"),2200);}
function displayTimer(){const m=Math.floor(remaining/60),s=remaining%60;$("timerDisplay").textContent=`${String(m).padStart(2,"0")}:${String(s).padStart(2,"0")}`;$("timerProgress").style.strokeDasharray=circumference;$("timerProgress").style.strokeDashoffset=circumference*(1-remaining/duration);}
function stopTimer(){clearInterval(interval);interval=null;running=false;$("startPause").textContent="Start focus";}
function startTimer(){if(running){stopTimer();return; }running=true;$("startPause").textContent="Pause";interval=setInterval(()=>{remaining--;displayTimer();if(remaining<=0){stopTimer();const mins=Math.round(duration/60);entries.push({subject:"Focus session",minutes:mins,mood:"Focused",note:"Completed a timer session.",day:todayKey(),date:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})});save();toast("Focus session complete. Nice work!");remaining=duration;displayTimer();}},1000);}
$("startPause").addEventListener("click",startTimer);
$("resetTimer").addEventListener("click",()=>{stopTimer();remaining=duration;displayTimer();});
document.querySelectorAll(".duration").forEach(b=>b.addEventListener("click",()=>{stopTimer();document.querySelectorAll(".duration").forEach(x=>x.classList.remove("active"));b.classList.add("active");duration=Number(b.dataset.minutes)*60;remaining=duration;displayTimer();}));
$("studyForm").addEventListener("submit",e=>{e.preventDefault();const subject=$("subject").value.trim(),minutes=Number($("minutes").value);if(!subject||minutes<1)return;entries.push({subject,minutes,mood:$("mood").value,note:$("note").value.trim(),day:todayKey(),date:new Date().toLocaleTimeString([],{hour:"2-digit",minute:"2-digit"})});save();e.target.reset();toast("Added to your study journal.");});
$("clearEntries").addEventListener("click",()=>{if(!entries.length)return;if(confirm("Clear all your study journal entries?")){entries=[];save();toast("Journal cleared.");}});
$("themeToggle").addEventListener("click",()=>{document.body.classList.toggle("light");localStorage.setItem("studyflow_theme",document.body.classList.contains("light")?"light":"dark");});
if(localStorage.getItem("studyflow_theme")==="light")document.body.classList.add("light");
const now=new Date();$("dateChip").textContent=now.toLocaleDateString(undefined,{weekday:"short",month:"short",day:"numeric"}).toUpperCase();$("todayLabel").textContent=now.toLocaleDateString(undefined,{weekday:"long",month:"short",day:"numeric"}).toUpperCase();
displayTimer();render();
