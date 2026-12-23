import test from 'node:test';
import assert from 'node:assert/strict';
import { countWords, evaluateStage2, evaluateStage3, normalizeFrench } from './checker';
import {
  getCurrentActiveMission,
  getOverallProgressStats,
  getPrerequisiteInfo,
  isSequenceUnlocked,
  isStageUnlocked,
  sanitizeProgressMap,
} from './locking';
import { calculateStarsFromPercent, getLevelInfo, PROJECTS, SEQUENCES } from '../data/curriculum';
import { EXPRESSION_BANK, SENTENCE_STARTERS } from '../data/expressionBank';

test('normalizeFrench strips diacritics and normalizes apostrophes', () => {
  assert.equal(normalizeFrench('D’abord, Béjaïa est magnifique !'), "d'abord, bejaia est magnifique !");
  assert.equal(countWords('Je pense que Oued Souf est magnifique.'), 7);
});

test('curriculum contains all 3 projects, 7 sequences with JPEG artwork, and rich expression bank', () => {
  assert.equal(PROJECTS.length, 3);
  assert.equal(SEQUENCES.length, 7);
  for (const seq of SEQUENCES) {
    assert.ok(seq.stage1.length >= 4, `${seq.id} should have 4 stage1 exercises`);
    assert.ok(seq.topics.length >= 2, `${seq.id} should have at least 2 topics`);
    assert.ok(seq.toolbox.length >= 2, `${seq.id} should have toolbox reminders`);
    assert.ok(seq.chips.length >= 10, `${seq.id} should have word chips`);
    assert.match(seq.imageFile, /^seq-0[1-7]\.jpeg$/);
  }
  assert.ok(EXPRESSION_BANK.length >= 100, 'Expression bank should contain 100+ BEM 4AM expressions');
  assert.ok(SENTENCE_STARTERS.length >= 8, 'Starter stems should be populated');
});

test('strict sequential locking blocks skipped stages and sequences for students', () => {
  const empty = sanitizeProgressMap(undefined);
  assert.equal(isSequenceUnlocked('S01', empty), true);
  assert.equal(isSequenceUnlocked('S02', empty), false);
  assert.equal(isSequenceUnlocked('S07', empty), false);
  assert.equal(isStageUnlocked('S01', 1, empty), true);
  assert.equal(isStageUnlocked('S01', 2, empty), false);
  assert.equal(isStageUnlocked('S01', 3, empty), false);

  // Corrupted record trying to jump straight to stage3 without stage1/2 must be sanitized
  const forged = sanitizeProgressMap({
    S01: { stage1_completed: false, stage2_completed: true, stage3_completed: true },
  });
  assert.equal(forged.S01.stage2_completed, false);
  assert.equal(forged.S01.stage3_completed, false);
  assert.equal(isSequenceUnlocked('S02', forged), false);

  // Legitimate completion unlocks step-by-step
  const step1 = sanitizeProgressMap({
    S01: { stage1_completed: true, stage1_stars: 3 },
  });
  assert.equal(isStageUnlocked('S01', 2, step1), true);
  assert.equal(isStageUnlocked('S01', 3, step1), false);
  assert.equal(isSequenceUnlocked('S02', step1), false);

  const s01Done = sanitizeProgressMap({
    S01: {
      stage1_completed: true,
      stage2_completed: true,
      stage3_completed: true,
      stage1_stars: 3,
      stage2_stars: 2,
      stage3_stars: 3,
    },
  });
  assert.equal(isSequenceUnlocked('S02', s01Done), true);
  assert.equal(isSequenceUnlocked('S03', s01Done), false);
  assert.equal(getCurrentActiveMission(s01Done).sequenceId, 'S02');
  assert.equal(getCurrentActiveMission(s01Done).stage, 1);

  const stats = getOverallProgressStats(s01Done);
  assert.equal(stats.totalStars, 8);
  assert.equal(stats.maxStars, 63);
  assert.equal(stats.totalBadges, 1);
  assert.equal(stats.completedSequences, 1);

  // Prerequisite jump target points to reachable mission
  const prereq = getPrerequisiteInfo('S05', 1, s01Done);
  assert.equal(prereq.targetSeqId, 'S02');
  assert.equal(prereq.targetStage, 1);

  // Teacher preview overrides strictly when enabled
  assert.equal(isSequenceUnlocked('S07', empty, true), true);
  assert.equal(isStageUnlocked('S07', 3, empty, true), true);
});

