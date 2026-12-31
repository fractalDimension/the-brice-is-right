// Everything that is easy to personalise lives here.
const CONFIG = {
  company: 'Definitely Level Properties Inc.',
  message: "Hey, proud of you, dude. Looks like you didn't waste all that time after all getting a degree.",
  from: 'Michael',
  // Crumbling Castle, unaltered. Each drive starts at a different point (seconds).
  // Streamed from the Internet Archive; the second entry is a copy beside the game, tried only if the first fails.
  song: {
    files: ['https://archive.org/download/polygondwanaland/King%20Gizzard%20%26%20The%20Lizard%20Wizard%20-%20Polygondwanaland%20-%2001%20Crumbling%20Castle.mp3', 'audio/crumbling-castle.mp3'],
    starts: { la: 0, guard: 215, sd: 430 },
    cue: { 'map-la': 'la', inspect: 'guard', 'map-sd': 'sd' }, // scenes that quietly load the next drive's part
  },
};
// How everyone looks. The family are still placeholders.
const BRICE = { skin: '#f3c3a0', hair: '#46332a', style: 'fade', stache: '#a87b4a', eyes: '#7fa3ad', shirt: '#4aa3df', tie: '#ff5a4e', pants: '#34406b' };
const FAMILY = [
  { skin: '#e8b48a', hair: '#d9d3dd', style: 'bun', shirt: '#b567c9', pants: '#5b3f77', glasses: 1 },
  { skin: '#dba379', hair: '#8b8590', style: 'bald', shirt: '#4fae6a', pants: '#6b4a34', beard: '#a9a3ae' },
  { skin: '#e8b48a', hair: '#5a3524', style: 'long', shirt: '#ff8a3c', pants: '#34406b' },
  { skin: '#e0aa80', hair: '#3b2720', style: 'curly', shirt: '#ffd23f', pants: '#2f7f8f' },
];
