"use client";

import { useEffect, useMemo, useState } from "react";

type Produce = {
  id: string;
  name: string;
  kind: "Fruit" | "Légume";
  family: string;
};

type Mode = "sacs" | "duel";
type Game = { mode: Mode; items: Produce[]; choices: string[] };

const STORAGE_KEY = "ouest_fruits_bank_v1";
const NO_MATCH = "Aucun de ces choix";

const DEFAULT_BANK: Produce[] = [
  { id: "orange-juice", name: "Orange à jus", kind: "Fruit", family: "Oranges" },
  { id: "orange-blood", name: "Orange sanguine", kind: "Fruit", family: "Oranges" },
  { id: "orange-navel", name: "Orange Navel", kind: "Fruit", family: "Oranges" },
  { id: "mandarin", name: "Mandarine", kind: "Fruit", family: "Agrumes" },
  { id: "clementine", name: "Clémentine", kind: "Fruit", family: "Agrumes" },
  { id: "grapefruit", name: "Pamplemousse", kind: "Fruit", family: "Agrumes" },
  { id: "lemon", name: "Citron", kind: "Fruit", family: "Agrumes" },
  { id: "lime", name: "Lime", kind: "Fruit", family: "Agrumes" },
  { id: "apple-gala", name: "Pomme Gala", kind: "Fruit", family: "Pommes" },
  { id: "apple-honeycrisp", name: "Pomme Honeycrisp", kind: "Fruit", family: "Pommes" },
  { id: "apple-granny", name: "Pomme Granny Smith", kind: "Fruit", family: "Pommes" },
  { id: "pear", name: "Poire Bartlett", kind: "Fruit", family: "Poires" },
  { id: "peach", name: "Pêche", kind: "Fruit", family: "Pêches et prunes" },
  { id: "nectarine", name: "Nectarine", kind: "Fruit", family: "Pêches et prunes" },
  { id: "plum", name: "Prune", kind: "Fruit", family: "Pêches et prunes" },
  { id: "apricot", name: "Abricot", kind: "Fruit", family: "Pêches et prunes" },
  { id: "banana", name: "Banane", kind: "Fruit", family: "Bananes" },
  { id: "plantain", name: "Banane plantain", kind: "Fruit", family: "Bananes" },
  { id: "kiwi", name: "Kiwi", kind: "Fruit", family: "Fruits à peau" },
  { id: "avocado", name: "Avocat", kind: "Fruit", family: "Fruits à peau" },
  { id: "mango", name: "Mangue", kind: "Fruit", family: "Fruits tropicaux" },
  { id: "papaya", name: "Papaye", kind: "Fruit", family: "Fruits tropicaux" },
  { id: "cantaloupe", name: "Cantaloup", kind: "Fruit", family: "Melons" },
  { id: "honeydew", name: "Melon miel", kind: "Fruit", family: "Melons" },
  { id: "zucchini", name: "Courgette verte", kind: "Légume", family: "Cucurbitacées" },
  { id: "yellow-squash", name: "Courge jaune", kind: "Légume", family: "Cucurbitacées" },
  { id: "cucumber", name: "Concombre", kind: "Légume", family: "Cucurbitacées" },
  { id: "eggplant", name: "Aubergine", kind: "Légume", family: "Légumes allongés" },
  { id: "sweet-pepper", name: "Poivron", kind: "Légume", family: "Légumes lisses" },
  { id: "tomato", name: "Tomate", kind: "Légume", family: "Légumes lisses" },
  { id: "potato", name: "Pomme de terre", kind: "Légume", family: "Tubercules" },
  { id: "sweet-potato", name: "Patate douce", kind: "Légume", family: "Tubercules" },
  { id: "yam", name: "Igname", kind: "Légume", family: "Tubercules" },
  { id: "turnip", name: "Navet", kind: "Légume", family: "Racines" },
  { id: "rutabaga", name: "Rutabaga", kind: "Légume", family: "Racines" },
  { id: "radish", name: "Radis", kind: "Légume", family: "Racines" },
  { id: "carrot", name: "Carotte", kind: "Légume", family: "Racines" },
  { id: "parsnip", name: "Panais", kind: "Légume", family: "Racines" },
  { id: "onion", name: "Oignon", kind: "Légume", family: "Bulbes" },
  { id: "fennel", name: "Fenouil", kind: "Légume", family: "Bulbes" },
  { id: "celeriac", name: "Céleri-rave", kind: "Légume", family: "Racines" },
  { id: "red-cabbage", name: "Chou rouge", kind: "Légume", family: "Choux" },
  { id: "green-cabbage", name: "Chou vert", kind: "Légume", family: "Choux" },
  { id: "cauliflower", name: "Chou-fleur", kind: "Légume", family: "Choux" },
  { id: "broccoli", name: "Brocoli", kind: "Légume", family: "Choux" },
];

