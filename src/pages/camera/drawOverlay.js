// // Draws one broadcast frame: camera picture + score bar. The canvas is what gets streamed later.
// export const WIDTH = 1280;
// export const HEIGHT = 720;

// const FONT = '"Geist Variable", system-ui, sans-serif';
// const INK = '#0d0b1c';
// const PURPLE = '#7c5cfc';
// const ORANGE = '#f5a623';

// function box(ctx, x, y, w, h, color) {
//     ctx.fillStyle = color;
//     ctx.fillRect(x, y, w, h);
// }

// function text(ctx, value, x, y, { size = 24, weight = 500, color = '#fff', align = 'left', max } = {}) {
//     ctx.font = `${weight} ${size}px ${FONT}`;
//     ctx.fillStyle = color;
//     ctx.textAlign = align;
//     ctx.textBaseline = 'middle';
//     ctx.fillText(String(value), x, y, max);
// }

// // fill the whole canvas without stretching the camera picture (edges are cropped if needed)
// function drawVideo(ctx, video) {
//     const { videoWidth: vw, videoHeight: vh } = video;
//     if (!vw || !vh) return box(ctx, 0, 0, WIDTH, HEIGHT, '#000');
//     const scale = Math.max(WIDTH / vw, HEIGHT / vh);
//     ctx.drawImage(video, (WIDTH - vw * scale) / 2, (HEIGHT - vh * scale) / 2, vw * scale, vh * scale);
// }

// function drawBalls(ctx, balls, right, y) {
//     const colors = { wicket: '#ef4444', six: PURPLE, four: '#3b82f6', extra: ORANGE };
//     let x = right;
//     [...balls].reverse().forEach((b) => {
//         ctx.beginPath();
//         ctx.arc(x - 18, y, 18, 0, Math.PI * 2);
//         ctx.fillStyle = colors[b.kind] || '#3a3752';
//         ctx.fill();
//         text(ctx, b.text, x - 18, y + 1, { size: 16, weight: 700, align: 'center', max: 32 });
//         x -= 44;
//     });
// }

// export function drawFrame(ctx, video, live) {
//     drawVideo(ctx, video);
//     if (!live?.match) return;

//     const { match, innings = [], current } = live;
//     const title = [match.tournament, match.matchNumber && `Match ${match.matchNumber}`].filter(Boolean).join(', ');
//     if (title) {
//         ctx.font = `600 22px ${FONT}`;
//         box(ctx, 32, 28, Math.min(ctx.measureText(title).width + 32, 700), 40, 'rgba(13,11,28,0.8)');
//         text(ctx, title, 48, 49, { size: 22, weight: 600, max: 668 });
//     }

//     const x = 32, y = 588, w = WIDTH - 64;
//     const inn = innings[innings.length - 1];

//     if (!inn) {
//         box(ctx, x, y + 40, w, 68, INK);
//         text(ctx, `${match.teamA?.name} vs ${match.teamB?.name}`, x + 24, y + 75, { size: 32, weight: 700, max: 620 });
//         text(ctx, match.tossText || 'Match starts soon', x + w - 24, y + 75, { size: 22, color: ORANGE, align: 'right', max: 520 });
//         return;
//     }

//     // left: batting team and score
//     box(ctx, x, y, 430, 108, PURPLE);
//     text(ctx, inn.battingTeam?.name, x + 20, y + 28, { size: 26, weight: 600, max: 390 });
//     text(ctx, `${inn.runs}/${inn.wickets}`, x + 20, y + 76, { size: 48, weight: 800 });
//     text(ctx, `${inn.overs} / ${match.overs} ov`, x + 410, y + 78, { size: 24, align: 'right' });

