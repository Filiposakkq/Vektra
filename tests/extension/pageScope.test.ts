import { describe, expect, it } from 'vitest';
import { classifyPath, isLiveGamePath, resolveScope } from '@ext/content/pageScope';

const RESULT_ROW =
  '<wc-simple-move-list><div class="main-line-row move-list-row result-row"><span class="game-result">0-1 </span></div></wc-simple-move-list>';

describe('classifyPath', () => {
  it.each([
    ['/play/computer', 'game'],
    ['/play/computer/discover', 'game'],
    ['/game/computer/2466023156', 'game'],
    ['/analysis', 'analysis'],
    ['/analysis/game/live/123?tab=review', 'analysis'],
    ['/game/review/123', 'review'],
    ['/game/live/123456', 'game'],
    ['/game/daily/987', 'game'],
    ['/play/online', 'game'],
    ['/play/online/new', 'game'],
    ['/live', 'game'],
    ['/game/123456', 'game'],
    ['/variants/chess960/game/1', 'game'],
    ['/play/computerx', 'none'],
    ['/home', 'none'],
    ['/puzzles', 'none'],
  ])('%s -> %s', (path, kind) => expect(classifyPath(path)).toBe(kind));
});

describe('resolveScope', () => {
  const botBoard = () =>
    (document.body.innerHTML = '<wc-chess-board id="board-play-computer"></wc-chess-board>');

  it('enables bot games, analysis and review', () => {
    botBoard();
    for (const p of ['/play/computer', '/game/computer/1', '/analysis', '/game/review/1']) {
      expect(resolveScope(p, document).status).toBe('enabled');
    }
    expect(resolveScope('/play/computer', document)).toEqual({ status: 'enabled', kind: 'game' });
  });

  it('enables /play/computer with a readable board', () => {
    document.body.innerHTML = '<wc-chess-board id="board-single"></wc-chess-board>';
    expect(resolveScope('/play/computer', document).status).toBe('enabled');
  });

  it('enables normal games in progress', () => {
    document.body.innerHTML = '<wc-chess-board id="board-single"></wc-chess-board>';
    for (const p of ['/play/online', '/game/live/123', '/game/daily/123', '/game/123', '/live', '/variants/x']) {
      expect(resolveScope(p, document).status).toBe('enabled');
    }
  });

  it('keeps normal games enabled even when no result row is present', () => {
    document.body.innerHTML = '<div class="game-over-modal-shell-content"></div>';
    expect(resolveScope('/game/live/123', document).status).toBe('enabled');
    expect(resolveScope('/play/online', document).status).toBe('enabled');
  });

  it('enables finished games against people for review', () => {
    document.body.innerHTML = RESULT_ROW;
    expect(resolveScope('/game/live/123', document)).toEqual({ status: 'enabled', kind: 'game' });
    expect(resolveScope('/game/daily/123', document)).toEqual({ status: 'enabled', kind: 'game' });
    expect(resolveScope('/play/online', document)).toEqual({ status: 'enabled', kind: 'game' });
  });

  it('is inactive elsewhere', () => {
    expect(resolveScope('/home', document).status).toBe('inactive');
  });

  it('recognizes bot and normal game URLs as live', () => {
    expect(isLiveGamePath('/play/computer')).toBe(true);
    expect(isLiveGamePath('/game/computer/123')).toBe(false);
    expect(isLiveGamePath('/play/online')).toBe(true);
  });
});
