(()=>{ 'use strict';
 const el=id=>document.getElementById(id); const priority=el('priority'); if(!priority)return;
 const cfg=window.BVI_PRIORITY||{}; const stage=['preferences','crew','travel'].includes(cfg.stage)?cfg.stage:'preferences';
 const now=new Intl.DateTimeFormat('en-CA',{timeZone:'America/Tortola',year:'numeric',month:'2-digit',day:'2-digit'}).formatToParts(new Date());
 const part=k=>now.find(p=>p.type===k).value; const today=`${part('year')}-${part('month')}-${part('day')}`;
 const deadline=cfg.preferenceDeadline||'2026-12-06'; const date=new Date(deadline+'T12:00:00Z');
 if(!isNaN(date)){const label=new Intl.DateTimeFormat('en-US',{month:'short',day:'numeric',timeZone:'UTC'}).format(date);el('preference-deadline').textContent=label+(cfg.deadlineConfirmed?'':' · estimated');}
 ['preferences','crew','travel'].forEach(x=>{el('priority-'+x).hidden=x!==stage;});
 if(stage!=='preferences'){const headline=el('priority-'+stage).querySelector('h1');headline.id='active-priority-title';priority.setAttribute('aria-labelledby',headline.id);}
 if(today>='2027-01-03'&&today<='2027-01-10'){
  const daily=el('daily-priority');priority.before(daily);daily.classList.add('is-today');priority.hidden=true;el('guest-paperwork').hidden=true;
  const clock=el('count'); if(clock)clock.hidden=true;
 }else if(today>'2027-01-10'){priority.hidden=true;el('guest-paperwork').hidden=true;el('daily-priority').hidden=true;el('count').hidden=true;}
})();
