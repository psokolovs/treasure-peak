/**
 * Telling-time problem templates (ranks 1-5).
 * 7 templates: read hour, read half-hour, read quarter-hour,
 * read 5-minute intervals, exact minutes, elapsed time, and time word problems.
 */

import {
  ProblemTemplate,
  uid,
  randInt,
  pick,
  shuffle,
} from './types';

function pad2(n: number): string {
  return String(n).padStart(2, '0');
}

function formatTime(h: number, m: number): string {
  const hh = h === 0 ? 12 : h > 12 ? h - 12 : h;
  return `${hh}:${pad2(m)}`;
}

// ---- Template 1: Read the hour (o'clock) ----
const readHour: ProblemTemplate = {
  contract: {
    templateId: 'time-read-hour',
    applicableRanks: [1, 2],
    answerRange: [1, 12],
    operations: ['telling time', 'hours'],
    inputType: 'clock',
  },
  generate(rank) {
    const hour = randInt(1, 12);
    return {
      id: uid(),
      templateId: 'time-read-hour',
      question: `What time does the clock show?`,
      correctAnswer: `${hour}:00`,
      answerType: 'clock',
      hint: 'Look at where the short hand is pointing.',
      explanation: `The short hand points to ${hour}. It is ${hour} o'clock.`,
      difficulty: rank,
      skill: 'telling time',
      visualData: { type: 'clockFace', hour, minute: 0 },
    };
  },
};

// ---- Template 2: Read half-hour ----
const readHalfHour: ProblemTemplate = {
  contract: {
    templateId: 'time-read-half-hour',
    applicableRanks: [1, 3],
    answerRange: [1, 12],
    operations: ['telling time', 'half hour'],
    inputType: 'clock',
  },
  generate(rank) {
    const hour = randInt(1, 12);
    return {
      id: uid(),
      templateId: 'time-read-half-hour',
      question: `What time does the clock show?`,
      correctAnswer: `${hour}:30`,
      answerType: 'clock',
      hint: 'The long hand is pointing to the 6 -- that means 30 minutes.',
      explanation: `It is half past ${hour}, or ${hour}:30.`,
      difficulty: rank,
      skill: 'telling time',
      visualData: { type: 'clockFace', hour, minute: 30 },
    };
  },
};

// ---- Template 3: Quarter hours ----
const readQuarterHour: ProblemTemplate = {
  contract: {
    templateId: 'time-read-quarter',
    applicableRanks: [2, 4],
    answerRange: [1, 12],
    operations: ['telling time', 'quarter hour'],
    inputType: 'clock',
  },
  generate(rank) {
    const hour = randInt(1, 12);
    const minute = pick([0, 15, 30, 45]);
    const timeStr = formatTime(hour, minute);
    return {
      id: uid(),
      templateId: 'time-read-quarter',
      question: `What time does the clock show?`,
      correctAnswer: timeStr,
      answerType: 'clock',
      hint: 'Each number on the clock face stands for 5 minutes.',
      explanation: `The time is ${timeStr}.`,
      difficulty: rank,
      skill: 'telling time',
      visualData: { type: 'clockFace', hour, minute },
    };
  },
};

// ---- Template 4: 5-minute intervals ----
const read5Min: ProblemTemplate = {
  contract: {
    templateId: 'time-read-5min',
    applicableRanks: [2, 4],
    answerRange: [1, 12],
    operations: ['telling time', '5-minute intervals'],
    inputType: 'clock',
  },
  generate(rank) {
    const hour = randInt(1, 12);
    const minute = randInt(0, 11) * 5;
    const timeStr = formatTime(hour, minute);
    return {
      id: uid(),
      templateId: 'time-read-5min',
      question: `What time does the clock show?`,
      correctAnswer: timeStr,
      answerType: 'clock',
      hint: 'Count by 5s around the clock from 12 to the minute hand.',
      explanation: `The time is ${timeStr}.`,
      difficulty: rank,
      skill: 'telling time',
      visualData: { type: 'clockFace', hour, minute },
    };
  },
};

