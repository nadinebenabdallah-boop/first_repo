// ==========================================
// 1. LOCAL STORAGE KEYS & SAFE READ/WRITE
// All data stays in the browser (no backend).
// ==========================================
const CLE_FAVORIS = "petconnect-favorites";
const CLE_DEMANDES = "petconnect-requests";
const CLE_MESSAGES = "petconnect-contact-messages";

// Reads a value from localStorage; returns fallback if missing or corrupted
function lire(cle, valeurParDefaut) {
  try {
    const texte = localStorage.getItem(cle);
    if (texte === null) {
      return valeurParDefaut;
    }
    return JSON.parse(texte);
  } catch (erreur) {
    console.error("Lecture impossible pour :", cle, erreur);
    return valeurParDefaut;
  }
}

// Converts a JS value to JSON text and saves it in localStorage
function enregistrer(cle, valeur) {
  try {
    localStorage.setItem(cle, JSON.stringify(valeur));
    return true;
  } catch (erreur) {
    console.error("Enregistrement impossible pour :", cle, erreur);
    return false;
  }
}

// ==========================================
// 2. FAVORITES MANAGEMENT
// ==========================================

// Returns the saved list of favorite animal IDs as an array
function favoris() {
  const liste = lire(CLE_FAVORIS, []);
  if (Array.isArray(liste)) {
    return liste;
  }
  return [];
}

// Adds or removes an animal ID from favorites, then saves
function changerFavori(id) {
  const listeActuelle = favoris();
  const position = listeActuelle.indexOf(id);

  // Copy the array first so we don't mutate it unexpectedly
  const nouvelleListe = listeActuelle.slice();

  if (position === -1) {
    // Not in favorites yet -> add it
    nouvelleListe.push(id);
  } else {
    // Already in favorites -> remove 1 item at that index
    nouvelleListe.splice(position, 1);
  }

  const ok = enregistrer(CLE_FAVORIS, nouvelleListe);
  if (!ok) {
    alert("Impossible d'enregistrer les favoris dans ce navigateur.");
  }
}

// Updates every ".favorite-count" badge/link on the page
function afficherCompteurFavoris() {
  const nombre = favoris().length;
  const compteurs = document.querySelectorAll(".favorite-count");

  for (let i = 0; i < compteurs.length; i++) {
    compteurs[i].textContent = nombre;
  }
}

// ==========================================
// 3. HTML ESCAPING & CARD RENDERING
// ==========================================

// Escapes special characters so data text cannot break HTML tags
function texteSecurise(texte) {
  return String(texte)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#39;");
}

// Builds HTML markup for one animal card
function carteAnimal(animal) {
  const estFavori = favoris().includes(animal.id);
  const lienProfil = "animal.html?id=" + encodeURIComponent(animal.id);
  const texteAge = animal.age > 1 ? "ans" : "an";

  let classeStatut = "";
  if (animal.status === "Adopté") {
    classeStatut = "status-adopted";
  }

  let iconeCoeur = "♡";
  let labelFavori = "Ajouter aux favoris : " + texteSecurise(animal.name);
  if (estFavori) {
    iconeCoeur = "♥";
    labelFavori = "Retirer des favoris : " + texteSecurise(animal.name);
  }

  return `
    <article class="animal-card">
      <div class="animal-picture ${texteSecurise(animal.color)}">
        <a class="animal-image-link" href="${lienProfil}">
          <img
            class="animal-photo"
            src="${texteSecurise(animal.image)}"
            alt="Photo de ${texteSecurise(animal.name)}, ${texteSecurise(animal.species.toLowerCase())}"
            loading="lazy"
          >
        </a>
        <button
          class="favorite-button"
          type="button"
          data-favori="${texteSecurise(animal.id)}"
          aria-label="${labelFavori}"
          aria-pressed="${estFavori}"
        >${iconeCoeur}</button>
      </div>
      <div class="animal-card-content">
        <span class="status-badge ${classeStatut}">${texteSecurise(animal.status)}</span>
        <h3>${texteSecurise(animal.name)}</h3>
        <p class="animal-facts">
          ${texteSecurise(animal.species)} · ${animal.age} ${texteAge} ·
          ${texteSecurise(animal.size.toLowerCase())} · ${texteSecurise(animal.location)}
        </p>
        <a class="text-link" href="${lienProfil}">Découvrir son profil →</a>
      </div>
    </article>
  `;
}

