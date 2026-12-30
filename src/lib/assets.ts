import spriteMap from '../content/sprites.json';

const BASE = import.meta.env.BASE_URL;

/** Resolve a public asset path ("/audio/x.m4a") against the build base. */
export function asset(p: string): string {
  return BASE + p.replace(/^\//, '');
}

const map = spriteMap as Record<string, string>;

/** URL of the drawn picture for a content emoji code, or undefined when we don't have one. */
export function spriteUrl(emoji: string): string | undefined {
  const k = emoji.replace(/\uFE0F/g, '');
  const name = map[k];
  return name ? asset(`/pics/${name}.svg`) : undefined;
}