//     // middle: batters and bowler
//     box(ctx, x + 430, y, w - 430, 108, INK);
//     const batters = (inn.batting || []).filter((b) => b.atCrease);
//     batters.forEach((b, i) => {
//         const by = y + 30 + i * 42;
//         if (b.onStrike) box(ctx, x + 448, by - 14, 6, 28, ORANGE);
//         text(ctx, b.name, x + 466, by, { size: 24, weight: b.onStrike ? 700 : 500, max: 240 });
//         text(ctx, `${b.runs} (${b.balls})`, x + 830, by, { size: 24, weight: 700, align: 'right' });
//     });

//     const bowler = (inn.bowling || []).find((b) => b.isCurrent);
//     if (bowler) {
//         text(ctx, bowler.name, x + 870, y + 30, { size: 24, max: 210 });
//         text(ctx, `${bowler.wickets}/${bowler.runs} (${bowler.overs})`, x + w - 20, y + 30, { size: 24, weight: 700, align: 'right' });
//     }
//     drawBalls(ctx, current?.lastBalls || [], x + w - 20, y + 76);

//     // strip above the bar: result, chase or run rate
//     let note = `Run rate ${inn.crr}`;
//     if (match.status === 'completed') note = [match.result?.summary, match.result?.margin].filter(Boolean).join(' ');
//     else if (match.status === 'innings_break') note = `Innings break. Target ${inn.runs + 1}`;
//     else if (current?.chase) note = `Need ${current.chase.runsNeeded} from ${current.chase.ballsLeft} balls`;
//     box(ctx, x, y - 40, 430, 40, ORANGE);
//     text(ctx, note, x + 20, y - 19, { size: 22, weight: 700, color: INK, max: 390 });
// }


// Draws one broadcast frame: camera picture + score bar. The canvas is what gets streamed later.
// import { EFFECT_MS } from './effects';
export const EFFECT_MS = 3500;

export const WIDTH = 1280;
export const HEIGHT = 720;

const FONT = '"Geist Variable", system-ui, sans-serif';
const INK = '#0d0b1c';
const PURPLE = '#7c5cfc';
const ORANGE = '#f5a623';

function box(ctx, x, y, w, h, color) {
    ctx.fillStyle = color;
    ctx.fillRect(x, y, w, h);
}

function text(ctx, value, x, y, { size = 24, weight = 500, color = '#fff', align = 'left', max } = {}) {
    ctx.font = `${weight} ${size}px ${FONT}`;
    ctx.fillStyle = color;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(String(value), x, y, max);
}

// fill the whole canvas without stretching the camera picture (edges are cropped if needed)
function drawVideo(ctx, video) {
    const { videoWidth: vw, videoHeight: vh } = video;
    if (!vw || !vh) return box(ctx, 0, 0, WIDTH, HEIGHT, '#000');
    const scale = Math.max(WIDTH / vw, HEIGHT / vh);
    ctx.drawImage(video, (WIDTH - vw * scale) / 2, (HEIGHT - vh * scale) / 2, vw * scale, vh * scale);
}

// the current over: one circle per ball, hollow dots for the legal balls still to come
function drawOver(ctx, balls, right, y) {
    const colors = { wicket: '#ef4444', six: PURPLE, four: '#3b82f6', extra: ORANGE };
    const left = Math.max(0, 6 - balls.filter((b) => b.legal).length);
    const slots = [...balls, ...Array(left).fill(null)];
    const gap = Math.min(44, 320 / slots.length); // wides and no-balls make the over longer
    const r = gap * 0.41;
    slots.forEach((b, i) => {
        const cx = right - (slots.length - i - 0.5) * gap;
        ctx.beginPath();
        ctx.arc(cx, y, r, 0, Math.PI * 2);
        if (!b) {
            ctx.strokeStyle = '#6f6f8c';
            ctx.lineWidth = 2;
            ctx.stroke();
            return;
        }
        ctx.fillStyle = colors[b.kind] || '#3a3752';
        ctx.fill();
        text(ctx, b.text, cx, y + 1, { size: Math.round(r * 0.9), weight: 700, align: 'center', max: r * 1.8 });
    });
}

