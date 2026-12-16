// Commission engine — pure functions, no DOM.
const DEFAULTS = {
  emp: { full:{chi:10,act:8,aal:10,upg:10,acc:.15,ppp:10,fee:.15}, red:{chi:3,act:3,aal:3,upg:3,acc:.10,ppp:2,fee:.10},
         apo:46, cp:.5, upgPlus:.15, ild:2, actFee:.5, gaPct:.9, upgPct:.9, lateLimit:3, lateHighlight:1 },
  man: { bands:[.2,.4,.6,.8,1.0], rates:{ zero:[.02,.04,.06,.08,.10], few:[.01,.02,.03,.04,.05], many:[.005,.01,.015,.02,.025] },
         abp:.2, actFee:.5, protect:.5, churn:.06, apo:46, upgPlus:.15 },
  naveed: { stores:['Antoine','Fairbanks','Blalock','Rankin'], box:[1,1.5], acc:[.03,.06] },
  antoine: { store:'Antoine', gpGoal:14000, baseHit:250, baseMiss:150,
    weights:[['Store ABP Goal',.01],['Store Act Fee Goal',.01],['Store Protect Goal',.01],['Store PPP Goal',.01],
             ['Store Churn Goal',.01],['Store APO Goal',.01],['Upgrade Plus',.01],['Home Internet',.02],['Store Audit',.01]] },
  enabled: { emp:{ ILD:false }, man:{} },
  overrides: { 'Mariana Gonzalez': { maxMiss:8, ildStrict:true } }
};
const EMP_METRICS=['CHI','APO','CP','UPG+','ABP','PPP','ILD','Act Fee %','GA','UPG'], MAN_METRICS=['ABP','Act Fee','Protect','PPP','Churn','APO','UPG+','Home Internet'];
const on=(S,k,m)=>!(S.enabled&&S.enabled[k]&&S.enabled[k][m]===false);
const n = v => { const x = parseFloat(String(v ?? '').replace(/[$,%\s]/g,'')); return isNaN(x) ? 0 : x; };
const pct = v => { const s=String(v??''); const x=n(v); return s.includes('%')||x>1.5 ? x/100 : x; };
const key = s => String(s||'').toLowerCase().replace(/[^a-z]/g,'');
const blank = v => v===undefined || v===null || String(v).trim()==='';

function employee(r, goals, cb, S, ov={}) {
  const E=S.emp, g=goals||{}, newHire=/^y/i.test(r['New Hire']||'');
  const get=(col,gk)=> blank(r[col]) ? g[gk] : n(r[col]);
  const chiG=get('CHI Goal','chi'), abpG=blank(r['ABP Goal'])?g.abp:pct(r['ABP Goal']), pppG=get('PPP Goal','ppp');
  const gaG=get('GA Goal','ga'), upgG=get('UPG Goal','upg');
  const gaP = gaG ? n(r['GA Ach'])/gaG : 0, upP = upgG ? n(r['UPG Ach'])/upgG : 0;
  const mrows = [
    ['CHI', n(r['CHI Ach']), chiG||0, 'n', newHire], ['APO', n(r['APO']), E.apo, 'n'], ['CP', pct(r['CP']), E.cp, 'p'], ['UPG+', pct(r['UPG+']), E.upgPlus, 'p'],
    ['ABP', pct(r['ABP Ach']), abpG||0, 'p', newHire], ['PPP', n(r['PPP Ach']), pppG||0, 'n'], ['ILD', n(r['ILD']), E.ild, 'n'],
    ['Act Fee %', pct(r['Act Fee %']), E.actFee, 'p'], ['GA', gaP, E.gaPct, 'p', false, {a:n(r['GA Ach']), g:gaG||0, need:E.gaPct*(gaG||0)}], ['UPG', upP, E.upgPct, 'p', false, {a:n(r['UPG Ach']), g:upgG||0, need:E.upgPct*(upgG||0)}]
  ].filter(m => !m[4]).map(([name,ach,goal,fmt,_,u]) => ({name,ach,goal,fmt,u,ok:(name==='ILD'&&ov.ildStrict)?ach>goal:ach>=goal,on:on(S,'emp',name)}));
  const missedList = mrows.filter(m => m.on && !m.ok).map(m => m.name);
  const missed = missedList.length, full = missed === 0;
  const calc = R => ({ chi:n(r['CHI'])*R.chi, act:(n(r['New Acts'])+n(r['Hotspots']))*R.act, aal:n(r['AALs'])*R.aal,
    upg:n(r['Upg'])*R.upg, acc:n(r['Acc Profit'])*R.acc, ppp:(n(r['PROG'])+n(r['Bread Pay']))*R.ppp, fee:n(r['Act Fee'])*R.fee });
  const sum = o => Object.values(o).reduce((a,b)=>a+b,0);
  const rates = full ? E.full : (ov.maxMiss!=null && missed>ov.maxMiss ? null : E.red);
  const parts = rates ? calc(rates) : {chi:0,act:0,aal:0,upg:0,acc:0,ppp:0,fee:0};
  const comm = sum(parts), pure = sum(calc(E.full));
  const lates = [n(r['Pay 1']), n(r['Pay 2'])].filter(x => x >= E.lateLimit).length;
  const factor = lates>=2 ? 0 : lates===1 ? .5 : 1;
  return { store:r['Store']||'', name:r['Employee Name'], email:r['Email']||'', newHire, parts, comm, pure, missed, missedList,
    ach:{ga:n(r['GA Ach']),upg:n(r['UPG Ach']),ppp:n(r['PPP Ach']),chi:n(r['CHI Ach']),abp:pct(r['ABP Ach'])}, metrics:mrows, rates:rates||{chi:0,act:0,aal:0,upg:0,acc:0,ppp:0,fee:0},
    full, goals:{chiG,abpG,pppG,gaG,upgG,gaP,upP}, lates, factor, cb, p1:n(r['Pay 1']), p2:n(r['Pay 2']),
    sales:{acts:n(r['New Acts']),hot:n(r['Hotspots']),aal:n(r['AALs']),upg:n(r['Upg']),acc:n(r['Acc Profit']),pb:n(r['PROG'])+n(r['Bread Pay']),chi:n(r['CHI']),fee:n(r['Act Fee'])},
    final:(comm-cb)*factor, lateExc:comm-cb, fullExc:pure-cb };
}

