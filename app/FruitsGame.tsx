"use client";

import { useEffect, useMemo, useState } from "react";

type Card = {
  id: string;
  target: string;
  decoys: string[];
};

type Round = Card & { options: string[] };
type Phase = "touch" | "discussion" | "answerA" | "answerB" | "reveal" | "finished";

const CARDS: Card[] = [
  { id: "radis", target: "Radis rouge", decoys: ["Radis noir rond", "Radis pastèque", "Mini-navet", "Petite betterave Chioggia"] },
  { id: "gingembre", target: "Gingembre frais", decoys: ["Galanga", "Curcuma frais", "Raifort frais", "Racine de krachai"] },
  { id: "patate", target: "Pomme de terre blanche (patate)", decoys: ["Igname blanc", "Manioc", "Petit eddo", "Topinambour"] },
  { id: "patate-douce", target: "Patate douce orange", decoys: ["Patate douce blanche", "Patate douce violette", "Igname", "Pomme de terre Russet"] },
  { id: "oignon", target: "Oignon jaune", decoys: ["Oignon blanc", "Oignon rouge", "Oignon doux Vidalia", "Grosse échalote"] },
  { id: "clementine", target: "Clémentine", decoys: ["Mandarine Satsuma", "Tangerine", "Mandarine Murcott", "Tangelo"] },
  { id: "chataigne", target: "Châtaigne Jumbo", decoys: ["Marron comestible", "Noix de macadamia", "Noix du Brésil", "Grosse noisette"] },
  { id: "raifort", target: "Raifort", decoys: ["Radis daikon", "Radis noir long", "Panais", "Racine de persil"] },
  { id: "rutabaga", target: "Rutabaga", decoys: ["Navet boule", "Chou-rave", "Céleri-rave", "Jicama"] },
  { id: "pomme-spartan", target: "Pomme Spartan", decoys: ["Pomme Empire", "Pomme McIntosh", "Pomme Cortland", "Pomme Gala"] },
  { id: "lime", target: "Lime verte", decoys: ["Lime Key", "Calamondin", "Limette douce", "Mandarine verte"] },
  { id: "citron", target: "Citron jaune", decoys: ["Citron Meyer", "Yuzu", "Cédrat", "Grosse lime jaune"] },
  { id: "pamplemousse", target: "Pamplemousse", decoys: ["Pomelo", "Oroblanco", "Tangelo", "Grosse orange Navel"] },
  { id: "eddo", target: "Eddo", decoys: ["Petit taro", "Malanga", "Yautia", "Petit igname blanc"] },
  { id: "orange", target: "Orange à jus (Valencia)", decoys: ["Orange Navel", "Orange Cara Cara", "Orange sanguine", "Orange Tarocco"] },
  { id: "banane", target: "Banane jaune (Cavendish)", decoys: ["Banane Lady Finger", "Banane Manzano", "Banane Burro", "Banane rouge"] },
  { id: "plantain", target: "Banane plantain verte", decoys: ["Banane Cavendish verte", "Banane à cuire Bluggoe", "Banane Burro verte", "Banane plantain mûre"] },
  { id: "celeri-rave", target: "Céleri-rave", decoys: ["Navet blanc", "Rutabaga", "Chou-rave", "Jicama"] },
  { id: "abricot", target: "Abricot", decoys: ["Mirabelle", "Prune Reine-Claude", "Petite pêche", "Nectarine"] },
  { id: "passion", target: "Fruit de la passion violet", decoys: ["Grenadille douce", "Fruit de la passion jaune", "Feijoa", "Tamarillo"] },
];

const shuffle = <T,>(items: T[]): T[] => [...items].sort(() => Math.random() - 0.5);

const POWER_RULES = [
  {
    name: "Le nez fin",
    description: "Une personne de l’équipe remplace son toucher par 5 secondes pour sentir le contenu du sac, sans le manipuler. Elle donne ensuite un seul indice.",
  },
  {
    name: "Deuxième contact",
    description: "Une personne de l’équipe peut retoucher le même aliment pendant 5 secondes après les dix passages, juste avant la délibération.",
  },
  {
    name: "La question au maître",
    description: "Après les dix passages, l’équipe pose une question à laquelle l’animateur répond uniquement par oui ou non. La question et la réponse sont entendues par les deux équipes.",
  },
];

