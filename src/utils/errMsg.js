// thunks reject with a plain message string; this also copes with { message } objects
export const errMsg = (e, fallback = 'Something went wrong') =>
  typeof e === 'string' ? e : e?.message || fallback;

export const ROLE_LABEL = { team: 'Captain', organizer: 'Organizer', player: 'Player' };
export const TYPE_LABEL = { batter: 'Batter', bowler: 'Bowler', all_rounder: 'All-rounder', wicket_keeper: 'Wicket-keeper' };