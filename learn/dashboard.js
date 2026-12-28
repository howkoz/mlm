const labels=titles.slice(0,5), colors=['#2366e8','#008a84','#8451d0','#bb5b17','#1c829e']
const initial=()=>seed.map(x=>x.slice(2,4)),baseCase=calculate(initial())
let orders=initial(),member=0,plan=0,mode='all'
const baseURL=location.pathname.includes('/learn/')?'../':'./', asset=baseURL+'learn/'
const book=baseURL+'simulator/MLM-Comp-Plan-Payout-Simulator.xlsx'
const num=n=>n.toLocaleString('en-US')
function hub(){
return `<div class="intro"><div><div class="eyebrow">DIRECT SELLING &nbsp; / &nbsp; LEARNING CENTER</div>
<h1>Compensation<br>plans, <em>explained.</em></h1>
<p>Follow a sale through five MLM plans. See who qualifies, how payments move up a team and why the same orders can produce different commissions.</p>
<div class="actions"><a href="#lessons" class="btn">Explore the plans &nbsp; ↓</a><a href="#simulator" class="btn ghost">Try the simulator ↗</a></div></div>
<div class="preview"><div class="row"><strong>Monthly commissions</strong><span class="pill">31 people</span></div>
<div class="switch" id="switch">${['Whole team','Ana','Ben','Cara'].map((n,i)=>`<button data-id="${i-1}" aria-pressed="${!i}">${n}</button>`).join('')}</div>
<div id="mini"></div><div class="row caption"><span>Workbook example · ${num(baseCase.total)} CV</span><a href="#simulator">Edit orders →</a></div></div></div>`
}
function plot(values,click=false){
return values.map((v,i)=>`<${click?'button':'div'} class="metric ${click&&plan===i?'chosen':''}" data-plan="${i}"><span>${i===3?'Stairstep':labels[i]}</span><span class="track"><i style="width:${v*100/Math.max(...values,1)}%;background:${colors[i]}"></i></span><b>${money(v)}</b></${click?'button':'div'}>`).join('')
}
function mini(i){$('mini').innerHTML=plot(i<0?baseCase.totals:baseCase.rows[i].pay);document.querySelectorAll('#switch button').forEach(b=>{b.setAttribute('aria-pressed',+b.dataset.id===i);b.onclick=()=>{member=Math.max(0,+b.dataset.id);mode=+b.dataset.id<0?'all':'one';mini(+b.dataset.id)}})}
function resources(i){
let g=guides[i],pdf=s=>baseURL+s.replace('.html','.pdf')
return `<div class="docs"><div class="eyebrow">Written guide · 31-person workbook</div><h2>${labels[i]} rules</h2><p>Use these rates with the simulator. The ten-person film uses a separate teaching example.</p><br>
${g.rules.map(([q,a,b],j)=>`<details ${j?'':'open'}><summary>${q}</summary><p>${a}</p><p class="small">${b.replace("; what the regulator wants to see","")}</p></details>`).join('')}
<div class="resources"><div><h3>Study the plan</h3><a href="${baseURL+g.guide}">Full written explanation ↗</a><a href="${baseURL+g.book}">Plan brochure ↗</a><a href="#simulator-${films[i].key}">Simulate this plan →</a></div>
<div><h3>Follow a payment</h3>${g.maps.map(m=>`<a href="${baseURL+m}">${m.includes('Mature')?'Explore a mature team':'Trace a single $100 sale'} ↗</a>`).join('')}<p class="small">These diagrams use their own example amounts.</p></div>
<div><h3>Keep a copy</h3><a href="${pdf(g.guide)}" download>Guide PDF ↓</a><a href="${pdf(g.book)}" download>Brochure PDF ↓</a><a href="${baseURL+g.excel}" download>Plan workbook ↓</a></div></div></div>`
}
function guide(i){
$('main').innerHTML=`<div class="space"><div class="eyebrow">Reference library</div><h1>Written plans</h1><div class="actions">${labels.map((n,j)=>`<a class="tab ${j===i?'active':''}" href="#read-${films[j].key}">${n}</a>`).join('')}</div>${resources(i)}<div class="actions"><a class="btn" href="#${films[i].key}">▶ Watch the film</a><a class="link" href="${baseURL}reference.html">Original library ↗</a></div>${more()}</div>`
}
function more(){return `<div class="resources"><div><h3>Getting started</h3><a href="${baseURL}business/The-Direct-Selling-Business-Explained.html">How direct selling works ↗</a><a href="#words">Glossary →</a></div><div><h3>Compare plans</h3><a href="${baseURL}plans/06-Comparison/06-Five-Plans-Compared.html">Written comparison ↗</a><a href="#ranking">Watch the ranking →</a></div><div><h3>Explore the model</h3><a href="#simulator">Payout simulator →</a><a href="${book}" download>Full Excel workbook ↓</a></div></div>`}
const descriptions=[
 'Follow commissions up five sponsor levels at 10%, 6%, 4%, 3% and 2% of commissionable volume (CV).',
 'Compare left and right branch volume. The smaller branch pays 10% of its CV.',
 'Follow orders up a two-wide placement tree. The five rows pay 7%, 6%, 5%, 4% and 3% of CV.',
 'See how group volume changes rank, rate differences and Director overrides.',
 'Combine five levels of commission, a 20% match and a shared leadership pool.'
]
function choosePlan(){
 $('main').innerHTML=`<div class="space"><div class="eyebrow">Payout simulator</div><h1>Choose a plan to simulate</h1>
 <p>Select a plan, then change orders to see who gets paid. Your edits follow you when you switch plans in this tab. Refresh to restore the original month.</p>
 <div class="cards picker">${labels.map((name,i)=>`<a class="card" href="#simulator-${films[i].key}" style="--bg:${palettes[i][0]};--ink:${palettes[i][1]}"><div class="art">${art(i)}</div><div class="body"><h3>${name}</h3><p>${descriptions[i]}</p><div class="meta">Simulate ${name} →</div></div></a>`).join('')}</div>
 <p class="sub">Want to compare the same orders across all five plans? <a href="#simulator-compare">Open comparison →</a></p></div>`
}
function focusedPlot(result,r){
 const individual=mode==='one'
 const values=r.parts[plan].map(([name,amount],j)=>[name.split(' · ')[0],individual?amount:result.rows.reduce((total,x)=>total+x.parts[plan][j][1],0)])
 const total=individual?r.pay[plan]:result.totals[plan]
 const chart=(pairs,format)=>{
  let peak=Math.max(.01,...pairs.map(x=>Math.abs(x[1])))
  return pairs.map(([name,value])=>`<div class="portion"><div class="row"><span>${name}</span><b>${format(value)}</b></div><div class="track"><i style="background:${value<0?'#b44744':colors[plan]};width:${100*Math.abs(value)/peak}%"></i></div></div>`).join('')
 }
 let content=chart(values,money)
 if(plan===1){
  if(individual)content=chart([['Left branch',r.left],['Right branch',r.right]],x=>num(x)+' CV')+`<p class="small">${result.cv[member]?num(Math.min(r.left,r.right))+' CV × 10%':'Inactive member · no commission'} · ${num(Math.abs(r.left-r.right))} CV unpaired</p>`
  else content=chart(result.rows.filter(x=>x.pay[1]>0).sort((a,b)=>b.pay[1]-a.pay[1]).slice(0,4).map(x=>[x.name,x.pay[1]]),money)||'<p>No active members have volume on both sides.</p>'
 }
 return `<div class="row amount"><b>${individual?r.name+'’s commission':'Team payout'}</b><strong>${money(total)}</strong></div>${plan===1&&!individual?'<p class="small">Top earners by matched volume</p>':''}${content}`
}

