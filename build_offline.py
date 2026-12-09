"""Bundle the dependency-free study app for file:// use."""
from pathlib import Path
import re

root = Path(__file__).resolve().parent
dist = root / 'dist'
modules = ['source-course', 'course', 'academy-data', 'lessons', 'teaching', 'model', 'simulation', 'product-assets', 'cases', 'submit', 'studio', 'chat-core', 'chat', 'curriculum', 'drawing', 'diagram-data', 'diagram-gallery', 'case-scenarios', 'learning-scenes', 'academy', 'app']
parts = []
for name in modules:
    source = (dist / f'{name}.mjs').read_text()
    exports = re.findall(r'^export (?:const|function) (\w+)', source, re.M)
    source = re.sub(r"import \{([^}]+)\} from './([\w-]+)\.mjs';", lambda m: 'const {' + m.group(1) + '}=__' + m.group(2).replace('-', '_') + ';', source)
    source = re.sub(r'^export ', '', source, flags=re.M)
    parts.append(f'const __{name.replace(chr(45), chr(95))}=(()=>{{\n{source}\nreturn {{{",".join(exports)}}};\n}})();')
css = '\n'.join((dist / f).read_text() for f in ['style.css', 'lab.css'])
css = re.sub(r'@import[^;]+;', '', css)
html = (dist / 'index.html').read_text()
html = html.replace('<link rel="stylesheet" href="./style.css"><link rel="stylesheet" href="./lab.css">', f'<style>{css}</style>')
html = html.replace('<script type="module" src="./app.mjs"></script>', '<script>\n'+ '\n'.join(parts).replace('</script', '<\\/script') +'\n</script>')
target = root.parent / 'checkout-study-lab-offline.html'
target.write_text(html)
print(target)