// Inserts a list of animal cards into a given container element
function afficherCartes(conteneur, liste) {
  if (!conteneur) return;

  let html = "";
  for (let i = 0; i < liste.length; i++) {
    html = html + carteAnimal(liste[i]);
  }
  conteneur.innerHTML = html;
}

// ==========================================
// 4. PAGE VIEWS (HOME, CATALOG, DETAIL, FAVORITES)
// ==========================================

// Home page: show up to 3 available animals
function afficherAccueil() {
  const conteneur = document.querySelector("#featured-animals");
  if (!conteneur) return;

  const disponibles = animaux.filter(function (animal) {
    return animal.status === "Disponible";
  });
  const vedettes = disponibles.slice(0, 3);

  afficherCartes(conteneur, vedettes);
}

// Converts numeric age into a filter group key
function groupeAge(age) {
  if (age < 2) return "young";
  if (age <= 7) return "adult";
  return "senior";
}

// Catalog page: filter by search/criteria and sort by age
function afficherCatalogue() {
  const conteneur = document.querySelector("#animal-list");
  if (!conteneur) return;

  const recherche = document.querySelector("#search-name").value.trim().toLowerCase();
  const espece = document.querySelector("#filter-species").value;
  const age = document.querySelector("#filter-age").value;
  const taille = document.querySelector("#filter-size").value;
  const statut = document.querySelector("#filter-status").value;
  const ordre = document.querySelector("#sort-age").value;

  const resultats = animaux.filter(function (animal) {
    const correspondNom = animal.name.toLowerCase().includes(recherche);
    const correspondEspece = espece === "" || animal.species === espece;
    const correspondAge = age === "" || groupeAge(animal.age) === age;
    const correspondTaille = taille === "" || animal.size === taille;
    const correspondStatut = statut === "" || animal.status === statut;

    return (
      correspondNom &&
      correspondEspece &&
      correspondAge &&
      correspondTaille &&
      correspondStatut
    );
  });

  // Sort ascending (youngest first) or descending (oldest first)
  resultats.sort(function (a, b) {
    if (ordre === "asc") {
      return a.age - b.age;
    }
    return b.age - a.age;
  });

  afficherCartes(conteneur, resultats);

  const texteCompte = resultats.length === 1 ? "animal trouvé" : "animaux trouvés";
  document.querySelector("#results-count").textContent = resultats.length + " " + texteCompte;
  document.querySelector("#empty-results").hidden = resultats.length > 0;
}

