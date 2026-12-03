/* =========================================================
   LYA — LOGIQUE PRINCIPALE
   ========================================================= */

const $ = (id) => document.getElementById(id);

function escapeHTML(valeur) {
  return String(valeur ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function t(cle) {
  return I18N[currentLang]?.[cle] ?? I18N.fr[cle] ?? cle;
}

let position = null;
let currentLang = "fr";
let evenementInstallation = null;
let clavier = null;
let champActif = null;

const LIEN_PAIEMENT_LYA =
  "https://buy.stripe.com/TON_LIEN_STRIPE";

/* ---------------------------------------------------------
   THÈME
   --------------------------------------------------------- */

function initTheme() {
  const themeEnregistre = localStorage.getItem("lya-theme");
  const themeSysteme = window.matchMedia(
    "(prefers-color-scheme: dark)"
  ).matches;

  if (themeEnregistre === "dark" || (!themeEnregistre && themeSysteme)) {
    document.documentElement.setAttribute("data-theme", "dark");
    $("themeToggle").textContent = "☀️";
  } else {
    document.documentElement.setAttribute("data-theme", "light");
    $("themeToggle").textContent = "🌙";
  }
}

function toggleTheme() {
  const html = document.documentElement;
  const themeActuel = html.getAttribute("data-theme");
  const nouveauTheme = themeActuel === "dark" ? "light" : "dark";

  html.setAttribute("data-theme", nouveauTheme);
  localStorage.setItem("lya-theme", nouveauTheme);

  $("themeToggle").textContent =
    nouveauTheme === "dark" ? "☀️" : "🌙";
}

/* ---------------------------------------------------------
   NAVIGATION
   --------------------------------------------------------- */

function activerOnglet(nomOnglet) {
  document.querySelectorAll(".panel").forEach((panneau) => {
    panneau.classList.toggle("active", panneau.id === nomOnglet);
  });

  document.querySelectorAll(".tab").forEach((onglet) => {
    const actif = onglet.dataset.tab === nomOnglet;

    onglet.setAttribute(
      "aria-selected",
      actif ? "true" : "false"
    );
  });
}

/* ---------------------------------------------------------
   TRADUCTION
   --------------------------------------------------------- */

function appliquerLangue(langue) {
  currentLang = langue;

  document.documentElement.lang = langue;
  document.documentElement.dir =
    langue === "ar" ? "rtl" : "ltr";

  document.querySelectorAll("[data-i18n]").forEach((element) => {
    const cle = element.dataset.i18n;
    const traduction = I18N[langue]?.[cle];

    if (traduction !== undefined) {
      element.textContent = traduction;
    }
  });

  document.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
    const cle = element.dataset.i18nPlaceholder;
    const traduction = I18N[langue]?.[cle];

    if (traduction !== undefined) {
      element.placeholder = traduction;
    }
  });

  [
    "phraseLanguePatient",
    "phraseLangueMedecin",
    "patientLanguage",
    "doctorLanguage"
  ].forEach((id) => {
    const select = $(id);

    if (select) {
      select.value = langue;
    }
  });

  $("language").value = langue;

  afficherQuestionsMtc();

  if ($("triageResultat")?.innerHTML.trim()) {
    afficherTriage();
  }

  if ($("phraseResultat")?.innerHTML.trim()) {
    creerPhrase();
  }

  if ($("mtcResultat")?.innerHTML.trim()) {
    afficherResultatMtc();
  }

  afficherNumeros();
  afficherUrgencesPays();
  initialiserClavier(langue);
}

/* ---------------------------------------------------------
   ASSISTANT
   --------------------------------------------------------- */

function ajouterMessage(texte, auteur) {
  const bulle = document.createElement("div");

  bulle.className = "bubble " + auteur;
  bulle.textContent = texte;

  $("chatlog").appendChild(bulle);
  $("chatlog").scrollTop = $("chatlog").scrollHeight;
}

function envoyerMessage() {
  const texte = $("message").value.trim();

  if (!texte) {
    return;
  }

  $("message").value = "";
  ajouterMessage(texte, "user");

  const texteMinuscule = texte.toLowerCase();
  let reponse = t("chatDefaultReply");

  const motsUrgence =
    /(poitrine|respir|touff|perte de connaissance|convulsion|saigne|suicide|chest|breath|choke|bleed|suicid|göğüs|nefes|kanam|intihar|kifua|kupumua|damu|kujiua)/i;

  const motsDouleur =
    /(douleur|mal au ventre|j’ai mal|jai mal|pain|hurt|ağrı|maumivu)/i;

  const motsFievre =
    /(fièvre|fievre|température|fever|ateş|homa)/i;

  if (motsUrgence.test(texteMinuscule)) {
    reponse = t("chatUrgentReply");
  } else if (motsDouleur.test(texteMinuscule)) {
    reponse = t("chatPainReply");
  } else if (motsFievre.test(texteMinuscule)) {
    reponse = t("chatFeverReply");
  }

  ajouterMessage(reponse, "bot");
}

/* ---------------------------------------------------------
   TRIAGE
   --------------------------------------------------------- */

