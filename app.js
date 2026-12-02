// ============================================================
// LYA — Orientation santé
// Prototype éducatif : ne remplace pas un professionnel de santé
// ============================================================

// ---------- Numéros d’urgence ----------

const NUMEROS = {
  FR: { urgence: "15 ou 112", pompiers: "18", police: "17" },
  SN: { urgence: "1515", pompiers: "18" },
  MA: { urgence: "14 ou 112", pompiers: "15", police: "19" },
  ML: { urgence: "15 ou 112", pompiers: "18" },
  CI: { urgence: "14 ou 112", pompiers: "18", police: "17" },
  CM: { urgence: "112", pompiers: "17", police: "17" },
  international: { urgence: "112" }
};

// ---------- Phrases multilingues ----------

const PHRASES = {
  douleur_localisee: {
  fr: "J’ai très mal au niveau de : [ZONE].",
  en: "I have severe pain in my: [ZONE].",
  es: "Tengo mucho dolor en: [ZONE].",
  ar: "لدي ألم شديد في: [ZONE].",
  zh: "我的[ZONE]非常疼。",
  hi: "मुझे [ZONE] में बहुत दर्द है।",
  wo: "Sama [ZONE] dafa metti lool."
}
  urgence: {
    fr: "J’ai besoin d’aide médicale urgente.",
    en: "I need urgent medical help.",
    es: "Necesito ayuda médica urgente.",
    ar: "أحتاج إلى مساعدة طبية عاجلة.",
    zh: "我需要紧急医疗帮助。",
    hi: "मुझे तत्काल चिकित्सा सहायता चाहिए।",
    wo: "Maa ngi soxla wallu ngir ak tawat."
  },
  douleur: {
    fr: "J’ai très mal.",
    en: "I am in severe pain.",
    es: "Tengo mucho dolor.",
    ar: "أشعر بألم شديد.",
    zh: "我很疼。",
    hi: "मुझे बहुत दर्द है।",
    wo: "Sama yaram dafa metti lool."
  },
  respiration: {
    fr: "J’ai du mal à respirer.",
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
const ZONES_DOULEUR = {
  fr: {
    "Tête": "la tête",
    "Gorge": "la gorge",
    "Poitrine": "la poitrine",
    "Ventre": "le ventre",
    "Dos": "le dos",
    "Bras": "le bras",
    "Jambe": "la jambe",
    "Autre": "une autre zone",
    "Je ne sais pas": "une zone que je ne peux pas préciser"
  },
  en: {
    "Tête": "head",
    "Gorge": "throat",
    "Poitrine": "chest",
    "Ventre": "abdomen",
    "Dos": "back",
    "Bras": "arm",
    "Jambe": "leg",
    "Autre": "another area",
    "Je ne sais pas": "an area I cannot specify"
  },
  es: {
    "Tête": "la cabeza",
    "Gorge": "la garganta",
    "Poitrine": "el pecho",
    "Ventre": "el abdomen",
    "Dos": "la espalda",
    "Bras": "el brazo",
    "Jambe": "la pierna",
    "Autre": "otra zona",
    "Je ne sais pas": "una zona que no puedo precisar"
  },
  ar: {
    "Tête": "الرأس",
    "Gorge": "الحلق",
    "Poitrine": "الصدر",
    "Ventre": "البطن",
    "Dos": "الظهر",
    "Bras": "الذراع",
    "Jambe": "الساق",
    "Autre": "منطقة أخرى",
    "Je ne sais pas": "منطقة لا أستطيع تحديدها"
  },
  zh: {
    "Tête": "头部",
    "Gorge": "喉咙",
    "Poitrine": "胸部",
    "Ventre": "腹部",
    "Dos": "背部",
    "Bras": "手臂",
    "Jambe": "腿部",
    "Autre": "其他部位",
    "Je ne sais pas": "无法确定的部位"
  },
  hi: {
    "Tête": "सिर",
    "Gorge": "गला",
    "Poitrine": "छाती",
    "Ventre": "पेट",
    "Dos": "पीठ",
    "Bras": "बांह",
    "Jambe": "पैर",
    "Autre": "अन्य स्थान",
    "Je ne sais pas": "एक स्थान जिसे मैं नहीं बता सकता"
  },
  wo: {
    "Tête": "bopp",
    "Gorge": "gàddaay",
    "Poitrine": "xol",
    "Ventre": "biir",
    "Dos": "rin",
    "Bras": "loxo",
    "Jambe": "tàngal",
    "Autre": "benn bérëg",
    "Je ne sais pas": "benn bérëg bu maa xamul"
  }
};
};

// ---------- Signes nécessitant une orientation urgente ----------

const SIGNES_GRAVES = [
  {
    mots: ["douleur poitrine", "mal poitrine", "oppression", "poitrine serree"],
    message: "Douleur ou oppression thoracique : appelez immédiatement les urgences."
  },
  {
    mots: ["difficulte respirer", "difficulte a respirer", "essouffle", "etouffe", "suffoque"],
    message: "Difficulté à respirer : appelez immédiatement les urgences."
  },
  {
    mots: ["perte connaissance", "evanoui", "inconscient", "syncope"],
    message: "Perte de connaissance : appelez immédiatement les urgences."
  },
  {
    mots: ["convulsion", "crise epilepsie"],
    message: "Convulsions : appelez immédiatement les urgences."
  },
  {
    mots: ["visage paralys", "bras faible", "parole trouble", "bouche torde", "paralysie"],
    message: "Signes possibles d’accident vasculaire cérébral : appelez immédiatement les urgences."
  },
  {
    mots: ["confus", "desorient", "delire"],
    message: "Confusion soudaine : consultez en urgence."
  },
  {
    mots: ["saigne beaucoup", "hemorragie", "sang abondant"],
    message: "Saignement abondant : appelez immédiatement les urgences."
  },
  {
    mots: ["vomit sang", "sang dans vomi", "selle noire", "sang dans selle"],
    message: "Saignement digestif possible : consultez en urgence."
  },
  {
    mots: ["fievre nuque raide", "nuque raide"],
    message: "Fièvre avec raideur de la nuque : consultez en urgence."
  },
  {
    mots: ["mal tete brutal", "pire mal tete", "mal tete intense soudain"],
    message: "Mal de tête brutal et intense : consultez en urgence."
  },
  {
    mots: ["enceinte saigne", "enceinte mal ventre", "perte eaux"],
    message: "Saignement, douleur abdominale ou perte de liquide pendant la grossesse : consultez en urgence."
  },
  {
    mots: ["bebe ne reagit pas", "bebe mou", "bebe inconscient"],
    message: "Bébé qui ne réagit pas : appelez immédiatement les urgences."
  },
  {
    mots: ["veux mourir", "suicide", "me tuer", "plus envie de vivre"],
    message: "Détresse immédiate : appelez les urgences ou un numéro d’aide local. Ne restez pas seul·e si possible."
  },
  {
    mots: ["overdose", "intoxication", "trop pris medicament"],
    message: "Intoxication possible : appelez immédiatement les urgences ou un centre antipoison."
  }
];

// ---------- Signes à surveiller ----------

const SIGNES_A_SURVEILLER = [
  {
    mots: ["fievre", "38", "39"],
    message: "Fièvre : surveillez l’évolution. Consultez si elle persiste, s’aggrave ou s’accompagne de signes inhabituels."
  },
  {
    mots: ["mal gorge", "gorge", "avaler"],
    message: "Douleur de gorge : hydratation et repos. Consultez si difficulté à avaler, respiration gênée ou aggravation."
  },
  {
    mots: ["toux", "tousse"],
    message: "Toux : surveillez. Consultez si elle persiste, s’aggrave ou s’accompagne d’essoufflement."
  },
  {
    mots: ["ventre", "nausee", "diarrhee", "constipation"],
    message: "Troubles digestifs : hydratation et repos. Consultez si douleur intense, sang, déshydratation ou persistance."
  },
  {
    mots: ["fatigue", "epuise", "faible"],
    message: "Fatigue : repos et hydratation. Consultez si elle persiste ou s’accompagne d’autres symptômes."
  },
  {
    mots: ["mal tete", "migraine", "cephalee"],
    message: "Mal de tête : repos et hydratation. Consultez si brutal, inhabituel, très intense ou associé à d’autres signes."
  }
];

// ---------- Questionnaire MTC : 22 questions ----------

const QUESTIONS_MTC = [
  {
  id: "localisation_douleur",
  texte: "Où avez-vous mal ?",
  options: [
    "Tête",
    "Gorge",
    "Poitrine",
    "Ventre",
    "Dos",
    "Bras",
    "Jambe",
    "Autre",
    "Je ne sais pas"
  ]
},
  {
    id: "securite_poitrine",
    texte: "Avez-vous actuellement une douleur ou une oppression dans la poitrine ?",
    options: ["Non", "Oui", "Je ne sais pas"],
    securite: true
  },
  {
    id: "securite_respiration",
    texte: "Avez-vous du mal à respirer ou une sensation d’étouffement ?",
    options: ["Non", "Oui", "Je ne sais pas"],
    securite: true
  },
  {
    id: "securite_conscience",
    texte: "Avez-vous perdu connaissance, êtes-vous confus·e ou avez-vous eu des convulsions récemment ?",
    options: ["Non", "Oui", "Je ne sais pas"],
    securite: true
  },
  {
    id: "securite_saignement",
    texte: "Avez-vous un saignement abondant ou du sang dans les vomissements, urines ou selles ?",
    options: ["Non", "Oui", "Je ne sais pas"],
    securite: true
  },
  {
    id: "energie",
    texte: "Comment décririez-vous votre énergie ces derniers jours ?",
    options: [
      "Plutôt bonne",
      "Fatigué·e, manque d’énergie",
      "Très fatigué·e, même après le repos",
      "Agité·e, nerveux·se",
      "Je ne sais pas"
    ],
    tendances: {
      "Fatigué·e, manque d’énergie": ["fatigue", "vide"],
      "Très fatigué·e, même après le repos": ["fatigue", "vide"],
      "Agité·e, nerveux·se": ["tension", "chaleur"]
    }
  },
  {
    id: "temperature",
    texte: "Avez-vous plutôt tendance à avoir froid ou chaud ?",
    options: [
      "J’ai souvent froid, surtout les mains et les pieds",
      "J’ai souvent chaud",
      "J’alterne entre chaud et froid",
      "Ni l’un ni l’autre",
      "Je ne sais pas"
    ],
    tendances: {
      "J’ai souvent froid, surtout les mains et les pieds": ["froid"],
      "J’ai souvent chaud": ["chaleur"],
      "J’alterne entre chaud et froid": ["alternance"]
    }
  },
  {
    id: "chaleur_interne",
    texte: "Avez-vous des bouffées de chaleur, des sueurs ou une sensation de chaleur interne ?",
    options: ["Non", "Parfois", "Souvent", "Je ne sais pas"],
    tendances: {
      "Parfois": ["chaleur"],
      "Souvent": ["chaleur"]
    }
  },
  {
    id: "soif",
    texte: "Avez-vous soif davantage que d’habitude ou la bouche sèche ?",
    options: ["Non", "Un peu", "Beaucoup", "Je ne sais pas"],
    tendances: {
      "Un peu": ["chaleur"],
      "Beaucoup": ["chaleur"]
    }
  },
  {
    id: "sommeil",
    texte: "Comment est votre sommeil actuellement ?",
    options: [
      "Bon",
      "Difficulté à m’endormir",
      "Réveils nocturnes",
      "Sommeil trop long ou fatigue au réveil",
      "Je ne sais pas"
    ],
    tendances: {
      "Difficulté à m’endormir": ["tension", "chaleur"],
      "Réveils nocturnes": ["tension"],
      "Sommeil trop long ou fatigue au réveil": ["fatigue"]
    }
  },
  {
    id: "emotion",
    texte: "Quelle émotion domine le plus ces derniers temps ?",
    options: [
      "Aucune en particulier",
      "Stress ou inquiétude",
      "Colère ou irritation",
      "Tristesse",
      "Peur ou anxiété",
      "Je ne sais pas"
    ],
    tendances: {
      "Stress ou inquiétude": ["tension"],
      "Colère ou irritation": ["tension", "chaleur"],
      "Tristesse": ["tristesse"],
      "Peur ou anxiété": ["tension"]
    }
  },
  {
    id: "tension",
    texte: "Vous sentez-vous souvent tendu·e, irritable ou sous pression ?",
    options: ["Non", "Parfois", "Souvent", "Je ne sais pas"],
    tendances: {
      "Parfois": ["tension"],
      "Souvent": ["tension"]
    }
  },
  {
    id: "digestion",
    texte: "Comment est votre digestion ?",
    options: [
      "Normale",
      "Ballonnements",
      "Digestion lente",
      "Nausées",
      "Diarrhée",
      "Constipation",
      "Je ne sais pas"
    ],
    tendances: {
      "Ballonnements": ["digestion", "humidite"],
      "Digestion lente": ["digestion", "fatigue"],
      "Nausées": ["digestion"],
      "Diarrhée": ["digestion", "froid"],
      "Constipation": ["digestion", "chaleur"]
    }
  },
  {
    id: "douleur_abdo",
    texte: "Avez-vous une douleur ou une gêne abdominale ?",
    options: ["Non", "Légère", "Modérée", "Intense", "Je ne sais pas"],
    tendances: {
      "Légère": ["digestion"],
      "Modérée": ["digestion"],
      "Intense": ["digestion"]
    }
  },
  {
    id: "preferences_alimentaires",
    texte: "Préférez-vous habituellement les boissons ou aliments chauds ou froids ?",
    options: [
      "Chauds",
      "Froids",
      "Les deux, selon le moment",
      "Je ne sais pas"
    ],
    tendances: {
      "Chauds": ["froid"],
      "Froids": ["chaleur"]
    }
  },
  {
    id: "lourdeur",
    texte: "Avez-vous une sensation de lourdeur, de gonflement ou de corps « lourd » ?",
    options: ["Non", "Parfois", "Souvent", "Je ne sais pas"],
    tendances: {
      "Parfois": ["humidite"],
      "Souvent": ["humidite"]
    }
  },
  {
    id: "douleur",
    texte: "Avez-vous une douleur actuellement ?",
    options: ["Non", "Légère", "Modérée", "Intense", "Je ne sais pas"]
  },
  {
    id: "type_douleur",
    texte: "Si oui, la douleur est plutôt :",
    options: [
      "Diffuse",
      "Fixe, toujours au même endroit",
      "Qui bouge ou change de place",
      "Picotements",
      "Pression ou oppression",
      "Je ne sais pas"
    ],
    tendances: {
      "Fixe, toujours au même endroit": ["stagnation"],
      "Qui bouge ou change de place": ["circulation"],
      "Pression ou oppression": ["tension"]
    }
  },
  {
    id: "vertiges",
    texte: "Avez-vous des engourdissements, fourmillements ou vertiges ?",
    options: ["Non", "Parfois", "Souvent", "Je ne sais pas"],
    tendances: {
      "Parfois": ["circulation"],
      "Souvent": ["circulation"]
    }
  },
  {
    id: "langue_couleur",
    texte: "Avez-vous remarqué la couleur de votre langue ?",
    options: [
      "Rose pâle",
      "Pâle ou blanchâtre",
      "Rouge",
      "Foncée ou violacée",
      "Je ne sais pas"
    ],
    tendances: {
      "Pâle ou blanchâtre": ["froid"],
      "Rouge": ["chaleur"],
      "Foncée ou violacée": ["stagnation"]
    }
  },
  {
    id: "langue_enduit",
    texte: "Avez-vous un enduit sur la langue ?",
    options: [
      "Fin et clair",
      "Épais et blanc",
      "Épais et jaune",
      "Très peu ou absent",
      "Je ne sais pas"
    ],
    tendances: {
      "Épais et blanc": ["humidite", "froid"],
      "Épais et jaune": ["humidite", "chaleur"],
      "Très peu ou absent": ["chaleur"]
    }
  },
  {
    id: "gout",
    texte: "Avez-vous un goût particulier dans la bouche ?",
    options: [
      "Aucun",
      "Amer",
      "Acide",
      "Sucré",
      "Salé",
      "Métallique ou goût de sang",
      "Je ne sais pas"
    ],
    tendances: {
      "Amer": ["chaleur"],
      "Acide": ["tension"],
      "Sucré": ["humidite"],
      "Salé": ["fatigue"]
    }
  },
  {
    id: "elimination",
    texte: "Comment décririez-vous vos urines et selles habituelles, sans détails personnels ?",
    options: [
      "Habituelles",
      "Urines foncées ou peu fréquentes",
      "Urines très claires ou fréquentes",
      "Selles molles ou diarrhée",
      "Selles dures ou constipation",
      "Je ne sais pas"
    ],
    tendances: {
      "Urines foncées ou peu fréquentes": ["chaleur"],
      "Urines très claires ou fréquentes": ["froid"],
      "Selles molles ou diarrhée": ["froid", "digestion"],
      "Selles dures ou constipation": ["chaleur", "digestion"]
    }
  }
];

const LIBELLES_TENDANCES = {
  fr: {
    fatigue: "Fatigue et besoin de récupération",
    vide: "Sensation de manque d’énergie",
    froid: "Tendance à la sensation de froid",
    chaleur: "Tendance à la sensation de chaleur",
    tension: "Tension, stress ou agitation",
    tristesse: "Tristesse ou besoin de soutien émotionnel",
    digestion: "Digestion à surveiller",
    humidite: "Sensation de lourdeur ou de gonflement",
    stagnation: "Douleur ou gêne localisée",
    circulation: "Circulation ou sensations inhabituelles",
    alternance: "Alternance entre sensations de chaud et de froid"
  },
  en: {
    fatigue: "Fatigue and need for recovery",
    vide: "Feeling of low energy",
    froid: "Tendency to feel cold",
    chaleur: "Tendency to feel hot",
    tension: "Tension, stress or agitation",
    tristesse: "Sadness or need for emotional support",
    digestion: "Digestion to monitor",
    humidite: "Feeling of heaviness or bloating",
    stagnation: "Localised pain or discomfort",
    circulation: "Circulation or unusual sensations",
    alternance: "Alternating sensations of hot and cold"
  }
};

// ---------- Éléments de la page ----------

const elements = {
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
  resultatsGeo: document.getElementById("resultats-geo")
};

let modeActif = "triage";
let position = null;

// ---------- Fonctions utilitaires ----------

function normaliser(texte) {
  return texte
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9\s]/g, " ");
}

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

  const langue = elements.langue.value;
  const ordre = [langue, "fr", "en", "es", "ar", "zh", "hi", "wo"]
    .filter((valeur, index, tableau) => phrase[valeur] && tableau.indexOf(valeur) === index);

  return ordre.map(code => `
    <div class="phrase">
      <div class="phrase-langue">${code}</div>
      <div class="${code === "ar" ? "phrase-arabe" : ""}">${phrase[code]}</div>
    </div>
  `).join("");
}

