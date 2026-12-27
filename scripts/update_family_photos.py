#!/usr/bin/env python3
"""Haalt per familie een foto van een bekende soort op bij iNaturalist en schrijft data/families.json.
Alleen nieuwe families worden opgehaald; bestaande blijven staan. Gebruikt alleen de standaardbibliotheek."""
import json, os, sys, time, datetime as dt, urllib.request, urllib.parse

# familie -> [Latijnse naam van de gekozen soort, naam in de app]
REPS = {
 "Nymphalidae": [
  "Aglais io",
  "Dagpauwoog"
 ],
 "Lycaenidae": [
  "Polyommatus icarus",
  "Icarusblauwtje"
 ],
 "Pieridae": [
  "Pieris brassicae",
  "Groot koolwitje"
 ],
 "Papilionidae": [
  "Papilio machaon",
  "Koninginnenpage"
 ],
 "Hesperiidae": [
  "Thymelicus lineola",
  "Zwartsprietdikkopje"
 ],
 "Riodinidae": [
  "Hamearis lucina",
  "Duke Of Burgundy"
 ],
 "Geometridae": [
  "Biston betularia",
  "Berkenspanner"
 ],
 "Tortricidae": [
  "Tortrix viridana",
  "Tortrix viridana"
 ],
 "Noctuidae": [
  "Noctua pronuba",
  "Huismoeder"
 ],
 "Nepticulidae": [
  "Stigmella microtheriella",
  "Stigmella microtheriella"
 ],
 "Erebidae": [
  "Catocala nupta",
  "Rood weeskind"
 ],
 "Psychidae": [
  "Psyche casta",
  "Psyche casta"
 ],
 "Crambidae": [
  "Chrysoteuchia culmella",
  "Chrysoteuchia culmella"
 ],
 "Sphingidae": [
  "Deilephila elpenor",
  "Groot avondrood"
 ],
 "Drepanidae": [
  "Habrosyne pyritoides",
  "Habrosyne pyritoides"
 ],
 "Pyralidae": [
  "Endotricha flammealis",
  "Endotricha flammealis"
 ],
 "Gelechiidae": [
  "Bryotropha terrella",
  "Bryotropha terrella"
 ],
 "Cossidae": [
  "Cossus cossus",
  "Cossus cossus"
 ],
 "Gracillariidae": [
  "Cameraria ohridella",
  "Cameraria ohridella"
 ],
 "Glyphipterigidae": [
  "Glyphipterix simpliciella",
  "Glyphipterix simpliciella"
 ],
 "Saturniidae": [
  "Saturnia pavonia",
  "Kleine nachtpauwoog"
 ],
 "Pterophoridae": [
  "Emmelina monodactyla",
  "Emmelina monodactyla"
 ],
 "Adelidae": [
  "Nemophora degeerella",
  "Nemophora degeerella"
 ],
 "Zygaenidae": [
  "Zygaena filipendulae",
  "Zygaena filipendulae"
 ],
 "Tineidae": [
  "Nemapogon cloacella",
  "Nemapogon cloacella"
 ],
 "Elachistidae": [
  "Agonopterix heracliana",
  "Agonopterix heracliana"
 ],
 "Oecophoridae": [
  "Hofmannophila pseudospretella",
  "Hofmannophila pseudospretella"
 ],
 "Incurvariidae": [
  "Incurvaria masculella",
  "Incurvaria masculella"
 ],
 "Cosmopterigidae": [
  "Limnaecia phragmitella",
  "Limnaecia phragmitella"
 ],
 "Alucitidae": [
  "Alucita hexadactyla",
  "Alucita hexadactyla"
 ],
 "Autostichidae": [
  "Oegoconia deauratella",
  "Oegoconia deauratella"
 ],
 "Lypusidae": [
  "Lypusa maurella",
  "Lypusa maurella"
 ],
 "Choreutidae": [
  "Anthophila fabriciana",
  "Anthophila fabriciana"
 ],
 "Heliozelidae": [
  "Heliozela resplendella",
  "Heliozela resplendella"
 ],
 "Limacodidae": [
  "Heterogenea asella",
  "Heterogenea asella"
 ],
 "Scythrididae": [
  "Scythris empetrella",
  "Scythris empetrella"
 ],
 "Argyresthiidae": [
  "Argyresthia goedartella",
  "Argyresthia goedartella"
 ],
 "Blastobasidae": [
  "Blastobasis adustella",
  "Blastobasis adustella"
 ],
 "Praydidae": [
  "Prays fraxinella",
  "Prays fraxinella"
 ],
 "Coleophoridae": [
  "Coleophora alticolella",
  "Coleophora alticolella"
 ],
 "Cimeliidae": [
  "Axia margarita",
  "Axia margarita"
 ],
 "Yponomeutidae": [
  "Yponomeuta evonymella",
  "Yponomeuta evonymella"
 ],
 "Batrachedridae": [
  "Batrachedra praeangusta",
  "Batrachedra praeangusta"
 ],
 "Bedelliidae": [
  "Bedellia somnulentella",
  "Bedellia somnulentella"
 ],
 "Sesiidae": [
  "Synanthedon myopaeformis",
  "Synanthedon myopaeformis"
 ],
 "Nolidae": [
  "Pseudoips prasinana",
  "Pseudoips prasinana"
 ],
 "Brachodidae": [
  "Brachodes funebris",
  "Brachodes funebris"
 ],
 "Brahmaeidae": [
  "Lemonia dumi",
  "Lemonia dumi"
 ],
 "Bucculatricidae": [
  "Bucculatrix frangutella",
  "Bucculatrix frangutella"
 ],
 "Peleopodidae": [
  "Carcina quercana",
  "Carcina quercana"
 ],
 "Carposinidae": [
  "Carposina scirrhosella",
  "Carposina scirrhosella"
 ],
 "Acanthopteroctetidae": [
  "Catapterix crimaea",
  "Catapterix crimaea"
 ],
 "Notodontidae": [
  "Phalera bucephala",
  "Wapendrager"
 ],
 "Lecithoceridae": [
  "Eurodachtha pallicornella",
  "Eurodachtha pallicornella"
 ],
 "Lasiocampidae": [
  "Macrothylacia rubi",
  "Macrothylacia rubi"
 ],
 "Tischeriidae": [
  "Tischeria ekebladella",
  "Tischeria ekebladella"
 ],
 "Stathmopodidae": [
  "Stathmopoda pedella",
  "Stathmopoda pedella"
 ],
 "Chimabachidae": [
  "Diurnea fagella",
  "Diurnea fagella"
 ],
 "Eriocottidae": [
  "Deuterotinea casanella",
  "Deuterotinea casanella"
 ],
 "Eriocraniidae": [
  "Dyseriocrania subpurpurella",
  "Dyseriocrania subpurpurella"
 ],
 "Plutellidae": [
  "Plutella xylostella",
  "Koolmot"
 ],
 "Endromidae": [
  "Endromis versicolora",
  "Endromis versicolora"
 ],
 "Epermeniidae": [
  "Epermenia chaerophyllella",
  "Epermenia chaerophyllella"
 ],
 "Euteliidae": [
  "Eutelia adulatrix",
  "Eutelia adulatrix"
 ],
 "Uraniidae": [
  "Eversmannia exornata",
  "Eversmannia exornata"
 ],
 "Galacticidae": [
  "Galactica walsinghami",
  "Galactica walsinghami"
 ],
 "Hepialidae": [
  "Triodia sylvina",
  "Triodia sylvina"
 ],
 "Heliodinidae": [
  "Heliodines roesella",
  "Heliodines roesella"
 ],
 "Heterogynidae": [
  "Heterogynis penella",
  "Heterogynis penella"
 ],
 "Douglasiidae": [
  "Tinagma perdicella",
  "Tinagma perdicella"
 ],
 "Prodoxidae": [
  "Lampronia rupella",
  "Lampronia rupella"
 ],
 "Lyonetiidae": [
  "Lyonetia clerkella",
  "Lyonetia clerkella"
 ],
 "Micropterigidae": [
  "Micropterix aureatella",
  "Micropterix aureatella"
 ],
 "Millieridae": [
  "Millieria dolosalis",
  "Millieria dolosalis"
 ],
 "Momphidae": [
  "Mompha subbistrigella",
  "Mompha subbistrigella"
 ],
 "Ypsolophidae": [
  "Ypsolopha parenthesella",
  "Ypsolopha parenthesella"
 ],
 "Epipyropidae": [
  "Ommatissopyrops lusitanicus",
  "Ommatissopyrops lusitanicus"
 ],
 "Opostegidae": [
  "Opostega salaciella",
  "Opostega salaciella"
 ],
 "Castniidae": [
  "Paysandisia archon",
  "Paysandisia archon"
 ],
 "Pterolonchidae": [
  "Pterolonche inspersa",
  "Pterolonche inspersa"
 ],
 "Roeslerstammiidae": [
  "Roeslerstammia erxlebella",
  "Roeslerstammia erxlebella"
 ],
 "Schreckensteiniidae": [
  "Schreckensteinia festaliella",
  "Schreckensteinia festaliella"
 ],
 "Somabrachyidae": [
  "Somabrachys aegrota",
  "Somabrachys aegrota"
 ],
 "Thyrididae": [
  "Thyris fenestrella",
  "Thyris fenestrella"
 ],
 "Urodidae": [
  "Wockia asperipunctella",
  "Wockia asperipunctella"
 ]
}
UA = "vlinderlogboek-weekupdate/1.0"
UIT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "data", "families.json")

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