function analyserTriage() {
  const alertes = [];

  const signes = [
    ["t_chest", "triageChest"],
    ["t_breath", "triageBreath"],
    ["t_conscious", "triageConscious"],
    ["t_seizure", "triageSeizure"],
    ["t_bleeding", "triageBleeding"],
    ["t_suicide", "triageSuicide"]
  ];

  signes.forEach(([nom, cle]) => {
    const caseCochee = document.querySelector(
      'input[name="' + nom + '"]:checked'
    );

    if (caseCochee) {
      alertes.push(t(cle));
    }
  });

  if (alertes.length > 0) {
    return {
      niveau: "rouge",
      message:
        t("triageAlertPrefix") +
        " " +
        alertes.join(", ") +
        "."
    };
  }

  const texte = $("triageTexte").value.toLowerCase();
  const zone = $("triageZone").value;
  const intensite = parseInt(
    $("triageIntensite").value || "0",
    10
  );

  const motsUrgence =
    /(poitrine|respir|touff|saigne|suicide|chest|breath|choke|bleed|suicid)/i;

  if (motsUrgence.test(texte)) {
    return {
      niveau: "rouge",
      message: t("triageRedText")
    };
  }

  const douleurPoitrine =
    zone === "chest" || texte.includes("poitrine");

  if (douleurPoitrine && intensite >= 8) {
    return {
      niveau: "orange",
      message: t("triageOrangeText")
    };
  }

  const motsSurveillance =
    /(fièvre|fievre|ventre|toux|fever|belly|cough)/i;

  if (motsSurveillance.test(texte)) {
    return {
      niveau: "orange",
      message: t("triageOrangeText2")
    };
  }

  return {
    niveau: "vert",
    message: t("triageGreenText")
  };
}

function afficherTriage() {
  const resultat = analyserTriage();

  let classe = "result-vert";
  let titre = t("triageGreenTitle");
  let action = t("triageGreenAction");

  if (resultat.niveau === "rouge") {
    classe = "result-rouge";
    titre = t("triageRedTitle");
    action = t("triageRedAction");
  }

  if (resultat.niveau === "orange") {
    classe = "result-orange";
    titre = t("triageOrangeTitle");
    action = t("triageOrangeAction");
  }

  $("triageResultat").innerHTML = `
    <div class="result-box ${classe}">
      <div class="mtc-title">${titre}</div>
      <p class="notice">${resultat.message}</p>

      <div class="result-box">
        ${action}
      </div>

      <div class="notice">
        <strong>${afficherNumerosTexte()}</strong>
      </div>
    </div>
  `;
}

/* ---------------------------------------------------------
   PHRASE MÉDECIN
   --------------------------------------------------------- */

function creerPhrase() {
  const langue = $("phraseLangueMedecin").value;
  const situation = $("phraseSituation").value;
  const zone = $("phraseZone").value;
  const duree = $("phraseDuree").value;
  const intensite = $("phraseIntensite").value;

  const phrases = PHRASESLANG[langue] || PHRASESLANG.fr;
  const zones = ZONESLANG[langue] || ZONESLANG.fr;
  const durees = DUREESLANG[langue] || DUREESLANG.fr;

  let phrase = "";

  if (
    situation === "urgence" ||
    situation === "respiration"
  ) {
    phrase = phrases.urgence;
  } else {
    phrase = phrases.douleur
      .replace("ZONE", zones[zone] || zones.none)
      .replace("DUREE", durees[duree] || durees.unknown)
      .replace("INTENSITE", intensite || "—");
  }

  const direction = langue === "ar" ? "rtl" : "ltr";

  $("phraseResultat").innerHTML = `
    <div class="result-box result-vert" dir="${direction}">
      <div class="mtc-title">${t("phraseResultTitle")}</div>

      <div class="phrase-texte">${escapeHTML(phrase)}</div>

      <button
        class="secondary full"
        onclick="copierPhrase()"
      >
        ${t("phraseCopy")}
      </button>

      <button
        class="secondary full"
        onclick="activerOnglet('sante')"
      >
        ${t("phraseToPdf")}
      </button>
    </div>
  `;
}

function copierPhrase() {
  const phrase = document.querySelector(
    "#phraseResultat .phrase-texte"
  );

  if (!phrase) {
    return;
  }

  navigator.clipboard.writeText(
    phrase.textContent.trim()
  );
}

/* ---------------------------------------------------------
   MTC
   --------------------------------------------------------- */

function afficherQuestionsMtc() {
  const conteneur = $("questionsMtc");

  if (!conteneur) {
    return;
  }

  conteneur.innerHTML = QUESTIONSMTCBASE
    .map((question, index) => {
      const traduction =
        MTCTRAD[currentLang]?.[question.id] ||
        MTCTRAD.fr?.[question.id];

      const texte =
        traduction?.texte || question.texteFr;

      const options =
        traduction?.options || question.optionsFr;

      const listeOptions = options
        .map((option) => {
          return `
            <option value="${escapeHTML(option)}">
              ${escapeHTML(option)}
            </option>
          `;
        })
        .join("");

      return `
        <div class="mtc-question">
          <label>
            ${index + 1}. ${escapeHTML(texte)}
          </label>

          <select id="mtc-${question.id}">
            <option value="">
              ${t("triageChoose")}
            </option>

            ${listeOptions}
          </select>
        </div>
      `;
    })
    .join("");
}

function analyserMtc() {
  const tendances = {};

  QUESTIONSMTCBASE.forEach((question) => {
    const reponse = $("mtc-" + question.id)?.value;

    if (!reponse) {
      return;
    }

    if (
      !question.tendances ||
      !question.tendances[reponse]
    ) {
      return;
    }

    question.tendances[reponse].forEach((tendance) => {
      tendances[tendance] =
        (tendances[tendance] || 0) + 1;
    });
  });

  return Object.entries(tendances)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 3)
    .map(([cle]) => cle);
}