export default function FruitsGame() {
  const [teamA, setTeamA] = useState("Équipe 1");
  const [teamB, setTeamB] = useState("Équipe 2");
  const [roundCount, setRoundCount] = useState(10);
  const [rounds, setRounds] = useState<Round[]>([]);
  const [roundIndex, setRoundIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>("touch");
  const [touchIndex, setTouchIndex] = useState(0);
  const [remaining, setRemaining] = useState(0);
  const [timerRunning, setTimerRunning] = useState(false);
  const [hostAnswerVisible, setHostAnswerVisible] = useState(false);
  const [selectedA, setSelectedA] = useState("");
  const [selectedB, setSelectedB] = useState("");
  const [scores, setScores] = useState([0, 0]);
  const [showBank, setShowBank] = useState(false);

  const current = rounds[roundIndex];
  const currentTeam = touchIndex % 2 === 0 ? teamA : teamB;
  const currentPlayer = Math.floor(touchIndex / 2) + 1;
  const timerLabel = String(remaining).padStart(2, "0");

  const bankCount = useMemo(() => CARDS.length, []);

  useEffect(() => {
    if (!timerRunning || remaining <= 0) return;
    const timer = window.setInterval(() => {
      setRemaining((value) => {
        if (value <= 1) {
          setTimerRunning(false);
          return 0;
        }
        return value - 1;
      });
    }, 1000);
    return () => window.clearInterval(timer);
  }, [timerRunning, remaining]);

  const startGame = () => {
    const selected = shuffle(CARDS).slice(0, roundCount).map((card) => ({
      ...card,
      options: shuffle([card.target, ...card.decoys]),
    }));
    setRounds(selected);
    setRoundIndex(0);
    setTouchIndex(0);
    setPhase("touch");
    setRemaining(0);
    setTimerRunning(false);
    setHostAnswerVisible(false);
    setSelectedA("");
    setSelectedB("");
    setScores([0, 0]);
  };

  const startFiveSeconds = () => {
    if (timerRunning) return;
    setRemaining(5);
    setTimerRunning(true);
  };

  const nextPerson = () => {
    setTimerRunning(false);
    setRemaining(0);
    if (touchIndex >= 9) {
      setPhase("discussion");
      setRemaining(20);
      setTimerRunning(true);
      return;
    }
    setTouchIndex((value) => value + 1);
  };

  const closeDiscussion = () => {
    setTimerRunning(false);
    setRemaining(0);
    setPhase("answerA");
  };

  const lockTeamA = () => {
    if (!selectedA) return;
    setPhase("answerB");
  };

  const lockTeamB = () => {
    if (!selectedB || !current) return;
    setScores((value) => [
      value[0] + (selectedA === current.target ? 1 : 0),
      value[1] + (selectedB === current.target ? 1 : 0),
    ]);
    setPhase("reveal");
  };

  const nextRound = () => {
    if (roundIndex + 1 >= rounds.length) {
      setPhase("finished");
      return;
    }
    setRoundIndex((value) => value + 1);
    setTouchIndex(0);
    setPhase("touch");
    setRemaining(0);
    setTimerRunning(false);
    setHostAnswerVisible(false);
    setSelectedA("");
    setSelectedB("");
  };

  const reset = () => {
    setRounds([]);
    setPhase("touch");
    setRoundIndex(0);
    setTouchIndex(0);
    setRemaining(0);
    setTimerRunning(false);
    setHostAnswerVisible(false);
    setSelectedA("");
    setSelectedB("");
    setScores([0, 0]);
  };

  const answerOptions = current?.options ?? [];

  return (
    <section className="panel fruit-game">
      <div className="fruit-heading">
        <div>
          <div className="small-label">DÉFI À L’AVEUGLE · 2 ÉQUIPES DE 5</div>
          <h2>Fruits &amp; légumes</h2>
          <p className="hint">Dix passages, des indices entendus par tous et cinq réponses presque identiques. À vous de convaincre votre équipe… ou de bluffer l’autre.</p>
        </div>
        <div className="fruit-mark" aria-hidden="true">🥕</div>
      </div>

      {rounds.length === 0 && (
        <>
          <div className="fruit-setup">
            <div className="fruit-section-title"><h3>Préparer la partie</h3><span className="count">{bankCount} fiches disponibles</span></div>
            <div className="grid2">
              <div className="field"><label>ÉQUIPE 1</label><input value={teamA} onChange={(event) => setTeamA(event.target.value)} /></div>
              <div className="field"><label>ÉQUIPE 2</label><input value={teamB} onChange={(event) => setTeamB(event.target.value)} /></div>
            </div>
            <div className="field">
              <label>NOMBRE DE MANCHES</label>
              <select value={roundCount} onChange={(event) => setRoundCount(Number(event.target.value))}>
                <option value={10}>10 manches</option>
                <option value={15}>15 manches</option>
                <option value={20}>20 manches — tous les aliments</option>
              </select>
            </div>
            <div className="fruit-notice">
              <strong>Installation :</strong> un sac opaque et un seul aliment à la fois. Fais toucher l’objet aux dix joueurs, en alternant les équipes. Chaque personne dispose de 5 secondes et peut partager ses impressions à voix haute. Les équipes entendent donc les mêmes indices.
            </div>
            <div className="fruit-rules">
              <h3>Une manche</h3>
              <ol>
                <li>L’animateur place l’aliment dans le sac sans le montrer.</li>
                <li>Les joueurs passent en alternance : A1, B1, A2, B2… jusqu’à A5 et B5.</li>
                <li>Chaque personne touche pendant 4 à 5 secondes et peut décrire ce qu’elle sent.</li>
                <li>Après le dixième passage, les équipes ont 20 secondes pour se consulter.</li>
                <li>Chaque équipe choisit une réponse parmi les cinq options. Les choix sont verrouillés séparément.</li>
                <li>L’animateur révèle l’aliment et attribue 1 point par bonne réponse.</li>
              </ol>
            </div>
            <div className="fruit-powers">
              <div className="fruit-section-title"><h3>Pouvoirs facultatifs</h3><span className="count">À utiliser avec parcimonie</span></div>
              {POWER_RULES.map((power) => <div className="fruit-power" key={power.name}><strong>{power.name}</strong><p>{power.description}</p></div>)}
              <p className="hint">Suggestion : chaque équipe reçoit un jeton de pouvoir par partie. Le pouvoir choisi doit être annoncé avant la délibération; les deux équipes peuvent choisir le même pouvoir.</p>
            </div>
            <button className="btn primary wide" onClick={startGame}>Mélanger les fiches et commencer →</button>
          </div>
          <div className="fruit-bank-toggle">
            <button className="btn secondary wide" onClick={() => setShowBank((value) => !value)}>{showBank ? "Masquer la banque animateur" : "Afficher la banque complète (animateur seulement)"}</button>
          </div>
          {showBank && (
            <div className="fruit-bank">
              <div className="fruit-notice"><strong>Attention :</strong> cette liste contient les bonnes réponses. Ne la laisse pas visible aux joueurs.</div>
              {CARDS.map((card) => <div className="fruit-bank-card" key={card.id}><strong>{card.target}</strong><span>Pièges : {card.decoys.join(" · ")}</span></div>)}
            </div>
          )}
        </>
      )}

      {current && phase !== "finished" && (
        <>
          <div className="fruit-score-grid">
            <div className="fruit-score"><span>{teamA}</span><strong>{scores[0]}</strong></div>
            <div className="fruit-score"><span>{teamB}</span><strong>{scores[1]}</strong></div>
          </div>
          <div className="fruit-section-title">
            <div><div className="small-label">MANCHE {roundIndex + 1} / {rounds.length}</div><h3>{phase === "touch" ? "Passage dans le sac" : phase === "discussion" ? "Délibération" : phase === "answerA" ? "Réponse de " + teamA : phase === "answerB" ? "Réponse de " + teamB : "Résultat de la manche"}</h3></div>
            <span className="fruit-duel-score">{scores[0]} – {scores[1]}</span>
          </div>

          {phase === "touch" && (
            <>
              <div className="fruit-notice"><strong>Animateur :</strong> regarde l’aliment à placer, puis masque-le avant de présenter le sac aux joueurs.</div>
              <button className="btn secondary wide" onClick={() => setHostAnswerVisible((value) => !value)}>{hostAnswerVisible ? "Masquer la réponse (animateur)" : "Voir l’aliment à placer (animateur seulement)"}</button>
              {hostAnswerVisible && <div className="fruit-host-key"><strong>À placer dans le sac — ne pas montrer aux équipes</strong><div><span>Aliment</span><strong>{current.target}</strong></div></div>}
              <div className="fruit-touch-card">
                <div className="small-label">AU TOUR DE</div>
                <h3>{currentTeam}</h3>
                <p>Joueur {currentPlayer} / 5</p>
                <div className={remaining <= 2 && remaining > 0 ? "fruit-touch-timer urgent" : "fruit-touch-timer"}>{timerLabel}s</div>
                <button className="btn secondary wide" onClick={startFiveSeconds} disabled={timerRunning}>{timerRunning ? "Chronomètre en cours…" : "Démarrer les 5 secondes"}</button>
                <button className="btn primary wide" onClick={nextPerson} style={{marginTop:9}}> {touchIndex === 9 ? "Terminer les passages →" : "Passer au joueur suivant →"} </button>
                <div className="fruit-touch-progress"><div style={{width: ((touchIndex + 1) / 10 * 100) + "%"}} /></div>
                <small>Passage {touchIndex + 1} sur 10 · ordre alterné entre les équipes</small>
              </div>
            </>
          )}

          {phase === "discussion" && (
            <>
              <div className="fruit-notice"><strong>Les dix personnes ont touché l’aliment.</strong> Les équipes ont maintenant 20 secondes pour comparer leurs observations et choisir une réponse. Attention : l’autre équipe entend votre discussion !</div>
              <div className="fruit-discussion-timer">{timerLabel}s</div>
              <div className="fruit-options"><strong>Les cinq choix</strong><div className="fruit-chip-list">{answerOptions.map((option) => <span className="fruit-chip" key={option}>{option}</span>)}</div></div>
              <button className="btn primary wide" onClick={closeDiscussion} disabled={remaining > 0}>Terminer la délibération et choisir →</button>
              <button className="btn secondary wide" onClick={() => { setTimerRunning(false); setRemaining(0); }} style={{marginTop:8}}>Terminer plus tôt</button>
            </>
          )}

          {(phase === "answerA" || phase === "answerB") && (
            <>
              <div className="fruit-notice"><strong>{phase === "answerA" ? teamA : teamB} :</strong> choisissez votre réponse en équipe. La sélection de l’autre équipe reste cachée jusqu’à ce que les deux réponses soient verrouillées.</div>
              <div className="fruit-options"><strong>Choisissez une seule réponse</strong>
                <div className="fruit-choice-buttons">
                  {answerOptions.map((option) => {
                    const selected = (phase === "answerA" ? selectedA : selectedB) === option;
                    return <button key={option} className={selected ? "fruit-choice selected" : "fruit-choice"} onClick={() => phase === "answerA" ? setSelectedA(option) : setSelectedB(option)}>{option}</button>;
                  })}
                </div>
              </div>
              <button className="btn primary wide" disabled={phase === "answerA" ? !selectedA : !selectedB} onClick={phase === "answerA" ? lockTeamA : lockTeamB}>
                {phase === "answerA" ? "Verrouiller la réponse de " + teamA + " →" : "Verrouiller la réponse de " + teamB + " et révéler →"}
              </button>
            </>
          )}

          {phase === "reveal" && (
            <>
              <div className="fruit-duel-reveal"><span>LE VRAI ALIMENT ÉTAIT</span><strong>{current.target}</strong><small>{teamA} : {selectedA === current.target ? "Bonne réponse ! +1 point" : "Réponse : " + selectedA + " · 0 point"}<br />{teamB} : {selectedB === current.target ? "Bonne réponse ! +1 point" : "Réponse : " + selectedB + " · 0 point"}</small></div>
              <div className="fruit-options"><strong>Les cinq choix de cette manche</strong><div className="fruit-chip-list">{answerOptions.map((option) => <span className={option === current.target ? "fruit-chip correct" : "fruit-chip"} key={option}>{option}{option === current.target ? " ✓" : ""}</span>)}</div></div>
              <button className="btn primary wide" onClick={nextRound}>{roundIndex + 1 === rounds.length ? "Voir le résultat final" : "Aliment suivant →"}</button>
            </>
          )}
        </>
      )}

      {phase === "finished" && (
        <div className="fruit-final">
          <div className="small-label">FIN DE LA PARTIE</div>
          <h3>{scores[0] > scores[1] ? teamA + " remporte la partie !" : scores[1] > scores[0] ? teamB + " remporte la partie !" : "Égalité parfaite !"}</h3>
          <p>{teamA} : {scores[0]} points · {teamB} : {scores[1]} points</p>
          <button className="btn primary wide" onClick={reset}>Nouvelle partie</button>
        </div>
      )}

      {rounds.length > 0 && phase !== "finished" && <button className="btn secondary wide fruit-exit" onClick={() => { if (confirm("Terminer cette partie et revenir à la préparation ?")) reset(); }}>Terminer la partie</button>}
    </section>
  );
}
