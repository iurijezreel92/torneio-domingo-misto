(function(){
const STORAGE_KEY="ct-rj-torneio-2024";
const {useEffect,useMemo,useState}=React;

function uid(){return Math.random().toString(36).slice(2,9);}
function allPairs(teams){const matches=[];for(let i=0;i<teams.length;i++){for(let j=i+1;j<teams.length;j++){matches.push({id:uid(),t1:teams[i],t2:teams[j],s1:"",s2:""});}}return matches;}
function readStore(){try{const raw=localStorage.getItem(STORAGE_KEY);return raw?JSON.parse(raw):null;}catch{return null;}}
function writeStore(d){try{localStorage.setItem(STORAGE_KEY,JSON.stringify(d));}catch{}}
function normalizeNumber(v){if(v===""||v==null)return null;const n=Number(v);return Number.isFinite(n)?n:null;}
function computeStandings(group){
 const table=group.teams.map(n=>({name:n,J:0,V:0,D:0,PF:0,PC:0,S:0}));
 const idx=Object.fromEntries(table.map((r,i)=>[r.name,i]));
 group.matches.forEach(m=>{
  const a=idx[m.t1],b=idx[m.t2];const s1=normalizeNumber(m.s1),s2=normalizeNumber(m.s2);
  if(a===undefined||b===undefined||s1===null||s2===null)return;
  const A=table[a],B=table[b];A.J++;B.J++;A.PF+=s1;A.PC+=s2;B.PF+=s2;B.PC+=s1;A.S=A.PF-A.PC;B.S=B.PF-B.PC;
  if(s1>s2){A.V++;B.D++;}else if(s2>s1){B.V++;A.D++;}
 });
 const sorted=[...table].sort((x,y)=>{
  if(y.V!==x.V)return y.V-x.V;
  if(y.S!==x.S)return y.S-x.S;
  if(y.PF!==x.PF)return y.PF-x.PF;
  return x.name.localeCompare(y.name);
 });
 return{sorted};
}

const DEFAULT_GROUPS=[
 {key:"A",teams:["Digão & Priscila","Tipóia & Vitória","Uanderson & Júlia","Ícaro & Camile"]},
 {key:"B",teams:["Quesia & Breno","Evernison & Rilare","Biel & Ana","Yuri & Mana"]},
 {key:"C",teams:["Tony & Jamile","Teló & Sofia","Dagoberto & Paula","Roger & Luiza"]},
 {key:"D",teams:["Sofia & Miguel","Enzo & Keila","Letícia & Gilmar","Roberto & Hanna"]},
].map(g=>({...g,id:uid(),matches:allPairs(g.teams)}));

const Card=({children,className=""})=><div className={"rounded-2xl shadow-lg p-4 bg-white/90 backdrop-blur border border-slate-200 "+className}>{children}</div>;
const Heading=({children})=><h2 className="text-xl font-bold tracking-tight">{children}</h2>;
const NumberInput=({value,onChange})=><input inputMode="numeric" className="w-16 rounded-lg border px-2 py-1 text-center focus:ring focus:ring-emerald-300" value={value} onChange={e=>onChange(e.target.value.replace(/[^0-9]/g,''))}/>;

function GroupCard({group,onUpdate}){
 const {sorted}=computeStandings(group);
 function setScore(id,field,value){const matches=group.matches.map(m=>m.id===id?{...m,[field]:value}:m);onUpdate({...group,matches});}
 return <Card><Heading>Grupo {group.key}</Heading>
 <div className="grid md:grid-cols-2 gap-3 mt-3">
 {group.matches.map(m=><div key={m.id} className="flex items-center justify-between gap-2 border p-2 rounded-lg">
  <div className="flex-1"><div>{m.t1}</div><div>{m.t2}</div></div>
  <div className="flex items-center gap-2"><NumberInput value={m.s1} onChange={v=>setScore(m.id,'s1',v)}/>×<NumberInput value={m.s2} onChange={v=>setScore(m.id,'s2',v)}/></div>
 </div>)}
 </div>
 </Card>;
}

function Knockout({groups,bracket,setBracket}){
 const tops=useMemo(()=>{const picks={};groups.forEach(g=>{const {sorted}=computeStandings(g);picks[g.key]={first:sorted[0]?.name||'',second:sorted[1]?.name||''};});return picks;},[groups]);
 const defaultB={qf1:{t1:'',t2:'',s1:'',s2:''},qf2:{t1:'',t2:'',s1:'',s2:''},qf3:{t1:'',t2:'',s1:'',s2:''},qf4:{t1:'',t2:'',s1:'',s2:''},sf1:{t1:'',t2:'',s1:'',s2:''},sf2:{t1:'',t2:'',s1:'',s2:''},ff:{t1:'',t2:'',s1:'',s2:''}};
 useEffect(()=>{setBracket(b=>({...defaultB,...(b||{})}));},[]);
 function setMatch(k,f,v){setBracket(b=>({...b,[k]:{...(b[k]||{}),[f]:v}}));}
 function fillQFs(){const next={qf1:{t1:tops.A.first||'A1',t2:tops.B.second||'B2',s1:'',s2:''},qf2:{t1:tops.B.first||'B1',t2:tops.A.second||'A2',s1:'',s2:''},qf3:{t1:tops.C.first||'C1',t2:tops.D.second||'D2',s1:'',s2:''},qf4:{t1:tops.D.first||'D1',t2:tops.C.second||'C2',s1:'',s2:''}};setBracket(b=>({...b,...next}));}
 const MatchRow=({c,m})=><div className="flex items-center justify-between gap-2 border p-2 rounded-lg"><div className="w-16 text-xs text-slate-500">{c.toUpperCase()}</div><div className="flex-1 grid grid-cols-2 gap-2"><input className="border rounded-lg px-2 py-1" value={m.t1} onChange={e=>setMatch(c,'t1',e.target.value)}/><input className="border rounded-lg px-2 py-1" value={m.t2} onChange={e=>setMatch(c,'t2',e.target.value)}/></div><div className="flex items-center gap-2"><NumberInput value={m.s1} onChange={v=>...
 const b=bracket||defaultB;
 return <Card><div className="flex items-center justify-between mb-2"><Heading>Mata-Mata (manual)</Heading><button onClick={fillQFs} className="text-sm underline">Preencher QFs</button></div><div className="grid md:grid-cols-2 gap-3"><MatchRow c="qf1" m={b.qf1}/><MatchRow c="qf2" m={b.qf2}/><MatchRow c="qf3" m={b.qf3}/><MatchRow c="qf4" m={b.qf4}/></div><div className="grid md:grid-cols-2 gap-3 mt-3"><MatchRow c="sf1" m={b.sf1}/><MatchRow c="sf2" m={b.sf2}/></div><div className="grid gap-3 mt-3"><MatchRow c="ff" m={b.ff}/></div></Card>;
}

function App(){
 const persisted=readStore();
 const [groups,setGroups]=useState(persisted?.groups||DEFAULT_GROUPS);
 const [bracket,setBracket]=useState(persisted?.bracket||{});
 useEffect(()=>{writeStore({groups,bracket});},[groups,bracket]);
 function updateGroup(g){setGroups(gs=>gs.map(x=>x.id===g.id?g:x));}
 return <div><header className="py-4"><h1 className="text-2xl font-bold">1º Torneio Misto CT Rodrigo Jesus</h1><p className="text-sm text-slate-500">Arena da Praça da Mangueira – Vida Nova • 05/10 • a partir das 08h</p></header><main className="grid md:grid-cols-2 gap-4">{groups.map(g=><GroupCard key={g.id} group={g} onUpdate={updateGroup}/>)}<Knockout groups={groups} bracket={bracket} setBracket={setBracket}/></main></div>;
}
const root=ReactDOM.createRoot(document.getElementById('root'));
root.render(<App/>);
})();