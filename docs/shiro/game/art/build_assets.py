# すべての絵を assets/ に書き出す。 python3 build_assets.py
import json, os
from PIL import Image
from px import sheet
from characters import girl, guard, bird, lantern
import tiles as tl
import combat_art as ca

OUT = os.path.join(os.path.dirname(__file__), '..', 'assets')
os.makedirs(OUT, exist_ok=True)
flip = lambda im: im.transpose(Image.FLIP_LEFT_RIGHT)

# 少女：行 = 下, 上, 右, 左 / 列 = 立ち, 一歩, 二歩
g = []
for d in ('down', 'up', 'right'):
    g += [girl(d, s) for s in range(3)]
g += [flip(girl('right', s)) for s in range(3)]
sheet(g, 3).save(f'{OUT}/girl.png')

# 番兵：行 = 下, 上, 右, 左 / 列 = 立ち, 一歩, 二歩, 停止
n = []
for d in ('down', 'up', 'right'):
    n += [guard(d, s) for s in range(3)] + [guard(d, 0, True)]
n += [flip(guard('right', s)) for s in range(3)] + [flip(guard('right', 0, True))]
sheet(n, 4).save(f'{OUT}/guard.png')

sheet([bird(k) for k in ('sit', 'up', 'down', 'broken')], 4).save(f'{OUT}/bird.png')
lantern().save(f'{OUT}/lantern.png')

# タイル
fl = [tl.floor(s) for s in range(6)]
W = [tl.wall(s) for s in range(4)]
named = {}
order = []
def add(name, im): named[name] = len(order); order.append(im)
for k in range(6): add(f'floor{k}', fl[k])
for k in range(4): add(f'wall{k}', W[k])
add('cap', tl.cap(1)); add('capEdge', tl.cap(2, True))
add('moss', tl.deco(W[1], 'moss', 3)); add('window', tl.deco(W[2], 'window')); add('banner', tl.deco(W[3], 'banner'))
add('tally', tl.deco(W[0], 'tally')); add('sconce', tl.deco(W[1], 'sconce'))
add('lever_up', tl.deco(W[2], 'lever_up')); add('lever_down', tl.deco(W[2], 'lever_down'))
add('weight_up', tl.deco(W[0], 'weight_up')); add('weight_down', tl.deco(W[0], 'weight_down'))
add('hook_key', tl.deco(W[3], 'hook_key')); add('hook', tl.deco(W[3], 'hook'))
add('straw', tl.straw(fl[0], 7)); add('strawEdge', tl.straw(fl[1], 8, False))
add('puddle', tl.puddle(fl[2])); add('drain', tl.drain(fl[3]))
add('bars', tl.bars(fl[4], 'plain')); add('gate_closed', tl.bars(fl[4], 'gate_closed')); add('gate_open', tl.bars(fl[4], 'gate_open'))
add('door', tl.door()); add('door_open', tl.door(True))
add('rack', ca.rack(W[1], True)); add('rack_empty', ca.rack(W[1], False))
add('sidedoor', ca.sidedoor(fl[5])); add('sidedoor_open', ca.sidedoor(fl[5], True))
sheet(order, 8).save(f'{OUT}/tiles.png')

props = ['barrel', 'crate', 'tray', 'gear']
sheet([tl.prop(k) for k in props], 4).save(f'{OUT}/props.png')
sheet([tl.icon(k) for k in ('gear', 'key')], 2).save(f'{OUT}/icons.png')

# 戦闘
wg = []
for d in ('down', 'up', 'right'):
    wg += [ca.war_guard(d, s) for s in range(3)] + [ca.war_guard(d, 0, True)]
wg += [flip(ca.war_guard('right', s)) for s in range(3)] + [flip(ca.war_guard('right', 0, True))]
sheet(wg, 4).save(f'{OUT}/warguard.png')
sheet([ca.rat(0), ca.rat(1), ca.rat(0, True)], 3).save(f'{OUT}/rat.png')
sheet([ca.rat_machine(0), ca.rat_machine(1), ca.rat_machine(0, True)], 3).save(f'{OUT}/ratmachine.png')
sheet([ca.boss('idle'), ca.boss('walk', 1), ca.boss('walk', 2), ca.boss('windup'), ca.boss('slam'), ca.boss('kneel')], 6).save(f'{OUT}/boss.png')
ca.wrench().save(f'{OUT}/wrench.png'); ca.crossbow().save(f'{OUT}/crossbow.png')
ICONS2 = ['wrench', 'crossbow', 'frame', 'spring', 'windkey', 'bolt', 'lamp_on', 'lamp_off', 'gear', 'oldlamp', 'spring2', 'tin', 'ratchet', 'quiver', 'bread', 'arrow', 'wood', 'nail', 'goldgear', 'core', 'hbolt', 'cbolt', 'twrench', 'heart', 'magnet', 'fire', 'homing', 'pierce', 'powder', 'can', 'bomb', 'bigbomb', 'steam']
sheet([ca.icon(k) for k in ICONS2], 8).save(f'{OUT}/icons2.png')
sheet([ca.workbench(), ca.winch(False), ca.winch(True), ca.keg()], 4).save(f'{OUT}/props2.png')
sheet([ca.pump_turret(0), ca.pump_turret(1), ca.pump_turret(0, True)], 3).save(f'{OUT}/pump.png')
ca.pillar().save(f'{OUT}/pillar.png')
atlas = {'tiles': named, 'props': props, 'icons': ['gear', 'key'], 'icons2': ICONS2}
open(os.path.join(OUT, '..', 'js', 'atlas.js'), 'w').write('// build_assets.py が書き出す。手で編集しない\nconst ATLAS = ' + json.dumps(atlas) + ';\n')
print('tiles', len(order))
