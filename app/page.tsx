"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import FruitsGame from "./FruitsGame";

type PlaceType = "Ville / village" | "Pays / région" | "Restaurant" | "Parc / nature" | "Attraction / loisir" | "Monument / site historique" | "Musée / culture" | "Commerce" | "Centre commercial" | "Sport / aréna" | "Hôtel" | "Quartier / rue" | "Lieu fictif" | "Autre lieu";
type Difficulty = "Facile" | "Moyen" | "Difficile" | "Expert";
type Word = { id: string; name: string; type: PlaceType; difficulty: Difficulty };
type Settings = { teamA: string; teamB: string; seconds: number; maxPasses: number | null };
type RoundHistoryEntry = { name: string; result: "success" | "skip" };
type PictionaryDifficulty = "Facile" | "Intermédiaire" | "Difficile";
type PictionaryWord = { id: string; word: string; category: string; difficulty: PictionaryDifficulty };
type FakePrompt = { word: string; category: string };

const CSV_PATH = "https://raw.githubusercontent.com/peppa27/ou-est-ce-quon-sen-va/main/public/lieux.csv";
const CSV_FALLBACK_PATH = "/lieux.csv";
const STORAGE_WORDS = "ouest_words_v4";
const STORAGE_SETTINGS = "ouest_settings_v1";
const STORAGE_WORDS_EXPANSION_KEY = "ouest_words_expanded_v2";
const STORAGE_WORDS_EXPANSION_V3_KEY = "ouest_words_expanded_v3";
const STORAGE_WORDS_EXPANSION_V4_KEY = "ouest_words_expanded_v4";
const PLACE_TYPES: PlaceType[] = ["Ville / village", "Pays / région", "Restaurant", "Parc / nature", "Attraction / loisir", "Monument / site historique", "Musée / culture", "Commerce", "Centre commercial", "Sport / aréna", "Hôtel", "Quartier / rue", "Lieu fictif", "Autre lieu"];
const DIFFICULTIES: Difficulty[] = ["Facile", "Moyen", "Difficile", "Expert"];
const PICTIONARY_STORAGE = "ouest_pictionary_v1";
const PICTIONARY_CATEGORIES = ["Objets", "Actions", "Situations", "Concepts abstraits", "Noël"];
const PICTIONARY_EXPANSION_KEY = "ouest_pictionary_expanded_v2";
const PICTIONARY_DIFFICULTIES: PictionaryDifficulty[] = ["Facile", "Intermédiaire", "Difficile"];
const INITIAL_PICTIONARY_WORDS: PictionaryWord[] = [
  ["Bonhomme de neige","Objets","Facile"],["Montagne russe","Objets","Facile"],["Barbecue","Objets","Facile"],["Dentiste","Situations","Facile"],
  ["Aspirateur","Objets","Facile"],["Feu d’artifice","Situations","Facile"],["Machine à laver","Objets","Facile"],["Pneu crevé","Situations","Facile"],
  ["Parapluie","Objets","Facile"],["Trampoline","Objets","Facile"],["Faire du ski","Actions","Facile"],["Éternuer","Actions","Facile"],
  ["Coup de foudre","Concepts abstraits","Intermédiaire"],["Avoir deux mains gauches","Situations","Intermédiaire"],["Faire la grasse matinée","Actions","Intermédiaire"],["Être dans la lune","Situations","Intermédiaire"],
  ["Avoir un chat dans la gorge","Situations","Intermédiaire"],["Prendre ses jambes à son cou","Actions","Intermédiaire"],["Un mauvais perdant","Situations","Intermédiaire"],["Une crise existentielle","Concepts abstraits","Intermédiaire"],
  ["Espionner","Actions","Intermédiaire"],["Perdre ses clés","Situations","Intermédiaire"],["Rencontrer son ex","Situations","Intermédiaire"],["Se marier","Actions","Intermédiaire"],
  ["Une crise de la quarantaine","Situations","Difficile"],["Le syndrome de l’imposteur","Concepts abstraits","Difficile"],["Faire semblant de comprendre","Actions","Difficile"],["Un lendemain de veille","Situations","Difficile"],
  ["La jalousie professionnelle","Concepts abstraits","Difficile"],["Un rendez-vous gênant","Situations","Difficile"],["Un mensonge incontrôlable","Situations","Difficile"],["Cacher qu’on est ivre","Actions","Difficile"],
  ["Patience","Concepts abstraits","Facile"],["Liberté","Concepts abstraits","Intermédiaire"],["Malchance","Concepts abstraits","Intermédiaire"],["Jalousie","Concepts abstraits","Intermédiaire"],
  ["Aspirer le tapis","Actions","Facile"],["Sauter à la corde","Actions","Facile"],["Rater son avion","Situations","Intermédiaire"],["Faire un gâteau","Actions","Facile"],
  ["Un embouteillage","Situations","Intermédiaire"],["Un secret","Concepts abstraits","Intermédiaire"],["Un volcan en éruption","Situations","Intermédiaire"],["Un fantôme","Objets","Facile"],
  ["Une demande en mariage","Situations","Intermédiaire"],["Un examen surprise","Situations","Intermédiaire"],["Un déménagement","Situations","Intermédiaire"],["La procrastination","Concepts abstraits","Difficile"]
].map(([word,category,difficulty], index) => ({id:`pictionary-${index+1}`,word,category,difficulty: difficulty as PictionaryDifficulty}));