function afficherResultatMtc() {
  const cles = analyserMtc();
  const libelles = LIBELLES[currentLang] || LIBELLES.fr;

  if (cles.length === 0) {
    $("mtcResultat").innerHTML = `
      <div class="mtc-result">
        <div class="mtc-title">
          ${t("mtcNoResult")}
        </div>

        <p class="notice">
          ${t("mtcNoResultDesc")}
        </p>
      </div>
    `;

    return;
  }

  const principal = PROFILS[cles[0]];

  const autres = cles
    .slice(1)
    .map((cle) => {
      return (
        libelles[cle] ||
        PROFILS[cle]?.nom ||
        cle
      );
    })
    .join(", ");

  $("mtcResultat").innerHTML = `
    <div class="mtc-result">
      <div class="mtc-title">
        ${libelles[cles[0]] || principal.nom}
      </div>

      <p class="notice">
        ${principal.description}
      </p>

      <div class="mtc-section">
        <div class="mtc-title">
          ${t("mtcWellnessHint")}
        </div>

        <p class="notice">
          ${principal.piste}
        </p>
      </div>

      ${
        autres
          ? `
            <div class="mtc-section">
              <div class="mtc-title">
                ${t("mtcOtherHints")}
              </div>

              <p class="notice">
                ${autres}
              </p>
            </div>
          `
          : ""
      }

      <div class="carnet">
        <strong>
          ${t("mtcNotebook")}
        </strong>

        <div class="carnet-extrait">
          ${principal.carnet}
        </div>
      </div>

      <p
        class="notice"
        style="color:var(--red)"
      >
        ${t("mtcDisclaimer")}
      </p>
    </div>
  `;
}

/* ---------------------------------------------------------
   DOSSIER PDF
   --------------------------------------------------------- */

function recupererZones(langue) {
  const zones = [];

  document
    .querySelectorAll("#painRegions input:checked")
    .forEach((caseACocher) => {
      const traduction =
        ZONESLANG[langue]?.[caseACocher.value];

      zones.push(
        traduction || caseACocher.value
      );
    });

  return zones;
}

function recupererSymptomes() {
  const symptomes = [];

  if ($("symFever").checked) {
    symptomes.push(t("pdfFever"));
  }

  if ($("symBreath").checked) {
    symptomes.push(t("triageBreath"));
  }

  if ($("symVomit").checked) {
    symptomes.push(t("pdfVomit"));
  }

  if ($("symDiarrhea").checked) {
    symptomes.push(t("pdfDiarrhea"));
  }

  if ($("symBleeding").checked) {
    symptomes.push(t("pdfBleeding"));
  }

  if ($("symPregnant").checked) {
    symptomes.push(t("pdfPregnant"));
  }

  return symptomes;
}

function creerDossier() {
  const languePatient = $("patientLanguage").value;
  const langueMedecin = $("doctorLanguage").value;

  const zones = recupererZones(langueMedecin);
  const symptomes = recupererSymptomes();
  const mots = $("painWords").value.trim();

  const phraseBase =
    PHRASESLANG[langueMedecin]?.douleur ||
    PHRASESLANG.fr.douleur;

  const phrase = phraseBase
    .replace(
      "ZONE",
      zones.join(", ") || "—"
    )
    .replace(
      "DUREE",
      $("painDuration").value || "—"
    )
    .replace(
      "INTENSITE",
      $("painIntensity").value || "—"
    );

  const html = `
    <!doctype html>
    <html
      lang="${langueMedecin}"
      dir="${langueMedecin === "ar" ? "rtl" : "ltr"}"
    >
      <head>
        <meta charset="utf-8">

        <title>
          ${t("pdfDossierTitle")} — Lya
        </title>

        <style>
          body {
            font: 15px/1.5 Arial, sans-serif;
            max-width: 850px;
            margin: 35px auto;
            padding: 0 22px;
            color: #17251e;
          }

          h1 {
            color: #246b49;
          }

          table {
            width: 100%;
            border-collapse: collapse;
            margin: 18px 0;
          }

          td,
          th {
            border: 1px solid #ccd8cf;
            padding: 10px;
            text-align: start;
          }

          th {
            background: #edf4ef;
          }

          .box {
            border: 1px solid #ccd8cf;
            border-radius: 10px;
            padding: 14px;
            margin: 14px 0;
          }
        </style>
      </head>

      <body>
        <h1>
          ${t("pdfTitle")}
        </h1>

        <p>
          <strong>${t("pdfDate")} :</strong>
          ${new Date().toLocaleDateString()}
        </p>

        <p>
          <strong>
            ${t("pdfPatientLang")} :
          </strong>
          ${languePatient}
          <br>

          <strong>
            ${t("pdfDoctorLang")} :
          </strong>
          ${langueMedecin}
        </p>

        <table>
          <tr>
            <th>
              ${t("pdfMainPhrase")}
            </th>

            <td>
              ${escapeHTML(phrase)}
            </td>
          </tr>

          <tr>
            <th>
              ${t("pdfPainZones")}
            </th>

            <td>
              ${escapeHTML(
                zones.join(", ") ||
                t("pdfNotFilled")
              )}
            </td>
          </tr>

          <tr>
            <th>
              ${t("pdfIntensity")}
            </th>

            <td>
              ${escapeHTML(
                $("painIntensity").value ||
                t("pdfNotFilled")
              )}
            </td>
          </tr>

          <tr>
            <th>
              ${t("pdfSinceWhen")}
            </th>

            <td>
              ${escapeHTML(
                $("painDuration").value ||
                t("pdfNotFilled")
              )}
            </td>
          </tr>

          <tr>
            <th>
              ${t("pdfPainType")}
            </th>

            <td>
              ${escapeHTML(
                $("painType").value ||
                t("pdfNotFilled")
              )}
            </td>
          </tr>

          <tr>
            <th>
              ${t("pdfCourse")}
            </th>

            <td>
              ${escapeHTML(
                $("painCourse").value ||
                t("pdfNotFilled")
              )}
            </td>
          </tr>

          <tr>
            <th>
              ${t("pdfSymptomsTitle")}
            </th>

            <td>
              ${escapeHTML(
                symptomes.join(", ") ||
                t("pdfNoneReported")
              )}
            </td>
          </tr>
        </table>

        <div class="box">
          <strong>
            ${t("pdfWords")}
          </strong>

          <p>
            ${escapeHTML(
              mots || t("pdfNotFilled")
            )}
          </p>
        </div>

        <p>
          <em>
            ${t("pdfFooterNote")}
          </em>
        </p>
      </body>
    </html>
  `;

  ouvrirPdf(html);
}