// banner that slides in, stays, and slides out
function drawEffect(ctx, effect, age) {
    if (!effect || age > EFFECT_MS) return;
    const slide = Math.min(1, age / 250, (EFFECT_MS - age) / 250);
    const x = (slide - 1) * WIDTH;
    const color = { four: '#3b82f6', six: PURPLE, wicket: '#ef4444' }[effect.kind];
    box(ctx, x, 270, WIDTH, 150, color);
    box(ctx, x, 420, WIDTH, 8, ORANGE);
    text(ctx, effect.title, x + WIDTH / 2, 330, { size: 92, weight: 900, align: 'center' });
    text(ctx, effect.detail, x + WIDTH / 2, 394, { size: 28, weight: 600, align: 'center', max: 1100 });
}

export function drawFrame(ctx, video, live, effect, age) {
    drawVideo(ctx, video);
    if (!live?.match) return;
    drawScore(ctx, live);
    drawEffect(ctx, effect, age);
}

function drawScore(ctx, live) {

    const { match, innings = [], current } = live;
    const title = [match.tournament, match.matchNumber && `Match ${match.matchNumber}`].filter(Boolean).join(', ');
    if (title) {
        ctx.font = `600 22px ${FONT}`;
        box(ctx, 32, 28, Math.min(ctx.measureText(title).width + 32, 700), 40, 'rgba(13,11,28,0.8)');
        text(ctx, title, 48, 49, { size: 22, weight: 600, max: 668 });
    }

    const x = 32, y = 588, w = WIDTH - 64;
    const inn = innings[innings.length - 1];

    if (!inn) {
        box(ctx, x, y + 40, w, 68, INK);
        text(ctx, `${match.teamA?.name} vs ${match.teamB?.name}`, x + 24, y + 75, { size: 32, weight: 700, max: 620 });
        text(ctx, match.tossText || 'Match starts soon', x + w - 24, y + 75, { size: 22, color: ORANGE, align: 'right', max: 520 });
        return;
    }

    // left: batting team and score
    box(ctx, x, y, 430, 108, PURPLE);
    text(ctx, inn.battingTeam?.name, x + 20, y + 28, { size: 26, weight: 600, max: 390 });
    text(ctx, `${inn.runs}/${inn.wickets}`, x + 20, y + 76, { size: 48, weight: 800 });
    text(ctx, `${inn.overs} / ${match.overs} ov`, x + 410, y + 78, { size: 24, align: 'right' });

    // middle: batters and bowler
    box(ctx, x + 430, y, w - 430, 108, INK);
    const batters = (inn.batting || []).filter((b) => b.atCrease);
    batters.forEach((b, i) => {
        const by = y + 30 + i * 42;
        if (b.onStrike) box(ctx, x + 448, by - 14, 6, 28, ORANGE);
        text(ctx, b.name, x + 466, by, { size: 24, weight: b.onStrike ? 700 : 500, max: 240 });
        text(ctx, `${b.runs} (${b.balls})`, x + 830, by, { size: 24, weight: 700, align: 'right' });
    });

    const bowler = (inn.bowling || []).find((b) => b.isCurrent);
    if (bowler) {
        text(ctx, bowler.name, x + 870, y + 30, { size: 24, max: 210 });
        text(ctx, `${bowler.wickets}/${bowler.runs} (${bowler.overs})`, x + w - 20, y + 30, { size: 24, weight: 700, align: 'right' });
    }
    drawOver(ctx, inn.thisOver || [], x + w - 20, y + 76);

    // strip above the bar: result, chase or run rate
    let note = `Run rate ${inn.crr}`;
    if (match.status === 'completed') note = [match.result?.summary, match.result?.margin].filter(Boolean).join(' ');
    else if (match.status === 'innings_break') note = `Innings break. Target ${inn.runs + 1}`;
    else if (current?.chase) note = `Need ${current.chase.runsNeeded} from ${current.chase.ballsLeft} balls`;
    box(ctx, x, y - 40, 430, 40, ORANGE);
    text(ctx, note, x + 20, y - 19, { size: 22, weight: 700, color: INK, max: 390 });
}