def main():
    try:
        with open(UIT, encoding="utf-8") as f:
            fams = json.load(f).get("families", {})
    except Exception:
        fams = {}
    nieuw = 0
    for fam, (la, nl) in REPS.items():
        if fams.get(fam, {}).get("thumb"):
            continue
        d = get("https://api.inaturalist.org/v1/taxa?" + urllib.parse.urlencode({"q": la, "rank": "species", "per_page": 5}))
        hit = next((r for r in (d or {}).get("results", []) if r.get("name") == la and r.get("default_photo")), None)
        if hit:
            p = hit["default_photo"]
            fams[fam] = {"species": la, "nl": nl, "thumb": p.get("square_url"), "medium": p.get("medium_url"),
                         "attr": p.get("attribution"), "link": "https://www.inaturalist.org/taxa/%s" % hit["id"]}
            nieuw += 1
        time.sleep(1)
    if not fams:
        print("Geen foto's opgehaald: het bestand blijft ongewijzigd.", file=sys.stderr)
        sys.exit(1)
    with open(UIT, "w", encoding="utf-8") as f:
        json.dump({"updated": dt.datetime.now(dt.timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"), "families": fams},
                  f, ensure_ascii=False, separators=(",", ":"))
    print(f"{nieuw} nieuwe foto's, {len(fams)} families in totaal")

if __name__ == "__main__":
    main()