function ouvrirPdf(html) {
  const fenetre = window.open("", "_blank");

  if (!fenetre) {
    $("painPdfStatus").textContent =
      t("pdfPopupBlocked");

    return;
  }

  fenetre.document.open();
  fenetre.document.write(html);
  fenetre.document.close();
  fenetre.focus();

  setTimeout(() => {
    fenetre.print();
  }, 400);

  $("painPdfStatus").textContent =
    t("pdfReady");
}

function creerPrompt() {
  const langueMedecin = $("doctorLanguage").value;
  const zones = recupererZones(langueMedecin);
  const symptomes = recupererSymptomes();

  const tendancesMtc = analyserMtc()
    .map((cle) => {
      return PROFILS[cle]?.nom || cle;
    })
    .join(", ");

  const prompt = `
${t("pdfPromptIntro")}

${t("pdfPromptRules")}

- ${t("pdfPainZones")} : ${
    zones.join(", ") || t("pdfNotFilled")
  }
- ${t("pdfIntensity")} : ${
    $("painIntensity").value || t("pdfNotFilled")
  }
- ${t("pdfSinceWhen")} : ${
    $("painDuration").value || t("pdfNotFilled")
  }
- ${t("pdfPainType")} : ${
    $("painType").value || t("pdfNotFilled")
  }
- ${t("pdfCourse")} : ${
    $("painCourse").value || t("pdfNotFilled")
  }
- ${t("pdfSymptomsTitle")} : ${
    symptomes.join(", ") || t("pdfNoneReported")
  }
- ${t("pdfWords")} : ${
    $("painWords").value.trim() || t("pdfNotFilled")
  }
- MTC : ${tendancesMtc || t("pdfNotFilled")}
  `.trim();

  $("promptOutput").textContent = prompt;
  $("promptResult").classList.remove("hidden");
}

function copierPrompt() {
  navigator.clipboard.writeText(
    $("promptOutput").textContent
  );
}

/* ---------------------------------------------------------
   ANALYSE APPROFONDIE
   --------------------------------------------------------- */

function recupererReponsesMtc() {
  return QUESTIONSMTCBASE
    .map((question, index) => {
      const reponse = $("mtc-" + question.id)?.value;

      if (!reponse) {
        return null;
      }

      const traduction =
        MTCTRAD[currentLang]?.[question.id] ||
        MTCTRAD.fr?.[question.id];

      const texte =
        traduction?.texte || question.texteFr;

      return (
        (index + 1) +
        ". " +
        texte +
        " : " +
        reponse
      );
    })
    .filter(Boolean)
    .join("\n");
}

function recupererDonneesSante() {
  const zones = recupererZones(
    $("doctorLanguage").value
  );

  const symptomes = recupererSymptomes();

  return `
- Zones douloureuses : ${
    zones.join(", ") || "non renseignées"
  }
- Intensité : ${
    $("painIntensity").value || "non renseignée"
  }
- Depuis : ${
    $("painDuration").value || "non renseignée"
  }
- Type de douleur : ${
    $("painType").value || "non renseigné"
  }
- Évolution : ${
    $("painCourse").value || "non renseignée"
  }
- Autres symptômes : ${
    symptomes.join(", ") || "aucun signalé"
  }
- Mots du patient : ${
    $("painWords").value.trim() || "non renseignés"
  }
  `.trim();
}

function preparerAnalyseInternationale() {
  const reponsesMtc = recupererReponsesMtc();
  const donneesSante = recupererDonneesSante();
  const pays = $("paysUrgence")?.value || "non renseigné";

  const analyse = `
# Demande d’analyse exploratoire Lya

Tu es un assistant documentaire international en herboristerie,
phytothérapie, pharmacopées traditionnelles et acupuncture.

Tu ne poses pas de diagnostic.
Tu ne prescris aucun traitement.
Tu ne recommandes jamais une plante, une dose ou une puncture.
Tu renvoies systématiquement vers un professionnel de santé qualifié.

## Pays de référence

${pays}

## Informations déclarées par la personne

${donneesSante}

## Réponses au questionnaire MTC

${reponsesMtc || "Aucune réponse MTC renseignée."}

## Demande

À partir de ces éléments, propose une analyse exploratoire structurée :

1. Repères traditionnels possibles, sans conclusion médicale.
2. Éléments à discuter avec un professionnel de santé.
3. Plantes ou préparations traditionnellement documentées,
uniquement si leur sécurité, leur identification botanique
et leur statut réglementaire sont clairs.
4. Risques, interactions, contre-indications et précautions.
5. Points d’acupuncture éventuellement documentés,
avec repères anatomiques précis, sans consigne de puncture.
6. Niveau de fiabilité des informations.
7. Sources à consulter.
8. Signes qui imposent une consultation rapide ou une urgence.

## Règles obligatoires

- Distingue clairement tradition, données scientifiques et sécurité.
- N’assimile jamais un usage traditionnel
à une efficacité clinique démontrée.
- Utilise le nom scientifique latin pour identifier une plante.
- Ne recommande pas la cueillette d’une espèce protégée
ou mal identifiée.
- Ne propose pas de dose personnalisée.
- Ne propose pas d’association plante-médicament
sans avertissement professionnel.
- Ne donne jamais de profondeur, d’angle
ou de trajectoire d’aiguille.
- Rappelle que les actes invasifs sont réservés
aux professionnels qualifiés.
- Termine toujours par un rappel de sécurité
et l’invitation à consulter un professionnel.
  `.trim();

  $("analyseInternationaleTexte").textContent = analyse;
  $("analyseInternationaleResultat")
    .classList.remove("hidden");
}

