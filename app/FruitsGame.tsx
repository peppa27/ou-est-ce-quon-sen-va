"use client";

import { useEffect, useState } from "react";

type Card = {
  id: string;
  target: string;
  decoys: string[];
};

type DisplayCard = Card & { options: string[] };

const CARDS: Card[] = [
  {
    id: "radis",
    target: "Radis",
    decoys: ["Mini-navet", "Petite betterave", "Chou de Bruxelles", "Pomme de terre grelot"],
  },
  {
    id: "gingembre",
    target: "Gingembre",
    decoys: ["Galanga frais", "Curcuma frais", "Topinambour", "Racine de raifort"],
  },
  {
    id: "patate",
    target: "Patate (pomme de terre)",
    decoys: ["Patate douce", "Petit eddo", "Topinambour", "Rutabaga"],
  },
  {
    id: "patate-douce",
    target: "Patate douce",
    decoys: ["Manioc", "Igname blanc", "Pomme de terre", "Panais"],
  },
  {
    id: "oignon",
    target: "Oignon",
    decoys: ["Grosse échalote", "Bulbe d'ail", "Bulbe de fenouil", "Petit navet"],
  },
  {
    id: "clementine",
    target: "Clémentine",
    decoys: ["Orange à jus", "Lime", "Citron", "Fruit de la passion"],
  },
  {
    id: "chataigne",
    target: "Châtaigne Jumbo",
    decoys: ["Châtaigne d'eau", "Noix de macadamia en coque", "Noix du Brésil", "Grosse noisette en coque"],
  },
  {
    id: "raifort",
    target: "Raifort",
    decoys: ["Radis daikon", "Panais", "Racine de persil", "Manioc"],
  },
  {
    id: "rutabaga",
    target: "Rutabaga",
    decoys: ["Navet boule", "Chou-rave", "Céleri-rave", "Jicama"],
  },
  {
    id: "pomme-spartan",
    target: "Pomme Spartan",
    decoys: ["Orange à jus", "Pamplemousse", "Tomate ronde", "Poire asiatique"],
  },
  {
    id: "lime",
    target: "Lime",
    decoys: ["Clémentine", "Citron", "Fruit de la passion", "Abricot"],
  },
  {
    id: "citron",
    target: "Citron",
    decoys: ["Yuzu frais", "Cédrat", "Bergamote fraîche", "Grosse lime"],
  },
  {
    id: "pamplemousse",
    target: "Pamplemousse",
    decoys: ["Pomelo asiatique", "Grosse orange", "Céleri-rave", "Chou-rave"],
  },
  {
    id: "eddo",
    target: "Eddo",
    decoys: ["Petite pomme de terre", "Topinambour", "Igname blanc", "Gingembre"],
  },
  {
    id: "orange",
    target: "Orange à jus",
    decoys: ["Clémentine", "Citron", "Lime", "Pamplemousse"],
  },
  {
    id: "banane",
    target: "Banane",
    decoys: ["Banane plantain", "Banane Burro", "Banane Lady Finger", "Patate douce"],
  },
  {
    id: "plantain",
    target: "Banane plantain",
    decoys: ["Banane Cavendish (banane ordinaire)", "Banane Burro", "Manioc", "Patate douce"],
  },
  {
    id: "celeri-rave",
    target: "Céleri-rave",
    decoys: ["Rutabaga", "Navet boule", "Chou-rave", "Jicama"],
  },
  {
    id: "abricot",
    target: "Abricot",
    decoys: ["Petite pêche", "Nectarine", "Prune", "Fruit de la passion"],
  },
  {
    id: "passion",
    target: "Fruit de la passion",
    decoys: ["Feijoa", "Tamarillo", "Lime", "Abricot"],
  },
];

function shuffle<T,>(items: T[]): T[] {
  const result = [...items];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
}

function createSheet(): DisplayCard[] {
  return shuffle(CARDS).map((card) => ({
    ...card,
    options: shuffle([card.target, ...card.decoys]),
  }));
}

