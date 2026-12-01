// M2 Learning Hub layout (pure data, shared by the hub page and the server). Same shape as DENAI level data
// (WORLD.floor, SURFACES with kind 'solid' / 'oneWay'), so the server validates movement against it with the existing
// N1 map adapter (movement.js mapFromDenaiLevel). Grid 54 px (18 px Kenney tile drawn x3), like DENAI.
// Deliberately minimal: one floor, two low decks (81 px, below the 96.6 px jump apex), two entrances.
export const WORLD = { width: 1620, height: 702, floor: 648, gravity: 1400 };
export const SPAWN = { 1: { x: 108, y: 648 }, 2: { x: 162, y: 648 } };
export const SURFACES = [
  { id: 'hub-floor', x: 0, y: 648, width: 1620, kind: 'solid' },
  { id: 'hub-deck-left', x: 324, y: 567, width: 162, kind: 'oneWay' },
  { id: 'hub-deck-right', x: 1350, y: 567, width: 162, kind: 'oneWay' },
];
// Entrances to the co-op levels (target = the room level id). M3A opened 2-2; M3B opened 1-2.
// Entering needs BOTH players at the door (owner decision for M3A; checked by the server on TRANSITION).
export const DOORS = [
  { id: 'door-1-2', level: '1-2', name: 'Jambatan Berkembar', x: 702, feet: 648, locked: false, target: 'w1-l2-coop' },
  { id: 'door-2-2', level: '2-2', name: 'Lembah Puncak', x: 1080, feet: 648, locked: false, target: 'w2-coop' },
];
export const DOOR_REACH = 54;   // |player.x - door.x| for the "press E" prompt
export const doorLabel = (d) => `Level ${d.level}: ${d.name}`;