// Detail page: read ?id=... from URL and show that animal's profile
function afficherFiche() {
  const conteneur = document.querySelector("#animal-detail");
  if (!conteneur) return;

  const parametresUrl = new URLSearchParams(window.location.search);
  const id = parametresUrl.get("id");

  const animal = animaux.find(function (element) {
    return element.id === id;
  });

  if (!animal) {
    conteneur.innerHTML =
      '<p class="empty-state">Profil introuvable. <a class="text-link" href="animaux.html">Retour aux animaux</a></p>';
    return;
  }

  const estFavori = favoris().includes(animal.id);
  const lienAdoption = "adoption.html?animal=" + encodeURIComponent(animal.id);
  const texteAge = animal.age > 1 ? "ans" : "an";

  let classeStatut = "";
  if (animal.status === "Adopté") {
    classeStatut = "status-adopted";
  }

  let boutonAdoption = "";
  if (animal.status === "Disponible") {
    boutonAdoption = `<a class="button button-primary" href="${lienAdoption}">Demander l'adoption</a>`;
  }

  let texteBoutonFavori = "♡ Ajouter aux favoris";
  if (estFavori) {
    texteBoutonFavori = "♥ Retirer des favoris";
  }

  conteneur.innerHTML = `
    <article class="profile-layout">
      <div class="profile-picture ${texteSecurise(animal.color)}">
        <img
          class="profile-photo"
          src="${texteSecurise(animal.image)}"
          alt="Photo de ${texteSecurise(animal.name)}, ${texteSecurise(animal.species.toLowerCase())}"
        >
      </div>
      <div class="profile-info">
        <span class="status-badge ${classeStatut}">${texteSecurise(animal.status)}</span>
        <h1>Bonjour, moi c'est ${texteSecurise(animal.name)} !</h1>
        <p class="profile-facts">
          ${texteSecurise(animal.species)} · ${animal.age} ${texteAge} ·
          ${texteSecurise(animal.size)} · ${texteSecurise(animal.sex)} ·
          ${texteSecurise(animal.location)}
        </p>
        <h2>Mon caractère</h2>
        <p>${texteSecurise(animal.description)}</p>
        <p>${texteSecurise(animal.temperament)}</p>
        <h2>Ce dont j'ai besoin</h2>
        <p>${texteSecurise(animal.needs)}</p>
        <div class="profile-actions">
          <button class="button button-light" type="button" data-favori="${texteSecurise(animal.id)}">
            ${texteBoutonFavori}
          </button>
          ${boutonAdoption}
        </div>
      </div>
    </article>
  `;
}

// Favorites page: show only animals saved in localStorage
function afficherFavoris() {
  const conteneur = document.querySelector("#favorite-list");
  if (!conteneur) return;

  const listeIds = favoris();
  const animauxFavoris = animaux.filter(function (animal) {
    return listeIds.includes(animal.id);
  });

  afficherCartes(conteneur, animauxFavoris);
  document.querySelector("#empty-favorites").hidden = animauxFavoris.length > 0;
}

// ==========================================
// 5. FORMS (ADOPTION & CONTACT)
// ==========================================

// Populates adoption dropdown, shows review step, and saves locally
function preparerFormulaireAdoption() {
  const formulaire = document.querySelector("#adoption-form");
  if (!formulaire) return;

  const choixAnimal = formulaire.elements.animalId;
  const disponibles = animaux.filter(function (animal) {
    return animal.status === "Disponible";
  });

  for (let i = 0; i < disponibles.length; i++) {
    const animal = disponibles[i];
    const option = document.createElement("option");
    option.value = animal.id;
    option.textContent = animal.name + " — " + animal.species;
    choixAnimal.appendChild(option);
  }

  // Pre-select animal if "?animal=..." is in the URL and available
  const animalChoisi = new URLSearchParams(window.location.search).get("animal");
  const existeEtDisponible = disponibles.some(function (animal) {
    return animal.id === animalChoisi;
  });
  if (existeEtDisponible) {
    choixAnimal.value = animalChoisi;
  }

  const message = document.querySelector("#adoption-message");
  const recapitulatif = document.querySelector("#adoption-review");

  formulaire.addEventListener("submit", function (event) {
    event.preventDefault();

    // Uses built-in HTML5 form validation before continuing
    if (!formulaire.reportValidity()) {
      return;
    }

    const animal = animaux.find(function (element) {
      return element.id === choixAnimal.value;
    });

    if (!animal || animal.status !== "Disponible") {
      message.textContent = "Choisissez un animal disponible.";
      message.className = "form-message error-message";
      return;
    }

    const referenceCourte = String(Date.now()).slice(-7);
    const demande = {
      reference: "PC-" + referenceCourte,
      animalId: animal.id,
      firstName: formulaire.elements.firstName.value.trim(),
      lastName: formulaire.elements.lastName.value.trim(),
      email: formulaire.elements.email.value.trim(),
      phone: formulaire.elements.phone.value.trim(),
      home: formulaire.elements.home.value,
      experience: formulaire.elements.experience.value,
      motivation: formulaire.elements.motivation.value.trim(),
      date: new Date().toLocaleDateString("fr-FR")
    };

    recapitulatif.hidden = false;
    recapitulatif.innerHTML = `
      <h3>Vérifiez votre demande</h3>
      <p>
        ${texteSecurise(demande.firstName)} ${texteSecurise(demande.lastName)} souhaite accueillir
        ${texteSecurise(animal.name)}. Logement : ${texteSecurise(demande.home)}.
        Référence : ${texteSecurise(demande.reference)}.
      </p>
      <button class="button button-primary" type="button" id="confirm-request">
        Confirmer l'enregistrement local
      </button>
    `;

    message.textContent = "Vérifiez le récapitulatif, puis confirmez pour enregistrer la demande sur cet appareil.";
    message.className = "form-message";

    const boutonConfirmer = document.querySelector("#confirm-request");
    boutonConfirmer.addEventListener("click", function () {
      const demandesExistantes = lire(CLE_DEMANDES, []);
      const listeMiseAJour = Array.isArray(demandesExistantes) ? demandesExistantes.slice() : [];
      listeMiseAJour.push(demande);

      const ok = enregistrer(CLE_DEMANDES, listeMiseAJour);
      if (!ok) {
        message.textContent = "Impossible d'enregistrer la demande dans ce navigateur.";
        message.className = "form-message error-message";
        return;
      }

      formulaire.reset();
      recapitulatif.hidden = true;
      message.textContent = "Demande enregistrée localement. Référence : " + demande.reference + ".";
      message.className = "form-message success-message";
    });
  });
}

