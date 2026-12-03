
// ============================================================
// LYA — CLAVIER VIRTUEL MULTILINGUE
// ============================================================

let clavier = null;
let champActif = null;

const NOMS_LANGUES = {
  fr: "Français",
  en: "English",
  es: "Español",
  ar: "العربية",
  zh: "中文",
  tr: "Türkçe",
  sw: "Kiswahili"
};

// Dispositions de secours si la bibliothèque des layouts
// n'est pas chargée.
const DISPOSITIONS_SECOURS = {
  fr: ["a z e r t y u i o p", "q s d f g h j k l m", "{shift} w x c v b n , . {bksp}", "{space} {enter}"],
  en: ["q w e r t y u i o p", "a s d f g h j k l", "{shift} z x c v b n m {bksp}", "{space} {enter}"],
  es: ["q w e r t y u i o p", "a s d f g h j k l ñ", "{shift} z x c v b n m {bksp}", "{space} {enter}"],
  ar: ["ض ص ث ق ف غ ع ه خ ح ج", "ش س ي ب ل ا ت ن م ك", "{shift} ئ ء ؤ ر لا ى ة و {bksp}", "{space} {enter}"],
  zh: ["q w e r t y u i o p", "a s d f g h j k l", "{shift} z x c v b n m {bksp}", "{space} {enter}"],
  tr: ["q w e r t y u ı o p ğ ü", "a s d f g h j k l ş i", "{shift} z x c v b n m ö ç {bksp}", "{space} {enter}"],
  sw: ["q w e r t y u i o p", "a s d f g h j k l", "{shift} z x c v b n m {bksp}", "{space} {enter}"]
};

function obtenirElement(id) {
  return document.getElementById(id);
}

function obtenirLangueActuelle() {
  return obtenirElement("langue")?.value ||
         detecterLangueNavigateur();
}

function obtenirDisposition(langue) {
  const layouts = window.SimpleKeyboardLayouts;
  const noms = {
    fr: "french",
    en: "english",
    es: "spanish",
    ar: "arabic",
    zh: "chinese",
    tr: "turkish",
    sw: "english"
  };

  if (layouts && layouts[noms[langue]]) {
    return layouts[noms[langue]];
  }

  return {
    default: DISPOSITIONS_SECOURS[langue] ||
            DISPOSITIONS_SECOURS.fr
  };
}

function initialiserClavier(langue = "fr") {
  const constructeur =
    window.SimpleKeyboard?.default ||
    window.SimpleKeyboard;

  const conteneur = document.querySelector(".simple-keyboard");

  if (!conteneur) {
    console.error("LYA : conteneur .simple-keyboard introuvable.");
    return;
  }

  if (!constructeur) {
    console.error("LYA : bibliothèque SimpleKeyboard non chargée.");
    return;
  }

  const options = {
    onChange: insererTexteClavier,
    onKeyPress: gererBoutonClavier,
    layoutName: "default",
    layout: obtenirDisposition(langue),
    display: {
      "{bksp}": "⌫",
      "{enter}": "Entrée",
      "{shift}": "Maj",
      "{space}": "Espace"
    },
    physicalKeyboardHighlight: true,
    mergeDisplay: true
  };

  if (!clavier) {
    clavier = new constructeur(options);
  } else {
    clavier.setOptions(options);
  }

  const badge = obtenirElement("clavierLangue");
  if (badge) {
    badge.textContent = NOMS_LANGUES[langue] || langue;
  }
}

function insererTexteClavier(texte) {
  if (!champActif) return;

  champActif.value = texte;

  champActif.dispatchEvent(
    new Event("input", { bubbles: true })
  );
}

function gererBoutonClavier(bouton) {
  if (!clavier) return;

  if (bouton === "{shift}" || bouton === "{lock}") {
    const actuel = clavier.options.layoutName;

    clavier.setOptions({
      layoutName: actuel === "default" ? "shift" : "default"
    });
  }

  if (bouton === "{enter}" && champActif) {
    champActif.dispatchEvent(
      new Event("change", { bubbles: true })
    );
  }
}

function activerClavierSurChamp(event) {
  const champ = event.target;

  if (!(champ instanceof HTMLInputElement ||
        champ instanceof HTMLTextAreaElement)) {
    return;
  }

  if (champ instanceof HTMLInputElement) {
    const typesAutorises = [
      "text", "search", "url", "tel", "password"
    ];

    if (!typesAutorises.includes(champ.type)) return;
  }

  if (!clavier) {
    initialiserClavier(obtenirLangueActuelle());
  }

  if (!clavier) return;

  document.querySelectorAll(".champ-clavier").forEach(element => {
    element.classList.remove("champ-clavier");
  });

  champActif = champ;
  champ.classList.add("champ-clavier");

  clavier.setInput(champ.value || "");
}

