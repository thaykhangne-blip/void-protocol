import {paintSprite} from '../../spriteCache.js';

// A pulse can mark a whole wave. Cache the ten possible labels for normal
// enemies and bosses so no text or shadow filters run in the combat loop.
const width = 96, height = 36, scale = 2;

function paintLabels(doc) {
  const sheet = doc.createElement('canvas');
  sheet.width = 10 * width * scale;
  sheet.height = 2 * height * scale;
  paintSprite(sheet, g => {
    g.save();
    g.scale(scale, scale);
    g.textAlign = 'center';
    g.fillStyle = '#fff7cf';
    g.shadowColor = '#fff0a6';
    for (let row = 0; row < 2; row++) {
      g.font = 'bold ' + (row ? 10 : 8) + 'px monospace';
      g.shadowBlur = (row ? 8 : 6) * scale;
      for (let i = 0; i < 10; i++) {
        g.fillText('◉ REND ' + (i + 1) + '/10', width * (i + .5), row * height + 21);
      }
    }
    g.restore();
  });
  return sheet;
}

export function createRendLabels(doc) {
  // Most flights never inflict Rend. Avoid a 1920 by 144 text sheet until
  // an enemy actually needs the first mark.
  let sheet;
  return (g, target, boss = false) => {
    const stacks = target.aetherRendStacks;
    if (!(stacks > 0)) return;
    sheet ??= paintLabels(doc);
    const column = Math.min(10, Math.ceil(stacks)) - 1;
    const x = Math.round(target.x - width / 2);
    const y = Math.round(target.y - target.r - (boss ? 53 : 25) - 21);
    g.drawImage(sheet, column * width * scale, boss ? height * scale : 0,
      width * scale, height * scale, x, y, width, height);
  };
}
