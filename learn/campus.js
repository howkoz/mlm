let readerLife,readerStyle
function resetReader(){
 readerLife?.abort()
 readerLife=new AbortController()
 delete window.__pick
}
const activities=[['read','Overview'],['film','Video'],['full','Full guide'],['book','Brochure'],['sale','One sale'],['team','Mature team'],['simulator','Simulator']]
function coursePath(n,mode){return '#'+(mode==='film'?'':mode+'-')+films[n].key}
function mountTabs(i,current){
 const bar=document.createElement('div')
 bar.className='studyBar'
 bar.innerHTML='<label>Compensation plan<select aria-label="Compensation plan">'+labels.map((label,j)=>'<option value="'+j+'" '+(i===j?'selected':'')+'>'+label+'</option>').join('')+'</select></label><div role="navigation" aria-label="Plan activities">'+activities.map(([mode,name])=>'<a href="'+coursePath(i,mode)+'" '+(mode===current?'aria-current="page"':'')+'>'+name+'</a>').join('')+'</div>'
 bar.querySelector('select').onchange=e=>location.hash=coursePath(+e.target.value,current)
 $('main').prepend(bar)
}
function showReader(){
 const hash=location.hash.slice(1),[mode,key]=hash.split('-'),i=films.slice(0,5).findIndex(f=>f.key===key)
 const single=['business','comparison','how'].includes(hash)
 if(!single&&!(i>=0&&['full','book','sale','team'].includes(mode)&&hash===mode+'-'+key))return false
 const signal=readerLife.signal
 const main=$('main')
 document.querySelectorAll('header nav a').forEach(a=>a.classList.toggle('active',a.hash===(mode==='business'?'#operate':mode==='comparison'?'#compare':'#library')))
 main.innerHTML='<div class="studyTools"></div><article id="reader" aria-live="polite">Loading lesson...</article>'
 if(!single)mountTabs(i,mode)
 const tools=main.querySelector('.studyTools'),host=$('reader')
 scrollTo(0,0)
 readerStyle??=fetch(asset+'reader.css?v=type6').then(r=>{if(!r.ok)throw Error('Missing reader styles');return r.text()})
 Promise.all([import('./readers/'+hash+'.js?v=type3'),readerStyle]).then(([mod,style])=>{
  if(signal.aborted)return
  const scope=host.attachShadow({mode:'open'})
  host.className=mode
  scope.innerHTML=mod.page.html+'<style>'+style+'</style>'
  const title=scope.querySelector('h1,h2')?.textContent
  document.title=title+' | MLM U'
  const parts=[...scope.querySelectorAll('section > h2,.page > h2')]
  tools.innerHTML=(single?'<a href="#library">← Plans</a>':'')+(parts.length>1?'<select aria-label="Jump to section"><option value="">Jump to section</option>'+parts.map((el,n)=>'<option value="'+n+'">'+el.textContent.trim().replace(/^[0-9]+/,'').trim()+'</option>').join('')+'</select>':'')+'<span></span><button>Print</button>'+(mod.page.pdf?'<a download href="'+baseURL+mod.page.pdf+'">Download PDF ↓</a>':'')
  tools.querySelector('button').onclick=()=>print()
  if(tools.querySelector('select'))tools.querySelector('select').onchange=e=>{parts[e.target.value]?.scrollIntoView({block:'start'});e.target.value=''}
  scope.querySelectorAll('table').forEach(el=>{const wrap=document.createElement('div');wrap.className='scrollTable';el.before(wrap);wrap.append(el)})
  mod.start(scope,(target,event,fn)=>target.addEventListener(event,fn,{signal}),(fn,t)=>setTimeout(()=>{if(!signal.aborted)fn()},t))
  main.insertAdjacentHTML('beforeend',mode==='how'?'<div class="actions"><a class="btn" href="#simulator">Try the simulator</a><a class="link" href="'+book+'" download>Excel workbook ↓</a><a class="link" download href="'+baseURL+'simulator/model.py">Calculation source ↓</a></div>':single?more():'<div class="actions"><a class="link" href="#library">← All plans</a><a class="btn" href="'+coursePath(i,activities[activities.findIndex(x=>x[0]===mode)+1][0])+'">Next · '+activities[activities.findIndex(x=>x[0]===mode)+1][1]+' →</a></div>')
  host.dataset.loaded='yes'
 }).catch(e=>{if(!signal.aborted){console.error(e);host.outerHTML='<p>Could not load this lesson. <a href="">Reload</a> or <a href="#library">return to plans</a>.</p>'}})
 return true
}
