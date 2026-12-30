"""Offline regression tests for the current guide and portable edition."""
import argparse
from pathlib import Path
from playwright.sync_api import sync_playwright

HERE = Path(__file__).resolve().parents[1] / "guide"


def check(page, url, output):
    errors = []
    page.set_default_timeout(6000)
    page.on("pageerror", lambda e: errors.append(str(e)))
    page.on("console", lambda m: errors.append(m.text[:150]) if m.type == "error" else None)
    page.on("requestfailed", lambda req: errors.append((req.url[-100:], req.failure, page.url[-100:])))
    page.route("**/*", lambda route: route.continue_() if route.request.url.startswith("file:") else route.abort())
    page.goto(url)
    wait = page.wait_for_selector
    wait(".main-pubs")
    page.evaluate("document.fonts.ready")
    ev = page.evaluate
    loc = page.locator

    def visit(route, expected=None):
        page.goto(url + "#" + route)
        page.wait_for_function("s=>lastPath==='#'+s", arg=expected or route)

    def click(s):
        target = loc(s).first
        path = target.get_attribute("href")
        target.click()
        if path and path.startswith("#"):
            page.wait_for_function("s=>lastPath===s", arg=path)

    def shot(name):
        if output:
            ev("document.fonts.ready")
            page.wait_for_function("!document.querySelector('#message.show')")
            page.wait_for_timeout(100)
            page.screenshot(path=output / (name + ".png"),animations='disabled')

    def count(n):
        assert ev("activeList.length")==n,(page.url,ev("activeList.length"),n)

    summary=ev("""()=>({
      radar:radar.length, date:db.date, papers:papers.length, lastBatch:radar.filter(p=>p.batch).length,
      ling:groupWorks.length, shared:groupWorks.filter(p=>p.event).length, names:db.names.length,
      briefs:briefs.length, sources:briefs.flatMap(b=>b.sources).length, problems:problems.length, resources:db.resources.length
    })""")
    print('Inventory',summary,flush=True)
    assert summary==dict(radar=952,date='2026-12-29',papers=1043,lastBatch=26,ling=97,shared=6,
                         names=122,briefs=16,sources=29,problems=6,resources=61)
    assert ev("!db.study && !db.people && !CATALOG.dossiers")
    text=ev("JSON.stringify([db,CATALOG])")
    assert not any(t in text for t in ['CNM0031','研究提示词','在组时间','研究计划','人物调查',
        'zotero://','file://','会议ID','会议密码','内部资料','工作笔记','未公开','@scut.edu.cn'])
    assert ev("""!db.references && problems.every(q=>q.sections.length===2&&q.refs.length>=7&&
        q.opening&&q.scope&&topicParts(q).length===4&&q.sections.at(-1).key==='open')""")
    assert ev("""problems.every(q=>q.refs.every(r=>[r.url,r.extra].filter(Boolean).every(
        link=>new URL(link).protocol==='https:'))&&[q,...q.sections].every(s=>!s.demo||
        (s.supplement&&(s.demo===true||['boundary','peregrine','second','bo'].includes(s.demo)))))""")
    assert ev("""problems.every(q=>q.basis.length>0 && q.basis.every(b=>q.refs.includes(b.ref)&&b.where&&b.role&&b.by)
           && q.scopeCitations.length&&q.scopeCitations.every(k=>q.sources.has(k)))""")
    assert ev("""papers.every(p=>p.year&&(p.doi||p.ax)&&p.auth.every(a=>authors.has(a))&&
        [p.title,p.cn,p.lead,p.detail,p.method].every(v=>!v||!rich(v).includes('tex-fallback')))""")
    assert ev("""db.names.every(r=>r.refs.every(([id,k,a])=>P.get(id).authors[k-1]===a&&P.get(id).auth[k-1]===r.en))""")
    assert ev("papers.filter(p=>p.auth.includes(LING)).length===groupWorks.length&&groupWorks.every(p=>p.auth.includes(LING))")
    assert ev(r"""papers.every(p=>/[\u3400-\u9fff]/.test(p.cn)&&p.tags.length&&p.tags.every(k=>labels[k]))""")
    assert ev("""radar.every(p=>[p.title,p.cn].every(t=>searchPapers(radar,t).includes(p)))""")
    assert ev("""radar.every(p=>p.authors.every(s=>searchPapers(radar,s,'author').includes(p)))""")
    assert ev("""db.names.every(r=>r.refs.every(([id])=>searchPapers(papers,r.zh).includes(P.get(id))))""")
    assert ev("""radar.filter(p=>p.auth.some(a=>names[a])).length===136""")
    assert ev("""radar.flatMap(p=>p.auth.filter(a=>names[a])).length===213""")
    assert ev("""models.every(([id,label,aliases])=>{
      const expected=radar.filter(p=>p.tags.includes(id));
      return [label,...aliases.split('|')].every(v=>{
        const rows=searchPapers(radar,v);
        return topicByWord(v)===id&&rows.length===expected.length&&rows.every((p,i)=>p===expected[i]);
      })
    })""")
    assert ev("""Object.entries(db.tags).every(([id,label])=>searchPapers(radar,label).length===radar.filter(p=>p.dirs.includes(id)).length)""")
    assert ev("models.every(([k])=>radar.some(p=>p.tags.includes(k)))")
    assert ev("['凌黎明','Liming Ling','Li-Ming Ling','L. M. Ling','Ling Li-ming','Líng Límíng','LingLiming'].every(q=>searchPapers(radar,q).length===6)")
    assert ev("""db.names.every(r=>{
       const parts=fullNames.get(r.en).split(' '), rev=parts.pop()+parts.join('');
       const hits=searchPapers(papers,rev,'author');
       return r.refs.every(([id])=>hits.includes(P.get(id)))&&matchesByAuthor(rev).some(a=>a.name===r.en)
    })""")
    assert ev("searchPapers(radar,'Zhang Yi').length===2&&matchesByAuthor('ZhangYi').length===2")
    assert ev("searchPapers(radar,'凌黎明 DNLS').length===searchPapers(radar,'LingLiMing DNLS').length")
    assert ev("searchFor('LiuQingping')[0][1][0][0]==='刘青平 · Qingping Liu'")
    assert not loc('footer a[href*=group-work]').count()
    assert loc('header .repo-link').get_attribute('href')=='https://github.com/MathScribe/integrable-systems-guide'
    assert ev("radar.every((p,i)=>!i||radar[i-1].paperDate>=p.paperDate)")
    assert ev("radar.filter(p=>p.event==='major-revision').every(p=>p.version!=='v1'&&p.versions[p.version]===p.paperDate)")
    assert ev("biblio.get('2612.45347').paperDate==='2026-12-28'&&biblio.get('2612.45347').announced==='2026-12-29'")
    assert ev("biblio.get('2608.16296').paperDate==='2026-11-13'&&biblio.get('2608.16296').online==='2026-12-09'")
    assert ev("biblio.get('10.1103/vbsx-xyjm').paperDate==='2026-08-10'")
    assert ev("searchPapers(radar,'张翼').length===1&&searchPapers(radar,'张勇').length===2")
    assert ev("searchPapers(radar,'刘青平').some(p=>p.ax==='2612.44195')")
    assert ev("searchPapers(radar,'虞国富').some(p=>p.ax==='2612.44567')")
    assert ev("!searchPapers(radar,'李玉奇').length")
    assert ev("""searchPapers(radar,'Yi Zhang').length===2&&searchPapers(radar,'张翼')[0].ax==='2611.34522'
       && !names[biblio.get('2612.07029').auth.at(-1)]""")
    assert ev("""['Bo Yang','Yi Zhao','Jing Wang','Wei Liu','Jing Li','Jing Shen'].every(n=>!names[n])""")
    for zh,en,n in [('徐帅侠','Shuai-Xia Xu',3),('曲昊男','Haonan Qu',2),('张小凡','Xiao-Fan Zhang',1),
                    ('李上帅','Shang-Shuai Li',4),('苏铧杰','Huajie Su',2),('李媛','Yuan Li',2),
                    ('导数非线性薛定谔方程','DNLS',14),('离散非线性薛定谔方程','discrete NLS',10),
                    ('正散射','direct scattering',13),('反散射','IST',77),
                    ('修正散射','modified scattering',7),('非零边界条件','NZBCs',30),
                    ('概周期','almost periodic',4),('拟周期','quasi-periodic',10)]:
        assert ev("""([a,b,n])=>{const x=searchPapers(radar,a),y=searchPapers(radar,b);
            return x.length===n&&y.length===n&&x.every((p,i)=>y[i]===p)}""",[zh,en,n]),(zh,en)
    assert ev("""searchPapers(radar,'KP-I').length===3&&searchPapers(radar,'KP-II').length===6
       &&searchPapers(radar,'KdV').every(p=>p.tags.includes('kdv'))""")
    assert ev("Object.keys(CATALOG.remarks).every(id=>biblio.has(id)&&!rich(CATALOG.remarks[id]).includes('tex-fallback'))")
    assert loc('#nav a').all_text_contents()==['首页','研究论文','研究简报','研究专题','学术资源']
    assert loc('.brief-index a').count()==6 and loc('.favorite-links a').count()>=5
    shot('home')
    # A wider reading area should enlarge both columns while keeping a compact first screen.
    original_size = page.viewport_size
    for w,h,n,topics in [(1366,768,13,3),(1915,923,13,3),(1920,1000,15,4),
                          (1920,1080,16,5),(2560,1440,19,6)]:
        page.set_viewport_size({'width':w,'height':h})
        assert loc('.main-pubs .pub:visible').count()==n
        assert loc('.homebody aside>.issue:visible').count()==topics
        assert ev('document.documentElement.scrollWidth<=innerWidth')
        if w>=1915:
            assert ev("parseFloat(getComputedStyle($('.paper-name')).fontSize)>=17")
            assert ev("parseFloat(getComputedStyle($('.mini .authors')).fontSize)>=15")
            assert ev("$('#content').clientWidth>=innerWidth*.8")
        if w==1915:
            assert ev("""()=>{
              const bottom=Math.max(...['.main-pubs .bottomline','.favorite-links'].map(s=>$(s).getBoundingClientRect().bottom));
              const f=$('footer').getBoundingClientRect();
              return f.bottom<=innerHeight+1&&f.top-bottom>=12&&f.top-bottom<=85;
            }""")
            shot('home-wide')
    click('.main-pubs .paper-name')
    page.set_viewport_size(original_size)
    assert loc('.main-pubs .detail:visible').count()==1
    click('.main-pubs .paper-name')
    click('.main-pubs .bottomline a:first-child')
    assert loc('.main-pubs .pub:visible').count()==26
    click('.main-pubs .bottomline a:first-child')
    assert loc('.main-pubs .pub:visible').count()==13
    click('.brief-index a')
    # Brief navigation and citations
    wait('#brief-almost-periodic')
    assert ev("document.activeElement.id==='brief-almost-periodic'")
    click('#brief-almost-periodic .star')
    click('#saved')
    wait('.saved-row')
    page.reload()
    click('.saved-row .star')
    wait('.empty')
    visit('brief')
    # Grouped briefs and the Benjamin–Ono topic
    assert loc('.brief-entry[data-tier=focus]').count()==7
    assert loc('.brief-entry[data-tier=reading]').count()==9
    assert loc('.digest-record').count()==29 and loc('.brief-jump').count()==3
    assert not loc('.digest-note,[data-digest],.digest-subject [aria-expanded]').count()
    assert loc('.digest-subject a.digest-title[href^="#problem?id="]').count()==3
    assert loc('.digest-subject span.digest-title').count()==13
    assert '背景与进展' not in loc('.digest-table').inner_text()
    assert loc('.digest-table thead th').all_text_contents()==['研究主题','研究背景','日期','作者','主要进展','来源与原文']
    assert loc('.digest-detail:visible,.digest-note:visible,.digest-prior:visible,.tex-fallback').count()==0
    assert ev("new Set(briefs.flatMap(b=>b.works)).size===29")
    assert ev("briefs.every(b=>b.dates.every((d,i)=>d===sourceDate(b.works[i],b.sources[i])&&d<=b.dates[0]))")
    assert ev("briefs.flatMap(b=>b.dates).filter(d=>d<'2026-12').length===17")
    assert ev("""briefs.every(b=>b.works.every((p,i)=>p.event&&p.date<=b.updated&&
       (b.sources[i]===p.doi||b.sources[i].startsWith(p.ax+'v'))))""")
    assert ev("briefs.every(b=>b.linked.every(q=>q.updates.includes(b.id)))")
    assert ev("""briefs.every(b=>{
      const group=document.getElementById('brief-'+b.id);
      const entries=group.querySelectorAll('button.brief-result');
      const sources=group.querySelectorAll('.brief-source .ext');
      const pdfs=group.querySelectorAll('.brief-source a[href*="/pdf/"]');
      return entries.length===b.works.length&&sources.length===entries.length&&b.works.every((p,i)=>
        entries[i].dataset.work===p.id&&entries[i].offsetWidth>0&&sources[i].target==='_blank'&&
        pdfs[i].href==='https://arxiv.org/pdf/'+(b.sources[i]===p.doi?p.ax:b.sources[i])&&
        sources[i].href===(b.sources[i]===p.doi?'https://doi.org/':'https://arxiv.org/abs/')+b.sources[i]);
    })""")
    assert loc('.brief-source [href*="doi.org"]').count()==3
    assert loc('[data-id=paper-arxiv-2609-16414] time').get_attribute('datetime')=='2026-09-19'
    assert '2026-09-19' in loc('[data-id=paper-arxiv-2609-16414] time').get_attribute('title')
    assert loc('#brief-bo-weight .digest-record').count()==4
    assert loc('#brief-half-wave .digest-record').count()==2
    def check_table():
        assert ev("""()=>$$('.brief-entry').every(b=>{
          const rows=b.querySelectorAll('.digest-record,.digest-detail:not([hidden])');
          const edge=$('.digest-table').getBoundingClientRect().right;
          return b.querySelector('.digest-subject').rowSpan===rows.length &&
            Array.from(b.querySelectorAll('.brief-source')).every(td=>Math.abs(td.getBoundingClientRect().right-edge)<3);
        })""")
    check_table()
    shot('brief')
    click('[data-key=titles]')
    assert loc('.digest-paper-title').count()==29
    click('[data-key=prior]')
    assert loc('#brief-bo-weight .prior-list a').count()==4
    check_table()
    assert loc('#brief-bo-weight .digest-title').get_attribute('href')=='#problem?id=bo-resolution'
    assert loc('#brief-bo-weight .detail').count()==0
    loc('#brief-bo-weight').evaluate("e=>e.scrollIntoView({block:'start'})")
    shot('brief-background')
    click('#brief-bo-weight .brief-result')
    wait('#brief-bo-weight .detail')
    check_table()
    assert loc('#brief-bo-weight .digest-prior:visible').count()==1
    click('.toggle-lang')
    assert loc('#brief-bo-weight .detail:visible').count()==1
    assert 'Direct and inverse scattering' in loc('#brief-bo-weight .digest-paper-title').first.inner_text()
    click('.toggle-lang')
    click('#brief-bo-weight .digest-detail .rowActions a')
    wait('.paper-page')
    assert page.url.endswith('#paper-arxiv-2612-41256')
    click('.subline a[href*="item=bo-weight"]')
    assert ev("document.activeElement.id==='brief-bo-weight'")
    shot('brief-bo')
    click('#brief-bo-weight .brief-jump')
    wait('.statement')
    assert loc('.references li').count()==23
    assert '2026' not in loc('.titlebar').inner_text()
    assert loc('a[href*="item=bo-weight"]').count()==1
    assert loc('#comparison tbody tr').count()==9
    assert loc('#comparison tbody td sup a').count()==9
    assert ev("""$$('#comparison tbody th>time').map(el=>el.dateTime).join(',')===
        '2025-02-19,2026-06-02,2026-06-11,2026-08-06,2026-08-07,2026-09-28,2026-09-30,2026-10-28,2026-12-24'""")
    assert loc('#comparison tbody small time').count()==4
    assert loc('#open a[href*="ref-self"]').count()>=2
    assert loc('#statement a[href*="ref-saut"]').count()==1
    assert loc('#progress a[href*="ref-pti"]').count()>=1
    assert loc('#ref-ggm a[href*="#page=2"]').count()==1
    assert ev("!document.querySelector('.statement').innerText.includes('[[')")
    assert ev("briefByID.get('bo-weight').works.every(w=>problemsByID.get('bo-resolution').refs.some(r=>r.id===w.id))")
    shot('bo-topic')
    click('.question-toc a[href*="part=open"]')
    assert ev("document.activeElement.id==='open'")
    shot('bo-open')
    click('#open a[href*="ref-self"]')
    assert ev("document.activeElement.id==='ref-self'")
    assert loc('#ref-self [href*="2606.02989v1#page=10"]').count()==1
    click('.question-toc a[href*="part=progress"]')
    shot('bo-progress')
    assert loc('#comparison[open]').count()==0
    click('#comparison summary')
    assert loc('#comparison[open]').count()==1
    assert '2026-05-25' in loc('#comparison tr:has([href*="ref-pt"])').first.inner_text()
    loc('#comparison').evaluate("e=>e.scrollIntoView({block:'start'})")
    shot('bo-comparison')
    click('#comparison a[href*="ref-fr"]')
    assert ev("document.activeElement.id==='ref-fr'")
    assert '2612.41256v1' in loc('#ref-fr a').first.get_attribute('href')
    visit('problem?id=bo-resolution&part=example')
    assert ev("document.activeElement.id==='example' && document.activeElement.open")
    assert ev("waveFigures.boPair(0,0)===2/3&&waveFigures.boSum(0,0)===6")
    assert ev("""[1,2].every(c=>[0,.25,-.5].every(x=>
       Math.abs(waveFigures.boPair(1e6*c+x,1e6)-2*c/(1+c*c*x*x))<.0001))""")
    shot('bo-example')
    loc('.wave-demo input').fill('48')
    assert ev("Math.abs(waveFigures.boPair(96,48)-4)<0.15")
    shot('bo-separated')
    click('[data-reset-profile]')
    assert '0.667' in loc('.profile-data output').inner_text()
    click('aside a[href*="item=bo-weight"]')
    click('.digest-switch a[href*="tier=reading"]')
    assert loc('.brief-entry').count()==9
    shot('brief-reading')
    click('#brief-kpii-scattering .brief-result')
    wait('#brief-kpii-scattering .detail')
    assert loc('#brief-kpii-scattering .digest-detail:visible').count()==1
    click('#brief-kpii-scattering .digest-detail .rowActions a')
    wait('.paper-page')
    assert page.url.endswith('#paper-arxiv-2610-13753')
    page.go_back()
    wait('#brief-kpii-scattering .detail')
    page.fill('#filter','10.1103/sz13-9shg')
    assert loc('.brief-entry').count()==1 and loc('#brief-ballistic').count()==1
    page.fill('#filter','')
    click('.digest-switch a[href*="tier=focus"]')
    assert loc('.brief-entry').count()==7
    page.fill('#filter','Reshetikhin')
    assert loc('.brief-entry').count()==1 and loc('#brief-spin-test').count()==1
    visit('brief')
    click('#all-briefs')
    assert loc('.digest-detail:visible').count()==29 and loc('.digest-prior:visible').count()==0
    check_table()
    assert not loc('.tex-fallback').count()
    click('#all-briefs')
    check_table()
    page.select_option('.sel-area','ist')
    assert loc('.brief-entry').count()==5
    page.fill('#filter','Frank')
    assert loc('.brief-entry').count()==1 and loc('.digest-record').count()==4
    click('[data-key=only]')
    assert loc('.digest-record').count()==1
    page.select_option('.sel-period','2026-09')
    assert loc('.empty').count()==1
    click('.brief-tools a[href="#brief"]')
    page.select_option('.sel-kind','journal')
    click('[data-key=only]')
    assert loc('.digest-record').count()==3
    click('.brief-tools a[href="#brief"]')
    assert loc('.sel-period option').count()==8
    for month in range(6,13):
        period=f'2026-{month:02d}'
        page.select_option('.sel-period',period)
        assert ev("""m=>$$('.brief-entry').length>0&&$$('.brief-entry').every(row=>
              briefByID.get(row.dataset.brief).months.includes(m))""",period)
        if month in (6,9,11):
            assert loc('#brief-nakamura .digest-record').count()==3
    page.select_option('.sel-period','2026-06')
    shot('brief-june')
    page.fill('#filter','Nakamura')
    assert loc('.brief-entry').count()==1
    visit('brief?view=time','brief')
    visit('brief?open=1','brief')
    visit('brief?item=rogue-recurrence','paper-arxiv-2607-23151')
    wait('.paper-page')
    visit('brief?item=airy')
    assert loc('#brief-airy .brief-result').count()==2
    click('#brief-airy .brief-result')
    click('#brief-airy .digest-detail .rowActions a')
    wait('.paper-page')
    click('.subline a[href*="item=airy"]')
    wait('#brief-airy')
    page.go_back()
    wait('.paper-page')
    visit('brief?month=2026-12','brief')
    click('a.brief-jump[href*="three-soliton"]')
    wait('.statement')
    assert loc('.references li').count()==9
    assert ev("problemsByID.get('three-soliton').originRef.url.endsWith('1.527815')")
    shot('hirota')
    assert loc('#example[open]').count()==0
    click('#example summary')
    assert ev("coefficient([1,2,3,4],3)==='-248832/6125'")
    assert '非零' in loc('output').last.inner_text()
    page.select_option('.calculation [name=power]','1')
    assert '为零' in loc('output').last.inner_text()
    page.select_option('.calculation [name=power]','5')
    assert ev("coefficient([1,2,3,4],5)==='-3087507456/1500625'")
    page.select_option('.calculation [name=momentum]','1,3,5,7')
    assert '为零' in loc('output').first.inner_text() and '非零' in loc('output').last.inner_text()
    loc('.calculation').scroll_into_view_if_needed()
    shot('calculation')
    click('#example sup a[href*="ref-gp"]')
    assert ev("document.activeElement.id==='ref-gp'")
    assert '2511.18466' in loc('#ref-gp a').first.get_attribute('href')
    click('aside a[href*="item=hirota"]')
    wait('#brief-hirota')
    assert loc('#brief-hirota .brief-result').count()==3
    shot('hirota-brief')
    visit('brief?item=almost-periodic')
    click('#brief-almost-periodic .brief-jump')
    wait('.statement')
    assert loc('.statement .references li').count()==11
    assert ev("problemsByID.get('kdv-ap').originRef.url.endsWith('0712.0849v1')")
    assert ev("problems.every(q=>!questionText(q).includes('[['))")
    assert loc('a[href*="2612.10534v2"]').count()>=1
    assert ev("searchFor('Hietarinta').some(([k,list])=>k==='研究专题'&&list.some(t=>t[1].includes('three-soliton')))")
    shot('deift')
    visit('problem?id=kdv-ap&part=construction')
    assert ev("document.activeElement.id==='construction'&&document.activeElement.open")
    shot('deift-proof')
    click('aside a[href*="item=almost-periodic"]')
    wait('#brief-almost-periodic')
    visit('problems')
    assert loc('.topic-index tbody tr').count()==6
    assert loc('.topic-index tbody tr th a').all_text_contents()==ev('problems.map(q=>q.title)')
    assert loc('.topic-index .index-basis').count()==6
    assert loc('.topic-index tbody tr').first.locator('.index-basis a').count()==2
    assert loc('.index-basis a[href*="ref-btpre"]').inner_text()=='预印本（2010）'
    assert loc('.index-basis a[href*="ref-again"]').inner_text()=='问题重述（2017）'
    assert '2026' not in loc('.topic-index tbody tr').first.inner_text()
    assert 'Saut' in loc('.topic-index tbody tr').first.inner_text()
    assert ev("$$('.topic-index tbody tr').every((el,i)=>el.querySelectorAll('.index-basis a').length===problems[i].basis.length)")
    assert loc('.topic-switch [aria-current]').inner_text()=='紧凑'
    shot('problems')
    click('.topic-switch a[href*="view=detail"]')
    assert loc('.question-block').count()==6
    assert loc('.question-block .topic-basis').count()==6
    assert ev("""$$('.question-block').every((el,i)=>{
        const q=problems[i];
        return topicParts(q).every(s=>$$('.rowActions a',el).some(a=>
          a.hash===questionLink(q,s.key)&&a.textContent.startsWith(s.title)))&&
          $$('p sup a',el).length===q.scopeCitations.length
    })""")
    assert '2026' not in loc('.question-block').first.inner_text()
    shot('problems-detail')
    click('.question-block a[href*="part=comparison"]')
    assert ev("document.activeElement.id==='comparison' && document.activeElement.open")
    click('.crumb a[href*="problems"]')
    click('.question-block a[href*="part=open"]')
    wait('#open')
    assert ev("document.activeElement.id==='open'")
    click('.crumb a[href*="problems"]')
    assert loc('.topic-switch [aria-current]').inner_text()=='详细'
    click('.topic-switch a[href="#problems"]')
    click('.topic-index tr a[href*="part=references"]')
    assert ev("document.activeElement.id==='references'")
    click('.crumb a[href="#problems"]')
    assert loc('.topic-index tbody tr').count()==6
    visit('problem?id=catastrophe-spikes')
    assert loc('.references li').count()==11
    assert loc('.statement .chapter').count()==4
    assert loc('.question-toc a').count()==4
    assert loc('.statement .chapter h2').all_text_contents()==['研究背景与猜想','普通梯度灾变下的三倍律','退化情形与五倍峰高','参考文献']
    assert loc('.references h3,.topic-history,.topic-summary').count()==0
    assert loc('.answer.conjecture .katex-display').count()==1
    assert loc('.statement details.wave-demo').count()==2
    assert not loc('.statement details.wave-demo[open]').count()
    assert ev("""()=>{const q=problemsByID.get('catastrophe-spikes'),t=questionText(q);
      return !t.includes('[[')&&t.includes('奇数倍峰高猜想（Bertola–Tovbis）')&&
        q.sections.every(s=>t.includes(s.supplement.body.split('[[')[0]))}""")
    assert '10.1002/cpa.21445' in loc('#ref-bt a').first.get_attribute('href')
    assert '猜想 6.5' in loc('#ref-bt').inner_text() and '猜想 6.1' in loc('#ref-btpre').inner_text()
    assert '猜想 6.5' in loc('.topic-basis').inner_text() and '猜想 6.1' in loc('.topic-basis').inner_text()
    assert ev("searchFor('Bertola').some(([k,rows])=>k==='研究专题'&&rows.some(e=>e[1].includes('catastrophe-spikes')))")
    shot('odd-peaks')
    click('.question-toc [href*="part=open"]')
    assert ev("document.activeElement.id==='open'")
    shot('odd-open')
    click('.question-toc [href*="part=timeline"]')
    shot('odd-progress')
    click('#profile summary')
    wait('#profile .profile-data')
    assert loc('#second[open]').count()==0
    loc('#profile').evaluate("e=>e.scrollIntoView({block:'center'})")
    assert ev("waveFigures.peak(0,0)===3 && Math.abs(waveFigures.peak(Math.sqrt(3)/2,0))<1e-12")
    assert '= 3' in loc('#profile .profile-data output').inner_text()
    shot('peregrine')
    page.select_option('#profile select','intensity')
    assert '= 9' in loc('#profile .profile-data output').inner_text()
    loc('#profile input').fill('0.5')
    assert '= 2.6' in loc('#profile .profile-data output').inner_text()
    click('#profile [data-reset-profile]')
    assert '= 3' in loc('#profile .profile-data output').inner_text()
    click('#profile summary')
    assert loc('.wave-demo[open]').count()==0
    visit('problem?id=catastrophe-spikes&part=second')
    wait('#second .profile-data')
    assert ev("document.activeElement.id==='second'")
    assert ev("waveFigures.second(0,-1/12)===5&&Math.abs(waveFigures.second(0,0)-49/13)<1e-13")
    assert ev("""()=>{
        for(const a of [-5/3,-1/12,0,1/4,5/3])for(let j=-80;j<=80;j++){
          const x=.5+j/20;
          const phi=24*(3*x-6*x*x+4*x**3-2*x**4+6*a*(1-2*x+x*x)-6*a*x*x);
          const psi=9-36*x+72*x*x-72*x**3+72*x**4-48*x**5+16*x**6+48*a*(3*x*x-2*x**3)+144*a*a;
          if(Math.abs(waveFigures.second(x-.5,a)-Math.abs(1+phi/psi))>1e-11)return false;
        }return true
    }""")
    assert '3.769' in loc('#second .profile-data output').inner_text()
    shot('second-order')
    loc('#second input').fill('-1')
    assert '= 5' in loc('#second .profile-data output').inner_text()
    click('#second [data-reset-profile]')
    assert '3.769' in loc('#second .profile-data output').inner_text()
    assert not loc('aside a[href*="item=rogue-recurrence"]').count()
    assert loc('.references [href*="2607.23151"]').count()>0
    for name,old,new in ev("problems.flatMap(q=>Object.entries(q.aliases).map(([key,to])=>[q.id,key,to]))"):
        path='problem?id='+name+'&part='
        visit(path+old,path+new)
        assert ev("document.activeElement.id")==new, (name,old,new)
    visit('problem?id=catastrophe-spikes&part=profile')
    wait('#profile .profile-data')
    click('#profile a[href*="ref-bt"]')
    assert ev("document.activeElement.id==='ref-bt'")
    visit('problem?id=half-line-nls&part=standing')
    assert loc('.references li').count()==9
    assert loc('#timeline .theorems tbody tr').count()==3
    assert loc('#timeline time').count()==0
    assert ev("[1,1.5,2,3].every(k=>[1,-1].every(s=>Math.abs(waveFigures.stationary(0,k,s)-1)<1e-12))")
    loc('.wave-demo input').fill('1')
    assert 'ω = -1' in loc('.profile-data output').inner_text()
    loc('.wave-demo input').fill('2')
    assert '-1.732' in loc('.profile-data output').inner_text()
    shot('standing-waves')
    visit('problem?id=dubrovin-universality&part=balance')
    assert loc('.references li').count()==8 and loc('#balance[open] .katex-display').count()==2
    shot('dubrovin')
    for id in ev('problems.map(p=>p.id)'):
        visit('problem?id='+id)
        ev("window.scrollTo(0,0)")
        assert loc('.references a').count()>=3
        assert loc('.tex-fallback').count()==0
        assert ev("""()=>$$('.basis-item').every((row,i)=>{
          const ref=problemsByID.get(param.id).basis[i].ref;
          return row.querySelector('.ext').href===ref.url&&
            row.querySelector('.basis-ref').hash===questionLink(problemsByID.get(param.id),'ref-'+ref.key)
        })""")
        assert loc('.question-toc a').count()==4
        assert loc('.statement .chapter h2').all_text_contents()==loc('.question-toc a').evaluate_all(
            "links=>links.map(a=>a.lastChild.textContent)")
        assert loc('.statement details[open],.statement h3,.topic-summary,.topic-history').count()==0
        assert loc('.statement .references').count()==1
        assert ev("""()=>{
            const q=problemsByID.get(param.id),t=questionText(q);
            const cites=new Set($$('.statement sup a').map(a=>split(a.hash)[1].part));
            return !t.includes(q.scope)&&q.refs.every(r=>cites.has('ref-'+r.key)&&t.includes(r.url))
              &&topicParts(q).every(s=>!s.supplement||t.includes(s.supplement.title));
        }""")
        shot('intro-'+id)
        assert loc('#open sup a').count()>0
        click('.topic-basis .basis-ref')
        assert ev("document.activeElement.id==='ref-'+problemsByID.get(param.id).basis[0].key")
        click('.question-toc [href*="part=open"]')
        assert ev("document.activeElement.id==='open'")
        shot('status-'+id)
        assert ev("""()=>!document.querySelector('.statement').innerText.includes('$')&&
              !document.querySelector('.statement').innerText.includes('[[')&&
              $$('.statement sup a,.question-toc a').every(a=>document.getElementById(split(a.hash)[1].part))""")
        for part,parent in ev("topicParts(problemsByID.get(param.id)).filter(s=>s.supplement).map(s=>[s.supplement.key,s.key])"):
            visit('problem?id='+id+'&part='+part)
            assert ev("document.activeElement.id")==part
            assert ev("document.activeElement.open&&$$('.statement details[open]').length===1")
            assert loc('.question-toc .here').get_attribute('href').endswith('part='+parent)
            click('#'+part+' summary')
            assert loc('.statement details[open]').count()==0
    visit('search?q=KMP')
    assert loc('.hit[href*="item=local-time"]').count()==0
    assert loc('.hit[href*="paper-arxiv-2612-38616"]').count()==1
    visit('search?q=Reshetikhin')
    assert loc('.hit[href*="item=spin-test"]').count()==1
    visit('home')
    page.keyboard.press('/')
    page.fill('#query','凌黎明')
    wait('#suggest a')
    page.keyboard.press('ArrowDown')
    page.keyboard.press('Enter')
    wait('.sel-co')
    count(6)
    click('.titlebar a[href="#group-work"]')
    wait('.bio')
    count(97)
    shot('ling')
    for key,n in [('journal',90),('preprint',6),('reply',1)]:
        page.select_option('.sel-type',key)
        count(n)
    page.select_option('.sel-type','')
    page.select_option('.sel-co','Yubin Huang')
    count(4)
    page.select_option('.sel-journal','Journal of Differential Equations')
    count(1)
    with page.expect_download() as download:
        click('[data-act=export]')
    bib=download.value.path().read_text('utf-8')
    assert '10.1016/j.jde.2026.114789' in bib and 'Zixuan Deng and Yubin Huang and Liming Ling' in bib
    click('.tabs a[href*="view=co"]')
    wait('.authorgrid')
    page.fill('#filter','Miller')
    click('.authorgrid a[href*="Peter+D.+Miller"]')
    wait('.focus-line')
    assert ev("current==='group-work' && activeList.every(p=>p.auth.includes('Peter D. Miller'))")
    visit('radar')
    count(952)
    assert loc('.lit-head span').all_text_contents()==['日期','题名','作者','来源与原文']
    assert loc('.facets select').count()==5
    assert ev("document.querySelector('.paper-name span').innerHTML===rich(radar[0].cn)")
    shot('literature')
    click('.paper-name')
    wait('.pub .detail')
    click('.toggle-lang')
    assert loc('.pub .detail').count()==1 and loc('.pub .original').first.inner_text()==ev('radar[0].cn')
    assert ev("""()=>{const e=document.createElement('span'); e.innerHTML=rich(plain(radar[0].title));
       return document.querySelector('.paper-name span').isEqualNode(e)}""")
    assert '凌黎明' in loc('[data-id=paper-arxiv-2612-44195] .authors').inner_text()
    click('.toggle-lang')
    click('.paper-name')
    page.select_option('.sel-model','manakov')
    count(6)
    assert loc('.sel-wave [value=breather]').text_content().endswith('(3)')
    page.select_option('.sel-wave','breather')
    count(3)
    assert loc('.active-criterion').count()==2
    assert ev("activeList.every(p=>p.tags.includes('breather')&&p.tags.includes('manakov'))")
    shot('filter')
    click('.active-criterion:last-child')
    count(6)
    visit('radar?model=nls&method=rh&background=step')
    count(2)
    assert ev("searchPapers(radar,'NLS RHP 阶跃').every(p=>activeList.includes(p))")
    with page.expect_download() as download:
        click('[data-act=export]')
    subset=download.value.path().read_text('utf-8')
    assert subset.count('eprint = {')==2 and '2603.02855' in subset and '2608.06889' in subset
    visit('radar')
    page.select_option('.sel-scope','author')
    page.fill('#filter','徐帅侠')
    count(3)
    page.select_option('.sel-scope','title')
    count(0)
    page.fill('#filter','导数 NLS')
    assert ev("activeList.length&&activeList.every(p=>has(p.titles,norm('导数 NLS')))")
    page.select_option('.sel-scope','text')
    page.fill('#filter','逆散射')
    assert ev("activeList.length&&activeList.every(p=>has(p.literal,norm('逆散射')))")
    visit('radar?topic=structure','radar?dir=structures')
    count(398)
    visit('radar')
    page.select_option('.sel-when','batch')
    count(26)
    assert ev("activeList.every(p=>p.date==='2026-12-29')")
    page.select_option('.sel-when','range')
    page.fill('[data-key=from]','2026-12-15')
    page.fill('[data-key=to]','2026-12-15')
    assert ev("activeList.length&&activeList.every(p=>p.paperDate==='2026-12-15')")
    visit('radar')
    for q in ('2612.44195','https://arxiv.org/pdf/2612.35928v1.pdf','https://doi.org/10.1111/sapm.70340'):
        page.fill('#filter',q)
        count(1)
    page.fill('#filter','凌黎明')
    count(6)
    assert loc('.focus-line a[href="#group-work"]').count()==1
    visit('radar?page=2')
    loc('.paper-name').nth(18).click()
    click('.rowActions a')
    wait('.paper-page')
    page.go_back()
    wait('.pub .detail')
    assert loc('.pub .detail').count()==1 and ev('scrollY')>0
    visit('radar')
    click('.display a:last-child')
    page.wait_for_function("document.querySelectorAll('.pub .detail').length===25")
    visit('radar')
    click('.columns summary')
    for key in ['model','question','method','units','kind']:
        click(f'input[data-column="{key}"]')
    assert loc('.lit-head span').count()==9
    page.reload()
    wait('.wide .col-method')
    click('.columns summary')
    click('[data-reset-cols]')
    assert loc('.lit-head span').count()==4
    visit('topics')
    assert loc('.facet-link').count()==ev('models.length+Object.keys(db.tags).length')
    assert ev("""$$('.facet-link').every(link=>{
      const [,p]=split(link.hash);
      const byTag=radar.filter(row=>p.dir?row.dirs.includes(p.dir):row.tags.includes(p.topic));
      return byTag.length===Number(link.lastElementChild.textContent)&&byTag.length>0;
    })""")
    shot('topics')
    visit('topics?group=1')
    click('a[href="#radar?topic=dnls"]')
    assert ev("activeList.length&&activeList.every(p=>p.event&&p.tags.includes('dnls'))")
    assert not loc('.context-links a[href*="item=dnls-floquet"]').count()
    visit('radar?topic=bo')
    wait('.context-links a[href*="item=bo-weight"]')
    assert ev("activeList.length&&activeList.every(p=>p.event&&p.tags.includes('bo'))")
    page.select_option('.sel-model','')
    count(952)
    visit('resources')
    assert loc('[data-resource]').count()==49 and loc('.resource-block').count()==7
    assert loc('.resource-lines a[href*="codeberg"]').count()==0
    assert loc('.site-children a[href*="dlmf.nist.gov"]').count()==4
    assert loc('.sec-learn a[href*="codeberg"]').count()==0
    assert loc('.sec-review a[href*="0712.0849"]').count()==1
    assert loc('[data-resource=hietarinta] a[href="https://arxiv.org/pdf/solv-int/9708006"]').count()==1
    assert loc('[data-resource=hietarinta] .site-children a[href*="doi.org/10.1063/"]').count()==4
    assert not loc('[href*="users.utu.fi/hietarin"]').count()
    shot('resources')
    assert not loc('a[href="#group-work"]').count()
    click('.other-links a[href*="section=research"]')
    assert loc('[data-resource=ling-scut] a[href="#group-work"]').count()==1
    shot('researchers')
    click('[data-resource=ling-scut] a[href="#group-work"]')
    count(97)
    visit('resources?section=directory','resources?section=research')
    page.fill('#filter','LingLiming')
    wait('[data-resource=ling-scut] a[href="#group-work"]')
    visit('resources')
    click('.other-links a[href*="section=notes"]')
    assert loc('.sec-notes a[href*="codeberg"]').count()==2
    visit('resources')
    click('a[href="#resources?section=sites"]')
    shot('sites')
    assert loc('.link-row').count()==2 and loc('.site-children a').count()==2
    visit('resources')
    page.fill('#filter','Riemann')
    assert 2<=loc('.link-row').count()<15
    click('[data-resource=perry-home] .star' if loc('[data-resource=perry-home]').count() else '.link-row .star')
    page.fill('#filter','')
    click('.book-tools a[href*="star=1"]')
    assert loc('.link-row').count()==1
    click('.link-row .star')
    wait('.empty')
    click('[data-new-link]')
    wait('dialog')
    page.fill('[name=label]','My test <strong> & "bookmark"')
    page.fill('[name=link]','javascript:alert(1)')
    click('.save-site')
    assert loc('dialog').is_visible()
    page.fill('[name=link]','https://example.org/paper?id=1&x=2')
    click('.save-site')
    wait('.edit-link')
    assert '<strong>' in loc('.link-row').inner_text() and loc('.link-row strong').count()==0
    page.reload()
    click('.edit-link')
    page.fill('[name=label]','A test resource')
    click('.save-site')
    click('#saved')
    wait('.saved-row')
    assert 'A test resource' in loc('.saved-row').inner_text()
    click('a[href*="section=mine"]')
    click('.edit-link')
    click('[data-remove]')
    click('[data-remove]')
    wait('.empty')
    visit('authors','radar')
    visit('subject?id=long-time','radar?topic=long')
    if url==(HERE/"index.html").as_uri():
        for old,route in [('papers','radar'),('brief','brief'),('group-work','group-work'),('resources','resources'),('topics','problems'),
                          ('about','about'),('editorial-policy','about?part=policy'),('sources','about?part=sources')]:
            page.goto((HERE/old/'index.html').as_uri())
            page.wait_for_function("path=>lastPath==='#'+path",arg=route)
            wait('#content h1')
            page.wait_for_function("()=>document.querySelector('.brand img')?.naturalWidth>0")
        page.goto((HERE/'topics'/'index.html').as_uri()+'#half-line-nls')
        page.wait_for_function("()=>lastPath==='#problem?id=half-line-nls'")
        wait('.statement')
        page.wait_for_function("()=>document.querySelector('.brand img')?.naturalWidth>0")
        click('#saved')
        wait('.titlebar')
        assert ev("current==='saved'")
    page.goto(url+'?paper=DNLS')
    page.wait_for_function("()=>current==='radar'&&param.q==='DNLS'")
    page.goto(url+'?q=LingLiming&batch=major-revision')
    page.wait_for_function("()=>current==='radar'&&param.when==='batch-major-revision'&&param.q==='LingLiming'")
    page.goto(url+'?batch=new-preprint')
    page.wait_for_function("()=>current==='radar'&&activeList.length===22&&activeList.every(p=>p.event==='new-preprint'&&p.batch)")
    page.goto(url+'?period=custom&from=2026-12-15&to=2026-12-15')
    page.wait_for_function("()=>current==='radar'&&param.when==='range'&&activeList.length>0&&activeList.every(p=>p.paperDate==='2026-12-15')")
    page.goto(url+'#home')
    page.wait_for_function("()=>current==='home'")
    routes=ev("""()=>{
      const routes=['home','radar','brief','brief?view=time','about','resources','topics','problems','problems?view=detail','saved','group-work',
        ...briefs.map(b=>b.path.slice(1)),...problems.map(p=>'problem?id='+p.id),
        ...models.map(([id])=>'radar?topic='+id),...authorList.map(a=>authorPath(a.name).slice(1)),...papers.map(p=>p.id)];
      const issues=[];
      for(const route of routes){
        try{
          [current,param]=split('#'+route);
          const body=view();
          if(body.includes('没有找到这条记录')||body.includes('>undefined<')||body.includes('tex-fallback')||
            body.includes('href="undefined"')||body.includes('>NaN<')||body.includes('class="empty"')&&current==='author')
            issues.push(route);
        }catch(e){issues.push([route,String(e)])}
      }
      return {count:routes.length,issues:issues.slice(0,20)};
    }""")
    print("View rendering",routes,flush=True)
    assert not routes['issues']
    for w in (320,390,768,980,1440):
        page.set_viewport_size({'width':w,'height':875})
        for r in ['home','radar','radar?topic=kdv','radar?model=nls&method=rh&background=step','brief','brief?lang=en','brief?tier=reading','brief?item=almost-periodic',
                  'problem?id=kdv-ap','problem?id=kdv-ap&part=construction','problem?id=three-soliton','problem?id=three-soliton&part=example','resources?section=tools','resources?section=notes',
                  'brief?period=2026-06','brief?prior=1&titles=1','problem?id=bo-resolution','problem?id=bo-resolution&part=example',
                  'problem?id=bo-resolution&part=comparison','problem?id=bo-resolution&part=open','problems?view=detail',
                  'problem?id=catastrophe-spikes','problem?id=catastrophe-spikes&part=open',
                  'problem?id=catastrophe-spikes&part=profile','problem?id=catastrophe-spikes&part=second',
                  'problem?id=catastrophe-spikes&part=timeline','problem?id=half-line-nls&part=standing',
                  'problems','problem?id=dubrovin-universality','problem?id=dubrovin-universality&part=balance','paper-arxiv-2612-44195','resources','group-work','topics','search?q=NLS','about']:
            visit(r)
            if ev('document.documentElement.scrollWidth-document.documentElement.clientWidth')>1:
                errors.append(f'overflow at {w} in {r}')
            if w==390 and r in ('home','brief','resources','radar','problems'):
                shot('mobile-'+r)
            if w==390 and r=='problem?id=bo-resolution&part=comparison':
                shot('mobile-bo-comparison')
            if w==390 and r=='problem?id=bo-resolution&part=open':
                shot('mobile-bo-open')
            if w==390 and r=='problem?id=bo-resolution&part=example':
                shot('mobile-bo-example')
            if w==390 and r=='problem?id=catastrophe-spikes&part=second':
                shot('mobile-second')
            if w==390 and r=='problem?id=catastrophe-spikes':
                shot('mobile-odd-peaks')
            if w==390 and r=='problem?id=catastrophe-spikes&part=timeline':
                shot('mobile-odd-progress')
            if r=='problem?id=bo-resolution':
                assert ev("!document.querySelector('.statement').innerText.includes('[[')")
                if w==390:
                    shot('mobile-bo-topic')
            if r=='brief?prior=1&titles=1':
                if loc('#brief-bo-weight .brief-result').first.get_attribute('aria-expanded')!='true':
                    click('#brief-bo-weight .brief-result')
                wait('#brief-bo-weight .detail')
                assert ev('document.documentElement.scrollWidth<=innerWidth+1')
                if w==390:
                    shot('mobile-brief-wave')
                click('#brief-bo-weight .brief-result')
                assert not loc('#brief-bo-weight .detail').first.is_visible()
            if w==390 and r=='home':
                click('#menu')
                click('#nav a[href="#brief"]')
                wait('.brief-entry')
    visit('problem?id=three-soliton&part=ref-hiet')
    click('#ref-hiet a[href*="Hietarinta"]')
    wait('[data-resource=hietarinta]')
    visit('radar?q=2608.16296')
    click('.paper-name')
    assert loc('.lit time').get_attribute('datetime')=='2026-11-13'
    assert loc('.lit a[href$="2608.16296v2"]').count()==1
    assert all(day in loc('.detail').inner_text() for day in ['2026-08-17','2026-11-13','2026-11-16','2026-12-09'])
    print("Browser issues",errors[:15],flush=True)
    assert not errors


if __name__ == "__main__":
    parser=argparse.ArgumentParser()
    parser.add_argument("--output",type=Path)
    parser.add_argument("--channel",default="msedge")
    parser.add_argument("--standalone",type=Path)
    args=parser.parse_args()
    if args.output:
        args.output.mkdir(parents=True, exist_ok=True)
    url=(args.standalone or HERE/"index.html").resolve().as_uri()
    with sync_playwright() as playwright:
        browser=playwright.chromium.launch(channel=args.channel,headless=True)
        try:
            check(browser.new_page(viewport={"width":1440,"height":940}),url,args.output)
        finally:
            browser.close()