let comparing=false
function simulator(){
$('main').innerHTML=`<div class="space"><div class="eyebrow"><a class="link" href="#simulator">← Change plan</a> &nbsp; / &nbsp; 31 fictional members</div>
<div class="row"><h1>${comparing?"Compare five plans":labels[plan]+" simulator"}</h1><button class="tab" id="reset">↺ Reset all orders</button></div>
<p>${comparing?'Compare one month of orders. Select a bar to see the calculation for a plan.':descriptions[plan]} Edit personal or customer packs below. Each pack adds 48 CV. Changes last until you refresh.</p>
<div class="actions"><b>Load a fresh scenario</b><button class="tab" id="extra">Ben sells 5 extra packs</button><button class="tab" id="quiet">Ana has no orders</button><button class="tab" id="blank">Start at zero</button></div>
<div id="stats" class="stats"></div>
<div class="simgrid"><div class="panel"><div class="eyebrow">01 &nbsp; Edit orders</div>
<label>Team member<select id="member">${seed.map(([n,p],i)=>`<option value="${i}">${n} · ${p<0?'Team lead':'Sponsor '+seed[p][0]}</option>`).join('')}</select></label>
${['Personal packs','Customer packs'].map((n,i)=>`<label for="qty${i}">${n}</label><div class="step"><button aria-label="Decrease ${n}" data-d="-1" data-i="${i}">−</button><input aria-label="${n}" id="qty${i}" type="number" min="0" max="999" step="1" inputmode="numeric"><button aria-label="Increase ${n}" data-d="1" data-i="${i}">+</button></div>`).join('')}
<div id="volume"></div></div><div class="panel"><div class="eyebrow">02 &nbsp; ${comparing?"Compare commissions":labels[plan]+" commissions"}</div><div class="switch" id="mode"><button id="all">Whole team</button><button id="one"></button></div><div id="plots"></div>${comparing?'<p class="small">Select a bar to inspect that plan below.</p>':''}</div></div>
<div id="impact"></div><div class="panel statement" id="statement" aria-live="polite"></div>
<div class="row"><h2>${comparing?'Team':labels[plan]} statement</h2><button class="btn" id="csv">Export CSV ↓</button></div><p class="small">Select a name to edit that person. Amounts exclude retail margin and costs.</p><div class="tablebox" id="table"></div>
<details><summary>How the workbook calculates payments</summary><p>Each pack contributes 60 personal volume points (PV) and 48 commissionable volume points (CV). One personal or customer pack qualifies a member for the month. Each retail sale adds $15 before expenses at a $75 sale price and $60 cost. That margin is shown separately.</p><p>${comparing?'This workbook uses five levels for level-based pay.':descriptions[plan]} ${plan===1?'This month starts with no prior balance.':''} Results are rounded for display after calculation. Counts range from 0 to 999 per input.</p><p><a class="link" href="${comparing?book:baseURL+guides[plan].excel}">Download ${comparing?'the original Excel simulator':labels[plan]+' workbook'} ↓</a></p></details><div class="actions"><a class="btn" href="#simulator">Choose another plan →</a>${comparing?'':'<a class="link" href="#simulator-compare">Compare these orders across plans →</a>'}</div></div>`
$('member').onchange=()=>{member=+$('member').value;mode='one';refresh()}
for(let i=0;i<2;i++){
 const el=$('qty'+i)
 el.oninput=()=>{orders[member][i]=Math.min(999,Math.max(0,Math.floor(+el.value||0)));if(el.value!==''&&+el.value!==orders[member][i])el.value=orders[member][i];refresh(false)}
 el.onblur=()=>el.value=orders[member][i]
}
document.querySelectorAll('.step button').forEach(b=>b.onclick=()=>{let el=$('qty'+b.dataset.i);el.value=+el.value+(+b.dataset.d);el.oninput()})
for(const key of ['reset','extra','quiet','blank'])$(key).onclick=()=>{
 orders=initial();member=0;mode='all'
 if(key==='extra'){member=1;orders[1][1]+=5}
 if(key==='quiet'){orders[0]=[0,0];mode='one'}
 if(key==='blank')orders=orders.map(()=>[0,0])
 refresh()
}
for(let k of ['all','one'])$(k).onclick=()=>{mode=k;refresh()}
refresh()
}
function refresh(inputs=true){
let result=calculate(orders),r=result.rows[member],v=result.cv[member],n=orders[member],sum=result.totals[plan]
if(inputs){$('member').value=member;n.forEach((q,i)=>$('qty'+i).value=q)}
$('stats').innerHTML=[['Team packs',num(result.total/48)],['Team CV',num(result.total)],[labels[plan]+' payout',money(sum)],['Share of team CV',(result.total?100*sum/result.total:0).toFixed(1)+'%']].map(([l,x])=>`<div>${l}<strong>${x}</strong></div>`).join('')
$('volume').innerHTML=`<p><b>${v?'Active':'Inactive'}</b> · ${v/48*60} PV · ${v} CV</p><p class="small">Retail margin before expenses &nbsp; ${money(n[1]*15)}</p>`
$('one').textContent=r.name
for(let k of ['one','all'])$(k).setAttribute('aria-pressed',mode===k)
$('plots').innerHTML=comparing?plot(mode==='one'?r.pay:result.totals,true):focusedPlot(result,r)
document.querySelectorAll('#plots button').forEach(b=>b.onclick=()=>{plan=+b.dataset.plan;refresh();$('plots').children[plan].focus({preventScroll:true})})
const change=sum-baseCase.totals[plan],diffs=result.rows.map((row,i)=>[row.name,row.pay[plan]-baseCase.rows[i].pay[plan]]).filter(a=>Math.abs(a[1])>=.005).sort((a,b)=>Math.abs(b[1])-Math.abs(a[1]))
 const signed=x=>(x<-.005?'−':x>.005?'+':'')+money(Math.abs(x))
 $('impact').innerHTML=orders.some(([a,b],i)=>a!==seed[i][2]||b!==seed[i][3])?`<div class="panel"><div class="row"><h3>What changed in ${labels[plan]}?</h3><strong>${signed(change)} across the team</strong></div><p>Compared with the original month, ${diffs.length===1?'one member’s commission changed':diffs.length+' members saw a change'}.</p><div class="effects">${diffs.map(([n,x])=>'<span>'+n+' <b>'+signed(x)+'</b></span>').join('')}</div></div>`:''
 $('statement').innerHTML=`<div><div class="eyebrow">03 &nbsp; Individual breakdown</div><h3>${r.name} · ${labels[plan]}</h3><p>${r.details[plan]}</p><p>${!v?'No orders counted for this member, so no commission is due.':r.pay[plan]===0?'Active this month, but no payable volume under this rule.':''}</p><a class="link" href="#read-${films[plan].key}">Read the rules →</a></div><div>${r.parts[plan].map(([s,a])=>`<div class="row"><span>${s}</span><b>${money(a)}</b></div>`).join('')}<div class="row total"><strong>Commission</strong><strong>${money(r.pay[plan])}</strong></div></div>`
const show=a=>comparing?a:[a[plan]]
const head=['Name','Personal packs','Customer packs','CV',...show(labels)],data=result.rows.map((x,i)=>[x.name,...orders[i],result.cv[i],...show(x.pay).map(v=>v.toFixed(2))])
const totals=['Total',...([0,1].map(j=>orders.reduce((a,b)=>a+b[j],0))),result.total,...show(result.totals).map(v=>v.toFixed(2))]
$('table').innerHTML='<table>'+[head,...data,totals].map((row,i)=>'<tr class="'+(i===member+1?'sel':'')+'">'+row.map((x,j)=>'<td class="'+(j===(comparing?plan+4:4)?'hi':'')+'">'+(!j&&i&&i<=31?'<button data-member="'+(i-1)+'">'+x+'</button>':j>=4&&i?'$'+x:x)+'</td>').join('')+'</tr>').join('')+'</table>'
$('table').querySelectorAll('button').forEach(b=>b.onclick=()=>{member=+b.dataset.member;mode='one';refresh();$('member').focus();$('member').scrollIntoView({block:'center'})})
$('csv').onclick=()=>{const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([[head,...data,totals].map(r=>r.join(',')).join('\r\n')],{type:'text/csv'}));a.download=comparing?'plan-comparison.csv':films[plan].key+'-statement.csv';a.click();setTimeout(()=>URL.revokeObjectURL(a.href),5000)}
}
