"""Replay a worked example through an already running game on your own machine.
The steps below were recorded from the visible interface. Spoilers for JUNE.
Does not read API payloads, page state, server files or solver output.
"""
import os
import shutil
import sys
from pathlib import Path
from playwright.sync_api import sync_playwright,expect

url=sys.argv[1].rstrip('/') if len(sys.argv)>1 else 'http://127.0.0.1:3000'
captures=os.environ.get('CAPTURES')
if captures:
    Path(captures).mkdir(parents=True,exist_ok=True)

def record(page,name):
    if captures:
        page.screenshot(path=f'{captures}/{name}.png')

with sync_playwright() as p:
    chromium=os.environ.get('CHROMIUM') or shutil.which('chromium') or shutil.which('google-chrome')
    browser=p.chromium.launch(executable_path=chromium)
    page=browser.new_page(viewport={'width':390,'height':844},has_touch=True,is_mobile=True,reduced_motion='reduce')
    page.set_default_timeout(6000)
    errors=[]
    page.on('pageerror',lambda e:errors.append(str(e)))
    page.on('console',lambda m:errors.append(m.text) if m.type=='error' else None)
    page.goto(url+'/')
    expect(page.locator('#generate')).to_be_disabled()
    expect(page.locator('[name=kinds]:checked')).to_have_count(0)
    record(page,'picker')
    for kind in ['keys','objects','paper','logic','maps','order']:
        page.locator('.pick:has(input[value="'+kind+'"])').tap()
    page.locator('.seed-button').tap()
    page.locator('#seed').fill('JUNE')
    page.locator('#generate').tap()
    modal=page.locator('dialog[open]')
    def press(name):
        modal.get_by_role('button',name=name).first.tap()
    def spot(name):
        page.locator('.spot-row').filter(has_text=name).tap()
    def travel(name):
        page.locator('.dock [data-do=rooms]').tap()
        press(name)
        expect(page.locator('main h1')).to_have_text(name)
    def back(name):
        press('Back to '+name)
        expect(modal).to_have_count(0)

    expect(modal.locator('h2')).to_have_text('The Little Brass Bird')
    press('Start investigating')
    record(page,'box-office')
    spot('Staff lockers')
    for name in ['Wren','Gull','Oak']:press(name)
    press('Open drawers')
    back('Box Office')
    spot('Postcard fragments')
    press('Add to bag')
    back('Box Office')
    spot('The unmarked recess')
    for i in range(3):press('Rotate')
    press('D3')
    press('Slide panel')
    back('Box Office')
    travel('Prop Store')
    spot('Four corners')
    for mark in ['A','R','U','J']:
        modal.locator('.opt').filter(has=page.locator('b',has_text=mark)).tap()
    record(page,'mended-card')
    press('Turn it over')
    back('Prop Store')
    spot('Trunk insert')
    for action in ['Lift the handle','Release the strap','Undo the clasps','Raise the cover']:
        press(action)
    press('Work mechanism')
    back('Prop Store')
    travel('Upper Lobby')
    spot('The bookcase ledge')
    for name in ['Alder','Clover','Moss','Hazel','Pear','Ash','Alder','Pear']:
        press(name)
    press('Lift pair')
    back('Upper Lobby')
    travel('Rehearsal Hall')
    spot('Parcel office index')
    press('Alpine')
    press('Open locker')
    press('Recover the oriole pin')
    expect(page.locator('.ending h1')).to_have_text('Case closed')
    expect(page.locator('.totals')).to_contain_text('6 puzzles solved · 0 hints used')
    record(page,'closed')
    assert not errors,errors
    print('JUNE finished on a 390 x 844 touch viewport, 6 puzzles, no hints, no console errors.')
    browser.close()
