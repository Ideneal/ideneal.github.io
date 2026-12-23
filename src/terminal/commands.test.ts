import { describe, expect, it } from 'vitest';
import { findPost, runCommand } from './commands';
import { posts } from '../content/posts';

const texts = (r: ReturnType<typeof runCommand>) => r.lines.map((l) => l.text);

describe('runCommand', () => {
  it('ignores empty input', () => {
    expect(runCommand('   ')).toEqual({ lines: [] });
  });

  it('lists every post numbered, newest first', () => {
    const lines = texts(runCommand('ls'));
    expect(lines).toHaveLength(posts.length);
    expect(lines[0]).toMatch(/^1\. /);
    expect(lines[0]).toContain(posts[0].title);
  });

  it('accepts ls posts and ls ./posts', () => {
    expect(runCommand('ls posts').lines).toHaveLength(posts.length);
    expect(runCommand('ls ./posts').lines).toHaveLength(posts.length);
  });

  it('reports an unknown directory for ls', () => {
    const r = runCommand('ls secrets');
    expect(r.lines[0].kind).toBe('err');
  });

  it('cat shows a post by index and by slug', () => {
    const byIndex = texts(runCommand('cat 1'));
    const bySlug = texts(runCommand(`cat ${posts[0].slug}`));
    expect(byIndex).toEqual(bySlug);
    expect(byIndex.join('\n')).toContain(posts[0].url);
  });

  it('cat reports a missing post and a missing operand', () => {
    expect(runCommand('cat 999').lines[0].kind).toBe('err');
    expect(runCommand('cat').lines[0].kind).toBe('err');
  });

  it('open returns the post url for the opener to launch', () => {
    const r = runCommand('open 2');
    expect(r.open).toBe(posts[1].url);
  });

  it('open does not produce a url for a missing post', () => {
    const r = runCommand('open nope');
    expect(r.open).toBeUndefined();
    expect(r.lines[0].kind).toBe('err');
  });

  it('clear asks the terminal to wipe history', () => {
    expect(runCommand('clear').clear).toBe(true);
  });

  it('links lists every social url', () => {
    const joined = texts(runCommand('links')).join('\n');
    expect(joined).toContain('https://github.com/Ideneal');
    expect(joined).toContain('https://www.linkedin.com/in/danielepedone/');
  });

  it('gives a command-not-found error for unknown input', () => {
    const r = runCommand('frobnicate --now');
    expect(r.lines[0].kind).toBe('err');
    expect(r.lines[0].text).toContain('frobnicate');
  });

  it('answers sudo politely', () => {
    expect(runCommand('sudo rm -rf /').lines[0].kind).toBe('err');
  });
});

describe('findPost', () => {
  it('resolves 1-based indexes and rejects out of range', () => {
    expect(findPost('1')).toBe(posts[0]);
    expect(findPost(String(posts.length))).toBe(posts[posts.length - 1]);
    expect(findPost('0')).toBeUndefined();
    expect(findPost(String(posts.length + 1))).toBeUndefined();
  });

  it('resolves slugs and returns undefined for unknown refs', () => {
    expect(findPost(posts[3].slug)).toBe(posts[3]);
    expect(findPost('does-not-exist')).toBeUndefined();
    expect(findPost(undefined)).toBeUndefined();
  });
});
