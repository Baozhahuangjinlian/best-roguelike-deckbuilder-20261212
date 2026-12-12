// The orchard map: 15 rows of branching rooms ending at the Heart Tree.
// Battle, elite, rest, shop and event rooms; the road ahead is always shown.
export const NODE_ART = { battle: '⚔️', elite: '👹', rest: '🔥', shop: '🛒', event: '❓', boss: '🌳', start: '🌱' };
export const NODE_NAME = { battle: 'Battle', elite: 'Elite', rest: 'Rest', shop: 'Shop', event: 'Event', boss: 'HEART TREE', start: 'Gate' };
export function buildMap(rng) {
  const rows = [];
  const width = 4;
  for (let r = 0; r < 15; r++) {
    const row = [];
    for (let c = 0; c < width; c++) {
      let kind = 'battle';
      if (r === 14) kind = c === 1 ? 'boss' : 'none';
      else if (r === 13) kind = 'rest';
      else if (r === 0) kind = 'battle';
      else {
        const roll = rng.next();
        kind = roll < 0.52 ? 'battle' : roll < 0.66 ? 'event' : roll < 0.78 ? 'elite' : roll < 0.90 ? 'rest' : 'shop';
        if (r < 4 && kind === 'elite') kind = 'battle';
      }
      row.push({ row: r, col: c, kind, x: c, visited: false, next: [] });
    }
    rows.push(row);
  }
  for (let r = 0; r < 14; r++) {
    for (const node of rows[r]) {
      if (node.kind === 'none') continue;
      const targets = r === 13 ? [rows[14][1]] :
        rows[r + 1].filter((n) => n.kind !== 'none' && Math.abs(n.col - node.col) <= 1);
      node.next = rng.shuffle(targets).slice(0, rng.int(1, Math.min(2, targets.length)));
      if (!node.next.length && targets.length) node.next = [targets[0]];
    }
    // guarantee every next-row node is reachable from somewhere
    for (const n of rows[r + 1]) {
      if (n.kind === 'none') continue;
      if (!rows[r].some((p) => p.next.includes(n))) {
        const parent = rows[r].filter((p) => p.kind !== 'none')
          .sort((a, b) => Math.abs(a.col - n.col) - Math.abs(b.col - n.col))[0];
        if (parent) parent.next.push(n);
      }
    }
  }
  return rows;
}
export function reachableFrom(map, current) {
  if (!current) return map[0].filter((n) => n.kind !== 'none');
  return current.next;
}
