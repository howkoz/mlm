const OR='https://orvanna.io/'
function library(){
return `<section id="library"><div class="eyebrow">Written library · 31-person workbook</div><h2>Read the five plans</h2>
<p>Open any plan for its rules, payment diagrams, full guide and workbook. Use the same team in the simulator to compare the results.</p>
<div class="libraryList">${guides.map((g,i)=>`<details><summary><span style="color:${colors[i]}">0${i+1}</span> ${labels[i]}</summary>${resources(i)}</details>`).join('')}</div>${more()}</section>`
}
function caseStudy(){return `<section id="orvanna">
<div class="caseIntro"><div><div class="eyebrow">Case study &nbsp; / &nbsp; Orvanna v1.3 · August 2026</div><h2>Where does a $100 order go?</h2>
<p>In Orvanna’s demonstration plan, each dollar of eligible sales volume counts for 80 cents of commissionable volume. Five levels above the buyer can share up to $20 on a $100 order.</p></div>
<div class="flowBox"><div class="flowTop"><span>Eligible order</span><strong>$100</strong></div><div class="flowTop"><span>Commissionable volume</span><strong>80 CV</strong></div>
<div class="split">${[10,5,5,3,2].map((n,i)=>`<div><small>L${i+1} · ${n}%</small><b>${money(n*.8)}</b></div>`).join('')}</div></div></div>
<div class="row sub"><div><h2>Try the two qualification rules</h2><p>First check your monthly sales volume. Then see how far your rank reaches.</p></div><a href="#orvanna-ranks" class="link">View rank requirements ↓</a></div>
<div class="simgrid"><div class="panel"><div class="eyebrow">Orvanna · sample month</div>
<label for="sv">Your sales volume (SV)</label><input id="sv" type="number" min="0" max="100000" step="1" value="250">
<p class="small">Your own orders and customer orders count toward the 100 SV threshold. You earn no commission on this volume yourself.</p>
<label for="depth">Assumed rank</label><select id="depth">${['Member','Builder','Leader','Director','Executive'].map((n,i)=>`<option value="${i+1}" ${i===2?'selected':''}>${n} · ${i+1} level${i?'s':''}</option>`).join('')}</select>
<p class="small">Choose a rank to test its reach. This exercise assumes the rank was achieved. It does not verify the underlying team or leg requirements.</p><button id="restoreOR" class="tab">Restore example</button></div>
<div class="panel" id="orResults" aria-live="polite"></div></div>
<p class="small sub">This illustration holds the original 37-person team and its 8,370 SV constant. It uses Orvanna’s level rates only. The proposed Builder override and second-leg bonus are excluded. The separate Plan School simulator uses 31 people and different rates.</p>
<div id="handbook"><div class="eyebrow">Orvanna reference</div><h2>Plan handbook</h2><p>Search the full plan and common questions. The first part covers the demonstration plan. The second explores proposed changes.</p>
<div class="actions" id="bookTools"><input id="bookSearch" type="search" placeholder="Search by topic, such as customer sales or rank" aria-label="Search the Orvanna handbook"><span id="hits" role="status"></span><button class="tab" id="clearOR">Clear</button></div>
${[['Version 1.3 and worked examples',chaptersOR.slice(0,15)],['Proposed Builder plan · model only',chaptersOR.slice(15,24)],['Key terms',chaptersOR.slice(24)],['Frequently asked questions',questionsOR.map(([t,h],i)=>['faq'+i,t,h])]].map(([heading,entries])=>`<div class="bookGroup"><h3>${heading}</h3>${entries.map(([key,t,html])=>`<details class="entry" id="orvanna-${key}"><summary>${t}</summary><div class="chapterBody">${html}</div><div class="actions"><a class="link" href="#handbook">↑ Handbook</a><a class="link" href="${OR}${key.startsWith('faq')?'faq.html':'comp-plan-full.html#'+key}">Original source ↗</a></div></details>`).join('')}</div>`).join('')}
<div id="originals"><h3>Original Orvanna publications</h3><div class="actions">${[['comp-plan','Plan overview'],['comp-plan-full','Full plan'],['plan-brochure','Illustrated brochure'],['comp-plan-print','Print edition'],['faq','All questions']].map(([slug,label])=>`<a class="tab" href="${OR+slug}.html">${label} ↗</a>`).join('')}</div></div></div></section>`
}
function bindOR(){
 function update(){
 let sv=Math.min(100000,Math.max(0,+$('sv').value||0)),depth=+$('depth').value,total=0,eligible=sv>=100
 if($('sv').value&&sv!==+$('sv').value)$('sv').value=sv
 const rows=[1240,2060,1480,1320,2270].map((units,i)=>{
 const rate=[10,5,5,3,2][i],active=eligible&&i<depth,pay=active?units*.8*rate/100:0
 total+=pay
 return `<div class="portion ${active?'':'inactive'}"><div class="row"><b>Level ${i+1}</b><span>${num(units*.8)} CV × ${rate}%</span><b>${money(pay)}</b></div><div class="track"><i style="width:${pay}%;background:${colors[i]}"></i></div></div>`
 }).join('')
 $('orResults').innerHTML=`<div class="eyebrow">Monthly commission</div><div class="row amount"><b>${eligible?'Qualified · '+depth+' paid level'+(depth===1?'':'s'):'Below 100 SV'}</b><strong>${money(total)}</strong></div>${rows}<p class="small">${eligible?'Only levels within your rank count.':'Below 100 SV, no team commissions are paid to you.'} Unallocated commission in this example is ${money(Math.max(0,308.8-total))}.</p>`
 }
 $('sv').oninput=$('depth').onchange=update
 $('restoreOR').onclick=()=>{$('sv').value=250;$('depth').value=3;update()};update()
 const entries=[...document.querySelectorAll('.entry')],index=entries.map(x=>x.textContent.toLowerCase())
 $('bookSearch').oninput=()=>{let term=$('bookSearch').value.trim().toLowerCase(),count=0
 entries.forEach((x,i)=>{x.hidden=!index[i].includes(term);if(!x.hidden)count++})
 document.querySelectorAll('.bookGroup').forEach(x=>x.hidden=!x.querySelector('.entry:not([hidden])'))
 $('hits').textContent=count?count+' of '+entries.length+' topics':'No results. Try one word.'}
 $('clearOR').onclick=()=>{$('bookSearch').value='';$('bookSearch').oninput();$('bookSearch').focus()};$('bookSearch').oninput()
}
function jumpOR(key){
 const el=$(key)||$('handbook')
 if(el.matches('.entry')){if(el.hidden){$('bookSearch').value='';$('bookSearch').oninput()}el.open=true}
 el.scrollIntoView()
}
