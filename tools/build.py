"""Builds dist/frontend.js: shrinks the pet PNGs to small WebPs and inlines them (plus the sounds) into the script."""
import base64, io, json, pathlib, sys
from PIL import Image

root = pathlib.Path(__file__).resolve().parent.parent
assets = pathlib.Path(sys.argv[1])
SKINS = [('classic','Samoyed','puppy'),('blackcat','Black Cat','blackcat'),('poodle','Brown Poodle','poodle'),
         ('redfox','Red Fox','redfox'),('whitefox','White Fox','whitefox'),('kitsune','Kitsune Fox','kitsune'),
         ('hamster','Hamster','hamster'),('redpanda','Red Panda','redpanda'),('tiger','Orange Tiger','tiger'),
         ('snake','Reticulated Python','python'),('shark','Blue Shark','shark')]
SOUNDS = [('sound-mechanical-keyboard-1','Mechanical Keyboard 1','mechanical-keyboard-1.mp3'),
          ('sound-mechanical-keyboard-3','Mechanical Keyboard 2','mechanical-keyboard-3.mp3'),
          ('sound-smartphone','Smartphone','smartphone.mp3')]
MAXW = 240
def webp(path):
    im = Image.open(path).convert('RGBA')
    if im.width > MAXW: im = im.resize((MAXW, round(im.height * MAXW / im.width)), Image.LANCZOS)
    buf = io.BytesIO(); im.save(buf, 'WEBP', quality=88, method=6)
    return 'data:image/webp;base64,' + base64.b64encode(buf.getvalue()).decode()
skins = [{'id': i, 'label': l, 'frames': [webp(assets / f'{p}-{pose}.png') for pose in ('idle','left','right')]} for i, l, p in SKINS]
sounds = [{'id': i, 'name': n, 'src': 'data:audio/mpeg;base64,' + base64.b64encode((assets/'sounds'/f).read_bytes()).decode()} for i, n, f in SOUNDS]
tpl = (root/'src'/'frontend.template.js').read_text()
out = tpl.replace('__SKINS__', json.dumps(skins)).replace('__SOUNDS__', json.dumps(sounds))
(root/'dist'/'frontend.js').write_text(out)
print('dist/frontend.js', round(len(out)/1024), 'KB')
