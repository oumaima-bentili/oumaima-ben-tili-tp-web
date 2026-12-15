"use strict";

/*
  Longueur et masse : chaque unité a un facteur vers l'unité de base
  (le mètre et le gramme). La température a ses propres formules.
*/
const UNITES = {
  longueur: {
    mm: { nom: "millimètre (mm)", facteur: 0.001 },
    cm: { nom: "centimètre (cm)", facteur: 0.01 },
    m: { nom: "mètre (m)", facteur: 1 },
    km: { nom: "kilomètre (km)", facteur: 1000 },
    po: { nom: "pouce (po)", facteur: 0.0254 },
    pi: { nom: "pied (pi)", facteur: 0.3048 },
    mi: { nom: "mile (mi)", facteur: 1609.344 }
  },
  masse: {
    mg: { nom: "milligramme (mg)", facteur: 0.001 },
    g: { nom: "gramme (g)", facteur: 1 },
    kg: { nom: "kilogramme (kg)", facteur: 1000 },
    t: { nom: "tonne (t)", facteur: 1000000 },
    oz: { nom: "once (oz)", facteur: 28.349523125 },
    lb: { nom: "livre (lb)", facteur: 453.59237 }
  },
  temperature: {
    "°C": { nom: "degré Celsius (°C)" },
    "°F": { nom: "degré Fahrenheit (°F)" },
    K: { nom: "kelvin (K)" }
  }
};

// Unités sélectionnées quand on choisit une catégorie : [départ, arrivée]
const UNITES_PAR_DEFAUT = {
  longueur: ["m", "cm"],
  masse: ["kg", "g"],
  temperature: ["°C", "°F"]
};

const formulaire = document.getElementById("convertisseur");
const champValeur = document.getElementById("valeur");
const listeDepart = document.getElementById("unite-depart");
const listeArrivee = document.getElementById("unite-arrivee");
const boutonInverser = document.getElementById("bouton-inverser");
const resultat = document.getElementById("resultat");
const erreur = document.getElementById("erreur-valeur");

/* ---------- Calculs ---------- */
function versCelsius(valeur, unite) {
  if (unite === "°F") {
    return (valeur - 32) * 5 / 9;
  }
  if (unite === "K") {
    return valeur - 273.15;
  }
  return valeur;
}

function depuisCelsius(valeur, unite) {
  if (unite === "°F") {
    return valeur * 9 / 5 + 32;
  }
  if (unite === "K") {
    return valeur + 273.15;
  }
  return valeur;
}

function convertir(valeur, categorie, depart, arrivee) {
  if (categorie === "temperature") {
    return depuisCelsius(versCelsius(valeur, depart), arrivee);
  }
  // Exemple : 2 km vers cm = 2 × 1000 / 0,01
  const unites = UNITES[categorie];
  return valeur * unites[depart].facteur / unites[arrivee].facteur;
}

// Arrondit et écrit le nombre à la française (1 234,5)
function formaterNombre(nombre) {
  const tresPetit = nombre !== 0 && Math.abs(nombre) < 0.01;
  // Un très petit nombre garde 4 chiffres utiles, sinon il s'afficherait 0
  const options = tresPetit ? { maximumSignificantDigits: 4 } : { maximumFractionDigits: 4 };
  return nombre.toLocaleString("fr-FR", options);
}

/* ---------- Affichage ---------- */
function categorieChoisie() {
  return formulaire.elements.categorie.value;
}

function remplirListe(liste, categorie, uniteSelectionnee) {
  liste.replaceChildren();
  for (const symbole in UNITES[categorie]) {
    const option = document.createElement("option");
    option.value = symbole;
    option.textContent = UNITES[categorie][symbole].nom;
    liste.append(option);
  }
  liste.value = uniteSelectionnee;
}

function changerCategorie() {
  const categorie = categorieChoisie();
  remplirListe(listeDepart, categorie, UNITES_PAR_DEFAUT[categorie][0]);
  remplirListe(listeArrivee, categorie, UNITES_PAR_DEFAUT[categorie][1]);
  afficherResultat();
}

function afficherErreur(message) {
  erreur.textContent = message;
  champValeur.classList.toggle("invalide", message !== "");
  champValeur.setAttribute("aria-invalid", message !== "");
}

function afficherResultat() {
  // On accepte la virgule française : « 2,5 » devient « 2.5 »
  const saisie = champValeur.value.trim().replace(",", ".");
  const valeur = Number(saisie);

  // Attention : Number("") vaut 0, il faut donc tester le champ vide à part
  if (saisie === "") {
    afficherErreur("Saisissez une valeur à convertir.");
    resultat.textContent = "";
    return;
  }
  if (!Number.isFinite(valeur)) {
    afficherErreur("Saisissez un nombre, par exemple 12,5.");
    resultat.textContent = "";
    return;
  }

  afficherErreur("");
  const depart = listeDepart.value;
  const arrivee = listeArrivee.value;
  const valeurConvertie = convertir(valeur, categorieChoisie(), depart, arrivee);
  resultat.textContent =
    formaterNombre(valeur) + " " + depart + " = " + formaterNombre(valeurConvertie) + " " + arrivee;
}

/* ---------- Événements ---------- */
champValeur.addEventListener("input", afficherResultat); // à chaque caractère saisi
listeDepart.addEventListener("change", afficherResultat);
listeArrivee.addEventListener("change", afficherResultat);

formulaire.elements.categorie.forEach(function (boutonRadio) {
  boutonRadio.addEventListener("change", changerCategorie);
});

boutonInverser.addEventListener("click", function () {
  const ancienDepart = listeDepart.value;
  listeDepart.value = listeArrivee.value;
  listeArrivee.value = ancienDepart;
  afficherResultat();
});

// La touche Entrée ne doit pas recharger la page
formulaire.addEventListener("submit", function (evenement) {
  evenement.preventDefault();
});

// Premier affichage
changerCategorie();
