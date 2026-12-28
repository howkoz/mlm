
const $=id=>document.getElementById(id), money=n=>'$'+n.toFixed(2), time=n=>Math.floor(n/60)+':'+String(Math.floor(n%60)).padStart(2,'0')
const titles=['Unilevel','Binary','Matrix','Stairstep breakaway','Hybrid','Compare all five']
const info=[
['Who introduced whom? Follow an order back through the people who made the introductions.','Ben joined through you. If his customer buys a pack, that order is one level below you. A sale under Eli, who joined through Ben, is two levels below you.','Level 1 pays 8%, then 5%, 4%, 3%, 2%, 1%, 1% and 1% of CV. Your own order does not earn you level pay.','480 × 8% + 480 × 5% + 240 × 4% = $72','The first two levels each sold or bought ten packs. Kai accounts for five more packs on level three.','Who is on your first level?',['Ben','Eli'],'You introduced Ben directly. Eli is on level two.'],
['Why can a busy team earn zero commission? See what happens when sales land on only one side.','Imagine two baskets. Every order below you goes into the left or right basket. At month end, pair equal amounts from the two sides.','The smaller side pays 10% of its CV. Unpaired volume carries forward. Monthly pay is capped at ten times your own CV in dollars.','10% × 480 = $48','The left has 720 CV and the right has 480. After pairing, 240 CV stays on the left for next month.','If the left has 720 CV and the right has zero, what pays this month?',['$72','$0'],'There is nothing to pair on the right, so commission is zero.'],
['What if your first row is full? Watch a new person move to the next open spot.','Each person has two spaces directly below them. As rows fill, the next person takes an open space farther down. Your third direct introduction can land in row two.','The row determines the rate. The eight rows pay 5%, 4%, 4%, 3%, 3%, 2%, 2% and 2% of CV.','384 × 5% + 432 × 4% + 384 × 4% = $51.84','Eight packs are in row one, nine in row two and eight in row three. A seat stays fixed after placement.','How many seats are on the second row below you?',['Four','Two'],'Each of the two seats on row one has two seats below it.'],
['What changes when someone on your team reaches your rank? Follow the difference in rates.','Group volume includes your orders and all orders below you. In this example, 150 CV earns Supervisor at 5%, 400 earns Manager at 10%, and 800 earns Director at 15%.','Your own orders earn your rate. Below you, subtract the highest rate already passed. A new Director forms a separate group. The next Director above gets a 2% override on that group instead.','15% minus 10% = 5%','For a Director above a Manager, the difference on 480 CV is $24. If the group doubles to 960 CV and breaks away, the 2% override is $19.20. This is one branch only.','When a Manager becomes a Director, what happens to that branch?',['The old rate stays','An override replaces the difference'],'The branch now has its own Director. The next Director above earns the override.'],
['Where do the three payments come from? Separate level pay, a match and the shared pool.','Start with eight level rates of 6%, 4%, 3%, 2%, 2%, 1%, 1% and 1%. Add a 20% match on the level pay of people you brought in directly. Their pay stays intact.','Active leaders with 400 group CV or more and at least two active direct introductions split 2% of company CV equally. If total commissions exceed 25% of CV, payments are reduced proportionally.','$55.20 + $7.68 + $8.96 = $71.84','Your direct team earned $38.40 in level pay, giving you a $7.68 match. Three leaders share $26.88 equally.','Does your match reduce Ben’s pay?',['No','Yes'],'The company pays the match separately.'],
['Which plan is easiest to explain? See how the ranking changes when the priorities change.','The film ranks the plans for a fictional new company. It puts Unilevel first for simplicity, followed by Hybrid, Stairstep breakaway, Matrix and Binary.','A different question produces a different answer. For example, which plan pays the most commission to this whole team during this particular month?','$201.60 across the team','Stairstep breakaway pays the most here. The ranking is a judgment about priorities. One fictional month cannot determine future results.','Does the simplest plan also pay the most in this example?',['Yes','No'],'Unilevel is the film’s pick for simplicity. Stairstep pays more in this month.']]