const EXTRA_PICTIONARY_WORDS: PictionaryWord[] = [
  ["Boussole","Objets","Facile"],["Brouette","Objets","Facile"],["Extincteur","Objets","Facile"],
  ["Télescope","Objets","Moyen"],["Cactus","Objets","Facile"],["Valise à roulettes","Objets","Facile"],
  ["Machine à espresso","Objets","Moyen"],["Tondeuse","Objets","Facile"],["Skateboard","Objets","Facile"],
  ["Loupe","Objets","Facile"],["Distributeur automatique","Objets","Moyen"],["Hamac","Objets","Facile"],
  ["Jongler","Actions","Moyen"],["Patiner","Actions","Facile"],["Escalader une montagne","Actions","Moyen"],
  ["Arroser les plantes","Actions","Facile"],["Pêcher sur un quai","Actions","Facile"],["Faire du camping","Actions","Facile"],
  ["Emballer un cadeau","Actions","Facile"],["Marcher sur la lune","Actions","Moyen"],["Faire du cerf-volant","Actions","Facile"],
  ["Ramer dans un canot","Actions","Facile"],["Faire du yoga","Actions","Facile"],["Construire un château de sable","Actions","Facile"],
  ["Panne d'électricité","Situations","Facile"],["Perdre son téléphone","Situations","Facile"],["Être pris dans un ascenseur","Situations","Moyen"],
  ["Un rendez-vous chez le dentiste","Situations","Facile"],["Un départ en vacances","Situations","Facile"],["Une chasse au trésor","Situations","Facile"],
  ["Un dégât d'eau","Situations","Moyen"],["Un repas qui brûle","Situations","Facile"],["Rater le dernier autobus","Situations","Moyen"],
  ["Se faire surprendre par la pluie","Situations","Facile"],["Nostalgie","Concepts abstraits","Moyen"],["Curiosité","Concepts abstraits","Facile"],
  ["Fierté","Concepts abstraits","Facile"],["Panique","Concepts abstraits","Facile"],["Confusion","Concepts abstraits","Facile"],
  ["La chance","Concepts abstraits","Facile"],["La tentation","Concepts abstraits","Moyen"],["L'impatience","Concepts abstraits","Moyen"],
  ["La générosité","Concepts abstraits","Moyen"],["Le travail d'équipe","Concepts abstraits","Moyen"],
  ["Père Noël","Noël","Facile"],["Renne au nez rouge","Noël","Facile"],["Couronne de Noël","Noël","Facile"],
  ["Calendrier de l'Avent","Noël","Facile"],["Réveillon de Noël","Noël","Facile"],["Échange de cadeaux","Noël","Facile"],
  ["Cheminée","Noël","Facile"],["Lait et biscuits pour le Père Noël","Noël","Facile"],["Lutin farceur","Noël","Facile"],
  ["Boule de Noël","Noël","Facile"],["Étoile au sommet du sapin","Noël","Facile"],["Guirlande lumineuse","Noël","Facile"],
  ["Guirlande de popcorn","Noël","Moyen"],["Casse-noisette","Noël","Moyen"],["Maison en pain d'épices","Noël","Moyen"],
  ["Bonhomme en pain d'épices","Noël","Facile"],["Bataille de boules de neige","Noël","Facile"],["Flocon de neige","Noël","Facile"],
  ["Boîte de chocolats","Noël","Facile"],["Poinsettia","Noël","Moyen"],["Crèche de Noël","Noël","Moyen"],
  ["Chandail laid de Noël","Noël","Facile"],["Lettre au Père Noël","Noël","Facile"],["Bûche de Noël","Noël","Facile"],
  ["Tourtière du réveillon","Noël","Moyen"],["Bas de Noël accroché à la cheminée","Noël","Facile"],["Père Noël coincé dans une cheminée","Noël","Difficile"],
  ["Déballer un cadeau trop tôt","Noël","Moyen"],["Déneiger l'entrée le matin de Noël","Noël","Moyen"]
].map(([word,category,difficulty], index) => ({
  id: "pictionary-extra-" + (index+1),
  word,
  category,
  difficulty: difficulty as PictionaryDifficulty
}));

const FAKE_ARTIST_CATEGORIES = ["Objets","Animaux","Noël","Personnages et célébrités","Lieux","Concepts"];
const FAKE_ARTIST_PROMPTS: FakePrompt[] = [
  ...["Grille-pain","Toilette","Aspirateur","Trottinette","Parapluie","Machine à laver","Caddie","Baignoire"].map(word=>({word,category:"Objets"})),
  ...["Flamant rose","Paresseux","Autruche","Castor","Hérisson","Chauve-souris","Pieuvre","Dinde"].map(word=>({word,category:"Animaux"})),
  ...["Renne","Bonhomme de neige","Traîneau","Guirlande","Cadeau","Bas de Noël","Sapin","Lutin"].map(word=>({word,category:"Noël"})),
  ...["Shrek","Harry Potter","Homer Simpson","Spider-Man","Barbie","Mickey Mouse","Le Grinch","Mario"].map(word=>({word,category:"Personnages et célébrités"})),
  ...["Costco","Tour Eiffel","Disneyland","Plage","Hôpital","Station-service","Aéroport","Chalet"].map(word=>({word,category:"Lieux"})),
  ...["Retraite","Vacances","Mariage","Embouteillage","Camping","Réveil difficile","Party de Noël","Premier rendez-vous"].map(word=>({word,category:"Concepts"}))
];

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
    };
  }).filter((word) => word.name.length > 0);
}

function wordsToCsv(words: Word[]): string {
  const escape = (value: string) => `"${value.replace(/"/g, '""')}"`;
  return [
    ["id", "name", "type", "difficulty"].join(","),
    ...words.map((word) => [word.id, word.name, word.type, word.difficulty].map(escape).join(",")),
  ].join("\n") + "\n";
}

const shuffle = <T,>(arr:T[]):T[] => {
  const shuffled=[...arr];
  for(let i=shuffled.length-1;i>0;i--){
    const j=Math.floor(Math.random()*(i+1));
    [shuffled[i],shuffled[j]]=[shuffled[j],shuffled[i]];
  }
  return shuffled;
};