function afficherResultatMtc() {
  const resultat = analyserQuestionnaireMtc();
  const langue = elements.langue.value;

  if (resultat.urgence) {
    const messages = {
      fr: "Un signe nécessitant une orientation médicale a été signalé. Consultez sans attendre ou appelez les urgences.",
      en: "A sign requiring medical attention has been reported. Seek care without delay or call emergency services.",
      es: "Se ha señalado un signo que requiere atención médica. Busque atención sin demora o llame a emergencias.",
      ar: "تم الإبلاغ عن علامة تتطلب تقييمًا طبيًا. اطلب الرعاية دون تأخير أو اتصل بالطوارئ.",
      zh: "已报告需要医疗评估的征象。请立即就医或拨打急救电话。",
      hi: "चिकित्सा ध्यान की आवश्यकता वाला लक्षण दर्ज किया गया है। बिना देर किए देखभाल लें या आपातकालीन सेवा को कॉल करें।",
      wo: "Am na benn sànj bu soxla ngir ngirum dëkkale ak ngirum tawat. Bëggal ngir tawat walla woote ngirum dëkkale."
    };

    afficherResultat(`
      <div class="resultat rouge">
        <div class="resultat-titre">🔴 ${langue === "fr" ? "Orientation médicale nécessaire" : "Medical orientation needed"}</div>
        <div class="resultat-message">${messages[langue] || messages.fr}</div>
        <div class="resultat-action">
          ${langue === "fr"
            ? "Appelez les urgences ou consultez un professionnel de santé sans attendre."
            : "Call emergency services or seek medical care without delay."}
        </div>
        ${afficherNumeros(elements.pays.value)}
      </div>
    `);
    return;
  }

  const textes = {
    fr: {
      titre: "Repères exploratoires MTC",
      intro: "À partir de vos réponses, voici des thèmes à explorer. Il ne s’agit pas d’un diagnostic, d’un traitement ou d’une recommandation médicale.",
      aucune: "Aucune tendance dominante clairement identifiée",
      conseil: "Si un symptôme persiste, s’aggrave ou vous inquiète, consultez un professionnel de santé."
    },
    en: {
      titre: "Exploratory traditional-medicine themes",
      intro: "Based on your answers, here are themes to explore. This is not a diagnosis, treatment or medical recommendation.",
      aucune: "No clearly dominant theme identified",
      conseil: "If a symptom persists, worsens or concerns you, consult a healthcare professional."
    },
    es: {
      titulo: "Temas exploratorios de medicina tradicional",
      intro: "Según tus respuestas, estos son temas para explorar. No es un diagnóstico, tratamiento ni recomendación médica.",
      ninguna: "No se identificó una tendencia claramente dominante",
      consejo: "Si un síntoma persiste, empeora o te preocupa, consulta a un profesional de salud."
    },
    ar: {
      titre: "محاور استكشافية في الطب التقليدي",
      intro: "بناءً على إجاباتك، هذه محاور يمكن استكشافها. هذا ليس تشخيصًا أو علاجًا أو توصية طبية.",
      aucune: "لم يتم تحديد اتجاه واضح",
      conseil: "إذا استمر العرض أو ازداد أو كان يقلقك، فاستشر مختصًا في الرعاية الصحية."
    },
    zh: {
      titre: "传统医学探索主题",
      intro: "根据您的回答，以下是一些可以了解的主题。这不是诊断、治疗或医疗建议。",
      aucune: "未发现明显的主导主题",
      conseil: "如果症状持续、加重或令您担心，请咨询医疗专业人员。"
    },
    hi: {
      titre: "पारंपरिक चिकित्सा के अन्वेषणात्मक विषय",
      intro: "आपके उत्तरों के आधार पर, ये कुछ विषय हैं जिन्हें जाना जा सकता है। यह निदान, उपचार या चिकित्सीय सलाह नहीं है।",
      aucune: "कोई स्पष्ट प्रमुख विषय नहीं मिला",
      conseil: "यदि कोई लक्षण बना रहे, बढ़े या चिंता का कारण हो, तो स्वास्थ्य पेशेवर से संपर्क करें।"
    },
    wo: {
      titre: "Ay tema yu ngir gis tey",
      intro: "Ci sa tontu, ñaata ay tema mën nga gis. Du diagnostic, du traitement, te du ndigal ngir wér-gu-yaram.",
      aucune: "Amul benn tema bu feeñ lool",
      conseil: "Bu fekk benn sànj sax, yokku walla nga sonn, woote ngirum wér-gu-yaram."
    }
  };

  const t = textes[langue] || textes.fr;

  afficherResultat(`
    <div class="resultat">
      <div class="resultat-titre">🌿 ${t.titre}</div>
      <div class="resultat-message">${t.intro}</div>
      <div class="resultat-action">
        <ul>
          ${resultat.tendances.length
            ? resultat.tendances.map(tendance => `<li>${tendance}</li>`).join("")
            : `<li>${t.aucune}</li>`}
        </ul>
      </div>
      <div class="resultat-action">${t.conseil}</div>
    </div>
  `);
}

