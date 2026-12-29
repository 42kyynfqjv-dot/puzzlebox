"""Exercise the public picker, a running case and its invitation across rotations.

Run with no argument for a private server or pass a local game URL.
"""
import os
import shutil

from playwright.sync_api import expect, sync_playwright
from demo import server


SIZES = [(320, 568), (360, 640), (375, 667), (430, 932),
         (568, 320), (740, 360), (844, 390), (768, 1024),
         (1024, 768), (1440, 900), (1920, 1080), (390, 844)]

# Labels can fit the whole page and still touch the selection mark.
# Include both sides of the mobile layout changes and the widths where
# Hidden objects and Mechanisms first fit on a single line.
PICKER_WIDTHS = (320, 330, 345, 365, 366, 375, 390, 400, 412, 414, 416,
                 418, 420, 425, 426, 430, 599, 600, 601, 875, 876)
PICKER = """async () => {
    await document.fonts.ready;
    return [...document.querySelectorAll('.pick>.face')].map(face => {
        const frame = face.getBoundingClientRect();
        const tick = face.querySelector('.tick').getBoundingClientRect();
        const art = face.querySelector('.vignette svg').getBoundingClientRect();
        const range = document.createRange();
        range.selectNodeContents(face.querySelector('strong'));
        const lines = [...range.getClientRects()].filter(rect => rect.width);
        const clear = rect => rect.right <= tick.left || rect.top >= tick.bottom
            || rect.bottom <= tick.top || rect.left >= tick.right;
        const fits = lines.length && lines.every(rect => rect.left >= frame.left &&
            rect.right <= frame.right && rect.top >= frame.top && rect.bottom <= frame.bottom &&
            clear(rect));
        return fits && clear(art) && face.scrollWidth <= face.clientWidth + 1
            && frame.height >= 44 ? null : face.innerText;
    });
}"""

# Keep the current panel open during each switch. Vertical reading is normal,
# but a player must be able to dismiss the sheet without a sideways scroll.
FIT = """async () => {
    await document.fonts.ready;
    await new Promise(done => requestAnimationFrame(() => requestAnimationFrame(done)));
    const shell = document.querySelector('dialog[open]');
    const sheet = shell?.querySelector('.sheet-body');
    const close = shell?.querySelector('.sheet-tools [aria-label=Close]');
    const x = close?.getBoundingClientRect();
    return {
        page: document.documentElement.scrollWidth - innerWidth,
        open: !!shell,
        side: sheet ? sheet.scrollWidth - sheet.clientWidth : 0,
        height: sheet?.clientHeight ?? innerHeight,
        reachable: !shell || !!(x && x.left >= 0 && x.right <= innerWidth + 1 &&
            x.top >= -1 && x.bottom <= innerHeight + 1 && x.width >= 40 && x.height >= 40 &&
            close.contains(document.elementFromPoint(x.left + x.width/2, x.top + x.height/2)))
    };
}"""


def check(page, url):
    errors = []
    page.on('pageerror', lambda error: errors.append(str(error)))
    page.set_default_timeout(12000)
    page.goto(url + '/')
    expect(page.locator('[name=kinds]:checked')).to_have_count(0)
    expect(page.locator('.generate')).to_be_disabled()
    checks = 0

    def rotate(label, panel):
        nonlocal checks
        for w, h in SIZES:
            page.set_viewport_size(dict(width=w, height=h))
            item = page.evaluate(FIT)
            if (item['open'] != panel or item['page'] > 1 or item['side'] > 1
                    or item['height'] < 110 or not item['reachable']):
                errors.append((label, w, h, item))
            checks += 1

    def tap(selector):
        target = page.locator(selector).first
        target.evaluate("e => e.scrollIntoView({block:'center', behavior:'instant'})")
        target.tap()
        page.locator('#app[aria-busy=true]').wait_for(state='detached')

    def check_choices():
        for w in PICKER_WIDTHS:
            page.set_viewport_size(dict(width=w, height=667))
            findings = page.evaluate(PICKER)
            if findings != [None] * 8:
                errors.append(('category labels', w, findings))

    check_choices()
    rotate('picker', False)
    tap('[data-do=all]')
    expect(page.locator('[name=kinds]:checked')).to_have_count(8)
    check_choices()
    page.set_viewport_size(dict(width=SIZES[-1][0], height=SIZES[-1][1]))
    print(2 * len(PICKER_WIDTHS) * 8, 'label and checkmark pairs checked')
    tap('[data-do=code]')
    page.locator('[name=seed]').fill('ORIENTATION')
    tap('.generate')
    expect(page.locator('.brief .arrival')).to_be_visible()
    rotate('room', False)
    for label, selector in [
        ('object', '.objects [data-do=inspect]'),
        ('story', '.brief [data-do=story]'),
        ('map', '.dock [data-do=map]'),
        ('journal', '.dock [data-do=journal]'),
        ('bag', '.dock [data-do=bag]'),
        ('music', '.head-tools [data-do=music]'),
        ('share', '.head-tools [data-do=share]'),
    ]:
        tap(selector)
        expect(page.locator('dialog[open] .sheet-body')).to_be_visible()
        rotate(label, True)
        if label == 'share':
            link = page.locator('#share-url').input_value()
        tap('dialog[open] .sheet-tools [aria-label=Close]')
        expect(page.locator('dialog[open]')).to_have_count(0)
    assert link.startswith(url + '/?') and 'seed=ORIENTATION' in link
    page.goto(link)
    expect(page.locator('#invitation .generate')).to_be_visible()
    rotate('invitation', False)
    print(checks, 'dynamic resize checks.', len(errors), 'findings', errors)
    assert checks == 10 * len(SIZES) and not errors, errors


if __name__ == '__main__':
    with server() as address, sync_playwright() as pw:
        browser = pw.chromium.launch(executable_path=os.getenv('CHROMIUM')
                                    or shutil.which('chromium') or shutil.which('google-chrome'))
        try:
            check(browser.new_page(viewport=dict(width=360, height=740), is_mobile=True,
                                   has_touch=True, reduced_motion='reduce'), address)
        finally:
            browser.close()
