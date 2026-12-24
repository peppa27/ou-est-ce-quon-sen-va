"use client";

import { useEffect, useMemo, useRef, useState } from "react";

type PlaceType = "Ville / village" | "Pays / région" | "Restaurant" | "Parc / nature" | "Attraction / loisir" | "Monument / site historique" | "Musée / culture" | "Commerce" | "Centre commercial" | "Sport / aréna" | "Hôtel" | "Quartier / rue" | "Lieu fictif" | "Autre lieu";
type Difficulty = "Facile" | "Moyen" | "Difficile" | "Expert";
type Word = { id: string; name: string; type: PlaceType; difficulty: Difficulty; origin?: string };
type Settings = { teamA: string; teamB: string; seconds: number };

const CSV_PATH = "https://raw.githubusercontent.com/peppa27/ou-est-ce-quon-sen-va/main/public/lieux.csv";
const CSV_FALLBACK_PATH = "/lieux.csv";
const STORAGE_WORDS = "ouest_words_v5";
const STORAGE_SETTINGS = "ouest_settings_v1";
const PLACE_TYPES: PlaceType[] = ["Ville / village", "Pays / région", "Restaurant", "Parc / nature", "Attraction / loisir", "Monument / site historique", "Musée / culture", "Commerce", "Centre commercial", "Sport / aréna", "Hôtel", "Quartier / rue", "Lieu fictif", "Autre lieu"];
const DIFFICULTIES: Difficulty[] = ["Facile", "Moyen", "Difficile", "Expert"];

async function loadPublishedWords(): Promise<Word[]> {
  const cacheBuster = Date.now();
  for (const url of [`${CSV_PATH}?t=${cacheBuster}`, `${CSV_FALLBACK_PATH}?t=${cacheBuster}`]) {
    try {
      const response = await fetch(url, { cache: "no-store" });
      if (response.ok) return parseCsv(await response.text());
    } catch {
      // Try the local copy included in the deployment if GitHub is unreachable.
    }
  }
  throw new Error("Impossible de charger le CSV publié dans GitHub.");
}

