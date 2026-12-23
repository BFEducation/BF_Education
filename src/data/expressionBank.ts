import type { SequenceId } from '../types';

export type ExpressionCategoryId =
  | 'all'
  | 'intro'
  | 'opinion'
  | 'enumeration'
  | 'logique'
  | 'exemples'
  | 'lexique'
  | 'dialogue'
  | 'conclusion'
  | 'amorces';

export interface ExpressionItem {
  id: string;
  label: string;
  hintAr: string;
  category: Exclude<ExpressionCategoryId, 'all' | 'amorces'>;
  subGroup?: string;
  sequences?: SequenceId[]; // undefined = useful for all sequences
}

export interface SentenceStarter {
  id: string;
  label: string;
  hintAr: string;
  target: 'intro' | 'arg' | 'conclusion';
  sequences?: SequenceId[];
}

export interface ExpressionCategoryMeta {
  id: ExpressionCategoryId;
  labelFr: string;
  labelAr: string;
  accent: string;
}

export const EXPRESSION_CATEGORIES: ExpressionCategoryMeta[] = [
  { id: 'all', labelFr: 'Tout', labelAr: 'الكل', accent: '#1F2A38' },
  { id: 'intro', labelFr: 'Intro & Lieu', labelAr: 'المقدمة والمكان', accent: '#2E9CA6' },
  { id: 'opinion', labelFr: 'Opinion', labelAr: 'الرأي', accent: '#2E9CA6' },
  { id: 'enumeration', labelFr: 'Énumération', labelAr: 'التعداد', accent: '#0F766E' },
  { id: 'logique', labelFr: 'Logique', labelAr: 'الروابط المنطقية', accent: '#D97706' },
  { id: 'exemples', labelFr: 'Exemples', labelAr: 'الأمثلة', accent: '#2563EB' },
  { id: 'lexique', labelFr: 'Lexique 4AM', labelAr: 'معجم مشهور', accent: '#2F9E66' },
  { id: 'dialogue', labelFr: 'Dialogue', labelAr: 'الحوار والقول', accent: '#7C3AED' },
  { id: 'conclusion', labelFr: 'Conclusion', labelAr: 'الخاتمة والحثّ', accent: '#E07A35' },
  { id: 'amorces', labelFr: 'Amorces', labelAr: 'بدايات جاهزة', accent: '#F5B82E' },
];

export const DIALOGUE_TYPOGRAPHY = [
  { id: 'typo-open', label: '«', hintAr: 'فتح مزدوجة' },
  { id: 'typo-close', label: '»', hintAr: 'غلق مزدوجة' },
  { id: 'typo-dash', label: '—', hintAr: 'عارضة الحوار' },
  { id: 'typo-colon', label: ':', hintAr: 'نقطتان' },
  { id: 'typo-excl', label: '!', hintAr: 'علامة تعجب' },
];

