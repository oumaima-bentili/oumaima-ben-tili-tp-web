"use strict";

/* ---------- 1. Mode sombre / clair ---------- */
const boutonTheme = document.getElementById("bouton-theme");

function appliquerTheme(theme) {
  // L'attribut data-theme sur <html> change les variables de couleur du CSS
  document.documentElement.dataset.theme = theme;
  boutonTheme.textContent = theme === "sombre" ? "Mode clair" : "Mode sombre";
}

// Au chargement : on reprend le choix enregistré, sinon le thème clair
appliquerTheme(localStorage.getItem("cv-theme") || "clair");

boutonTheme.addEventListener("click", function () {
  const themeActuel = document.documentElement.dataset.theme;
  const nouveauTheme = themeActuel === "sombre" ? "clair" : "sombre";
  appliquerTheme(nouveauTheme);
  localStorage.setItem("cv-theme", nouveauTheme);
});

/* ---------- 2. Bouton « Retour en haut » ---------- */
const boutonHaut = document.getElementById("bouton-haut");

window.addEventListener("scroll", function () {
  // Le bouton est visible seulement après 400 pixels de défilement
  boutonHaut.hidden = window.scrollY < 400;
});

boutonHaut.addEventListener("click", function () {
  window.scrollTo({ top: 0 });
});

/* ---------- 3. Animation des compétences ---------- */
const jauges = document.querySelectorAll(".jauge-remplie");

// L'observateur nous prévient quand une jauge devient visible à l'écran
const observateur = new IntersectionObserver(function (entrees) {
  entrees.forEach(function (entree) {
    if (entree.isIntersecting) {
      const jauge = entree.target.querySelector(".jauge-remplie");
      jauge.classList.remove("en-attente");
      observateur.unobserve(entree.target); // l'animation n'a lieu qu'une fois
    }
  });
});

jauges.forEach(function (jauge) {
  jauge.classList.add("en-attente");
  // On observe le parent, car la jauge a une largeur nulle au départ
  observateur.observe(jauge.parentElement);
});

/* ---------- 4. Validation du formulaire de contact ---------- */
const formulaire = document.getElementById("formulaire-contact");
const confirmation = document.getElementById("confirmation");

// Affiche l'erreur sous le champ (ou l'efface si le message est vide)
function afficherErreur(champ, message) {
  document.getElementById("erreur-" + champ.id).textContent = message;
  champ.classList.toggle("invalide", message !== "");
  champ.setAttribute("aria-invalid", message !== "");
}

function verifierNom(champ) {
  const valide = champ.value.trim().length >= 2;
  afficherErreur(champ, valide ? "" : "Écrivez votre nom (2 caractères minimum).");
  return valide;
}

function verifierEmail(champ) {
  // Format attendu : texte @ texte . texte, sans espace
  const formatEmail = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  const valide = formatEmail.test(champ.value.trim());
  afficherErreur(champ, valide ? "" : "Écrivez une adresse complète, par exemple nom@domaine.tn.");
  return valide;
}

function verifierMessage(champ) {
  const valide = champ.value.trim().length >= 10;
  afficherErreur(champ, valide ? "" : "Écrivez un message d'au moins 10 caractères.");
  return valide;
}

formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault(); // empêche le rechargement de la page

  // Les trois vérifications sont faites pour afficher toutes les erreurs d'un coup
  const nomValide = verifierNom(formulaire.elements.nom);
  const emailValide = verifierEmail(formulaire.elements.email);
  const messageValide = verifierMessage(formulaire.elements.message);

  if (nomValide && emailValide && messageValide) {
    confirmation.textContent =
      "Formulaire correct. Ce site n'a pas de serveur : le message n'est pas réellement envoyé.";
    formulaire.reset();
  } else {
    confirmation.textContent = "";
    formulaire.querySelector(".invalide").focus();
  }
});
