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
  { id: "radis", target: "Radis", decoys: ["Radis noir rond", "Radis pastèque", "Mini-navet", "Petite betterave Chioggia"] },
  { id: "gingembre", target: "Gingembre", decoys: ["Galanga", "Curcuma frais", "Raifort frais", "Racine de krachai"] },
  { id: "patate", target: "Patate (pomme de terre blanche)", decoys: ["Igname blanc", "Manioc", "Petit eddo", "Topinambour"] },
  { id: "patate-douce", target: "Patate douce orange", decoys: ["Patate douce blanche", "Patate douce violette", "Igname", "Pomme de terre Russet"] },
  { id: "oignon", target: "Oignon", decoys: ["Oignon blanc", "Oignon rouge", "Oignon doux Vidalia", "Grosse échalote"] },
  { id: "clementine", target: "Clémentine", decoys: ["Mandarine Satsuma", "Tangerine", "Mandarine Murcott", "Tangelo"] },
  { id: "chataigne", target: "Châtaigne Jumbo", decoys: ["Marron comestible", "Noix de macadamia", "Noix du Brésil", "Grosse noisette"] },
  { id: "raifort", target: "Raifort", decoys: ["Radis daikon", "Radis noir long", "Panais", "Racine de persil"] },
  { id: "rutabaga", target: "Rutabaga", decoys: ["Navet boule", "Chou-rave", "Céleri-rave", "Jicama"] },
  { id: "pomme-spartan", target: "Pomme Spartan", decoys: ["Pomme Empire", "Pomme McIntosh", "Pomme Cortland", "Pomme Gala"] },
  { id: "lime", target: "Lime", decoys: ["Lime Key", "Calamondin", "Limette douce", "Mandarine verte"] },
  { id: "citron", target: "Citron", decoys: ["Citron Meyer", "Yuzu", "Cédrat", "Grosse lime jaune"] },
  { id: "pamplemousse", target: "Pamplemousse", decoys: ["Pomelo", "Oroblanco", "Tangelo", "Grosse orange Navel"] },
  { id: "eddo", target: "Eddo", decoys: ["Petit taro", "Malanga", "Yautia", "Petit igname blanc"] },
  { id: "orange", target: "Orange à jus", decoys: ["Orange Navel", "Orange Cara Cara", "Orange sanguine", "Orange Tarocco"] },
  { id: "banane", target: "Banane", decoys: ["Banane Lady Finger", "Banane Manzano", "Banane Burro", "Banane rouge"] },
  { id: "plantain", target: "Banane plantain", decoys: ["Banane Cavendish verte", "Banane à cuire Bluggoe", "Banane Burro verte", "Banane plantain mûre"] },
  { id: "celeri-rave", target: "Céleri-rave", decoys: ["Navet blanc", "Rutabaga", "Chou-rave", "Jicama"] },
  { id: "abricot", target: "Abricot", decoys: ["Mirabelle", "Prune Reine-Claude", "Petite pêche", "Nectarine"] },
  { id: "passion", target: "Fruit de la passion", decoys: ["Grenadille douce", "Fruit de la passion jaune", "Feijoa", "Tamarillo"] },
];

const shuffle = <T,>(items: T[]): T[] => [...items].sort(() => Math.random() - 0.5);

type JokerId = "second-touch" | "ask-master" | "eliminate";
type TeamId = "A" | "B";

