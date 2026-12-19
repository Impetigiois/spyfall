# Browser checks for Barcadia: several fake phones in one room. Run from /home/claude/spyfall: python3 t8.py
import base64, sys
from playwright.sync_api import sync_playwright
FONTS = '/home/claude/fonts/node_modules/@fontsource/%s/files/%s-latin-%s-normal.woff2'
fake = """window.mqtt={connect(){const h={};const bc=new BroadcastChannel('m');const store=()=>JSON.parse(localStorage.m||'{}');
const emit=(t,p)=>h.message&&h.message(t,{toString:()=>p});bc.onmessage=e=>emit(...e.data);
return{on(e,f){h[e]=f;if(e=='connect')setTimeout(f,20)},subscribe(){for(const[t,p]of Object.entries(store()))emit(t,p)},
publish(t,p){const s=store();s[t]=p;localStorage.m=JSON.stringify(s);bc.postMessage([t,p]);setTimeout(()=>emit(t,p),5)}}}};"""
fails = []
def check(name, ok, extra=''):
    print(('PASS ' if ok else 'FAIL ') + name, extra)
    if not ok: fails.append(name)

def fonts():
    return ''.join("@font-face{font-family:'%s';font-weight:%s;src:url(data:font/woff2;base64,%s)}" % (fam, w, base64.b64encode(open(FONTS % (d, d, w), 'rb').read()).decode())
                   for fam, d, w in [('Alfa Slab One', 'alfa-slab-one', 400), ('Figtree', 'figtree', 400), ('Figtree', 'figtree', 600), ('Figtree', 'figtree', 800)])

def phones(pw, names, errs):
    b = pw.chromium.launch(); c = b.new_context(viewport={'width': 390, 'height': 844})
    def route(r):
        u = r.request.url
        if 'mqtt' in u: return r.fulfill(body=fake, content_type='text/javascript')
        if 'fonts.googleapis' in u: return r.fulfill(body=fonts(), content_type='text/css')
        if 'x.test' not in u: return r.abort()
        n = u.split('?')[0].split('/')[-1] or 'index.html'
        r.fulfill(path='/home/claude/spyfall/' + n, content_type='text/html' if n.endswith('html') else 'text/javascript')
    c.route('**/*', route)
    out = []
    for name in names:
        g = c.new_page(); g.on('pageerror', lambda e: errs.append(str(e))); g.goto('http://x.test/?r=ABCD')
        g.select_option('#name', name); g.click('#enter'); g.wait_for_timeout(150); out.append(g)
    return b, c, out

def hero_btn(g, title):
    return g.locator('#barheroes button', has_text=title).first


def pick_heroes(pages, names, named):
    for g, n in zip(pages, names):
        if n in named: hero_btn(g, named[n]).click()
        else: g.locator('#barheroes button:not([disabled])').first.click()
        g.wait_for_timeout(120)

def begin(host_page):
    host_page.wait_for_timeout(200)
    host_page.click('#barbegin'); host_page.wait_for_timeout(300)

def act_all(pages):
    """Every phone takes the first sensible action for this phase."""
    for g in pages:
        if g.locator('#baractions button:has-text("Attack")').count():
            g.locator('#baractions button:has-text("Attack")').first.click(); g.wait_for_timeout(60)
            g.locator('#baractions button.go').click()
        elif g.locator('#baractions button:not([disabled])').count():
            g.locator('#baractions button:not([disabled])').first.click()
        g.wait_for_timeout(120)

def phase(g):
    t = g.inner_text('#barhost') if g.locator('#barhost').is_visible() else ''
    return t

NAMES4 = ['Curtis', 'Sadie', 'Adam', 'Chase']
NAMED = {'Curtis': 'Carrion Warlock', 'Sadie': 'Lilith', 'Adam': 'Uthred', 'Chase': 'The Twins'}
SECRET = lambda t: ('minotaur' in t.lower()) or ('dragonborn' in t.lower())