// Validates and saves contact messages locally in localStorage
function preparerFormulaireContact() {
  const formulaire = document.querySelector("#contact-form");
  if (!formulaire) return;

  const message = document.querySelector("#contact-message");

  formulaire.addEventListener("submit", function (event) {
    event.preventDefault();

    if (!formulaire.reportValidity()) {
      return;
    }

    const nouveauMessage = {
      name: formulaire.elements.name.value.trim(),
      email: formulaire.elements.email.value.trim(),
      subject: formulaire.elements.subject.value.trim(),
      message: formulaire.elements.message.value.trim(),
      date: new Date().toLocaleDateString("fr-FR")
    };

    const messagesExistants = lire(CLE_MESSAGES, []);
    const listeMiseAJour = Array.isArray(messagesExistants) ? messagesExistantes.slice() : [];
    listeMiseAJour.push(nouveauMessage);

    const ok = enregistrer(CLE_MESSAGES, listeMiseAJour);
    if (!ok) {
      message.textContent = "Impossible d'enregistrer le message dans ce navigateur.";
      message.className = "form-message error-message";
      return;
    }

    formulaire.reset();
    message.textContent = "Message enregistré localement. Aucun email n'a été envoyé.";
    message.className = "form-message success-message";
  });
}

// ==========================================
// 6. STARTUP & EVENT LISTENERS
// ==========================================

// Re-renders the active page view after a favorite is toggled
function rafraichirVueActive(page) {
  afficherCompteurFavoris();
  if (page === "home") afficherAccueil();
  if (page === "catalog") afficherCatalogue();
  if (page === "detail") afficherFiche();
  if (page === "favorites") afficherFavoris();
}

document.addEventListener("DOMContentLoaded", function () {
  const page = document.body.dataset.page;

  rafraichirVueActive(page);

  // Live filtering and sorting on the catalog page
  const filtres = document.querySelector("#animal-filters");
  if (filtres) {
    filtres.addEventListener("input", afficherCatalogue);
    filtres.addEventListener("change", afficherCatalogue);
    filtres.addEventListener("reset", function () {
      // Wait one tick so form inputs return to default values first
      setTimeout(afficherCatalogue, 0);
    });
  }

  // Event delegation: handles clicks on any "[data-favori]" button
  document.addEventListener("click", function (event) {
    const bouton = event.target.closest("[data-favori]");
    if (!bouton) return;

    changerFavori(bouton.dataset.favori);
    rafraichirVueActive(document.body.dataset.page);
  });

  preparerFormulaireAdoption();
  preparerFormulaireContact();
});