export default function FruitsGame() {
  const [rounds, setRounds] = useState<DisplayCard[]>([]);

  useEffect(() => {
    setRounds(createSheet());
  }, []);

  const reshuffle = () => setRounds(createSheet());

  return (
    <section className="panel fruit-game">
      <div className="fruit-heading">
        <div>
          <div className="small-label">FICHE CONFIDENTIELLE · ANIMATEUR SEULEMENT</div>
          <h2>Fruits &amp; légumes</h2>
          <p className="hint">
            La feuille de référence pour animer le jeu. Les 20 manches apparaissent dans un ordre
            aléatoire, et les cinq réponses sont mélangées à chaque fois.
          </p>
        </div>
        <div className="fruit-mark" aria-hidden="true">🥕</div>
      </div>

      <div className="fruit-notice">
        <strong>À garder hors de la vue des joueurs.</strong> La bonne réponse est affichée en vert
        et en gras pour l'animateur. Lis les cinq choix aux équipes sans leur montrer cette fiche.
      </div>

      <div className="fruit-rules">
        <h3>Instructions pour l'animateur</h3>
        <ol>
          <li>Place un seul aliment dans le sac opaque, sans le montrer aux joueurs.</li>
          <li>
            Les dix joueurs passent en alternance : équipe 1 joueur 1, équipe 2 joueur 1, puis
            joueur 2, et ainsi de suite jusqu'au joueur 5. Chaque passage dure 5 secondes.
          </li>
          <li>
            À chaque manche, un joueur de chaque équipe est le <strong>Nez fin</strong> : il sent
            l'aliment sans le toucher et décrit son odeur. Le rôle tourne de joueur 1 à 5, puis
            recommence.
          </li>
          <li>
            Après les dix passages, annonce les cinq choix de la fiche. Les équipes ont 20 secondes
            pour discuter; elles peuvent entendre les commentaires de l'autre équipe.
          </li>
          <li>
            Chaque équipe verrouille une seule réponse. Révèle ensuite l'aliment : chaque bonne
            réponse vaut 1 point.
          </li>
        </ol>
      </div>

      <div className="fruit-powers">
        <div className="fruit-section-title">
          <h3>Les jokers</h3>
          <span className="count">3 par équipe · 1 utilisation chacun par partie</span>
        </div>
        <div className="fruit-power">
          <strong>✋ Deuxième toucher</strong>
          <p>
            Un joueur de l'équipe peut retoucher l'aliment pendant 3 secondes durant la consultation.
            Le chronomètre de 20 secondes est suspendu. Le Nez fin de cette manche ne peut pas être choisi.
          </p>
        </div>
        <div className="fruit-power">
          <strong>❓ Question au maître</strong>
          <p>
            L'équipe pose une question à réponse oui/non. L'animateur chuchote la réponse au
            porte-parole, sans la révéler à l'autre équipe.
          </p>
        </div>
        <div className="fruit-power">
          <strong>👃 Tout au nez</strong>
          <p>
            L'équipe adverse entière est affectée à la prochaine manche : ses cinq joueurs peuvent
            sentir l'aliment et décrire son odeur, mais aucun ne peut le toucher. Cette contrainte
            remplace leur passage habituel de toucher; le Nez fin de l'autre équipe conserve son rôle normal.
            Le joker doit être annoncé pendant la consultation et ne dure qu'une manche.
          </p>
        </div>
        <p className="hint">
          Le Nez fin est un rôle obligatoire, pas un joker. Chaque équipe possède ses trois jokers pour toute la partie; chacun peut être utilisé une seule fois. « Tout au nez » affecte l’équipe adverse à la manche suivante.
        </p>
      </div>

      <div className="fruit-section-title" style={{ marginTop: 28 }}>
        <div>
          <div className="small-label">BANQUE DE RÉPONSES · 20 MANCHES</div>
          <h3>Ordre aléatoire des manches</h3>
        </div>
        <button className="btn secondary" onClick={reshuffle}>↻ Remélanger</button>
      </div>

      {rounds.length === 0 ? (
        <div className="fruit-notice">Mélange des fiches…</div>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: "repeat(auto-fit, minmax(280px, 1fr))",
            gap: 14,
            marginTop: 14,
          }}
        >
          {rounds.map((round, index) => (
            <article
              key={round.id}
              style={{
                border: "1px solid var(--line)",
                borderRadius: 15,
                padding: 15,
                background: "#fff",
                minWidth: 0,
              }}
            >
              <div
                style={{
                  display: "flex",
                  justifyContent: "space-between",
                  alignItems: "center",
                  gap: 10,
                  marginBottom: 10,
                }}
              >
                <span className="small-label">MANCHE {index + 1}</span>
                <span className="count">5 choix</span>
              </div>
              <div
                style={{
                  borderRadius: 11,
                  background: "#f1f6ed",
                  padding: "12px 13px",
                  marginBottom: 12,
                }}
              >
                <div className="small-label" style={{ marginBottom: 5 }}>ALIMENT À PLACER DANS LE SAC</div>
                <strong style={{ fontSize: 18, color: "var(--green)" }}>{round.target}</strong>
              </div>
              <div style={{ fontSize: 12, fontWeight: 800, color: "var(--muted)" }}>
                CHOIX À LIRE AUX ÉQUIPES
              </div>
              <div className="fruit-chip-list">
                {round.options.map((option, optionIndex) => {
                  const correct = option === round.target;
                  return (
                    <span
                      key={option}
                      className={correct ? "fruit-chip correct" : "fruit-chip"}
                      style={{
                        fontSize: 12,
                        padding: "8px 10px",
                        ...(correct ? { fontWeight: 800, color: "#246438", background: "#e9f6e9", borderColor: "#8bb98e" } : {}),
                      }}
                    >
                      {optionIndex + 1}. {option}{correct ? " ✓" : ""}
                    </span>
                  );
                })}
              </div>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
