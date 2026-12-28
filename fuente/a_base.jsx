/* ===== nombres reales de listas ===== */
const SHORT={0:'PJ',24:'Frente Justicialista',74:'UCR',114:'Alianza',121:'Frente Alternativa Pampeana',1:'FrePam',55:'FrePam',15:'Propuesta FrePam',23:'Cambiemos',26:'Juntos por el Cambio',108:'UCR–CI Puelén',110:'UCR–MOFEPA',7:'MOFEPA',11:'MID',80:'Convocatoria Independiente',100:'Frente País Solidario',102:'Frente de la Gente',123:'FPV–ARI–MID',5:'Coalición Cívica',6:'Frente para el Cambio',10:'Comunidad Organizada',20:'Comunidad Organizada',9:'Nuevo Encuentro',14:'Pueblo Nuevo',18:'Pueblo Nuevo',17:'Frente para la Victoria',130:'Frente para la Victoria',27:'Frente de Izquierda',28:'Partido Libertario',103:'Frente Grande',129:'ARI'};
const ABR={0:'PJ',24:'F. Just.',74:'UCR',114:'Alianza',121:'F. Altern.',1:'FrePam',55:'FrePam',15:'P. FrePam',23:'Cambiemos',26:'JxC',7:'MOFEPA',11:'MID',80:'Conv. Ind.',102:'F. Gente',123:'FPV–ARI',10:'Com. Org.',20:'Com. Org.',14:'P. Nuevo',18:'P. Nuevo',17:'FPV',130:'FPV',5:'CC'};
const pname=(p)=>PARTY[p]?PARTY[p][0]:'(agrupación no informada)';
const pshort=(p)=>SHORT[p]||pname(p);
const line=(p)=>{const b=PARTY[p]?PARTY[p][1]:2;return b===0?'pj':b===1?'ucr':p===10||p===20?'co':p===14||p===18?'pn':p===17||p===130||p===123?'fpv'+(p===123?'a':''):'x'+p};
const COL={pj:'--pj',ucr:'--ucr',co:'--co',pn:'--pn',fpv:'--fpv',fpva:'--fpv',x7:'--mof',x80:'--ci',x102:'--fg',x27:'--izq',x28:'--lib'};
const lcol=(k)=>`var(${COL[k]||'--otra'})`, pcolr=(p)=>lcol(line(p));
const PJN=(y)=>y>=2019?'Frente Justicialista':'PJ';
const UCRN=(y)=>{const r=PROV[y].g.r.find((r)=>PARTY[r[0]][1]===1);return r?pshort(r[0]):'UCR'};
const base=(cat,b)=>b==='em'?cat.em:cat.pos;
function byLine(cat,b='pos'){const o={};if(!cat)return o;const d=base(cat,b);cat.r.forEach((r)=>{const k=line(r[0]);const x=o[k]=o[k]||{k,v:0,s:0,p:r[0]};x.v+=r[1];x.s+=r[2]||0});Object.values(o).forEach((x)=>x.pct=d?x.v/d*100:0);return o}
const fecha=(y)=>new Date(META[y].fecha+'T12:00:00').toLocaleDateString('es-AR',{day:'numeric',month:'long',year:'numeric'});
const GEO=LOCS.map((l,i)=>({i,n:l.n,k:nk([l.n].concat(l.al||[]).join(' '))})).sort((a,b)=>a.n.localeCompare(b.n,'es'));
const plural=(n,s,p)=>`${fmt(n)} ${n===1?s:p}`;
/* ===== poderes y personas ===== */
const POW={ejec:'Ejecutivo provincial',leg:'Legislativo',jud:'Judicial',mun:'Municipios',con:'Control',sd:'Organismo sin dato'};
const POWS={ejec:'Ejecutivo',leg:'Legislativo',jud:'Judicial',mun:'Municipios',con:'Control',sd:'Sin dato'};
const PK=['ejec','leg','jud','mun','con'];
const pv=(k)=>`var(--${k})`;
const CODEP={G:'ejec',V:'leg',D:'leg',I:'mun',P:'mun',C:'mun',O:'mun',J:'jud',S:'jud'};
const CODEL={G:'Gobernador/a',V:'Vicegobernador/a',D:'Diputado/a provincial',I:'Intendente/a',P:'Presidente/a de Comisión de Fomento',C:'Concejal',O:'Vocal',J:'Juez/a de Paz titular',S:'Juez/a de Paz suplente'};
const ANT=jd('antiguedad-data'),ORG=jd('organigrama-data'),LNK=jd('vinculos-data');
const FAMP=ANT.F.map((f)=>f==='Poder Judicial'?'jud':f==='Cámara de Diputados'?'leg':f==='Comisiones de Fomento'?'mun':/^(Fiscalía|Tribunal de Cuentas|Defensoría)/.test(f)?'con':f==='Sin dato'?'sd':'ejec');
const yOf=(s)=>{const m=String(s).match(/(\d{4})/);return m?+m[1]:null};
const CORTE_Y=+ANT.corte.slice(0,4);
/* años con respaldo de cada cargo: un bit por año desde 2000 */
ANT.P.forEach((p,i)=>p[3].forEach((r,k)=>{r[11]=LNK.Y[i][k]}));
const nbits=(b)=>{let n=0;while(b){b&=b-1;n++}return n};
/* tipo de cargo: agrupación propia del Atlas a partir del nombre que trae la fuente. Vale la primera regla que coincide */
const TIPOS=[
['dip','Diputado/a',/^diputad/,'leg'],['vic','Vicegobernador/a',/^vice ?gob/],['gob','Gobernador/a',/^gobernador/],
['ase','Asesor/a',/^asesor(?!.*(menores|ninas))/],
['sdi','Secretario/a de diputado/a',/^sec\w* .*(dip)/,'leg'],['sbl','Secretario/a de bloque',/^sec.*bloque/,'leg'],
['aux','Auxiliar',/^auxiliar/,'leg'],
['paz','Juez/a de paz',/juez\w*( a)? de paz/],['stj','Superior Tribunal de Justicia',/^ministr|^president\w* superior/,'jud'],
['jue','Juez/a',/^(sustitut\w* para ocupar el cargo de |titular de )?jue(z|za)\b/,'jud'],
['fis','Fiscal o procurador/a',/^(sustitut\w* para ocupar el cargo de )?(agente )?(fiscal|procurador)|^titular en (la )?fiscal/],
['def','Defensor/a o asesor/a de menores',/^((sustitut\w* )?para ocupar el cargo de )?(def\w*nsor|asesor.* (menores|ninas))|^titular en la defensor/],
['pse','Prosecretario/a',/^prosec/],['jsd','Judicial sin cargo informado',/^integrante del poder judicial/],
['min','Ministro/a',/^ministr/],['spr','Secretario/a privado/a',/^s\w*ec\w* ?(a )?priv|^secret\w* .*\bprivad/],
['ste','Secretario/a tesorero/a',/^sec\w* (a )?tesorer/],['sub','Subsecretario/a',/^sub ?sec/],['sec','Secretario/a',/^sec(?!cion)/],
['cfo','Presidente/a de comisión de fomento',/^pres\w*( a)?( de)? ?(la )?(com\w* ?(de|fom)|c f\b|comuna)/],['cfo','',/^president/,'mun'],
['pol','Policía: jefaturas y comisarías',/^(sub ?)?comisari|^(sub ?)?jef\w* (de )?(policia|comisaria)/],
['hos','Dirección de hospital, centro de salud o escuela',/^(medic\w* |sub ?)?dir\w*( a)?( \w+)?( de)? (hospital|centros?( de)? salud|esc\b|escuela|establecimiento|estab\w*|est asist\w*|e a\b)|^dir\w* asociad\w* hosp|^medic\w* director/],
['drt','Directorio, vocalía o sindicatura',/\bvocal\b|^(vocal|miembro|sindic|vice ?pres|president)|^director\w*( a)? (titular|suplente)/],
['dge','Dirección o subdirección general',/^(sub ?)?dir\w*( a)? (gral|general)/],['dir','Dirección o subdirección',/^(sub ?)?dir/],
['ger','Gerencia o subgerencia',/^(sub ?)?geren/],['coo','Coordinación',/^coord?\b|^coordin/],['del','Delegación',/^(sub ?)?deleg/],
['cof','Contador/a fiscal',/^cont\w* fiscal/],['aud','Auditoría',/^(medic\w*( a)? |profesional )?audit/],['esc','Escribanía o registro notarial',/^(escriban|titular de registro)/],
['obr','Inspección y conducción de obras',/^(insp|sobre?estante|conductor|supervisor|capataz)/],
['jef','Jefatura o departamento',/^(\d\S* )?(sub ?)?(jef|dpto|depto|departamento|dto\b)/],
['adm','Administración y manejo de fondos',/^(sub ?|su)?habilitad|^(co ?firmante|adm|respon|resp\b|cajer|recep|recau|(sub ?)?tesorer|emplead|encar?g|enc |habilitacion|manejo|expendio|auxiliar|categoria|venta|vendedor|operador|despacho)/],
['tec','Personal técnico, profesional o de salud',/^(medic|enferm|laborat?orist|laborista|ayudante|ingenier|arquitect|tecnic|topograf|quimic|proyectista|calculista|profesional|contador)/]];
const TNOM=new Map(TIPOS.filter((t)=>t[1]).map((t)=>[t[0],t[1]]).concat([['otr','Otros cargos']]));
const TCACHE=new Map();
const tipoDe=(r)=>{const p=FAMP[r[2]],k=r[0]+p;if(!TCACHE.has(k)){const s=nk(ANT.C[r[0]]).replace(/^(a c|a cargo)( de)?( la)? /,''),t=TIPOS.find((t)=>(!t[3]||t[3]===p)&&t[2].test(s));TCACHE.set(k,t?t[0]:'otr')}return TCACHE.get(k)};
/* en funciones según el último registro: figura en la última portada, o su último registro es del año pasado o de este y no hay fecha de cese cumplida */
const ULT_Y=CORTE_Y-1;
const enFun=(r)=>{const f=String(r[6]);return f==='act'||/^u\d{4}/.test(f)&&+f.slice(1,5)>=ULT_Y||/^\d{4}-\d{2}-\d{2}$/.test(f)&&f>ANT.corte};
const ultReg=(r)=>r[6]==='act'?'en funciones al '+afecha(ANT.corte):/^u/.test(r[6])?'último registro: '+r[6].slice(1):'hasta el '+afecha(r[6]);
/* período de un cargo; une los registros seguidos del mismo cargo */
const finY=(r)=>r[6]==='act'?9999:yOf(r[6])||0;
function periodo(h,u){let i=u;const c=nk(ANT.C[u[0]]);h.bo.filter((r)=>r!==u&&nk(ANT.C[r[0]])===c&&yOf(r[5])).sort((a,b)=>yOf(b[5])-yOf(a[5])).forEach((r)=>{if(yOf(i[5])&&yOf(r[5])<yOf(i[5])&&finY(r)>=yOf(i[5])-1)i=r});
 const a=yOf(i[5]),b=u[6]==='act'?'actualidad':yOf(u[6]);if(!a)return b?'hasta '+b:'';const t=/antes/.test(i[5])?a+' o antes':String(a);return b===a?t:t+' – '+b}