function retourAccueil() {
  elements.resultat.classList.add("cache");
  elements.accueil.classList.remove("cache");
  elements.saisie.value = "";
}

// ---------- Triage ----------

function analyserTriage(texte) {
  const texteNormalise = normaliser(texte);

  for (const signe of SIGNES_GRAVES) {
    if (signe.mots.some(mot => texteNormalise.includes(normaliser(mot)))) {
      return {
        niveau: "rouge",
        message: signe.message
      };
    }
  }

  for (const signe of SIGNES_A_SURVEILLER) {
    if (signe.mots.some(mot => texteNormalise.includes(normaliser(mot)))) {
      return {
        niveau: "orange",
        message: signe.message
      };
    }
  }

  return {
    niveau: "vert",
    message: "Aucun signe d’alerte évident n’a été détecté dans votre description. Cela ne permet pas d’exclure un problème de santé."
  };
}

function afficherResultatTriage() {
  const texte = elements.saisie.value.trim();

  if (!texte) {
    alert("Merci de décrire votre situation.");
    return;
  }

  const analyse = analyserTriage(texte);
  const estRouge = analyse.niveau === "rouge";
  const estOrange = analyse.niveau === "orange";

  const titre = estRouge
    ? "🔴 Consultation urgente conseillée"
    : estOrange
      ? "🟠 À surveiller"
      : "🟢 Aucun signe d’alerte évident";

  const action = estRouge
    ? "Appelez immédiatement les urgences ou faites-vous accompagner. Ne conduisez pas vous-même si vous êtes malade."
    : estOrange
      ? "Surveillez l’évolution. Consultez un professionnel de santé si les symptômes persistent, s’aggravent ou vous inquiètent."
      : "Si les symptômes persistent, s’aggravent ou vous inquiètent, consultez un professionnel de santé.";

  const prompt = genererPrompt(texte, analyse, "");

  afficherResultat(`
    <div class="resultat ${estRouge ? "rouge" : estOrange ? "orange" : ""}">
      <div class="resultat-titre">${titre}</div>
      <div class="resultat-message">${analyse.message}</div>
      <div class="resultat-action">${action}</div>
      ${afficherNumeros(elements.pays.value)}
      ${afficherPhraseDouleur()}
      <div class="phrase">
        <div class="phrase-langue">Prompt préparé</div>
        <div class="prompt-sortie">${prompt}</div>
      </div>
    </div>
  `);
  function afficherPhraseDouleur() {
  const zone = document.getElementById("mtc-localisation_douleur")?.value;
  const langue = elements.langue.value;

  if (!zone || zone === "Je ne sais pas") {
    return afficherPhrases("douleur");
  }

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
}

// ---------- Géolocalisation ----------

function localiser() {
  elements.geoErreur.textContent = "";
  elements.geoCoords.textContent = "Recherche de votre position…";

  if (!navigator.geolocation) {
    elements.geoCoords.textContent = "";
    elements.geoErreur.textContent = "La géolocalisation n’est pas disponible sur cet appareil.";
    return;
  }

  navigator.geolocation.getCurrentPosition(
    pos => {
      position = {
        latitude: pos.coords.latitude,
        longitude: pos.coords.longitude
      };

      elements.geoCoords.textContent =
        `Position approximative : ${position.latitude.toFixed(4)}, ${position.longitude.toFixed(4)}`;

      elements.services.classList.remove("cache");
    },
    erreur => {
      elements.geoCoords.textContent = "";
      elements.geoErreur.textContent =
        erreur.code === 1
          ? "Autorisation refusée. Vous pouvez l’activer dans les paramètres du navigateur."
          : "Impossible d’obtenir votre position.";
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    }
  );
}

async function chercherEtablissements(type) {
  if (!position) {
    elements.geoErreur.textContent = "Activez d’abord la géolocalisation.";
    return;
  }

  elements.resultatsGeo.innerHTML =
    "<p class='geo-message'>Recherche des établissements proches…</p>";

  const rayon = 5000;
  const lat = position.latitude;
  const lon = position.longitude;

  const filtres = {
    pharmacie: `
      node["amenity"="pharmacy"](around:${rayon},${lat},${lon});
      way["amenity"="pharmacy"](around:${rayon},${lat},${lon});`,
    medecin: `
      node["amenity"="doctors"](around:${rayon},${lat},${lon});
      way["amenity"="doctors"](around:${rayon},${lat},${lon});
      node["amenity"="clinic"](around:${rayon},${lat},${lon});
      way["amenity"="clinic"](around:${rayon},${lat},${lon});`,
    hopital: `
      node["amenity"="hospital"](around:${rayon},${lat},${lon});
      way["amenity"="hospital"](around:${rayon},${lat},${lon});`
  };

  const requete = `[out:json][25];(${filtres[type]});out center 20;`;

  try {
    const reponse = await fetch("https://overpass-api.de/api/interpreter", {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded"
      },
      body: "data=" + encodeURIComponent(requete)
    });

    const donnees = await reponse.json();

    const lieux = donnees.elements
      .map(element => {
        const elementLat = element.lat ?? element.center?.lat;
        const elementLon = element.lon ?? element.center?.lon;

        return {
          nom: element.tags?.name || "Établissement non nommé",
          adresse: [
            element.tags?.["addr:housenumber"],
            element.tags?.["addr:street"],
            element.tags?.["addr:city"]
          ].filter(Boolean).join(", "),
          lat: elementLat,
          lon: elementLon,
          distance: distanceKm(lat, lon, elementLat, elementLon)
        };
      })
      .filter(lieu => lieu.lat && lieu.lon)
      .sort((a, b) => a.distance - b.distance)
      .slice(0, 5);

    if (!lieux.length) {
      elements.resultatsGeo.innerHTML =
        "<p class='geo-message'>Aucun établissement trouvé dans un rayon de 5 km. En cas d’urgence, appelez directement les secours.</p>";
      return;
    }

    elements.resultatsGeo.innerHTML = lieux.map(lieu => `
      <article class="lieu">
        <h3>${lieu.nom}</h3>
        <p>${lieu.adresse || "Adresse non renseignée"}</p>
        <p>À environ ${lieu.distance.toFixed(1)} km</p>
        <button class="bouton-secondaire" onclick="ouvrirItineraire(${lieu.lat}, ${lieu.lon})">
          Voir l’itinéraire
        </button>
      </article>
    `).join("");
  } catch {
    elements.resultatsGeo.innerHTML =
      "<p class='geo-message geo-erreur'>La recherche a échoué. Vérifiez votre connexion Internet.</p>";
  }
}

