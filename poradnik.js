(()=>{
 const root=document.querySelector('main.guide');
 if(!root)return;
 const nav=root.querySelector('.gfilter');
 if(nav){
  nav.hidden=false;
  for(const btn of nav.querySelectorAll('button'))btn.onclick=()=>{
   for(const b of nav.querySelectorAll('button'))b.setAttribute('aria-pressed',String(b===btn));
   const cards=[...root.querySelectorAll('.gcard')];
   for(const a of cards)a.hidden=btn.dataset.cat!=='0'&&btn.dataset.cat!==a.dataset.cat;
   root.querySelector('#grese').textContent='Liczba artykułów po wybraniu kategorii: '+cards.filter(a=>!a.hidden).length;
  };
 }
 const progress=root.querySelector('.gbar');
 if(!progress)return;
 const toc=[...root.querySelectorAll('.gtoc ol a')], sections=toc.map(a=>document.getElementById(a.hash.slice(1))),body=root.querySelector('.gtext');
 let frame=0,active=-1;
 function paint(){
  frame=0; const rect=body.getBoundingClientRect();
  progress.style.transform='scaleX('+ Math.min(1,Math.max(0,(innerHeight*.6-rect.top)/rect.height))+')';
  const i=sections.reduce((s,n,j)=>n.getBoundingClientRect().top<=innerHeight*.38?j:s,-1);
  if(i!==active){toc.forEach((a,j)=>j===i?a.setAttribute('aria-current','location'):a.removeAttribute('aria-current'));active=i}
 }
 function update(){if(!frame)frame=requestAnimationFrame(paint)}
 addEventListener('scroll',update,{passive:true});addEventListener('resize',update);paint();
})();