function detecterLangueNavigateur() {
  const langue = (navigator.language || "fr")
    .slice(0, 2)
    .toLowerCase();

  return NOMS_LANGUES[langue] ? langue : "fr";
}

// À appeler après chaque changement de langue dans LYA.
function synchroniserClavierAvecLangue(langue) {
  initialiserClavier(langue);
}

// ---------- Numéros d'urgence ----------
const NUMEROS = {
  FR: { urgence: "15 ou 112", pompiers: "18", police: "17" },
  SN: { urgence: "1515", pompiers: "18" },
  MA: { urgence: "14 ou 112", pompiers: "15", police: "19" },
  ML: { urgence: "15 ou 112", pompiers: "18" },
  CI: { urgence: "14 ou 112", pompiers: "18", police: "17" },
  CM: { urgence: "112", pompiers: "17", police: "17" },
  international: { urgence: "112" }
};
document.addEventListener("DOMContentLoaded", () => {
  /* Détecte la langue du navigateur, puis applique la langue de Lya. */
  const langueDetectee = detecterLangueNavigateur();

  appliquerLangue(langueDetectee);

  /* Crée le clavier virtuel dans la langue détectée. */
  initialiserClavier(langueDetectee);

  /* Le clavier s’active quand l’utilisateur clique dans un champ. */
  document.addEventListener("focusin", activerClavierSurChamp);

  initTheme();
  afficherQuestionsMtc();
  afficherNumeros();

  /* ... garde ici tout le reste de tes écouteurs existants ... */
});
currentLang = langue;
/* Met à jour le clavier virtuel selon la langue choisie. */
if (typeof initialiserClavier === "function") {
  initialiserClavier(langue);
}

// ---------- Phrases multilingues ----------
const PHRASES = {
  douleur_localisee: {
    fr: "J'ai très mal au niveau de : [ZONE].",
    en: "I have severe pain in my: [ZONE].",
    es: "Tengo mucho dolor en: [ZONE].",
    ar: "لدي ألم شديد في: [ZONE].",
    zh: "我的[ZONE]非常疼。",
    hi: "मुझे [ZONE] में बहुत दर्द है।",
    wo: "Sama [ZONE] dafa metti lool."
  },
  urgence: {
    fr: "J'ai besoin d'aide médicale urgente.",
    en: "I need urgent medical help.",
    es: "Necesito ayuda médica urgente.",
    ar: "أحتاج إلى مساعدة طبية عاجلة.",
    zh: "我需要紧急医疗帮助。",
    hi: "मुझे तत्काल चिकित्सा सहायता चाहिए।",
    wo: "Maa ngi soxla wallu ngir ak tawat."
  },
  douleur: {
    fr: "J'ai très mal.",
    en: "I am in severe pain.",
    es: "Tengo mucho dolor.",
    ar: "أشعر بألم شديد.",
    zh: "我很疼。",
    hi: "मुझे बहुत दर्द है।",
    wo: "Sama yaram dafa metti lool."
  },
  respiration: {
    fr: "J'ai du mal à respirer.",
    en: "I have difficulty breathing.",
    es: "Me cuesta respirar.",
    ar: "أجد صعوبة في التنفس.",
    zh: "我呼吸困难。",
    hi: "मुझे सांस लेने में तकलीफ हो रही है।",
    wo: "Manuma wommat bu baax."
  },
  allergie: {
    fr: "Je pense avoir une réaction allergique grave.",
    en: "I think I am having a severe allergic reaction.",
    es: "Creo que tengo una reacción alérgica grave.",
    ar: "أعتقد أن لديّ رد فعل تحسسي شديد.",
    zh: "我认为我出现了严重过敏反应。",
    hi: "मुझे लगता है कि मुझे गंभीर एलर्जी है।",
    wo: "Sama yaram dafa naqar lool."
  }
}; // <-- accolade manquante corrigée

