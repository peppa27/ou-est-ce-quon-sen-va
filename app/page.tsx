"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type Category = "Québec" | "Restaurants et bouffe" | "Lieux fictifs" | "Autres";
type Difficulty = "Facile" | "Moyen" | "Difficile" | "Expert";
type Word = { id: string; name: string; category: Category; difficulty: Difficulty };
type Settings = { teamA: string; teamB: string; seconds: number };

const STARTER_WORDS: Word[] = [
  ["Casino du Lac-Leamy","Moyen","Québec"],
  ["Parc national Forillon","Difficile","Québec"],
  ["Fort Chambly","Moyen","Québec"],
  ["Jurassic Park","Facile","Lieux fictifs"],
  ["Stade olympique de Montréal","Facile","Québec"],
  ["Parc Safari","Moyen","Québec"],
  ["Le pays d’Oz","Moyen","Lieux fictifs"],
  ["Val-d’Or","Difficile","Québec"],
  ["Biodôme de Montréal","Moyen","Québec"],
  ["La Prairie","Facile","Québec"],
  ["Oratoire Saint-Joseph","Moyen","Québec"],
  ["Poudlard","Facile","Lieux fictifs"],
  ["Mordor","Difficile","Lieux fictifs"],
  ["Gotham City","Facile","Lieux fictifs"],
  ["Îles-de-Boucherville","Moyen","Québec"],
  ["La Banquise","Moyen","Québec"],
  ["Village québécois d’antan","Moyen","Québec"],
  ["Tadoussac","Moyen","Québec"],
  ["Aquarium du Québec","Moyen","Québec"],
  ["La chocolaterie de Willy Wonka","Facile","Lieux fictifs"],
  ["Mont-Sainte-Anne","Moyen","Québec"],
  ["Vieux-Port de Montréal","Facile","Québec"],
  ["Le Capitole","Moyen","Lieux fictifs"],
  ["Hôtel de Glace","Moyen","Québec"],
  ["La Ronde","Facile","Québec"],
  ["Casino de Montréal","Moyen","Québec"],
  ["Île d’Orléans","Moyen","Québec"],
  ["Minas Tirith","Expert","Lieux fictifs"],
  ["Zoo de Granby","Facile","Québec"],
  ["Quartier DIX30","Facile","Québec"],
  ["Pandora","Moyen","Lieux fictifs"],
  ["IKEA Boucherville","Facile","Québec"],
  ["Harendale","Difficile","Québec"],
  ["RécréoParc","Moyen","Québec"],
  ["Le jardin de ta sœur","Difficile","Québec"],
  ["Promenades Saint-Bruno","Facile","Québec"],
  ["Mont-Tremblant","Facile","Québec"],
  ["Fjord du Saguenay","Difficile","Québec"],
  ["Manic-5","Difficile","Québec"],
  ["Tatooine","Moyen","Lieux fictifs"],
  ["Centre Bell","Facile","Québec"],
  ["Sanctuaire Notre-Dame-du-Cap","Difficile","Québec"],
  ["Place Bell","Moyen","Québec"],
  ["Trois-Pistoles","Difficile","Québec"],
  ["Derry","Difficile","Lieux fictifs"],
  ["Costco de Brossard","Facile","Québec"],
  ["Arendelle","Moyen","Lieux fictifs"],
  ["Jardin botanique de Montréal","Moyen","Québec"],
  ["Le village des irréductibles Gaulois","Moyen","Lieux fictifs"],
  ["Themyscira","Difficile","Lieux fictifs"],
  ["Baie-Saint-Paul","Difficile","Québec"],
  ["Village historique de Val-Jalbert","Difficile","Québec"],
  ["Réserve faunique des Laurentides","Expert","Québec"],
  ["Château Frontenac","Facile","Québec"],
  ["Chute Montmorency","Facile","Québec"],
  ["Parc de la Cité (Saint-Hubert)","Moyen","Québec"],
  ["Parc Oméga","Moyen","Québec"],
  ["Isla Nublar","Difficile","Lieux fictifs"],
  ["La Comté","Difficile","Lieux fictifs"],
  ["L’hôtel Overlook","Difficile","Lieux fictifs"],
  ["La maison des McCallister","Facile","Lieux fictifs"],
  ["Charlevoix","Moyen","Québec"],
  ["Le marais de Shrek","Facile","Lieux fictifs"],
  ["Le pays de Narnia","Moyen","Lieux fictifs"],
  ["Saint-Sauveur","Moyen","Québec"],
  ["Bromont","Moyen","Québec"],
  ["Îles-de-la-Madeleine","Moyen","Québec"],
  ["Mont-Saint-Bruno","Moyen","Québec"],
  ["Rocher Percé","Facile","Québec"],
  ["Metropolis","Moyen","Lieux fictifs"],
  ["Barbies","Facile","Québec"],
  ["Petit-Champlain","Moyen","Québec"],
  ["Fondcombe (Rivendell)","Expert","Lieux fictifs"],
  ["Parc national de la Mauricie","Difficile","Québec"],
  ["Mail Champlain","Facile","Québec"],
  ["Parc Jean-Drapeau","Moyen","Québec"],
  ["L’hôtel Transylvanie","Facile","Lieux fictifs"],
  ["Hill Valley","Moyen","Lieux fictifs"],
  ["Parc national de la Gaspésie","Difficile","Québec"],
  ["Le chalet de quelqu’un du groupe","Difficile","Québec"]
].map((x,i)=>({id:"seed-"+i,name:x[0],category:x[2] as Category,difficulty:x[1] as Difficulty}));

