"use strict";

const COUPS = ["pierre", "feuille", "ciseaux"];
const POINTS_POUR_GAGNER = 5;

// Chaque coup (à gauche) bat le coup indiqué (à droite)
const BAT = {
  pierre: "ciseaux",
  feuille: "pierre",
  ciseaux: "feuille"
};

const TEXTES_RESULTAT = {
  gagne: "Manche gagnée",
  perdu: "Manche perdue",
  egalite: "Égalité"
};

const boutonsCoup = document.querySelectorAll("[data-coup]");
const boutonRejouer = document.getElementById("bouton-rejouer");
const message = document.getElementById("message");
const historique = document.getElementById("historique");
const historiqueVide = document.getElementById("historique-vide");
const imageJoueur = document.getElementById("image-joueur");
const imageOrdinateur = document.getElementById("image-ordinateur");
const affichageJoueur = document.getElementById("score-joueur");
const affichageOrdinateur = document.getElementById("score-ordinateur");

let scoreJoueur = 0;
let scoreOrdinateur = 0;

/* ---------- Règles du jeu ---------- */
function choisirAuHasard() {
  // Math.random() donne un nombre entre 0 inclus et 1 exclu : l'indice vaut 0, 1 ou 2
  const indice = Math.floor(Math.random() * COUPS.length);
  return COUPS[indice];
}

function determinerResultat(coupJoueur, coupOrdinateur) {
  if (coupJoueur === coupOrdinateur) {
    return "egalite";
  }
  return BAT[coupJoueur] === coupOrdinateur ? "gagne" : "perdu";
}

/* ---------- Affichage ---------- */
function afficherCoup(image, coup) {
  image.src = "images/" + coup + ".svg";
  image.alt = coup;
  // Retirer la classe, forcer un recalcul, puis la remettre : l'animation repart
  image.classList.remove("anime");
  void image.offsetWidth;
  image.classList.add("anime");
}

function afficherScores() {
  affichageJoueur.textContent = scoreJoueur;
  affichageOrdinateur.textContent = scoreOrdinateur;
}

function ajouterHistorique(coupJoueur, coupOrdinateur, resultat) {
  const ligne = document.createElement("li");
  ligne.textContent =
    TEXTES_RESULTAT[resultat] + " : " + coupJoueur + " contre " + coupOrdinateur;
  historique.append(ligne);
  historiqueVide.hidden = true;
}

function activerBoutons(actif) {
  boutonsCoup.forEach(function (bouton) {
    bouton.disabled = !actif;
  });
}

/* ---------- Déroulement ---------- */
function jouerManche(coupJoueur) {
  const coupOrdinateur = choisirAuHasard();
  const resultat = determinerResultat(coupJoueur, coupOrdinateur);

  if (resultat === "gagne") {
    scoreJoueur++;
  } else if (resultat === "perdu") {
    scoreOrdinateur++;
  }

  afficherCoup(imageJoueur, coupJoueur);
  afficherCoup(imageOrdinateur, coupOrdinateur);
  afficherScores();
  ajouterHistorique(coupJoueur, coupOrdinateur, resultat);
  message.textContent = TEXTES_RESULTAT[resultat] + ".";

  verifierFinDePartie();
}

function verifierFinDePartie() {
  if (scoreJoueur < POINTS_POUR_GAGNER && scoreOrdinateur < POINTS_POUR_GAGNER) {
    return; // personne n'a encore 5 points
  }
  const joueurGagne = scoreJoueur === POINTS_POUR_GAGNER;
  message.textContent = joueurGagne
    ? "Vous gagnez la partie ! Cliquez sur Rejouer pour recommencer."
    : "L'ordinateur gagne la partie. Cliquez sur Rejouer pour la revanche.";
  activerBoutons(false);
}

function reinitialiser() {
  scoreJoueur = 0;
  scoreOrdinateur = 0;
  afficherScores();
  [imageJoueur, imageOrdinateur].forEach(function (image) {
    image.src = "images/attente.svg";
    image.alt = "Pas encore de choix";
    image.classList.remove("anime");
  });
  historique.replaceChildren();
  historiqueVide.hidden = false;
  message.textContent = "Choisissez votre coup.";
  activerBoutons(true);
}

/* ---------- Événements ---------- */
boutonsCoup.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    jouerManche(bouton.dataset.coup);
  });
});

boutonRejouer.addEventListener("click", reinitialiser);