// ---------- Zones de douleur ----------
const ZONES_DOULEUR = {
  fr: {
    "Tête": "la tête", "Gorge": "la gorge", "Poitrine": "la poitrine",
    "Ventre": "le ventre", "Dos": "le dos", "Bras": "le bras",
    "Jambe": "la jambe", "Autre": "une autre zone",
    "Je ne sais pas": "une zone que je ne peux pas préciser"
  },
  en: {
    "Tête": "head", "Gorge": "throat", "Poitrine": "chest",
    "Ventre": "abdomen", "Dos": "back", "Bras": "arm",
    "Jambe": "leg", "Autre": "another area",
    "Je ne sais pas": "an area I cannot specify"
  },
  es: {
    "Tête": "la cabeza", "Gorge": "la garganta", "Poitrine": "el pecho",
    "Ventre": "el abdomen", "Dos": "la espalda", "Bras": "el brazo",
    "Jambe": "la pierna", "Autre": "otra zona",
    "Je ne sais pas": "una zona que no puedo precisar"
  },
  ar: {
    "Tête": "الرأس", "Gorge": "الحلق", "Poitrine": "الصدر",
    "Ventre": "البطن", "Dos": "الظهر", "Bras": "الذراع",
    "Jambe": "الساق", "Autre": "منطقة أخرى",
    "Je ne sais pas": "منطقة لا أستطيع تحديدها"
  },
  zh: {
    "Tête": "头部", "Gorge": "喉咙", "Poitrine": "胸部",
    "Ventre": "腹部", "Dos": "背部", "Bras": "手臂",
    "Jambe": "腿部", "Autre": "其他部位",
    "Je ne sais pas": "无法确定的部位"
  },
  hi: {
    "Tête": "सिर", "Gorge": "गला", "Poitrine": "छाती",
    "Ventre": "पेट", "Dos": "पीठ", "Bras": "बांह",
    "Jambe": "पैर", "Autre": "अन्य स्थान",
    "Je ne sais pas": "एक स्थान जिसे मैं नहीं बता सकता"
  },
  wo: {
    "Tête": "bopp", "Gorge": "gàddaay", "Poitrine": "xol",
    "Ventre": "biir", "Dos": "rin", "Bras": "loxo",
    "Jambe": "tàngal", "Autre": "benn bérëg",
    "Je ne sais pas": "benn bérëg bu maa xamul"
  }
}; // <-- accolade manquante corrigée

// ---------- Signes graves ----------
const SIGNES_GRAVES = [
  { mots: ["douleur poitrine", "mal poitrine", "oppression", "poitrine serree"],
    message: "Douleur ou oppression thoracique : appelez immédiatement les urgences." },
  { mots: ["difficulte respirer", "difficulte a respirer", "essouffle", "etouffe", "suffoque"],
    message: "Difficulté à respirer : appelez immédiatement les urgences." },
  { mots: ["perte connaissance", "evanoui", "inconscient", "syncope"],
    message: "Perte de connaissance : appelez immédiatement les urgences." },
  { mots: ["convulsion", "crise epilepsie"],
    message: "Convulsions : appelez immédiatement les urgences." },
  { mots: ["visage paralys", "bras faible", "parole trouble", "bouche torde", "paralysie"],
    message: "Signes possibles d'accident vasculaire cérébral : appelez immédiatement les urgences." },
  { mots: ["confus", "desorient", "delire"],
    message: "Confusion soudaine : consultez en urgence." },
  { mots: ["saigne beaucoup", "hemorragie", "sang abondant"],
    message: "Saignement abondant : appelez immédiatement les urgences." },
  { mots: ["vomit sang", "sang dans vomi", "selle noire", "sang dans selle"],
    message: "Saignement digestif possible : consultez en urgence." },
  { mots: ["fievre nuque raide", "nuque raide"],
    message: "Fièvre avec raideur de la nuque : consultez en urgence." },
  { mots: ["mal tete brutal", "pire mal tete", "mal tete intense soudain"],
    message: "Mal de tête brutal et intense : consultez en urgence." },
  { mots: ["enceinte saigne", "enceinte mal ventre", "perte eaux"],
    message: "Saignement, douleur abdominale ou perte de liquide pendant la grossesse : consultez en urgence." },
  { mots: ["bebe ne reagit pas", "bebe mou", "bebe inconscient"],
    message: "Bébé qui ne réagit pas : appelez immédiatement les urgences." },
  { mots: ["veux mourir", "suicide", "me tuer", "plus envie de vivre"],
    message: "Détresse immédiate : appelez les urgences ou un numéro d'aide local. Ne restez pas seul·e si possible." },
  { mots: ["overdose", "intoxication", "trop pris medicament"],
    message: "Intoxication possible : appelez immédiatement les urgences ou un centre antipoison." }
];

// ---------- Signes à surveiller ----------
const SIGNES_A_SURVEILLER = [
  { mots: ["fievre", "38", "39"],
    message: "Fièvre : surveillez l'évolution. Consultez si elle persiste, s'aggrave ou s'accompagne de signes inhabituels." },
  { mots: ["mal gorge", "gorge", "avaler"],
    message: "Douleur de gorge : hydratation et repos. Consultez si difficulté à avaler, respiration gênée ou aggravation." },
  { mots: ["toux", "tousse"],
    message: "Toux : surveillez. Consultez si elle persiste, s'aggrave ou s'accompagne d'essoufflement." },
  { mots: ["ventre", "nausee", "diarrhee", "constipation"],
    message: "Troubles digestifs : hydratation et repos. Consultez si douleur intense, sang, déshydratation ou persistance." },
  { mots: ["fatigue", "epuise", "faible"],
    message: "Fatigue : repos et hydratation. Consultez si elle persiste ou s'accompagne d'autres symptômes." },
  { mots: ["mal tete", "migraine", "cephalee"],
    message: "Mal de tête : repos et hydratation. Consultez si brutal, inhabituel, très intense ou associé à d'autres signes." }
];