function distanceKm(lat1, lon1, lat2, lon2) {
  const rayonTerre = 6371;
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;

  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos(lat1 * Math.PI / 180) *
    Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) ** 2;

  return 2 * rayonTerre * Math.asin(Math.sqrt(a));
}

function ouvrirItineraire(lat, lon) {
  if (!position) return;

  window.open(
    `https://www.openstreetmap.org/directions?from=${position.latitude},${position.longitude}&to=${lat},${lon}`,
    "_blank",
    "noopener"
  );
}

// ---------- Questionnaire MTC ----------

function afficherQuestionsMtc() {
  elements.questionsMtc.innerHTML = QUESTIONS_MTC.map((question, index) => `
    <div class="mtc-question">
      <label for="mtc-${question.id}">
        ${index + 1}. ${question.texte}
      </label>
      <select id="mtc-${question.id}">
        <option value="">— Choisir —</option>
        ${question.options.map(option => `<option value="${option}">${option}</option>`).join("")}
      </select>
    </div>
  `).join("");
}

function analyserQuestionnaireMtc() {
  const reponses = {};
  const tendances = {};

  for (const question of QUESTIONS_MTC) {
    const element = document.getElementById(`mtc-${question.id}`);
    const valeur = element?.value || "";
    reponses[question.id] = valeur;

    if (question.securite && valeur === "Oui") {
      return {
        urgence: true,
        message: "Un signe nécessitant une orientation médicale a été signalé. Consultez sans attendre ou appelez les urgences."
      };
    }

    if (question.tendances && question.tendances[valeur]) {
      question.tendances[valeur].forEach(tendance => {
        tendances[tendance] = (tendances[tendance] || 0) + 1;
      });
    }
  }

  const tendancesTriees = Object.entries(tendances)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 4)
    .map(([cle]) => {
  const langue = elements.langue.value;
  const libelles = LIBELLES_TENDANCES[langue] || LIBELLES_TENDANCES.fr;
  return libelles[cle] || cle;
});

  return {
    urgence: false,
    tendances: tendancesTriees
  };
}

