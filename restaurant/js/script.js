"use strict";

/* ---------- 1. Menu hamburger ---------- */
const boutonMenu = document.getElementById("bouton-menu");
const menu = document.getElementById("menu");

function changerMenu(ouvert) {
  menu.classList.toggle("ouvert", ouvert);
  // aria-expanded informe les lecteurs d'écran et déclenche la croix en CSS
  boutonMenu.setAttribute("aria-expanded", ouvert);
  boutonMenu.setAttribute("aria-label", ouvert ? "Fermer le menu" : "Ouvrir le menu");
}

boutonMenu.addEventListener("click", function () {
  const estOuvert = menu.classList.contains("ouvert");
  changerMenu(!estOuvert);
});

// Le menu se referme quand on choisit un lien
menu.querySelectorAll("a").forEach(function (lien) {
  lien.addEventListener("click", function () {
    changerMenu(false);
  });
});

/* ---------- 2. Formulaire de réservation ---------- */
const formulaire = document.getElementById("formulaire-reservation");
const confirmation = document.getElementById("confirmation");
const champNom = document.getElementById("nom");
const champDate = document.getElementById("date");
const champPersonnes = document.getElementById("personnes");

// Renvoie la date du jour au format AAAA-MM-JJ, celui des champs de type date
function dateDuJour() {
  const maintenant = new Date();
  const annee = maintenant.getFullYear();
  const mois = String(maintenant.getMonth() + 1).padStart(2, "0"); // janvier vaut 0
  const jour = String(maintenant.getDate()).padStart(2, "0");
  return annee + "-" + mois + "-" + jour;
}

// Le calendrier ne propose pas les jours passés
champDate.min = dateDuJour();

function afficherErreur(champ, message) {
  document.getElementById("erreur-" + champ.id).textContent = message;
  champ.classList.toggle("invalide", message !== "");
  champ.setAttribute("aria-invalid", message !== "");
}

// Chaque fonction renvoie un message d'erreur, ou une chaîne vide si tout va bien
function erreurNom() {
  return champNom.value.trim().length >= 2 ? "" : "Indiquez le nom de la réservation.";
}

function erreurDate() {
  if (champDate.value === "") {
    return "Choisissez une date.";
  }
  // Au format AAAA-MM-JJ, l'ordre alphabétique est aussi l'ordre des dates
  if (champDate.value < dateDuJour()) {
    return "Choisissez une date à partir d'aujourd'hui.";
  }
  // getDay() renvoie 1 pour le lundi, jour de fermeture
  if (new Date(champDate.value + "T12:00").getDay() === 1) {
    return "Le restaurant est fermé le lundi. Choisissez un autre jour.";
  }
  return "";
}

function erreurPersonnes() {
  const nombre = Number(champPersonnes.value);
  const valide = Number.isInteger(nombre) && nombre >= 1 && nombre <= 12;
  return valide ? "" : "Indiquez un nombre entre 1 et 12.";
}

formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault();

  afficherErreur(champNom, erreurNom());
  afficherErreur(champDate, erreurDate());
  afficherErreur(champPersonnes, erreurPersonnes());

  const premierChampInvalide = formulaire.querySelector(".invalide");
  if (premierChampInvalide) {
    confirmation.textContent = "";
    premierChampInvalide.focus();
    return;
  }

  const dateLisible = new Date(champDate.value + "T12:00").toLocaleDateString("fr-FR", {
    weekday: "long",
    day: "numeric",
    month: "long"
  });
  confirmation.textContent =
    "Demande valide : " + champNom.value.trim() + ", " + dateLisible + ", " +
    champPersonnes.value + " personne(s). Site de démonstration : aucune table n'est réellement réservée.";
  formulaire.reset();
});
