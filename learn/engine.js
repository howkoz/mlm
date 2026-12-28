// Indexes refer to enrollment order. The workbook's placements stay fixed when sales change.
function calculate(orders){
 const cv=orders.map(([a,b])=>(a+b)*48),sum=a=>a.reduce((s,x)=>s+x,0),total=sum(cv)
 const group=cv.slice(),tree=cv.slice(),zero=()=>cv.map(()=>0)
 const levels=[0,1].map(()=>cv.map(()=>[0,0,0,0,0]))
 for(let i=seed.length-1;i>=0;i--){
  let [,p,,,l,r]=seed[i]
  if(p>=0)group[p]+=group[i]
  tree[i]+=(tree[l]||0)+(tree[r]||0)
  ;[1,6].forEach((col,t)=>{let u=seed[i][col];for(let j=0;j<5&&u>=0;j++,u=seed[u][col])levels[t][u][j]+=cv[i]})
 }
 const rates=[[10,6,4,3,2],[7,6,5,4,3],[8,5,3,2,2]]
 const layer=(i,t)=>levels[t===1?1:0][i].map((v,j)=>['Level '+(j+1)+' · '+v+' CV × '+rates[t][j]+'%',cv[i]?v*rates[t][j]/100:0])
 const rank=group.map(v=>v>=800?15:v>=400?10:v>=150?5:0)
 const diff=zero(),gen=zero(),match=zero(),leaders=[]
 const base=cv.map((v,i)=>sum(layer(i,2).map(a=>a[1])))
 seed.forEach((row,i)=>{
  let p=row[1],rate=rank[i],count=rate===15?1:0
  if(cv[p])match[p]+=base[i]*.2
  if(cv[i]&&group[i]>=400&&seed.filter((r,k)=>r[1]===i&&cv[k]).length>=2)leaders.push(i)
  while(p>=0){
   if(rate<15){
    if(cv[p])diff[p]+=cv[i]*Math.max(rank[p]-rate,0)/100
    rate=Math.max(rate,rank[p])
   }else if(rank[p]===15){
    if(cv[p])gen[p]+=cv[i]*([.04,.03][count]||0)
    count++
   }
   p=seed[p][1]
  }
 })
 const pool=seed.map((_,i)=>leaders.includes(i)?total*.02/leaders.length:0)
 const gross=sum(base)+sum(match)+sum(pool),scale=gross?Math.min(1,total*.25/gross):1
 const rows=seed.map(([name,p,,,l,r],i)=>{
  let left=tree[l]||0,right=tree[r]||0
  let parts=[layer(i,0),[['Smaller branch · '+Math.min(left,right)+' CV × 10%',cv[i]?Math.min(left,right)*.1:0]],layer(i,1),
   [['Personal · '+rank[i]+'%',cv[i]*rank[i]/100],['Rate differences',diff[i]],['Director overrides',gen[i]]],
   [['Level commissions',base[i]],['Direct team match',match[i]],['Leadership pool',pool[i]],['Ceiling adjustment',(base[i]+match[i]+pool[i])*(scale-1)]]]
  const details=['Sponsor chain · five paid levels','Left '+left+' CV / Right '+right+' CV. Unpaired volume '+Math.abs(left-right)+' CV.','Two seats per person · five paid rows',group[i]+' group CV · '+({0:'Associate',5:'Supervisor',10:'Manager',15:'Director'})[rank[i]],leaders.length+' eligible leaders · 25% company ceiling']
  return {name,left,right,parts,details,pay:parts.map(a=>sum(a.map(x=>x[1])))}
 })
 return {rows,total,cv,totals:rates.concat([[],[]]).map((_,j)=>sum(rows.map(r=>r.pay[j])))}
}