function afficherResultatMtc() {
  const resultat = analyserQuestionnaireMtc();

  if (resultat.urgence) {
    afficherResultat(`
      <div class="resultat rouge">
        <div class="resultat-titre">🔴 Orientation médicale nécessaire</div>
        <div class="resultat-message">${resultat.message}</div>
        <div class="resultat-action">
          Appelez les urgences ou consultez un professionnel de santé sans attendre.
        </div>
        ${afficherNumeros(elements.pays.value)}
      </div>
    `);
    return;
  }

  const liste = resultat.tendances.length
    ? resultat.tendances.map(tendance => `<li>${tendance}</li>`).join("")
    : "<li>Aucune tendance dominante clairement identifiée</li>";

  afficherResultat(`
    <div class="resultat">
      <div class="resultat-titre">🌿 Repères exploratoires MTC</div>
      <div class="resultat-message">
        À partir de vos réponses, voici des thèmes à explorer. Il ne s’agit pas d’un diagnostic,
        d’un traitement ou d’une recommandation médicale.
      </div>
      <div class="resultat-action">
        <ul>${liste}</ul>
      </div>
      <div class="resultat-action">
        Si un symptôme persiste, s’aggrave ou vous inquiète, consultez un professionnel de santé.
      </div>
    </div>
  `);
}

