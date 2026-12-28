
function library(){
return `<section id="library"><div class="eyebrow">Written library · 31-person workbook</div><h2>Read the five plans</h2>
<p>Open any plan for its rules, payment diagrams, full guide and workbook. Use the same team in the simulator to compare the results.</p>
<div class="ruleFind"><input id="ruleQuery" type="search" aria-label="Search the five plans" placeholder="Search plans and rules, e.g. rank or sales"><button class="tab" id="clearRules">Clear</button><span id="ruleCount" role="status"></span></div>
<div class="libraryList">${guides.map((g,i)=>`<details><summary><span style="color:${colors[i]}">0${i+1}</span> ${labels[i]}</summary>${resources(i)}</details>`).join('')}</div>${more()}</section>`
}