// ---------- Questionnaire MTC ----------
const QUESTIONS_MTC = [
  { id: "localisation_douleur", texte: "Où avez-vous mal ?",
    options: ["Tête", "Gorge", "Poitrine", "Ventre", "Dos", "Bras", "Jambe", "Autre", "Je ne sais pas"] },
  { id: "securite_poitrine", texte: "Avez-vous actuellement une douleur ou une oppression dans la poitrine ?",
    options: ["Non", "Oui", "Je ne sais pas"], securite: true },
  { id: "securite_respiration", texte: "Avez-vous du mal à respirer ou une sensation d'étouffement ?",
    options: ["Non", "Oui", "Je ne sais pas"], securite: true },
  { id: "securite_conscience", texte: "Avez-vous perdu connaissance, êtes-vous confus·e ou avez-vous eu des convulsions récemment ?",
    options: ["Non", "Oui", "Je ne sais pas"], securite: true },
  { id: "securite_saignement", texte: "Avez-vous un saignement abondant ou du sang dans les vomissements, urines ou selles ?",
    options: ["Non", "Oui", "Je ne sais pas"], securite: true },
  { id: "energie", texte: "Comment décririez-vous votre énergie ces derniers jours ?",
    options: ["Plutôt bonne", "Fatigué·e, manque d'énergie", "Très fatigué·e, même après le repos", "Agité·e, nerveux·se", "Je ne sais pas"],
    tendances: { "Fatigué·e, manque d'énergie": ["fatigue", "vide"], "Très fatigué·e, même après le repos": ["fatigue", "vide"], "Agité·e, nerveux·se": ["tension", "chaleur"] } },
  { id: "temperature", texte: "Avez-vous plutôt tendance à avoir froid ou chaud ?",
    options: ["J'ai souvent froid, surtout les mains et les pieds", "J'ai souvent chaud", "J'alterne entre chaud et froid", "Ni l'un ni l'autre", "Je ne sais pas"],
    tendances: { "J'ai souvent froid, surtout les mains et les pieds": ["froid"], "J'ai souvent chaud": ["chaleur"], "J'alterne entre chaud et froid": ["alternance"] } },
  { id: "chaleur_interne", texte: "Avez-vous des bouffées de chaleur, des sueurs ou une sensation de chaleur interne ?",
    options: ["Non", "Parfois", "Souvent", "Je ne sais pas"],
    tendances: { "Parfois": ["chaleur"], "Souvent": ["chaleur"] } },
  { id: "soif", texte: "Avez-vous soif davantage que d'habitude ou la bouche sèche ?",
    options: ["Non", "Un peu", "Beaucoup", "Je ne sais pas"],
    tendances: { "Un peu": ["chaleur"], "Beaucoup": ["chaleur"] } },
  { id: "sommeil", texte: "Comment est votre sommeil actuellement ?",
    options: ["Bon", "Difficulté à m'endormir", "Réveils nocturnes", "Sommeil trop long ou fatigue au réveil", "Je ne sais pas"],
    tendances: { "Difficulté à m'endormir": ["tension", "chaleur"], "Réveils nocturnes": ["tension"], "Sommeil trop long ou fatigue au réveil": ["fatigue"] } },
  { id: "emotion", texte: "Quelle émotion domine le plus ces derniers temps ?",
    options: ["Aucune en particulier", "Stress ou inquiétude", "Colère ou irritation", "Tristesse", "Peur ou anxiété", "Je ne sais pas"],
    tendances: { "Stress ou inquiétude": ["tension"], "Colère ou irritation": ["tension", "chaleur"], "Tristesse": ["tristesse"], "Peur ou anxiété": ["tension"] } },
  { id: "tension", texte: "Vous sentez-vous souvent tendu·e, irritable ou sous pression ?",
    options: ["Non", "Parfois", "Souvent", "Je ne sais pas"],
    tendances: { "Parfois": ["tension"], "Souvent": ["tension"] } },
  { id: "digestion", texte: "Comment est votre digestion ?",
    options: ["Normale", "Ballonnements", "Digestion lente", "Nausées", "Diarrhée", "Constipation", "Je ne sais pas"],
    tendances: { "Ballonnements": ["digestion", "humidite"], "Digestion lente": ["digestion", "fatigue"], "Nausées": ["digestion"], "Diarrhée": ["digestion", "froid"], "Constipation": ["digestion", "chaleur"] } },
  { id: "douleur_abdo", texte: "Avez-vous une douleur ou une gêne abdominale ?",
    options: ["Non", "Légère", "Modérée", "Intense", "Je ne sais pas"],
    tendances: { "Légère": ["digestion"], "Modérée": ["digestion"], "Intense": ["digestion"] } },
  { id: "preferences_alimentaires", texte: "Préférez-vous habituellement les boissons ou aliments chauds ou froids ?",
    options: ["Chauds", "Froids", "Les deux, selon le moment", "Je ne sais pas"],
    tendances: { "Chauds": ["froid"], "Froids": ["chaleur"] } },
  { id: "lourdeur", texte: "Avez-vous une sensation de lourdeur, de gonflement ou de corps « lourd » ?",
    options: ["Non", "Parfois", "Souvent", "Je ne sais pas"],
    tendances: { "Parfois": ["humidite"], "Souvent": ["humidite"] } },
  { id: "douleur", texte: "Avez-vous une douleur actuellement ?",
    options: ["Non", "Légère", "Modérée", "Intense", "Je ne sais pas"] },
  { id: "type_douleur", texte: "Si oui, la douleur est plutôt :",
    options: ["Diffuse", "Fixe, toujours au même endroit", "Qui bouge ou change de place", "Picotements", "Pression ou oppression", "Je ne sais pas"],
    tendances: { "Fixe, toujours au même endroit": ["stagnation"], "Qui bouge ou change de place": ["circulation"], "Pression ou oppression": ["tension"] } },
  { id: "vertiges", texte: "Avez-vous des engourdissements, fourmillements ou vertiges ?",
    options: ["Non", "Parfois", "Souvent", "Je ne sais pas"],
    tendances: { "Parfois": ["circulation"], "Souvent": ["circulation"] } },
  { id: "langue_couleur", texte: "Avez-vous remarqué la couleur de votre langue ?",
    options: ["Rose pâle", "Pâle ou blanchâtre", "Rouge", "Foncée ou violacée", "Je ne sais pas"],
    tendances: { "Pâle ou blanchâtre": ["froid"], "Rouge": ["chaleur"], "Foncée ou violacée": ["stagnation"] } },
  { id: "langue_enduit", texte: "Avez-vous un enduit sur la langue ?",
    options: ["Fin et clair", "Épais et blanc", "Épais et jaune", "Très peu ou absent", "Je ne sais pas"],
    tendances: { "Épais et blanc": ["humidite", "froid"], "Épais et jaune": ["humidite", "chaleur"], "Très peu ou absent": ["chaleur"] } },
  { id: "gout", texte: "Avez-vous un goût particulier dans la bouche ?",
    options: ["Aucun", "Amer", "Acide", "Sucré", "Salé", "Métallique ou goût de sang", "Je ne sais pas"],
    tendances: { "Amer": ["chaleur"], "Acide": ["tension"], "Sucré": ["humidite"], "Salé": ["fatigue"] } },
  { id: "elimination", texte: "Comment décririez-vous vos urines et selles habituelles, sans détails personnels ?",
    options: ["Habituelles", "Urines foncées ou peu fréquentes", "Urines très claires ou fréquentes", "Selles molles ou diarrhée", "Selles dures ou constipation", "Je ne sais pas"],
    tendances: { "Urines foncées ou peu fréquentes": ["chaleur"], "Urines très claires ou fréquentes": ["froid"], "Selles molles ou diarrhée": ["froid", "digestion"], "Selles dures ou constipation": ["chaleur", "digestion"] } }
];

