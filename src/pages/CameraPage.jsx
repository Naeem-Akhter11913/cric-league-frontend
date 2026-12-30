// Spots a new FOUR / SIX / WICKET in the live data, so the overlay can animate it.
export const EFFECT_MS = 3500;
const TITLES = { four: 'FOUR', six: 'SIX', wicket: 'WICKET' };

export function findEffect(previousCount, live) {
    const balls = (live.commentary || []).filter((c) => c.ball !== undefined);
    const added = balls.length - previousCount;
    const last = balls[balls.length - 1];
    // nothing on first load, after an undo, or when catching up after a long disconnect
    const fresh = previousCount !== null && added > 0 && added <= 2 && TITLES[last.kind];
    return {
        count: balls.length,
        effect: fresh
            ? { kind: last.kind, title: TITLES[last.kind], detail: (last.kind === 'wicket' && last.sub) || last.batter }
            : null,
    };
}
