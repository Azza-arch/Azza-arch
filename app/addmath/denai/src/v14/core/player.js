import {MOTION} from '../level.js';
import {soloCharacter} from './characters.js';
export function createPlayer(scene,{SPAWN,BASE_SCALE,reducedMotion,controls}) {
    // A separate rectangular body means animation transparency never changes collisions.
    scene.player = scene.add.rectangle(SPAWN.x, SPAWN.feet - MOTION.bodyHeight/2, MOTION.bodyWidth, MOTION.bodyHeight, 0xffffff, 0);
    scene.physics.add.existing(scene.player);
    scene.player.body.setSize(MOTION.bodyWidth, MOTION.bodyHeight).setMaxVelocity(MOTION.speed, 850).setCollideWorldBounds(true);
    scene.events.on('postupdate',()=>{if(scene.player&&!scene.celebration&&scene.mode!=='complete')scene.syncVisual();});
    const CH=soloCharacter(); // Chill Boy until a new character is ready (core/characters.js)
    const idle0=CH.key('idle',0);
    scene.visual = scene.add.sprite(SPAWN.x, SPAWN.feet, idle0).setOrigin(...CH.origin).setScale(BASE_SCALE).setDepth(20);
    for (const key of ['idle','run','jump','fall']) {
      const count=CH.frames[key],fps=CH.fps[key];
      if (!scene.anims.exists(key)) scene.anims.create({ key, frames:Array.from({length:count},(_,i)=>({key:CH.key(key,i)})), frameRate:fps, repeat:-1 });
    }
    if(reducedMotion) scene.visual.setTexture(idle0);
    else scene.visual.play('idle');
    scene.physics.add.collider(scene.player, scene.solids, undefined, (_player, platform) => {
      if (scene.climbing && platform.getData('oneWay')) return false;
      // Decks are one-way. Solid street geometry is never bypassed.
      if (platform.getData('oneWay')) return scene.player.body.velocity.y >= 0 && scene.player.body.prev.y + MOTION.bodyHeight <= platform.body.top + 8;
      return true;
    });
    // V9 Phase 1: a real solid collider between the player and the crate —
    // without this the two dynamic bodies simply pass through each other
    // (no amount of touching.left/right logic in update() means anything
    // without the collider that actually sets those flags). This is what
    // makes pushing reliable regardless of approach speed: Arcade resolves
    // the overlap every physics step, so the crate can never be walked
    // through, only pushed.
    if (scene.crate) scene.physics.add.collider(scene.player, scene.crate);
    scene.keys = scene.input.keyboard.addKeys({left:'LEFT',right:'RIGHT',up:'UP',down:'DOWN',a:'A',d:'D',w:'W',s:'S',jump:'SPACE',interact:'E',restart:'R',resetCrate:'C'});
    // Latch even a very short tap between render frames; held keys do not auto-jump.
    for(const action of ['jump','interact','restart','resetCrate']) scene.keys[action].on('down',()=>{
      if(scene.mode==='playing') controls[action]=true;
    });
    scene.input.keyboard.removeCapture(['W','A','S','D','E','R','C','ESC']);

}
