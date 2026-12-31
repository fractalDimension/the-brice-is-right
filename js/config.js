// Everything that is easy to personalise lives here.
const CONFIG = {
  company: 'Definitely Level Properties Inc.',
  message: "Hey, proud of you, dude. Looks like you didn't waste all that time after all getting a degree.",
  from: 'Michael',
  dev: false, // set to true to get the Dev switch on the home screen back (jump to any mini game); Level Select is separate
  // Crumbling Castle, unaltered. Each drive starts at a different point (seconds).
  // Streamed from the Internet Archive; the second entry is a copy beside the game, tried only if the first fails.
  song: {
    files: ['https://archive.org/download/polygondwanaland/King%20Gizzard%20%26%20The%20Lizard%20Wizard%20-%20Polygondwanaland%20-%2001%20Crumbling%20Castle.mp3', 'audio/crumbling-castle.mp3'],
    starts: { la: 0, guard: 215, sd: 430 },
    cue: { 'map-la': 'la', inspect: 'guard', 'map-sd': 'sd' }, // scenes that quietly load the next drive's part
  },
};
// How everyone looks. Only the father-in-law's look came from Michael; the rest are easy to change.
const BRICE = { skin: '#f3c3a0', hair: '#46332a', style: 'fade', stache: '#a87b4a', eyes: '#7fa3ad', shirt: '#4aa3df', tie: '#ff5a4e', pants: '#34406b' };
const CAR = '#fbfaf8'; // Brice's SUV, white
// size: height. at: where they stand in the group, across and how far back.
const FAMILY = [
  { who: 'father-in-law', size: .84, at: [36, 0], skin: '#e8b48a', hair: '#66564f', style: 'short', stache: '#8b7568', glasses: 1, shirt: '#4fae6a', pants: '#6b4a34' },
  { who: 'his wife', size: .92, at: [88, 24], skin: '#ecbd96', hair: '#94735a', style: 'bun', shirt: '#b567c9', pants: '#5b3f77' },
  { who: 'brother-in-law', size: 1, at: [143, 46], skin: '#e0aa80', hair: '#2f2530', style: 'short', shirt: '#ff8a3c', pants: '#34406b' },
  { who: 'other brother-in-law', size: 1, at: [260, 46], skin: '#e8b48a', hair: '#6b4630', style: 'short', beard: '#7d5439', shirt: '#2f9aa8', pants: '#34406b' },
  { who: 'his wife', size: .94, at: [320, 24], skin: '#f0c4a0', hair: '#5a3524', style: 'long', shirt: '#ff7fa5', pants: '#2f7f8f' },
  { who: 'older girl', size: .7, at: [287, 0], skin: '#f0c4a0', hair: '#7a4a2e', style: 'pigtails', bow: '#ff5a4e', shirt: '#ffd23f', pants: '#b567c9' },
  { who: 'younger girl', size: .6, at: [362, 0], skin: '#ecbd96', hair: '#5a3524', style: 'pigtails', bow: '#4aa3df', shirt: '#a7e08a', pants: '#ff8a3c' },
];
const TOW_DRIVER = { skin: '#dba379', hair: '#8b8590', style: 'bald', shirt: '#4fae6a', pants: '#6b4a34', beard: '#a9a3ae' };