// ---------- Générateur de prompt ----------

function genererPrompt(texte, analyse, profilMtc) {
  const langue = elements.langue.value;
  const pays = elements.pays.value;

  return `Tu es un assistant d’orientation santé, prudent et bienveillant.

Tu ne poses pas de diagnostic, ne prescris aucun traitement et ne remplaces pas un professionnel de santé.

Contexte :
- Situation décrite : ${texte}
- Niveau d’alerte détecté localement : ${analyse.niveau}
- Message d’alerte : ${analyse.message}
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
- Ne propose pas d’acupuncture, de moxibustion ou d’automédication.
- Si un signe grave est possible, demande d’appeler immédiatement les urgences.
- Réponds dans la langue sélectionnée.`;
}

// ---------- Modes ----------

document.querySelectorAll(".mode").forEach(bouton => {
  bouton.addEventListener("click", () => {
    document.querySelectorAll(".mode").forEach(element => {
      element.classList.remove("actif");
    });

    bouton.classList.add("actif");
    modeActif = bouton.dataset.mode;

    const estMtc = modeActif === "mtc";

    elements.zoneTriage.classList.toggle("cache", estMtc);
    elements.zoneMtc.classList.toggle("cache", !estMtc);
  });
});

// ---------- Événements ----------

document.getElementById("btn-localiser").addEventListener("click", localiser);

document.querySelectorAll(".service").forEach(bouton => {
  bouton.addEventListener("click", () => {
    chercherEtablissements(bouton.dataset.type);
  });
});

document.getElementById("btn-analyser").addEventListener("click", () => {
  if (modeActif === "mtc") {
  afficherResultatMtc();
  return;
}
    }

    afficherResultatMtc();
    return;
  }

  afficherResultatTriage();
});

document.getElementById("btn-imprimer").addEventListener("click", () => {
  window.print();
});

document.getElementById("btn-nouveau").addEventListener("click", retourAccueil);

// ---------- Initialisation ----------

afficherQuestionsMtc();
