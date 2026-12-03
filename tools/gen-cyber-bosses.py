"""Convert the six transparent 2x2 source sheets to the Boss Card indexed format.

Run from any directory with Python and Pillow installed.
"""
from base64 import b64encode
import json
from pathlib import Path

from PIL import Image, ImageEnhance

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / "assets" / "cyber-bosses"
BOSSES = {
    "cyberAdam": (72, 80),
    "cyberSnail": (92, 68),
    "cyberCity": (104, 80),
    "cyberCarrier": (112, 74),
    "cyberJelly": (90, 80),
    "cyberCroc": (104, 70),
}


def encoded(data):
    return b64encode(bytes(data)).decode("ascii")


def cut_sheet(path):
    with Image.open(path) as image:
        sheet = image.convert("RGBA")
    middle_x, middle_y = sheet.width // 2, sheet.height // 2
    pieces = [
        sheet.crop(box) for box in (
            (0, 0, middle_x, middle_y),
            (middle_x, 0, sheet.width, middle_y),
            (0, middle_y, middle_x, sheet.height),
            (middle_x, middle_y, sheet.width, sheet.height),
        )
    ]
    return [part.crop(part.getchannel("A").point(lambda a: 255 if a >= 110 else 0).getbbox())
            for part in pieces]


def render_pose(image, size, scale, dx=0, dy=0, stretch=1, light=1):
    w, h = size
    source = image.resize(
        (round(image.width * scale), round(image.height * scale * stretch)),
        Image.Resampling.LANCZOS,
    )
    if light != 1:
        source = ImageEnhance.Brightness(source).enhance(light)
    art = Image.new("RGBA", size)
    art.paste(source, ((w - source.width) // 2 + dx, h - source.height - 3 + dy))
    return art


def poses_from_sheet(pieces, size):
    w, h = size
    rest, stride, attack, hurt = pieces
    scale = min((w - 10) / max(c.width for c in pieces),
                (h - 9) / max(c.height for c in pieces))

    def frame(image, **motion):
        return render_pose(image, size, scale, **motion)

    return {
        "idle": [frame(rest), frame(rest, stretch=.968, light=1.03)],
        "walk": [frame(rest, dx=-2), frame(stride, dx=1, dy=-1),
                 frame(stride, dx=2, stretch=.95), frame(rest, dx=-1, dy=-1, stretch=.96)],
        "attack": [frame(rest, dx=-2, stretch=.96), frame(attack, dx=2, light=1.1),
                   frame(attack, dx=-1, stretch=.96), frame(rest, dx=1, light=1.04)],
        "hurt": [frame(hurt, dx=-2, light=1.09), frame(hurt, dx=-1, stretch=.96)],
    }


def indexed(poses, size, colors=63):
    samples = [rgb[:3] for frames in poses.values() for frame in frames
               for rgb in frame.getdata() if rgb[3] >= 105]
    strip = Image.new("RGB", (len(samples), 1))
    strip.putdata(samples)
    quantized = strip.quantize(colors=colors, method=Image.Quantize.MEDIANCUT)
    palette = quantized.getpalette()[:colors * 3]
    frames_out = {}
    for pose, frames in poses.items():
        output = []
        for frame in frames:
            indices = frame.convert("RGB").quantize(
                palette=quantized, dither=Image.Dither.NONE,
            ).getdata()
            mask = frame.getchannel("A").getdata()
            frame_data = [index + 1 if alpha >= 105 else 0 for index, alpha in zip(indices, mask)]
            if max(frame_data) > colors or min(frame_data) != 0:
                raise ValueError("Indexed sprite has an invalid palette or no transparency")
            output.append(encoded(frame_data))
        if len(set(output)) != len(output):
            raise ValueError(f"Duplicate frames in pose {pose}")
        frames_out[pose] = output
    return [*size, encoded(palette), frames_out]


def main():
    art = {}
    for boss, size in BOSSES.items():
        pieces = cut_sheet(SOURCE / f"{boss}.png")
        art[boss] = indexed(poses_from_sheet(pieces, size), size)
    out = ROOT / "js" / "cyber-boss-pixels.js"
    out.write_text(
        "// 賽博六王。原圖在 assets/cyber-bosses，重產使用 tools/gen-cyber-bosses.py。\n"
        "window.G = window.G || {};\n"
        "G.BOSS_ANIMATIONS ||= {};\n"
        "Object.assign(G.BOSS_ANIMATIONS, "
        + json.dumps(art, separators=(",", ":"))
        + ");\n", encoding="utf-8",
    )


if __name__ == "__main__":
    main()
