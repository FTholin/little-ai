export type Mood = 'pleasant' | 'neutral' | 'unpleasant';

export const moodOf = (points: number): Mood =>
  points > 0 ? 'pleasant' : points < 0 ? 'unpleasant' : 'neutral';