const JOKERS: { id: JokerId; name: string; description: string; icon: string }[] = [
  { id: "second-touch", name: "Deuxième toucher", description: "Un membre de l’équipe retouche l’aliment pendant 3 secondes à n’importe quel moment de la consultation. Le chronomètre est suspendu pendant ces 3 secondes.", icon: "✋" },
  { id: "ask-master", name: "Question au maître", description: "L’équipe pose une question oui/non. L’animateur chuchote la réponse au porte-parole, sans la révéler à l’autre équipe.", icon: "❓" },
  { id: "eliminate", name: "Élimination", description: "L’animateur indique discrètement au porte-parole un des quatre mauvais choix à écarter.", icon: "✂️" },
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
  const [jokerUsed, setJokerUsed] = useState<Record<TeamId, JokerId[]>>({ A: [], B: [] });
  const [jokerPlayerA, setJokerPlayerA] = useState("2");
  const [jokerPlayerB, setJokerPlayerB] = useState("2");
  const [activeTouchJoker, setActiveTouchJoker] = useState<TeamId | null>(null);
  const [activeTouchPlayer, setActiveTouchPlayer] = useState("");
  const [jokerRemaining, setJokerRemaining] = useState(0);
  const [jokerNotices, setJokerNotices] = useState<{ team: TeamId; text: string }[]>([]);

  const current = rounds[roundIndex];
  const currentTeam = touchIndex % 2 === 0 ? teamA : teamB;
  const currentPlayer = Math.floor(touchIndex / 2) + 1;
  const noseFinePlayer = (roundIndex % 5) + 1;
  const isNoseFine = currentPlayer === noseFinePlayer;
  const timerLabel = String(remaining).padStart(2, "0");

  const bankCount = useMemo(() => CARDS.length, []);

  useEffect(() => {
    if (!timerRunning || remaining <= 0) return;
    const timer = window.setTimeout(() => setRemaining((value) => Math.max(value - 1, 0)), 1000);
    return () => window.clearTimeout(timer);
  }, [timerRunning, remaining]);

  useEffect(() => {
    if (timerRunning && remaining === 0) setTimerRunning(false);
  }, [timerRunning, remaining]);

  useEffect(() => {
    if (!activeTouchJoker || jokerRemaining <= 0) return;
    const timer = window.setTimeout(() => setJokerRemaining((value) => Math.max(value - 1, 0)), 1000);
    return () => window.clearTimeout(timer);
  }, [activeTouchJoker, jokerRemaining]);

  useEffect(() => {
    if (activeTouchJoker && jokerRemaining === 0) {
      setActiveTouchJoker(null);
      setActiveTouchPlayer("");
      if (phase === "discussion" && remaining > 0) setTimerRunning(true);
    }
  }, [activeTouchJoker, jokerRemaining, phase, remaining]);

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
    setJokerUsed({ A: [], B: [] });
    setJokerPlayerA("2");
    setJokerPlayerB("2");
    setActiveTouchJoker(null);
    setActiveTouchPlayer("");
    setJokerRemaining(0);
    setJokerNotices([]);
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
    if (activeTouchJoker) return;
    setTimerRunning(false);
    setRemaining(0);
    setPhase("answerA");
  };

  const useJoker = (team: TeamId, jokerId: JokerId) => {
    if (phase !== "discussion" || remaining <= 0 || activeTouchJoker || jokerUsed[team].includes(jokerId)) return;
    setJokerUsed((used) => ({ ...used, [team]: [...used[team], jokerId] }));

    if (jokerId === "second-touch") {
      const configuredPlayer = team === "A" ? jokerPlayerA : jokerPlayerB;
      const chosenPlayer = Number(configuredPlayer) === noseFinePlayer ? (noseFinePlayer % 5) + 1 : Number(configuredPlayer);
      setTimerRunning(false);
      setActiveTouchJoker(team);
      setActiveTouchPlayer(String(chosenPlayer));
      setJokerRemaining(3);
      setJokerNotices((items) => [...items, { team, text: "Joueur " + chosenPlayer + " : deuxième toucher activé pour 3 secondes." }]);
      return;
    }

    if (jokerId === "ask-master") {
      setJokerNotices((items) => [...items, { team, text: "Question au maître activée : le porte-parole pose une question oui/non à l’animateur, qui répond discrètement." }]);
      return;
    }

    setJokerNotices((items) => [...items, { team, text: "Élimination activée : l’animateur indique discrètement au porte-parole un des quatre mauvais choix à écarter." }]);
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
    setJokerNotices([]);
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
    setJokerUsed({ A: [], B: [] });
    setJokerPlayerA("2");
    setJokerPlayerB("2");
    setActiveTouchJoker(null);
    setActiveTouchPlayer("");
    setJokerRemaining(0);
    setJokerNotices([]);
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
              <strong>Installation :</strong> un sac opaque et un seul aliment à la fois. Les dix joueurs passent en alternance, 5 secondes chacun. À chaque manche, un joueur de chaque équipe est désigné Nez fin : il sent l’aliment sans le toucher et décrit son odeur à son équipe. Le rôle tourne à chaque manche.
            </div>
            <div className="fruit-rules">
              <h3>Une manche</h3>
              <ol>
                <li>L’animateur place l’aliment dans le sac sans le montrer.</li>
                <li>Les joueurs passent en alternance : A1, B1, A2, B2… jusqu’à A5 et B5.</li>
                <li>Chaque personne a 5 secondes : les joueurs réguliers touchent l’aliment; le Nez fin de chaque équipe le sent seulement, sans le toucher.</li>
                <li>Le rôle de Nez fin tourne à chaque manche pour que tous les joueurs l’essaient.</li>
                <li>Après l’annonce des cinq choix, les équipes ont 20 secondes pour se consulter et peuvent déclencher leurs jokers.</li>
                <li>Chaque équipe choisit une réponse parmi les cinq options. Les choix sont verrouillés séparément.</li>
                <li>L’animateur révèle l’aliment et attribue 1 point par bonne réponse.</li>
              </ol>
            </div>
            <div className="fruit-powers">
              <div className="fruit-section-title"><h3>Arsenal de jokers</h3><span className="count">3 par équipe · 1 usage chacun</span></div>
              {JOKERS.map((joker) => <div className="fruit-power" key={joker.id}><strong>{joker.icon} {joker.name}</strong><p>{joker.description}</p></div>)}
              <p className="hint">Chaque équipe possède les trois mêmes jokers pour toute la partie. Ils sont utilisables uniquement pendant les 20 secondes de consultation, après l’annonce des cinq choix. Le Nez fin n’est pas un joker : c’est un rôle obligatoire qui change à chaque manche.</p>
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
              <div className="fruit-notice"><strong>Animateur :</strong> regarde l’aliment à placer, puis masque-le avant de présenter le sac aux joueurs. À cette manche, le joueur {noseFinePlayer} de chaque équipe est le Nez fin : il sent seulement l’aliment, sans le toucher.</div>
              <button className="btn secondary wide" onClick={() => setHostAnswerVisible((value) => !value)}>{hostAnswerVisible ? "Masquer la réponse (animateur)" : "Voir l’aliment à placer (animateur seulement)"}</button>
              {hostAnswerVisible && <div className="fruit-host-key"><strong>À placer dans le sac — ne pas montrer aux équipes</strong><div><span>Aliment</span><strong>{current.target}</strong></div></div>}
              <div className="fruit-touch-card">
                <div className="small-label">AU TOUR DE</div>
                <h3>{currentTeam}</h3>
                <p>Joueur {currentPlayer} / 5 {isNoseFine ? "· NEZ FIN" : "· TOUCHER"}</p>
                {isNoseFine && <div className="fruit-nose-badge">👃 Nez fin : sentir uniquement, sans toucher. Décris l’odeur à ton équipe.</div>}
                <div className={remaining <= 2 && remaining > 0 ? "fruit-touch-timer urgent" : "fruit-touch-timer"}>{timerLabel}s</div>
                <button className="btn secondary wide" onClick={startFiveSeconds} disabled={timerRunning}>{timerRunning ? "Chronomètre en cours…" : isNoseFine ? "Démarrer les 5 secondes pour sentir" : "Démarrer les 5 secondes pour toucher"}</button>
                <button className="btn primary wide" onClick={nextPerson} disabled={timerRunning} style={{marginTop:9}}> {touchIndex === 9 ? "Terminer les passages →" : "Passer au joueur suivant →"} </button>
                <div className="fruit-touch-progress"><div style={{width: ((touchIndex + 1) / 10 * 100) + "%"}} /></div>
                <small>Passage {touchIndex + 1} sur 10 · ordre alterné entre les équipes</small>
              </div>
            </>
          )}

          {phase === "discussion" && (
            <>
              <div className="fruit-notice"><strong>Les dix passages sont terminés.</strong> Les équipes ont 20 secondes pour se consulter après avoir entendu les cinq choix. Elles entendent aussi les discussions adverses. Chaque équipe peut activer ses jokers à tout moment avant le verrouillage des réponses.</div>
              {activeTouchJoker ? (
                <div className="fruit-joker-active">
                  <div className="small-label">DEUXIÈME TOUCHER · {activeTouchJoker === "A" ? teamA : teamB}</div>
                  <strong>Joueur {activeTouchPlayer}, retour au sac !</strong>
                  <div className="fruit-joker-timer">{jokerRemaining}s</div>
                  <p>Le chronomètre de consultation est suspendu pendant ces 3 secondes.</p>
                </div>
              ) : <div className="fruit-discussion-timer">{timerLabel}s</div>}
              <div className="fruit-options"><strong>Les cinq choix</strong><div className="fruit-chip-list">{answerOptions.map((option) => <span className="fruit-chip" key={option}>{option}</span>)}</div></div>
              <div className="fruit-arsenal">
                {[{ team: "A" as TeamId, name: teamA, used: jokerUsed.A, player: jokerPlayerA, setPlayer: setJokerPlayerA }, { team: "B" as TeamId, name: teamB, used: jokerUsed.B, player: jokerPlayerB, setPlayer: setJokerPlayerB }].map((entry) => (
                  <div className="fruit-arsenal-team" key={entry.team}>
                    <div className="fruit-arsenal-head"><strong>{entry.name}</strong><span>{3 - entry.used.length} / 3 jokers restants</span></div>
                    {JOKERS.map((joker) => {
                      const used = entry.used.includes(joker.id);
                      const blocked = used || remaining <= 0 || !!activeTouchJoker;
                      return (
                        <div className="fruit-arsenal-row" key={joker.id}>
                          <div className="fruit-arsenal-info"><strong>{joker.icon} {joker.name}</strong><small>{used ? "Déjà utilisé" : joker.description}</small></div>
                          {joker.id === "second-touch" && !used && (
                            <select aria-label={"Joueur choisi pour le deuxième toucher de " + entry.name} value={Number(entry.player) === noseFinePlayer ? String((noseFinePlayer % 5) + 1) : entry.player} onChange={(event) => entry.setPlayer(event.target.value)}>
                              {[1,2,3,4,5].filter((player) => player !== noseFinePlayer).map((player) => <option key={player} value={String(player)}>Joueur {player}</option>)}
                            </select>
                          )}
                          <button className={used ? "btn secondary" : "btn primary"} disabled={blocked} onClick={() => useJoker(entry.team, joker.id)}>{used ? "Utilisé" : "Activer"}</button>
                        </div>
                      );
                    })}
                  </div>
                ))}
              </div>
              {jokerNotices.length > 0 && <div className="fruit-joker-notices"><strong>Jokers déclenchés</strong>{jokerNotices.map((notice, index) => <div key={index}><b>{notice.team === "A" ? teamA : teamB} :</b> {notice.text}</div>)}</div>}
              <button className="btn primary wide" onClick={closeDiscussion} disabled={remaining > 0 || !!activeTouchJoker}>Terminer la délibération et choisir →</button>
              <button className="btn secondary wide" onClick={() => { if (!activeTouchJoker) { setTimerRunning(false); setRemaining(0); } }} disabled={!!activeTouchJoker} style={{marginTop:8}}>Terminer plus tôt</button>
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
