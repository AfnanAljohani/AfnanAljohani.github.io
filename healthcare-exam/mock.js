(function(){
var K="ewa-mock-v1",S={};try{S=JSON.parse(localStorage.getItem(K)||"{}")}catch(e){}
function save(){try{localStorage.setItem(K,JSON.stringify(S))}catch(e){}}
function $(s,r){return Array.from((r||document).querySelectorAll(s))}function one(s){return document.querySelector(s)}
var T=["سلامة البيانات وتعريف الغياب", "الالتزام بوقت الحضور", "سلوك الحجز", "التنبؤ بالطلب اليومي", "الرجوع بعد الغياب"],cur=null,tick=null,LIM=180*60;
function st(k){return S[k]||(S[k]={a:{},t0:Date.now()})}
function form(){return document.getElementById("k"+cur)}
function total(){return $(".q",form()).length}
function done(){var a=S[cur].a;return Object.keys(a).filter(function(k){return k[0]!=="c"&&String(a[k]).trim()!==""}).length}
function clock(){var s=S[cur],u=Math.floor(((s.t1||Date.now())-s.t0)/1000),l=s.t1?u:LIM-u,n=Math.abs(l),p=function(x){return String(x).padStart(2,"0")};
one(".clock").textContent=(l<0?"+":"")+Math.floor(n/3600)+":"+p(Math.floor(n/60)%60)+":"+p(n%60);one(".st").textContent=s.t1?"الوقت اللي أخذته":(l<0?"انتهى الوقت، كمّل للتدريب":"باقي من 3 ساعات")+"، جاوبت "+done()+" من "+total()}
function norm(v){return v.trim().replace(/^[.]|[()'"\s]/g,"")}
function grade(show){var s=S[cur],f=form(),sum=0,rows="<tr><th>المحور</th><th>خيارات</th><th>أكواد</th><th>شرح</th><th>المجموع</th></tr>";
$(".topic",f).forEach(function(tp,i){var m=0,c=0,x=0;
$(".mcq",tp).forEach(function(q){var r=$("input",q),v=s.a[q.dataset.id],ok=v!==undefined&&r[v].value==="1";if(ok)m+=2;if(show){r.forEach(function(z,j){z.disabled=true;z.parentElement.classList.toggle("right",z.value==="1");z.parentElement.classList.toggle("wrong",String(j)===String(v)&&z.value!=="1")});fb(q,ok,v===undefined?"ما جاوبت":ok?"صح":"غلط، الصحيح باللون الأخضر")}});
$(".fill",tp).forEach(function(q){var a=JSON.parse(q.dataset.a),v=norm(s.a[q.dataset.id]||""),ok=a.indexOf(v)>=0;if(ok)c+=2;if(show){q.querySelector(".code input").readOnly=true;fb(q,ok,ok?"صح":(v?"غلط":"ما جاوبت")+"، الصحيح: \u2066"+a[0]+"\u2069")}});
$(".expl",tp).forEach(function(q){var ch=s.a["c"+q.dataset.id]||[];x+=ch.length*2;if(show){q.querySelector("textarea").readOnly=true;q.querySelector(".fb").hidden=false}});
sum+=m+c+x;rows+="<tr><td>"+(i+1)+". "+T[i]+"</td><td dir=ltr>"+m+"/4</td><td dir=ltr>"+c+"/6</td><td dir=ltr>"+x+"/10</td><td dir=ltr><b>"+(m+c+x)+"/20</b></td></tr>"});
document.getElementById("rt").innerHTML=rows;document.getElementById("tot").textContent=sum+" / 100"}
function fb(q,ok,t){var f=q.querySelector(".fb");f.hidden=false;f.classList.toggle("bad",!ok);f.querySelector("b").textContent=t}
function open(k){cur=k;var s=st(k),f=form();save();one(".pick").hidden=true;one(".bar").hidden=false;f.hidden=false;
$(".mcq",f).forEach(function(q){var v=s.a[q.dataset.id];if(v!==undefined)$("input",q)[v].checked=true});$(".fill",f).forEach(function(q){q.querySelector(".code input").value=s.a[q.dataset.id]||""});$(".expl",f).forEach(function(q){q.querySelector("textarea").value=s.a[q.dataset.id]||"";var c=s.a["c"+q.dataset.id]||[];$(".pts input",q).forEach(function(b,i){b.checked=c.indexOf(i)>=0})});
if(s.t1)finish(false);clock();clearInterval(tick);tick=setInterval(clock,1000);one(".bar").style.top=one(".top").offsetHeight+"px";document.documentElement.style.scrollPaddingTop="150px";window.scrollTo(0,0)}
function finish(go){one(".result").hidden=false;form().querySelector(".end").hidden=true;grade(true);if(go){window.scrollTo(0,0);one(".result").focus({preventScroll:true})}}
$(".pick button").forEach(function(b){var k=b.dataset.k;if(S[k])b.textContent=S[k].t1?"شوف نتيجتك":"كمّل الاختبار";b.onclick=function(){open(k)}});
$(".mock").forEach(function(f){
$(".mcq",f).forEach(function(q){$("input",q).forEach(function(r,i){r.onchange=function(){S[cur].a[q.dataset.id]=i;save();clock()}})});
$(".fill",f).forEach(function(q){var n=q.querySelector(".code input");n.oninput=function(){S[cur].a[q.dataset.id]=n.value;save()};n.onkeydown=function(e){if(e.key==="Enter")e.preventDefault()}});
$(".expl",f).forEach(function(q){var t=q.querySelector("textarea");t.oninput=function(){S[cur].a[q.dataset.id]=t.value;save()};var c=$(".pts input",q);c.forEach(function(b){b.onchange=function(){S[cur].a["c"+q.dataset.id]=c.map(function(z,i){return z.checked?i:-1}).filter(function(i){return i>=0});save();grade(false)}})});
f.onsubmit=function(e){e.preventDefault();var left=total()-done(),p=f.querySelector(".left"),b=f.querySelector(".end .btn");if(left&&!f.dataset.ok){f.dataset.ok=1;p.textContent="باقي "+left+" بدون إجابة. اضغط مرة ثانية للتسليم.";b.textContent="سلّم على أي حال";return}S[cur].t1=Date.now();save();finish(true);clock()}});
document.getElementById("back").onclick=function(){location.reload()};
document.getElementById("again").onclick=function(){delete S[cur];save();location.reload()};
})();