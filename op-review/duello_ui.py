from playwright.sync_api import sync_playwright, expect
from urllib.parse import urlsplit
import mimetypes

def check(dist,client,port):
    origin='https://onparmak.657.com.tr'
    def serve(route):
        req=route.request
        url=urlsplit(req.url)
        if url.scheme=='https' and url.netloc=='duello.657.com.tr' and url.path.startswith('/api/'):
            dest=f'http://127.0.0.1:{port}'+url.path+'?'+url.query
            headers={'Origin':origin,'Content-Type':'application/json'}
            token=req.header_value('x-room-token')
            if token and url.path.startswith('/api/rooms/'):
                headers['X-Room-Token']=token
            resp=route.fetch(url=dest,headers=headers,max_redirects=0)
            if resp.status>=400: print('duello',url.path.split('/')[2],resp.status)
            return route.fulfill(response=resp)
        if url.netloc!='onparmak.657.com.tr':
            return route.abort()
        if url.path.startswith('/_657-servis/'):
            resp=client.open(url.path[len('/_657-servis'):],method=req.method,query_string=url.query,
                headers={'Origin':origin,'Content-Type':'application/json'},data=req.post_data_buffer)
            return route.fulfill(status=resp.status_code,body=resp.data,content_type=resp.content_type)
        for root in (dist/'on-parmak-app',dist):
            f=(root/url.path.lstrip('/')).resolve()
            if f.is_dir(): f=f/'index.html'
            if f.is_relative_to(dist.resolve()) and f.is_file():
                mime='application/javascript' if f.suffix=='.js' else mimetypes.guess_type(f.name)[0]
                return route.fulfill(path=f,content_type=mime or 'application/octet-stream')
        return route.fulfill(status=404,body='missing')
    with sync_playwright() as pw:
        browser=pw.chromium.launch(headless=True)
        def user(n):
            ctx=browser.new_context(service_workers='block')
            ctx.route('**/*',serve)
            page=ctx.new_page()
            page.set_default_timeout(12000)
            page.on('pageerror',lambda e: print('pageerror',e.name))
            page.on('dialog',lambda d: (print('dialog',d.message[:85]),d.dismiss()))
            page.add_init_script("localStorage.setItem('657:onparmak:kimlik','deneme-kimlik-000000%d')"%n)
            page.goto(origin+'/duello/')
            expect(page.locator('[data-op-ad-btn] span')).to_have_text('Usta Serçe '+str(n))
            expect(page.locator('[data-du-izin]')).not_to_be_checked()
            page.locator('[data-du-izin]').check()
            expect(page.locator('[data-op-izin]')).to_be_checked()
            return page
        a=user(1)
        b=user(2)
        expect(a.locator('#duOnline')).to_contain_text('Usta Serçe 2',timeout=12000)
        expect(b.locator('#duOnline')).to_contain_text('Usta Serçe 1',timeout=12000)
        print('PASS browser online names')
        a.locator('#gs-metin').fill('Merhaba')
        a.locator('[data-gs-form] button').click()
        expect(b.locator('[data-gs-liste]')).to_contain_text('Usta Serçe 1',timeout=12000)
        print('PASS browser signed chat name')
        a.locator('#duText').evaluate("(el)=>{el.value='Bu bir yerel deneme metnidir ve yalnızca bu testte kullanılır.';el.dispatchEvent(new Event('input'))}")
        a.locator('#duOnline button').click()
        expect(b.locator('[data-op-davet]')).to_contain_text('Usta Serçe 1',timeout=12000)
        b.locator('[data-op-davet] [data-kabul]').click()
        expect(b.locator('#rmCode')).to_be_visible(timeout=12000)
        code=a.locator('#rmCode').inner_text()
        assert len(code)==6 and code!='------'
        expect(b.locator('#rmCode')).to_have_text(code)
        expect(a.locator('#rmPlayersBadge')).to_contain_text('2 /',timeout=10000)
        expect(b.locator('#rmPlayersBadge')).to_contain_text('2 /',timeout=10000)
        print('PASS browser challenge, accept and join same room')
        browser.close()