test('evaluateStage2 approves well-structured S01 paragraph with newly expanded cues', () => {
  const res = evaluateStage2('S01', {
    intro: 'Je considère que Oued Souf est une ville magnifique située au sud-est.',
    argBlock: "Tout d'abord, ses dunes dorées attirent les voyageurs, pour illustrer les familles en hiver.",
    conclusion: 'En définitif, visitez vite cette région unique !',
  });
  assert.equal(res.passed, true);
  assert.ok(res.score.total >= 15);
  assert.ok(res.detectedCues.includes('je considère que'));
  assert.ok(res.detectedCues.includes("tout d'abord"));
  assert.ok(res.detectedCues.includes('pour illustrer'));
});

test('evaluateStage3 flags missing examples and passes complete S03 essay', () => {
  const incomplete = evaluateStage3('S03', {
    intro: 'Notre culture est belle.',
    arg1: 'La poterie est jolie.',
    arg2: 'Le couscous est bon.',
    arg3: 'Les chants sont beaux.',
    conclusion: 'Merci.',
  });
  assert.equal(incomplete.passed, false);
  assert.ok(incomplete.detectedIssues.includes('manque_opinion_intro'));
  assert.ok(incomplete.detectedIssues.includes('manque_exemple_arg1'));

  const complete = evaluateStage3('S03', {
    intro: 'Notre patrimoine culturel est précieux. Personnellement, il faut absolument valoriser la culture algérienne.',
    arg1: "D'abord, l'artisanat est authentique grâce au talent des artisans, par exemple le burnous et les tapis d'Oued Souf.",
    arg2: 'Ensuite, la gastronomie unit les familles puisque les plats sont généreux, en particulier le couscous traditionnel.',
    arg3: 'Enfin, nos fêtes populaires attirent les touristes, comme les festivals de poésie et de musique saharienne.',
    conclusion: "En conclusion, c'est pourquoi nous devons préserver ce trésor admirable !",
  });
  assert.equal(complete.passed, true);
  assert.ok(complete.score.total >= 16);
});

test('evaluateStage3 detects S07 opposition (quoique/en revanche) and S05 speech verbs (avertit/insiste)', () => {
  const s05 = evaluateStage3('S05', {
    intro: 'Je crois que la violence scolaire est un danger. Notre professeur avertit que le respect est essentiel.',
    arg1: "D'abord, le directeur insiste sur le fait que les disputes abîment la classe, par exemple les moqueries.",
    arg2: 'Ensuite, il souligne que le dialogue calme les conflits, comme la médiation entre camarades.',
    arg3: "Enfin, les parents déclarent qu'il faut encourager le sport, notamment les tournois fair-play.",
    conclusion: 'Pour conclure, disons non à la violence et choisissons la paix !',
  });
  assert.equal(s05.passed, true);

  const s07 = evaluateStage3('S07', {
    intro: "Je suis convaincu que l'écoresponsabilité protège notre ville. Cependant, chacun doit agir.",
    arg1: "D'abord, malgré la chaleur du Sahara, l'énergie solaire est propre, par exemple les panneaux sur les écoles.",
    arg2: 'Ensuite, certains jettent du plastique, en revanche le recyclage sauve nos quartiers, comme le tri sélectif.',
    arg3: 'En dernier lieu, quoique le reboisement demande des efforts, il stoppe la désertification, notamment planter des arbres.',
    conclusion: 'En conclusion, recyclons nos déchets et plantons des arbres !',
  });
  assert.equal(s07.passed, true);
});

test('gamification helpers compute levels and stars accurately', () => {
  assert.equal(calculateStarsFromPercent(65), 0);
  assert.equal(calculateStarsFromPercent(72), 1);
  assert.equal(calculateStarsFromPercent(80), 2);
  assert.equal(calculateStarsFromPercent(95), 3);
  assert.equal(getLevelInfo(0).titleFr, 'Apprenti');
  assert.equal(getLevelInfo(200).titleFr, 'Rédacteur');
  assert.equal(getLevelInfo(500).titleFr, 'Orateur');
  assert.equal(getLevelInfo(700).titleFr, 'Champion BEM');
});