const rangos=(a)=>{const o=[];a.forEach((y)=>{const l=o[o.length-1];if(l&&l[1]===y-1)l[1]=y;else o.push([y,y])});return o.map(([x,y])=>x===y?x:x+'-'+y).join('; ')};
/* inicial del apellido; la Ñ va aparte */
/* «Apellido, Nombre»: ordena primero por apellido completo y después por nombre */
const COLA=new Intl.Collator('es');const NPART=new Map();const partes=(n)=>{if(!NPART.has(n)){const i=n.indexOf(',');NPART.set(n,i<0?[n,'']:[n.slice(0,i),n.slice(i+1).trim()])}return NPART.get(n)};
const cmpNom=(a,b)=>{const x=partes(a),y=partes(b);return COLA.compare(x[0],y[0])||COLA.compare(x[1],y[1])};
const ABC=[...'ABCDEFGHIJKLMNÑOPQRSTUVWXYZ'];
const inicial=(h)=>/^ñ/i.test(h.n)?'Ñ':(nk(h.n)[0]||'').toUpperCase();
const MRG=new Map();LNK.M.forEach(([i,k])=>{if(!MRG.has(i))MRG.set(i,new Set());MRG.get(i).add(k)});
const H=[],H_PE=new Map(),H_AN=[],H_PA=new Map();
(()=>{const l=new Map(LNK.L.map((x)=>[x[0],x])),r=new Map(LNK.R.map((x)=>[x[1],x[0]]));
 const mk=(an,pe,pa,how)=>{const h={id:H.length,an,pe,pa,how,el:[],bo:[]};
  if(pe>=0)h.el=(APPEAR.get(pe)||[]).slice().sort((a,b)=>a.y-b.y||CODE_ORDER[a.code]-CODE_ORDER[b.code]);
  if(an>=0){const mg=MRG.get(an);h.bo=ANT.P[an][3].filter((_,k)=>!(mg&&mg.has(k)));h.mg=ANT.P[an][3].filter((_,k)=>mg&&mg.has(k));const pa_=new Set(LNK.P.filter((x)=>x[0]===an).map((x)=>x[1]));h.par=new Set(ANT.P[an][3].filter((_,k)=>pa_.has(k)));h.q=LNK.Q[an];h.t=h.q.t}
  /* años en cargos públicos: unión de los años con respaldo del Boletín y los mandatos por voto; un año nunca cuenta dos veces.
     El mandato empieza en diciembre: quien ganó en 2019 cuenta 2020 a 2023, igual que el criterio usado para el Boletín */
  const ya=new Set();h.bo.forEach((r)=>{for(let k=0;k<31;k++)if(r[11]>>k&1)ya.add(2000+k)});h.el.forEach((e)=>{if(e.code!=='S')for(let k=1;k<5;k++)if(e.y+k<=CORTE_Y)ya.add(e.y+k)});h.ya=[...ya].sort((a,b)=>a-b);h.tot=ya.size;
  h.n=pe>=0?PEOPLE[pe][0]:an>=0?ANT.P[an][0]:PROWS[pa].n;
  h.pw=new Set([...h.el.map((e)=>CODEP[e.code]),...h.bo.map((b)=>FAMP[b[2]])]);if(pa>=0){const d=PROWS[pa].pd;h.pw.add(d)}
  h.k=nk([h.n,an>=0?ANT.P[an][0]:'',pe>=0?(PEOPLE[pe][2]||[]).join(' ')+' '+(PEOPLE[pe][1]||''):''].join(' '));
  H.push(h);if(pe>=0)H_PE.set(pe,h.id);if(an>=0)H_AN[an]=h.id;if(pa>=0)H_PA.set(pa,h.id)};
 ANT.P.forEach((p,i)=>{if(!p[3].length)return;const x=l.get(i),pa=r.has(i)?r.get(i):-1;mk(i,x?x[1]:-1,pa,x?x[2]:null)});
 APPEAR.forEach((_,pe)=>{if(!H_PE.has(pe)){const pr=PAT_BY_PE.get(pe);mk(-1,pe,pr&&!H_PA.has(pr.i)?pr.i:-1,null)}});
 PROWS.forEach((r)=>{if(!H_PA.has(r.i))mk(-1,-1,r.i,null)})})();