const LIBELLES_TENDANCES = {
  fr: { fatigue: "Fatigue et besoin de récupération", vide: "Sensation de manque d'énergie", froid: "Tendance à la sensation de froid", chaleur: "Tendance à la sensation de chaleur", tension: "Tension, stress ou agitation", tristesse: "Tristesse ou besoin de soutien émotionnel", digestion: "Digestion à surveiller", humidite: "Sensation de lourdeur ou de gonflement", stagnation: "Douleur ou gêne localisée", circulation: "Circulation ou sensations inhabituelles", alternance: "Alternance entre sensations de chaud et de froid" },
  en: { fatigue: "Fatigue and need for recovery", vide: "Feeling of low energy", froid: "Tendency to feel cold", chaleur: "Tendency to feel hot", tension: "Tension, stress or agitation", tristesse: "Sadness or need for emotional support", digestion: "Digestion to monitor", humidite: "Feeling of heaviness or bloating", stagnation: "Localised pain or discomfort", circulation: "Circulation or unusual sensations", alternance: "Alternating sensations of hot and cold" }
};

// ---------- Références DOM (centralisées) ----------
const el = {
  accueil: document.getElementById("accueil"),
  resultat: document.getElementById("resultat"),
  contenu: document.getElementById("resultat-contenu"),
  saisie: document.getElementById("saisie"),
  langue: document.getElementById("langue"),
  pays: document.getElementById("pays"),
  zoneTriage: document.getElementById("zone-triage"),
  zoneMtc: document.getElementById("zone-mtc"),
  questionsMtc: document.getElementById("questions-mtc"),
  geoCoords: document.getElementById("geo-coords"),
  geoErreur: document.getElementById("geo-erreur"),
  services: document.getElementById("services"),
  resultatsGeo: document.getElementById("resultats-geo"),
  btnAnalyser: document.getElementById("btn-analyser"),
  btnLocaliser: document.getElementById("btn-localiser"),
  btnImprimer: document.getElementById("btn-imprimer"),
  btnNouveau: document.getElementById("btn-nouveau")
};

