const $ = (id) => document.getElementById(id);
const emergencyNumbers = {
  FR: [{label:"SAMU 15",number:"15"},{label:"Pompiers 18",number:"18"},{label:"Urgence européenne 112",number:"112"},{label:"Urgence par SMS / visio 114",number:"114"}],
  SN: [{label:"SAMU 1515",number:"1515"},{label:"Pompiers 18",number:"18"}],
  MA: [{label:"Urgences médicales 141",number:"141"},{label:"Protection civile 15",number:"15"}],
  OTHER: [{label:"Urgence internationale 112*",number:"112"}]
};
const phrases = {
  pain:{fr:"J'ai mal. Pouvez-vous m'aider, s'il vous plaît ?",en:"I am in pain. Could you please help me?",ar:"أشعر بالألم. هل يمكنك مساعدتي من فضلك؟",wol:"Dama am metit. Ndax mën nga ma dimbali, su la neexee?"},
  allergy:{fr:"J'ai une allergie. Voici ce à quoi je suis allergique :",en:"I have an allergy. This is what I am allergic to:",ar:"لدي حساسية. هذا ما أعاني من حساسية تجاهه:",wol:"Am naa allergie. Lii mooy li ma am allergie ci."},
  medicine:{fr:"Je prends ces médicaments. Pouvez-vous vérifier qu'ils sont compatibles ?",en:"I take these medicines. Could you check whether they are safe together?",ar:"أستخدم هذه الأدوية. هل يمكنك التأكد من أنها مناسبة معًا؟",wol:"Maa ngi jëfandikoo yii garab. Ndax mën nga seet ndax ñoo dëppoo?"},
  help:{fr:"Je ne parle pas bien votre langue. Pouvez-vous m'aider ?",en:"I do not speak your language well. Could you help me?",ar:"لا أتحدث لغتكم جيدًا. هل يمكنكم مساعدتي؟",wol:"Duma wax bu baax sa làkk. Ndax mën nga ma dimbali?"},
  emergency:{fr:"J'ai besoin d'une aide médicale urgente. Appelez les secours, s'il vous plaît.",en:"I need urgent medical help. Please call emergency services.",ar:"أحتاج إلى مساعدة طبية عاجلة. اتصلوا بالإسعاف من فضلكم.",wol:"Soxla naa ndimbal faj bu gaaw. Wooyal ndimbal, su la neexee."},
  pregnant:{fr:"Je suis enceinte. J'ai besoin de parler à un professionnel de santé.",en:"I am pregnant. I need to speak to a healthcare professional.",ar:"أنا حامل. أحتاج إلى التحدث إلى مختص صحي.",wol:"Am naa ëmb. Soxla naa wax ak ku xam wér-gu-yaram."},
  breathing:{fr:"J'ai du mal à respirer. J'ai besoin d'une aide urgente.",en:"I am having difficulty breathing. I need urgent help.",ar:"أجد صعوبة في التنفس. أحتاج إلى مساعدة عاجلة.",wol:"Jafe na ma di noyyi. Soxla naa ndimbal bu gaaw."}
};
const langNames={fr:"FRANÇAIS",en:"ENGLISH",ar:"العربية",wol:"WOLOF"};
function normalize(s){return s.toLocaleLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/[']/g," ").replace(/[^a-z0-9\s]/g," ").replace(/\s+/g," ").trim();}
const redFlags = [
  {terms:["douleur poitrine","mal poitrine","oppression poitrine","poitrine serree","douleur thoracique","chest pain","dolor pecho"],why:"Une douleur thoracique nouvelle ou intense peut être grave."},
  {terms:["difficulte respirer","du mal a respirer","ne peux pas respirer","etouffe","essoufflement au repos","shortness of breath","difficulty breathing"],why:"Une difficulté respiratoire peut nécessiter une aide immédiate."},
  {terms:["visage paralys","bouche tordue","parole trouble","bras faible soudain","faiblesse soudaine d un cote","stroke"],why:"Ces signes peuvent évoquer un AVC : chaque minute compte."},
  {terms:["perdu connaissance","inconscient","ne se reveille pas","convulsion","crise epilepsie"],why:"Une perte de connaissance ou des convulsions nécessitent une évaluation urgente."},
  {terms:["saigne beaucoup","hemorragie","vomis du sang","vomissement sang","selles noires","sang dans les selles"],why:"Un saignement important ou digestif peut être grave."},
  {terms:["allergie langue gonfle","gorge gonfle allergie","gonflement gorge","anaphylaxie"],why:"Un gonflement de la langue ou de la gorge après une allergie peut être une urgence."},
  {terms:["suicider","me tuer","veux mourir","faire une overdose","trop de medicaments"],why:"Vous méritez une aide immédiate et bienveillante. Ne restez pas seul."}
];
function getNumbers(){return emergencyNumbers[$("country")].value||emergencyNumbers.OTHER;}
function showResult(){
  const raw=$("symptoms").value.trim();
  if(!raw){$("symptoms").focus();return;}
  const t=normalize(raw);
  const match=redFlags.find(f=>f.terms.some(term=>t.includes(normalize(term))));
  const box=$("result");box.classList.remove("hidden");box.classList.toggle("alert",!!match);
  const nums=getNumbers();
  const heading=match?"Un signe d'alerte possible a été repéré":"Lya ne peut pas confirmer que la situation est sans danger";
  const message=match?match.why:"L'absence de mot d'alerte ne signifie pas qu'il n'y a pas de problème. Si le symptôme est nouveau, important, persistant ou vous inquiète, contactez un professionnel de santé aujourd'hui.";
  const action=match?"Appelez maintenant les secours. Ne conduisez pas vous-même. Si possible, demandez à quelqu'un de rester avec vous.":"En cas d'aggravation, de douleur intense ou de doute, appelez les urgences. Sinon, demandez conseil à un médecin ou à un pharmacien.";
  box.replaceChildren();
  const h=document.createElement("h3");h.textContent=heading;box.append(h);
  const p=document.createElement("p");p.textContent=message;box.append(p);
  const a=document.createElement("p");a.textContent=action;box.append(a);
  const links=document.createElement("div");links.className="call-links";
  nums.forEach(n=>{const link=document.createElement("a");link.href="tel:"+n.number;link.textContent=n.label;links.append(link);});
  box.append(links);
  const small=document.createElement("p");small.className="micro";small.textContent="Lya est un outil d'information et de communication, pas un dispositif médical. Cette détection par mots-clés est limitée et ne remplace pas un appel aux secours ni un avis clinique.";box.append(small);
  box.scrollIntoView({behavior:"smooth",block:"nearest"});
}
function renderPhrase(){
  const key=$("phraseType").value,lang=$("language").value;
  const phrase=phrases[key][lang]||phrases[key].fr;
  const card=$("phraseCard");card.dir=lang==="ar"?"rtl":"ltr";card.replaceChildren();
  const name=document.createElement("div");name.className="lang";name.textContent=langNames[lang]||"FRANÇAIS";
  const text=document.createElement("p");text.className="phrase";text.textContent=phrase;
  card.append(name,text);
  card.dataset.copy=phrase;
}
function showEmergency(){
  const nums=getNumbers();
  const best=nums[0];
  if(best && confirm("Appeler "+best.label+" ?")) location.href="tel:"+best.number;
}

// === CORRECTION : tout le code DOM est maintenant dans DOMContentLoaded ===
document.addEventListener("DOMContentLoaded", () => {
  document.querySelectorAll(".tab").forEach(btn=>btn.addEventListener("click",()=>{
    document.querySelectorAll(".tab").forEach(x=>x.classList.toggle("active",x===btn));
    document.querySelectorAll(".panel").forEach(p=>p.classList.toggle("active",p.id==="panel-"+btn.dataset.tab));
  }));
  $("analyzeBtn").addEventListener("click",showResult);
  $("emergencyBtn").addEventListener("click",showEmergency);
  $("phraseType").addEventListener("change",renderPhrase);
  $("language").addEventListener("change",renderPhrase);
  $("copyPhrase").addEventListener("click",async()=>{
    try{await navigator.clipboard.writeText($("phraseCard").dataset.copy||"");$("copyPhrase").textContent="Phrase copiée ✓";}
    catch{$("copyPhrase").textContent="Copie non disponible";}
    setTimeout(()=>$("copyPhrase").textContent="Copier la phrase",1800);
  });
  $("mapBtn").addEventListener("click",()=>{
    const type=$("placeType").value;
    const terms={pharmacy:"pharmacie",doctor:"médecin centre de santé",hospital:"hôpital urgences"};
    const query=[terms[type],$("place").value].filter(Boolean).join(" ");
    window.open("https://www.openstreetmap.org/search?query="+encodeURIComponent(query),"__blank","noopener,noreferrer");
  });
  let breathTimer=null,breathEnd=null;
  $("breathBtn").addEventListener("click",()=>{
    if(breathTimer){clearInterval(breathTimer);clearTimeout(breathEnd);breathTimer=null;$("breathBtn").textContent="Recommencer 1 minute";$("breathText").textContent="Pause";$("breathOrb").classList.remove("expand");return;}
    const start=Date.now();
    function tick(){
      const elapsed=Math.floor((Date.now()-start)/1000),phase=elapsed%8;
      $("breathText").textContent=phase<4?"Inspirez doucement":"Expirez doucement";
      $("breathOrb").classList.toggle("expand",phase<4);
      $("breathHint").textContent=phase<4?"Laissez l'air entrer, sans forcer.":"Laissez l'air sortir tranquillement.";
      if(elapsed>=60){clearInterval(breathTimer);breathTimer=null;$("breathText").textContent="Bravo";$("breathHint").textContent="Arrêtez si vous êtes étourdi ou mal à l'aise.";$("breathBtn").textContent="Recommencer 1 minute";$("breathOrb").classList.remove("expand");}
    }
    $("breathBtn").textContent="Arrêter";tick();breathTimer=setInterval(tick,1000);
  });
  function updateConnection(){ $("connectionText").textContent=navigator.onLine?"Prêt · certaines fonctions nécessitent Internet":"Hors ligne · fonctions essentielles disponibles"; }
  window.addEventListener("online",updateConnection);window.addEventListener("offline",updateConnection);updateConnection();renderPhrase();
  let deferredInstall=null;
  window.addEventListener("beforeinstallprompt",e=>{e.preventDefault();deferredInstall=e;$("installBtn").classList.remove("hidden");});
  $("installBtn").addEventListener("click",async()=>{if(!deferredInstall)return;deferredInstall.prompt();await deferredInstall.userChoice;deferredInstall=null;$("installBtn").classList.add("hidden");});
});
// ==========================================
// ANALYSE LOCALE — ÉTAPE 1
// ==========================================

function afficherResultat(texte) {
  document.getElementById("resultat").innerHTML = texte;
}

function analyserDescription() {
  const texte = document
    .getElementById("description")
    .value
    .trim()
    .toLowerCase();

  if (texte.length < 3) {
    afficherResultat(`
      🟡 Merci d’écrire quelques mots sur ce que vous ressentez.<br>
      Exemple : « J’ai mal au ventre depuis deux jours. »
    `);
    return;
  }

  if (
    texte.includes("poitrine") ||
    texte.includes("coeur") ||
    texte.includes("cœur") ||
    texte.includes("respir")
  ) {
    afficherResultat(`
      🔴 Signe d’alerte possible.<br><br>
      Une douleur à la poitrine, un essoufflement
      ou un malaise peut nécessiter une prise en charge immédiate.<br><br>
      Appelez le 15 ou le 112 maintenant.<br>
      Ne restez pas seul.<br>
      Ne conduisez pas vous-même.<br><br>
      <strong>Phrase à montrer :</strong><br>
      « J’ai une douleur à la poitrine. »
    `);
    return;
  }

  if (
    texte.includes("fievre") ||
    texte.includes("fièvre")
  ) {
    afficherResultat(`
      🟡 Surveillance conseillée.<br><br>
      Reposez-vous, buvez régulièrement
      et surveillez votre température.<br><br>
      Consultez rapidement si la fièvre est élevée, persistante,
      ou accompagnée de malaise, confusion,
      raideur de la nuque ou difficulté à respirer.<br><br>
      <strong>Phrase à montrer :</strong><br>
      « J’ai de la fièvre. »
    `);
    return;
  }

  if (
    texte.includes("ventre") ||
    texte.includes("estomac")
  ) {
    afficherResultat(`
      🟡 Douleur au ventre.<br><br>
      Évitez temporairement les aliments gras, épicés ou très froids.<br>
      Buvez de petites quantités d’eau.<br><br>
      Consultez rapidement si la douleur augmente,
      si vous vomissez, avez de la fièvre,
      du sang dans les selles ou un ventre dur.<br><br>
      <strong>Phrase à montrer :</strong><br>
      « J’ai mal au ventre depuis ___ . »
    `);
    return;
  }

  afficherResultat(`
    🟢 Je ne peux pas évaluer votre état de santé.<br><br>
    Reposez-vous, buvez de l’eau
    et observez l’évolution.<br><br>
    Consultez un professionnel si les symptômes persistent,
    s’aggravent ou vous inquiètent.<br><br>
    <strong>Phrase à montrer :</strong><br>
    « Je ne me sens pas bien. J’ai besoin d’aide. »
  `);
}

// ==========================================
// URGENCE
// ==========================================

function appelerUrgence() {
  const pays = document.getElementById("pays").value;

  const numeros = {
    france: "112",
    senegal: "15",
    maroc: "15"
  };

  window.location.href = "tel:" + numeros[pays];
}

// ==========================================
// PHRASES À MONTRER
// ==========================================

const phrases = {
  fr: {
    mal: "J’ai mal.",
    fievre: "J’ai de la fièvre.",
    ventre: "J’ai mal au ventre.",
    tete: "J’ai mal à la tête.",
    respiration: "J’ai du mal à respirer.",
    aide: "J’ai besoin d’aide."
  },
  en: {
    mal: "I am in pain.",
    fievre: "I have a fever.",
    ventre: "I have stomach pain.",
    tete: "I have a headache.",
    respiration: "I have difficulty breathing.",
    aide: "I need help."
  },
  ar: {
    mal: "أنا أشعر بألم.",
    fievre: "لدي حمى.",
    ventre: "لدي ألم في البطن.",
    tete: "لدي صداع.",
    respiration: "لدي صعوبة في التنفس.",
    aide: "أحتاج إلى مساعدة."
  },
  wol: {
    mal: "Damaa bakha.",
    fievre: "Am na yaram wu metti.",
    ventre: "Damaa bakha ci biir.",
    tete: "Damaa bakha ci bopp.",
    respiration: "Man naa jël jëf.",
    aide: "Maa ngi soxla ndimbal."
  }
};

function afficherPhrase() {
  const situation = document.getElementById("situation").value;
  const langue = document.getElementById("langue").value;

  document.getElementById("phrase-affichee").textContent =
    phrases[langue][situation];
}

function copierPhrase() {
  const texte = document
    .getElementById("phrase-affichee")
    .textContent;

  navigator.clipboard.writeText(texte);
}


if("serviceWorker" in navigator && location.protocol!=="file:"){window.addEventListener("load",()=>navigator.serviceWorker.register("./sw.js").catch(()=>{}));}
