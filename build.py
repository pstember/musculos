"""Build the web page and portable copy from the same workout."""
from pathlib import Path
from zipfile import ZipFile, ZipInfo, ZIP_DEFLATED

root = Path(__file__).resolve().parent
public = root / 'public'
src = root / 'src'

def concat(*filenames):
    return '\n'.join((src / filename).read_text(encoding='utf-8') for filename in filenames)

page = concat('index.html').replace('@@styles', concat('fonts.css', 'style.css'))
page = page.replace('@@js', concat('data.js', 'moves.js', 'progress.js', 'weeks.js', 'transfer.js', 'ui.js', 'session.js', 'clock.js'))
assert '@@' not in page
(public / 'index.html').write_text(page, encoding='utf-8')
(public / 'sw.js').write_text(concat('sw.js'), encoding='utf-8')
# The offline version lives next to the PDF in the ZIP.
portable = page.replace('workout.pdf', 'V-Taper-Phone.pdf').replace(
    '<a class="border" href="workout.zip" download>Download ZIP</a>', '')
with ZipFile(public / 'workout.zip', 'w', compression=ZIP_DEFLATED) as z:
    for name, content in [('V-Taper.html', portable.encode()), ('V-Taper-Phone.pdf', (public / 'workout.pdf').read_bytes())]:
        z.writestr(ZipInfo(name), content, compress_type=ZIP_DEFLATED)
