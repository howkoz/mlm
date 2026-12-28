const opTabs=['operate','economics','company','launch']
const opNames=['Startup check','Company finances','Who does what','Launch roadmap']
function operations(page){
const i=page==='order'?0:opTabs.indexOf(page)
document.title=opNames[i]+' | Running an MLM | MLM U'
document.querySelectorAll('nav a').forEach(a=>a.classList.toggle('active',a.hash==='#operate'))
$('main').innerHTML=`<div class="ops"><div class="opsHead"><div><div class="eyebrow">MLM UNIVERSITY &nbsp; / &nbsp; BUSINESS OPERATIONS</div><h1>Running an MLM</h1><p>Start with the customer target. Then explore costs, team roles and the launch plan.</p></div>
<svg viewBox="0 0 355 135" aria-hidden="true"><defs><pattern id="dotsOps" width="14" height="14" patternUnits="userSpaceOnUse"><circle cx="3" cy="3" r="1" fill="#51769d44"/></pattern></defs><rect width="355" height="135" fill="url(#dotsOps)"/>
<g fill="none" stroke="#5c85ae" stroke-width="2"><path d="M25 92H330M48 92L128 38L203 74L291 27" stroke-dasharray="5 5"/></g>
${[[48,92],[128,38],[203,74],[291,27]].map(([x,y],j)=>`<g transform="translate(${x} ${y})"><path d="M-30 0V9L0 24L30 9V0" fill="#3974c9"/><path d="M-30 0L0 -15L30 0L0 15Z" fill="${i===j?'#59efd3':'#bde5ff'}"/><circle r="5" fill="#143769"/><text y="41" text-anchor="middle" font-size="12" font-weight="bold" fill="#163755">${['Target','Money','Team','Launch'][j]}</text></g>`).join('')}</svg></div>
<div class="opNav">${opNames.map((label,j)=>`<a href="#${opTabs[j]}" ${j===i?'aria-current="page"':''}><span>0${j+1}</span>${label}</a>`).join('')}</div>
<div id="opBody"></div><div class="row opNext"><a href="#business" class="link">Read the business guide →</a><a class="btn" href="#${opTabs[(i+1)%4]}">${i===3?'Startup check':opNames[i+1]} →</a></div></div>`
if(page==="order")opMap();else [startupView,opMoney,opRoles,opLaunch][i]();scrollTo(0,0)
}
function opMap(){
$('opBody').innerHTML=`<iframe title="Animated order journey" id="opFrame" src="${asset}order.html?v=type3"></iframe><div class="panel opsReceipt"><div><div class="eyebrow">Completed sale · one pack</div><h2>Where the $75 goes</h2><p>The store collects $75 for the seller. After the seller’s $15 retail margin, $60 belongs to the company before expenses. The five eligible sponsors share $12, calculated on 48 commissionable points.</p></div><div>${receipt([15,14,6,2.25,12,25.75],['Retail margin','Product cost','Shipping','Payment fee','Team commissions','Left for overhead'])}</div></div>
<details><summary>Why the last $25.75 is not net profit</summary><p>It still has to pay for the team, software, product support and other fixed expenses. A returned order also costs money. Try the monthly calculator to spread those costs across all sales.</p><p><a class="link" href="#economics">Calculate a month →</a></p></details>`
const frame=$('opFrame')
frame.onload=()=>{let main=frame.contentDocument.querySelector('main');if(!main)return;new ResizeObserver(()=>{frame.style.height=Math.ceil(main.getBoundingClientRect().height+4)+'px'}).observe(main)}
}
const opColors=['#234c9c','#407ce9','#8d70c8','#d8932a','#139995','#12694b']
const usd=n=>new Intl.NumberFormat('en-US',{style:'currency',currency:'USD'}).format(n)
function receipt(costs,labels){
const total=costs.reduce((a,b)=>a+Math.max(b,0),0)
return `<div class="opStack">${costs.map((v,i)=>`<i style="background:${opColors[i]};width:${total?Math.max(0,v)/total*100:0}%"></i>`).join('')}</div>`+costs.map((v,i)=>`<div class="opLine"><span><i style="background:${opColors[i]}"></i>${labels[i]}</span><b>${usd(v)}</b></div>`).join('')
}
const opFields=[
['Active distributors',100,0,5000,1],['Customers per distributor',10,0,100,1],['Packs per customer',1,1,10,1],
['Product cost per pack ($)',14,0,60,.25],['Shipping per pack ($)',6,0,40,.25],['Processing fee (%)',3,0,10,.1],['Commission (% of 48 CV)',25,0,25,.0001],['Full refunds (%)',4,0,100,1],['Lost chargebacks (%)',1,0,100,1],['Fee per lost dispute ($)',15,0,100,1],['Monthly fixed costs ($)',18000,0,500000,100],['Opening cash ($)',30000,0,1000000,100]]
const opDefault=opFields.map(x=>x[1])
let opValues=opDefault.slice()
function month(values){
 const [team,buyers,qty,cost,ship,fee,rate,refund,dispute,penalty,fixed,cash]=values
 const packs=team*buyers*qty,retained=1-(refund+dispute)/100,net=60*retained,commission=.48*rate*retained,processing=.75*fee,loss=penalty*dispute/100
 const contribution=Math.round((net-cost-ship-processing-commission-loss)*1e10)/1e10
 const profit=contribution*packs-fixed,advance=packs*(cost+ship)+fixed
 return {packs,net,retained,commission,processing,loss,contribution,profit,advance,breakEven:!fixed&&contribution>=0?0:contribution>0?Math.ceil(fixed/contribution):null,cashEnd:cash+profit}
}
function opMoney(){
$('opBody').innerHTML=`<div class="opLead"><h2>Can the company cover its costs?</h2><p>One month of fictional sales. Each pack is a separate $75 order. Try a scenario or enter your own numbers.</p></div>
<div class="actions">${['Original month','Slow start','More returns','Growing team'].map((n,i)=>`<button class="tab" data-case="${i}">${n}</button>`).join('')}</div>
<div class="opModel"><div class="panel opInputs">${opFields.map(([name,v,min,max,step],i)=>`${[0,3,7,10].includes(i)?'<h3>'+({0:'Sales volume',3:'Cost per sale',7:'Returns and disputes',10:'Overhead and cash'})[i]+'</h3>':''}<label>${name}<input type="number" data-cost="${i}" min="${min}" max="${max}" step="${step}" value="${opValues[i]}"></label>`).join('')}<p class="small">The two loss rates together cannot exceed 100%. The commission rate models a blended payout within a 25% ceiling.</p></div>
<div id="opResults" aria-live="polite"></div></div>
<details><summary>Model assumptions and calculation notes</summary><p>Sales volume equals active distributors × unique customers each × packs per customer. Each pack ships separately. The company keeps $60 on a retained order. Each seller keeps $15. A lost order reverses both amounts and all commissions. Refunds and lost disputes are separate shares of shipped orders.</p><p>The company pays product, shipping and processing costs on every shipment, even after returns. Processing is a percentage of $75. Only lost disputes incur the extra dispute fee. The model assumes no resale value and no recoverable fees. Percentages produce expected averages. Calculations use unrounded values until display.</p><p>Break-even is fixed costs divided by positive contribution per shipped pack, rounded up. Cash estimates assume product, shipping and fixed costs are paid before collections and all remaining amounts settle in the same month. Taxes, financing, inventory beyond this month, reserves and timing delays are excluded. This is a teaching scenario, not a forecast.</p></details>`
const fields=[...document.querySelectorAll('[data-cost]')]
fields.forEach((el,i)=>{
 el.oninput=()=>{
 const [,v,min,max,step]=opFields[i]
 let cap=i===7?100-opValues[8]:i===8?100-opValues[7]:max
 let n=Math.max(min,Math.min(cap,+el.value||0))
 if(i===6)financePlan=null
 opValues[i]=[0,1,2].includes(i)?Math.floor(n):i===6?Number(n.toFixed(4)):Math.round(n*100)/100
 if(el.value!==''&&+el.value!==opValues[i])el.value=opValues[i]
 document.querySelectorAll('[data-case]').forEach(b=>b.classList.remove('active'));draw()
 }
 el.onblur=()=>el.value=opValues[i]
})
document.querySelectorAll('[data-case]').forEach((b,i)=>b.onclick=()=>{
 financePlan=null;opValues=Object.assign(opDefault.slice(),[{}, {0:45,1:6},{7:18,8:3},{0:180,10:26000}][i])
 fields.forEach((el,j)=>el.value=opValues[j]);document.querySelectorAll('[data-case]').forEach(x=>x.classList.toggle('active',b===x));draw()
})
function draw(){
const {packs,net,retained,commission,processing,loss,contribution,profit,advance,breakEven,cashEnd}=month(opValues)
const [team,buyers,qty,cost,ship,fee,rate,refund,dispute,penalty,fixed,cash]=opValues
const delta=profit-month(opDefault).profit
$('opResults').innerHTML=`<div class="opProfit"><div class="eyebrow">${financePlan===null?"":labels[financePlan]+" · "}Monthly operating ${profit<0?'loss':'profit'} · before tax</div><strong>${usd(profit)}</strong><div>${delta===0?'Original profit level':usd(Math.abs(delta))+(delta>0?' above':' below')+' the original month'}</div><div class="opSide"><div>Shipped packs<b>${num(packs)}</b></div><div>Per pack before fixed costs<b>${usd(contribution)}</b></div></div></div>
<div class="panel"><h3>From retail sales to company revenue</h3>${[['Gross retail orders',packs*75],['Refunds and lost disputes',-packs*75*(refund+dispute)/100],['Seller margins',-packs*15*retained],['Company revenue',net*packs]].map(([a,b])=>`<div class="opLine"><span>${a}</span><b>${usd(b||0)}</b></div>`).join('')}<h3>Company expenses</h3>
${receipt([cost*packs,ship*packs,processing*packs,loss*packs,commission*packs,fixed],['Products','Shipping','Processing','Dispute fees','Team commissions','Fixed costs'])}
<h3>Break-even</h3><p>${breakEven===null?'No profitable volume at these costs. Adjust per-pack expenses or reduce losses.':!breakEven?'No fixed costs to cover.':num(breakEven)+' shipped packs needed. '+num(Math.abs(packs-breakEven))+' packs '+(packs>=breakEven?'above':'below')+' that mark.'}</p>
<div class="opMeter"><i style="width:${breakEven?Math.min(100,100*packs/breakEven):breakEven===0?100:0}%"></i></div>
<h3>Cash timing</h3><p>Paying product, shipping and overhead before collections takes ${usd(advance)}. ${advance>cash?'The opening cash shortfall is '+usd(advance-cash)+'.':'Opening cash covers that amount.'}</p><div class="opLine"><span>Estimated closing cash</span><b>${usd(cashEnd)}</b></div></div>`
}
draw()
}
const departments=[
['Founders','Set the operating rules','Choose a product, an initial market and a customer need. Assign one named owner for each launch decision and identify who can pause sales.','Who approves a price change or stops a launch?','Signed responsibilities and budget'],
['Product & sourcing','Check the economics','Confirm landed cost, shelf life and supplier capacity. Price a repeat order including shipping, refunds and the maximum team payout.','Can the product sell at retail without a business opportunity attached?','Supplier terms and unit cost sheet'],
['Distributor support','Enroll the field','Record the agreement, sponsor, placement and payout details. Test the welcome email, training and the process for correcting an enrollment error.','Can a new seller explain the difference between a sale and a commission?','Verified account and sponsor tree'],
['Customer care','Manage repeat orders','Show the customer price, renewal date and cancellation path. Send a receipt and let the customer update or stop the next order.','Can a customer buy without becoming a distributor?','Customer record and renewal history'],
['Payments','Confirm the money','Check duplicate requests and fraud flags before authorization. Capture approved payments, match processor deposits and investigate missing settlements.','What happens if a customer clicks twice or the bank declines?','Order-to-deposit reconciliation'],
['Fulfillment','Deliver the product','Reserve stock for paid orders. Pick, pack and ship, then write tracking back to the customer record. Investigate paid orders with no shipment.','Which orders are late and who will contact those buyers?','Shipment and inventory record'],
['Commission operations','Calculate the month','Take a snapshot of orders, returns and sponsor relationships. Check qualified members, rank and paid levels. Compare sample statements with manual calculations.','Can a seller trace each commission to its source order?','Versioned commission statements'],
['Treasury','Pay the field','Match approved statements to the funding total. Confirm payout destinations, release the batch and reconcile successful, rejected and returned payments.','Can a failed payment be retried without paying everyone twice?','Approved batch and exception list'],
['Returns & disputes','Reverse the right amounts','Match the return or dispute to one original order. Reverse volume and unpaid commission once. For paid commissions, track the adjustment under the published policy.','Has the same order already been credited?','Linked return and adjustment history'],
['Technology','Connect the records','Connect the store, customer accounts, inventory, processor, commissions and accounting using one order reference. Give each role only the access it needs.','Can operations reconstruct an order after an outage?','System map and recovery drill'],
['Compliance','Review field activity','Have qualified reviewers check market requirements, product language, income examples and distributor training before launch. Give customers a complaint route and record corrective actions.','Who reviews complaints and unapproved seller claims?','Approved materials and review log'],
['Finance','Close the books','Separate customer orders from distributor purchases. Reconcile sales, commissions, refunds and cash, then revisit overhead and stock needs before expanding.','How long can the company fund orders before deposits arrive?','Monthly results and cash plan']]
function opRoles(){
 $('opBody').innerHTML=`<div class="opLead"><h2>Who owns each decision?</h2><p>A small team may share roles. Select any responsibility to see the work, the question to ask and the record to keep.</p></div><div class="roleGrid"><div class="roleSelect">${departments.map(([name],j)=>`<button data-role="${j}"><span>${String(j+1).padStart(2,'0')}</span>${name}</button>`).join('')}</div><div id="roleDetail" class="panel" aria-live="polite"></div></div>
<div class="opLead"><h2>The operating calendar</h2></div><div class="opCadence">${[['Daily','Resolve declined or duplicate payments, unshipped orders, refund requests and support cases.'],['Weekly','Review repeat customers, cancellation reasons, inventory coverage and distributor communications.'],['Monthly','Freeze the order month, reconcile commissions, release payouts and compare operating results with the cash plan.']].map(([a,b])=>`<div class="panel"><h3>${a}</h3><p>${b}</p></div>`).join('')}</div>`
 const select=j=>{
 const [name,title,work,ask,record]=departments[j]
 document.querySelectorAll('[data-role]').forEach((b,i)=>b.setAttribute('aria-pressed',i===j))
 $('roleDetail').innerHTML=`<div class="eyebrow">${name} · ${j+1} of 12</div><h2>${title}</h2><p>${work}</p><div class="opAsk">${ask}</div><b>Record to keep</b><p>${record}</p><div class="actions"><button class="tab" id="nextRole">${j<11?'Next responsibility':'Start again'} →</button></div>`
 $('nextRole').onclick=()=>select((j+1)%12)
 }
 document.querySelectorAll('[data-role]').forEach((b,j)=>b.onclick=()=>select(j));select(0)
}
const stages=[
['0 to 2','Product','Founders and product lead','Decide what to sell and to whom.','Confirm product and market requirements with qualified advisers','Document landed cost and supplier terms','Test demand with retail customers','Proceed when the product can be sold in the target market and its costs are documented.'],
['2 to 5','Design','Finance and compliance','Set the budget before choosing a plan.','Calculate the cost of a sale and a full return','Test commission rules on uneven teams','Review contracts, claims and cancellation terms','Proceed when the plan stays within budget in stressed scenarios.'],
['5 to 8','Build','Technology and operations','Connect the store to the back office.','Enroll a sample team and confirm placement','Run test orders through approval, decline and return','Reconcile a test commission and payout file','Proceed when every test payment can be traced back to the order.'],
['8 to 10','Pilot','Support and treasury','Run a small, controlled launch.','Train the first sellers and test support routing','Verify shipping, renewal and cancellation flows','Match the first payout batch to statements','Proceed when the first live month balances and exceptions have owners.'],
['10 to 18','Scale','Leadership and finance','Expand only where customer demand supports it.','Review customer repeat orders and net returns','Confirm inventory and funding for the next cycle','Review field claims and actual payouts against budget','Expand when repeat demand, service capacity and cash can support the next group.']]
function opLaunch(){
 let checked=[]
 try{checked=JSON.parse(localStorage.getItem('mlmuLaunchV1')||'[]')}catch{}
 $('opBody').innerHTML=`<div class="opLead"><h2>From idea to first 18 months</h2><p>This sample timeline uses five decision points. Move forward when the work is ready. Select a phase to review the checklist.</p></div><div class="opTimeline">${stages.map(([months,title],i)=>`<button data-phase="${i}"><small>Months ${months}</small><b>${title}</b><span></span></button>`).join('')}</div><div class="panel phaseCard" id="phase"></div><p class="small" id="saved"></p><div class="actions"><a href="#economics" class="link">Check the operating budget →</a><a href="#company" class="link">Assign responsibilities →</a></div>`
 const progress=()=>document.querySelectorAll('[data-phase]').forEach((b,i)=>b.querySelector('span').textContent=[0,1,2].filter(k=>checked.includes(i*3+k)).length+' / 3 complete')
 const show=i=>{
 const [months,title,owner,goal,...tasks]=stages[i]
 document.querySelectorAll('[data-phase]').forEach((b,k)=>b.setAttribute('aria-pressed',i===k))
 $('phase').innerHTML=`<div><div class="eyebrow">Phase 0${i+1} · ${owner}</div><h2>${goal}</h2><p>${tasks[3]}</p></div><div>${tasks.slice(0,3).map((t,k)=>`<label><input type="checkbox" value="${i*3+k}" ${checked.includes(i*3+k)?'checked':''}>${t}</label>`).join('')}<button class="tab" id="advance">${i<4?'Next phase':'Review from the start'} →</button></div>`
 $('advance').onclick=()=>show((i+1)%5)
 $('phase').onchange=e=>{let k=+e.target.value;checked=checked.filter(x=>x!==k);if(e.target.checked)checked.push(k);progress();try{localStorage.setItem('mlmuLaunchV1',JSON.stringify(checked));$('saved').textContent='Progress saved in this browser only.'}catch{$('saved').textContent='Browser storage unavailable. Checks will reset when you leave.'}}
 }
 document.querySelectorAll('[data-phase]').forEach((b,i)=>b.onclick=()=>show(i));progress();show(0)
 $('saved').textContent='Checkmarks are stored in this browser only.'
}

