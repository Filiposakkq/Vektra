import type { PageKind } from '@core/hints/types';
import { SELECTORS, queryFirst } from './selectors';

export type { PageKind } from '@core/hints/types';

/**
 * Where Vektra is allowed to run.
 *
 * Hints, live ratings and autoplay are enabled on supported chess.com game
 * pages. Finished games use the same board scope and are available for review.
 *
 *  - game:      a supported Chess.com game
 *  - analysis:  analysis board (/analysis)
 *  - review:    game review (/game/review)
 *  - archived:  a finished game against a person (review behavior)
 *  - none:      not a board page
 */

export type Scope =
  | { status: 'enabled'; kind: PageKind }
  | { status: 'inactive'; kind: PageKind };

const PLAY_COMPUTER = /^\/play\/computer(\/|$)/;
/** A game against a bot, opened from the archive or after it ended. */
const SAVED_COMPUTER_GAME = /^\/game\/computer\/[^/]+/;

export function classifyPath(pathname: string): PageKind {
  const p = pathname.toLowerCase().replace(/\/+$/, '');
  if (PLAY_COMPUTER.test(p) || SAVED_COMPUTER_GAME.test(p)) return 'game';
  if (/^\/analysis(\/|$)/.test(p)) return 'analysis';
  if (/^\/game\/review(\/|$)/.test(p)) return 'review';
  // Live, daily and normal online games, in progress or finished.
  if (/^\/play\/online(\/|$)/.test(p)) return 'game';
  if (/^\/(live|daily|game|variants|game-[^/]+)(\/|$)/.test(p)) return 'game';
  return 'none';
}

/** True when the page shows clear signs that the game has finished. */
export function isGameOver(doc: ParentNode): boolean {
  if (queryFirst(doc, SELECTORS.gameOverSignals)) return true;
  return hasGameResult(doc);
}

/** True when the move list ends with a result, the most reliable game-over signal. */
export function hasGameResult(doc: ParentNode): boolean {
  const result = queryFirst(doc, SELECTORS.resultText);
  return !!result && /^(1-0|0-1|1\/2-1\/2|½-½)$/.test((result.textContent ?? '').trim());
}

/**
 * Enable supported bot and normal games, plus analysis and review.
 */
export function resolveScope(pathname: string, doc: ParentNode): Scope {
  const kind = classifyPath(pathname);
  switch (kind) {
    case 'game':
      return { status: 'enabled', kind };
    case 'analysis':
    case 'review':
      return { status: 'enabled', kind };
    case 'archived':
      return hasGameResult(doc) ? { status: 'enabled', kind } : { status: 'inactive', kind };
    default:
      return { status: 'inactive', kind };
  }
}

/** Whether the current supported game URL can represent a game in progress. */
export function isLiveGamePath(pathname: string): boolean {
  const p = pathname.toLowerCase().replace(/\/+$/, '');
  return PLAY_COMPUTER.test(p) ||
    /^\/play\/online(\/|$)/.test(p) ||
    /^\/live(\/|$)/.test(p) ||
    /^\/daily(\/|$)/.test(p) ||
    /^\/game\/(live|daily|\d+)(\/|$)/.test(p) ||
    /^\/game-[^/]+(\/|$)/.test(p) ||
    /^\/variants\/[^/]+\/game(\/|$)/.test(p);
}
