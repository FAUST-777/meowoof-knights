"""Convert the two-pose fuel escort source sheets to indexed game sprites."""
import json
from pathlib import Path
import runpy

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "fuel-escort"
helpers = runpy.run_path(str(ROOT / "tools" / "gen-cyber-bosses.py"))
render_pose = helpers["render_pose"]
indexed = helpers["indexed"]
SIZE = (92, 68)


def raider(path):
    with Image.open(path) as image:
        sheet = image.convert("RGBA")
    middle = sheet.width // 2
    poses = []
    for start, end in [(0, middle), (middle, sheet.width)]:
        part = sheet.crop((start, 0, end, sheet.height))
        poses.append(part.crop(part.getchannel("A").point(lambda alpha: 255 if alpha >= 110 else 0).getbbox()))
    rest, attack = poses
    scale = min((SIZE[0] - 8) / max(p.width for p in poses),
                (SIZE[1] - 8) / max(p.height for p in poses))

    def frame(pose, **motion):
        return render_pose(pose, SIZE, scale, **motion)

    frames = {
        "idle": [frame(rest), frame(rest, dy=-1, light=1.03)],
        "walk": [frame(rest, dx=-1, stretch=.98), frame(rest, dx=1, dy=-1)],
        "attack": [frame(attack, dx=1), frame(attack, dx=2, dy=-1, light=1.16)],
        "hurt": [frame(rest, dx=-3, stretch=.94, light=1.2), frame(rest, dx=-2, light=1.1)],
    }
    width, height, palette, encoded = indexed(frames, SIZE)
    return [width, height, palette, [value for pose in encoded.values() for value in pose]]


art = {path.stem: raider(path) for path in sorted(SOURCE.glob("*.png"))}
(ROOT / "js" / "fuel-raid-pixels.js").write_text(
    "// 補給油罐車護送的拾荒者。使用 tools/gen-fuel-raiders.py 從原圖產生。\n"
    "G.FUEL_RAID_ART = " + json.dumps(art, separators=(",", ":")) + ";\n",
    encoding="utf-8",
)