export default function Home() {
  const [words,setWords] = useState<Word[]>([]);
  const [wordsReady,setWordsReady] = useState(false);
  const [settingsReady,setSettingsReady] = useState(false);
  const [settings,setSettings] = useState<Settings>({teamA:"Équipe A",teamB:"Équipe B",seconds:90,maxPasses:null});
  const [tab,setTab] = useState<"jeu"|"banque"|"pictionary"|"fakeartist"|"fruits">("jeu");
  const [pictionaryWords,setPictionaryWords] = useState<PictionaryWord[]>([...INITIAL_PICTIONARY_WORDS, ...EXTRA_PICTIONARY_WORDS]);
  const [pictionaryReady,setPictionaryReady] = useState(false);
  const [pictionaryCategories,setPictionaryCategories] = useState<string[]>(PICTIONARY_CATEGORIES);
  const [pictionaryDifficulty,setPictionaryDifficulty] = useState("Toutes");
  const [pictionaryCurrent,setPictionaryCurrent] = useState<PictionaryWord|null>(null);
  const [pictionaryUsed,setPictionaryUsed] = useState<string[]>([]);
  const [pictionaryNewWord,setPictionaryNewWord] = useState("");
  const [pictionaryNewCategory,setPictionaryNewCategory] = useState("Objets");
  const [pictionaryNewDifficulty,setPictionaryNewDifficulty] = useState<PictionaryDifficulty>("Facile");
  const [faNames,setFaNames] = useState<string[]>(["Richard","Justine","Anthony","Frederic","Alice","Martine","Jacob","Sylvain"]);
  const [faCategory,setFaCategory] = useState("Au hasard");
  const [faPhase,setFaPhase] = useState<"setup"|"reveal"|"drawing">("setup");
  const [faOrder,setFaOrder] = useState<number[]>([]);
  const [faRevealIndex,setFaRevealIndex] = useState(0);
  const [faCardVisible,setFaCardVisible] = useState(false);
  const [faPrompt,setFaPrompt] = useState<FakePrompt|null>(null);
  const [faFakeIndex,setFaFakeIndex] = useState(-1);
  const [faAnswerVisible,setFaAnswerVisible] = useState(false);
  const [started,setStarted] = useState(false);
  const [gameFinished,setGameFinished] = useState(false);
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
  const [excludeFiction,setExcludeFiction] = useState(false);
  const [roundHistory,setRoundHistory] = useState<RoundHistoryEntry[]>([]);
  const [passCount,setPassCount] = useState(0);
  const interval = useRef<ReturnType<typeof setInterval>|null>(null);
  const audioContextRef = useRef<AudioContext|null>(null);
  const timeoutSoundPlayedRef = useRef(false);
  const swipeStart = useRef<{x:number;y:number}|null>(null);
  const swipeCardRef = useRef<HTMLDivElement|null>(null);
  const [swipeOffset,setSwipeOffset] = useState(0);
  const [swipeOutcome,setSwipeOutcome] = useState<"success"|"skip"|null>(null);

  useEffect(() => {
    let loadedWords = [...INITIAL_PICTIONARY_WORDS, ...EXTRA_PICTIONARY_WORDS];
    try {
      const savedPictionary = localStorage.getItem(PICTIONARY_STORAGE);
      if (savedPictionary) {
        const parsed = JSON.parse(savedPictionary);
        if (Array.isArray(parsed)) {
          const expanded = localStorage.getItem(PICTIONARY_EXPANSION_KEY) === "1";
          loadedWords = expanded
            ? parsed
            : [...parsed, ...EXTRA_PICTIONARY_WORDS.filter(extra => !parsed.some((saved: PictionaryWord) => saved.id === extra.id))];
        }
      }
      localStorage.setItem(PICTIONARY_EXPANSION_KEY, "1");
    } catch { /* Keep the built-in word bank if local data is invalid. */ }
    setPictionaryWords(loadedWords);
    setPictionaryReady(true);
  }, []);
  useEffect(() => {
    if (pictionaryReady) localStorage.setItem(PICTIONARY_STORAGE, JSON.stringify(pictionaryWords));
  }, [pictionaryWords,pictionaryReady]);
  useEffect(() => {
    const savedSettings = localStorage.getItem(STORAGE_SETTINGS);
    if (savedSettings) {
      try {
        const parsed = JSON.parse(savedSettings) as Partial<Settings>;
        setSettings({
          teamA: parsed.teamA ?? "Équipe A",
          teamB: parsed.teamB ?? "Équipe B",
          seconds: parsed.seconds ?? 90,
          maxPasses: parsed.maxPasses ?? null,
        });
      } catch { /* Ignore invalid local settings. */ }
    }
    setSettingsReady(true);

    const loadWords = async () => {
      const savedWords = localStorage.getItem(STORAGE_WORDS);
      if (savedWords) {
        try {
          const parsed = JSON.parse(savedWords);
          if (Array.isArray(parsed)) {
            let nextWords = parsed as Word[];
            if (localStorage.getItem(STORAGE_WORDS_EXPANSION_KEY) !== "1") {
              try {
                const published = await loadPublishedWords();
                const additions = published.filter(word => {
                  const number = Number(word.id.replace("lieu-", ""));
                  return number >= 148 && number <= 205 && !nextWords.some((saved: Word) => saved.id === word.id);
                });
                nextWords = [...nextWords, ...additions];
                localStorage.setItem(STORAGE_WORDS_EXPANSION_KEY, "1");
              } catch {
                // Retry the one-time migration on the next visit if GitHub is unavailable.
              }
            }
            if (localStorage.getItem(STORAGE_WORDS_EXPANSION_V3_KEY) !== "1") {
              try {
                const published = await loadPublishedWords();
                const additions = published.filter(word => {
                  const number = Number(word.id.replace("lieu-", ""));
                  return number >= 206 && number <= 317 && !nextWords.some((saved: Word) => saved.id === word.id);
                });
                nextWords = [...nextWords, ...additions];
                localStorage.setItem(STORAGE_WORDS_EXPANSION_V3_KEY, "1");
              } catch {
                // Retry this expansion on the next visit if GitHub is unavailable.
              }
            }
            if (localStorage.getItem(STORAGE_WORDS_EXPANSION_V4_KEY) !== "1") {
              try {
                const published = await loadPublishedWords();
                const additions = published.filter(word => {
                  const number = Number(word.id.replace("lieu-", ""));
                  return number >= 318 && number <= 407 && !nextWords.some((saved: Word) => saved.id === word.id);
                });
                nextWords = [...nextWords, ...additions];
                localStorage.setItem(STORAGE_WORDS_EXPANSION_V4_KEY, "1");
              } catch {
                // Retry this expansion on the next visit if GitHub is unavailable.
              }
            }
            setWords(nextWords);
            setWordsReady(true);
            return;
          }
        } catch { /* Fall through to the published CSV. */ }
      }
      try {
        const published = await loadPublishedWords();
        setWords(published);
        localStorage.setItem(STORAGE_WORDS_EXPANSION_KEY, "1");
        localStorage.setItem(STORAGE_WORDS_EXPANSION_V3_KEY, "1");
        localStorage.setItem(STORAGE_WORDS_EXPANSION_V4_KEY, "1");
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
  const prepareTimerAudio = () => {
    try {
      if (!audioContextRef.current) audioContextRef.current = new AudioContext();
      if (audioContextRef.current.state === "suspended") void audioContextRef.current.resume().catch(() => {});
    } catch {
      // The game still works if this browser does not support Web Audio.
    }
  };
  const playTimerEndSound = () => {
    const audio = audioContextRef.current;
    if (!audio) return;
    try {
      if (audio.state === "suspended") void audio.resume().catch(() => {});
      const startAt = audio.currentTime;
      [0, 0.22, 0.44].forEach((offset, index) => {
        const oscillator = audio.createOscillator();
        const gain = audio.createGain();
        oscillator.type = "square";
        oscillator.frequency.setValueAtTime(index === 2 ? 660 : 880, startAt + offset);
        gain.gain.setValueAtTime(0.0001, startAt + offset);
        gain.gain.exponentialRampToValueAtTime(0.13, startAt + offset + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, startAt + offset + 0.17);
        oscillator.connect(gain);
        gain.connect(audio.destination);
        oscillator.start(startAt + offset);
        oscillator.stop(startAt + offset + 0.18);
      });
    } catch {
      // Audio is best-effort; the visual timeout state always remains available.
    }
  };
  useEffect(() => {
    if (running && remaining > 0 && !gameFinished) {
      interval.current = setInterval(() => setRemaining(value => Math.max(0, value - 1)), 1000);
      return () => { if (interval.current) clearInterval(interval.current); };
    }
    if (remaining === 0 && started && !gameFinished) {
      setRunning(false);
      if (!timeoutSoundPlayedRef.current) {
        timeoutSoundPlayedRef.current = true;
        playTimerEndSound();
      }
    }
    return () => { if (interval.current) clearInterval(interval.current); };
  }, [running, remaining, started, gameFinished]);
  const current=roundWords[index];
  const timerHours = Math.floor(remaining / 3600);
  const minutes = String(Math.floor((remaining % 3600) / 60)).padStart(2,"0");
  const seconds = String(remaining % 60).padStart(2,"0");
  const timerDisplay = timerHours > 0 ? `${String(timerHours).padStart(2,"0")}:${minutes}:${seconds}` : `${minutes}:${seconds}`;
  const durationHours = Math.floor(settings.seconds / 3600);
  const durationMinutes = Math.floor((settings.seconds % 3600) / 60);
  const durationSeconds = settings.seconds % 60;
  const updateDurationPart = (part:"hours"|"minutes"|"seconds", rawValue:string) => {
    const parsed = rawValue === "" ? 0 : Number.parseInt(rawValue,10);
    const safeValue = Number.isFinite(parsed) ? Math.max(0,Math.min(part==="hours"?23:59,parsed)) : 0;
    setSettings(current => {
      const hours = part==="hours" ? safeValue : Math.floor(current.seconds/3600);
      const mins = part==="minutes" ? safeValue : Math.floor((current.seconds%3600)/60);
      const secs = part==="seconds" ? safeValue : current.seconds%60;
      return {...current,seconds:hours*3600+mins*60+secs};
    });
  };
  const handleCardPointerDown = (event:React.PointerEvent<HTMLDivElement>) => {
    if(!running||remaining<=0||swipeOutcome)return;
    if(event.pointerType==="mouse"&&event.button!==0)return;
    swipeStart.current={x:event.clientX,y:event.clientY};
    event.currentTarget.setPointerCapture(event.pointerId);
  };
  const handleCardPointerMove = (event:React.PointerEvent<HTMLDivElement>) => {
    const start=swipeStart.current;
    if(!start||swipeOutcome||!running||remaining<=0)return;
    const deltaX=event.clientX-start.x;
    const deltaY=event.clientY-start.y;
    if(Math.abs(deltaX)>Math.abs(deltaY)*1.1&&Math.abs(deltaX)>7){
      setSwipeOffset(deltaX);
    }
  };
  const handleCardPointerUp = (event:React.PointerEvent<HTMLDivElement>) => {
    const start=swipeStart.current;
    swipeStart.current=null;
    if(!start)return;
    if(!running||remaining<=0){
      setSwipeOffset(0);
      return;
    }
    const deltaX=event.clientX-start.x;
    const deltaY=event.clientY-start.y;
    if(Math.abs(deltaX)<85||Math.abs(deltaX)<Math.abs(deltaY)*1.2){
      setSwipeOffset(0);
      return;
    }
    const outcome=deltaX<0?"success":"skip";
    if(outcome==="skip"&&settings.maxPasses!==null&&passCount>=settings.maxPasses){
      setSwipeOffset(0);
      return;
    }
    setSwipeOutcome(outcome);
    setSwipeOffset((deltaX<0?-1:1)*Math.max(window.innerWidth,window.innerHeight));
  };
  const handleCardPointerCancel = () => {
    swipeStart.current=null;
    setSwipeOffset(0);
  };
  const handleCardTransitionEnd = (event:React.TransitionEvent<HTMLDivElement>) => {
    if(event.target!==event.currentTarget||event.propertyName!=="transform"||!swipeOutcome)return;
    const result=swipeOutcome;
    setSwipeOutcome(null);
    setSwipeOffset(0);
    nextCard(result);
  };
  const filteredWords=useMemo(()=>words.filter(w=>(filterType==="Tous"||w.type===filterType)&&(filterDifficulty==="Toutes"||w.difficulty===filterDifficulty)),[words,filterType,filterDifficulty]);
  const filteredPictionaryWords=useMemo(()=>pictionaryWords.filter(w=>pictionaryCategories.includes(w.category)&&(pictionaryDifficulty==="Toutes"||w.difficulty===pictionaryDifficulty)),[pictionaryWords,pictionaryCategories,pictionaryDifficulty]);
  const faCurrentPlayer = faOrder.length ? faNames[faOrder[faRevealIndex]] : "";
  const startGame=()=>{
    const pool=shuffle(words.filter(w=>!excludeFiction||w.type!=="Lieu fictif"));
    if(pool.length===0)return;
    prepareTimerAudio();
    timeoutSoundPlayedRef.current=false;
    setRoundWords(pool);
    setIndex(0);
    setGameFinished(false);
    setScores([0,0]);
    setTurn(0);
    setRemaining(settings.seconds);
    setRoundHistory([]);
    setPassCount(0);
    setStarted(true);
    setRunning(true);
  };
  const nextCard=(result:"success"|"skip")=>{
    if(!started||!running||remaining<=0||!current)return;
    if(result==="skip"&&settings.maxPasses!==null&&passCount>=settings.maxPasses)return;
    if(result==="success")setScores(s=>s.map((v,i)=>i===turn?v+1:v));
    else setPassCount(count=>count+1);
    setRoundHistory(history=>[...history,{name:current.name,result}]);
    if(index+1>=roundWords.length){
      setRunning(false);
      setGameFinished(true);
      swipeStart.current=null;
      setSwipeOffset(0);
      setSwipeOutcome(null);
    } else {
      setIndex(i=>i+1);
    }
  };
  const startNextTurn=()=>{
    if(remaining>0)return;
    swipeStart.current=null;
    setSwipeOffset(0);
    setSwipeOutcome(null);
    timeoutSoundPlayedRef.current=false;
    setTurn(t=>1-t);
    setRemaining(settings.seconds);
    setRoundHistory([]);
    setPassCount(0);
    setRunning(true);
  };
  const reset=()=>{
    swipeStart.current=null;
    setSwipeOffset(0);
    setSwipeOutcome(null);
    setStarted(false);
    setGameFinished(false);
    setRunning(false);
    setScores([0,0]);
    setIndex(0);
    setRoundWords([]);
    setRoundHistory([]);
    setPassCount(0);
    setRemaining(settings.seconds);
    timeoutSoundPlayedRef.current=false;
  };
  const addWord=()=>{const name=newName.trim();if(!name)return;if(words.some(w=>w.id!==editingId&&w.name.toLocaleLowerCase()===name.toLocaleLowerCase())){alert("Ce mot est déjà dans la banque.");return}if(editingId){setWords(w=>w.map(item=>item.id===editingId?{...item,name,type:newType,difficulty:newDifficulty}:item));setEditingId(null)}else{setWords(w=>[{id:crypto.randomUUID(),name,type:newType,difficulty:newDifficulty},...w])}setNewName("")};
  const editWord=(word:Word)=>{setEditingId(word.id);setNewName(word.name);setNewType(word.type);setNewDifficulty(word.difficulty)};
  const cancelEdit=()=>{setEditingId(null);setNewName("");setNewType("Ville / village");setNewDifficulty("Moyen")};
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
  const togglePictionaryCategory=(category:string)=>{
    setPictionaryCategories(current=>current.includes(category)?current.filter(item=>item!==category):[...current,category]);
    setPictionaryCurrent(null);
    setPictionaryUsed([]);
  };
  const selectAllPictionaryCategories=()=>{
    setPictionaryCategories([...PICTIONARY_CATEGORIES]);
    setPictionaryCurrent(null);
    setPictionaryUsed([]);
  };
  const drawPictionaryWord=()=>{
    const available=filteredPictionaryWords.filter(w=>!pictionaryUsed.includes(w.id));
    const pool=available.length?available:filteredPictionaryWords;
    if(!pool.length)return;
    const chosen=pool[Math.floor(Math.random()*pool.length)];
    setPictionaryCurrent(chosen);
    setPictionaryUsed(available.length?[...pictionaryUsed,chosen.id]:[chosen.id]);
  };
  const addPictionaryWord=()=>{
    const word=pictionaryNewWord.trim();
    if(!word)return;
    if(pictionaryWords.some(w=>w.word.toLocaleLowerCase()===word.toLocaleLowerCase())){alert("Ce mot est déjà dans la banque Pictionary.");return;}
    setPictionaryWords(w=>[{id:crypto.randomUUID(),word,category:pictionaryNewCategory,difficulty:pictionaryNewDifficulty},...w]);
    setPictionaryNewWord("");
  };
  const removePictionaryWord=(id:string)=>{if(confirm("Retirer ce mot de la banque Pictionary?")){setPictionaryWords(w=>w.filter(x=>x.id!==id));if(pictionaryCurrent?.id===id)setPictionaryCurrent(null);}};
  const changeFaPlayerCount=(count:number)=>setFaNames(current=>Array.from({length:count},(_,i)=>current[i]??`Joueur ${i+1}`));
  const startFakeArtist=()=>{
    const names=faNames.map((n,i)=>n.trim()||`Joueur ${i+1}`);
    if(names.length<3){alert("Il faut au moins 3 artistes.");return;}
    const promptPool=faCategory==="Au hasard"?FAKE_ARTIST_PROMPTS:FAKE_ARTIST_PROMPTS.filter(p=>p.category===faCategory);
    const prompt=promptPool[Math.floor(Math.random()*promptPool.length)];
    setFaNames(names);
    setFaPrompt(prompt);
    setFaFakeIndex(Math.floor(Math.random()*names.length));
    setFaOrder(shuffle(names.map((_,i)=>i)));
    setFaRevealIndex(0);
    setFaCardVisible(false);
    setFaAnswerVisible(false);
    setFaPhase("reveal");
  };
  const restartFakeArtistReveal=()=>{
    if(!faPrompt)return;
    if(!confirm("Recommencer toute la distribution avec un nouveau mot et de nouveaux rôles? Les cartes déjà vues ne seront plus valides."))return;
    const promptPool=faCategory==="Au hasard"?FAKE_ARTIST_PROMPTS:FAKE_ARTIST_PROMPTS.filter(p=>p.category===faCategory);
    const alternatives=promptPool.filter(p=>p.word!==faPrompt.word);
    const pool=alternatives.length?alternatives:promptPool;
    const prompt=pool[Math.floor(Math.random()*pool.length)];
    setFaPrompt(prompt);
    setFaFakeIndex(Math.floor(Math.random()*faNames.length));
    setFaOrder(shuffle(faNames.map((_,i)=>i)));
    setFaRevealIndex(0);
    setFaCardVisible(false);
    setFaAnswerVisible(false);
    setFaPhase("reveal");
  };
  const hideAndNextFaCard=()=>{
    setFaCardVisible(false);
    if(faRevealIndex+1>=faOrder.length){setFaPhase("drawing");}
    else setFaRevealIndex(i=>i+1);
  };
  const resetFakeArtist=()=>{setFaPhase("setup");setFaCardVisible(false);setFaAnswerVisible(false);setFaPrompt(null);setFaOrder([]);setFaRevealIndex(0);};
  return <main className="shell">
    <header className="topbar"><div className="brand">OÙ EST-CE QU’ON <span>S’EN VA ?</span></div><div className="pill">JEU D’AMBIANCE · BÊTA</div></header>
    <div className="hero"><div className="eyebrow">Décris. Fais deviner. Avance.</div><h1>Où est-ce qu’on<br/><em>s’en va ?</em></h1><p>Fais deviner le lieu à ton équipe sans jamais dire son nom. Pas de mime, juste tes mots, ton imagination et un peu de stratégie.</p></div>
    <div className="tabs"><button className={tab==="jeu"?"tab active":"tab"} onClick={()=>setTab("jeu")}>🎲 Jouer</button><button className={tab==="banque"?"tab active":"tab"} onClick={()=>setTab("banque")}>📚 Lieux</button><button className={tab==="pictionary"?"tab active":"tab"} onClick={()=>setTab("pictionary")}>✏️ Pictionary</button><button className={tab==="fakeartist"?"tab active":"tab"} onClick={()=>setTab("fakeartist")}>🕵️ Fake Artist</button><button className={tab==="fruits"?"tab active":"tab"} onClick={()=>setTab("fruits")}>🥕 Fruits & légumes</button></div>
    {tab==="jeu"&&!started&&<><section className="panel">
      <h2>Préparez la partie</h2>
      <div className="grid2">
        <div className="field"><label>ÉQUIPE 1</label><input value={settings.teamA} onChange={e=>setSettings(s=>({...s,teamA:e.target.value}))}/></div>
        <div className="field"><label>ÉQUIPE 2</label><input value={settings.teamB} onChange={e=>setSettings(s=>({...s,teamB:e.target.value}))}/></div>
      </div>
      <div className="field">
        <label>DURÉE D’UN TOUR</label>
        <div className="duration-picker" aria-label="Durée du tour en heures, minutes et secondes">
          <label className="duration-unit"><input type="number" inputMode="numeric" min="0" max="23" step="1" value={durationHours} onChange={e=>updateDurationPart("hours",e.target.value)} aria-label="Heures"/><span>HEURES</span></label>
          <span className="duration-separator">:</span>
          <label className="duration-unit"><input type="number" inputMode="numeric" min="0" max="59" step="1" value={durationMinutes} onChange={e=>updateDurationPart("minutes",e.target.value)} aria-label="Minutes"/><span>MINUTES</span></label>
          <span className="duration-separator">:</span>
          <label className="duration-unit"><input type="number" inputMode="numeric" min="0" max="59" step="1" value={durationSeconds} onChange={e=>updateDurationPart("seconds",e.target.value)} aria-label="Secondes"/><span>SECONDES</span></label>
        </div>
        <p className="hint">Choisis librement les heures, minutes et secondes. Maximum : 23 h 59 min 59 s.</p>
      </div>
      <div className="field"><label>MAXIMUM DE « PASSER » PAR ÉQUIPE / TOUR</label><select value={settings.maxPasses===null?"unlimited":String(settings.maxPasses)} onChange={e=>setSettings(s=>({...s,maxPasses:e.target.value==="unlimited"?null:Number(e.target.value)}))}>
        <option value="unlimited">Illimité (par défaut)</option><option value="0">0 passe</option><option value="1">1 passe</option><option value="2">2 passes</option><option value="3">3 passes</option><option value="4">4 passes</option><option value="5">5 passes</option>
      </select><p className="hint">La limite est remise à zéro au début du tour de chaque équipe.</p></div>
      <div className="field"><label>BANQUE DE MOTS</label><label style={{display:"flex",gap:9,alignItems:"center",fontSize:13,color:"var(--ink)"}}><input type="checkbox" checked={excludeFiction} onChange={e=>setExcludeFiction(e.target.checked)} style={{width:18}}/> Exclure les lieux fictifs</label></div>
      <div className="notice">{wordsReady ? `${words.length} lieux dans la banque.` : "Chargement de la banque…"} Les lieux sont mélangés aléatoirement à chaque nouvelle partie et chacun apparaît une seule fois. La partie se termine quand toute la banque a été jouée. Le chrono démarre automatiquement au lancement et à chaque nouveau tour.</div>
      <button className="btn primary wide" onClick={startGame} disabled={!wordsReady || words.length === 0 || settings.seconds<=0}>Lancer la partie →</button>
    </section></>}
    {tab==="jeu"&&started&&gameFinished&&<>
      <section className="panel game-finished-panel">
        <div className="game-finished-icon">🏁</div>
        <div className="small-label">PARTIE TERMINÉE</div>
        <h2>Tous les lieux ont été utilisés !</h2>
        <p className="game-finished-count">{roundWords.length} lieux ont été joués. Aucun lieu ne reviendra dans cette partie.</p>
        <div className="game-final-scores">
          <div><small>{settings.teamA}</small><strong>{scores[0]}</strong></div>
          <div><small>{settings.teamB}</small><strong>{scores[1]}</strong></div>
        </div>
        <div className="game-winner">
          {scores[0]===scores[1]?"Égalité !":`Victoire de ${scores[0]>scores[1]?settings.teamA:settings.teamB} !`}
        </div>
        <button className="btn primary wide" onClick={reset}>Préparer une nouvelle partie →</button>
      </section>
    </>}
    {tab==="jeu"&&started&&!gameFinished&&<>
      <div className="scoreboard">{[settings.teamA,settings.teamB].map((team,i)=><div className={turn===i?"score current":"score"} key={i}><small>{team}</small><strong>{scores[i]}</strong></div>)}</div>
      <section className="panel">
        <div className="gamehead"><div><div className="small-label">AU TOUR DE</div><strong>{turn===0?settings.teamA:settings.teamB}</strong></div><div className="small-label">ÉQUIPE {turn+1}</div></div>
        <div className="game-timer-panel">
          <div className={remaining<=10?"game-timer urgent":"game-timer"}>{timerDisplay}</div>
          <div className="timer-label">{remaining===0?"TEMPS ÉCOULÉ":running?"TEMPS RESTANT":"CHRONO EN PAUSE"}</div>
          <div className="timer-actions">
            <button className="timer-control" onClick={()=>setRunning(value=>!value)} disabled={remaining===0}>{running?"⏸ Pause":"▶ Reprendre"}</button>
            <button className="timer-control" onClick={()=>{if(remaining>0)setRemaining(settings.seconds)}} disabled={remaining===0}>↺ Réinitialiser</button>
          </div>
        </div>
        <div className="progress"><div style={{width:(remaining/settings.seconds*100)+"%"}}/></div>
        <div className="wordcard-viewport">
        <div
          ref={swipeCardRef}
          className="wordcard swipeable-wordcard"
          onPointerDown={handleCardPointerDown}
          onPointerMove={handleCardPointerMove}
          onPointerUp={handleCardPointerUp}
          onPointerCancel={handleCardPointerCancel}
          onTransitionEnd={handleCardTransitionEnd}
          style={{
            touchAction:"none",
            overscrollBehaviorX:"none",
            transform:`translate3d(${swipeOffset}px,0,0) rotate(${swipeOffset*0.035}deg) scale(${swipeOutcome?0.94:1})`,
            opacity:swipeOutcome?0.15:1,
            transition:swipeOutcome
              ?"transform 230ms cubic-bezier(.2,.8,.2,1), opacity 230ms ease"
              :swipeOffset===0
                ?"transform 190ms cubic-bezier(.2,.8,.2,1), opacity 190ms ease"
                :"none",
            boxShadow:Math.abs(swipeOffset)>8?"0 20px 40px rgba(22,48,32,.24)":undefined
          }}
          aria-label="Carte de mot. Glisse vers la gauche pour une bonne réponse ou vers la droite pour passer."
        >
          <div className="category">{current?.type} · {current?.difficulty}</div>
          <h2>{current?.name??"Fin de la pile"}</h2>
          <p>Fais deviner sans dire le nom, sans épeler et sans donner le nombre de syllabes.</p>
          <div className="swipe-stamp swipe-stamp-success" style={{opacity:swipeOffset<0?Math.min(1,Math.abs(swipeOffset)/105):0}}>✓ BONNE RÉPONSE</div>
          <div className="swipe-stamp swipe-stamp-skip" style={{opacity:swipeOffset>0?Math.min(1,swipeOffset/105):0}}>{settings.maxPasses!==null&&passCount>=settings.maxPasses?"PASSES ÉPUISÉS":"PASSER →"}</div>
        </div>
        </div>
        {remaining>0&&<p className="swipe-hint">← Glisser à gauche : <strong>Bonne réponse</strong> <span>·</span> Glisser à droite : <strong>Passer</strong> →</p>}
        {remaining>0&&<>
          <div className="btnrow" style={{marginTop:10}}>
            <button className="btn accent" style={{flex:1}} onClick={()=>nextCard("success")} disabled={!running}>✓ Bonne réponse</button>
            <button className="btn danger" style={{flex:1}} onClick={()=>nextCard("skip")} disabled={!running||(settings.maxPasses!==null&&passCount>=settings.maxPasses)}>Passer {settings.maxPasses===null?"":`· ${passCount}/${settings.maxPasses}`}</button>
          </div>
          <div className="pass-counter">{settings.maxPasses===null?`Passes utilisés : ${passCount} · illimité`:`Passes utilisés : ${passCount} / ${settings.maxPasses}`}</div>
          {!running&&<p className="hint timer-paused-note">Le chrono est en pause. Reprends-le pour continuer à compter des points.</p>}
        </>}
        {remaining===0&&<>
          <div className="time-up-banner"><strong>⏰ TEMPS ÉCOULÉ !</strong><p>La manche de {turn===0?settings.teamA:settings.teamB} est terminée. Aucun autre point ne peut être ajouté.</p></div>
          <div className="round-history">
            <div className="sectionhead"><h3>Historique de la manche</h3><span className="count">{roundHistory.length} mot{roundHistory.length>1?"s":""}</span></div>
            {roundHistory.length>0?<ul>{roundHistory.map((entry,i)=><li className="round-history-row" key={i}><span>{entry.name}</span><strong className={entry.result==="success"?"history-success":"history-skip"}>{entry.result==="success"?"✓ Réussi":"✕ Passé"}</strong></li>)}</ul>:<p className="hint">Aucun mot n’a été marqué pendant cette manche.</p>}
            {current&&<div className="round-history-row history-unfinished"><span>{current.name}</span><strong>Non terminé</strong></div>}
          </div>
          <button className="btn primary wide next-round-button" onClick={startNextTurn}>Commencer la prochaine manche →</button>
        </>}
        <button className="btn secondary wide" style={{marginTop:12}} onClick={reset}>Terminer la partie</button>
      </section>
    </>}
    {tab==="banque"&&<section className="panel"><div className="sectionhead"><h2>Ta banque de lieux</h2><span className="count">{words.length} entrées</span></div><p className="hint">Ajoute, classe et retire les lieux directement ici. Le fichier officiel est <code>public/lieux.csv</code> dans <a href="https://github.com/peppa27/ou-est-ce-quon-sen-va/blob/main/public/lieux.csv" target="_blank" rel="noreferrer">GitHub</a>. Les changements faits ici restent sur cet appareil jusqu’à leur exportation.</p><div className="field"><label>NOUVEAU LIEU</label><input placeholder="Ex. : Cabane à sucre…" value={newName} onChange={e=>setNewName(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addWord()}/></div><div className="grid2"><div className="field"><label>TYPE</label><select value={newType} onChange={e=>setNewType(e.target.value as PlaceType)}>{PLACE_TYPES.map(type=><option key={type}>{type}</option>)}</select></div><div className="field"><label>DIFFICULTÉ</label><select value={newDifficulty} onChange={e=>setNewDifficulty(e.target.value as Difficulty)}><option>Facile</option><option>Moyen</option><option>Difficile</option><option>Expert</option></select></div></div><button className="btn primary wide" onClick={addWord} disabled={!newName.trim()}>{editingId?"Enregistrer la modification":"+ Ajouter à la banque"}</button><div className="btnrow" style={{gap:8,marginTop:12,flexWrap:"wrap"}}>
  <button className="btn secondary" onClick={exportCsv}>↓ Exporter CSV</button>
  <label className="btn secondary" style={{display:"inline-flex",alignItems:"center",justifyContent:"center",cursor:"pointer"}}>
    Importer CSV
    <input type="file" accept=".csv,text/csv" onChange={importCsv} style={{display:"none"}}/>
  </label>
  <button className="btn secondary" onClick={restorePublishedCsv}>Restaurer la version GitHub</button>
</div>
<p className="hint" style={{marginTop:10}}>Pour partager tes changements : exporte le CSV, remplace <strong>public/lieux.csv</strong> dans GitHub, puis clique sur <strong>Restaurer la version GitHub</strong> sur chaque téléphone. Le CSV est lu directement depuis GitHub : aucun redéploiement n’est nécessaire.</p>{editingId&&<button className="btn secondary wide" style={{marginTop:8}} onClick={cancelEdit}>Annuler la modification</button>}<div className="grid2" style={{marginTop:22}}><div className="field"><label>FILTRER PAR TYPE</label><select value={filterType} onChange={e=>setFilterType(e.target.value)}><option>Tous</option>{PLACE_TYPES.map(type=><option key={type}>{type}</option>)}</select></div><div className="field"><label>FILTRER PAR DIFFICULTÉ</label><select value={filterDifficulty} onChange={e=>setFilterDifficulty(e.target.value)}><option>Toutes</option>{DIFFICULTIES.map(difficulty=><option key={difficulty}>{difficulty}</option>)}</select></div></div><div className="wordlist">{filteredWords.map(w=><div className="wordrow" key={w.id}><div><strong>{w.name}</strong><small>{w.type} · {w.difficulty}</small></div><div className="btnrow"><button style={{background:"#edf1ea",color:"var(--ink)"}} onClick={()=>editWord(w)}>Modifier</button><button onClick={()=>removeWord(w.id)}>Retirer</button></div></div>)}</div></section>}

    {tab==="pictionary"&&<section className="panel">
      <div className="sectionhead"><h2>Banque d’idées Pictionary</h2><span className="count">{pictionaryWords.length} mots</span></div>
      <p className="hint">Pioche un mot au hasard, ou explore la banque par catégorie et difficulté. Les mots que tu ajoutes restent enregistrés sur cet appareil.</p>
      <div className="field">
        <label>CATÉGORIES INCLUSES — DÉCOCHE CELLES À EXCLURE</label>
        <div className="pictionary-category-filters">
          {PICTIONARY_CATEGORIES.map(category=><label className="pictionary-category-option" key={category}>
            <input type="checkbox" checked={pictionaryCategories.includes(category)} onChange={()=>togglePictionaryCategory(category)}/>
            <span>{category}</span>
          </label>)}
        </div>
        <div className="btnrow" style={{marginTop:8,alignItems:"center"}}>
          <button className="btn secondary" onClick={selectAllPictionaryCategories}>Tout sélectionner</button>
          <span className="hint">{pictionaryCategories.length} / {PICTIONARY_CATEGORIES.length} catégories incluses</span>
        </div>
      </div>
      <div className="field"><label>DIFFICULTÉ</label><select value={pictionaryDifficulty} onChange={e=>{setPictionaryDifficulty(e.target.value);setPictionaryCurrent(null);setPictionaryUsed([]);}}><option>Toutes</option>{PICTIONARY_DIFFICULTIES.map(d=><option key={d}>{d}</option>)}</select></div>
      <div className="notice">{filteredPictionaryWords.length} idées disponibles avec ces filtres. Les mots tirés ne reviennent pas avant que la pile filtrée soit épuisée.{pictionaryCategories.length===0?" Coche au moins une catégorie pour tirer un mot.":""}</div>
      <div className="wordcard pictionary-card">
        {pictionaryCurrent?<><div className="category">{pictionaryCurrent.category} · {pictionaryCurrent.difficulty}</div><h2>{pictionaryCurrent.word}</h2><p>Fais deviner en dessinant. Aucun mot, lettre ou chiffre.</p></>:<><div className="category">À TOI DE DESSINER</div><h2>Prêt à piger ?</h2><p>Le prochain mot apparaîtra ici.</p></>}
      </div>
      <button className="btn primary wide" onClick={drawPictionaryWord} disabled={!filteredPictionaryWords.length}>🎲 {pictionaryCurrent?"Tirer le prochain mot":"Tirer un mot"}</button>
      <div className="sectionhead" style={{marginTop:24}}><h2>Ajouter une idée</h2></div>
      <div className="field"><label>NOUVEAU MOT OU EXPRESSION</label><input placeholder="Ex. : Rater son autobus…" value={pictionaryNewWord} onChange={e=>setPictionaryNewWord(e.target.value)} onKeyDown={e=>e.key==="Enter"&&addPictionaryWord()}/></div>
      <div className="grid2">
        <div className="field"><label>CATÉGORIE</label><select value={pictionaryNewCategory} onChange={e=>setPictionaryNewCategory(e.target.value)}>{PICTIONARY_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="field"><label>DIFFICULTÉ</label><select value={pictionaryNewDifficulty} onChange={e=>setPictionaryNewDifficulty(e.target.value as PictionaryDifficulty)}>{PICTIONARY_DIFFICULTIES.map(d=><option key={d}>{d}</option>)}</select></div>
      </div>
      <button className="btn secondary wide" onClick={addPictionaryWord} disabled={!pictionaryNewWord.trim()}>+ Ajouter à la banque</button>
      <div className="sectionhead" style={{marginTop:24}}><h2>Liste des idées</h2><span className="count">{filteredPictionaryWords.length} affichées</span></div>
      <div className="wordlist">{filteredPictionaryWords.map(w=><div className="wordrow" key={w.id}><div><strong>{w.word}</strong><small>{w.category} · {w.difficulty}</small></div><button onClick={()=>removePictionaryWord(w.id)}>Retirer</button></div>)}</div>
      <p className="hint" style={{marginTop:12}}>La banque initiale contient des objets, actions, situations et concepts abstraits. Tu peux l’enrichir au fil des soirées.</p>
    </section>}
    {tab==="fruits"&&<FruitsGame />}
    {tab==="fakeartist"&&<section className="panel">
      <div className="sectionhead"><h2>Fake Artist Goes to New York</h2><span className="count">3 à 10 artistes</span></div>
      <p className="hint">Une personne est le faux artiste : elle connaît la catégorie, mais pas le mot. Les autres connaissent le mot secret. L’application distribue les rôles en privé, un joueur à la fois.</p>
      {faPhase==="setup"&&<>
        <div className="notice"><strong>Distribution sans cartes physiques :</strong> le téléphone passe d’une personne à l’autre. Chaque joueur ouvre uniquement sa carte, la mémorise, puis la masque avant de passer le téléphone.</div>
        <div className="field"><label>NOMBRE DE PERSONNES QUI DESSINENT</label><select value={faNames.length} onChange={e=>changeFaPlayerCount(Number(e.target.value))}>{Array.from({length:8},(_,i)=>i+3).map(n=><option key={n} value={n}>{n} artistes</option>)}</select></div>
        <div className="field"><label>CATÉGORIE DU MOT</label><select value={faCategory} onChange={e=>setFaCategory(e.target.value)}><option>Au hasard</option>{FAKE_ARTIST_CATEGORIES.map(c=><option key={c}>{c}</option>)}</select></div>
        <div className="sectionhead" style={{marginTop:18}}><h2>Prénoms des artistes</h2><span className="count">Ordre de révélation aléatoire</span></div>
        <div className="player-grid">{faNames.map((name,i)=><div className="field" key={i}><label>ARTISTE {i+1}</label><input value={name} onChange={e=>setFaNames(current=>current.map((v,j)=>j===i?e.target.value:v))} placeholder={`Joueur ${i+1}`}/></div>)}</div>
        <div className="notice">À 10 personnes au total, vous pouvez désigner 1 animateur qui distribue les cartes et ne dessine pas, puis 9 artistes. Si tout le monde veut dessiner, sélectionnez 10 artistes et passez simplement le téléphone à chacun.</div>
        <button className="btn primary wide" onClick={startFakeArtist}>Préparer une manche et distribuer les rôles →</button>
      </>}
      {faPhase==="reveal"&&faPrompt&&<>
        <div className="reveal-progress"><div className="small-label">DISTRIBUTION DES RÔLES</div><strong>{faRevealIndex+1} / {faOrder.length}</strong><div className="progress"><div style={{width:`${((faRevealIndex+1)/faOrder.length)*100}%`}}/></div></div>
        <button className="btn danger wide" style={{marginBottom:12}} onClick={restartFakeArtistReveal}>↻ Oups, recommencer avec un nouveau mot et redistribuer les rôles</button>
        {!faCardVisible?<div className="private-card">
          <div className="small-label">PASSE LE TÉLÉPHONE À</div><h2>{faCurrentPlayer}</h2>
          <p>Assure-toi que les autres ne regardent pas l’écran. Quand tu es seul à le voir, révèle ta carte.</p>
          <button className="btn primary wide" onClick={()=>setFaCardVisible(true)}>Révéler ma carte</button>
        </div>:<div className={faOrder[faRevealIndex]===faFakeIndex?"private-card fake-card":"private-card artist-card"}>
          {faOrder[faRevealIndex]===faFakeIndex?<><div className="small-label">TON RÔLE SECRET</div><h2>Tu es le faux artiste !</h2><p>Tu connais la catégorie, mais pas le mot. Observe les dessins et essaie de te fondre dans le groupe.</p><div className="secret-category">Catégorie : <strong>{faPrompt.category}</strong></div></>:<><div className="small-label">TON RÔLE SECRET</div><h2>Tu es artiste</h2><div className="secret-word">{faPrompt.word}</div><div className="secret-category">Catégorie : <strong>{faPrompt.category}</strong></div><p>Mémorise le mot. Ne le dis pas et ne laisse personne voir ton écran.</p></>}
          <button className="btn primary wide" onClick={hideAndNextFaCard}>{faRevealIndex+1===faOrder.length?"Masquer ma carte et commencer le dessin":"Masquer ma carte et passer au suivant"}</button>
        </div>}
      </>}
      {faPhase==="drawing"&&faPrompt&&<>
        <div className="notice"><strong>Tout le monde a reçu son rôle.</strong> Le mot secret n’est plus affiché. Annoncez la catégorie à voix haute et commencez à dessiner.</div>
        <div className="wordcard fake-category-card"><div className="category">CATÉGORIE COMMUNE</div><h2>{faPrompt.category}</h2><p>Le faux artiste connaît cette catégorie, mais ignore le mot précis.</p></div>
        <div className="rules-list"><strong>Déroulement suggéré</strong><ol><li>À tour de rôle, chaque artiste trace une seule ligne sur la feuille commune.</li><li>Faites deux tours de table.</li><li>Tout le monde vote pour identifier le faux artiste.</li><li>S’il est démasqué, il a une chance de deviner le mot secret.</li></ol></div>
        {faAnswerVisible&&<div className="answer-reveal"><div className="small-label">RÉSULTAT DE LA MANCHE</div><h2>{faPrompt.word}</h2><p>Le faux artiste était : <strong>{faNames[faFakeIndex]}</strong></p></div>}
        <button className="btn secondary wide" onClick={()=>setFaAnswerVisible(v=>!v)}>{faAnswerVisible?"Masquer le résultat":"Révéler le mot et le faux artiste après le vote"}</button>
        <div className="btnrow" style={{marginTop:10}}><button className="btn primary" style={{flex:1}} onClick={startFakeArtist}>Nouvelle manche</button><button className="btn secondary" style={{flex:1}} onClick={resetFakeArtist}>Modifier les joueurs</button></div>
      </>}
      <p className="hint" style={{marginTop:16}}>Astuce : utilisez une seule feuille ou un tableau et un marqueur. Le téléphone sert uniquement à distribuer les rôles et à garder le mot secret hors de vue pendant le dessin.</p>
    </section>}

    <div className="footer">OÙ EST-CE QU’ON S’EN VA ? · FAIT POUR JOUER ENSEMBLE</div>
  </main>;
}