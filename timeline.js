const START_DATE = '2025-04-20';
const ENGAGEMENT_DATE = '2025-11-29';
const WEDDING_DATE = '2026-11-06';
const DAY = 864e5;

export const START = new Date(`${START_DATE}T18:30:00`);
export const WEDDING = new Date(`${WEDDING_DATE}T00:00:00`);
export const timelineDate = date => new Date(`${date}T12:00:00`);

const milestones = [
  { id: 'marco-namoro', date: START_DATE, title: 'Começou o nosso namoro', text: 'O primeiro dia de tudo.' },
  { id: 'marco-noivado', date: ENGAGEMENT_DATE, title: 'O nosso noivado', text: '' },
  { id: 'marco-casamento', date: WEDDING_DATE, title: 'O nosso casamento', text: 'O começo da nossa família.' }
];

export function getTimeline(events = [], now = new Date()) {
  const today = {
    id: 'marco-hoje',
    date: [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-'),
    title: Math.floor((now - START) / DAY) + ' dias juntos',
    text: 'E cada um valeu a pena.'
  };
  const usedIds = new Set();
  const entries = [...milestones, today].map(milestone => {
    const isToday = milestone === today;
    let saved = events.find(event => event.id === milestone.id);
    if (!saved && milestone.id === 'marco-noivado') {
      saved = events.find(event => event.milestone === milestone.id)
        || events.find(event => event.date === ENGAGEMENT_DATE && /\bnoivado\b/i.test(event.title));
    }
    const id = saved?.id ?? milestone.id;
    usedIds.add(id);
    return {
      id,
      date: (isToday ? today.date : saved?.date) || milestone.date,
      title: saved?.title || milestone.title,
      text: saved?.text ?? milestone.text,
      isToday,
      automaticTitle: isToday ? today.title : undefined,
      isBuiltIn: id === milestone.id,
      milestone: milestone.id
    };
  });
  entries.push(...events.filter(event => !usedIds.has(event.id) && event.date && event.title));
  return entries.sort((a, b) => {
    const timestamp = event => event.isToday ? +now : +timelineDate(event.date);
    return timestamp(a) - timestamp(b);
  });
}