let modeActif = "triage";
let position = null;

// Cache de normalisation pour éviter de recalculer
const cacheNormalisation = new Map();

// ---------- Utilitaires ----------
function normaliser(texte) {
  if (cacheNormalisation.has(texte)) return cacheNormalisation.get(texte);
  const resultat = texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ");
  cacheNormalisation.set(texte, resultat);
  return resultat;
}

// Pré-normalisation des listes de mots pour éviter la normalisation à chaque appel
const SIGNES_GRAVES_NORM = SIGNES_GRAVES.map(s => ({
  ...s,
  motsNorm: s.mots.map(normaliser)
}));
const SIGNES_A_SURVEILLER_NORM = SIGNES_A_SURVEILLER.map(s => ({
  ...s,
  motsNorm: s.mots.map(normaliser)
}));

function afficherNumeros(codePays) {
  const numeros = NUMEROS[codePays] || NUMEROS.international;
  let texte = "📞 Urgences : " + numeros.urgence;
  if (numeros.pompiers) texte += " · Pompiers : " + numeros.pompiers;
  if (numeros.police) texte += " · Police : " + numeros.police;
  return `<div class="numeros">${texte}</div>`;
}

function afficherPhrases(cle) {
  const phrase = PHRASES[cle];
  if (!phrase) return "";
  const langue = el.langue.value;
  const ordre = [langue, "fr", "en", "es", "ar", "zh", "hi", "wo"]
    .filter((v, i, arr) => phrase[v] && arr.indexOf(v) === i);
  return ordre.map(code => `
    <div class="phrase">
      <div class="phrase-langue">${code}</div>
      <div class="${code === "ar" ? "phrase-arabe" : ""}">${phrase[code]}</div>
    </div>
  `).join("");
}

// ---------- Affichage résultat générique ----------
function afficherResultat(html) {
  if (el.contenu) el.contenu.innerHTML = html;
  if (el.resultat) el.resultat.classList.remove("cache");
  if (el.accueil) el.accueil.classList.add("cache");
}

function retourAccueil() {
  el.resultat.classList.add("cache");
  el.accueil.classList.remove("cache");
  el.saisie.value = "";
}

// ---------- Analyse Triage ----------
function analyserTriage(texte) {
  const texteNormalise = normaliser(texte);
  for (const signe of SIGNES_GRAVES_NORM) {
    if (signe.motsNorm.some(mot => texteNormalise.includes(mot))) {
      return { niveau: "rouge", message: signe.message };
    }
  }
  for (const signe of SIGNES_A_SURVEILLER_NORM) {
    if (signe.motsNorm.some(mot => texteNormalise.includes(mot))) {
      return { niveau: "orange", message: signe.message };
    }
  }
  return { niveau: "vert", message: "Aucun signe d'alerte évident n'a été détecté dans votre description. Cela ne permet pas d'exclure un problème de santé." };
}

// ---------- Phrase de douleur localisée (déplacée hors de la fonction afficherResultatTriage) ----------
function afficherPhraseDouleur() {
  const zone = document.getElementById("mtc-localisation_douleur")?.value;
  const langue = el.langue.value;
  if (!zone || zone === "Je ne sais pas") return afficherPhrases("douleur");
  const phrase = PHRASES.douleur_localisee;
  const zones = ZONES_DOULEUR[langue] || ZONES_DOULEUR.fr;
  const zoneTraduite = zones[zone] || zone;
  const texte = phrase[langue]
    ? phrase[langue].replace("[ZONE]", zoneTraduite)
    : phrase.fr.replace("[ZONE]", zoneTraduite);
  return `
    <div class="phrase">
      <div class="phrase-langue">${langue}</div>
      <div class="${langue === "ar" ? "phrase-arabe" : ""}">${texte}</div>
    </div>
  `;
}

// ---------- Affichage Triage ----------
function afficherResultatTriage() {
  const texte = el.saisie.value.trim();
  if (!texte) { alert("Merci de décrire votre situation."); return; }

  const analyse = analyserTriage(texte);
  const estRouge = analyse.niveau === "rouge";
  const estOrange = analyse.niveau === "orange";

  const titre = estRouge ? "🔴 Consultation urgente conseillée"
    : estOrange ? "🟠 À surveiller"
    : "🟢 Aucun signe d'alerte évident";

  const action = estRouge
    ? "Appelez immédiatement les urgences ou faites-vous accompagner. Ne conduisez pas vous-même si vous êtes malade."
    : estOrange
      ? "Surveillez l'évolution. Consultez un professionnel de santé si les symptômes persistent, s'aggravent ou vous inquiètent."
      : "Si les symptômes persistent, s'aggravent ou vous inquiètent, consultez un professionnel de santé.";

  const prompt = genererPrompt(texte, analyse, "");

  afficherResultat(`
    <div class="resultat ${estRouge ? "rouge" : estOrange ? "orange" : ""}">
      <div class="resultat-titre">${titre}</div>
      <div class="resultat-message">${analyse.message}</div>
      <div class="resultat-action">${action}</div>
      ${afficherNumeros(el.pays.value)}
      ${afficherPhraseDouleur()}
      <div class="phrase">
        <div class="phrase-langue">Prompt préparé</div>
        <div class="prompt-sortie">${prompt}</div>
      </div>
    </div>
  `);
}

