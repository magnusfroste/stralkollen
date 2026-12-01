#!/usr/bin/env python3
"""mp3.py – spelar in alla repliker i ljud/lines.js med rösten omni.

Kör: python3 mp3.py

Shipholms publika speak-URL (api.shipholm.com/speak) svarar 403 för allt utom
appens egna sidor, så inspelningen går via MCP-verktyget speak. Id:na i
ljud/lines.js behålls, så appen behöver ingen ändring när filerna byts.
"""
import json, os, sys, time, urllib.request, urllib.error

D = "/opt/data/projects/skolappar-next/stralkollen"
LJUD = os.path.join(D, "public", "ljud")
MCP = "https://api.shipholm.com/mcp"
KEY = [l.split("=", 1)[1].strip().strip('"').strip("'")
       for l in open("/opt/data/.env") if l.startswith("MCP_SHIPHOLM_API_KEY=")][0]

lines = open(os.path.join(LJUD, "lines.js"), encoding="utf-8").read()
par = json.loads("{" + lines.split("{", 1)[1].rsplit("}", 1)[0] + "}")
print("repliker:", len(par), flush=True)


def mcp(name, args, försök=5):
    sist = None
    for k in range(försök):
        try:
            h = {"Content-Type": "application/json", "Accept": "application/json, text/event-stream",
                 "Authorization": "Bearer " + KEY}
            req = urllib.request.Request(MCP, data=json.dumps({
                "jsonrpc": "2.0", "id": 1, "method": "initialize",
                "params": {"protocolVersion": "2025-06-18", "capabilities": {},
                           "clientInfo": {"name": "hermes", "version": "1"}}}).encode(), headers=h)
            with urllib.request.urlopen(req, timeout=120) as r:
                sid = r.headers.get("Mcp-Session-Id")
                r.read()
            h2 = dict(h)
            if sid:
                h2["Mcp-Session-Id"] = sid
            req2 = urllib.request.Request(MCP, data=json.dumps({
                "jsonrpc": "2.0", "id": 1, "method": "tools/call",
                "params": {"name": name, "arguments": args}}).encode(), headers=h2)
            with urllib.request.urlopen(req2, timeout=600) as r:
                rå = r.read().decode()
            d = json.loads(rå.split("data:", 1)[1] if rå.startswith("data:") else rå)
            if "error" in d:
                raise RuntimeError(str(d["error"])[:200])
            return json.loads(d["result"]["content"][0]["text"])
        except Exception as e:
            sist = e
            print(f"  {name}-fel ({k+1}): {str(e)[:100]}", flush=True)
            time.sleep(4 * (k + 1))
    raise sist


röst = mcp("voices", {})
omni = [v for v in (röst.get("voices") or röst) if v.get("id") == "omni"] if isinstance(röst, (list, dict)) else []
print("omni:", json.dumps(omni)[:300], flush=True)

rader = [{"id": fid, "text": text} for text, fid in par.items()]
svar = mcp("speak", {"lines": rader, "voice": "omni"})
ut = svar.get("files") or svar.get("lines") or svar.get("urls") or []
print("svar nycklar:", list(svar)[:8], "| rader:", len(ut), flush=True)

klara, fel = 0, []
for post in ut:
    fid = post.get("id")
    url = post.get("url")
    if not fid or not url:
        fel.append((fid, "ingen url"))
        continue
    mål = os.path.join(LJUD, fid + ".mp3")
    try:
        with urllib.request.urlopen(url, timeout=180) as r:
            data = r.read()
        if len(data) < 4000 or data[:3] not in (b"ID3", b"\xff\xfb", b"\xff\xf3", b"\xff\xfa"):
            raise ValueError(f"inte mp3 ({len(data)} B)")
        tmp = mål + ".ny"
        open(tmp, "wb").write(data)
        os.replace(tmp, mål)
        klara += 1
    except Exception as e:
        fel.append((fid, str(e)[:80]))

print(f"nedladdade {klara} av {len(rader)}", flush=True)
if fel:
    print("fel:", fel, flush=True)
tomma = [f for f in os.listdir(LJUD) if f.endswith(".mp3") and os.path.getsize(os.path.join(LJUD, f)) < 4000]
print("mp3 på disk:", len([f for f in os.listdir(LJUD) if f.endswith('.mp3')]), "| tomma:", tomma, flush=True)
if isinstance(svar, dict) and svar.get("attribution"):
    print("attribution från speak:", svar["attribution"], flush=True)
sys.exit(1 if fel or tomma else 0)
