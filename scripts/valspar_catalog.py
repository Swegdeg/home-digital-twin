import json, re, time, pathlib, urllib.parse, urllib.robotparser, os
import requests
from bs4 import BeautifulSoup
BASE="https://www.valspar.com"
INDEX=BASE+"/en/colors/browse-colors"
UA="HomeDigitalTwinCatalog/1.0"
out=pathlib.Path("catalog-output");out.mkdir(exist_ok=True)
session=requests.Session();session.headers["User-Agent"]=UA
robot=urllib.robotparser.RobotFileParser()
r=session.get(BASE+"/robots.txt",timeout=30);r.raise_for_status();robot.parse(r.text.splitlines())
delay=max(2,robot.crawl_delay(UA) or robot.crawl_delay("*") or 0)
def get(url):
    if urllib.parse.urlparse(url).netloc!="www.valspar.com" or not robot.can_fetch(UA,url):raise RuntimeError("Access not permitted: "+url)
    for attempt in range(3):
        time.sleep(delay)
        r=session.get(url,timeout=40,allow_redirects=False)
        if r.status_code in (401,403,429):raise RuntimeError("Access restricted; stopping: "+str(r.status_code))
        if r.status_code>=500:time.sleep(10*(attempt+1));continue
        r.raise_for_status()
        if r.status_code!=200:raise RuntimeError("Unexpected response "+str(r.status_code))
        return BeautifulSoup(r.text,"html.parser")
    raise RuntimeError("Server unavailable")
def links(soup):
    for a in soup.select("a[href]"):
        u=urllib.parse.urljoin(BASE,a["href"]).split("#")[0].split("?")[0]
        if urllib.parse.urlparse(u).netloc=="www.valspar.com" and re.search(r"/en/colors/browse-colors/[^/]+/[^/]+/[^/]+/?$",u):yield u
def parse(url):
    soup=get(url);t=soup.get_text(" ",strip=True)
    # Labels include explanatory tooltip text before the actual values.
    block=re.search(r"\bLRV\b(.*?)\bRGB\b(.*?)\bHEX\b(.*?)(?:Add Chip|Remove Chip|COORDINATING COLORS|$)",t,re.S|re.I)
    if not block:raise ValueError("Missing color information section")
    h=re.search(r"#([0-9a-fA-F]{6})\b",block[3])
    rgb=re.search(r"\b(\d{1,3})\s*,\s*(\d{1,3})\s*,\s*(\d{1,3})\b",block[2])
    if not h or not rgb:raise ValueError("Missing HEX or RGB in labeled sections")
    values=tuple(map(int,rgb.groups()));hx=h[1].upper()
    if any(v>255 for v in values) or "%02X%02X%02X"%values!=hx:raise ValueError("RGB/HEX mismatch")
    heading=soup.find("h1")
    if not heading:raise ValueError("Missing heading")
    name=heading.get_text(" ",strip=True)
    # Code appears immediately after the color heading, before color information.
    code=re.search(r"\b(?:[A-Z]+\d+(?:-\d+[A-Z]?)?|\d{3,5}-\d{1,3}[A-Z]?|[A-Z]+-\d+[A-Z]?)\b",t[t.find(name)+len(name):].split("COLOR INFORMATION")[0],re.I)
    if not code or not name:raise ValueError("Missing name or code")
    row=dict(brand="Valspar",name=name,code=code[0].upper(),hex="#"+hx,source=url)
    lrv=re.search(r"(\d+(?:\.\d+)?)\s*$",block[1])
    if lrv and 0<=float(lrv[1])<=100:row["lrv"]=float(lrv[1])
    return row
rows={};failures=[];urls=set()
try:
    soup=get(INDEX);urls.update(links(soup))
    # Follow explicit pagination links only; do not guess private endpoints.
    pages={INDEX};queue=[soup]
    while queue:
        page=queue.pop()
        for a in page.select("a[href]"):
            u=urllib.parse.urljoin(INDEX,a["href"])
            if urllib.parse.urlparse(u).netloc=="www.valspar.com" and urllib.parse.urlparse(u).path==urllib.parse.urlparse(INDEX).path and re.search(r"[?&](page|offset|start)=",u) and u not in pages:
                pages.add(u);p=get(u);urls.update(links(p));queue.append(p)
    print("Discovered",len(urls),"color links",flush=True)
    limit=int(os.getenv("CRAWL_LIMIT","10"))
    for u in sorted(urls)[:limit or None]:
        try:
            row=parse(u);old=rows.get(row["code"])
            if old and old["hex"]!=row["hex"]:raise ValueError("Conflicting code")
            rows[row["code"]]=row
        except ValueError as e:
            failures.append({"url":u,"error":str(e)});print(u, str(e),flush=True)
        finally:
            (out/"valspar-paint-catalog.json").write_text(json.dumps(list(rows.values()),indent=2))
finally:
    (out/"report.json").write_text(json.dumps({"discovered":len(urls),"validated":len(rows),"failures":failures,"expected_reference_count":2876},indent=2))
if not rows or failures or (limit==0 and len(rows)<2876):raise SystemExit("Incomplete extraction; inspect report, do not treat as full catalog")
