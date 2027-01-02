// Animated lesson videos (720p, voiced and captioned) for the day lessons. Files live in public/video/<lesson id>.*
// To add one: put <id>.mp4, <id>.vtt (captions) and <id>.jpg (poster) in public/video and list the id here.
export interface LessonVideoInfo { id: string; minutes: number }

export const LESSON_VIDEOS: Record<string, LessonVideoInfo> = {
  'u1-d1': { id: 'u1-d1', minutes: 3 },
  'u1-d2': { id: 'u1-d2', minutes: 4 },
  'u1-d3': { id: 'u1-d3', minutes: 4 },
  'u1-d4': { id: 'u1-d4', minutes: 4 },
  'u1-d5': { id: 'u1-d5', minutes: 4 },
};

/** Videos that stay in public/video but are not shown. These five still show and say the app's old name (2 Jan 2027).
 *  When a video has been remade, replace its files and take its id out of this list. */
export const HIDDEN_VIDEOS = new Set(['u1-d1', 'u1-d2', 'u1-d3', 'u1-d4', 'u1-d5']);

export const lessonVideo = (lessonId: string): LessonVideoInfo | undefined => (HIDDEN_VIDEOS.has(lessonId) ? undefined : LESSON_VIDEOS[lessonId]);
