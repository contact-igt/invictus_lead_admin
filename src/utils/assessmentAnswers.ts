export interface AssessmentAnswerRecord extends Record<string, unknown> {
  question_id?: string;
  question_text?: string;
  selected_option_id?: string;
  selected_answer?: string;
}

export const parseAssessmentAnswers = (value: unknown): AssessmentAnswerRecord[] => {
  let parsed: unknown = value;
  for (let attempt = 0; attempt < 2 && typeof parsed === 'string'; attempt += 1) {
    try {
      parsed = JSON.parse(parsed);
    } catch {
      return [];
    }
  }

  if (Array.isArray(parsed)) return parsed.filter((item): item is AssessmentAnswerRecord => Boolean(item) && typeof item === 'object');
  if (parsed && typeof parsed === 'object') {
    const record = parsed as Record<string, unknown>;
    const nested = record.assessment_answers ?? record.answers;
    if (Array.isArray(nested)) return parseAssessmentAnswers(nested);
  }
  return [];
};