// ---------- Géolocalisation ----------
function localiser() {
  el.geoErreur.textContent = "";
  el.geoCoords.textContent = "Recherche de votre position…";

  if (!navigator.geolocation) {
    el.geoCoords.textContent = "";
    el.geoErreur.textContent = "La géolocalisation n'est pas disponible sur cet appareil.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    pos => {
      position = { latitude: pos.coords.latitude, longitude: pos.coords.longitude };
      el.geoCoords.textContent = `Position approximative : ${position.latitude.toFixed(4)}, ${position.longitude.toFixed(4)}`;
      el.services.classList.remove("cache");
    },
    erreur => {
      el.geoCoords.textContent = "";
      el.geoErreur.textContent = erreur.code === 1
        ? "Autorisation refusée. Vous pouvez l'activer dans les paramètres du navigateur."
        : "Impossible d'obtenir votre position.";
    },
    { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
  );
}

async function chercherEtablissements(type) {
  if (!position) { el.geoErreur.textContent = "Activez d'abord la géolocalisation."; return; }
  el.resultatsGeo.innerHTML = "<p class='geo-message'>Recherche des établissements proches…</p>";

  const rayon = 5000;
  const { latitude: lat, longitude: lon } = position;

  const filtres = {
    pharmacie: `node["amenity"="pharmacy"](around:${rayon},${lat},${lon});way["amenity"="pharmacy"](around:${rayon},${lat},${lon});`,
    medecin: `node["amenity"="doctors"](around:${rayon},${lat},${lon});way["amenity"="doctors"](around:${rayon},${lat},${lon});node["amenity"="clinic"](around:${rayon},${lat},${lon});way["amenity"="clinic"](around:${rayon},${lat},${lon});`,
    hopital: `node["amenity"="hospital"](around:${rayon},${lat},${lon});way["amenity"="hospital"](around:${rayon},${lat},${lon});`
  };

  const requete = `[out:json][25];(${filtres[type]});out center 20;`;

  try {
    const reponse = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: { "Content-Type": "application/x-www-form-urlencoded" },
      body: "data=" + encodeURIComponent(requete)
    });
    const donnees = await reponse.json();

    const lieux = donnees.elements
      .map(element => {
        const eLat = element.lat ?? element.center?.lat;
        const eLon = element.lon ?? element.center?.lon;
        return {
          nom: element.tags?.name || "Établissement non nommé",
          adresse: [element.tags?.["addr:housenumber"], element.tags?.["addr:street"], element.tags?.["addr:city"]].filter(Boolean).join(", "),
          lat: eLat, lon: eLon,
          distance: distanceKm(lat, lon, eLat, eLon)
        };
      })
      .filter(lieu => lieu.lat && lieu.lon)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);

    if (!lieux.length) {
      el.resultatsGeo.innerHTML = "<p class='geo-message'>Aucun établissement trouvé dans un rayon de 5 km. En cas d'urgence, appelez directement les secours.</p>";
      return;
    }

    el.resultatsGeo.innerHTML = lieux.map(lieu => `
      <article class="lieu">
        <h3>${lieu.nom}</h3>
        <p>${lieu.adresse || "Adresse non renseignée"}</p>
        <p>À environ ${lieu.distance.toFixed(1)} km</p>
        <button class="bouton-secondaire" onclick="ouvrirItineraire(${lieu.lat}, ${lieu.lon})">Voir l'itinéraire</button>
      </article>
    `).join("");
  } catch {
    el.resultatsGeo.innerHTML = "<p class='geo-message geo-erreur'>La recherche a échoué. Vérifiez votre connexion Internet.</p>";
  }
}

function distanceKm(lat1, lon1, lat2, lon2) {
  const R = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * Math.sin(dLon / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(a));
}

function ouvrirItineraire(lat, lon) {
  if (!position) return;
  window.open(`https://www.openstreetmap.org/directions?from=${position.latitude},${position.longitude}&to=${lat},${lon}`, "_blank", "noopener");
}

// ---------- Questionnaire MTC ----------
function afficherQuestionsMtc() {
  const fragment = document.createDocumentFragment();
  QUESTIONS_MTC.forEach((question, index) => {
    const div = document.createElement("div");
    div.className = "mtc-question";
    div.innerHTML = `
      <label for="mtc-${question.id}">${index + 1}. ${question.texte}</label>
      <select id="mtc-${question.id}">
        <option value="">— Choisir —</option>
        ${question.options.map(o => `<option value="${o}">${o}</option>`).join("")}
      </select>`;
    fragment.appendChild(div);
  });
  el.questionsMtc.innerHTML = "";
  el.questionsMtc.appendChild(fragment);
}