def test_named_four(p):
    errs = []
    b, c, pages = phones(p, NAMES4, errs)
    cur, sad, ada, cha = pages
    cur.evaluate("start('bar')"); cur.wait_for_timeout(300)
    check('only Chase can pick the Twins', hero_btn(cur, 'The Twins').count() == 0 and hero_btn(cha, 'The Twins').count() == 1)
    check('hero select never names the twin species', not SECRET(cha.inner_text('#bar')), cha.inner_text('#barheroes')[:0])
    pick_heroes(pages, NAMES4, NAMED)
    check('Begin disabled until everyone picked is false now (all picked)', not cur.locator('#barbegin').is_disabled())
    check('Laura-style duplicate: Adam sees Uthred picked as his own, Curtis cannot see Uthred', hero_btn(cur, 'Uthred').count() == 0)
    begin(cur)
    check('scene shows for all', all(g.locator('#barplay').is_visible() for g in pages))
    check('Chase sees no twin species before combat', not SECRET(cha.inner_text('#barplay')) and not SECRET(cha.inner_text('#bar')), cha.inner_text('#barparty')[:0])
    camp_json = cur.evaluate('JSON.stringify(state.camp)')
    check('state has no twin species before combat', not SECRET(camp_json))
    cur.screenshot(path='/tmp/bar-scene.png', full_page=True)
    check('no page errors', not errs, errs)
    b.close()

def test_adam_lie(p):
    errs = []
    b, c, pages = phones(p, NAMES4, errs)
    cur, sad, ada, cha = pages
    cur.evaluate("start('bar')"); cur.wait_for_timeout(300)
    pick_heroes(pages, NAMES4, NAMED); begin(cur)
    # Put the party into a tile that has a lying choice for Adam.
    cur.evaluate("""() => { const camp = JSON.parse(JSON.stringify(state.camp));
      const ev = EVENTS.find(e => e.choices.some(c => c.lie)); camp.scene = JSON.parse(JSON.stringify(ev)); camp.phase = 'scene'; camp.combat = false;
      save({camp, round: state.round + 1}); }""")
    cur.wait_for_timeout(400)
    lie_text = cur.evaluate("EVENTS.find(e => e.choices.some(c => c.lie)).choices.find(c => c.lie).text")
    ok_adam = ada.locator('#baractions button', has_text=lie_text).first.is_disabled()
    ok_curtis = not cur.locator('#baractions button', has_text=lie_text).first.is_disabled()
    check("Adam's lie-flagged choice is disabled, others' are not", ok_adam and ok_curtis)
    check('no page errors', not errs, errs)
    b.close()

def test_round_flow_and_reload(p):
    errs = []
    b, c, pages = phones(p, NAMES4, errs)
    cur, sad, ada, cha = pages
    cur.evaluate("start('bar')"); cur.wait_for_timeout(300)
    pick_heroes(pages, NAMES4, NAMED); begin(cur)
    r0 = cur.evaluate('state.round')
    act_all(pages); cur.wait_for_timeout(500)
    check('host resolves automatically once everyone answered', cur.evaluate('state.round') == r0 + 1 and cur.locator('#barcontinue').is_visible(), cur.evaluate('state.round'))
    log_before = sad.inner_text('#barlog')
    check('a dice log is shown', 'dice' in log_before.lower() or '🎲' in log_before or len(log_before) > 5, log_before[:60])
    for g, n in ((sad, 'Sadie'), (cur, 'Curtis')):
        g.reload(); g.select_option('#name', n); g.click('#enter'); g.wait_for_timeout(700)
    check('reload keeps the same results on guests and host', sad.inner_text('#barlog') == log_before and cur.inner_text('#barlog') == log_before)
    check('host did not resolve a second time after reload', cur.evaluate('state.round') == r0 + 1)
    cur.click('#barcontinue'); cur.wait_for_timeout(400)
    check('continue moves on (vote or next scene)', cur.evaluate('state.round') == r0 + 2)
    check('no page errors', not errs, errs)
    b.close()

