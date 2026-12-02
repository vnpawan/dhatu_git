"""Generate the looping geometry illustration used on the Dhatu homepage."""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont


OUTPUT_DIR = Path(__file__).resolve().parents[1] / "static"
WIDTH = 720
HEIGHT = 440
BACKGROUND = "#f6f8f6"
INK = "#314840"
MUTED = "#73817b"
GRID = "#e8ece9"
PROFILE = "#dce9e2"
ACCENT = "#a66e4f"
SHAPES = (
    ("ROUND BAR", "circle", "D = 220 mm"),
    ("SQUARE BAR", "square", "A = 220 mm"),
    ("FLAT BAR", "flat", "W = 320 mm"),
    ("PLATE / SHEET", "plate", "W = 300 mm"),
    ("HEX BAR", "hexagon", "AF = 190 mm"),
    ("ROUND PIPE / TUBE", "pipe", "OD = 220 mm"),
    ("HOLLOW SECTION", "hollow", "W = 260 mm"),
    ("ANGLE", "angle", "LEG = 230 mm"),
)


def centered_text(draw, text, y, font, fill):
    bounds = draw.textbbox((0, 0), text, font=font)
    x = (WIDTH - (bounds[2] - bounds[0])) / 2
    draw.text((x, y), text, font=font, fill=fill)


def draw_dimension(draw, label):
    y = 337
    left, right = 236, 484
    draw.line((left, y, right, y), fill=ACCENT, width=2)
    draw.line((left, y, left + 10, y - 6), fill=ACCENT, width=2)
    draw.line((left, y, left + 10, y + 6), fill=ACCENT, width=2)
    draw.line((right, y, right - 10, y - 6), fill=ACCENT, width=2)
    draw.line((right, y, right - 10, y + 6), fill=ACCENT, width=2)
    draw.rounded_rectangle((310, 326, 410, 348), radius=4, fill=BACKGROUND)
    centered_text(draw, label, 329, ImageFont.load_default(size=15), ACCENT)


def draw_profile(draw, kind):
    outline = {"fill": PROFILE, "outline": INK, "width": 4}
    if kind == "circle":
        draw.ellipse((250, 112, 470, 312), **outline)
    elif kind == "square":
        draw.rectangle((260, 112, 460, 312), **outline)
    elif kind == "flat":
        draw.rectangle((205, 157, 515, 267), **outline)
    elif kind == "plate":
        draw.rectangle((210, 125, 510, 305), **outline)
    elif kind == "hexagon":
        draw.polygon(
            ((360, 105), (465, 165), (465, 265), (360, 325), (255, 265), (255, 165)),
            **outline,
        )
    elif kind == "pipe":
        draw.ellipse((250, 112, 470, 312), **outline)
        draw.ellipse((305, 162, 415, 262), fill=BACKGROUND, outline=INK, width=3)
    elif kind == "hollow":
        draw.rectangle((230, 112, 490, 312), **outline)
        draw.rectangle((290, 162, 430, 262), fill=BACKGROUND, outline=INK, width=3)
    elif kind == "angle":
        draw.polygon(
            ((250, 112), (335, 112), (335, 232), (470, 232), (470, 312), (250, 312)),
            **outline,
        )


def render_frame(index, name, kind, dimension):
    image = Image.new("RGB", (WIDTH, HEIGHT), BACKGROUND)
    draw = ImageDraw.Draw(image)
    small_font = ImageFont.load_default(size=15)
    title_font = ImageFont.load_default(size=25)

    for x in range(25, WIDTH, 32):
        draw.line((x, 65, x, 370), fill=GRID, width=1)
    for y in range(65, 371, 32):
        draw.line((25, y, WIDTH - 25, y), fill=GRID, width=1)

    draw.rounded_rectangle((14, 14, WIDTH - 14, HEIGHT - 14), radius=16, outline="#d9e1dc", width=2)
    draw.text((34, 32), "DHATU / GEOMETRY STUDY", font=small_font, fill=MUTED)
    draw.text((WIDTH - 91, 32), f"{index + 1:02d} / 08", font=small_font, fill=ACCENT)
    draw_profile(draw, kind)
    draw_dimension(draw, dimension)
    centered_text(draw, name, 363, title_font, INK)
    centered_text(draw, "ILLUSTRATIVE SECTION  ·  SELECT A SHAPE TO CALCULATE", 401, small_font, MUTED)
    return image


def main():
    OUTPUT_DIR.mkdir(parents=True, exist_ok=True)
    frames = [render_frame(index, *shape) for index, shape in enumerate(SHAPES)]
    frames[0].save(OUTPUT_DIR / "geometry-forms-still.png", optimize=True)
    palette_frames = [frame.quantize(colors=128, method=Image.Quantize.MEDIANCUT) for frame in frames]
    palette_frames[0].save(
        OUTPUT_DIR / "geometry-forms.gif",
        save_all=True,
        append_images=palette_frames[1:],
        duration=700,
        loop=0,
        disposal=2,
        optimize=True,
    )


if __name__ == "__main__":
    main()