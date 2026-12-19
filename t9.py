# Browser checks for the Trivia Gauntlet and the Random mix. Run from /home/claude/spyfall: python3 t9.py
import sys
from t8 import *

def tap_first(g):
    b = g.locator('#tgbody button:not([disabled])')
    try:
        if b.count():
            b.first.click(timeout=1500); return True
    except Exception:
        pass
    return False

def drive(pages, limit=600):
    host = pages[0]
    for _ in range(limit):
        ph = host.evaluate('state.tg.phase')
        if ph == 'won': return True
        for g in pages: tap_first(g)
        host.wait_for_timeout(40)
        if host.locator('#tgnext').is_visible(): host.click('#tgnext')
        elif host.locator('#tgreveal').is_visible() and host.evaluate('state.tg.phase') in ('mg', 'q', 'speed', 'sd'):
            pass
        host.wait_for_timeout(60)
    return False

def test_gauntlet(p):
    errs = []
    names = ['Curtis', 'Laura', 'Sadie', 'Chase']
    b, c, pages = phones(p, names, errs)
    cur = pages[0]
    cur.click('[data-game=gauntlet]'); cur.wait_for_timeout(400)
    check('hearts show for everyone, two each', all('❤️❤️' in g.inner_text('#tghearts') for g in pages), cur.inner_text('#tghearts'))
    check('question 1 is a warm-up', 'Question 1 of 5' in cur.inner_text('#tghead') and 'Warm-up' in cur.inner_text('#tghead'))
    cur.screenshot(path='/tmp/tg-q.png', full_page=True)
    for _ in range(2):
        for g in pages: tap_first(g)
        cur.wait_for_timeout(500)
        if cur.locator('#tgnext').is_visible(): cur.click('#tgnext'); cur.wait_for_timeout(300)
    check('host auto-reveals and moves to question 3 (Hard)', 'Question 3 of 5' in cur.inner_text('#tghead') and 'Hard' in cur.inner_text('#tghead'), cur.inner_text('#tghead'))
    ok = drive(pages)
    check('a whole 4-player gauntlet reaches a winner through duels and speed round', ok and cur.evaluate('state.tg.winner') in names, cur.evaluate('state.tg.winner'))
    check('winner screen on every phone', all('wins the Gauntlet' in g.inner_text('#tgq') for g in pages))
    check('nothing broke along the way', not errs, errs)
    cur.screenshot(path='/tmp/tg-won.png', full_page=True)
    b.close()

def test_duel_screens(p):
    errs = []
    b, c, pages = phones(p, ['Curtis', 'Laura', 'Sadie', 'Chase', 'Adam'], errs)
    cur = pages[0]
    cur.click('[data-game=gauntlet]'); cur.wait_for_timeout(400)
    seen = {}
    for kind in ('wyr', 'likely', 'cah', 'murder'):
        cur.evaluate("""(kind) => { const tg = tgClone(state.tg); tg.phase = 'mgintro'; tg.mg = {kind, who: ['Laura', 'Sadie'], beat: 0, pts: {Laura: 0, Sadie: 0}, last: null, done: false, losers: null};
          save({tg, round: state.round + 1}); }""", kind)
        cur.wait_for_timeout(300)
        check(kind + ' intro names the duelists and the rules', 'Laura vs Sadie' in cur.inner_text('#tgq') and len(cur.inner_text('#tgcat')) > 20)
        cur.click('#tgnext'); cur.wait_for_timeout(300)
        lau, sad, ada = pages[1], pages[2], pages[4]
        d_ok = lau.locator('#tgbody button:not([disabled])').count() > 0
        a_txt = ada.inner_text('#tgbody')
        if kind == 'cah':
            check('cah: crowd waits for the cards', 'Waiting for the cards' in a_txt)
            for g in (lau, sad): tap_first(g)
            cur.wait_for_timeout(300)
            a_txt = ada.inner_text('#tgbody')
        check(kind + ': duelist has choices (not in a roast) and crowd has something to do', (d_ok or kind == 'likely') and ada.locator('#tgbody button:not([disabled])').count() > 0, a_txt[:60])
        if kind == 'murder': cur.screenshot(path='/tmp/tg-murder.png', full_page=True)
        if kind == 'wyr': lau.screenshot(path='/tmp/tg-wyr.png', full_page=True)
    check('no page errors', not errs, errs)
    b.close()

def test_mix(p):
    errs = []
    b, c, pages = phones(p, ['Curtis', 'Laura'], errs)
    cur = pages[0]
    cur.on('dialog', lambda d: d.accept())
    check('Random tile exists and Barcadia/Spyfall/Chameleon are not in the mix', cur.evaluate("MIX.every(g => !['spy','cham','bar'].includes(g))") and cur.locator('[data-game=mix]').count() == 1)
    games = []
    cur.click('[data-game=mix]'); cur.wait_for_timeout(400)
    games.append(cur.evaluate('state.game'))
    for _ in range(5):
        cur.click('#next'); cur.wait_for_timeout(350)
        games.append(cur.evaluate('state.game'))
    check('each Next round picks a different allowed game', all(g in ['wave','trivia','lyric','wyr','cah','likely','paranoia'] for g in games) and all(a != b for a, b in zip(games, games[1:])), games)
    check('the other phone follows and is told it is a mix', 'Random mix' in pages[1].inner_text('#info'))
    check('no page errors', not errs, errs)
    b.close()

if __name__ == '__main__':
    with sync_playwright() as p:
        for t in (test_mix, test_duel_screens, test_gauntlet):
            print('==', t.__name__)
            try: t(p)
            except Exception as e: check(t.__name__ + ' ran', False, repr(e)[:400])
    print('FAILED:', fails) if fails else print('all gauntlet checks passed')
    sys.exit(1 if fails else 0)