function analyserQuestionnaireMtc() {
  const tendances = {};
  for (const question of QUESTIONS_MTC) {
    const valeur = document.getElementById(`mtc-${question.id}`)?.value || "";
    if (question.securite && valeur === "Oui") {
      return { urgence: true, message: "Un signe nécessitant une orientation médicale a été signalé. Consultez sans attendre ou appelez les urgences." };
    }
    if (question.tendances && question.tendances[valeur]) {
      question.tendances[valeur].forEach(tendance => {
        tendances[tendance] = (tendances[tendance] || 0) + 1;
      });
    }
  }
  const langue = el.langue.value;
  const libelles = LIBELLES_TENDANCES[langue] || LIBELLES_TENDANCES.fr;
  const tendancesTriees = Object.entries(tendances)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([cle]) => libelles[cle] || cle);
  return { urgence: false, tendances: tendancesTriees };
}

function afficherResultatMtc() {
  const resultat = analyserQuestionnaireMtc();
  if (resultat.urgence) {
    afficherResultat(`
      <div class="resultat rouge">
        <div class="resultat-titre">🔴 Orientation médicale nécessaire</div>
        <div class="resultat-message">${resultat.message}</div>
        <div class="resultat-action">Appelez les urgences ou consultez un professionnel de santé sans attendre.</div>
        ${afficherNumeros(el.pays.value)}
      </div>
    `);
    return;
  }
  const liste = resultat.tendances.length
    ? resultat.tendances.map(t => `<li>${t}</li>`).join("")
    : "<li>Aucune tendance dominante clairement identifiée</li>";
  afficherResultat(`
    <div class="resultat">
      <div class="resultat-titre">🌿 Repères exploratoires MTC</div>
      <div class="resultat-message">À partir de vos réponses, voici des thèmes à explorer. Il ne s'agit pas d'un diagnostic, d'un traitement ou d'une recommandation médicale.</div>
      <div class="resultat-action"><ul>${liste}</ul></div>
      <div class="resultat-action">Si un symptôme persiste, s'aggrave ou vous inquiète, consultez un professionnel de santé.</div>
    </div>
  `);
}

// ---------- Générateur de prompt ----------
function genererPrompt(texte, analyse, profilMtc) {
  const langue = el.langue.value;
  const pays = el.pays.value;
  return `Tu es un assistant d'orientation santé, prudent et bienveillant.

Tu ne poses pas de diagnostic, ne prescris aucun traitement et ne remplaces pas un professionnel de santé.

Contexte :
- Situation décrite : ${texte}
- Niveau d'alerte détecté localement : ${analyse.niveau}
- Message d'alerte : ${analyse.message}
- Exploration MTC : ${profilMtc || "non renseignée"}
- Pays sélectionné : ${pays}
- Langue souhaitée : ${langue}

Demande :
1. Explique simplement les causes fréquentes possibles, sans affirmer un diagnostic.
2. Indique les signes qui nécessitent une consultation urgente.
3. Propose uniquement des mesures de confort générales et sûres.
4. Prépare cinq questions à poser à un médecin, pharmacien ou autre professionnel de santé.
5. Indique les informations utiles à apporter lors de la consultation.

Règles strictes :
- Ne recommande aucun médicament, dose, plante ou remède.
- Ne propose pas d'acupuncture, de moxibustion ou d'automédication.
- Si un signe grave est possible, demande d'appeler immédiatement les urgences.
- Réponds dans la langue sélectionnée.`;
}

// ---------- Modes (triage / MTC) ----------
document.querySelectorAll(".mode").forEach(bouton => {
  bouton.addEventListener("click", () => {
    document.querySelectorAll(".mode").forEach(e => e.classList.remove("actif"));
    bouton.classList.add("actif");
    modeActif = bouton.dataset.mode;
    const estMtc = modeActif === "mtc";
    el.zoneTriage.classList.toggle("cache", estMtc);
    el.zoneMtc.classList.toggle("cache", !estMtc);
  });
});

// ---------- Événements (nettoyés, sans doublons) ----------
el.btnLocaliser.addEventListener("click", localiser);

document.querySelectorAll(".service").forEach(bouton => {
  bouton.addEventListener("click", () => chercherEtablissements(bouton.dataset.type));
});

el.btnAnalyser.addEventListener("click", () => {
  if (modeActif === "mtc") {
    afficherResultatMtc();
    return;
  }
  afficherResultatTriage();
});

el.btnImprimer.addEventListener("click", () => window.print());
el.btnNouveau.addEventListener("click", retourAccueil);

// ---------- Initialisation ----------
afficherQuestionsMtc();