const palettes=[['#d4ecdc','#146049'],['#dceafb','#245f9d'],['#eee3ff','#7045a5'],['#ffebce','#ab5317'],['#ccefea','#14626a'],['#f8ded9','#9f443e']]
function art(i){
let s='',dot=(x,y,r=10)=>s+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="currentColor" stroke="var(--bg)" stroke-width="3"/>',path=d=>s+='<path d="'+d+'" fill="none" stroke="currentColor" stroke-width="3" stroke-linejoin="round"/>'
if(i<3||i==4){
let xs=i==0?[60,120,180,240]:[94,206]
xs.forEach((x,j)=>{path('M150 30V53H'+x+'V80');if(i!==0||j==1||j==3){let z=i==0?19:27;for(let k of [x-z,x+z]){path('M'+x+' 80V103H'+k+'V128');dot(k,128,9)}}dot(x,80,13)})
dot(150,28,16)
if(i==1||i==4)s+='<text x="150" y="111" text-anchor="middle" font-size="26" font-weight="bold" fill="currentColor">'+(i==1?'⇄':'+')+'</text>'
if(i==4) s+='<circle cx="150" cy="28" r="22" fill="none" stroke="currentColor" stroke-dasharray="4 3" stroke-width="2"/>'
}else{(i==3?[25,51,78,105]:[65,32,48,92,74]).forEach((h,j)=>{let x=(i==3?64:43)+j*45;s+='<rect x="'+x+'" y="'+(140-h)+'" width="36" height="'+h+'" rx="6" fill="currentColor" opacity="'+(.48+j*.12)+'"/>';dot(x+18,126-h,9)})}
return '<svg viewBox="0 0 300 160" aria-hidden="true">'+s+'</svg>'}
function done(f){try{return localStorage.getItem('watched-'+f.key)==='yes'}catch{return false}}
function home(){
$('main').innerHTML=hub()+`<div class="opsBanner"><div><div class="eyebrow">Inside the business</div><h2>Running an MLM</h2><p>Follow a $75 order from checkout to payout. Then see what it takes to cover a month of expenses.</p></div><a class="btn" href="#operate">Explore operations →</a></div><div class="directory"><a href="#lessons">01 &nbsp; Films</a><a href="#library">02 &nbsp; Written plans</a><a href="#compare">03 &nbsp; Compare</a><a href="#orvanna">04 &nbsp; Case study</a><a href="#handbook">05 &nbsp; Handbook & FAQ</a></div><section id="lessons"><div class="row"><div><div class="eyebrow">Explore the library</div><h2>Five plans and a comparison</h2><p>Start with Unilevel. Each film follows the same ten people. The written guides use the simulator’s 31-person team.</p></div><span id="progress">${films.filter(done).length} of 6 watched on this device</span></div>
<div class="cards">${films.map((f,i)=>`<div class="card" style="--bg:${palettes[i][0]};--ink:${palettes[i][1]}"><a href="#${f.key}"><div class="art"><span class="tag">FILM 0${i+1}</span>${art(i)}<span class="play">▶ &nbsp;${time(f.duration)}</span></div><div class="body"><h3>${titles[i]}</h3><p>${info[i][0]}</p><div class="meta"><span>${done(f)?'✓ Watch again':'Watch film'}</span><span>→</span></div></div></a><a class="read" href="${i<5?"#read-"+f.key:"#comparison"}">${i<5?"Read the plan & explore diagrams":"Read the comparison"} ↗</a></div>`).join('')}</div></section>
${library()}<section id="compare"><div class="eyebrow">Film example · 10 people</div><h2>Same month, different results</h2><p>Ten fictional people bought 10 packs and sold 18 more to customers. Each pack counts for 48 commission points, or CV. That gives the team 1,344 CV.</p><div class="actions"><a class="tab" href="#comparison">Read the 31-person comparison</a><a class="tab" href="#simulator-compare">Compare in the simulator</a></div><br>
<div class="cols"><div class="panel"><h3>Follow one person</h3><p><label for="person">Choose a team member</label> &nbsp;<select id="person">${people.map(([n],i)=>'<option value="'+i+'">'+n+'</option>').join('')}<option value="10">Whole team</option></select></p><p id="about"></p><div id="bars" class="sub" aria-live="polite"></div><p class="small">Plan commissions only. A zero means no commission this month. Retail margin is separate.</p></div>
<div class="panel"><h3>What happens on one sale?</h3><p>You buy a pack for $60 and sell it to a customer for $75. You keep a $15 margin before expenses. Your direct sponsor may also receive commission.</p><p>Try changing how many packs your customers buy. Assume the sponsor is active and all sales stand.</p><br><label for="packs">Packs sold &nbsp; <b id="num"></b></label><input type="range" id="packs" min="1" max="12" value="1"><div id="result" aria-live="polite"></div><p class="small">This separate example uses the Unilevel first-level rate. Moving the slider leaves the ten-person film example unchanged.</p></div></div></section>
<div class="actions"><a class="btn" href="#simulator">Edit orders in the 31-person simulator →</a></div>${caseStudy()}<section id="words"><div class="eyebrow">Plain English</div><h2>Words you’ll hear</h2>${[
['What is a compensation plan?','A company’s rules for who qualifies, which orders count and how much commission is paid. Multi-level marketing (MLM) can pay people on sales across several layers of a team.'],
['How are PV and CV different?','Personal volume (PV) helps decide if you qualify. In these films one pack gives 60 PV, enough to be active for the month. Your customers’ orders count too. Commissionable volume (CV) is the number used for pay. That same pack gives 48 CV.'],
['What are sponsor, upline and placement?','Your sponsor introduced you. The chain of people above you is your upline. Placement is your spot on a team diagram. Some plans put you under someone other than your sponsor, called spillover.'],
['What is a leg?','A person immediately below you and everyone under that person form a branch, also called a leg. A binary plan has two branches.'],
['Is a commission the same as profit?','No. To estimate net profit, add your commission and retail margin, then account for expenses such as fees, unsold products and shipping. Refunds can reverse earlier payments.'],
['Why are there different numbers in the reference library?','This course uses the December 2026 whiteboard examples with ten people and up to eight paid levels. The written guides and simulator model 31 people with different rates. Compare results within one model at a time.']
].map(([q,a])=>'<details><summary>'+q+'</summary><p>'+a+'</p></details>').join('')}<p class="sub">Ready for a different example? <a href="#guides">Read the written guides ↗</a></p></section>`
bindOR();mini(-1);$('person').onchange=()=>{let i=+$('person').value,all=i==10,[n,s,o,c]=people[i]||[],vals=films.slice(0,5).map(f=>all?f.total:f.pay[i]);$('about').textContent=all?'All ten members combined.':(s?s+' introduced '+n+'. ':'You introduced Ben, Cara and Dev. ')+o+' personal pack and '+c+' customer '+(c==1?'pack':'packs')+'.'
$('bars').innerHTML=vals.map((v,j)=>`<div class="row"><a href="#${films[j].key}">${titles[j]} ↗</a><b>${money(v)}</b></div><div class="bar"><i style="width:${100*v/Math.max(1,...vals)}%"></i></div>`).join('')}
$('person').onchange()
$('packs').oninput=()=>{let n=+$('packs').value;$('num').textContent=n;$('result').innerHTML=`<p>Your retail margin</p><div class="math">${n} × $15 = ${money(15*n)}</div><p>Your sponsor’s level-one commission</p><div class="math">${48*n} CV × 8% = ${money(48*n*.08)}</div>`}
$('packs').oninput()}

function lesson(i){
const f=films[i],x=info[i],chapters=f.chapters.slice()
if(i<5)chapters.push([[244.611,273.326,276.553,298.543,292.855][i],'The ten-person example'])
$('main').innerHTML=`<article class="lesson"><div class="row"><a href="#lessons" class="link">← All films</a><button class="link" id="share">Copy lesson link</button></div><div class="eyebrow">Film 0${i+1} / 06 · ${time(f.duration)} · English captions</div><h1>${titles[i]}</h1><p>${x[0]}</p>
<div class="watch"><div><video id="player" controls playsinline preload="metadata" aria-label="${titles[i]} whiteboard film" src="${asset}media/${f.key}.mp4"><track kind="captions" label="English" srclang="en" src="${asset}media/${f.key}.vtt"></video><details id="trans"><summary>Search the transcript</summary><div class="scroll"><input id="search" aria-label="Search transcript" placeholder="Find a word or phrase"><div id="cues"></div></div></details></div>
<div class="panel"><h3>Jump to a chapter</h3><br>${chapters.map(([s,t])=>`<button class="chapter" data-t="${s}"><span>${time(s)}</span>${t}</button>`).join('')}</div></div>
<div class="cols"><div class="panel"><div class="eyebrow">In plain English</div><p>${x[1]}</p><p>${x[2]}</p></div><div class="panel"><div class="eyebrow">From the film</div><div class="math">${x[3]}</div><p>${x[4]}</p><p><a class="link" href="#compare">Compare all five plans →</a></p></div></div>
<br><div class="panel"><div class="eyebrow">Check your understanding</div><h3 style="margin:14px 0">${x[5]}</h3>${x[6].map((a,j)=>`<button class="answer" aria-pressed="false">${a}</button>`).join('')}<p id="feedback" role="status"></p></div>
<div class="row"><a class="link" href="#${i?films[i-1].key:'lessons'}">← ${i?titles[i-1]:'Films'}</a><a class="btn" href="#${i<5?films[i+1].key:'compare'}">${i<5?'Next · '+titles[i+1]:'Compare the films'} →</a></div>${i<5?resources(i):more()}</article>`
let v=$('player'),buttons=[...document.querySelectorAll('.chapter')]
function jump(t){if(v.readyState<1){v.onloadedmetadata=()=>{v.currentTime=+t}}else v.currentTime=+t;v.play().catch(()=>{});v.scrollIntoView({block:'center'})}
buttons.forEach(b=>b.onclick=()=>jump(b.dataset.t))
v.ontimeupdate=()=>buttons.forEach((b,j)=>b.classList.toggle('current',v.currentTime>=chapters[j][0]&&v.currentTime<(chapters[j+1]?.[0]??Infinity)))
v.onended=()=>{try{localStorage.setItem('watched-'+f.key,'yes')}catch{}}
$('share').onclick=async()=>{try{await navigator.clipboard.writeText(location.href);$('share').textContent='Copied ✓'}catch{prompt('Copy this link',location.href)}}
let answers=[...document.querySelectorAll('.answer')]
answers.forEach((b,j)=>b.onclick=()=>{answers.forEach(a=>a.setAttribute('aria-pressed',a==b));$('feedback').textContent=(j===i%2?'Correct. ':'Look again. ')+x[7]})
const box=$('cues'),search=$('search')
fetch(asset+'media/'+f.key+'.vtt').then(r=>r.text()).then(txt=>{
const lines=txt.trim().split(/\r?\n\s*\r?\n/).filter(x=>x.includes('-->')).map(x=>{let [a,...b]=x.split(/\r?\n/);return [a.split(' ')[0].split(':').reduce((s,n)=>s*60+Number(n),0),b.join(' ')]})
search.oninput=()=>{box.replaceChildren();for(let [s,t] of lines){if(!t.toLowerCase().includes(search.value.toLowerCase()))continue;let b=document.createElement('button');b.className='cue';let stamp=document.createElement('span');stamp.textContent=time(s);b.append(stamp,t);b.onclick=()=>jump(s);box.append(b)}if(!box.childElementCount)box.textContent='No match. Try a shorter phrase.'};search.oninput()}).catch(()=>box.textContent='Transcript unavailable. Use the CC control on the film.')
}
function render(){
 resetReader(); if(showReader())return;
const key=location.hash.slice(1), i=films.findIndex(f=>f.key===key),idx=films.slice(0,5).findIndex(f=>f.key===key.split('-')[1])
if(opTabs.includes(key)){operations(key);return}
if(key==='plans'){location.replace('#library');return}
if(key.startsWith('orvanna-')||['library','orvanna','handbook'].includes(key)){
 document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash===(key==='library'?'#library':'#orvanna')))
 if(!$('handbook'))home()
 document.title=(key==='library'?'Written plans':'Orvanna case study')+' | MLM U'
 jumpOR(key);return
}
const sim=key==='simulator'||key.startsWith('simulator-'),read=key==='guides'||key.startsWith('read-')
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#'+(sim?'simulator':read?'guides':i>=0?'lessons':key)))
document.title=(sim?'Payout simulator':read?'Written plans':i<0?'MLM University':titles[i])+' | MLM U'
if(sim){
 if(idx>=0||key==='simulator-compare'){
  comparing=idx<0
  if(!comparing)plan=idx
  document.title=(comparing?'Compare all plans':labels[plan]+' simulator')+' | MLM U'
  simulator();if(idx>=0)mountTabs(idx,"simulator")
 }else choosePlan()
}
else if(read)guide(Math.max(idx,0))
else if(i>=0){lesson(i);if(i<5)mountTabs(i,"film")}
else home()
if(['lessons','compare','words'].includes(key))$(key).scrollIntoView();else scrollTo(0,0)}
window.addEventListener('hashchange',render)