function parseCsv(source: string): Word[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = "";
  let quoted = false;
  const csv = source.replace(/^\uFEFF/, "");

  for (let i = 0; i < csv.length; i++) {
    const char = csv[i];
    if (quoted) {
      if (char === '"' && csv[i + 1] === '"') {
        field += '"';
        i++;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"' && field.length === 0) {
      quoted = true;
    } else if (char === ",") {
      row.push(field);
      field = "";
    } else if (char === "\n") {
      row.push(field);
      if (row.some((value) => value.trim() !== "")) rows.push(row);
      row = [];
      field = "";
    } else if (char !== "\r") {
      field += char;
    }
  }
  row.push(field);
  if (row.some((value) => value.trim() !== "")) rows.push(row);

  const header = (rows.shift() ?? []).map((value) => value.trim().toLowerCase());
  const idIndex = header.indexOf("id");
  const nameIndex = header.indexOf("name");
  const typeIndex = header.indexOf("type");
  const legacyCategoryIndex = header.indexOf("category");
  const difficultyIndex = header.indexOf("difficulty");
  const originIndex = header.indexOf("origin");
  if (nameIndex < 0 || (typeIndex < 0 && legacyCategoryIndex < 0) || difficultyIndex < 0) {
    throw new Error("Le CSV doit contenir les colonnes name, type et difficulty.");
  }

  return rows.map((values, index) => {
    const name = (values[nameIndex] ?? "").trim();
    const rawType = (values[typeIndex >= 0 ? typeIndex : legacyCategoryIndex] ?? "").trim();
    const legacyTypeMap: Record<string, PlaceType> = {
      "Lieux fictifs": "Lieu fictif",
      "Restaurants et bouffe": "Restaurant",
    };
    const placeType = legacyTypeMap[rawType] ?? (PLACE_TYPES.includes(rawType as PlaceType) ? rawType as PlaceType : "Autre lieu");
    const difficultyValue = (values[difficultyIndex] ?? "").trim() as Difficulty;
    return {
      id: (idIndex >= 0 ? values[idIndex] : "")?.trim() || `csv-${index}-${crypto.randomUUID()}`,
      name,
      type: placeType,
      difficulty: DIFFICULTIES.includes(difficultyValue) ? difficultyValue : "Moyen",
      origin: originIndex >= 0 ? (values[originIndex] ?? "").trim() || undefined : undefined,
    };
  }).filter((word) => word.name.length > 0);
}

function wordsToCsv(words: Word[]): string {
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  return [
    ["id", "name", "type", "difficulty", "origin"].join(","),
    ...words.map((word) => [word.id, word.name, word.type, word.difficulty, word.origin ?? ""].map(escape).join(",")),
  ].join("\n") + "\n";
}

const shuffle = <T,>(arr:T[]) => [...arr].sort(()=>Math.random()-.5);


export default function Home() {
  const [words,setWords] = useState<Word[]>([]);
  const [wordsReady,setWordsReady] = useState(false);
  const [settingsReady,setSettingsReady] = useState(false);
  const [settings,setSettings] = useState<Settings>({teamA:"Équipe A",teamB:"Équipe B",seconds:90});
  const [tab,setTab] = useState<"jeu"|"banque">("jeu");
  const [started,setStarted] = useState(false);
  const [roundWords,setRoundWords] = useState<Word[]>([]);
  const [index,setIndex] = useState(0);
  const [scores,setScores] = useState([0,0]);
  const [turn,setTurn] = useState(0);
  const [remaining,setRemaining] = useState(90);
  const [running,setRunning] = useState(false);
  const [filterType,setFilterType] = useState("Tous");
  const [filterDifficulty,setFilterDifficulty] = useState("Toutes");
  const [newName,setNewName] = useState("");
  const [editingId,setEditingId] = useState<string|null>(null);
  const [newType,setNewType] = useState<PlaceType>("Ville / village");
  const [newDifficulty,setNewDifficulty] = useState<Difficulty>("Moyen");
  const [newOrigin,setNewOrigin] = useState("");
  const [excludeFiction,setExcludeFiction] = useState(false);
  const interval = useRef<ReturnType<typeof setInterval>|null>(null);

  useEffect(() => {
    const savedSettings = localStorage.getItem(STORAGE_SETTINGS);
    if (savedSettings) {
      try { setSettings(JSON.parse(savedSettings)); } catch { /* Ignore invalid local settings. */ }
    }
    setSettingsReady(true);

    const loadWords = async () => {
      const savedWords = localStorage.getItem(STORAGE_WORDS);
      if (savedWords) {
        try {
          const parsed = JSON.parse(savedWords);
          if (Array.isArray(parsed)) {
            setWords(parsed);
            setWordsReady(true);
            return;
          }
        } catch { /* Fall through to the published CSV. */ }
      }
      try {
        setWords(await loadPublishedWords());
      } catch (error) {
        console.error(error);
        alert("La banque de lieux n’a pas pu être chargée. Vérifie ta connexion Internet.");
      } finally {
        setWordsReady(true);
      }
    };
    void loadWords();
  }, []);
  useEffect(() => {
    if (wordsReady) localStorage.setItem(STORAGE_WORDS, JSON.stringify(words));
  }, [words, wordsReady]);
  useEffect(() => {
    if (settingsReady) localStorage.setItem(STORAGE_SETTINGS, JSON.stringify(settings));
  }, [settings, settingsReady]);
  useEffect(()=>{if(running&&remaining>0){interval.current=setInterval(()=>setRemaining(v=>Math.max(0,v-1)),1000);return()=>{if(interval.current)clearInterval(interval.current)}} if(remaining===0)setRunning(false);return()=>{if(interval.current)clearInterval(interval.current)}},[running,remaining]);
  const current=roundWords[index];
  const minutes=String(Math.floor(remaining/60)).padStart(2,"0");
  const seconds=String(remaining%60).padStart(2,"0");
  const filteredWords=useMemo(()=>words.filter(w=>(filterType==="Tous"||w.type===filterType)&&(filterDifficulty==="Toutes"||w.difficulty===filterDifficulty)),[words,filterType,filterDifficulty]);
  const startGame=()=>{const pool=shuffle(words.filter(w=>!excludeFiction||w.type!=="Lieu fictif"));if(pool.length===0)return;setRoundWords(pool);setIndex(0);setScores([0,0]);setTurn(0);setRemaining(settings.seconds);setStarted(true);setRunning(false)};
  const nextCard=(point:boolean)=>{if(point)setScores(s=>s.map((v,i)=>i===turn?v+1:v));if(index+1>=roundWords.length){setRoundWords(shuffle(words));setIndex(0)}else setIndex(i=>i+1)};
  const endTurn=()=>{setRunning(false);setTurn(t=>1-t);setRemaining(settings.seconds)};
  const reset=()=>{setStarted(false);setRunning(false);setScores([0,0]);setIndex(0);setRoundWords([])};
  const addWord=()=>{const name=newName.trim();if(!name)return;if(newType==="Lieu fictif"&&!newOrigin.trim()){alert("Ajoute une courte origine (film, livre, série ou univers) pour ce lieu fictif.");return}if(words.some(w=>w.id!==editingId&&w.name.toLocaleLowerCase()===name.toLocaleLowerCase())){alert("Ce mot est déjà dans la banque.");return}if(editingId){setWords(w=>w.map(item=>item.id===editingId?{...item,name,type:newType,difficulty:newDifficulty,origin:newType==="Lieu fictif"?newOrigin.trim():undefined}:item));setEditingId(null)}else{setWords(w=>[{id:crypto.randomUUID(),name,type:newType,difficulty:newDifficulty,origin:newType==="Lieu fictif"?newOrigin.trim():undefined},...w])}setNewName("");setNewOrigin("")};
  const editWord=(word:Word)=>{setEditingId(word.id);setNewName(word.name);setNewType(word.type);setNewDifficulty(word.difficulty);setNewOrigin(word.origin??"")};
  const cancelEdit=()=>{setEditingId(null);setNewName("");setNewType("Ville / village");setNewDifficulty("Moyen");setNewOrigin("")};
  const exportCsv = () => {
    const blob = new Blob(["\uFEFF", wordsToCsv(words)], { type: "text/csv;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = "lieux.csv";
    link.click();
    URL.revokeObjectURL(url);
  };
  const importCsv = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    try {
      const imported = parseCsv(await file.text());
      if (imported.length === 0) throw new Error("Le fichier ne contient aucun lieu.");
      if (!confirm(`Remplacer la banque actuelle par les ${imported.length} lieux du fichier CSV ?`)) return;
      setWords(imported);
      cancelEdit();
      alert(`${imported.length} lieux importés.`);
    } catch (error) {
      alert(error instanceof Error ? error.message : "Impossible de lire ce fichier CSV.");
    } finally {
      event.target.value = "";
    }
  };
  const restorePublishedCsv = async () => {
    if (!confirm("Remplacer les modifications de cet appareil par la version publiée dans GitHub ?")) return;
    try {
      const published = await loadPublishedWords();
      setWords(published);
      cancelEdit();
    } catch (error) {
      alert(error instanceof Error ? error.message : "Impossible de restaurer la banque.");
    }
  };
  const removeWord=(id:string)=>{if(confirm("Retirer ce lieu de la banque?")){setWords(w=>w.filter(x=>x.id!==id));if(editingId===id)cancelEdit()}};
  return <main className="shell">
    <header className="topbar"><div className="brand">OÙ EST-CE QU’ON <span>S’EN VA ?</span></div><div className="pill">JEU D’AMBIANCE · BÊTA</div></header>
    <div className="hero"><div className="eyebrow">Décris. Fais deviner. Avance.</div><h1>Où est-ce qu’on<br/><em>s’en va ?</em></h1><p>Fais deviner le lieu à ton équipe sans jamais dire son nom. Pas de mime, juste tes mots, ton imagination et un peu de stratégie.</p></div>
    <div className="tabs"><button className={tab==="jeu"?"tab active":"tab"} onClick={()=>setTab("jeu")}>🎲 Jouer</button><button className={tab==="banque"?"tab active":"tab"} onClick={()=>setTab("banque")}>📚 Banque de lieux</button></div>
    {tab==="jeu"&&!started&&<><section className="panel"><h2>Préparez la partie</h2><div className="grid2"><div className="field"><label>ÉQUIPE 1</label><input value={settings.teamA} onChange={e=>setSettings(s=>({...s,teamA:e.target.value}))}/></div><div className="field"><label>ÉQUIPE 2</label><input value={settings.teamB} onChange={e=>setSettings(s=>({...s,teamB:e.target.value}))}/></div></div><div className="field"><label>DURÉE D’UN TOUR</label><select value={settings.seconds} onChange={e=>setSettings(s=>({...s,seconds:Number(e.target.value)}))}><option value={60}>60 secondes</option><option value={90}>90 secondes</option><option value={120}>120 secondes</option></select></div><div className="field"><label>BANQUE DE MOTS</label><label style={{display:"flex",gap:9,alignItems:"center",fontSize:13,color:"var(--ink)"}}><input type="checkbox" checked={excludeFiction} onChange={e=>setExcludeFiction(e.target.checked)} style={{width:18}}/> Exclure les lieux fictifs</label></div><div className="notice">{wordsReady ? `${words.length} lieux dans la banque.` : "Chargement de la banque…"} Les mots sont mélangés et ne reviennent pas avant que la pile soit épuisée.</div><button className="btn primary wide" onClick={startGame} disabled={!wordsReady || words.length === 0}>Lancer la partie →</button></section></>}
    {tab==="jeu"&&started&&<><div className="scoreboard">{[settings.teamA,settings.teamB].map((team,i)=><div className={turn===i?"score current":"score"} key={i}><small>{team}</small><strong>{scores[i]}</strong></div>)}</div><section className="panel"><div className="gamehead"><div><div className="small-label">AU TOUR DE</div><strong>{turn===0?settings.teamA:settings.teamB}</strong></div><div className={remaining<=10?"timer urgent":"timer"}>{minutes}:{seconds}</div></div><div className="progress"><div style={{width:(remaining/settings.seconds*100)+"%"}}/></div><div className="wordcard"><div className="category">{current?.type} · {current?.difficulty}</div><h2>{current?.name??"Fin de la pile"}</h2>{current?.origin&&<p className="origin">{current.origin}</p>}<p>Fais deviner sans dire le nom, sans épeler et sans donner le nombre de syllabes.</p></div><div className="btnrow"><button className="btn secondary" style={{flex:1}} onClick={()=>setRunning(v=>!v)}>{running?"⏸ Pause":"▶ Démarrer"}</button><button className="btn secondary" style={{flex:1}} onClick={()=>setRemaining(settings.seconds)}>↺ Réinitialiser</button></div><div className="btnrow" style={{marginTop:10}}><button className="btn accent" style={{flex:1}} onClick={()=>nextCard(true)}>✓ Bonne réponse</button><button className="btn danger" style={{flex:1}} onClick={()=>nextCard(false)}>Passer</button></div><button className="btn primary wide" style={{marginTop:10}} onClick={endTurn}>Terminer le tour de {turn===0?settings.teamA:settings.teamB}</button><button className="btn secondary wide" style={{marginTop:8}} onClick={reset}>Terminer la partie</button></section></>}
    {tab==="banque"&&<section className="panel"><div className="sectionhead"><h2>Ta banque de lieux</h2><span className="count">{words.length} entrées</span></div><p className="hint">Ajoute, classe et retire les lieux directement ici. Le fichier officiel est <code>public/lieux.csv</code> dans <a href="https://github.com/peppa27/ou-est-ce-quon-sen-va/blob/main/public/lieux.csv" target="_blank" rel="noreferrer">GitHub</a>. Les changements faits ici restent sur cet appareil jusqu’à leur exportation.</p><div className="field"><label>NOUVEAU LIEU</label><input placeholder="Ex. : Cabane à sucre…" value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addWord()}/></div><div className="grid2"><div className="field"><label>TYPE</label><select value={newType} onChange={e=>setNewType(e.target.value as PlaceType)}>{PLACE_TYPES.map(type=><option key={type}>{type}</option>)}</select></div><div className="field"><label>DIFFICULTÉ</label><select value={newDifficulty} onChange={e=>setNewDifficulty(e.target.value as Difficulty)}><option>Facile</option><option>Moyen</option><option>Difficile</option><option>Expert</option></select></div></div>{newType==="Lieu fictif"&&<div className="field"><label>ORIGINE DE L’UNIVERS</label><input placeholder="Ex. : La saga Harry Potter…" value={newOrigin} onChange={e=>setNewOrigin(e.target.value)}/></div>}<button className="btn primary wide" onClick={addWord} disabled={!newName.trim()||(newType==="Lieu fictif"&&!newOrigin.trim())}>{editingId?"Enregistrer la modification":"+ Ajouter à la banque"}</button><div className="btnrow" style={{gap:8,marginTop:12,flexWrap:"wrap"}}>
  <button className="btn secondary" onClick={exportCsv}>↓ Exporter CSV</button>
  <label className="btn secondary" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
    Importer CSV
    <input type="file" accept=".csv,text/csv" onChange={importCsv} style={{display:"none"}}/>
  </label>
  <button className="btn secondary" onClick={restorePublishedCsv}>Restaurer la version GitHub</button>
</div>
<p className="hint" style={{marginTop:10}}>Pour partager tes changements : exporte le CSV, remplace <strong>public/lieux.csv</strong> dans GitHub, puis clique sur <strong>Restaurer la version GitHub</strong> sur chaque téléphone. Le CSV est lu directement depuis GitHub : aucun redéploiement n’est nécessaire.</p>{editingId&&<button className="btn secondary wide" style={{marginTop:8}} onClick={cancelEdit}>Annuler la modification</button>}<div className="grid2" style={{marginTop:22}}><div className="field"><label>FILTRER PAR TYPE</label><select value={filterType} onChange={e=>setFilterType(e.target.value)}><option>Tous</option>{PLACE_TYPES.map(type=><option key={type}>{type}</option>)}</select></div><div className="field"><label>FILTRER PAR DIFFICULTÉ</label><select value={filterDifficulty} onChange={e=>setFilterDifficulty(e.target.value)}><option>Toutes</option>{DIFFICULTIES.map(difficulty=><option key={difficulty}>{difficulty}</option>)}</select></div></div><div className="wordlist">{filteredWords.map(w=><div className="wordrow" key={w.id}><div><strong>{w.name}</strong><small>{w.type} · {w.difficulty}</small>{w.origin&&<small>{w.origin}</small>}</div><div className="btnrow"><button style={{background:"#edf1ea",color:"var(--ink)"}} onClick={()=>editWord(w)}>Modifier</button><button onClick={()=>removeWord(w.id)}>Retirer</button></div></div>)}</div></section>}
    <div className="footer">OÙ EST-CE QU’ON S’EN VA ? · FAIT POUR JOUER ENSEMBLE</div>
  </main>;
}