function copierAnalyseInternationale() {
  navigator.clipboard.writeText(
    $("analyseInternationaleTexte").textContent
  );
}

/* ---------------------------------------------------------
   URGENCES
   --------------------------------------------------------- */

const URGENCES_PAYS = {
  FR: {
    nom: "France",
    numeros: [
      {
        label: "SAMU / urgences médicales",
        numero: "15"
      },
      {
        label: "Numéro d’urgence européen",
        numero: "112"
      },
      {
        label: "Sapeurs-pompiers",
        numero: "18"
      },
      {
        label: "Police",
        numero: "17"
      }
    ]
  },

  BE: {
    nom: "Belgique",
    numeros: [
      {
        label: "Numéro d’urgence européen",
        numero: "112"
      },
      {
        label: "Police",
        numero: "101"
      },
      {
        label: "Pompiers / ambulance",
        numero: "100"
      }
    ]
  },

  CH: {
    nom: "Suisse",
    numeros: [
      {
        label: "Ambulance",
        numero: "144"
      },
      {
        label: "Numéro d’urgence européen",
        numero: "112"
      },
      {
        label: "Police",
        numero: "117"
      },
      {
        label: "Pompiers",
        numero: "118"
      }
    ]
  },

  CA: {
    nom: "Canada",
    numeros: [
      {
        label: "Urgences",
        numero: "911"
      }
    ]
  },

  SN: {
    nom: "Sénégal",
    numeros: [
      {
        label: "SAMU",
        numero: "1515"
      },
      {
        label: "Pompiers",
        numero: "18"
      }
    ]
  },

  MA: {
    nom: "Maroc",
    numeros: [
      {
        label: "Urgences médicales",
        numero: "15"
      },
      {
        label: "Numéro d’urgence européen",
        numero: "112"
      },
      {
        label: "Pompiers",
        numero: "15"
      },
      {
        label: "Police",
        numero: "19"
      }
    ]
  },

  ML: {
    nom: "Mali",
    numeros: [
      {
        label: "Urgences médicales",
        numero: "15"
      },
      {
        label: "Numéro d’urgence européen",
        numero: "112"
      },
      {
        label: "Pompiers",
        numero: "18"
      }
    ]
  },

  CI: {
    nom: "Côte d’Ivoire",
    numeros: [
      {
        label: "Urgences médicales",
        numero: "15"
      },
      {
        label: "Numéro d’urgence européen",
        numero: "112"
      },
      {
        label: "Pompiers",
        numero: "18"
      },
      {
        label: "Police",
        numero: "17"
      }
    ]
  },

  CM: {
    nom: "Cameroun",
    numeros: [
      {
        label: "Urgences",
        numero: "112"
      },
      {
        label: "Pompiers",
        numero: "17"
      },
      {
        label: "Police",
        numero: "17"
      }
    ]
  },

  TR: {
    nom: "Turquie",
    numeros: [
      {
        label: "Urgences",
        numero: "112"
      }
    ]
  },

  KE: {
    nom: "Kenya",
    numeros: [
      {
        label: "Urgences",
        numero: "999"
      },
      {
        label: "Numéro d’urgence européen",
        numero: "112"
      }
    ]
  },

  TZ: {
    nom: "Tanzanie",
    numeros: [
      {
        label: "Urgences",
        numero: "112"
      }
    ]
  },

  international: {
    nom: "Autre pays",
    numeros: [
      {
        label:
          "Numéro d’urgence européen / international",
        numero: "112"
      },
      {
        label:
          "Numéro d’urgence nord-américain",
        numero: "911"
      }
    ]
  }
};

function detecterPaysUrgence() {
  const langue = (
    navigator.language || "fr"
  ).toLowerCase();

  if (langue.startsWith("fr")) {
    return "FR";
  }

  if (langue.startsWith("ar")) {
    return "MA";
  }

  if (langue.startsWith("tr")) {
    return "TR";
  }

  return "international";
}

function afficherUrgencesPays() {
  const selectPays = $("paysUrgence");

  if (!selectPays) {
    return;
  }

  const pays = selectPays.value;
  const infos =
    URGENCES_PAYS[pays] ||
    URGENCES_PAYS.international;

  let texteNumeros =
    "<strong>" +
    infos.nom +
    "</strong><br>";

  let boutons = "";

  infos.numeros.forEach((urgence) => {
    texteNumeros +=
      urgence.label +
      " : <strong>" +
      urgence.numero +
      "</strong><br>";

    boutons += `
      <a
        class="bouton-appel"
        href="tel:${urgence.numero}"
      >
        📞 Appeler ${urgence.label} — ${urgence.numero}
      </a>
    `;
  });

  $("numerosUrgenceRapides").innerHTML =
    texteNumeros;

  $("boutonsAppelUrgence").innerHTML = boutons;
}