export const EXPRESSION_BANK: ExpressionItem[] = [
  // 1. Introduire le thème & localiser (المقدمة وتحديد المكان)
  { id: 'in1', category: 'intro', label: 'Située au sud-est de l’Algérie,', hintAr: 'تقع في الجنوب الشرقي للجزائر', sequences: ['S01', 'S02', 'S03'] },
  { id: 'in2', category: 'intro', label: 'Au cœur du Sahara,', hintAr: 'في قلب الصحراء', sequences: ['S01', 'S06', 'S07'] },
  { id: 'in3', category: 'intro', label: 'Au bord de la mer Méditerranée,', hintAr: 'على ضفاف البحر المتوسط', sequences: ['S01', 'S06'] },
  { id: 'in4', category: 'intro', label: 'Se trouve', hintAr: 'توجد / تقع', sequences: ['S01'] },
  { id: 'in5', category: 'intro', label: 'est une région célèbre', hintAr: 'هي منطقة مشهورة', sequences: ['S01', 'S03'] },
  { id: 'in6', category: 'intro', label: 'Aujourd’hui,', hintAr: 'اليوم' },
  { id: 'in7', category: 'intro', label: 'De nos jours,', hintAr: 'في عصرنا الحالي' },
  { id: 'in8', category: 'intro', label: 'Chaque année,', hintAr: 'كل سنة' },
  { id: 'in9', category: 'intro', label: 'Depuis longtemps,', hintAr: 'منذ زمن طويل', sequences: ['S02', 'S03'] },
  { id: 'in10', category: 'intro', label: 'Dans notre société,', hintAr: 'في مجتمعنا', sequences: ['S04', 'S05'] },
  { id: 'in11', category: 'intro', label: 'Dans notre collège,', hintAr: 'في متوسطتنا', sequences: ['S04', 'S05'] },
  { id: 'in12', category: 'intro', label: 'Face à ce problème,', hintAr: 'أمام هذه المشكلة', sequences: ['S05', 'S06', 'S07'] },
  { id: 'in13', category: 'intro', label: 'Il est incontestable que', hintAr: 'مما لا شك فيه أن' },

  // 2. Exprimer une opinion / Thèse (أفعال وعبارات الرأي)
  { id: 'op1', category: 'opinion', label: 'Je pense que', hintAr: 'أعتقد أن' },
  { id: 'op2', category: 'opinion', label: 'Je crois que', hintAr: 'أظن أن' },
  { id: 'op3', category: 'opinion', label: 'J’estime que', hintAr: 'أقدّر / أرى أن' },
  { id: 'op4', category: 'opinion', label: 'Je trouve que', hintAr: 'أجد أن' },
  { id: 'op5', category: 'opinion', label: 'Je considère que', hintAr: 'أعتبر أن' },
  { id: 'op6', category: 'opinion', label: 'Je suis convaincu que', hintAr: 'أنا مقتنع أن' },
  { id: 'op7', category: 'opinion', label: 'Je suis persuadé que', hintAr: 'أنا متأكد أن' },
  { id: 'op8', category: 'opinion', label: 'J’affirme que', hintAr: 'أؤكد أن' },
  { id: 'op9', category: 'opinion', label: 'Je soutiens que', hintAr: 'أدعم فكرة أن' },
  { id: 'op10', category: 'opinion', label: 'À mon avis,', hintAr: 'في رأيي' },
  { id: 'op11', category: 'opinion', label: 'Selon moi,', hintAr: 'حسب رأيي' },
  { id: 'op12', category: 'opinion', label: 'D’après moi,', hintAr: 'بالنسبة لي' },
  { id: 'op13', category: 'opinion', label: 'Personnellement,', hintAr: 'شخصيًا' },
  { id: 'op14', category: 'opinion', label: 'Quant à moi,', hintAr: 'أما أنا' },
  { id: 'op15', category: 'opinion', label: 'Il me semble que', hintAr: 'يبدو لي أن' },
  { id: 'op16', category: 'opinion', label: 'Il est évident que', hintAr: 'من الواضح أن' },
  { id: 'op17', category: 'opinion', label: 'Sans aucun doute,', hintAr: 'دون أدنى شك' },

  // 3. Connecteurs d'énumération & progression (روابط التعداد)
  { id: 'en1', category: 'enumeration', label: "D'abord,", hintAr: 'أولًا' },
  { id: 'en2', category: 'enumeration', label: 'Premièrement,', hintAr: 'أولًا (رسمي)' },
  { id: 'en3', category: 'enumeration', label: 'En premier lieu,', hintAr: 'في المقام الأول' },
  { id: 'en4', category: 'enumeration', label: 'Tout d’abord,', hintAr: 'قبل كل شيء' },
  { id: 'en5', category: 'enumeration', label: 'Ensuite,', hintAr: 'ثانيًا / ثم' },
  { id: 'en6', category: 'enumeration', label: 'Deuxièmement,', hintAr: 'ثانيًا' },
  { id: 'en7', category: 'enumeration', label: 'Puis,', hintAr: 'ثم' },
  { id: 'en8', category: 'enumeration', label: 'De plus,', hintAr: 'إضافة إلى ذلك' },
  { id: 'en9', category: 'enumeration', label: 'En outre,', hintAr: 'علاوة على ذلك' },
  { id: 'en10', category: 'enumeration', label: 'Par ailleurs,', hintAr: 'ومن جهة أخرى' },
  { id: 'en11', category: 'enumeration', label: 'Aussi,', hintAr: 'كذلك' },
  { id: 'en12', category: 'enumeration', label: 'Également,', hintAr: 'أيضًا' },
  { id: 'en13', category: 'enumeration', label: 'Enfin,', hintAr: 'أخيرًا' },
  { id: 'en14', category: 'enumeration', label: 'Troisièmement,', hintAr: 'ثالثًا' },
  { id: 'en15', category: 'enumeration', label: 'Finalement,', hintAr: 'في النهاية' },
  { id: 'en16', category: 'enumeration', label: 'En dernier lieu,', hintAr: 'في المقام الأخير' },

  // 4. Connecteurs logiques (Cause, Conséquence, But S04, Condition S06, Opposition S07)
  { id: 'lg1', category: 'logique', subGroup: 'Cause', label: 'parce que', hintAr: 'لأن (سبب)', sequences: ['S03', 'S01', 'S02', 'S04', 'S05', 'S06', 'S07'] },
  { id: 'lg2', category: 'logique', subGroup: 'Cause', label: 'car', hintAr: 'لأن (سبب)', sequences: ['S03', 'S02', 'S04', 'S05', 'S06', 'S07'] },
  { id: 'lg3', category: 'logique', subGroup: 'Cause', label: 'puisque', hintAr: 'بما أن (سبب)', sequences: ['S03', 'S05', 'S06'] },
  { id: 'lg4', category: 'logique', subGroup: 'Cause', label: 'grâce à', hintAr: 'بفضل (سبب إيجابي)', sequences: ['S03', 'S01', 'S02', 'S04'] },
  { id: 'lg5', category: 'logique', subGroup: 'Cause', label: 'à cause de', hintAr: 'بسبب (سلبي)', sequences: ['S03', 'S05', 'S06', 'S07'] },
  { id: 'lg6', category: 'logique', subGroup: 'Cause', label: 'en raison de', hintAr: 'نظرًا لـ', sequences: ['S03', 'S06', 'S07'] },
  { id: 'lg7', category: 'logique', subGroup: 'Conséquence', label: 'donc', hintAr: 'إذن (نتيجة)' },
  { id: 'lg8', category: 'logique', subGroup: 'Conséquence', label: 'par conséquent,', hintAr: 'وبالتالي' },
  { id: 'lg9', category: 'logique', subGroup: 'Conséquence', label: "c'est pourquoi", hintAr: 'ولهذا السبب' },
  { id: 'lg10', category: 'logique', subGroup: 'Conséquence', label: 'alors', hintAr: 'إذن / عندئذ' },
  { id: 'lg11', category: 'logique', subGroup: 'Conséquence', label: 'si bien que', hintAr: 'لدرجة أن' },
  { id: 'lg12', category: 'logique', subGroup: 'But', label: 'pour', hintAr: 'من أجل + مصدر', sequences: ['S04', 'S05', 'S06', 'S07'] },
  { id: 'lg13', category: 'logique', subGroup: 'But', label: 'afin de', hintAr: 'لكي + مصدر', sequences: ['S04', 'S05', 'S06', 'S07'] },
  { id: 'lg14', category: 'logique', subGroup: 'But', label: 'pour que', hintAr: 'حتى + Subjonctif', sequences: ['S04', 'S05', 'S06'] },
  { id: 'lg15', category: 'logique', subGroup: 'But', label: 'afin que', hintAr: 'لكي + Subjonctif', sequences: ['S04', 'S05'] },
  { id: 'lg16', category: 'logique', subGroup: 'But', label: 'dans le but de', hintAr: 'بهدف', sequences: ['S04', 'S07'] },
  { id: 'lg17', category: 'logique', subGroup: 'But', label: 'de peur de', hintAr: 'خوفًا من', sequences: ['S04', 'S06'] },
  { id: 'lg18', category: 'logique', subGroup: 'Condition', label: 'si nous', hintAr: 'إذا نحن + حاضر ← مستقبل', sequences: ['S06', 'S07'] },
  { id: 'lg19', category: 'logique', subGroup: 'Condition', label: 'à condition que', hintAr: 'بشرط أن + Subjonctif', sequences: ['S06'] },
  { id: 'lg20', category: 'logique', subGroup: 'Condition', label: 'en cas de', hintAr: 'في حالة + اسم', sequences: ['S06'] },
  { id: 'lg21', category: 'logique', subGroup: 'Condition', label: 'pourvu que', hintAr: 'شريطة أن', sequences: ['S06'] },
  { id: 'lg22', category: 'logique', subGroup: 'Condition', label: 'au cas où', hintAr: 'في حال', sequences: ['S06'] },
  { id: 'lg23', category: 'logique', subGroup: 'Opposition', label: 'mais', hintAr: 'لكن (تضاد)', sequences: ['S07', 'S05', 'S06'] },
  { id: 'lg24', category: 'logique', subGroup: 'Opposition', label: 'cependant,', hintAr: 'غير أن', sequences: ['S07'] },
  { id: 'lg25', category: 'logique', subGroup: 'Opposition', label: 'pourtant,', hintAr: 'ومع ذلك', sequences: ['S07'] },
  { id: 'lg26', category: 'logique', subGroup: 'Opposition', label: 'toutefois,', hintAr: 'إلا أن', sequences: ['S07'] },
  { id: 'lg27', category: 'logique', subGroup: 'Opposition', label: 'néanmoins,', hintAr: 'مع ذلك', sequences: ['S07'] },
  { id: 'lg28', category: 'logique', subGroup: 'Opposition', label: 'en revanche,', hintAr: 'في المقابل', sequences: ['S07'] },
  { id: 'lg29', category: 'logique', subGroup: 'Opposition', label: 'bien que', hintAr: 'رغم أن + Subjonctif', sequences: ['S07'] },
  { id: 'lg30', category: 'logique', subGroup: 'Opposition', label: 'quoique', hintAr: 'على الرغم من أن', sequences: ['S07'] },
  { id: 'lg31', category: 'logique', subGroup: 'Opposition', label: 'malgré', hintAr: 'رغم + اسم', sequences: ['S07'] },
  { id: 'lg32', category: 'logique', subGroup: 'PSR', label: 'qui', hintAr: 'الذي (فاعل)', sequences: ['S02'] },
  { id: 'lg33', category: 'logique', subGroup: 'PSR', label: 'que', hintAr: 'الذي (مفعول به)', sequences: ['S02', 'S01'] },

  // 5. Introduire des exemples (روابط الأمثلة)
  { id: 'ex1', category: 'exemples', label: 'par exemple,', hintAr: 'على سبيل المثال' },
  { id: 'ex2', category: 'exemples', label: 'notamment', hintAr: 'لا سيّما / خصوصًا' },
  { id: 'ex3', category: 'exemples', label: 'comme', hintAr: 'مثل' },
  { id: 'ex4', category: 'exemples', label: 'tel que', hintAr: 'مثل / كـ (مذكر)' },
  { id: 'ex5', category: 'exemples', label: 'telle que', hintAr: 'مثل / كـ (مؤنث)' },
  { id: 'ex6', category: 'exemples', label: 'à titre d’exemple,', hintAr: 'على سبيل المثال' },
  { id: 'ex7', category: 'exemples', label: 'en particulier', hintAr: 'بوجه خاص' },
  { id: 'ex8', category: 'exemples', label: 'citons', hintAr: 'لنذكر' },
  { id: 'ex9', category: 'exemples', label: 'je peux citer', hintAr: 'يمكنني أن أذكر' },
  { id: 'ex10', category: 'exemples', label: 'pour illustrer,', hintAr: 'لتوضيح ذلك' },
  { id: 'ex11', category: 'exemples', label: 'c’est le cas de', hintAr: 'وهذا هو حال' },
  { id: 'ex12', category: 'exemples', label: 'ainsi,', hintAr: 'وهكذا' },

  // 6. Adjectifs & lexique célèbre (Mélioratif, Dépréciatif, Vivre-ensemble, Écoresponsabilité)
  // Mélioratif / Tourisme & Culture (P1)
  { id: 'lx1', category: 'lexique', subGroup: 'Mélioratif', label: 'magnifique', hintAr: 'رائع / خلاب', sequences: ['S01', 'S03'] },
  { id: 'lx2', category: 'lexique', subGroup: 'Mélioratif', label: 'splendide', hintAr: 'بديع', sequences: ['S01', 'S03'] },
  { id: 'lx3', category: 'lexique', subGroup: 'Mélioratif', label: 'fascinant', hintAr: 'ساحر / مشوق', sequences: ['S01', 'S03'] },
  { id: 'lx4', category: 'lexique', subGroup: 'Mélioratif', label: 'inoubliable', hintAr: 'لا يُنسى', sequences: ['S01', 'S02', 'S03'] },
  { id: 'lx5', category: 'lexique', subGroup: 'Mélioratif', label: 'authentique', hintAr: 'أصيل', sequences: ['S01', 'S03'] },
  { id: 'lx6', category: 'lexique', subGroup: 'Mélioratif', label: 'précieux', hintAr: 'ثمين', sequences: ['S02', 'S03', 'S06'] },
  { id: 'lx7', category: 'lexique', subGroup: 'Mélioratif', label: 'admirable', hintAr: 'جدير بالإعجاب', sequences: ['S01', 'S02', 'S03'] },
  { id: 'lx8', category: 'lexique', subGroup: 'Mélioratif', label: 'merveilleux', hintAr: 'عجيب / رائع', sequences: ['S01', 'S03'] },
  { id: 'lx9', category: 'lexique', subGroup: 'Mélioratif', label: 'dunes dorées', hintAr: 'كثبان ذهبية', sequences: ['S01'] },
  { id: 'lx10', category: 'lexique', subGroup: 'Mélioratif', label: 'mille coupoles', hintAr: 'الألف قبة وقبة', sequences: ['S01'] },
  { id: 'lx11', category: 'lexique', subGroup: 'Mélioratif', label: 'patrimoine culturel', hintAr: 'تراث ثقافي', sequences: ['S02', 'S03'] },
  { id: 'lx12', category: 'lexique', subGroup: 'Mélioratif', label: 'artisanat traditionnel', hintAr: 'صناعة تقليدية', sequences: ['S03'] },
  { id: 'lx13', category: 'lexique', subGroup: 'Mélioratif', label: 'hospitalité chaleureuse', hintAr: 'ضيافة حارة', sequences: ['S01', 'S03'] },
  { id: 'lx14', category: 'lexique', subGroup: 'Histoire', label: 'nos glorieux martyrs', hintAr: 'شهداؤنا الأبرار', sequences: ['S02'] },
  { id: 'lx15', category: 'lexique', subGroup: 'Histoire', label: 'mémoire sacrée', hintAr: 'ذاكرة مقدسة', sequences: ['S02'] },
  { id: 'lx16', category: 'lexique', subGroup: 'Histoire', label: 'sacrifice héroïque', hintAr: 'تضحية بطولية', sequences: ['S02'] },

  // Dépréciatif / Critique (S03, S05, S06)
  { id: 'lx17', category: 'lexique', subGroup: 'Critique', label: 'dangereux', hintAr: 'خطير', sequences: ['S05', 'S06', 'S07'] },
  { id: 'lx18', category: 'lexique', subGroup: 'Critique', label: 'inacceptable', hintAr: 'غير مقبول', sequences: ['S05', 'S06'] },
  { id: 'lx19', category: 'lexique', subGroup: 'Critique', label: 'nuisible', hintAr: 'ضار', sequences: ['S05', 'S06', 'S07'] },
  { id: 'lx20', category: 'lexique', subGroup: 'Critique', label: 'catastrophique', hintAr: 'كارثي', sequences: ['S06', 'S07'] },
  { id: 'lx21', category: 'lexique', subGroup: 'Critique', label: 'néfaste', hintAr: 'سلبي / مؤذٍ', sequences: ['S05', 'S06', 'S07'] },
  { id: 'lx22', category: 'lexique', subGroup: 'Critique', label: 'irresponsable', hintAr: 'غير مسؤول', sequences: ['S05', 'S06', 'S07'] },
  { id: 'lx23', category: 'lexique', subGroup: 'Critique', label: 'honteux', hintAr: 'مخجل', sequences: ['S05'] },
  { id: 'lx24', category: 'lexique', subGroup: 'Critique', label: 'menacé de disparition', hintAr: 'مهدد بالزوال', sequences: ['S03', 'S06'] },

  // Vivre-ensemble & Dialogue (P2)
  { id: 'lx25', category: 'lexique', subGroup: 'Paix', label: 'la tolérance', hintAr: 'التسامح', sequences: ['S04', 'S05'] },
  { id: 'lx26', category: 'lexique', subGroup: 'Paix', label: 'la solidarité', hintAr: 'التضامن', sequences: ['S04', 'S05'] },
  { id: 'lx27', category: 'lexique', subGroup: 'Paix', label: 'le respect mutuel', hintAr: 'الاحترام المتبادل', sequences: ['S04', 'S05'] },
  { id: 'lx28', category: 'lexique', subGroup: 'Paix', label: 'la fraternité', hintAr: 'الأخوة', sequences: ['S04', 'S05'] },
  { id: 'lx29', category: 'lexique', subGroup: 'Paix', label: 'la bienveillance', hintAr: 'اللطف وحسن المعاملة', sequences: ['S04', 'S05'] },
  { id: 'lx30', category: 'lexique', subGroup: 'Paix', label: 'vivre en harmonie', hintAr: 'العيش في وئام', sequences: ['S04', 'S05'] },
  { id: 'lx31', category: 'lexique', subGroup: 'Paix', label: 'la non-violence', hintAr: 'اللاعنف', sequences: ['S05'] },
  { id: 'lx32', category: 'lexique', subGroup: 'Paix', label: 'la médiation', hintAr: 'الوساطة', sequences: ['S04', 'S05'] },

  // Environnement & Écoresponsabilité (P3)
  { id: 'lx33', category: 'lexique', subGroup: 'Éco', label: 'nos oasis vertes', hintAr: 'واحاتنا الخضراء', sequences: ['S06', 'S07'] },
  { id: 'lx34', category: 'lexique', subGroup: 'Éco', label: 'la biodiversité', hintAr: 'التنوع البيولوجي', sequences: ['S06', 'S07'] },
  { id: 'lx35', category: 'lexique', subGroup: 'Éco', label: 'la pollution plastique', hintAr: 'التلوث البلاستيكي', sequences: ['S06', 'S07'] },
  { id: 'lx36', category: 'lexique', subGroup: 'Éco', label: 'le recyclage', hintAr: 'إعادة التدوير', sequences: ['S07'] },
  { id: 'lx37', category: 'lexique', subGroup: 'Éco', label: 'le tri sélectif', hintAr: 'الفرز الانتقائي', sequences: ['S07'] },
  { id: 'lx38', category: 'lexique', subGroup: 'Éco', label: 'l’énergie solaire', hintAr: 'الطاقة الشمسية', sequences: ['S07'] },
  { id: 'lx39', category: 'lexique', subGroup: 'Éco', label: 'le reboisement', hintAr: 'التشجير', sequences: ['S06', 'S07'] },
  { id: 'lx40', category: 'lexique', subGroup: 'Éco', label: 'la désertification', hintAr: 'التصحر', sequences: ['S06', 'S07'] },
  { id: 'lx41', category: 'lexique', subGroup: 'Éco', label: 'un écocitoyen', hintAr: 'مواطن بيئي', sequences: ['S06', 'S07'] },
  { id: 'lx42', category: 'lexique', subGroup: 'Éco', label: 'économiser l’eau', hintAr: 'ترشيد استهلاك الماء', sequences: ['S06', 'S07'] },

  // 7. Verbes de parole & dialogue (S04–S05)
  { id: 'dg1', category: 'dialogue', label: 'affirme que', hintAr: 'يؤكد أن', sequences: ['S04', 'S05'] },
  { id: 'dg2', category: 'dialogue', label: 'déclare que', hintAr: 'يصرّح أن', sequences: ['S04', 'S05'] },
  { id: 'dg3', category: 'dialogue', label: 'explique que', hintAr: 'يشرح أن', sequences: ['S04', 'S05'] },
  { id: 'dg4', category: 'dialogue', label: 'souligne que', hintAr: 'يشدد على أن', sequences: ['S04', 'S05'] },
  { id: 'dg5', category: 'dialogue', label: 'rappelle que', hintAr: 'يذكّر بأن', sequences: ['S04', 'S05'] },
  { id: 'dg6', category: 'dialogue', label: 'ajoute que', hintAr: 'يضيف أن', sequences: ['S04', 'S05'] },
  { id: 'dg7', category: 'dialogue', label: 'insiste sur le fait que', hintAr: 'يُلحّ على أن', sequences: ['S04', 'S05'] },
  { id: 'dg8', category: 'dialogue', label: 'répond :', hintAr: 'يجيب:', sequences: ['S04', 'S05'] },
  { id: 'dg9', category: 'dialogue', label: 'dit :', hintAr: 'يقول:', sequences: ['S04', 'S05'] },
  { id: 'dg10', category: 'dialogue', label: 'conseille de', hintAr: 'ينصح بـ', sequences: ['S04', 'S05', 'S06'] },
  { id: 'dg11', category: 'dialogue', label: 'avertit que', hintAr: 'يحذّر من أن', sequences: ['S05', 'S06'] },
  { id: 'dg12', category: 'dialogue', label: '«', hintAr: 'فتح مزدوجة', sequences: ['S04', 'S05'] },
  { id: 'dg13', category: 'dialogue', label: '»', hintAr: 'غلق مزدوجة', sequences: ['S04', 'S05'] },
  { id: 'dg14', category: 'dialogue', label: '— ', hintAr: 'عارضة الحوار', sequences: ['S04', 'S05'] },

  // 8. Conclure & Inciter à agir (الخاتمة والحثّ)
  { id: 'co1', category: 'conclusion', label: 'En conclusion,', hintAr: 'في الختام' },
  { id: 'co2', category: 'conclusion', label: 'Pour conclure,', hintAr: 'للختام' },
  { id: 'co3', category: 'conclusion', label: 'En résumé,', hintAr: 'خلاصة القول' },
  { id: 'co4', category: 'conclusion', label: 'En somme,', hintAr: 'إجمالًا' },
  { id: 'co5', category: 'conclusion', label: 'Finalement,', hintAr: 'أخيرًا' },
  { id: 'co6', category: 'conclusion', label: 'Bref,', hintAr: 'باختصار' },
  { id: 'co7', category: 'conclusion', label: 'En définitif,', hintAr: 'في نهاية المطاف' },
  { id: 'co8', category: 'conclusion', label: 'Il faut', hintAr: 'يجب' },
  { id: 'co9', category: 'conclusion', label: 'Nous devons', hintAr: 'يجب علينا' },
  { id: 'co10', category: 'conclusion', label: 'Agissons ensemble', hintAr: 'لنتحرك معًا' },
  { id: 'co11', category: 'conclusion', label: 'Visitez', hintAr: 'زوروا', sequences: ['S01', 'S03'] },
  { id: 'co12', category: 'conclusion', label: 'Découvrez', hintAr: 'اكتشفوا', sequences: ['S01', 'S03'] },
  { id: 'co13', category: 'conclusion', label: 'N’hésitez pas à', hintAr: 'لا تترددوا في', sequences: ['S01', 'S03'] },
  { id: 'co14', category: 'conclusion', label: 'Respectons', hintAr: 'لنحترم', sequences: ['S02', 'S04', 'S05'] },
  { id: 'co15', category: 'conclusion', label: 'Disons non à', hintAr: 'لنقل لا لـ', sequences: ['S05'] },
  { id: 'co16', category: 'conclusion', label: 'Protégeons', hintAr: 'لنحمِ', sequences: ['S06', 'S07'] },
  { id: 'co17', category: 'conclusion', label: 'Préservons', hintAr: 'لنحافظ على', sequences: ['S02', 'S03', 'S06'] },
  { id: 'co18', category: 'conclusion', label: 'Recyclons', hintAr: 'لندوّر', sequences: ['S07'] },
  { id: 'co19', category: 'conclusion', label: 'Plantons', hintAr: 'لنغرس', sequences: ['S06', 'S07'] },
  { id: 'co20', category: 'conclusion', label: 'Unissons-nous pour', hintAr: 'لنتحد من أجل', sequences: ['S04', 'S05', 'S06', 'S07'] },
];

