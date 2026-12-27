#!/usr/bin/env python3
"""Haalt recente vlindermeldingen op bij GBIF en iNaturalist en schrijft data/recent.json.
Gebruikt alleen de standaardbibliotheek van Python. Pas CONFIG aan voor andere landen of een ander gebied."""
import json, os, sys, time, datetime as dt, urllib.request, urllib.parse
from collections import Counter, defaultdict

CONFIG = {
    "dagen": 7,                                   # hoeveel dagen terug
    "landen": ["NL", "BE"],                       # landcodes voor GBIF
    "inat_gebied": {"swlat": 49.4, "swlng": 2.5, "nelat": 53.7, "nelng": 7.3},  # ruwweg Nederland en België
    "max_punten_per_soort": 40,                   # houdt het bestand klein
    "observation_org": "1730bad5-7c8d-4524-9a74-ad8667b6061f",  # GBIF-uitgever Waarneming.nl / Observation.org
    "gbif_max_paginas": 40,                       # 300 meldingen per pagina
    "inat_max_paginas": 15,                       # 200 meldingen per pagina
}
UA = "vlinderlogboek-weekupdate/1.0"
UIT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "recent.json")

def get(url):
    for poging in range(3):
        try:
            req = urllib.request.Request(url, headers={"User-Agent": UA, "Accept": "application/json"})
            with urllib.request.urlopen(req, timeout=60) as r:
                return json.load(r)
        except Exception as e:
            print("Fout bij ophalen:", e, file=sys.stderr)
            time.sleep(3 * (poging + 1))
    return None

def naam(x):
    w = (x or "").split()
    return " ".join(w[:2]) if len(w) >= 2 else None

punten = defaultdict(dict)   # soort -> {(lat,lon,datum): [lat,lon,datum,land]}

def voeg_toe(soort, lat, lon, dag, land, obs=False):
    if not soort:
        return
    k = (round(lat, 2), round(lon, 2), dag)
    if k not in punten[soort]:
        punten[soort][k] = [round(lat, 2), round(lon, 2), dag, land, obs]
    else:
        if land and not punten[soort][k][3]:
            punten[soort][k][3] = land
        if obs:
            punten[soort][k][4] = True

def gbif(van, tot, uitgever=None):
    m = get("https://api.gbif.org/v1/species/match?" + urllib.parse.urlencode({"name": "Lepidoptera", "rank": "ORDER"}))
    sleutel = m and m.get("usageKey")
    if not sleutel:
        print("GBIF: sleutel voor Lepidoptera niet gevonden", file=sys.stderr)
        return 0
    n = 0
    for land in CONFIG["landen"]:
        offset = 0
        for _ in range(CONFIG["gbif_max_paginas"]):
            q = {"taxonKey": sleutel, "country": land, "eventDate": f"{van},{tot}", "hasCoordinate": "true",
                 "hasGeospatialIssue": "false", "occurrenceStatus": "PRESENT", "limit": 300, "offset": offset}
            if uitgever:
                q["publishingOrg"] = uitgever
            d = get("https://api.gbif.org/v1/occurrence/search?" + urllib.parse.urlencode(q))
            if not d:
                break
            for r in d.get("results", []):
                lat, lon = r.get("decimalLatitude"), r.get("decimalLongitude")
                dag = (r.get("eventDate") or "")[:10]
                soort = naam(r.get("species") or r.get("scientificName"))
                if soort and lat is not None and lon is not None and len(dag) == 10:
                    voeg_toe(soort, lat, lon, dag, land, bool(uitgever))
                    n += 1
            if d.get("endOfRecords"):
                break
            offset += 300
            if offset >= 100000:
                break
    return n

def inat(van, tot):
    n = 0
    for pagina in range(1, CONFIG["inat_max_paginas"] + 1):
        q = {"taxon_id": 47157, "d1": van, "d2": tot, "geo": "true", "quality_grade": "research",
             "per_page": 200, "page": pagina, "order_by": "observed_on"}
        q.update(CONFIG["inat_gebied"])
        d = get("https://api.inaturalist.org/v1/observations?" + urllib.parse.urlencode(q))
        if not d or not d.get("results"):
            break
        for r in d["results"]:
            t = r.get("taxon") or {}
            if t.get("rank") not in ("species", "subspecies", "variety"):
                continue
            g = (r.get("geojson") or {}).get("coordinates")
            dag = (r.get("observed_on") or "")[:10]
            if g and len(dag) == 10:
                voeg_toe(naam(t.get("name")), g[1], g[0], dag, None)
                n += 1
        time.sleep(1)
    return n

def main():
    tot = dt.date.today() - dt.timedelta(days=1)
    van = tot - dt.timedelta(days=CONFIG["dagen"] - 1)
    o = gbif(van.isoformat(), tot.isoformat(), CONFIG["observation_org"])
    a = gbif(van.isoformat(), tot.isoformat())
    b = inat(van.isoformat(), tot.isoformat())
    print(f"Observation.org via GBIF: {o} meldingen, GBIF totaal: {a} meldingen, iNaturalist: {b} meldingen")
    if a + o + b == 0:
        print("Niets opgehaald: het bestand blijft ongewijzigd.", file=sys.stderr)
        sys.exit(1)
    soorten = {}
    for s, d in punten.items():
        alle = sorted(d.values(), key=lambda p: p[2], reverse=True)
        landen = Counter(p[3] for p in alle if p[3])
        soorten[s] = {"n": len(alle), "o": sum(1 for p in alle if p[4]), "c": dict(landen), "last": alle[0][2],
                      "points": [[p[0], p[1], p[2]] for p in alle[:CONFIG["max_punten_per_soort"]]]}
    uit = {"updated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "from": van.isoformat(),
           "to": tot.isoformat(), "sources": ["Observation.org (via GBIF)", "GBIF", "iNaturalist"], "species": dict(sorted(soorten.items()))}
    with open(UIT, "w", encoding="utf-8") as f:
        json.dump(uit, f, ensure_ascii=False, separators=(",", ":"))
    print(f"{len(soorten)} soorten weggeschreven naar {os.path.normpath(UIT)}")

if __name__ == "__main__":
    main()