function afficherConsignesUrgence() {
  const fiche = $("urgenceDetails");

  fiche.classList.toggle("hidden");

  if (!fiche.classList.contains("hidden")) {
    $("paysUrgence").value =
      detecterPaysUrgence();

    afficherUrgencesPays();

    $("statutPositionUrgence").textContent =
      "Appuie sur « Détecter ma position » pour proposer automatiquement ton pays.";

    fiche.scrollIntoView({
      behavior: "smooth",
      block: "start"
    });
  }
}

function detecterPositionUrgence() {
  const statut = $("statutPositionUrgence");

  statut.textContent =
    "Recherche de ta position…";

  if (!navigator.geolocation) {
    statut.textContent =
      "La géolocalisation n’est pas disponible sur cet appareil. Choisis ton pays manuellement.";

    return;
  }

  navigator.geolocation.getCurrentPosition(
    async (positionRecue) => {
      const latitude =
        positionRecue.coords.latitude;

      const longitude =
        positionRecue.coords.longitude;

      position = {
        lat: latitude,
        lon: longitude
      };

      statut.textContent =
        "Position détectée : " +
        latitude.toFixed(4) +
        ", " +
        longitude.toFixed(4);

      try {
        const pays =
          await trouverPaysDepuisPosition(
            latitude,
            longitude
          );

        if (pays && URGENCES_PAYS[pays]) {
          $("paysUrgence").value = pays;
          afficherUrgencesPays();

          statut.textContent +=
            " — Pays détecté : " +
            URGENCES_PAYS[pays].nom;
        } else {
          statut.textContent +=
            " — Pays non reconnu. Choisis ton pays manuellement.";
        }
      } catch (erreur) {
        statut.textContent +=
          " — Impossible de déterminer le pays sans internet. Choisis ton pays manuellement.";

        $("paysUrgence").value =
          detecterPaysUrgence();

        afficherUrgencesPays();
      }
    },
    (erreur) => {
      if (erreur.code === 1) {
        statut.textContent =
          "Autorisation de localisation refusée. Choisis ton pays manuellement.";
      } else {
        statut.textContent =
          "Impossible d’obtenir la position. Choisis ton pays manuellement.";
      }

      $("paysUrgence").value =
        detecterPaysUrgence();

      afficherUrgencesPays();
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    }
  );
}

async function trouverPaysDepuisPosition(
  latitude,
  longitude
) {
  const url =
    "https://nominatim.openstreetmap.org/reverse" +
    "?format=jsonv2" +
    "&lat=" +
    encodeURIComponent(latitude) +
    "&lon=" +
    encodeURIComponent(longitude) +
    "&zoom=3" +
    "&addressdetails=1" +
    "&accept-language=fr";

  const reponse = await fetch(url, {
    headers: {
      "Accept-Language": "fr"
    }
  });

  if (!reponse.ok) {
    throw new Error(
      "Service de localisation indisponible"
    );
  }

  const donnees = await reponse.json();

  return (
    donnees.address?.country_code?.toUpperCase() ||
    null
  );
}

function afficherNumeros() {
  const pays = $("country").value;
  const numeros =
    NUMEROS[pays] || NUMEROS.international;

  let texte =
    t("helpEmergencyTitle") +
    " : " +
    numeros.urgence;

  if (numeros.pompiers) {
    texte +=
      " — " +
      t("helpFirefighters") +
      " : " +
      numeros.pompiers;
  }

  if (numeros.police) {
    texte +=
      " — " +
      t("helpPolice") +
      " : " +
      numeros.police;
  }

  $("emergencyNumbers").textContent = texte;
}

function afficherNumerosTexte() {
  const pays = $("country").value;
  const numeros =
    NUMEROS[pays] || NUMEROS.international;

  let texte =
    t("helpEmergencyTitle") +
    " : " +
    numeros.urgence;

  if (numeros.pompiers) {
    texte +=
      " — " +
      t("helpFirefighters") +
      " : " +
      numeros.pompiers;
  }

  if (numeros.police) {
    texte +=
      " — " +
      t("helpPolice") +
      " : " +
      numeros.police;
  }

  return texte;
}

/* ---------------------------------------------------------
   GÉOLOCALISATION
   --------------------------------------------------------- */

function localiser() {
  $("geoError").textContent = "";
  $("geoStatus").textContent =
    t("helpLocating");

  if (!navigator.geolocation) {
    $("geoStatus").textContent = "";
    $("geoError").textContent =
      t("helpGeoUnavailable");

    return;
  }

  navigator.geolocation.getCurrentPosition(
    (positionRecue) => {
      position = {
        lat: positionRecue.coords.latitude,
        lon: positionRecue.coords.longitude
      };

      $("geoStatus").textContent = t(
        "helpPositionFound"
      )
        .replace(
          "LAT",
          position.lat.toFixed(4)
        )
        .replace(
          "LON",
          position.lon.toFixed(4)
        );
    },
    (erreur) => {
      $("geoStatus").textContent = "";

      $("geoError").textContent =
        erreur.code === 1
          ? t("helpGeoDenied")
          : t("helpGeoError");
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 0
    }
  );
}