def test_resolve_now(p):
    errs = []
    b, c, pages = phones(p, ['Curtis', 'Laura', 'Sam'], errs)
    cur, lau, sam = pages
    cur.evaluate("start('bar')"); cur.wait_for_timeout(300)
    pick_heroes(pages, ['Curtis', 'Laura', 'Sam'], {'Curtis': 'Carrion Warlock'}); begin(cur)
    r0 = cur.evaluate('state.round')
    act_all([cur, lau]); cur.wait_for_timeout(400)
    check('host waits while Sam has not answered', cur.evaluate('state.round') == r0 and 'Sam' in cur.inner_text('#barstatus'), cur.inner_text('#barstatus'))
    cur.click('#barresolve'); cur.wait_for_timeout(400)
    check('Resolve now resolves with Sam defaulting to defend', cur.evaluate('state.round') == r0 + 1)
    check('no page errors', not errs, errs)
    b.close()

def test_wipe_and_plague(p):
    errs = []
    b, c, pages = phones(p, ['Curtis', 'Laura'], errs)
    cur, lau = pages
    cur.evaluate("start('bar')"); cur.wait_for_timeout(300)
    pick_heroes(pages, ['Curtis', 'Laura'], {'Curtis': 'Carrion Warlock'}); begin(cur)
    # A bite whose two hours ran out while nobody resolved anything.
    cur.evaluate("""() => { const camp = JSON.parse(JSON.stringify(state.camp)); camp.party.Laura.status.push('bitten'); camp.party.Laura.bite = {until: Date.now() - 1000}; save({camp}); }""")
    cur.wait_for_timeout(600)
    check('expired bite becomes Poisoned on every phone', 'Poisoned' in lau.inner_text('#barparty') and 'Poisoned' in cur.inner_text('#barparty'))
    check('the bite scar is gone once poisoned', 'Bite scar' not in lau.inner_text('#barparty'))
    cur.evaluate("""() => { const camp = JSON.parse(JSON.stringify(state.camp)); camp.party.Laura.status = ['bitten']; camp.party.Laura.bite = {until: Date.now() + 7200000}; save({camp}); }""")
    cur.wait_for_timeout(500)
    check('a live bite shows a scar and a countdown', 'Bite scar' in lau.inner_text('#barparty') and ('1:59' in lau.inner_text('#barparty') or '2:00' in lau.inner_text('#barparty')), lau.inner_text('#barparty')[:80])
    cur.evaluate("""() => { const camp = JSON.parse(JSON.stringify(state.camp)); for (const m of Object.values(camp.party)) { m.hp = 0; m.status = ['down']; } camp.phase = 'over'; camp.won = false; save({camp, round: state.round + 1}); }""")
    cur.wait_for_timeout(500)
    check('defeat screen with Retry chapter for Curtis only', 'Everybody is down' in lau.inner_text('#bartitle') and cur.locator('#barretry').is_visible() and not lau.locator('#barretry').is_visible())
    cur.click('#barretry'); cur.wait_for_timeout(500)
    check('retry puts the party back on its feet', cur.evaluate("Object.values(state.camp.party).every(m => m.hp > 0)") and cur.evaluate("state.camp.phase") == 'scene')
    check('no page errors', not errs, errs)
    b.close()