const STORAGE_WORDS = "ouest_words_v2";
const STORAGE_SETTINGS = "ouest_settings_v1";
const shuffle = <T,>(arr:T[]) => [...arr].sort(()=>Math.random()-.5);

export default function Home() {
  const [words,setWords] = useState<Word[]>(STARTER_WORDS);
  const [settings,setSettings] = useState<Settings>({teamA:"Équipe A",teamB:"Équipe B",seconds:90});
  const [tab,setTab] = useState<"jeu"|"banque">("jeu");
  const [started,setStarted] = useState(false);
  const [roundWords,setRoundWords] = useState<Word[]>([]);
  const [index,setIndex] = useState(0);
  const [scores,setScores] = useState([0,0]);
  const [turn,setTurn] = useState(0);
  const [remaining,setRemaining] = useState(90);
  const [running,setRunning] = useState(false);
  const [filter,setFilter] = useState("Toutes");
  const [newName,setNewName] = useState("");
  const [editingId,setEditingId] = useState<string|null>(null);
  const [newCategory,setNewCategory] = useState<Category>("Québec");
  const [newDifficulty,setNewDifficulty] = useState<Difficulty>("Moyen");
  const [onlyQuebec,setOnlyQuebec] = useState(false);
  const [hideFiction,setHideFiction] = useState(false);
  const interval = useRef<ReturnType<typeof setInterval>|null>(null);

  useEffect(()=>{ const raw=localStorage.getItem(STORAGE_WORDS); if(raw){try{setWords(JSON.parse(raw));}catch{}} const s=localStorage.getItem(STORAGE_SETTINGS);if(s){try{setSettings(JSON.parse(s));}catch{}} },[]);
  useEffect(()=>{localStorage.setItem(STORAGE_WORDS,JSON.stringify(words));},[words]);
  useEffect(()=>{localStorage.setItem(STORAGE_SETTINGS,JSON.stringify(settings));},[settings]);
  useEffect(()=>{if(running&&remaining>0){interval.current=setInterval(()=>setRemaining(v=>Math.max(0,v-1)),1000);return()=>{if(interval.current)clearInterval(interval.current)}} if(remaining===0)setRunning(false);return()=>{if(interval.current)clearInterval(interval.current)}},[running,remaining]);
  const current=roundWords[index];
  const minutes=String(Math.floor(remaining/60)).padStart(2,"0");
  const seconds=String(remaining%60).padStart(2,"0");
  const filteredWords=useMemo(()=>words.filter(w=>(filter==="Toutes"||w.category===filter)&&(!onlyQuebec||w.category!=="Lieux fictifs")&&(!hideFiction||w.category!=="Lieux fictifs")),[words,filter,onlyQuebec,hideFiction]);
  const startGame=()=>{const pool=shuffle(words.filter(w=>(!onlyQuebec||w.category!=="Lieux fictifs")&&(!hideFiction||w.category!=="Lieux fictifs")));if(pool.length===0)return;setRoundWords(pool);setIndex(0);setScores([0,0]);setTurn(0);setRemaining(settings.seconds);setStarted(true);setRunning(false)};
  const nextCard=(point:boolean)=>{if(point)setScores(s=>s.map((v,i)=>i===turn?v+1:v));if(index+1>=roundWords.length){setRoundWords(shuffle(words));setIndex(0)}else setIndex(i=>i+1)};
  const endTurn=()=>{setRunning(false);setTurn(t=>1-t);setRemaining(settings.seconds)};
  const reset=()=>{setStarted(false);setRunning(false);setScores([0,0]);setIndex(0);setRoundWords([])};
  const addWord=()=>{const name=newName.trim();if(!name)return;if(words.some(w=>w.id!==editingId&&w.name.toLocaleLowerCase()===name.toLocaleLowerCase())){alert("Ce mot est déjà dans la banque.");return}if(editingId){setWords(w=>w.map(item=>item.id===editingId?{...item,name,category:newCategory,difficulty:newDifficulty}:item));setEditingId(null)}else{setWords(w=>[{id:crypto.randomUUID(),name,category:newCategory,difficulty:newDifficulty},...w])}setNewName("")};
  const editWord=(word:Word)=>{setEditingId(word.id);setNewName(word.name);setNewCategory(word.category);setNewDifficulty(word.difficulty)};
  const cancelEdit=()=>{setEditingId(null);setNewName("");setNewCategory("Québec");setNewDifficulty("Moyen")};
  const removeWord=(id:string)=>{if(confirm("Retirer ce lieu de la banque?")){setWords(w=>w.filter(x=>x.id!==id));if(editingId===id)cancelEdit()}};
  return <main className="shell">
    <header className="topbar"><div className="brand">OÙ EST-CE QU’ON <span>S’EN VA ?</span></div><div className="pill">JEU D’AMBIANCE · BÊTA</div></header>
    <div className="hero"><div className="eyebrow">Décris. Fais deviner. Avance.</div><h1>Où est-ce qu’on<br/><em>s’en va ?</em></h1><p>Fais deviner le lieu à ton équipe sans jamais dire son nom. Pas de mime, juste tes mots, ton imagination et un peu de stratégie.</p></div>
    <div className="tabs"><button className={tab==="jeu"?"tab active":"tab"} onClick={()=>setTab("jeu")}>🎲 Jouer</button><button className={tab==="banque"?"tab active":"tab"} onClick={()=>setTab("banque")}>📚 Banque de lieux</button></div>
    {tab==="jeu"&&!started&&<><section className="panel"><h2>Préparez la partie</h2><div className="grid2"><div className="field"><label>ÉQUIPE 1</label><input value={settings.teamA} onChange={e=>setSettings(s=>({...s,teamA:e.target.value}))}/></div><div className="field"><label>ÉQUIPE 2</label><input value={settings.teamB} onChange={e=>setSettings(s=>({...s,teamB:e.target.value}))}/></div></div><div className="field"><label>DURÉE D’UN TOUR</label><select value={settings.seconds} onChange={e=>setSettings(s=>({...s,seconds:Number(e.target.value)}))}><option value={60}>60 secondes</option><option value={90}>90 secondes</option><option value={120}>120 secondes</option></select></div><div className="field"><label>BANQUE DE MOTS</label><label style={{display:"flex",gap:9,alignItems:"center",fontSize:13,color:"var(--ink)"}}><input type="checkbox" checked={onlyQuebec} onChange={e=>setOnlyQuebec(e.target.checked)} style={{width:18}}/> Exclure les lieux fictifs</label></div><div className="notice">{words.length} lieux dans la banque. Les mots sont mélangés et ne reviennent pas avant que la pile soit épuisée.</div><button className="btn primary wide" onClick={startGame}>Lancer la partie →</button></section></>}
    {tab==="jeu"&&started&&<><div className="scoreboard">{[settings.teamA,settings.teamB].map((team,i)=><div className={turn===i?"score current":"score"} key={i}><small>{team}</small><strong>{scores[i]}</strong></div>)}</div><section className="panel"><div className="gamehead"><div><div className="small-label">AU TOUR DE</div><strong>{turn===0?settings.teamA:settings.teamB}</strong></div><div className={remaining<=10?"timer urgent":"timer"}>{minutes}:{seconds}</div></div><div className="progress"><div style={{width:(remaining/settings.seconds*100)+"%"}}/></div><div className="wordcard"><div className="category">{current?.category} · {current?.difficulty}</div><h2>{current?.name??"Fin de la pile"}</h2><p>Fais deviner sans dire le nom, sans épeler et sans donner le nombre de syllabes.</p></div><div className="btnrow"><button className="btn secondary" style={{flex:1}} onClick={()=>setRunning(v=>!v)}>{running?"⏸ Pause":"▶ Démarrer"}</button><button className="btn secondary" style={{flex:1}} onClick={()=>setRemaining(settings.seconds)}>↺ Réinitialiser</button></div><div className="btnrow" style={{marginTop:10}}><button className="btn accent" style={{flex:1}} onClick={()=>nextCard(true)}>✓ Bonne réponse</button><button className="btn danger" style={{flex:1}} onClick={()=>nextCard(false)}>Passer</button></div><button className="btn primary wide" style={{marginTop:10}} onClick={endTurn}>Terminer le tour de {turn===0?settings.teamA:settings.teamB}</button><button className="btn secondary wide" style={{marginTop:8}} onClick={reset}>Terminer la partie</button></section></>}
    {tab==="banque"&&<section className="panel"><div className="sectionhead"><h2>Ta banque de lieux</h2><span className="count">{words.length} entrées</span></div><p className="hint">Ajoute, classe et retire les lieux directement ici. La banque est sauvegardée sur cet appareil.</p><div className="field"><label>NOUVEAU LIEU</label><input placeholder="Ex. : Cabane à sucre…" value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addWord()}/></div><div className="grid2"><div className="field"><label>CATÉGORIE</label><select value={newCategory} onChange={e=>setNewCategory(e.target.value as Category)}><option>Québec</option><option>Restaurants et bouffe</option><option>Lieux fictifs</option><option>Autres</option></select></div><div className="field"><label>DIFFICULTÉ</label><select value={newDifficulty} onChange={e=>setNewDifficulty(e.target.value as Difficulty)}><option>Facile</option><option>Moyen</option><option>Difficile</option><option>Expert</option></select></div></div><button className="btn primary wide" onClick={addWord} disabled={!newName.trim()}>{editingId?"Enregistrer la modification":"+ Ajouter à la banque"}</button>{editingId&&<button className="btn secondary wide" style={{marginTop:8}} onClick={cancelEdit}>Annuler la modification</button>}<div className="field" style={{marginTop:22}}><label>FILTRER LA BANQUE</label><select value={filter} onChange={e=>setFilter(e.target.value)}><option>Toutes</option><option>Québec</option><option>Restaurants et bouffe</option><option>Lieux fictifs</option><option>Autres</option></select></div><div className="wordlist">{filteredWords.map(w=><div className="wordrow" key={w.id}><div><strong>{w.name}</strong><small>{w.category} · {w.difficulty}</small></div><div className="btnrow"><button style={{background:"#edf1ea",color:"var(--ink)"}} onClick={()=>editWord(w)}>Modifier</button><button onClick={()=>removeWord(w.id)}>Retirer</button></div></div>)}</div></section>}
    <div className="footer">OÙ EST-CE QU’ON S’EN VA ? · FAIT POUR JOUER ENSEMBLE</div>
  </main>;
}