const shuffle = <T,>(items: T[]): T[] => [...items].sort(() => Math.random() - 0.5);

function buildGame(bank: Produce[], mode: Mode, count: number): Game | null {
  if (bank.length < count) return null;
  const items = shuffle(bank).slice(0, count);
  const correctIds = new Set(items.map((item) => item.id));
  const decoys = items.flatMap((item) =>
    shuffle(bank.filter((candidate) => candidate.family === item.family && !correctIds.has(candidate.id))).slice(0, 2)
  );
  const choices = Array.from(new Set([...items.map((item) => item.name), ...decoys.map((item) => item.name)]));
  return { mode, items, choices: [...shuffle(choices), NO_MATCH] };
}

function scoreAnswers(items: Produce[], answers: Record<string, string>) {
  return items.filter((item) => answers[item.id] === item.name).length;
}

export default function FruitsGame() {
  const [bank, setBank] = useState<Produce[]>(DEFAULT_BANK);
  const [bankReady, setBankReady] = useState(false);
  const [mode, setMode] = useState<Mode>("sacs");
  const [count, setCount] = useState(8);
  const [teamA, setTeamA] = useState("Équipe 1");
  const [teamB, setTeamB] = useState("Équipe 2");
  const [game, setGame] = useState<Game | null>(null);
  const [answersA, setAnswersA] = useState<Record<string, string>>({});
  const [answersB, setAnswersB] = useState<Record<string, string>>({});
  const [revealed, setRevealed] = useState(false);
  const [roundIndex, setRoundIndex] = useState(0);
  const [duelRevealed, setDuelRevealed] = useState(false);
  const [duelFinished, setDuelFinished] = useState(false);
  const [duelScores, setDuelScores] = useState([0, 0]);
  const [newName, setNewName] = useState("");
  const [newKind, setNewKind] = useState<"Fruit" | "Légume">("Fruit");
  const [newFamily, setNewFamily] = useState("");
  const [showBank, setShowBank] = useState(false);
  const [hostKeyVisible, setHostKeyVisible] = useState(false);
  const [showDuelHostItem, setShowDuelHostItem] = useState(false);

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed) && parsed.length) setBank(parsed);
      }
    } catch {
      // Keep the built-in bank if saved data is unreadable.
    }
    setBankReady(true);
  }, []);

  useEffect(() => {
    if (bankReady) localStorage.setItem(STORAGE_KEY, JSON.stringify(bank));
  }, [bank, bankReady]);

  const families = useMemo(
    () => Array.from(new Set(bank.map((item) => item.family))).sort((a, b) => a.localeCompare(b, "fr")),
    [bank]
  );

  const startGame = () => {
    const next = buildGame(bank, mode, count);
    if (!next) {
      alert("Ajoute des fruits ou légumes à la banque avant de commencer.");
      return;
    }
    setGame(next);
    setAnswersA({});
    setAnswersB({});
    setRevealed(false);
    setRoundIndex(0);
    setDuelRevealed(false);
    setDuelFinished(false);
    setDuelScores([0, 0]);
    setHostKeyVisible(false);
    setShowDuelHostItem(false);
  };

  const addProduce = () => {
    const name = newName.trim();
    const family = newFamily.trim();
    if (!name || !family) return;
    if (bank.some((item) => item.name.toLocaleLowerCase() === name.toLocaleLowerCase())) {
      alert("Cet item est déjà dans la banque.");
      return;
    }
    setBank((items) => [...items, {
      id: `produce-${Date.now()}`,
      name,
      kind: newKind,
      family,
    }]);
    setNewName("");
    setNewFamily("");
  };

  const removeProduce = (id: string) => {
    if (confirm("Retirer cet item de la banque ?")) {
      setBank((items) => items.filter((item) => item.id !== id));
    }
  };

  const setTeamAnswer = (team: "A" | "B", itemId: string, value: string) => {
    const setter = team === "A" ? setAnswersA : setAnswersB;
    setter((current) => ({ ...current, [itemId]: value }));
  };

  const bagAvailableChoices = (team: "A" | "B", itemId: string) => {
    const answers = team === "A" ? answersA : answersB;
    const used = new Set(Object.entries(answers).filter(([id, value]) => id !== itemId && value && value !== NO_MATCH).map(([, value]) => value));
    return game?.choices.filter((choice) => choice === NO_MATCH || choice === answers[itemId] || !used.has(choice)) ?? [];
  };

  const revealBagResults = () => setRevealed(true);

  const revealDuelAnswer = () => {
    if (!game || duelRevealed) return;
    const item = game.items[roundIndex];
    setDuelScores((scores) => [
      scores[0] + (answersA[item.id] === item.name ? 1 : 0),
      scores[1] + (answersB[item.id] === item.name ? 1 : 0),
    ]);
    setDuelRevealed(true);
  };

  const nextDuelRound = () => {
    if (!game) return;
    if (roundIndex + 1 >= game.items.length) {
      setDuelFinished(true);
      return;
    }
    setRoundIndex((index) => index + 1);
    setDuelRevealed(false);
    setShowDuelHostItem(false);
    setAnswersA({});
    setAnswersB({});
  };

  const resetGame = () => {
    setGame(null);
    setAnswersA({});
    setAnswersB({});
    setRevealed(false);
    setDuelFinished(false);
    setDuelRevealed(false);
  };

  return (
    <section className="panel fruit-game">
      <div className="fruit-heading">
        <div>
          <div className="small-label">DÉFI À L’AVEUGLE</div>
          <h2>Fruits &amp; légumes</h2>
          <p className="hint">Touchez, comparez vos impressions et trouvez le bon item parmi des choix qui se ressemblent vraiment.</p>
        </div>
        <div className="fruit-mark" aria-hidden="true">🥕</div>
      </div>

      {!game && (
        <>
          <div className="fruit-modes">
            <button className={mode === "sacs" ? "fruit-mode selected" : "fruit-mode"} onClick={() => setMode("sacs")}>
              <strong>🎒 Tournée des sacs</strong>
              <span>Les deux équipes touchent une série de sacs et remplissent leur grille en parallèle.</span>
            </button>
            <button className={mode === "duel" ? "fruit-mode selected" : "fruit-mode"} onClick={() => setMode("duel")}>
              <strong>⚔️ Duel tactile</strong>
              <span>Un joueur de chaque équipe touche le même item à chaque manche.</span>
            </button>
          </div>

          <div className="fruit-setup">
            <div className="fruit-section-title"><h3>Préparer la partie</h3><span className="count">{bank.length} items dans la banque</span></div>
            <div className="grid2">
              <div className="field"><label>ÉQUIPE 1</label><input value={teamA} onChange={(event) => setTeamA(event.target.value)} /></div>
              <div className="field"><label>ÉQUIPE 2</label><input value={teamB} onChange={(event) => setTeamB(event.target.value)} /></div>
            </div>
            <div className="field">
              <label>NOMBRE DE SACS / MANCHES</label>
              <select value={count} onChange={(event) => setCount(Number(event.target.value))}>
                <option value={6}>6 items</option>
                <option value={8}>8 items</option>
                <option value={10}>10 items</option>
              </select>
            </div>
            <div className="fruit-notice">
              <strong>Matériel :</strong> fruits et légumes réels, sacs opaques numérotés (pour le mode sacs), deux bandeaux et cette page pour les grilles de réponses.
              <br />Conseil : commencez avec un seul item par sac. Les duos d’items dans un même sac pourront être une variante avancée.
            </div>
            <button className="btn primary wide" onClick={startGame} disabled={!bankReady || bank.length < count}>Créer une partie et mélanger les réponses →</button>
          </div>

          <div className="fruit-rules">
            <h3>Comment ça fonctionne</h3>
            <p><strong>Tournée des sacs :</strong> prépare les sacs selon le corrigé caché. Les deux équipes passent à chaque sac, sans regarder, puis remplissent chacune leur grille. Une réponse ne peut être utilisée qu’une fois par équipe; « Aucun de ces choix » peut être utilisé plusieurs fois.</p>
            <p><strong>Duel tactile :</strong> les deux représentants touchent le même objet, l’un après l’autre, les yeux bandés. Chacun retourne ensuite à son équipe; les deux équipes choisissent leur réponse avant que l’animateur révèle l’objet.</p>
            <p><strong>Points :</strong> 1 point par bonne identification. Le gagnant est l’équipe qui en identifie le plus.</p>
          </div>
        </>
      )}

      {game?.mode === "sacs" && (
        <>
          <div className="fruit-section-title">
            <div><div className="small-label">TOURNÉE DES SACS</div><h3>Grille de réponses</h3></div>
            <span className="count">{game.items.length} sacs</span>
          </div>
          <div className="fruit-notice"><strong>Animateur :</strong> le corrigé est caché. Utilise le bouton ci-dessous pour voir quel item placer dans chaque sac, puis masque le plan avant de faire circuler les sacs.</div>
          <button className="btn secondary wide" onClick={() => setHostKeyVisible((value) => !value)}>{hostKeyVisible ? "Masquer le plan des sacs" : "Voir le plan des sacs (animateur seulement)"}</button>
          {hostKeyVisible && <div className="fruit-host-key"><strong>Plan de préparation — ne pas montrer aux équipes</strong>{game.items.map((item, index) => <div key={item.id}><span>Sac {index + 1}</span><strong>{item.name}</strong></div>)}</div>}
          <div className="fruit-options"><strong>Banque de réponses et pièges</strong><div className="fruit-chip-list">{game.choices.map((choice) => <span className={choice === NO_MATCH ? "fruit-chip decoy" : "fruit-chip"} key={choice}>{choice}</span>)}</div><small>Les choix sont mélangés. Les variétés proches sont volontairement incluses comme pièges.</small></div>

          <div className="fruit-team-grid">
            {[{ name: teamA, key: "A" as const, answers: answersA }, { name: teamB, key: "B" as const, answers: answersB }].map((team) => (
              <div className="fruit-team-sheet" key={team.key}>
                <h4>{team.name}</h4>
                {game.items.map((item, index) => (
                  <div className="fruit-answer-row" key={item.id}>
                    <label htmlFor={`fruit-${team.key}-${item.id}`}>Sac {index + 1}</label>
                    <select
                      id={`fruit-${team.key}-${item.id}`}
                      value={team.answers[item.id] ?? ""}
                      disabled={revealed}
                      onChange={(event) => setTeamAnswer(team.key, item.id, event.target.value)}
                    >
                      <option value="">Choisir une réponse…</option>
                      {bagAvailableChoices(team.key, item.id).map((choice) => <option key={choice} value={choice}>{choice}</option>)}
                    </select>
                  </div>
                ))}
              </div>
            ))}
          </div>

          {!revealed ? (
            <button className="btn primary wide" onClick={revealBagResults}>Verrouiller les réponses et révéler le corrigé →</button>
          ) : (
            <>
              <div className="fruit-score-grid">
                {[{name:teamA,score:scoreAnswers(game.items,answersA)},{name:teamB,score:scoreAnswers(game.items,answersB)}].map((team) => (
                  <div className="fruit-score" key={team.name}><span>{team.name}</span><strong>{team.score} / {game.items.length}</strong></div>
                ))}
              </div>
              <div className="fruit-answer-key">
                <h4>Corrigé</h4>
                {game.items.map((item,index) => (
                  <div className="fruit-key-row" key={item.id}>
                    <span>Sac {index + 1}</span><strong>{item.name}</strong>
                    <small>{teamA} : {answersA[item.id] === item.name ? "✓" : (answersA[item.id] || "—")} · {teamB} : {answersB[item.id] === item.name ? "✓" : (answersB[item.id] || "—")}</small>
                  </div>
                ))}
              </div>
              <button className="btn primary wide" onClick={resetGame}>Nouvelle partie</button>
            </>
          )}
        </>
      )}

      {game?.mode === "duel" && !duelFinished && (
        <>
          <div className="fruit-section-title">
            <div><div className="small-label">DUEL TACTILE</div><h3>Manche {roundIndex + 1} / {game.items.length}</h3></div>
            <div className="fruit-duel-score">{duelScores[0]} – {duelScores[1]}</div>
          </div>
          <div className="fruit-notice"><strong>Animateur :</strong> utilise le bouton pour voir l’item à préparer, puis masque-le avant que les joueurs touchent l’objet. Les deux joueurs le touchent à tour de rôle sans le voir et retournent à leur équipe pour choisir une réponse.</div>
          <button className="btn secondary wide" onClick={() => setShowDuelHostItem((value) => !value)}>{showDuelHostItem ? "Masquer l’item (animateur)" : "Voir l’item à préparer (animateur seulement)"}</button>
          {showDuelHostItem && <div className="fruit-host-key"><strong>À placer pour cette manche — ne pas montrer aux joueurs</strong><div><span>Manche {roundIndex + 1}</span><strong>{game.items[roundIndex].name}</strong></div></div>}
          <div className="fruit-options"><strong>Choix possibles</strong><div className="fruit-chip-list">{game.choices.map((choice) => <span className={choice === NO_MATCH ? "fruit-chip decoy" : "fruit-chip"} key={choice}>{choice}</span>)}</div></div>
          <div className="fruit-team-grid">
            {[{name:teamA,key:"A" as const,answers:answersA},{name:teamB,key:"B" as const,answers:answersB}].map((team) => (
              <div className="fruit-team-sheet" key={team.key}>
                <h4>{team.name}</h4>
                <label className="small-label" htmlFor={`duel-${team.key}`}>VOTRE RÉPONSE</label>
                <select id={`duel-${team.key}`} value={team.answers[game.items[roundIndex].id] ?? ""} disabled={duelRevealed} onChange={(event) => setTeamAnswer(team.key,game!.items[roundIndex].id,event.target.value)}>
                  <option value="">Choisir une réponse…</option>
                  {game.choices.map((choice) => <option key={choice} value={choice}>{choice}</option>)}
                </select>
              </div>
            ))}
          </div>
          {!duelRevealed ? (
            <button className="btn primary wide" disabled={!answersA[game.items[roundIndex].id] || !answersB[game.items[roundIndex].id]} onClick={revealDuelAnswer}>Révéler l’item et compter les points →</button>
          ) : (
            <>
              <div className="fruit-duel-reveal"><span>LE VRAI ITEM ÉTAIT</span><strong>{game.items[roundIndex].name}</strong><small>{teamA} : {answersA[game.items[roundIndex].id] === game.items[roundIndex].name ? "Bonne réponse ! +1" : "Mauvaise réponse"} · {teamB} : {answersB[game.items[roundIndex].id] === game.items[roundIndex].name ? "Bonne réponse ! +1" : "Mauvaise réponse"}</small></div>
              <button className="btn primary wide" onClick={nextDuelRound}>{roundIndex + 1 === game.items.length ? "Voir le résultat final" : "Manche suivante →"}</button>
            </>
          )}
        </>
      )}

      {game?.mode === "duel" && duelFinished && (
        <div className="fruit-final">
          <div className="small-label">RÉSULTAT FINAL</div><h3>{teamA} {duelScores[0]} – {duelScores[1]} {teamB}</h3>
          <p>{duelScores[0] === duelScores[1] ? "Égalité parfaite !" : duelScores[0] > duelScores[1] ? teamA + " remporte le duel !" : teamB + " remporte le duel !"}</p>
          <button className="btn primary wide" onClick={resetGame}>Nouvelle partie</button>
        </div>
      )}

      {game && <button className="btn secondary wide fruit-exit" onClick={resetGame}>Retour à la préparation</button>}

      <div className="fruit-bank-toggle">
        <button className="btn secondary wide" onClick={() => setShowBank((value) => !value)}>
          {showBank ? "Masquer la banque d’items" : `Gérer la banque d’items (${bank.length})`}
        </button>
      </div>

      {showBank && (
        <div className="fruit-bank">
          <h3>Banque de fruits et légumes</h3>
          <p className="hint">Ajoute les aliments que tu possèdes réellement. Les items d’une même famille servent à créer des pièges tactiles plus convaincants. Les changements sont conservés sur cet appareil.</p>
          <div className="field"><label>NOM DU FRUIT OU LÉGUME</label><input value={newName} onChange={(event) => setNewName(event.target.value)} onKeyDown={(event) => event.key === "Enter" && addProduce()} placeholder="Ex. : Orange à jus" /></div>
          <div className="grid2">
            <div className="field"><label>TYPE</label><select value={newKind} onChange={(event) => setNewKind(event.target.value as "Fruit" | "Légume")}><option>Fruit</option><option>Légume</option></select></div>
            <div className="field"><label>FAMILLE / PIÈGES SIMILAIRES</label><input list="fruit-families" value={newFamily} onChange={(event) => setNewFamily(event.target.value)} placeholder="Ex. : Oranges" /><datalist id="fruit-families">{families.map((family) => <option key={family} value={family} />)}</datalist></div>
          </div>
          <button className="btn primary wide" onClick={addProduce} disabled={!newName.trim() || !newFamily.trim()}>+ Ajouter à la banque</button>
          <div className="fruit-bank-list">
            {(["Fruit","Légume"] as const).map((kind) => (
              <div key={kind}>
                <h4>{kind}s</h4>
                {bank.filter((item) => item.kind === kind).map((item) => (
                  <div className="fruit-bank-row" key={item.id}><span><strong>{item.name}</strong><small>{item.family}</small></span><button onClick={() => removeProduce(item.id)}>Retirer</button></div>
                ))}
              </div>
            ))}
          </div>
          <button className="btn secondary wide" onClick={() => { if (confirm("Restaurer la banque initiale ? Tes ajouts seront remplacés.")) setBank(DEFAULT_BANK); }}>Restaurer la banque initiale</button>
        </div>
      )}
    </section>
  );
}