const startup=[50,8,10000]
// Keep the workbook's placement and qualification mix constant across scenarios.
const startupRates=baseCase.totals.map(total=>Number((100*total/baseCase.total).toFixed(4)))
let startupPlan=0,financePlan=null
function startupView(){
 const fields=[['Active sellers',5000],['Customers per seller',100],['Monthly fixed costs ($)',500000]]
 $('opBody').innerHTML=`<div class="startCard"><div class="startTop"><div><div class="eyebrow">Startup check · One month</div><h2>What does each plan cost?</h2></div><button class="tab" id="startReset">Reset</button></div>
 <p>Choose a plan to see what the company pays and how many customers cover its costs. Each customer buys one $75 pack.</p>
 <div class="startFields"><label>Compensation plan<select id="startupPlan">${labels.map((label,i)=>'<option value="'+i+'">'+label+'</option>').join('')}</select></label>
 ${fields.map(([name,max],i)=>'<label>'+name+'<input type="number" min="0" max="'+max+'" step="1" value="'+startup[i]+'" data-start="'+i+'"></label>').join('')}</div>
 <div id="startResult" aria-live="polite"></div>
 <div class="actions"><button id="addBuyer" class="btn">Try one more customer per seller</button><button class="tab" id="advanced">See the cost breakdown →</button></div>
 <div id="planCompare"></div>
 <p class="small">Estimates use the same fictional 31-person team to set each plan’s average commission rate. Changing seller counts changes sales volume only. Actual payouts depend on team structure, ranks and qualifications.</p>
 <details><summary>How these estimates work</summary><p id="rateSource"></p>
 <p>Each kept sale gives the seller $15 and the company $60 before expenses. We reverse both amounts and the commission on 4% refunded orders and 1% lost disputes. Every shipment costs $14 for product, $6 for shipping and $2.25 for processing. Each lost dispute costs another $15.</p>
 <p>We divide monthly fixed costs by the amount left per order and round up to the next whole customer. Startup purchases, financing and taxes are excluded. Each seller serves different customers.</p>
 <a class="link" href="#simulator-compare">Explore the 31-person team →</a></details>
 <p class="small"><a class="link" href="#order">Follow a single order →</a></p></div>`
 const inputs=[...document.querySelectorAll('[data-start]')],picker=$('startupPlan')
 function values(i){const v=opDefault.slice();v[0]=startup[0];v[1]=startup[1];v[10]=startup[2];v[6]=startupRates[i];return v}
 function refresh(){
  picker.value=startupPlan
  const invalid=inputs.find(x=>!x.value||!x.validity.valid)
  $('advanced').disabled=!!invalid
  $('addBuyer').disabled=!!invalid||+inputs[1].value>=100||!+inputs[0].value
  const i=startupPlan
  $('rateSource').textContent=labels[i]+' pays '+usd(baseCase.totals[i])+' in team commissions on '+num(baseCase.total)+' commissionable volume (CV) points in the original workbook. We apply that average rate ('+startupRates[i]+'%, rounded to four decimal places) to 48 CV per kept order.'
  if(invalid){$('planCompare').replaceChildren();$('startResult').textContent='Enter a whole number from 0 to '+num(Number(invalid.max))+' for '+fields[+invalid.dataset.start][0].toLowerCase()+'.';return}
  inputs.forEach((x,j)=>startup[j]=+x.value)
  const results=labels.map((_,j)=>month(values(j)))
  const {packs,breakEven,profit,contribution,commission,retained}=results[i]
  const team=commission*packs,margin=15*retained*packs,gap=breakEven-packs,s=startup[0]
  const needed=gap>0?num(gap)+' more customer'+(gap===1?'':'s')+' needed':profit===0?'Costs covered exactly':'Costs covered'
  const note=gap>0&&s?'With '+num(s)+' sellers, you need '+num(Math.ceil(breakEven/s))+' customers each if sales are evenly split.':!s&&gap>0?'Add active sellers to see the target per seller.':''
  $('startResult').innerHTML=`<div class="paySummary">
  <div><span>Team commissions</span><strong>${usd(team)}</strong><small>${labels[i]} · ${startupRates[i].toFixed(2)}% of CV</small></div>
  <div><span>Total paid to sellers</span><strong>${usd(team+margin)}</strong><small>Includes ${usd(margin)} retail margin</small></div>
  <div><span>To cover fixed costs</span><strong>${usd(contribution)}</strong><small>Per customer after order costs</small></div></div>
  <div class="startRead ${profit>=0?'positive':''}"><div><strong>${num(packs)} customers</strong><span>${num(breakEven)} needed to break even</span></div>
  <div class="startTrack"><i style="width:${breakEven?Math.min(100,packs/breakEven*100):100}%"></i></div>
  <div><b>${needed}</b><strong>${usd(Math.abs(profit))} ${profit<0?'shortfall':profit>0?'left over':'left'}</strong></div>
  ${note?'<p>'+note+'</p>':''}</div>`
  $('planCompare').innerHTML='<h3>Same sales, five plans</h3><div class="pcRow pcHead"><span>Plan</span><span>Team commissions</span><span>Break-even customers</span><span>Monthly result</span></div>'+results.map((r,j)=>`<button class="pcRow" aria-pressed="${j===i}" data-pick="${j}"><span>${labels[j]}</span><span>${usd(r.commission*packs)}</span><span>${num(r.breakEven)}</span><span>${usd(r.profit)}</span></button>`).join('')
 }
 picker.onchange=()=>{startupPlan=+picker.value;refresh()}
 $('planCompare').onclick=e=>{const b=e.target.closest('[data-pick]');if(b){startupPlan=+b.dataset.pick;refresh();$('planCompare').querySelector('[aria-pressed=true]').focus({preventScroll:true})}}
 inputs.forEach(x=>x.oninput=refresh)
 $('startReset').onclick=()=>{startupPlan=0;inputs.forEach((x,i)=>x.value=[50,8,10000][i]);refresh()}
 $('addBuyer').onclick=()=>{inputs[1].value=+inputs[1].value+1;refresh()}
 $('advanced').onclick=()=>{opValues=values(startupPlan);financePlan=startupPlan;location.hash='economics'}
 refresh()
}
