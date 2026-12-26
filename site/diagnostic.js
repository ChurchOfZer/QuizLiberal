/*
  Diagnostic libéral: 64 questions shown one at a time, scored in the browser.

  Scoring is the one of the original index.php (churchofzer.com/Diagnostic), with two typos fixed (see QUESTIONS):
  each answer adds one to a letter a…p, then
    b + 2c + 3d  < 13 → collectiviste, < 26 → étatiste acharné, < 39 → étatiste qui s'ignore
    f + 2g + 3h  < 32 → libéral conservateur
    j + 2k + 3l  < 54 → minarchiste
    otherwise anarcho-capitaliste, and n + 2o + 3p > 40 adds the "extrémiste" line.
  Answers stay in the visitor's browser (localStorage); nothing is sent anywhere.

  Two pages use this file: index.html (French) and en/index.html (English). <html lang> decides, and both share the
  saved answers, so a visitor can change language in the middle of the quiz. Texts: QUESTIONS and T below, plus the HTML.
*/
(() => {
  'use strict';

  const EN = document.documentElement.lang === 'en';
  const BASE = new URL('.', document.currentScript.src).href; // the pictures are next to this file, not next to en/

  // [question, the same in English, letter scored for each answer from « Pas du tout » to « Tout à fait »], in the original order.
  // In English, 13, 25 and 35 leave out the French names (Conseil constitutionnel, La Poste, France).
  // Two typos of the old index.php are corrected here (November 2026):
  //   29: was 'lkij' (« Plutôt, oui » and « Tout à fait » swapped), now 'lkji' like the rest of its group
  //   32: was 'icba' (« Pas du tout » scored i), now 'dcba'
  const QUESTIONS = [
    ['Les impôts sont-ils trop peu élevés ?',
      'Are taxes too low?', 'dcba'],
    ['Les clubs privés devraient-ils avoir seuls autorité sur le choix de leurs membres, même s’ils sont discriminatoires ?',
      'Should private clubs alone decide who their members are, even if they discriminate?', 'abcd'],
    ['L’administration devrait-elle conserver la plus grande part des terrains publics ?',
      'Should the government keep most public land?', 'hgfe'],
    ['Êtes-vous favorable au libre-échange ?',
      'Are you in favor of free trade?', 'efgh'],
    ['La réglementation sur la sûreté du travail est-elle trop peu contraignante ?',
      'Is workplace safety regulation too lax?', 'dcba'],
    ['Le salaire minimum devrait-il être aboli ?',
      'Should the minimum wage be abolished?', 'efgh'],
    ['La justice elle-même devrait-elle être privatisée ?',
      'Should the justice system itself be privatized?', 'mnop'],
    ['Les relations sexuelles entre adultes consentants devraient-elles être réglementées ?',
      'Should sexual relations between consenting adults be regulated?', 'dcba'],
    ['Devrions-nous conserver les lois anti-trust ?',
      'Should we keep antitrust laws?', 'lkji'],
    ['Intervenons-nous trop dans les autres pays ?',
      'Do we intervene too much in other countries?', 'efgh'],
    ['Devrions-nous conserver le caractère public des écoles et des universités ?',
      'Should we keep schools and universities public?', 'lkji'],
    ['Toute administration est-elle un mal nécessaire ?',
      'Is all government a necessary evil?', 'ponm'],
    ['Le Conseil constitutionnel devrait-il sanctionner toute réglementation économique comme inconstitutionnelle ?',
      'Should the constitutional court strike down all economic regulation as unconstitutional?', 'ijkl'],
    ['Est-il légitime d’imposer une autorisation professionnelle aux docteurs, notaires, pharmaciens et autres ?',
      'Is it legitimate to require a professional license for doctors, notaries, pharmacists and others?', 'dcba'],
    ['La police devrait-elle être privatisée ?',
      'Should the police be privatized?', 'mnop'],
    ['Devrait-on assouplir les lois sur l’immigration ?',
      'Should immigration laws be relaxed?', 'dcba'],
    ['La bureaucratie devrait-elle être conservée ?',
      'Should the bureaucracy be kept?', 'ponm'],
    ['Les dépenses étatiques sont-elles trop peu élevées ?',
      'Is government spending too low?', 'dcba'],
    ['Si le pays devait être en guerre, devrait-il faire plus en sorte d’éviter les cibles civiles ?',
      'If the country were at war, should it do more to avoid civilian targets?', 'abcd'],
    ['Les agréments médicaux et pharmaceutiques devraient-ils être conservés ?',
      'Should medical and pharmaceutical licensing be kept?', 'lkji'],
    ['Le budget militaire devrait-il être réduit d’au moins 75 % ?',
      'Should the military budget be cut by at least 75%?', 'ijkl'],
    ['Devrions-nous conserver l’Assurance Maladie ?',
      'Should we keep public health insurance?', 'lkji'],
    ['Les tribunaux devraient-ils être privatisés ?',
      'Should the courts be privatized?', 'mnop'],
    ['Un pays devrait-il refuser de payer pour la défense de ses alliés assez riches pour se défendre eux-mêmes ?',
      'Should a country refuse to pay for the defense of allies that are rich enough to defend themselves?', 'abcd'],
    ['Devrions-nous conserver La Poste comme société publique ?',
      'Should we keep the postal service as a state-owned company?', 'hgfe'],
    ['Toutes les taxes et impôts devraient-ils être abolis ?',
      'Should all taxes be abolished?', 'mnop'],
    ['Les lois sur l’immigration devraient-elles être conservées ?',
      'Should immigration laws be kept?', 'lkji'],
    ['Le contrôle des loyers devrait-il être maintenu ?',
      'Should rent control be maintained?', 'hgfe'],
    ['Conserveriez-vous au moins la moitié des administrations existantes ?',
      'Would you keep at least half of the existing government agencies?', 'lkji'],
    ['Croyez-vous en la liberté d’expression pour les livres, les journaux, à la radio, à la télévision, sur Internet, etc. même pour des sujets ou vues insultants ou impopulaires ?',
      'Do you believe in freedom of speech for books, newspapers, radio, television, the Internet, etc., even for offensive or unpopular subjects or views?', 'abcd'],
    ['Devrait-on baisser les impôts de 50 % ou plus ?',
      'Should taxes be cut by 50% or more?', 'ijkl'],
    ['L’administration dépense-t-elle trop peu pour l’éducation supérieure ?',
      'Does the government spend too little on higher education?', 'dcba'],
    ['Les plans d’urbanisme sont-ils trop peu contraignants ?',
      'Are zoning laws too lax?', 'hgfe'],
    ['Pensez-vous qu’on dépense trop peu pour les programmes anti-pauvreté ?',
      'Do you think too little is spent on anti-poverty programs?', 'dcba'],
    ['La France devrait-elle se maintenir complètement en Afrique, en Europe et toutes ses bases à l’étranger ?',
      'Should your country fully maintain its military presence abroad, with all its foreign bases?', 'lkji'],
    ['Devrait-on privatiser routes et autoroutes ?',
      'Should roads and highways be privatized?', 'mnop'],
    ['L’administration est-elle en fait l’exploitation des membres productifs de la société au profit d’une classe dirigeante parasite ?',
      'Is government in fact the exploitation of the productive members of society for the benefit of a parasitic ruling class?', 'mnop'],
    ['L’État devrait-il être désarmé et son armée démantelée ?',
      'Should the State be disarmed and its army dismantled?', 'mnop'],
    ['Est-il moralement admissible d’exercer une justice vigilante, même envers les membres du gouvernement ?',
      'Is it morally permissible to practice vigilante justice, even against members of the government?', 'mnop'],
    ['Devrions-nous conserver la Sécurité sociale ?',
      'Should we keep Social Security?', 'lkji'],
    ['Devrions-nous conserver l’État-providence ?',
      'Should we keep the welfare state?', 'lkji'],
    ['Le budget militaire devrait-il être réduit ?',
      'Should the military budget be reduced?', 'abcd'],
    ['Êtes-vous contre la conscription / le service national ?',
      'Are you against conscription / national service?', 'abcd'],
    ['Dépensons-nous trop peu pour l’Assurance Maladie ?',
      'Do we spend too little on public health insurance?', 'dcba'],
    ['La banque centrale devrait-elle être abolie et remplacée par un système de banques privées et de monnaie libre ?',
      'Should the central bank be abolished and replaced by a system of private banks and free-market money?', 'mnop'],
    ['La marijuana devrait-elle être réglementée ?',
      'Should marijuana be regulated?', 'hgfe'],
    ['Devrait-on supprimer tous les pouvoirs discrétionnaires de la banque centrale et figer la masse monétaire ?',
      'Should all of the central bank’s discretionary powers be removed and the money supply frozen?', 'lkji'],
    ['Toute bureaucratie / pouvoir politique est-il naturellement bon ?',
      'Is all bureaucracy / political power naturally good?', 'ponm'],
    ['La banque centrale a-t-elle trop de pouvoir discrétionnaire ?',
      'Does the central bank have too much discretionary power?', 'efgh'],
    ['Est-ce que bombarder des civils dans un pays ennemi est moralement assimilable à un meurtre ?',
      'Is bombing civilians in an enemy country morally equivalent to murder?', 'efgh'],
    ['Vous qualifieriez-vous d’anarcho-capitaliste ?',
      'Would you call yourself an anarcho-capitalist?', 'mnop'],
    ['Toutes les drogues devraient-elles être réglementées, même pour les adultes ?',
      'Should all drugs be regulated, even for adults?', 'lkji'],
    ['Dépensons-nous trop pour la Sécurité sociale ?',
      'Do we spend too much on Social Security?', 'abcd'],
    ['Sommes-nous sur-réglementés ?',
      'Are we overregulated?', 'efgh'],
    ['Êtes-vous opposé au service national ?',
      'Are you opposed to national service?', 'abcd'],
    ['Toute la législation devrait-elle être remplacée par la jurisprudence, l’arbitrage et autres juges privés ?',
      'Should all legislation be replaced by case law, arbitration and other private judges?', 'mnop'],
    ['Le chèque-éducation serait-il un progrès comparé à l’organisation de l’école publique actuelle ?',
      'Would school vouchers be an improvement over the way public schools are organized today?', 'efgh'],
    ['L’ensemble des espaces et terrains publics devraient-ils être maintenus publics ?',
      'Should all public spaces and public land remain public?', 'lkji'],
    ['Les lois anti-discrimination devraient-elles être conservées ?',
      'Should anti-discrimination laws be kept?', 'lkji'],
    ['Les dépenses publiques devraient-elles être réduites de 50 % ou plus ?',
      'Should public spending be cut by 50% or more?', 'ijkl'],
    ['Devrait-on maintenir public l’entretien, les pompiers et autres services locaux ?',
      'Should maintenance, firefighting and other local services remain public?', 'lkji'],
    ['Les procédures de validation des médicaments sont-elles trop laxistes ?',
      'Are the procedures for approving medicines too lax?', 'hgfe'],
    ['Un bon de logement serait-il un progrès par rapport à la politique actuelle de logement social ?',
      'Would housing vouchers be an improvement over current public housing policy?', 'efgh'],
    ['Faudrait-il maintenir les réglementations de la sécurité du travail ?',
      'Should workplace safety regulations be maintained?', 'lkji'],
  ].map(([fr, en, letters]) => ({ text: EN ? en : frenchSpacing(fr), letters }));

  const TOTAL = QUESTIONS.length;

  // Texts set by this script. The six levels are those of the pyramid pictures (pyramide0.jpg … pyramide5.jpg), bottom to top.
  const T = EN ? {
    name: 'Libertarian Diagnosis',
    title: 'Libertarian Diagnosis · Where do you stand?',
    options: ['Not at all', 'Not really', 'Yes, mostly', 'Absolutely'],
    levels: ['Communist', 'Pseudo-libertarian', 'Democrat', 'Minarchist', 'Ancap', 'HHH'],
    results: {
      collectivist: { short: 'a collectivist', title: 'You are a collectivist of the worst kind.', extra: 'To you, the State is the alpha and omega of life in society.' },
      hardStatist: { short: 'a die-hard statist', title: 'You are a die-hard statist.' },
      unawareStatist: { short: 'a statist without knowing it', title: 'You are probably a statist without knowing it.' },
      conservative: { short: 'a conservative libertarian', title: 'You are probably a “conservative libertarian”.' },
      minarchist: { short: 'a minarchist', title: 'You are probably a minarchist.' },
      anarcap: { short: 'an anarcho-capitalist', title: 'You are most likely an anarcho-capitalist.' },
      extremist: { short: 'an anarcho-capitalist', title: 'You are most likely an anarcho-capitalist.', extra: 'People probably often take you for an extremist. And yet you are among those who have best understood Liberty…' },
    },
    share: (short) => `According to the Libertarian Diagnosis, I am ${short}. How about you?`,
    pyramid: (where) => `Pyramid of Liberty, from “All Communists” at the bottom to HHH at the top. You are: ${where}.`,
    pyramidAt: ['“All Communists”', '“Pseudo Libertarian”', '“Democrat”', '“Minarchist”', '“Ancap”', 'at the top, with Hans-Hermann Hoppe'],
    ladder: (level, i, of) => `Your position on the pyramid: ${level}, level ${i} of ${of}`,
    caption: (level, i, of) => `Level: <strong>${level}</strong> · ${i}\u00a0of\u00a0${of}`,
    start: 'Start the diagnosis', seeResult: 'See my result', restart: 'Start over',
    resume: (i) => `Resume at question ${i}`,
    already: (count, of) => `You have already answered ${count} question${count > 1 ? 's' : ''} out of ${of}.`,
    question: (i, of) => `Question ${i} of ${of}`, answered: ', answered',
    next: 'Next', finish: 'See my diagnosis',
    missing: (count) => `${count} question${count > 1 ? 's' : ''} left to answer.`, goThere: 'Go there', complete: 'Every question has an answer.',
    confirm: 'Erase your answers and start again from the first question?',
    address: 'https://www.libertarien.net/QuizLiberal/en/', copied: 'Address copied to the clipboard', toShare: 'Address to share: ',
    resultHash: '#result', picture: (level) => `pyramide${level}-en.jpg`,
  } : {
    name: 'Diagnostic libéral',
    title: 'Diagnostic libéral · Où vous situez-vous ?',
    options: ['Pas du tout', 'Pas vraiment', 'Plutôt, oui', 'Tout à fait'],
    levels: ['Communiste', 'Pseudo-libéral', 'Démocrate', 'Minarchiste', 'Anarcap', 'HHH'],
    results: {
      collectivist: { short: 'collectiviste', title: 'Vous êtes un collectiviste de la pire espèce.', extra: 'Pour vous, l’État est l’alpha et l’oméga de la vie en société.' },
      hardStatist: { short: 'étatiste acharné', title: 'Vous êtes un étatiste acharné.' },
      unawareStatist: { short: 'étatiste qui s’ignore', title: 'Vous êtes probablement un étatiste qui s’ignore.' },
      conservative: { short: 'libéral conservateur', title: 'Vous êtes probablement un « libéral conservateur ».' },
      minarchist: { short: 'minarchiste', title: 'Vous êtes probablement un minarchiste.' },
      anarcap: { short: 'anarcho-capitaliste', title: 'Vous êtes vraisemblablement un anarcho-capitaliste.' },
      extremist: { short: 'anarcho-capitaliste', title: 'Vous êtes vraisemblablement un anarcho-capitaliste.', extra: 'On vous prend probablement souvent pour un extrémiste. Et pourtant, vous êtes parmi ceux qui ont le mieux compris la Liberté…' },
    },
    share: (short) => `D’après le Diagnostic libéral, je suis un ${short}. Et vous ?`,
    pyramid: (where) => `Pyramide de la Liberté, de « Tous des communistes » en bas à HHH au sommet. Vous êtes : ${where}.`,
    pyramidAt: ['« Tous des communistes »', '« Pseudo-libéral »', '« Démocrate »', '« Minarchiste »', '« Anarcap »', 'au sommet, avec Hans-Hermann Hoppe'],
    ladder: (level, i, of) => `Votre position sur la pyramide : ${level}, niveau ${i} sur ${of}`,
    caption: (level, i, of) => `Niveau <strong>${level}</strong> · ${i}\u00a0sur\u00a0${of}`,
    start: 'Commencer le diagnostic', seeResult: 'Voir mon résultat', restart: 'Recommencer',
    resume: (i) => `Reprendre à la question ${i}`,
    already: (count, of) => `Vous avez déjà répondu à ${count} question${count > 1 ? 's' : ''} sur ${of}.`,
    question: (i, of) => `Question ${i} sur ${of}`, answered: ', répondue',
    next: 'Suivante', finish: 'Voir mon diagnostic',
    missing: (count) => `Il reste ${count} question${count > 1 ? 's' : ''} sans réponse.`, goThere: 'Y aller', complete: 'Toutes les questions ont une réponse.',
    confirm: 'Effacer vos réponses et recommencer depuis la première question ?',
    address: 'https://www.quizliberal.xyz', copied: 'Adresse copiée dans le presse-papiers', toShare: 'Adresse à partager : ',
    resultHash: '#resultat', picture: (level) => `pyramide${level}.jpg`,
  };
  const OPTIONS = T.options, LEVELS = T.levels;
  const spacing = EN ? (text) => text : frenchSpacing;

  function diagnose(answers) {
    const n = {};
    for (const l of 'abcdefghijklmnop') n[l] = 0;
    answers.forEach((a, i) => { n[QUESTIONS[i].letters[a]]++; });

    const statist = n.b + 2 * n.c + 3 * n.d;
    if (statist < 13) return { level: 0, ...T.results.collectivist };
    if (statist < 26) return { level: 0, ...T.results.hardStatist };
    if (statist < 39) return { level: 1, ...T.results.unawareStatist };
    if (n.f + 2 * n.g + 3 * n.h < 32) return { level: 2, ...T.results.conservative };
    if (n.j + 2 * n.k + 3 * n.l < 54) return { level: 3, ...T.results.minarchist };
    if (n.n + 2 * n.o + 3 * n.p > 40) return { level: 5, ...T.results.extremist };
    return { level: 4, ...T.results.anarcap };
  }

  /* ---------------- State (kept in this browser only) ---------------- */

  const STORE_KEY = 'quizliberal.v1';
  const blank = () => ({ answers: Array(TOTAL).fill(null), index: 0, done: false });

  function load() {
    try {
      const s = JSON.parse(localStorage.getItem(STORE_KEY));
      if (s && Array.isArray(s.answers) && s.answers.length === TOTAL
        && s.answers.every((a) => a === null || (Number.isInteger(a) && a >= 0 && a < OPTIONS.length))) {
        const index = Number.isInteger(s.index) ? Math.min(Math.max(s.index, 0), TOTAL - 1) : 0;
        return { answers: s.answers, index, done: !!s.done && s.answers.every((a) => a !== null) };
      }
    } catch (e) { /* storage unavailable or unreadable: start fresh */ }
    return blank();
  }
  function save() {
    try { localStorage.setItem(STORE_KEY, JSON.stringify(state)); } catch (e) { /* private mode: progress is not kept */ }
  }

  let state = load();
  const answeredCount = () => state.answers.filter((a) => a !== null).length;
  const firstUnanswered = () => state.answers.findIndex((a) => a === null);
  const allAnswered = () => firstUnanswered() === -1;

  /* ---------------- Elements ---------------- */

  const $ = (id) => document.getElementById(id);
  const views = { intro: $('view-intro'), quiz: $('view-quiz'), result: $('view-result') };
  const el = {
    bar: $('quiz-bar'), progress: $('progress'), progressFill: $('progress-fill'), progressCount: $('progress-count'),
    introActions: $('intro-actions'),
    question: $('question'), eyebrow: $('question-eyebrow'), qText: $('question-text'), answers: $('answers'),
    prev: $('btn-prev'), next: $('btn-next'), hint: $('finish-hint'), jump: $('jump-grid'),
    resultTitle: $('result-title'), resultExtra: $('result-extra'), ladder: $('ladder'), pyramid: $('pyramid-img'),
    toast: $('toast'), langRow: $('lang-row'), langLinks: document.querySelectorAll('[data-lang]'),
  };

  /* ---------------- Views (#questions, #resultat or #result; no hash = intro) ---------------- */

  let current = null;

  function route() {
    const h = location.hash;
    if ((h === '#resultat' || h === '#result') && allAnswered()) showResult();
    else if (h === '#questions') showQuiz();
    else showIntro();
  }
  function goTo(hash) {
    if (location.hash === hash || (!hash && !location.hash)) return route();
    if (hash) location.hash = hash;
    else { history.pushState(null, '', location.pathname + location.search); route(); }
  }
  function show(name) {
    const changed = current !== name;
    current = name;
    for (const [k, v] of Object.entries(views)) v.hidden = k !== name;
    el.bar.hidden = name !== 'quiz';
    el.langRow.hidden = name === 'quiz'; // the progress bar has its own language switch
    el.langLinks.forEach((a) => { a.hash = location.hash; }); // the other language opens on the same view
    if (changed) window.scrollTo(0, 0);
    return changed;
  }

  /* ---------------- Intro ---------------- */

  function showIntro() {
    show('intro');
    document.title = T.title;
    const count = answeredCount();
    const arrow = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    if (state.done) {
      el.introActions.innerHTML = `<button type="button" class="btn btn-accent btn-lg" data-action="see-result">${T.seeResult} ${arrow}</button>
        <button type="button" class="btn btn-secondary btn-lg" data-action="restart">${T.restart}</button>`;
    } else if (count > 0) {
      el.introActions.innerHTML = `<button type="button" class="btn btn-accent btn-lg" data-action="resume">${T.resume(state.index + 1)} ${arrow}</button>
        <button type="button" class="btn btn-secondary btn-lg" data-action="restart">${T.restart}</button>
        <p class="resume-note">${T.already(count, TOTAL)}</p>`;
    } else {
      el.introActions.innerHTML = `<button type="button" class="btn btn-accent btn-lg" data-action="start">${T.start} ${arrow}</button>`;
    }
  }

  /* ---------------- Questions ---------------- */

  let advanceTimer = 0;

  function buildJumpGrid() {
    const frag = document.createDocumentFragment();
    for (let i = 0; i < TOTAL; i++) {
      const b = document.createElement('button');
      b.type = 'button';
      b.textContent = String(i + 1);
      b.dataset.jump = String(i);
      frag.appendChild(b);
    }
    el.jump.appendChild(frag);
  }

  function showQuiz() {
    const entering = show('quiz');
    renderQuestion(null);
    if (entering) focusQuestion();
  }

  function renderQuestion(direction) {
    const i = state.index;
    const q = QUESTIONS[i];
    document.title = `${T.question(i + 1, TOTAL)} · ${T.name}`;
    el.eyebrow.textContent = T.question(i + 1, TOTAL);
    // Keep « devrait-il », « a-t-elle »… on one line.
    el.qText.innerHTML = escapeHtml(q.text).replace(/[\p{L}’']+-(?:t-)?(?:ils?|elles?|on|nous|vous|ce)(?!\p{L})/gu, '<span class="nw">$&</span>');
    el.answers.innerHTML = OPTIONS.map((label, k) => `
      <button type="button" class="answer" data-choice="${k}" aria-pressed="false">
        <span class="answer-key" aria-hidden="true">${'ABCD'[k]}</span>
        <span class="answer-label">${label}</span>
        <span class="answer-scale" aria-hidden="true">${[0, 1, 2, 3].map((n) => `<i${n <= k ? ' class="on"' : ''}></i>`).join('')}</span>
      </button>`).join('');
    if (direction) {
      el.question.classList.remove('slide-next', 'slide-prev');
      void el.question.offsetWidth; // restart the animation
      el.question.classList.add(direction > 0 ? 'slide-next' : 'slide-prev');
    }
    refresh();
  }

  // Everything that depends on the answers, without rebuilding the question.
  function refresh() {
    const i = state.index;
    const selected = state.answers[i];
    el.answers.querySelectorAll('.answer').forEach((b) => b.setAttribute('aria-pressed', String(Number(b.dataset.choice) === selected)));

    const count = answeredCount();
    el.progressFill.style.width = `${(count / TOTAL) * 100}%`;
    el.progress.setAttribute('aria-valuenow', String(count));
    el.progress.classList.toggle('is-complete', count === TOTAL);
    el.progressCount.textContent = `${count}/${TOTAL}`;

    el.prev.disabled = i === 0;
    const last = i === TOTAL - 1;
    const complete = count === TOTAL;
    const arrow = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';
    if (last) {
      el.next.innerHTML = `${T.finish} ${arrow}`;
      el.next.dataset.action = 'finish';
      el.next.className = `btn ${complete ? 'btn-accent' : 'btn-secondary'}`;
      el.next.disabled = !complete;
    } else {
      el.next.innerHTML = `${T.next} ${arrow}`;
      el.next.dataset.action = 'next';
      el.next.className = `btn ${selected !== null ? 'btn-primary' : 'btn-secondary'}`;
      el.next.disabled = false;
    }

    const missing = TOTAL - count;
    const noneAfter = nextUnansweredAfter(i) === -1;
    if (missing > 0 && (last || (selected !== null && noneAfter))) {
      el.hint.innerHTML = `${T.missing(missing)} <button type="button" data-action="first-missing">${T.goThere}</button>`;
      el.hint.hidden = false;
    } else if (missing === 0 && !last) {
      el.hint.innerHTML = `${T.complete} <button type="button" data-action="finish">${T.finish}</button>`;
      el.hint.hidden = false;
    } else {
      el.hint.hidden = true;
    }

    el.jump.querySelectorAll('button').forEach((b, n) => {
      const done = state.answers[n] !== null;
      b.classList.toggle('is-answered', done);
      b.setAttribute('aria-label', `Question ${n + 1}${done ? T.answered : ''}`);
      if (n === i) b.setAttribute('aria-current', 'step'); else b.removeAttribute('aria-current');
    });
  }

  function goQuestion(i) {
    clearTimeout(advanceTimer);
    if (i < 0 || i >= TOTAL || i === state.index) return;
    const direction = i > state.index ? 1 : -1;
    state.index = i;
    save();
    renderQuestion(direction);
    focusQuestion();
    const top = views.quiz.getBoundingClientRect().top + window.scrollY - 140;
    if (window.scrollY > top) window.scrollTo({ top: Math.max(0, top), behavior: 'smooth' });
  }

  function focusQuestion() {
    el.qText.focus({ preventScroll: true });
  }

  const nextUnansweredAfter = (i) => state.answers.findIndex((a, n) => n > i && a === null);

  function choose(k) {
    clearTimeout(advanceTimer);
    const i = state.index;
    const wasComplete = allAnswered();
    state.answers[i] = k;
    save();
    refresh();
    // Going through the questions: on to the next unanswered one (i + 1 in the usual case,
    // or back to where the visitor was after changing an earlier answer).
    // Reviewing a complete set: simply the next question.
    const target = wasComplete ? (i < TOTAL - 1 ? i + 1 : -1) : nextUnansweredAfter(i);
    if (target >= 0) {
      advanceTimer = setTimeout(() => goQuestion(target), 260); // short pause so the choice is seen
    } else if (allAnswered()) {
      const finish = el.next.dataset.action === 'finish' ? el.next : el.hint.querySelector('[data-action=finish]');
      if (finish) finish.focus({ preventScroll: true });
    }
  }

  /* ---------------- Result ---------------- */

  function showResult() {
    clearTimeout(advanceTimer);
    show('result');
    const r = diagnose(state.answers);
    document.title = `${r.title} · ${T.name}`;
    el.resultTitle.textContent = spacing(r.title);
    el.resultExtra.hidden = !r.extra;
    el.resultExtra.textContent = r.extra ? spacing(r.extra) : '';
    el.ladder.innerHTML = LEVELS.map((name, n) => `
      <li class="${n <= r.level ? 'on' : ''}${n === r.level ? ' here' : ''}"${n === r.level ? ' aria-current="step"' : ''}>
        <span class="bar" style="background-position:${n * 20}% 0"></span><span class="lbl">${name}</span>
      </li>`).join('');
    el.ladder.setAttribute('aria-label', T.ladder(LEVELS[r.level], r.level + 1, LEVELS.length));
    $('ladder-caption').innerHTML = T.caption(LEVELS[r.level], r.level + 1, LEVELS.length);
    el.pyramid.src = BASE + T.picture(r.level);
    $('share-result').setAttribute('titre', T.share(r.short));
    el.pyramid.alt = spacing(T.pyramid(T.pyramidAt[r.level]));
    el.resultTitle.focus({ preventScroll: true });
  }

  async function copyAddress() {
    try {
      await navigator.clipboard.writeText(T.address);
      toast(T.copied);
    } catch (e) {
      toast(T.toShare + T.address.replace('https://', ''));
    }
  }

  let toastTimer = 0;
  function toast(message) {
    clearTimeout(toastTimer);
    el.toast.textContent = message;
    el.toast.hidden = false;
    toastTimer = setTimeout(() => { el.toast.hidden = true; }, 2800);
  }

  /* ---------------- Events ---------------- */

  function restart() {
    if (answeredCount() > 0 && !state.done && !window.confirm(T.confirm)) return;
    state = blank();
    save();
    if (current === 'quiz') { renderQuestion(null); focusQuestion(); window.scrollTo(0, 0); } else goTo('#questions');
  }

  document.addEventListener('click', (e) => {
    const choice = e.target.closest('[data-choice]');
    if (choice) return choose(Number(choice.dataset.choice));
    const jump = e.target.closest('[data-jump]');
    if (jump) return goQuestion(Number(jump.dataset.jump));
    const btn = e.target.closest('[data-action]');
    if (!btn || btn.disabled) return;
    switch (btn.dataset.action) {
      case 'start': state = blank(); save(); goTo('#questions'); break;
      case 'resume': goTo('#questions'); break;
      case 'restart': restart(); break;
      case 'copy-address': copyAddress(); break;
      case 'prev': goQuestion(state.index - 1); break;
      case 'next': goQuestion(state.index + 1); break;
      case 'first-missing': goQuestion(firstUnanswered()); break;
      case 'finish': if (allAnswered()) { state.done = true; save(); goTo(T.resultHash); } break;
      case 'see-result': goTo(T.resultHash); break;
      case 'review': state.index = 0; save(); goTo('#questions'); break;
      default: break;
    }
  });

  document.addEventListener('keydown', (e) => {
    if (current !== 'quiz' || e.ctrlKey || e.metaKey || e.altKey || e.repeat) return;
    if (e.target.closest('input, textarea, select, [contenteditable]')) return;
    const key = e.key.toLowerCase();
    const k = 'abcd'.indexOf(key) >= 0 ? 'abcd'.indexOf(key) : '1234'.indexOf(key);
    if (key.length === 1 && k >= 0) { e.preventDefault(); choose(k); return; }
    if (e.key === 'ArrowRight' && state.index < TOTAL - 1) { e.preventDefault(); goQuestion(state.index + 1); }
    if (e.key === 'ArrowLeft' && state.index > 0) { e.preventDefault(); goQuestion(state.index - 1); }
  });

  window.addEventListener('hashchange', route);
  window.addEventListener('popstate', route);

  /* ---------------- Helpers ---------------- */

  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  }

  // French typography: non-breaking space before ? ! : ; % and inside « ».
  function frenchSpacing(s) {
    return s.replace(/ ([?!:;%»])/g, ' $1').replace(/« /g, '« ');
  }

  buildJumpGrid();
  route();
})();