function storeDetail(s, S) {
  const M=S.man, abpG = blank(s['ABP Goal']) ? M.abp : pct(s['ABP Goal']);
  return [['ABP',pct(s['ABP']),abpG,'p',1],['Act Fee',pct(s['Act Fee']),M.actFee,'p',1],['Protect',pct(s['Protect']),M.protect,'p',1],
    ['PPP',n(s['PPP']),n(s['PPP Goal']),'n',1],['Churn',pct(s['Churn']),M.churn,'p',0],['APO',n(s['APO']),M.apo,'n',1],
    ['UPG+',pct(s['UPG+']),M.upgPlus,'p',1],['Home Internet',n(s['Home Internet']),n(s['HI Goal']),'n',1]]
    .map(([name,ach,goal,fmt,hi]) => ({name,ach,goal,fmt,lowerBetter:!hi,ok:hi?ach>=goal:ach<goal,on:on(S,'man',name)}));
}
function storeMisses(s, S, ignorePPP) {
  return storeDetail(s,S).filter(d => d.ok===false && d.on && !(ignorePPP && d.name==='PPP')).map(d => d.name);
}
function managers(stores, S, ov={}) {
  const M=S.man, out=[];
  for (const s of stores) {
    const mgrs = String(s['Managers']||'').split(/[;,&]/).map(x=>x.trim()).filter(Boolean); if (!mgrs.length) continue;
    const elig = String(s['Audit Eligible']||'').split(/[;,&]/).map(x=>key(x)).filter(Boolean);
    const gp=n(s['GP']), gaP = n(s['GA Goal']) ? n(s['GA Ach'])/n(s['GA Goal']) : 0, upP = n(s['UPG Goal']) ? n(s['UPG Ach'])/n(s['UPG Goal']) : 0;
    const detail = storeDetail(s,S), miss = storeMisses(s,S,false), tier = miss.length===0 ? 'zero' : miss.length<=2 ? 'few' : 'many';
    let b=-1; M.bands.forEach((lo,i)=>{ if (gaP >= lo) b=i; });
    const zeroRate = b<0 ? 0 : M.rates.zero[b], autoRate = b<0 ? 0 : M.rates[tier][b], audit = n(s['Audit Bonus']);
    const eligMgrs = mgrs.filter(m => elig.includes(key(m)));
    for (const m of mgrs) {
      const k = s['Store']+'|'+m, o = ov[k]||{};
      const rate = blank(o.rate) ? autoRate : n(o.rate)/100;
      const autoAudit = eligMgrs.includes(m) ? audit/eligMgrs.length : 0, auditPart = blank(o.audit) ? autoAudit : n(o.audit);
      const gpPart = gp*rate/mgrs.length;
      out.push({ key:k, manager:m, store:s['Store'], gp, gaP, upP, ga:{g:n(s['GA Goal']),a:n(s['GA Ach'])}, upg:{g:n(s['UPG Goal']),a:n(s['UPG Ach'])},
        detail, miss, rate, autoRate, zeroRate, potential:gp*zeroRate/mgrs.length+autoAudit, rateEdited:!blank(o.rate), gpPart, auditPart, autoAudit, auditEdited:!blank(o.audit), shared:mgrs.length, total:gpPart+auditPart });
    }
  }
  return out;
}
function naveed(stores, S, ignorePPP) {
  const N=S.naveed; return N.stores.map(nm => {
    const s = stores.find(x => key(x['Store'])===key(nm)) || {};
    const miss = storeMisses(s, S, ignorePPP), fullB = miss.length===0;
    const boxes = n(s['GA Ach'])+n(s['UPG Ach']), acc = n(s['Acc GP']);
    const bb = boxes*N.box[fullB?1:0], ab = acc*N.acc[fullB?1:0];
    return { store:nm, boxRate:N.box[fullB?1:0], accRate:N.acc[fullB?1:0], ga:n(s['GA Ach']), upg:n(s['UPG Ach']), boxes, acc, fullB, miss, bb, ab, total:bb+ab, potential:boxes*N.box[1]+acc*N.acc[1] };
  });
}
if (typeof module!=='undefined') module.exports = { DEFAULTS, employee, managers, naveed, storeMisses, n, pct, key };
