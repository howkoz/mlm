// Search the same plan rules that appear in the simulator guides.
function bindPlanSearch(){
 const input=$('ruleQuery')
 const groups=[...document.querySelectorAll('.libraryList>details')].map((box,i)=>({
  box,name:labels[i].toLowerCase(),rules:[...box.querySelectorAll('.docs details')].map(rule=>({rule,text:rule.innerText.toLowerCase()+' '+rule.textContent.toLowerCase()}))
 }))
 function search(){
  const q=input.value.toLowerCase().trim()
  let hits=0
  for(const {box,name,rules} of groups){
   let count=0
   rules.forEach(({rule,text},i)=>{
    rule.hidden=!(name.includes(q)||text.includes(q))
    rule.open=q?!rule.hidden:i===0
    if(!rule.hidden)count++
   })
   box.hidden=!count
   box.open=!!q&&!!count
   hits+=count
  }
  $('ruleCount').textContent=hits?hits+' of '+guides.reduce((n,g)=>n+g.rules.length,0)+' rules':'No matches. Try another word.'
 }
 input.oninput=search
 $('clearRules').onclick=()=>{input.value='';search();input.focus()}
 search()
}
