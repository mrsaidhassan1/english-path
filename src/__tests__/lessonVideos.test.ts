import { existsSync, readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { HIDDEN_VIDEOS, LESSON_VIDEOS } from '../data/lessonVideos';
import { MODULES } from '../data/modules';

describe('lesson videos', () => {
  const dir = new URL('../../public/video/', import.meta.url);
  it('every listed video has its mp4, captions and poster', () => {
    for (const id of Object.keys(LESSON_VIDEOS)) {
      for (const ext of ['mp4', 'vtt', 'jpg']) expect(existsSync(new URL(`${id}.${ext}`, dir)), `${id}.${ext}`).toBe(true);
      expect(readFileSync(new URL(`${id}.vtt`, dir), 'utf8').startsWith('WEBVTT')).toBe(true);
    }
  });
  it('every listed video belongs to a real lesson', () => {
    const ids = new Set(MODULES.flatMap((m) => m.lessons.map((l) => l.id)));
    for (const id of Object.keys(LESSON_VIDEOS)) expect(ids.has(id), id).toBe(true);
  });
  it('a hidden video is not a step in its lesson, and the lesson keeps its other activities', () => {
    for (const l of MODULES.flatMap((m) => m.lessons).filter((x) => HIDDEN_VIDEOS.has(x.id))) {
      expect(l.activities.some((a) => a.kind === 'video'), l.id).toBe(false);
      expect(l.activities.length, l.id).toBeGreaterThan(5);
    }
  });
});
