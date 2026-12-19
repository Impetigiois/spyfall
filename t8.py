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

if __name__ == '__main__':
    with sync_playwright() as p:
        errs = []
        b, c, (a, l) = phones(p, ['Curtis', 'Laura'], errs)
        a.click('[data-game=bar]'); a.wait_for_timeout(300)
        check('hero buttons show for a player', l.locator('#barheroes button').count() > 10, l.locator('#barheroes button').count())
        check('Curtis sees his Warlock, Laura does not', hero_btn(a, 'Carrion Warlock').count() == 1 and hero_btn(l, 'Carrion Warlock').count() == 0)
        check('no page errors', not errs, errs)
        b.close()
    sys.exit(1 if fails else 0)
