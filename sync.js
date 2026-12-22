/* Общая отправка прогресса тренажёров в таблицу учителя (адрес берётся из config.js).
   Тренажёр вызывает __sync(S, {topic}) при каждом сохранении; запись уходит, только когда баллы изменились. */
(()=>{
  const URL_=window.CONFIG&&window.CONFIG.SHEET_URL, PT=[20,30,50];
  let timer=null;
  const send=(S,o)=>{
    const T=globalThis.TASKS||[], pts=id=>((S.got||{})[id]||[]).reduce((a,l)=>a+PT[l],0);
    const lv=T.map(p=>{const st=S.st&&S.st[p.id];return String(pts(p.id))+(st&&st.s?' реш.':'')});
    const sig=JSON.stringify(lv), key='sync:'+o.topic+':'+(S.name+'|'+S.cls).toLowerCase();
    let m={};try{m=JSON.parse(localStorage.getItem(key)||'{}')}catch(e){}
    if(m.sig===sig)return;
    const score=T.reduce((a,p)=>a+pts(p.id),0),max=T.length*100,ans={};
    for(const p of T)for(const g of ['cpp','py']){const c=S.code&&S.code[p.id+g];if(c&&pts(p.id)>0)ans[p.id]=(g==='cpp'?'C++':'Python')+'\n'+c.slice(0,800)}
    m.t0=m.t0||Date.now();
    const rec={name:S.name,cls:S.cls,score,max,pct:Math.round(score*100/max),levels:lv,time:Math.round((Date.now()-m.t0)/60000),
      date:new Date().toISOString(),attempt:(m.att||0)+1,topic:o.topic,ans,paste:0};
    fetch(URL_,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(rec)})
      .then(()=>{m.sig=sig;m.att=rec.attempt;try{localStorage.setItem(key,JSON.stringify(m))}catch(e){}o.ok&&o.ok()}).catch(()=>{})};
  globalThis.__sync=(S,o)=>{if(!URL_||!S||!S.name||!S.cls)return;clearTimeout(timer);timer=setTimeout(()=>send(S,o),1500)};
})();
