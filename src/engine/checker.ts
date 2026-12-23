import type {
  CheckCriterion,
  CheckerResult,
  SequenceId,
  Stage2Sections,
  Stage3Sections,
} from '../types';

/**
 * Accent-tolerant & punctuation-friendly normalizer for French text analysis.
 */
export function normalizeFrench(input: string): string {
  return input
    .toLowerCase()
    .replace(/[’‘`]/g, "'")
    .replace(/[«»""]/g, ' " ')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

export function countWords(text: string): number {
  const cleaned = text
    .replace(/[«»—–.,;:!?()[\]"]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
  if (!cleaned) return 0;
  return cleaned.split(' ').filter((w) => w.length > 0 && w !== "'").length;
}

function findMatches(rawText: string, patterns: Array<{ label: string; regex: RegExp }>): string[] {
  const normalized = normalizeFrench(rawText);
  const found: string[] = [];
  for (const item of patterns) {
    if (item.regex.test(normalized) || item.regex.test(rawText)) {
      if (!found.includes(item.label)) {
        found.push(item.label);
      }
    }
  }
  return found;
}

const OPINION_PATTERNS = [
  { label: 'je pense que', regex: /\bje pense qu[e']/ },
  { label: 'je crois que', regex: /\bje crois qu[e']/ },
  { label: "j'estime que", regex: /\bj'estime qu[e']/ },
  { label: 'je considère que', regex: /\bje considere qu[e']/ },
  { label: "j'affirme que", regex: /\bj'affirme qu[e']/ },
  { label: 'je soutiens que', regex: /\bje soutiens qu[e']/ },
  { label: 'selon moi', regex: /\bselon moi\b/ },
  { label: 'à mon avis', regex: /\ba mon avis\b/ },
  { label: "d'après moi", regex: /\bd'apres moi\b/ },
  { label: 'personnellement', regex: /\bpersonnellement\b/ },
  { label: 'quant à moi', regex: /\bquant a moi\b/ },
  { label: 'je trouve que', regex: /\bje trouve qu[e']/ },
  { label: 'je suis convaincu(e)', regex: /\bje suis convaincu(e)?\b/ },
  { label: 'je suis persuadé(e)', regex: /\bje suis persuade(e)?\b/ },
  { label: 'il me semble que', regex: /\bil me semble qu[e']/ },
  { label: 'je défends', regex: /\bje defends\b/ },
  { label: 'il est certain que', regex: /\bil est certain qu[e']/ },
  { label: 'il est évident que', regex: /\bil est evident qu[e']/ },
  { label: 'il est incontestable que', regex: /\bil est incontestable qu[e']/ },
  { label: 'sans doute', regex: /\bsans doute\b|\bsans aucun doute\b/ },
  { label: 'assurément', regex: /\bassurement\b/ },
];

const CONNECTOR_PATTERNS = [
  { label: "d'abord", regex: /\bd'abord\b/ },
  { label: "tout d'abord", regex: /\btout d'abord\b/ },
  { label: 'premièrement', regex: /\bpremierement\b/ },
  { label: 'en premier lieu', regex: /\ben premier lieu\b/ },
  { label: 'ensuite', regex: /\bensuite\b/ },
  { label: 'deuxièmement', regex: /\bdeuxiemement\b/ },
  { label: 'en second lieu', regex: /\ben second lieu\b/ },
  { label: 'puis', regex: /\bpuis\b/ },
  { label: 'de plus', regex: /\bde plus\b/ },
  { label: 'en outre', regex: /\ben outre\b/ },
  { label: 'par ailleurs', regex: /\bpar ailleurs\b/ },
  { label: 'aussi', regex: /\baussi\b/ },
  { label: 'également', regex: /\begalement\b/ },
  { label: 'enfin', regex: /\benfin\b/ },
  { label: 'troisièmement', regex: /\btroisiemement\b/ },
  { label: 'dernièrement', regex: /\bdernierement\b/ },
  { label: 'en dernier lieu', regex: /\ben dernier lieu\b/ },
  { label: 'finalement', regex: /\bfinalement\b/ },
];

const EXAMPLE_PATTERNS = [
  { label: 'par exemple', regex: /\bpar exemple\b/ },
  { label: 'notamment', regex: /\bnotamment\b/ },
  { label: 'en particulier', regex: /\ben particulier\b/ },
  { label: 'comme', regex: /\bcomme\b/ },
  { label: 'tel que', regex: /\btel(le|s|les)? qu[e']/ },
  { label: "à titre d'exemple", regex: /\ba titre d'exemple\b/ },
  { label: 'pour illustrer', regex: /\bpour illustrer\b/ },
  { label: "c'est le cas de", regex: /\bc'est le cas d[e']/ },
  { label: 'citons', regex: /\bcitons\b/ },
  { label: 'je peux citer', regex: /\bje peux citer\b/ },
  { label: 'ainsi', regex: /\bainsi,\s|\bainsi\s+(la|le|les|oued|bejaia|tipaza|on)/ },
];

const CONCLUSION_PATTERNS = [
  { label: 'en conclusion', regex: /\ben conclusion\b/ },
  { label: 'pour conclure', regex: /\bpour conclure\b/ },
  { label: 'en définitif', regex: /\ben definitif\b/ },
  { label: 'finalement', regex: /\bfinalement\b/ },
  { label: 'enfin', regex: /\benfin\b/ },
  { label: 'donc', regex: /\bdonc\b/ },
  { label: 'alors', regex: /\balors\b/ },
  { label: 'par conséquent', regex: /\bpar consequent\b/ },
  { label: "c'est pourquoi", regex: /\bc'est pourquoi\b/ },
  { label: 'en résumé', regex: /\ben resume\b/ },
  { label: 'en somme', regex: /\ben somme\b/ },
  { label: 'bref', regex: /\bbref\b/ },
];

const INCITATION_PATTERNS = [
  { label: 'il faut', regex: /\bil faut\b/ },
  { label: 'nous devons', regex: /\b(nous devons|devons)\b/ },
  { label: 'agissons', regex: /\bagissons\b/ },
  { label: 'protégeons', regex: /\bprotegeons\b/ },
  { label: 'préservons', regex: /\bpreservons\b/ },
  { label: 'respectons', regex: /\brespectons\b/ },
  { label: 'visitez', regex: /\bvisitez\b/ },
  { label: 'découvrez', regex: /\bdecouvrez\b/ },
  { label: 'soyez', regex: /\bsoyez\b/ },
  { label: "n'hésitez pas", regex: /\bn'hesitez pas\b/ },
  { label: 'venez', regex: /\bvenez\b/ },
  { label: 'unissons-nous', regex: /\bunissons\b/ },
  { label: 'luttons', regex: /\bluttons\b/ },
  { label: 'plantons', regex: /\bplantons\b/ },
  { label: 'recyclons', regex: /\brecyclons\b/ },
  { label: 'soyons', regex: /\bsoyons\b/ },
  { label: 'dites non', regex: /\bdites non\b/ },
  { label: 'disons non', regex: /\bdisons non\b/ },
  { label: '!', regex: /!/ },
];

interface SequenceRuleConfig {
  labelFr: string;
  labelAr: string;
  issueCode: string;
  hintFr: string;
  hintAr: string;
  patterns: Array<{ label: string; regex: RegExp }>;
  minMatches: number;
}

const SEQUENCE_RULES: Record<SequenceId, SequenceRuleConfig> = {
  S01: {
    labelFr: 'Ressource S01 : description, lieu et PSC',
    labelAr: 'مورد المقطع 01: الوصف، تحديد المكان والجملة الموصولة (que)',
    issueCode: 'manque_ressource_S01',
    hintFr: 'Ajoute un adjectif (magnifique, doré, blanc…), un lieu (au sud, dans…) et « que ».',
    hintAr: 'أضف صفة وصفية (magnifique, doré…) ومؤشر مكان (au sud, dans…) واستعمل « que ».',
    minMatches: 2,
    patterns: [
      { label: 'magnifique', regex: /\bmagnifique(s)?\b/ },
      { label: 'merveilleux/se', regex: /\bmerveilleu(x|se|ses)\b/ },
      { label: 'beau/belle', regex: /\b(beau|belle|beaux|belles)\b/ },
      { label: 'splendide', regex: /\bsplendide(s)?\b/ },
      { label: 'doré(e)', regex: /\bdore(e|s|es)?\b/ },
      { label: 'blanc/blanche', regex: /\bblanc(he|s|hes)?\b/ },
      { label: 'au sud / au nord', regex: /\bau (sud|nord|est|ouest)\b/ },
      { label: 'situé(e) à', regex: /\bsitue(e|s)?\b|\bse trouve\b/ },
      { label: 'fascinant(e)', regex: /\bfascinant(e|s)?\b/ },
      { label: 'unique', regex: /\bunique(s)?\b/ },
      { label: 'enchanteur', regex: /\benchanteu(r|se)\b|\binoubliable\b/ },
      { label: 'PSC (que)', regex: /\b(pense|crois|estime|trouve|affirme|sais)\s+qu[e']/ },
    ],
  },
  S02: {
    labelFr: 'Ressource S02 : PSR (qui / que) et récit historique',
    labelAr: 'مورد المقطع 02: الجملة النعتية الموصولة (qui / que) ومعجم التاريخ',
    issueCode: 'manque_ressource_S02',
    hintFr: 'Utilise au moins un pronom relatif « qui » ou « que » et un mot du patrimoine historique.',
    hintAr: 'استعمل ضمير الوصل « qui » أو « que » مع مفردات التاريخ والشهداء.',
    minMatches: 2,
    patterns: [
      { label: 'qui', regex: /\bqui\b/ },
      { label: 'que', regex: /\bqu[e']\s*\w+/ },
      { label: 'ancêtres', regex: /\bancetres\b/ },
      { label: 'martyrs', regex: /\bmartyrs?\b|\bchouhada\b/ },
      { label: 'héros', regex: /\bheros?\b/ },
      { label: 'liberté / indépendance', regex: /\b(liberte|independance|revolution|patrie|courage|sacrifice)\b/ },
      { label: 'histoire / mémoire', regex: /\b(histoire|memoire|monument|guerre|resistance)\b/ },
    ],
  },
  S03: {
    labelFr: 'Ressource S03 : jugement + cause / conséquence',
    labelAr: 'مورد المقطع 03: ألفاظ التقييم والسبب والنتيجة (parce que, grâce à, donc)',
    issueCode: 'manque_ressource_S03',
    hintFr: 'Ajoute un rapport de cause (parce que, car, grâce à) ou de conséquence (donc, par conséquent).',
    hintAr: 'أضف علاقة سبب (parce que, car, grâce à) أو نتيجة (donc, c’est pourquoi) ولفظ تقييم إيجابي.',
    minMatches: 2,
    patterns: [
      { label: 'parce que', regex: /\bparce qu[e']/ },
      { label: 'car', regex: /\bcar\b/ },
      { label: 'puisque', regex: /\bpuisqu[e']/ },
      { label: 'grâce à', regex: /\bgrace a(u|ux)?\b/ },
      { label: 'à cause de', regex: /\ba cause d[e']|en raison d[e']/ },
      { label: 'donc', regex: /\bdonc\b/ },
      { label: 'par conséquent', regex: /\bpar consequent\b/ },
      { label: "c'est pourquoi", regex: /\bc'est pourquoi\b|\bsi bien qu[e']/ },
      { label: 'riche / précieux', regex: /\b(riche|precieu(x|se)|admirable|authentique|fier|fiere|exceptionnel|patrimoine|culture|artisanat|hospitalite|inoubliable|menace)\b/ },
    ],
  },
  S04: {
    labelFr: 'Ressource S04 : dialogue (« » / —) et but (pour / afin de)',
    labelAr: 'مورد المقطع 04: علامات الحوار (« » / —) والغاية (pour / afin de / pour que)',
    issueCode: 'manque_ressource_S04',
    hintFr: 'Intègre une expression de but (pour, afin de, pour que) et/ou les signes du dialogue (« », :, —).',
    hintAr: 'أضف تعبير غاية (pour, afin de, pour que) أو علامات الحوار (« » و — و :) ومعجم التسامح.',
    minMatches: 2,
    patterns: [
      { label: 'pour', regex: /\bpour\s+[a-z]+/ },
      { label: 'afin de / que', regex: /\bafin (de|d'|qu[e'])|\bdans le but de\b|\bde peur de\b/ },
      { label: 'pour que', regex: /\bpour qu[e']/ },
      { label: 'signes du dialogue (« » / —)', regex: /[«»"—–]|:\s*[-—]/ },
      { label: 'tolérance / harmonie', regex: /\b(tolerance|harmonie|paix|respect|solidarite|fraternite|bienveillance|mediation|vivre-ensemble|vivre ensemble)\b/ },
    ],
  },
  S05: {
    labelFr: 'Ressource S05 : verbe de parole et style indirect',
    labelAr: 'مورد المقطع 05: أفعال القول (affirmer, déclarer…) والأسلوب غير المباشر',
    issueCode: 'manque_ressource_S05',
    hintFr: 'Utilise un verbe de parole (affirme, déclare, explique, souligne, dit) suivi de « que ».',
    hintAr: 'استعمل فعل قول في المضارع (affirme, déclare, explique…) متبوعًا بـ « que ».',
    minMatches: 2,
    patterns: [
      { label: 'verbe de parole', regex: /\b(affirme|affirment|declare|declarent|explique|expliquent|souligne|soulignent|dit|disent|rapporte|estime|ajoute|rappelle|repond|conseille|avertit|insiste)\b/ },
      { label: 'style indirect (que / qu’il)', regex: /\b(affirme|declare|explique|souligne|dit|pense|rapporte|ajoute|rappelle|avertit)\s+qu[e']|\binsiste sur le fait qu[e']/ },
      { label: 'non-violence / paix', regex: /\b(violence|paix|dialogue|respect|eleve|camarade|ecole|solidarite|inacceptable|dangereux|nefaste|honteux|irresponsable)\b/ },
    ],
  },
  S06: {
    labelFr: 'Ressource S06 : condition (si + présent / futur)',
    labelAr: 'مورد المقطع 06: الشرط (si / à condition que / en cas de) ومعجم الطبيعة',
    issueCode: 'manque_ressource_S06',
    hintFr: 'Ajoute une phrase avec « si », « à condition que » ou « en cas de » pour sensibiliser.',
    hintAr: 'أضف جملة شرطية باستعمال « si » أو « à condition que » أو « en cas de » لحماية الطبيعة.',
    minMatches: 2,
    patterns: [
      { label: 'si', regex: /\bsi\s+(nous|on|vous|l'on|tout|les|chaque|tu|il|elle)/ },
      { label: 'à condition que', regex: /\ba condition qu[e']|\bpourvu qu[e']|\bau cas ou\b/ },
      { label: 'en cas de', regex: /\ben cas d[e']/ },
      { label: 'nature / oasis', regex: /\b(nature|environnement|oasis|palmeraie|eau|foret|plage|pollution|planete|arbre|biodiversite|catastrophique|nuisible)\b/ },
      { label: 'conditionnel (-rait/-rons)', regex: /\b\w+(rions|riez|raient|rait|serons|serait|deviendra|protegerons|preserverons|detruirons|resteront)\b/ },
    ],
  },
  S07: {
    labelFr: 'Ressource S07 : opposition (mais, cependant, bien que…)',
    labelAr: 'مورد المقطع 07: التضاد والاستدراك (mais, cependant, pourtant, bien que, malgré)',
    issueCode: 'manque_ressource_S07',
    hintFr: 'Ajoute un connecteur d’opposition (mais, cependant, pourtant, bien que, malgré).',
    hintAr: 'أضف أداة استدراك أو تضاد (mais, cependant, pourtant, bien que, malgré) ومعجم التدوير.',
    minMatches: 2,
    patterns: [
      { label: 'mais', regex: /\bmais\b/ },
      { label: 'cependant', regex: /\bcependant\b/ },
      { label: 'pourtant', regex: /\bpourtant\b/ },
      { label: 'bien que / quoique', regex: /\b(bien|quoi)\s*qu[e']/ },
      { label: 'malgré', regex: /\bmalgre\b/ },
      { label: 'toutefois / en revanche', regex: /\b(toutefois|en revanche|neanmoins)\b/ },
      { label: 'recyclage / éco', regex: /\b(recycl\w+|dechets|solaire|ecoresponsable|ecocitoyen|reboisement|desertification|planter|energie|tri selectif)\b/ },
    ],
  },
};

function hasStartCapital(text: string): boolean {
  const trimmed = text.trim();
  if (!trimmed) return false;
  const firstChar = trimmed.replace(/^[«"—–\-\s]+/, '').charAt(0);
  if (!firstChar) return false;
  return firstChar === firstChar.toUpperCase() && firstChar !== firstChar.toLowerCase();
}

function hasEndPunctuation(text: string): boolean {
  const trimmed = text.trim();
  return /[.!?»"]$/.test(trimmed);
}

/**
 * Evaluate Stage 2 (Paragraph assembly: Intro + 1 Argument/Example + Conclusion).
 */
export function evaluateStage2(
  sequenceId: SequenceId,
  sections: Stage2Sections
): CheckerResult {
  const intro = sections.intro.trim();
  const argBlock = sections.argBlock.trim();
  const conclusion = sections.conclusion.trim();
  const fullText = [intro, argBlock, conclusion].filter(Boolean).join('\n\n');
  const wordCount = countWords(fullText);

  const opinionHits = findMatches(intro, OPINION_PATTERNS);
  const connectorHits = findMatches(argBlock, CONNECTOR_PATTERNS);
  const exampleHits = findMatches(argBlock, EXAMPLE_PATTERNS);
  const conclusionHits = findMatches(conclusion, CONCLUSION_PATTERNS);
  const incitationHits = findMatches(conclusion, INCITATION_PATTERNS);
  const rule = SEQUENCE_RULES[sequenceId];
  const resourceHits = findMatches(fullText, rule.patterns);

  const criteria: CheckCriterion[] = [];
  const issues: string[] = [];

  // 1. Introduction + Opinion
  const introOk = countWords(intro) >= 6 && opinionHits.length >= 1;
  const introWarn = countWords(intro) >= 4 && opinionHits.length === 0;
  if (!introOk) issues.push('manque_opinion_intro');
  criteria.push({
    id: 'intro_opinion',
    labelFr: 'Introduction : thème + thèse',
    labelAr: 'المقدمة: الموضوع + الرأي الشخصي',
    status: introOk ? 'pass' : introWarn ? 'warn' : 'fail',
    hintFr: introOk
      ? 'Bravo ! Ta thèse est clairement annoncée.'
      : 'Commence par un verbe d’opinion (Je pense que, Selon moi, À mon avis…).',
    hintAr: introOk
      ? 'أحسنت! رأيك واضح في المقدمة.'
      : 'استعمل فعل رأي في المقدمة مثل: Je pense que / Selon moi / À mon avis.',
    detectedCues: opinionHits,
    points: introOk ? 5 : introWarn ? 2.5 : 0,
    maxPoints: 5,
  });

  // 2. Connector + Argument
  const argOk = countWords(argBlock) >= 8 && connectorHits.length >= 1;
  const argWarn = countWords(argBlock) >= 6 && connectorHits.length === 0;
  if (connectorHits.length === 0) issues.push('manque_connecteur');
  criteria.push({
    id: 'arg_connector',
    labelFr: 'Argument introduit par un connecteur',
    labelAr: 'حجة مسبوقة برابط منطقي',
    status: argOk ? 'pass' : argWarn ? 'warn' : 'fail',
    hintFr: argOk
      ? 'Connecteur repéré ! Ton argument est bien structuré.'
      : 'Ajoute un connecteur au début (D’abord, Ensuite, De plus…).',
    hintAr: argOk
      ? 'ممتاز! الرابط المنطقي موجود.'
      : 'أضف رابطًا في بداية الحجة مثل: D’abord أو Ensuite أو De plus.',
    detectedCues: connectorHits,
    points: argOk ? 3 : argWarn ? 1.5 : 0,
    maxPoints: 3,
  });

  // 3. Example
  const exOk = exampleHits.length >= 1;
  if (!exOk) issues.push('manque_exemple_arg1');
  criteria.push({
    id: 'arg_example',
    labelFr: 'Exemple concret pour étayer',
    labelAr: 'مثال واضح لتدعيم الحجة',
    status: exOk ? 'pass' : 'fail',
    hintFr: exOk
      ? 'Super ! Ton exemple renforce l’argument.'
      : 'Illustre ton idée avec « par exemple », « comme » ou « notamment ».',
    hintAr: exOk
      ? 'رائع! المثال يدعم حجتك.'
      : 'أضف مثالًا باستعمال: par exemple أو comme أو notamment.',
    detectedCues: exampleHits,
    points: exOk ? 3 : 0,
    maxPoints: 3,
  });

  // 4. Sequence resource
  const resOk = resourceHits.length >= 1;
  if (!resOk) issues.push(rule.issueCode);
  criteria.push({
    id: 'seq_resource',
    labelFr: rule.labelFr,
    labelAr: rule.labelAr,
    status: resOk ? 'pass' : 'warn',
    hintFr: resOk ? 'Ressource linguistique détectée !' : rule.hintFr,
    hintAr: resOk ? 'تم توظيف مورد المقطع بنجاح!' : rule.hintAr,
    detectedCues: resourceHits,
    points: resOk ? 5 : 2,
    maxPoints: 5,
  });

  // 5. Conclusion + punctuation
  const conclOk =
    countWords(conclusion) >= 5 && (conclusionHits.length >= 1 || incitationHits.length >= 1);
  const punctOk =
    hasStartCapital(intro) &&
    hasEndPunctuation(intro) &&
    hasEndPunctuation(argBlock) &&
    hasEndPunctuation(conclusion);
  if (!conclOk) issues.push('manque_conclusion');
  if (!punctOk) issues.push('ponctuation_incomplete');
  criteria.push({
    id: 'conclusion_punct',
    labelFr: 'Conclusion (inciter) & ponctuation',
    labelAr: 'الخاتمة (الدعوة/النصيحة) وعلامات الترقيم',
    status: conclOk && punctOk ? 'pass' : conclOk || punctOk ? 'warn' : 'fail',
    hintFr:
      conclOk && punctOk
        ? 'Conclusion efficace et phrases bien ponctuées.'
        : !conclOk
        ? 'Termine par « En conclusion », « Donc », « Il faut » ou « Visitez ! ».'
        : 'Vérifie les majuscules au début et les points (. / !) à la fin.',
    hintAr:
      conclOk && punctOk
        ? 'خاتمة قوية وترقيم سليم.'
        : !conclOk
        ? 'اختم بعبارة مثل: En conclusion / Donc / Il faut / Visitez !'
        : 'تأكد من الحرف الكبير في البداية والنقطة في نهاية كل فقرة.',
    detectedCues: [...conclusionHits, ...incitationHits],
    points: (conclOk ? 2.5 : 0) + (punctOk ? 1.5 : 0),
    maxPoints: 4,
  });

  const pertinence = Math.min(5, introOk ? 5 : introWarn ? 2.5 : countWords(intro) > 0 ? 1 : 0);
  const coherence = Math.min(6, (argOk ? 3 : argWarn ? 1.5 : 0) + (exOk ? 3 : 0));
  const ressources = Math.min(5, resOk ? 5 : 2);
  const langue = Math.min(4, (conclOk ? 2.5 : 0) + (punctOk ? 1.5 : 0));
  const total = Math.round((pertinence + coherence + ressources + langue) * 2) / 2;

  const passed = total >= 13 && introOk && argOk && exOk && conclOk;

  const allCues = Array.from(
    new Set([...opinionHits, ...connectorHits, ...exampleHits, ...resourceHits, ...conclusionHits, ...incitationHits])
  );

  return {
    passed,
    wordCount,
    score: { pertinence, coherence, ressources, langue, total },
    criteria,
    detectedIssues: issues,
    detectedCues: allCues,
    summaryFr: passed
      ? 'Paragraphe validé ! Tu es prêt(e) à passer au texte complet (Étape 3).'
      : 'Encore un petit effort : complète les éléments en orange ou rouge puis revérifie.',
    summaryAr: passed
      ? 'أحسنت! الفقرة مقبولة ويمكنك الآن الانتقال إلى النص الكامل (المرحلة 3).'
      : 'بقي القليل فقط: أكمل العناصر البرتقالية أو الحمراء ثم أعد الفحص.',
  };
}

/**
 * Evaluate Stage 3 (Full 5-part argumentative text: Intro + 3 Args/Examples + Conclusion).
 */
export function evaluateStage3(
  sequenceId: SequenceId,
  sections: Stage3Sections
): CheckerResult {
  const intro = sections.intro.trim();
  const arg1 = sections.arg1.trim();
  const arg2 = sections.arg2.trim();
  const arg3 = sections.arg3.trim();
  const conclusion = sections.conclusion.trim();
  const bodyText = [arg1, arg2, arg3].filter(Boolean).join('\n');
  const fullText = [intro, bodyText, conclusion].filter(Boolean).join('\n\n');
  const wordCount = countWords(fullText);

  const opinionHits = findMatches(intro, OPINION_PATTERNS);
  const arg1Conn = findMatches(arg1, CONNECTOR_PATTERNS);
  const arg2Conn = findMatches(arg2, CONNECTOR_PATTERNS);
  const arg3Conn = findMatches(arg3, CONNECTOR_PATTERNS);
  const arg1Ex = findMatches(arg1, EXAMPLE_PATTERNS);
  const arg2Ex = findMatches(arg2, EXAMPLE_PATTERNS);
  const arg3Ex = findMatches(arg3, EXAMPLE_PATTERNS);
  const conclHits = findMatches(conclusion, CONCLUSION_PATTERNS);
  const incitHits = findMatches(conclusion, INCITATION_PATTERNS);
  const rule = SEQUENCE_RULES[sequenceId];
  const resourceHits = findMatches(fullText, rule.patterns);

  const criteria: CheckCriterion[] = [];
  const issues: string[] = [];

  // 1. Introduction (Thème + Thèse)
  const introWords = countWords(intro);
  const introOk = introWords >= 8 && opinionHits.length >= 1;
  const introWarn = introWords >= 4 && opinionHits.length === 0;
  if (!introOk) issues.push('manque_opinion_intro');
  criteria.push({
    id: 's3_intro',
    labelFr: 'Introduction : thème + thèse',
    labelAr: 'المقدمة: تقديم الموضوع + الرأي (la thèse)',
    status: introOk ? 'pass' : introWarn ? 'warn' : 'fail',
    hintFr: introOk
      ? 'Thèse clairement formulée avec verbe d’opinion.'
      : 'Annonce ton point de vue avec « Je pense que », « Selon moi » ou « À mon avis ».',
    hintAr: introOk
      ? 'تم التعبير عن الرأي الشخصي بوضوح.'
      : 'عبّر عن رأيك باستعمال: Je pense que أو Selon moi أو À mon avis.',
    detectedCues: opinionHits,
    points: introOk ? 5 : introWarn ? 2.5 : introWords > 0 ? 1 : 0,
    maxPoints: 5,
  });

  // 2. Three distinct arguments + connectors
  const filledArgs = [arg1, arg2, arg3].filter((a) => countWords(a) >= 6).length;
  const connectedArgs = [arg1Conn.length > 0, arg2Conn.length > 0, arg3Conn.length > 0].filter(Boolean).length;
  if (filledArgs < 3) issues.push('manque_trois_arguments');
  if (connectedArgs < 3) issues.push('manque_connecteur');
  const argsPoints =
    (filledArgs === 3 ? 2 : filledArgs * 0.5) + (connectedArgs === 3 ? 1 : connectedArgs * 0.3);
  const argsOk = filledArgs === 3 && connectedArgs >= 2;
  criteria.push({
    id: 's3_args',
    labelFr: `3 arguments reliés (${filledArgs}/3 écrits, ${connectedArgs}/3 connecteurs)`,
    labelAr: `3 حجج منظمة بالروابط (${filledArgs}/3 مكتوبة، ${connectedArgs}/3 روابط)`,
    status: filledArgs === 3 && connectedArgs === 3 ? 'pass' : argsOk ? 'warn' : 'fail',
    hintFr:
      filledArgs === 3 && connectedArgs === 3
        ? 'Excellente progression : D’abord, Ensuite, Enfin !'
        : 'Écris les 3 arguments en commençant chacun par un connecteur différent (D’abord, Ensuite, De plus/Enfin).',
    hintAr:
      filledArgs === 3 && connectedArgs === 3
        ? 'ترتيب ممتاز للحجج الثلاث بالروابط!'
        : 'اكتب 3 حجج كاملة وابدأ كل حجة برابط: D’abord، Ensuite، De plus/Enfin.',
    detectedCues: Array.from(new Set([...arg1Conn, ...arg2Conn, ...arg3Conn])),
    points: Math.min(3, Math.round(argsPoints * 2) / 2),
    maxPoints: 3,
  });

  // 3. Supporting Examples
  const exFlags = [arg1Ex.length > 0, arg2Ex.length > 0, arg3Ex.length > 0];
  const exCount = exFlags.filter(Boolean).length;
  exFlags.forEach((ok, idx) => {
    if (!ok) issues.push(`manque_exemple_arg${idx + 1}`);
  });
  const exPoints = exCount === 3 ? 3 : exCount === 2 ? 2 : exCount === 1 ? 1 : 0;
  criteria.push({
    id: 's3_examples',
    labelFr: `Exemples justificatifs (${exCount}/3 arguments illustrés)`,
    labelAr: `الأمثلة الداعمة (${exCount}/3 حجج مدعومة بمثال)`,
    status: exCount === 3 ? 'pass' : exCount >= 2 ? 'warn' : 'fail',
    hintFr:
      exCount === 3
        ? 'Chaque argument est parfaitement illustré par un exemple !'
        : `Ajoute un exemple manquant (${['Arg 1', 'Arg 2', 'Arg 3']
            .filter((_, i) => !exFlags[i])
            .join(', ')}) avec « par exemple », « notamment » ou « comme ».`,
    hintAr:
      exCount === 3
        ? 'كل حجة مدعّمة بمثال واضح!'
        : `أضف مثالًا ناقصًا في (${['الحجة 1', 'الحجة 2', 'الحجة 3']
            .filter((_, i) => !exFlags[i])
            .join('، ')}) باستعمال par exemple أو comme.`,
    detectedCues: Array.from(new Set([...arg1Ex, ...arg2Ex, ...arg3Ex])),
    points: exPoints,
    maxPoints: 3,
  });

  // 4. Sequence linguistic resource
  const resOk = resourceHits.length >= rule.minMatches;
  const resWarn = resourceHits.length === 1;
  if (!resOk) issues.push(rule.issueCode);
  criteria.push({
    id: 's3_resource',
    labelFr: rule.labelFr,
    labelAr: rule.labelAr,
    status: resOk ? 'pass' : resWarn ? 'warn' : 'fail',
    hintFr: resOk ? 'Bravo ! Les ressources de la séquence sont bien intégrées.' : rule.hintFr,
    hintAr: resOk ? 'رائع! موارد المقطع اللغوية موظفة بنجاح.' : rule.hintAr,
    detectedCues: resourceHits,
    points: resOk ? 5 : resWarn ? 2.5 : 0,
    maxPoints: 5,
  });

  // 5. Conclusion + Incitation + Punctuation
  const conclOk = countWords(conclusion) >= 6 && conclHits.length >= 1;
  const incitOk = incitHits.length >= 1;
  const blockList = [intro, arg1, arg2, arg3, conclusion].filter(Boolean);
  const wellPunctuatedCount = blockList.filter(
    (b) => hasStartCapital(b) && hasEndPunctuation(b)
  ).length;
  const punctOk = blockList.length >= 4 && wellPunctuatedCount >= blockList.length - 1;

  if (!conclOk) issues.push('manque_conclusion');
  if (!incitOk) issues.push('manque_incitation');
  if (!punctOk) issues.push('ponctuation_incomplete');
  if (wordCount < 55) issues.push('texte_trop_court');

  const languePoints =
    (conclOk ? 1.5 : 0) + (incitOk ? 1 : 0) + (punctOk ? 1.5 : wellPunctuatedCount >= 2 ? 0.5 : 0);

  criteria.push({
    id: 's3_langue',
    labelFr: 'Conclusion (inciter), majuscules & ponctuation',
    labelAr: 'الخاتمة (الدعوة/النصيحة)، الحروف الكبيرة وعلامات الترقيم',
    status: conclOk && incitOk && punctOk ? 'pass' : conclOk || punctOk ? 'warn' : 'fail',
    hintFr:
      conclOk && incitOk && punctOk
        ? 'Conclusion percutante et ponctuation soignée.'
        : !conclOk
        ? 'Ouvre ta conclusion avec « En conclusion », « Pour conclure » ou « C’est pourquoi ».'
        : !incitOk
        ? 'Ajoute une invitation/incitation (« Il faut », « Visitez », « Protégeons », « ! »).'
        : 'Vérifie que chaque carte commence par une majuscule et finit par un point (. ou !).',
    hintAr:
      conclOk && incitOk && punctOk
        ? 'خاتمة مؤثرة وعلامات ترقيم ممتازة.'
        : !conclOk
        ? 'ابدأ الخاتمة بعبارة: En conclusion أو Pour conclure أو Donc.'
        : !incitOk
        ? 'أضف عبارة حث أو نصيحة مثل: Il faut أو Visitez أو Protégeons !'
        : 'تحقق من بداية الجمل بحرف كبير ونهايتها بنقطة أو علامة تعجب.',
    detectedCues: Array.from(new Set([...conclHits, ...incitHits])),
    points: Math.min(4, languePoints),
    maxPoints: 4,
  });

  const pertinence = criteria[0].points;
  const coherence = Math.min(6, criteria[1].points + criteria[2].points);
  const ressources = criteria[3].points;
  const langue = criteria[4].points;
  const total = Math.round((pertinence + coherence + ressources + langue) * 2) / 2;

  const passed = total >= 12 && filledArgs >= 3 && introOk && (conclOk || incitOk);

  const detectedCues = Array.from(
    new Set([
      ...opinionHits,
      ...arg1Conn,
      ...arg2Conn,
      ...arg3Conn,
      ...arg1Ex,
      ...arg2Ex,
      ...arg3Ex,
      ...resourceHits,
      ...conclHits,
      ...incitHits,
    ])
  );

  return {
    passed,
    wordCount,
    score: { pertinence, coherence, ressources, langue, total },
    criteria,
    detectedIssues: issues,
    detectedCues,
    summaryFr: passed
      ? 'Production solide ! Tu peux télécharger ta carte et l’envoyer à l’enseignant.'
      : 'Continue : enrichis les cartes marquées en orange ou rouge pour atteindre la maîtrise.',
    summaryAr: passed
      ? 'إنتاج ممتاز! يمكنك الآن تحميل بطاقتك وإرسالها إلى الأستاذ.'
      : 'واصل المحاولة: حسّن الأجزاء البرتقالية أو الحمراء لتحقيق الإتقان.',
  };
}

export const ISSUE_LABELS: Record<string, { fr: string; ar: string }> = {
  manque_opinion_intro: {
    fr: "Opinion/thèse absente en introduction",
    ar: "غياب الرأي الشخصي في المقدمة",
  },
  manque_trois_arguments: {
    fr: "Moins de 3 arguments complets",
    ar: "أقل من 3 حجج مكتملة",
  },
  manque_connecteur: {
    fr: "Connecteurs d'énumération manquants",
    ar: "نقص في روابط التعداد",
  },
  manque_exemple_arg1: {
    fr: "Exemple manquant (Arg 1)",
    ar: "مثال ناقص (الحجة 1)",
  },
  manque_exemple_arg2: {
    fr: "Exemple manquant (Arg 2)",
    ar: "مثال ناقص (الحجة 2)",
  },
  manque_exemple_arg3: {
    fr: "Exemple manquant (Arg 3)",
    ar: "مثال ناقص (الحجة 3)",
  },
  manque_conclusion: {
    fr: "Formule de conclusion absente",
    ar: "غياب عبارة الخاتمة",
  },
  manque_incitation: {
    fr: "Incitation / conseil absent",
    ar: "غياب الحث أو النصيحة في الخاتمة",
  },
  ponctuation_incomplete: {
    fr: "Majuscules ou points incomplets",
    ar: "علامات ترقيم أو حروف كبيرة ناقصة",
  },
  texte_trop_court: {
    fr: "Texte un peu court (< 55 mots)",
    ar: "النص قصير قليلًا (أقل من 55 كلمة)",
  },
  manque_ressource_S01: { fr: "Ressource S01 (adj./lieu/PSC)", ar: "مورد المقطع 01 (الوصف والمكان)" },
  manque_ressource_S02: { fr: "Ressource S02 (PSR qui/que)", ar: "مورد المقطع 02 (qui / que)" },
  manque_ressource_S03: { fr: "Ressource S03 (cause/conséquence)", ar: "مورد المقطع 03 (السبب والنتيجة)" },
  manque_ressource_S04: { fr: "Ressource S04 (dialogue/but)", ar: "مورد المقطع 04 (الحوار والغاية)" },
  manque_ressource_S05: { fr: "Ressource S05 (verbe de parole)", ar: "مورد المقطع 05 (أفعال القول)" },
  manque_ressource_S06: { fr: "Ressource S06 (condition si)", ar: "مورد المقطع 06 (الشرط)" },
  manque_ressource_S07: { fr: "Ressource S07 (opposition)", ar: "مورد المقطع 07 (التضاد والاستدراك)" },
};