async function chercherLieux(type) {
  if (!position) {
    $("geoError").textContent =
      t("helpGeoFirst");

    return;
  }

  $("geoResults").innerHTML =
    `<p class="notice">${t("helpSearching")}</p>`;

  const filtres = {
    pharmacy:
      'node["amenity"="pharmacy"];way["amenity"="pharmacy"];',

    doctor:
      'node["amenity"="doctors"];way["amenity"="doctors"];node["amenity"="clinic"];way["amenity"="clinic"];',

    hospital:
      'node["amenity"="hospital"];way["amenity"="hospital"];'
  };

  const requete = `
    [out:json][25];
    (
      ${filtres[type]}
    );
    out center 25;
  `;

  try {
    const reponse = await fetch(
      "https://overpass-api.de/api/interpreter",
      {
        method: "POST",
        headers: {
          "Content-Type":
            "application/x-www-form-urlencoded"
        },
        body:
          "data=" +
          encodeURIComponent(requete)
      }
    );

    if (!reponse.ok) {
      throw new Error("Erreur Overpass");
    }

    const donnees = await reponse.json();
    const lieux = donnees.elements || [];

    if (lieux.length === 0) {
      $("geoResults").innerHTML =
        `<p class="notice">${t("helpNoResult")}</p>`;

      return;
    }

    $("geoResults").innerHTML = lieux
      .map((lieu) => {
        const nom =
          lieu.tags?.name ||
          t("helpUnnamedPlace");

        const lat =
          lieu.lat || lieu.center?.lat;

        const lon =
          lieu.lon || lieu.center?.lon;

        return `
          <div class="place">
            <strong>
              ${escapeHTML(nom)}
            </strong>
            <br>

            <a
              href="https://www.openstreetmap.org/?mlat=${lat}&mlon=${lon}#map=17/${lat}/${lon}"
              target="_blank"
              rel="noopener"
            >
              ${t("helpOpenMap")}
            </a>
          </div>
        `;
      })
      .join("");
  } catch (erreur) {
    $("geoResults").innerHTML =
      `<p class="notice">${t("helpSearchError")}</p>`;
  }
}

async function chercherParAdresse() {
  const adresse = $("place").value.trim();

  if (!adresse) {
    $("geoError").textContent =
      t("helpPlaceRequired");

    return;
  }

  $("geoResults").innerHTML =
    `<p class="notice">${t("helpSearching")}</p>`;

  try {
    const url =
      "https://nominatim.openstreetmap.org/search" +
      "?format=json&limit=1&q=" +
      encodeURIComponent(adresse);

    const reponse = await fetch(url, {
      headers: {
        "Accept-Language": "fr"
      }
    });

    const resultats = await reponse.json();

    if (resultats.length === 0) {
      $("geoResults").innerHTML =
        `<p class="notice">${t("helpNoResult")}</p>`;

      return;
    }

    position = {
      lat: parseFloat(resultats[0].lat),
      lon: parseFloat(resultats[0].lon)
    };

    $("geoStatus").textContent = t(
      "helpPositionFound"
    )
      .replace(
        "LAT",
        position.lat.toFixed(4)
      )
      .replace(
        "LON",
        position.lon.toFixed(4)
      );

    await chercherLieux(
      $("service").value
    );
  } catch (erreur) {
    $("geoResults").innerHTML =
      `<p class="notice">${t("helpSearchError")}</p>`;
  }
}

/* ---------------------------------------------------------
   CLAVIER VIRTUEL
   --------------------------------------------------------- */

const DISPOSITIONS = {
  fr: "french",
  en: "english",
  es: "spanish",
  ar: "arabic",
  zh: "chinese",
  tr: "turkish",
  sw: "english"
};

const NOMS_LANGUES = {
  fr: "Français",
  en: "English",
  es: "Español",
  ar: "العربية",
  zh: "中文",
  tr: "Türkçe",
  sw: "Kiswahili"
};

function initialiserClavier(langue) {
  const conteneur = $("keyboard");

  if (!conteneur) {
    return;
  }

  if (
    typeof SimpleKeyboard === "undefined" ||
    typeof SimpleKeyboardLayouts === "undefined"
  ) {
    return;
  }

  const disposition =
    DISPOSITIONS[langue] || "french";

  if (!clavier) {
    clavier = new SimpleKeyboard.default({
      onChange: (texte) => {
        insererTexteClavier(texte);
      },
      onKeyPress: (bouton) => {
        gererBoutonClavier(bouton);
      },
      layoutName: "default",
      layout:
        SimpleKeyboardLayouts[disposition],
      physicalKeyboardHighlight: true,
      mergeDisplay: true
    });
  } else {
    clavier.setOptions({
      layout:
        SimpleKeyboardLayouts[disposition]
    });
  }
}

function insererTexteClavier(texte) {
  if (!champActif) {
    return;
  }

  champActif.value = texte;
  champActif.dispatchEvent(
    new Event("input", {
      bubbles: true
    })
  );
}

function gererBoutonClavier(bouton) {
  if (
    bouton === "{shift}" ||
    bouton === "{lock}"
  ) {
    const dispositionActuelle =
      clavier.options.layoutName;

    clavier.setOptions({
      layoutName:
        dispositionActuelle === "default"
          ? "shift"
          : "default"
    });
  }
}

function activerClavierSurChamp(event) {
  const champ = event.target;

  const typesAutorises = [
    "text",
    "search",
    "url",
    "tel",
    "password"
  ];

  if (
    champ.tagName !== "TEXTAREA" &&
    !typesAutorises.includes(champ.type)
  ) {
    return;
  }

  document
    .querySelectorAll(".champ-clavier")
    .forEach((element) => {
      element.classList.remove(
        "champ-clavier"
      );
    });

  champActif = champ;
  champ.classList.add("champ-clavier");

  if (clavier) {
    clavier.setInput(champ.value);
  }
}

/* ---------------------------------------------------------
   VOIX
   --------------------------------------------------------- */

const CODES_VOIX = {
  fr: "fr-FR",
  en: "en-US",
  es: "es-ES",
  ar: "ar-SA",
  zh: "zh-CN",
  tr: "tr-TR",
  sw: "sw-KE"
};