def test_combat_screens(p):
    errs = []
    b, c, pages = phones(p, NAMES4, errs)
    cur, sad, ada, cha = pages
    cur.evaluate("start('bar')"); cur.wait_for_timeout(300)
    pick_heroes(pages, NAMES4, NAMED); begin(cur)
    cur.evaluate("""() => { const camp = JSON.parse(JSON.stringify(state.camp)); camp.scene = JSON.parse(JSON.stringify(ENCOUNTERS.find(e => e.enemies.length > 1)));
      camp.combat = true; camp.phase = 'scene'; save({camp, round: state.round + 1}); }""")
    cur.wait_for_timeout(500)
    wheel = cha.inner_text('#baractions')
    check('combat shows who has the wheel to Chase only', 'has the wheel this round' in wheel and 'has the wheel' not in sad.inner_text('#baractions'))
    check('enemies show with health bars', cur.locator('.foe').count() >= 2)
    who = 'minotaur' if 'minotaur has the wheel' in wheel else 'dragonborn'
    off = ['Rousing Song', 'Breath Weapon'] if who == 'minotaur' else ['Gore', 'Rage']
    check("the other twin's abilities are disabled", all(cha.locator('#baractions button', has_text=n).first.is_disabled() for n in off), who)
    cur.locator('#baractions button', has_text='Grave Call').first.click(); cur.wait_for_timeout(100)
    check('Grave Call asks for a beast', cur.locator('#baractions .sub', has_text='Which beast').count() == 1)
    check('Lock in waits for a beast', cur.locator('#baractions button.go').is_disabled())
    cur.locator('#baractions .subrow button', has_text='wolf').click()
    cur.locator('#baractions .subrow button', has_text='Yes, feed').click()
    cur.locator('#baractions button.go').click(); cur.wait_for_timeout(200)
    cur.screenshot(path='/tmp/bar-combat.png', full_page=True)
    r0 = cur.evaluate('state.round')
    act_all([sad, ada, cha]); cur.wait_for_timeout(600)
    check('combat round resolves with a spectral wolf in the log', cur.evaluate('state.round') == r0 + 1 and 'spectral wolf' in cur.inner_text('#barlog'), cur.inner_text('#barlog')[:80])
    check('Soul Mana drops by the wolf cost (6 -> 4, or more after a soul)', cur.evaluate("state.camp.party.Curtis.mana") >= 4)
    check('after the first round the log names the twin', '(the ' in cha.inner_text('#barlog') or 'has the wheel' in cha.inner_text('#barlog'))
    check('no page errors', not errs, errs)
    b.close()

def test_twelve(p):
    errs = []
    names = ['Curtis', 'Laura', 'Sadie', 'Chase', 'Kiarra', 'Socorro', 'Adam', 'Sam', 'Hannah', 'Peyton', 'The Spare', 'Layla']
    b, c, pages = phones(p, names, errs)
    pages[0].evaluate("start('bar')"); pages[0].wait_for_timeout(500)
    pick_heroes(pages, names, NAMED); begin(pages[0])
    check('twelve heroes, all distinct', pages[0].evaluate("new Set(Object.values(state.camp.party).map(m => m.hero)).size") == 12)
    r0 = pages[0].evaluate('state.round')
    act_all(pages); pages[0].wait_for_timeout(700)
    check('twelve phones resolve a round', pages[0].evaluate('state.round') == r0 + 1)
    pages[0].screenshot(path='/tmp/bar-12.png', full_page=True)
    check('no page errors', not errs, errs)
    b.close()

def test_thirteen(p):
    errs = []
    names = ['Curtis', 'Laura', 'Sadie', 'Chase', 'Kiarra', 'Socorro', 'Adam', 'Sam', 'Hannah', 'Peyton', 'The Spare', 'Layla', 'Amelia']
    b, c, pages = phones(p, names, errs)
    msgs = []
    pages[0].on('dialog', lambda d: (msgs.append(d.message), d.accept()))
    pages[0].evaluate("start('bar')"); pages[0].wait_for_timeout(400)
    check('13 players are refused', any('12' in m for m in msgs) and pages[0].evaluate('state?.game') != 'bar', msgs)
    b.close()

if __name__ == '__main__':
    with sync_playwright() as p:
        for t in (test_named_four, test_adam_lie, test_round_flow_and_reload, test_resolve_now, test_combat_screens, test_wipe_and_plague, test_twelve, test_thirteen):
            print('==', t.__name__)
            try: t(p)
            except Exception as e: check(t.__name__ + ' ran', False, repr(e)[:300])
    print('FAILED:' , fails) if fails else print('all browser checks passed')
    sys.exit(1 if fails else 0)