const real=(h)=>[...h.pw].filter((p)=>p!=='sd');
function bars(h){const o=[];
 h.el.forEach((e)=>{if(e.code!=='S')o.push({p:CODEP[e.code],a:e.y,b:e.y+4,v:1,t:`${CODEL[e.code]}${e.loc>=0?' · '+LOCS[e.loc].n:''} · elección ${e.y}`})});
 h.bo.forEach((r)=>{const ini=/antes/.test(r[5]);const a=yOf(r[5]),f=r[6]==='act'?CORTE_Y+1:yOf(r[6]);if(a==null)return;const b=Math.max(a+1,/^u|después/.test(r[6])||r[6]==='act'?(f||a)+(r[6]==='act'?0:1):f||a+1);o.push({p:FAMP[r[2]],a,b,v:0,open:ini,t:`${ANT.C[r[0]]} · ${ini1(r[5])} → ${fin1(r[6])}`})});return o}
const afecha=(s)=>String(s).replace(/(\d{4})-(\d{2})-(\d{2})/g,'$3/$2/$1');
const ini1=(s)=>afecha(s).replace(/\*$/,' (primera portada)');
const fin1=(s)=>s==='act'?'en funciones al '+afecha(ANT.corte):/^u\d/.test(s)?'sin fecha de cese (último registro: '+s.slice(1)+')':afecha(s);
/* ===== piezas ===== */
const IC={s:'M11 4a7 7 0 1 0 0 14 7 7 0 0 0 0-14ZM21 21l-5-5',x:'M6 6l12 12M18 6L6 18',d:'M6 9l6 6 6-6',i:'M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM12 11v6M12 7.5v.5',sun:'M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8ZM12 2v2M12 20v2M4 12H2M22 12h-2M5 5l1.4 1.4M17.6 17.6L19 19M19 5l-1.4 1.4M6.4 17.6L5 19',moon:'M20 14.5A8.5 8.5 0 0 1 9.500 4 8.500 8.500 0 1 0 20 14.500Z',r:'M5 12h14M13 6l6 6-6 6'};
const Ic=({n,s=18})=><svg width={s} height={s} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d={IC[n]}/></svg>;
const Ctx=React.createContext({});const useApp=()=>React.useContext(Ctx);
const Seg=({o,v,set,l})=><div className="seg" role="group" aria-label={l}>{o.map(([k,t])=><button key={k} type="button" aria-pressed={v===k} onClick={()=>set(k)}>{t}</button>)}</div>;
const Fld=({l,children})=><label className="fld"><span>{l}</span>{children}</label>;
function Acc({t,d,children,open:o0=false}){const[o,s]=useState(o0);return <div className="acc"><button type="button" aria-expanded={o} onClick={()=>s(!o)}><span><span className="t">{t}</span>{d&&<span className="d">{d}</span>}</span><Ic n="d"/></button>{o&&<div>{children}</div>}</div>}
function Cut({items,n=5,render,what='más'}){const[o,s]=useState(false);const a=o?items:items.slice(0,n);return <>{render(a)}{items.length>n&&<button type="button" className="more" onClick={()=>s(!o)}>{o?'Ver menos':`Ver ${items.length-n} ${what}`}</button>}</>}
const Pers=({pe,an,children})=>{const{open}=useApp();const id=pe!=null?H_PE.get(pe):H_AN[an];return <button type="button" className="lk" onClick={()=>open({k:'per',id})}>{children||(pe!=null?PEOPLE[pe][0]:H[id].n)}</button>};
const Place=({v,set})=><Fld l="Lugar"><select value={v} onChange={(e)=>set(+e.target.value)}><option value={-1}>Toda la provincia</option>{GEO.map((g)=><option key={g.i} value={g.i}>{g.n}</option>)}</select></Fld>;
function Page({t,d,src,children}){const{open}=useApp();return <><div className="ph"><div><h1>{t}</h1>{d&&<p>{d}</p>}</div><button type="button" className="ib" onClick={()=>open({k:'src',id:src})}><Ic n="i"/>Fuentes y lectura</button></div>{children}</>}
const Sub=({o,v,set})=>{const r=useRef(null);useEffect(()=>{const n=r.current,e=n&&n.querySelector('[aria-current]');if(e)n.scrollLeft=e.offsetLeft-n.offsetLeft-60},[v]);return <nav ref={r} className="sub" aria-label="Partes de la sección">{o.map(([k,t])=><button key={k} type="button" aria-current={v===k?'page':undefined} onClick={()=>set(k)}>{t}</button>)}</nav>};
function useW(){const r=useRef(null);const[w,s]=useState(0);useEffect(()=>{const f=()=>r.current&&s(r.current.clientWidth);f();const o=typeof ResizeObserver!=='undefined'?new ResizeObserver(f):null;if(o&&r.current)o.observe(r.current);return()=>o&&o.disconnect()},[]);return[r,w]}
const tabsCk=(tipo)=>CATS.map((c)=>[c.k,catTab(c.k,tipo)]);
/* linea de vida por poder */
function Life({h,big}){const b=bars(h),ps=PK.concat('sd').filter((p)=>b.some((x)=>x.p===p));const[r,w]=useW();const y0=1983,y1=2028,L=big?96:0,rh=big?30:9,W=Math.max(60,w-L);const X=(y)=>L+(Math.max(y0,Math.min(y1,y))-y0)/(y1-y0)*W;
 const HH=ps.length*rh+(big?20:0);return <div ref={r} className="tl">{w>0&&ps.length>0&&<svg width={w} height={HH} role="img" aria-label={'Línea de tiempo: '+ps.map((p)=>POW[p]).join(', ')} style={{display:'block'}}>
 {big&&(w<430?[1983,1999,2015]:[1983,1991,1999,2007,2015,2023]).map((y)=><g key={y}><line x1={X(y)} x2={X(y)} y1={0} y2={HH-18} stroke="var(--ln)"/><text x={X(y)} y={HH-3} fontSize="12" fill="var(--ink3)" textAnchor={y===1983?'start':'middle'}>{y}</text></g>)}
 {ps.map((p,i)=><g key={p}>{big&&<text x={0} y={i*rh+rh/2+4} fontSize="13" fontWeight="600" fill={pv(p)}>{POWS[p]}</text>}{!big&&<line x1={0} x2={w} y1={i*rh+4} y2={i*rh+4} stroke="var(--ln2)"/>}
 {b.filter((x)=>x.p===p).sort((q,z)=>q.v-z.v).map((x,j)=>{const both=big&&b.some((z)=>z.p===p&&z.v!==x.v);return <rect key={j} x={X(x.a)+.5} width={Math.max(3,X(x.b)-X(x.a)-1)} y={i*rh+(big?both?(x.v?4:rh/2+1):7:1)} height={big?both?rh/2-4:rh-14:rh-2} rx="2" fill={x.v||!big?pv(p):'var(--sf)'} fillOpacity={x.v?1:big?1:.5} stroke={big?pv(p):'none'} strokeWidth="1.5" strokeDasharray={big&&x.open&&!x.v?'3 2':undefined}><title>{x.t}</title></rect>})}</g>)}</svg>}</div>}
function useMedia(q){const[m,s]=useState(()=>window.matchMedia?window.matchMedia(q).matches:false);useEffect(()=>{if(!window.matchMedia)return;const mq=window.matchMedia(q),f=()=>s(mq.matches);mq.addEventListener?mq.addEventListener('change',f):mq.addListener(f);f();return()=>mq.removeEventListener?mq.removeEventListener('change',f):mq.removeListener(f)},[q]);return m}
