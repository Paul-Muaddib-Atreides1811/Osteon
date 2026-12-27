// Spaced repetition (simplified SM-2). Days are local calendar days.
// A record: ease, ivl (days), lapses, first, due. Since 5.0 also last (day of the last answer), n and bad (answers, and wrong ones).
// Older records are never rewritten: their last day is due minus ivl, and since marks the day the counting began.
const today = (d=new Date()) => Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5);
const lastDay = s => s.last ?? s.due-s.ivl;
function grade(s,g,day=today()){           // g: 0 again, 1 hard, 2 good, 3 easy
  const w=s||{ease:2.5,ivl:0,lapses:0,first:day}, gap=s?Math.max(0,day-lastDay(s)):0, early=w.ivl>0&&gap<w.ivl;
  let {ease,ivl,lapses,first}=w, due=day;
  if(g===0){ if(ivl>0) lapses++; if(ivl>0||!s) ease-=.2; ivl=0; }   // again and again in one sitting is one lapse
  else {
    // Before its day, only the days that have passed count, and nothing already earned is lost. After it, part of the extra days count too.
    const b=!ivl?0:early?gap:ivl+(gap-ivl)*[0,0,.5,1][g], next=Math.min(365,g===1?Math.max(1,Math.round(b*1.2)):g===2?b<1?1:b<2?3:Math.round(b*ease):b<1?4:b<2?6:Math.round(b*ease*1.3));
    if(!early) ease+=[0,-.15,0,.15][g];
    due=Math.max(early?w.due:0,day+next); ivl=Math.max(early?ivl:0,next);
  }
  return {kind:'srs',ease:Math.max(1.3,+ease.toFixed(2)),ivl,lapses,first,due,last:day,n:(w.n||0)+1,bad:(w.bad||0)+(g?0:1),...(s&&(w.since||w.n==null)&&{since:w.since||day})};
}
// Missed three times or more, and not yet back to a week.
const slips = s => Math.max(s.bad||0,s.lapses||0)>=3 && s.ivl<7;
// How hard a card is for you, once there are enough answers to say.
const level = s => s.lapses>=3||s.ease<=1.7||s.n>=4&&s.bad/s.n>=.4 ? 'hard' : s.n>=4&&!s.bad&&s.ease>=2.5 ? 'easy' : '';