export const SENTENCE_STARTERS: SentenceStarter[] = [
  {
    id: 'st1',
    target: 'intro',
    label: 'Je pense que ___ est une région magnifique car ___.',
    hintAr: 'بداية مقدمة مع رأي شخصي وسبب (S01)',
    sequences: ['S01'],
  },
  {
    id: 'st2',
    target: 'intro',
    label: 'Située au ___, ___ mérite d’être visitée grâce à ___.',
    hintAr: 'تحديد الموقع وإعطاء الرأي (S01/S03)',
    sequences: ['S01', 'S03'],
  },
  {
    id: 'st3',
    target: 'intro',
    label: 'Je suis convaincu que nous devons honorer ___ qui ont ___.',
    hintAr: 'مقدمة تاريخية باستعمال qui (S02)',
    sequences: ['S02'],
  },
  {
    id: 'st4',
    target: 'intro',
    label: 'À mon avis, la tolérance et ___ sont indispensables pour que ___.',
    hintAr: 'مقدمة للعيش معًا مع أسلوب الغاية (S04)',
    sequences: ['S04'],
  },
  {
    id: 'st5',
    target: 'intro',
    label: 'Notre professeur affirme que ___ est dangereux car ___.',
    hintAr: 'مقدمة بأسلوب غير مباشر وفعل قول (S05)',
    sequences: ['S05'],
  },
  {
    id: 'st6',
    target: 'arg',
    label: "D'abord, ___ parce que ___, par exemple ___.",
    hintAr: 'حجة أولى كاملة بالسبب والمثال',
  },
  {
    id: 'st7',
    target: 'arg',
    label: 'Ensuite, si nous ___, nos ___ resteront ___, notamment ___.',
    hintAr: 'حجة بأسلوب الشرط si + مثال (S06)',
    sequences: ['S06'],
  },
  {
    id: 'st8',
    target: 'arg',
    label: 'De plus, malgré ___, ___ est possible, comme ___.',
    hintAr: 'حجة بأداة التضاد malgré + مثال (S07)',
    sequences: ['S07'],
  },
  {
    id: 'st9',
    target: 'arg',
    label: 'Enfin, ___ dit : « Il faut ___ afin de ___ ! »',
    hintAr: 'حجة تتضمن حوارًا وغاية (S04/S05)',
    sequences: ['S04', 'S05'],
  },
  {
    id: 'st10',
    target: 'conclusion',
    label: 'En conclusion, c’est pourquoi nous devons ___ !',
    hintAr: 'خاتمة بالنتيجة والدعوة للعمل',
  },
  {
    id: 'st11',
    target: 'conclusion',
    label: 'Pour conclure, n’hésitez pas à ___ et préservons ___ !',
    hintAr: 'خاتمة تحفيزية قوية',
  },
];

