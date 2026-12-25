// Spaced repetition (simplified SM-2). Days are local calendar days.
const today = (d=new Date()) => Math.floor((d.getTime()-d.getTimezoneOffset()*6e4)/864e5);
function grade(s,g,day=today()){           // g: 0 again, 1 hard, 2 good, 3 easy
  s = s || {ease:2.5,ivl:0,lapses:0,first:day};
  let {ease,ivl,lapses,first}=s;
  if(g===0){ if(ivl>0) lapses++; ivl=0; ease-=.2; }
  else if(g===1){ ivl=Math.max(1,Math.round(ivl*1.2)); ease-=.15; }
  else if(g===2) ivl = ivl<1?1:ivl<2?3:Math.round(ivl*ease);
  else { ivl = ivl<1?4:ivl<2?6:Math.round(ivl*ease*1.3); ease+=.15; }
  return {kind:'srs',ease:Math.max(1.3,+ease.toFixed(2)),ivl:Math.min(ivl,365),lapses,first,due:day+Math.min(ivl,365)};
}
