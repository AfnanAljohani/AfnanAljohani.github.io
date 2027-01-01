(function(){
var K="ewa-exam-v1",S={};try{S=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function $(s,r){return Array.from((r||document).querySelectorAll(s))}
$(".copy").forEach(function(b){b.onclick=function(){var t=b.parentElement.querySelector("code").textContent;function d(x){b.textContent=x;setTimeout(function(){b.textContent="نسخ"},1500)}
if(navigator.clipboard)navigator.clipboard.writeText(t).then(function(){d("تم النسخ")},function(){d("ظلّل وانسخ")});else d("ظلّل وانسخ")}});
if(!document.getElementById("p1"))return;
function score(){[["sm","m"],["sf","f"],["sx","x"]].forEach(function(a){var e=document.getElementById(a[0]),n=0;Object.keys(S).forEach(function(k){if(k[0]===a[1]&&S[k].ok)n++});e.textContent=n+" / "+e.textContent.split("/")[1].trim()})}
function fb(q,ok,t){var f=q.querySelector(".fb");f.hidden=false;f.classList.toggle("bad",!ok);if(t)f.querySelector("b").textContent=t}
function tab(id,push){if(!/^p[123]$/.test(id))id="p1";$(".tabs button").forEach(function(b){b.setAttribute("aria-selected",String(b.dataset.t===id))});$(".part").forEach(function(p){p.hidden=p.id!==id});if(push)history.replaceState(null,"","#"+id)}
$(".tabs button").forEach(function(b){b.onclick=function(){tab(b.dataset.t,true)}});tab(location.hash.slice(1)||"p1");
if(/^#p[123]$/.test(location.hash))window.scrollTo(0,0);
window.addEventListener("hashchange",function(){tab(location.hash.slice(1))});
function mcq(q,i){var r=$("input",q);r.forEach(function(x,j){x.disabled=true;if(x.value==="1")x.parentElement.classList.add("right");else if(j===i)x.parentElement.classList.add("wrong")});r[i].checked=true;q.querySelector(".opts").classList.add("done");var ok=r[i].value==="1";fb(q,ok,ok?"صح":"غلط، الإجابة الصحيحة باللون الأخضر");return ok}
$(".mcq").forEach(function(q){if(S[q.id])mcq(q,S[q.id].i);$("input",q).forEach(function(x,i){x.onchange=function(){S[q.id]={i:i,ok:mcq(q,i)};save();score()}})});
$(".fill").forEach(function(q){var inp=q.querySelector(".code input"),a=JSON.parse(q.dataset.a);if(S[q.id]){inp.value=S[q.id].v;if(S[q.id].ok)fb(q,true,"صح")}
function chk(){var v=inp.value.trim().replace(/^[.]|[()'"\s]/g,"");if(!v){inp.focus();return}var ok=a.indexOf(v)>=0;if(ok){fb(q,true,"صح");S[q.id]={v:inp.value,ok:!(S[q.id]&&S[q.id].seen),seen:S[q.id]&&S[q.id].seen};save();score()}else{var f=q.querySelector(".fb");if(f.hidden||f.classList.contains("bad")){var m=q.querySelector(".try")||q.querySelector(".row").appendChild(Object.assign(document.createElement("span"),{className:"try"}));m.setAttribute("role","status");m.textContent=a.some(function(z){return z.toLowerCase()===v.toLowerCase()})?"قريب، انتبه لحالة الأحرف":"غلط، جرّب مرة ثانية"}}if(ok){var m2=q.querySelector(".try");if(m2)m2.remove()}}
q.querySelector(".check").onclick=chk;inp.onkeydown=function(e){if(e.key==="Enter")chk()};
q.querySelector(".show").onclick=function(){if(!(S[q.id]&&S[q.id].ok))S[q.id]={v:a[0],ok:false,seen:true};inp.value=a[0];fb(q,true,"الحل: "+a[0]);save();score()}});
$(".expl").forEach(function(q){var t=q.querySelector("textarea"),c=q.querySelector(".cnt");function n(){var k=(t.value.match(/[^.!?؟\n]*[^\s.!?؟][^.!?؟\n]*([.!?؟](?!\d)|\n|$)/g)||[]).length;c.textContent=k+" جملة"+(k<4?"، المطلوب 4 إلى 6":k>6?"، أطول من المطلوب":"، ممتاز")}
var s=S[q.id]||{};t.value=s.v||"";n();function open(){q.querySelector(".fb").hidden=false}if(s.ok)open();
t.oninput=function(){n();S[q.id]=Object.assign(S[q.id]||{},{v:t.value});save()};q.querySelector(".show").onclick=function(){open();S[q.id]=Object.assign(S[q.id]||{},{v:t.value,ok:true});save();score()}});
document.getElementById("reset").onclick=function(){if(this.dataset.c){try{localStorage.removeItem(K)}catch(e){}S={};location.reload()}else{this.dataset.c=1;this.textContent="اضغط مرة ثانية لمسح إجاباتك";var b=this;setTimeout(function(){delete b.dataset.c;b.textContent="ابدأ من جديد"},4000)}};
score()})();