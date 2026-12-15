"use strict";

/*
  Principe de l'application :
  1. les tâches sont dans un tableau d'objets { id, texte, terminee } ;
  2. chaque action modifie ce tableau ;
  3. mettreAJour() enregistre le tableau puis redessine la liste.
*/

const CLE_STOCKAGE = "todo-taches";

const formulaire = document.getElementById("formulaire-tache");
const champTache = document.getElementById("nouvelle-tache");
const erreur = document.getElementById("erreur-tache");
const liste = document.getElementById("liste-taches");
const messageVide = document.getElementById("liste-vide");
const compteur = document.getElementById("compteur");
const boutonsFiltre = document.querySelectorAll("[data-filtre]");

// localStorage ne garde que du texte : JSON.parse le retransforme en tableau
let taches = JSON.parse(localStorage.getItem(CLE_STOCKAGE)) || [];
let filtreActif = "toutes";
let idEnModification = null; // identifiant de la tâche en cours de modification

/* ---------- Actions sur les tâches ---------- */
function ajouterTache(texte) {
  // Date.now() donne un nombre différent à chaque ajout : il sert d'identifiant
  taches.push({ id: Date.now(), texte: texte, terminee: false });
  mettreAJour();
}

function basculerTache(id) {
  const tache = taches.find((element) => element.id === id);
  tache.terminee = !tache.terminee;
  mettreAJour();
}

function supprimerTache(id) {
  taches = taches.filter((element) => element.id !== id);
  mettreAJour();
}

function modifierTache(id, nouveauTexte) {
  const texte = nouveauTexte.trim();
  // Si le texte est vide, on garde l'ancien
  if (texte !== "") {
    const tache = taches.find((element) => element.id === id);
    tache.texte = texte;
  }
  idEnModification = null;
  mettreAJour();
}

/* ---------- Affichage ---------- */
function creerBouton(texte, classe, description, action) {
  const bouton = document.createElement("button");
  bouton.type = "button";
  bouton.textContent = texte;
  bouton.className = classe;
  bouton.setAttribute("aria-label", description);
  bouton.addEventListener("click", action);
  return bouton;
}

// Ligne normale : case à cocher + texte + boutons
function remplirLigne(ligne, tache) {
  const etiquette = document.createElement("label");
  const caseACocher = document.createElement("input");
  caseACocher.type = "checkbox";
  caseACocher.checked = tache.terminee;
  caseACocher.addEventListener("change", () => basculerTache(tache.id));

  // textContent affiche le texte tel quel : du HTML saisi n'est pas interprété
  const texte = document.createElement("span");
  texte.textContent = tache.texte;
  etiquette.append(caseACocher, texte);

  const boutonModifier = creerBouton("Modifier", "modifier", "Modifier : " + tache.texte, function () {
    idEnModification = tache.id;
    afficherTaches();
    const champ = liste.querySelector(".champ-modification");
    champ.focus();
  });
  const boutonSupprimer = creerBouton("Supprimer", "supprimer", "Supprimer : " + tache.texte, function () {
    supprimerTache(tache.id);
  });

  ligne.append(etiquette, boutonModifier, boutonSupprimer);
}

// Ligne en modification : champ de texte + bouton Enregistrer
function remplirLigneModification(ligne, tache) {
  const champ = document.createElement("input");
  champ.type = "text";
  champ.className = "champ-modification";
  champ.value = tache.texte;
  champ.maxLength = 120;
  champ.setAttribute("aria-label", "Modifier la tâche");

  champ.addEventListener("keydown", function (evenement) {
    if (evenement.key === "Enter") {
      modifierTache(tache.id, champ.value);
    } else if (evenement.key === "Escape") {
      idEnModification = null;
      afficherTaches();
    }
  });

  const boutonEnregistrer = creerBouton("Enregistrer", "enregistrer", "Enregistrer la modification", function () {
    modifierTache(tache.id, champ.value);
  });

  ligne.append(champ, boutonEnregistrer);
}

function tachesFiltrees() {
  if (filtreActif === "actives") {
    return taches.filter((tache) => !tache.terminee);
  }
  if (filtreActif === "terminees") {
    return taches.filter((tache) => tache.terminee);
  }
  return taches;
}

function afficherTaches() {
  const visibles = tachesFiltrees();
  liste.replaceChildren(); // vide la liste avant de la reconstruire

  visibles.forEach(function (tache) {
    const ligne = document.createElement("li");
    ligne.className = "tache";
    ligne.classList.toggle("terminee", tache.terminee);

    if (tache.id === idEnModification) {
      remplirLigneModification(ligne, tache);
    } else {
      remplirLigne(ligne, tache);
    }
    liste.append(ligne);
  });

  if (taches.length === 0) {
    messageVide.textContent = "Aucune tâche. Écrivez la première ci-dessus.";
  } else if (visibles.length === 0) {
    messageVide.textContent = "Aucune tâche dans ce filtre.";
  } else {
    messageVide.textContent = "";
  }
}

function afficherCompteur() {
  const restantes = taches.filter((tache) => !tache.terminee).length;
  const pluriel = restantes > 1 ? "s" : "";
  compteur.textContent = restantes + " tâche" + pluriel + " restante" + pluriel;
}

function mettreAJour() {
  localStorage.setItem(CLE_STOCKAGE, JSON.stringify(taches));
  afficherTaches();
  afficherCompteur();
}

/* ---------- Événements ---------- */
formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault();
  const texte = champTache.value.trim(); // trim() enlève les espaces autour

  if (texte === "") {
    erreur.textContent = "Écrivez une tâche avant de l'ajouter.";
  } else {
    erreur.textContent = "";
    ajouterTache(texte);
    champTache.value = "";
  }
  champTache.focus();
});

boutonsFiltre.forEach(function (bouton) {
  bouton.addEventListener("click", function () {
    filtreActif = bouton.dataset.filtre;
    boutonsFiltre.forEach(function (autre) {
      autre.setAttribute("aria-pressed", autre === bouton);
    });
    afficherTaches();
  });
});

// Premier affichage au chargement de la page
mettreAJour();