function trouverVoix(langue) {
  const voixDisponibles =
    window.speechSynthesis.getVoices();

  const code =
    CODES_VOIX[langue] || "fr-FR";

  let voix = voixDisponibles.find(
    (voixActuelle) =>
      voixActuelle.lang.toLowerCase() ===
      code.toLowerCase()
  );

  if (!voix) {
    voix = voixDisponibles.find(
      (voixActuelle) =>
        voixActuelle.lang
          .toLowerCase()
          .startsWith(
            langue.toLowerCase()
          )
    );
  }

  return voix || null;
}

function lireTexte(texte, langue) {
  const statut = $("statutVoix");

  if (!texte.trim()) {
    statut.textContent =
      "Écris d’abord un texte à lire.";

    return;
  }

  if (!("speechSynthesis" in window)) {
    statut.textContent =
      "La lecture vocale n’est pas disponible dans ce navigateur.";

    return;
  }

  window.speechSynthesis.cancel();

  const phrase =
    new SpeechSynthesisUtterance(texte);

  const voix = trouverVoix(langue);

  phrase.lang =
    CODES_VOIX[langue] || "fr-FR";

  if (voix) {
    phrase.voice = voix;

    statut.textContent =
      "Lecture en cours : " +
      voix.name;
  } else {
    statut.textContent =
      "Aucune voix installée pour cette langue. Ajoute-la dans les réglages de ton appareil.";
  }

  window.speechSynthesis.speak(phrase);
}

/* ---------------------------------------------------------
   PAIEMENT ET INSTALLATION
   --------------------------------------------------------- */

function payerConsultation() {
  window.open(
    LIEN_PAIEMENT_LYA,
    "_blank"
  );
}

window.addEventListener(
  "beforeinstallprompt",
  (evenement) => {
    evenement.preventDefault();
    evenementInstallation = evenement;

    if ($("btnInstaller")) {
      $("btnInstaller").style.display =
        "block";
    }
  }
);

function installerLya() {
  if (!evenementInstallation) {
    return;
  }

  evenementInstallation.prompt();

  evenementInstallation.userChoice.then(
    (choix) => {
      if (choix.outcome === "accepted") {
        $("btnInstaller").style.display =
          "none";
      }

      evenementInstallation = null;
    }
  );
}

/* ---------------------------------------------------------
   DÉMARRAGE
   --------------------------------------------------------- */

document.addEventListener(
  "DOMContentLoaded",
  () => {
    initTheme();
    afficherQuestionsMtc();
    afficherNumeros();
    afficherUrgencesPays();

    const langueDetectee = (
      navigator.language || "fr"
    ).slice(0, 2).toLowerCase();

    appliquerLangue(langueDetectee);

    document.addEventListener(
      "focusin",
      activerClavierSurChamp
    );

    $("themeToggle").addEventListener(
      "click",
      toggleTheme
    );

    $("language").addEventListener(
      "change",
      (event) => {
        appliquerLangue(
          event.target.value
        );
      }
    );

    document
      .querySelectorAll(".tab")
      .forEach((onglet) => {
        onglet.addEventListener(
          "click",
          () => {
            activerOnglet(
              onglet.dataset.tab
            );
          }
        );
      });

    document
      .querySelectorAll("[data-go]")
      .forEach((bouton) => {
        bouton.addEventListener(
          "click",
          () => {
            activerOnglet(
              bouton.dataset.go
            );
          }
        );
      });

    $("send").addEventListener(
      "click",
      envoyerMessage
    );

    $("message").addEventListener(
      "keydown",
      (event) => {
        if (
          event.key === "Enter" &&
          !event.shiftKey
        ) {
          event.preventDefault();
          envoyerMessage();
        }
      }
    );

    $("btnTriage").addEventListener(
      "click",
      afficherTriage
    );

    $("btnPhrase").addEventListener(
      "click",
      creerPhrase
    );

    $("btnMtc").addEventListener(
      "click",
      afficherResultatMtc
    );

    $("btnAnalyseInternationale")
      .addEventListener(
        "click",
        preparerAnalyseInternationale
      );

    $(
      "btnCopierAnalyseInternationale"
    ).addEventListener(
      "click",
      copierAnalyseInternationale
    );

    $("makePainPdf").addEventListener(
      "click",
      creerDossier
    );

    $("makePrompt").addEventListener(
      "click",
      creerPrompt
    );

    $("copyPrompt").addEventListener(
      "click",
      copierPrompt
    );

    $("urgentButton").addEventListener(
      "click",
      afficherConsignesUrgence
    );

    $("paysUrgence").addEventListener(
      "change",
      afficherUrgencesPays
    );

    $("btnPositionUrgence").addEventListener(
      "click",
      detecterPositionUrgence
    );

    $("btnLocate").addEventListener(
      "click",
      localiser
    );

    document
      .querySelectorAll(
        "#geoServices button"
      )
      .forEach((bouton) => {
        bouton.addEventListener(
          "click",
          () => {
            chercherLieux(
              bouton.dataset.type
            );
          }
        );
      });

    $("searchPlace").addEventListener(
      "click",
      chercherParAdresse
    );

    $("btnLireTexte").addEventListener(
      "click",
      () => {
        lireTexte(
          $("texteAVoice").value,
          $("langueSourceVoix").value
        );
      }
    );

    $("btnPayerConsultation").addEventListener(
      "click",
      payerConsultation
    );

    $("btnInstaller").addEventListener(
      "click",
      installerLya
    );

    if ("speechSynthesis" in window) {
      window.speechSynthesis.onvoiceschanged =
        () => {
          trouverVoix(
            $("langueSourceVoix").value
          );
        };
    }
  }
);