/**
 * Returns expressions prioritized for a given sequence first, then general helpers.
 */
export function getExpressionsForSequence(
  seqId: SequenceId,
  category: ExpressionCategoryId,
  query = ''
): ExpressionItem[] {
  const q = query.trim().toLowerCase();
  const filtered = EXPRESSION_BANK.filter((item) => {
    if (category !== 'all' && category !== 'amorces' && item.category !== category) {
      return false;
    }
    if (q) {
      return (
        item.label.toLowerCase().includes(q) ||
        item.hintAr.toLowerCase().includes(q) ||
        (item.subGroup && item.subGroup.toLowerCase().includes(q))
      );
    }
    return true;
  });

  // Sort: sequence-specific first so students see the most relevant phrases instantly
  return [...filtered].sort((a, b) => {
    const aRel = a.sequences?.includes(seqId) ? 1 : 0;
    const bRel = b.sequences?.includes(seqId) ? 1 : 0;
    return bRel - aRel;
  });
}

export function getStartersForSequence(seqId: SequenceId, query = ''): SentenceStarter[] {
  const q = query.trim().toLowerCase();
  const filtered = SENTENCE_STARTERS.filter((item) => {
    if (!q) return true;
    return item.label.toLowerCase().includes(q) || item.hintAr.toLowerCase().includes(q);
  });
  return [...filtered].sort((a, b) => {
    const aRel = a.sequences?.includes(seqId) ? 1 : 0;
    const bRel = b.sequences?.includes(seqId) ? 1 : 0;
    return bRel - aRel;
  });
}