// ---- Template 5: Exact minutes ----
const readExactMin: ProblemTemplate = {
  contract: {
    templateId: 'time-read-exact',
    applicableRanks: [3, 5],
    answerRange: [1, 12],
    operations: ['telling time', 'exact minutes'],
    inputType: 'clock',
  },
  generate(rank) {
    const hour = randInt(1, 12);
    const minute = randInt(0, 59);
    const timeStr = formatTime(hour, minute);
    return {
      id: uid(),
      templateId: 'time-read-exact',
      question: `What time does the clock show?`,
      correctAnswer: timeStr,
      answerType: 'clock',
      hint: 'Count by 5s to the nearest number, then count by 1s for the rest.',
      explanation: `The time is ${timeStr}.`,
      difficulty: rank,
      skill: 'telling time',
      visualData: { type: 'clockFace', hour, minute },
    };
  },
};

// ---- Template 6: Elapsed time ----
const elapsedTime: ProblemTemplate = {
  contract: {
    templateId: 'time-elapsed',
    applicableRanks: [3, 5],
    answerRange: [1, 120],
    operations: ['telling time', 'elapsed time'],
    inputType: 'number',
  },
  generate(rank) {
    const hourIncrement = rank <= 3 ? 0 : randInt(0, 2);
    const minuteIncrement =
      rank <= 3 ? pick([15, 30, 45]) : randInt(1, 11) * 5;
    const startH = randInt(1, 10);
    const startM = rank <= 3 ? 0 : randInt(0, 3) * 15;
    const totalMinElapsed = hourIncrement * 60 + minuteIncrement;
    const endM = startM + minuteIncrement;
    const endH = startH + hourIncrement + Math.floor(endM / 60);
    const endMm = endM % 60;
    const startStr = formatTime(startH, startM);
    const endStr = formatTime(endH > 12 ? endH - 12 : endH, endMm);

    return {
      id: uid(),
      templateId: 'time-elapsed',
      question: `The clock starts at ${startStr} and ends at ${endStr}. How many minutes passed?`,
      correctAnswer: totalMinElapsed,
      answerType: 'number',
      hint: 'Count the minutes between the two times.',
      explanation: `From ${startStr} to ${endStr} is ${totalMinElapsed} minutes.`,
      difficulty: rank,
      skill: 'telling time',
      visualData: {
        type: 'twoClocks',
        startHour: startH,
        startMinute: startM,
        endHour: endH > 12 ? endH - 12 : endH,
        endMinute: endMm,
      },
    };
  },
};

// ---- Template 7: Time word problem (multiple choice) ----
const timeWordProblem: ProblemTemplate = {
  contract: {
    templateId: 'time-word-problem',
    applicableRanks: [3, 5],
    answerRange: [1, 12],
    operations: ['telling time', 'word problems'],
    inputType: 'multipleChoice',
  },
  generate(rank) {
    const scenarios = [
      { activity: 'breakfast', duration: 30 },
      { activity: 'climbing', duration: 45 },
      { activity: 'reading', duration: 15 },
      { activity: 'the snowball fight', duration: 20 },
      { activity: 'building a snow fort', duration: 60 },
    ];
    const scenario = pick(scenarios);
    const startH = randInt(7, 11);
    const startM = rank <= 3 ? 0 : pick([0, 15, 30]);
    const endTotalM = startH * 60 + startM + scenario.duration;
    const endH = Math.floor(endTotalM / 60);
    const endM = endTotalM % 60;
    const endHDisplay = endH > 12 ? endH - 12 : endH;
    const correctStr = formatTime(endHDisplay, endM);
    const wrong1 = formatTime(endHDisplay, (endM + 15) % 60);
    const wrong2 = formatTime(
      endHDisplay === 12 ? 1 : endHDisplay + 1,
      endM,
    );
    const wrong3 = formatTime(endHDisplay, Math.abs(endM - 10));
    const choices = shuffle(
      [...new Set([correctStr, wrong1, wrong2, wrong3])].slice(0, 4),
    );
    if (!choices.includes(correctStr)) choices[0] = correctStr;

    return {
      id: uid(),
      templateId: 'time-word-problem',
      question: `You start ${scenario.activity} at ${formatTime(startH, startM)}. It takes ${scenario.duration} minutes. What time do you finish?`,
      correctAnswer: correctStr,
      answerType: 'multipleChoice',
      choices: shuffle(choices),
      hint: `Add ${scenario.duration} minutes to the start time.`,
      explanation: `${formatTime(startH, startM)} plus ${scenario.duration} minutes is ${correctStr}.`,
      difficulty: rank,
      skill: 'telling time',
    };
  },
};

export const tellingTimeTemplates: readonly ProblemTemplate[] = [
  readHour,
  readHalfHour,
  readQuarterHour,
  read5Min,
  readExactMin,
  elapsedTime,
  timeWordProblem,
];
