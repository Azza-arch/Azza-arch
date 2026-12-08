// Ported from zip src/systems/fx.js (unchanged logic).
// Smaller copies of the 512 px Kenney particles are baked at runtime by halving step by step (one 512->64 draw would alias).
export const FX = {
  bake(scene, srcKey, size, dispose = false) {
    const dstKey = `${srcKey}_${size}`;
    if (scene.textures.exists(dstKey)) return dstKey;
    let cur = scene.textures.get(srcKey).getSourceImage();
    let w = cur.width;
    while (w > size) {
      const next = Math.max(size, Math.floor(w / 2));
      const c = document.createElement('canvas');
      c.width = c.height = next;
      const ctx = c.getContext('2d');
      ctx.imageSmoothingEnabled = true;
      ctx.imageSmoothingQuality = 'high';
      ctx.drawImage(cur, 0, 0, next, next);
      cur = c; w = next;
    }
    scene.textures.addCanvas(dstKey, cur);
    if (dispose) scene.textures.remove(srcKey);
    return dstKey;
  }
};
