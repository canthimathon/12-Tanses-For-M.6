
import { QuestionType, TenseMission, Question } from './types';

const getBaseQuestions = (tense: string): Question[] => {
  switch(tense) {
    case 'Present Perfect Continuous':
      return [
        { id: 'ppc-1', type: QuestionType.SINGLE_CHOICE, prompt: 'I ___ for the bus for twenty minutes now.', options: ['have been waiting', 'am waiting', 'have waited', 'wait'], correctAnswers: [0], explanation: 'Present Perfect Continuous emphasizes the duration of an action starting in the past and continuing to now.' },
        { id: 'ppc-2', type: QuestionType.TRUE_FALSE, prompt: '"She has been knowing him for years" is a correct sentence.', options: ['True', 'False'], correctAnswers: [1], explanation: 'Stative verbs like "know" cannot be used in continuous forms.' }
      ];
    case 'Past Perfect':
      return [
        { id: 'pap-1', type: QuestionType.SINGLE_CHOICE, prompt: 'By the time the police arrived, the thief ___ .', options: ['had escaped', 'escaped', 'has escaped', 'was escaping'], correctAnswers: [0], explanation: 'Past Perfect is used for the earlier of two past actions.' },
        { id: 'pap-2', type: QuestionType.TRUE_FALSE, prompt: 'Past Perfect is often used with "by the time".', options: ['True', 'False'], correctAnswers: [0], explanation: '"By the time" marks a deadline in the past, requiring Past Perfect.' }
      ];
    case 'Future Perfect':
      return [
        { id: 'fup-1', type: QuestionType.SINGLE_CHOICE, prompt: 'By next December, I ___ my degree.', options: ['will have finished', 'will finish', 'will be finishing', 'have finished'], correctAnswers: [0], explanation: 'Future Perfect describes an action that will be completed by a certain point in the future.' },
        { id: 'fup-2', type: QuestionType.MULTIPLE_CHOICE, prompt: 'Which signal words are used with Future Perfect?', options: ['By next...', 'In two years\' time', 'Since', 'Already'], correctAnswers: [0, 1], explanation: '"By" and "In... time" are common future deadlines.' }
      ];
    default:
      return [];
  }
};

export const TENSES: TenseMission[] = [
  { id: 'present-simple', title: 'Present Simple', structure: 'S + V.1 (s/es)', usage: 'ใช้กับเหตุการณ์จริง, นิสัย, ตารางเวลา', description: 'Facts, habits, and schedules.', color: 'from-blue-600 to-cyan-500', questions: [] },
  { id: 'present-continuous', title: 'Present Continuous', structure: 'S + is/am/are + V.ing', usage: 'กำลังเกิดขึ้นตอนนี้ หรืออนาคตอันใกล้ที่แน่นอน', description: 'Current actions and trends.', color: 'from-indigo-600 to-purple-500', questions: [] },
  { id: 'present-perfect', title: 'Present Perfect', structure: 'S + have/has + V.3', usage: 'เหตุการณ์ที่จบแล้วแต่ส่งผลถึงปัจจุบัน หรือประสบการณ์', description: 'Experiences and results.', color: 'from-purple-600 to-pink-500', questions: [] },
  { id: 'present-perfect-continuous', title: 'Present Perfect Continuous', structure: 'S + have/has + been + V.ing', usage: 'เน้นความต่อเนื่องของเวลาจากอดีตถึงตอนนี้', description: 'Duration from past to now.', color: 'from-pink-600 to-rose-500', questions: getBaseQuestions('Present Perfect Continuous') },
  { id: 'past-simple', title: 'Past Simple', structure: 'S + V.2', usage: 'เหตุการณ์ที่จบลงแล้วในอดีต (มักมีเวลาบอกชัดเจน)', description: 'Completed past actions.', color: 'from-emerald-600 to-teal-500', questions: [] },
  { id: 'past-continuous', title: 'Past Continuous', structure: 'S + was/were + V.ing', usage: 'เหตุการณ์ที่กำลังดำเนินอยู่ในอดีต ณ ช่วงเวลาหนึ่ง', description: 'Past actions in progress.', color: 'from-teal-600 to-cyan-500', questions: [] },
  { id: 'past-perfect', title: 'Past Perfect', structure: 'S + had + V.3', usage: 'เกิดก่อนอีกเหตุการณ์หนึ่งในอดีต (เกิดก่อนใช้ Past Perfect)', description: 'Action before another past action.', color: 'from-slate-600 to-gray-500', questions: getBaseQuestions('Past Perfect') },
  { id: 'past-perfect-continuous', title: 'Past Perfect Continuous', structure: 'S + had + been + V.ing', usage: 'ดำเนินต่อเนื่องมานานจนกระทั่งเกิดอีกเหตุการณ์ในอดีต', description: 'Ongoing past action before another.', color: 'from-orange-600 to-red-500', questions: [] },
  { id: 'future-simple', title: 'Future Simple', structure: 'S + will + V.inf', usage: 'การทำนาย, การตัดสินใจทันที, คำสัญญา', description: 'Predictions and promises.', color: 'from-amber-600 to-yellow-500', questions: [] },
  { id: 'future-continuous', title: 'Future Continuous', structure: 'S + will + be + V.ing', usage: 'เหตุการณ์ที่จะกำลังดำเนินอยู่ในอนาคตตามเวลาที่ระบุ', description: 'Future actions in progress.', color: 'from-lime-600 to-green-500', questions: [] },
  { id: 'future-perfect', title: 'Future Perfect', structure: 'S + will + have + V.3', usage: 'เหตุการณ์ที่จะทำเสร็จสมบูรณ์ ณ จุดหนึ่งในอนาคต', description: 'Action finished by a future point.', color: 'from-cyan-600 to-blue-500', questions: getBaseQuestions('Future Perfect') },
  { id: 'future-perfect-continuous', title: 'Future Perfect Continuous', structure: 'S + will + have + been + V.ing', usage: 'เน้นระยะเวลาที่ดำเนินมาจนถึงจุดหนึ่งในอนาคต', description: 'Duration leading to future point.', color: 'from-violet-600 to-fuchsia-500', questions: [] }
];

export const fillMission = (mission: TenseMission): TenseMission => {
  if (mission.questions.length >= 20) return mission;
  
  const placeholders: Question[] = Array.from({ length: 20 - mission.questions.length }).map((_, i) => {
    const type = i % 3 === 0 ? QuestionType.SINGLE_CHOICE : i % 3 === 1 ? QuestionType.MULTIPLE_CHOICE : QuestionType.TRUE_FALSE;
    return {
      id: `${mission.id}-node-${i}`,
      type: type,
      prompt: `[Phase ${mission.questions.length + i + 1}] จงเลือกคำตอบที่ถูกต้องตามหลัก ${mission.title}`,
      options: type === QuestionType.TRUE_FALSE ? ['True', 'False'] : ['Option A', 'Option B', 'Option C', 'Option D'],
      correctAnswers: [0],
      explanation: `วิเคราะห์โครงสร้าง ${mission.structure} เพื่อหาคำตอบที่ถูกต้อง`
    };
  });

  return { ...mission, questions: [...mission.questions, ...placeholders] };
};
