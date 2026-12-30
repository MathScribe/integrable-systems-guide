"""Run Playwright on the exact Pages files with every HTTP request intercepted."""
import argparse
from pathlib import Path
from urllib.parse import urlsplit, parse_qs
from playwright.sync_api import sync_playwright

BASE = "https://mathscribe.github.io/integrable-systems-guide/"


def check(browser, bundle):
    calls, errors = [], []
    context = browser.new_context(viewport={"width": 1366, "height": 850}, service_workers="block")

    def intercept(route):
        req = route.request
        if req.url.startswith(BASE):
            key = urlsplit(req.url).path.removeprefix(urlsplit(BASE).path)
            if not key or key.endswith("/"):
                key += "index.html"
            if key == "favicon.ico":
                return route.fulfill(status=204)
            path = (bundle / key).resolve()
            if path.is_relative_to(bundle) and path.is_file():
                mime = {".html":"text/html", ".css":"text/css", ".js":"application/javascript"}[path.suffix]
                return route.fulfill(path=path, content_type=mime + "; charset=utf-8")
        if req.url.startswith("https://nono6.goatcounter.com/count?"):
            calls.append((parse_qs(urlsplit(req.url).query), req.headers.get("referer"), req.headers.get("cookie")))
            return route.fulfill(status=204)
        errors.append(req.url[:110])
        route.abort()

    context.route("**/*", intercept)
    page = context.new_page()
    page.add_init_script("Object.defineProperty(navigator,'clipboard',{value:{writeText:async s=>{window.copied=s}}})")
    page.set_default_timeout(8500)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text[:140]) if m.type=="error" else None)

    def at(path, view):
        page.wait_for_function("v=>window.document.body.dataset.view===v", arg=view)
        assert page.url == BASE + path, (page.url, path)
        assert page.locator("main .tex-fallback").count()==0

    page.goto(BASE + "?paper=LingLiming")
    at("papers/?q=LingLiming", "radar")
    assert page.evaluate("activeList.length>0&&activeList.every(p=>p.auth.includes(LING))")
    assert not page.locator('footer [href*="group-work"]').count()
    assert page.locator("header .repo-link").get_attribute("href")=="https://github.com/MathScribe/integrable-systems-guide"
    assert page.evaluate("radar.every((p,i)=>!i||p.paperDate<=radar[i-1].paperDate)")
    total = page.evaluate("radar.length")
    page.goto(BASE + "resources/?section=research")
    page.locator('[data-resource=ling-scut] a[href$="/group-work/"]').click()
    at("group-work/", "group-work")
    assert page.evaluate("activeList.length===groupWorks.length")
    page.locator(".titlebar button[data-copy]").first.click()
    assert page.evaluate("window.copied") == BASE + "group-work/"
    page.goto(BASE+"resources/?section=mine")
    page.wait_for_function("()=>param.section==='mine'")
    page.goto(BASE+"#search?q=PRIVATE")
    page.wait_for_function("()=>current==='search'")
    page.goto(BASE+"about/?part=privacy")
    page.wait_for_selector("#metric-toggle")
    page.wait_for_timeout(100)
    assert [q["p"][0] for q,_,_ in calls]==[urlsplit(BASE).path+k+"/" for k in ["radar","resources","about"]], calls
    assert all(list(q)==["p"] and not ref and not cookie for q,ref,cookie in calls)
    page.click("#metric-toggle")
    assert page.evaluate("localStorage.getItem('skipgc')==='t'")

    main = [("", "home"), ("papers/", "radar"), ("brief/", "brief"),
            ("topics/", "problems"), ("resources/", "resources")]
    for path,view in main+[("group-work/","group-work"),("about/","about"),
                           ("editorial-policy/","about"),("sources/","about")]:
        page.goto(BASE+path)
        at(path,view)
        page.reload()
        at(path,view)
        if path in ("editorial-policy/", "sources/"):
            assert page.evaluate("document.activeElement.id")==("sources" if path=="sources/" else "policy")
    assert page.locator("#nav a").evaluate_all("els=>els.map(a=>a.href)")==[BASE+p for p,_ in main]
    for i,(path,view) in enumerate(main):
        page.locator("#nav a").nth(i).click()
        at(path,view)
        assert page.locator("#nav a").nth(i).get_attribute("aria-current")=="page"
    page.locator(".brand").click()
    at("", "home")
    page.go_back()
    at("resources/", "resources")
    page.go_forward()
    at("", "home")
    page.goto(BASE+"index.html#home")
    at("", "home")
    page.goto(BASE+"#radar")
    at("papers/","radar")
    page.fill("#filter","Ling Liming")
    page.wait_for_function("()=>param.q==='Ling Liming'")
    assert page.url==BASE+"papers/?q=Ling+Liming"
    page.reload()
    assert page.locator("#filter").input_value()=="Ling Liming"
    page.locator(".paper-name").first.click()
    page.locator(".pub .rowActions a").first.click()
    page.wait_for_selector(".paper-page")
    assert page.url.startswith(BASE+"#paper-")
    page.go_back()
    page.wait_for_selector(".pub .detail")
    page.goto(BASE+"#problems")
    at("topics/","problems")
    page.locator(".topic-index tbody tr th a").first.click()
    at("#problem?id=bo-resolution","problem")
    page.locator(".titlebar button[data-copy]").first.click()
    assert page.evaluate("window.copied") == BASE + "#problem?id=bo-resolution"
    page.locator(".question-toc a").nth(1).click()
    page.wait_for_function("()=>document.activeElement.id==='progress'")
    page.reload()
    page.wait_for_function("()=>document.activeElement.id==='progress'")
    assert page.url==BASE+"#problem?id=bo-resolution&part=progress"
    page.goto(BASE+"topics/#half-line-nls")
    at("#problem?id=half-line-nls","problem")
    page.goto(BASE+"topics/#retired")
    at("topics/","problems")
    page.goto(BASE+"?q=old#paper-arxiv-2612-10534")
    page.wait_for_selector(".paper-page")
    at("#paper-arxiv-2612-10534","paper-arxiv-2612-10534")
    page.goto(BASE+"?verify=probe")
    at("","home")
    assert len(calls)==3, calls
    context.close()
    nojs=browser.new_page(java_script_enabled=False, service_workers="block")
    nojs.route("**/*",intercept)
    nojs.goto(BASE+"radar-all.html")
    assert nojs.locator("article").count()==total
    assert not errors,errors
    print(f"Clean URLs, legacy bookmarks, mocked analytics, opt-out and {total} no-script records passed.")


if __name__=="__main__":
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument("site",type=Path)
    parser.add_argument("--channel",default="msedge")
    args=parser.parse_args()
    with sync_playwright() as pw:
        browser=pw.chromium.launch(channel=None if args.channel=="chromium" else args.channel,headless=True)
        try:
            check(browser,args.site.resolve())
        finally:
            browser.close()
