"""Reference checks for planning fixtures only. Run without Python -O."""
import json
from copy import deepcopy
from pathlib import Path
from jsonschema import Draft202012Validator, ValidationError

def read(label):
    return json.loads(Path(__file__).with_name("catalog."+label+".json").read_text())

schema = read("schema")
Draft202012Validator.check_schema(schema)
validator = Draft202012Validator(schema)

def index(rows):
    found = {row["id"]:row for row in rows}
    if len(rows) != len(found):
        raise ValueError("duplicate ID")
    return found

def validate(data, pilot=True):
    validator.validate(data)
    assets, scenes, packs = [index(data[key]) for key in ("assets","scenes","packs")]
    for asset in assets.values():
        index(asset["variants"])
        for v in asset["variants"]:
            if asset["role"]=="image" and v["width"] != 2*v["height"]:
                raise ValueError("projection")
    for pack in packs.values():
        if set(pack["sceneIds"])-scenes.keys():
            raise ValueError("unknown scene")
    for scene in scenes.values():
        for role in ("image","audio","thumbnail"):
            if assets.get(scene[role],{}).get("role") != role:
                raise ValueError("missing asset or wrong role")
        if scene["access"]=="restricted":
            if pilot or not any(scene["id"] in p["sceneIds"] for p in packs.values()):
                raise ValueError("restricted entry in pilot or missing pack")

def access(scene, packs, verified_pack_ids):
    if scene["access"]=="included":
        return "included"
    if verified_pack_ids is None:
        return "unknown"
    if any(p["id"] in verified_pack_ids and scene["id"] in p["sceneIds"] for p in packs):
        return "unlocked"
    return "locked"

def reject(change, pilot=True):
    bad=deepcopy(sample)
    change(bad)
    try:
        validate(bad,pilot)
    except (ValueError,ValidationError):
        return
    raise AssertionError("invalid fixture accepted")

sample=read("example")
validate(sample)
reject(lambda d:d.update(schemaVersion=2))
reject(lambda d:d["scenes"].append(dict(d["scenes"][0],title="duplicate")))
reject(lambda d:d["scenes"][0].update(audio="trees"))
reject(lambda d:d["scenes"][0].update(image="missing"))
reject(lambda d:d["assets"][0]["variants"][0].update(width=500))
reject(lambda d:d["packs"][0].update(sceneIds=["invalid"]))
reject(lambda d:d["scenes"][0].update(access="restricted"))
scene=sample["scenes"][0]
packs=sample["packs"]
assert access(scene,packs,None)=="included"
scene["access"]="restricted"
packs.append(dict(id="other",sceneIds=["trial"]))
validate(sample,pilot=False)
assert access(scene,packs,None)=="unknown"
assert access(scene,packs,set())=="locked"
assert access(scene,packs,{"starter","other"})=="unlocked"
assert access(scene,packs,{"other"})=="unlocked"
print("Catalog, negative cases and simulated grants passed")
