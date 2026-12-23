"""Pack src/ into the single self-contained index.html."""
import base64, pathlib
src = pathlib.Path(__file__).parent / 'src'
html = (src / 'index.src.html').read_text(encoding='utf-8')
for f in ('fell', 'felli', 'ale', 'aleb'):
    html = html.replace(f'%%{f}%%', base64.b64encode((src / 'fonts' / f'{f}.woff2').read_bytes()).decode())
for key, name in (('anchors', 'anchors.b64'), ('core', 'core.js'), ('story', 'story.js'), ('scene', 'scene.js'), ('app', 'app.js')):
    html = html.replace(f'%%{key}%%', (src / name).read_text(encoding='utf-8'))
(src.parent / 'index.html').write_text(html, encoding='utf-8')
print('index.html', len(html), 'characters')
