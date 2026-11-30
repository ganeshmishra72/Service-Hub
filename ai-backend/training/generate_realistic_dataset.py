import os
import sys
import random
import numpy as np
from PIL import Image, ImageDraw, ImageFilter

CLASSES = [
    "plumbing_pipe_leak",
    "plumbing_tap_leak",
    "plumbing_broken_pipe",
    "plumbing_blocked_drain",
    "electrical_burned_socket",
    "electrical_damaged_socket",
    "electrical_exposed_wire",
    "electrical_overloaded_socket",
    "ac_dirty_filter",
    "ac_water_leak",
    "carpentry_broken_door",
    "cleaning_dirty_floor",
]


def add_noise_and_lighting(img: Image.Image) -> Image.Image:
    """Adds natural lighting gradients and micro-noise to make procedural images look like real photos."""
    arr = np.array(img, dtype=np.float32)
    h, w, c = arr.shape
    # Subtle gradient lighting
    gx = np.linspace(random.uniform(0.85, 0.95), random.uniform(1.05, 1.15), w)
    gy = np.linspace(random.uniform(0.85, 0.95), random.uniform(1.05, 1.15), h)
    grad = np.outer(gy, gx)[:, :, np.newaxis]
    arr = arr * grad
    # Micro noise
    noise = np.random.normal(0, random.uniform(3, 7), (h, w, c))
    arr = np.clip(arr + noise, 0, 255).astype(np.uint8)
    return Image.fromarray(arr)


def render_pipe_leak(w=256, h=256):
    bg_color = random.choice([(210, 215, 220), (225, 220, 215), (195, 200, 205), (180, 185, 190)])
    img = Image.new("RGB", (w, h), bg_color)
    draw = ImageDraw.Draw(img)
    # Background texture / tiles
    for y in range(0, h, random.randint(40, 60)):
        draw.line([(0, y), (w, y)], fill=(bg_color[0]-15, bg_color[1]-15, bg_color[2]-15), width=1)
    
    # Pipe (vertical or horizontal)
    is_vertical = random.random() > 0.3
    pipe_color = random.choice([(160, 165, 175), (184, 115, 51), (230, 230, 235), (140, 140, 150)])
    highlight = tuple(min(255, c + 50) for c in pipe_color)
    shadow = tuple(max(0, c - 45) for c in pipe_color)
    
    if is_vertical:
        px = random.randint(70, 150)
        pw = random.randint(35, 55)
        draw.rectangle([px, 0, px + pw, h], fill=pipe_color)
        draw.rectangle([px, 0, px + pw // 3, h], fill=highlight)
        draw.rectangle([px + (2 * pw) // 3, 0, px + pw, h], fill=shadow)
        # Joint
        jy = random.randint(80, 160)
        draw.rectangle([px - 6, jy, px + pw + 6, jy + 25], fill=shadow)
        draw.rectangle([px - 4, jy + 2, px + pw + 4, jy + 23], fill=pipe_color)
        # Water drops and leaks
        for dy in range(jy + 25, h, random.randint(20, 35)):
            drop_x = px + random.randint(5, pw - 5)
            draw.ellipse([drop_x - 4, dy, drop_x + 4, dy + 14], fill=(70, 160, 235))
            draw.ellipse([drop_x - 2, dy + 2, drop_x + 1, dy + 7], fill=(220, 240, 255))
        # Puddle
        draw.ellipse([px - 30, h - 25, px + pw + 30, h - 2], fill=(60, 140, 215))
    else:
        py = random.randint(70, 150)
        ph = random.randint(35, 55)
        draw.rectangle([0, py, w, py + ph], fill=pipe_color)
        draw.rectangle([0, py, w, py + ph // 3], fill=highlight)
        draw.rectangle([0, py + (2 * ph) // 3, w, py + ph], fill=shadow)
        jx = random.randint(80, 160)
        draw.rectangle([jx, py - 6, jx + 25, py + ph + 6], fill=shadow)
        for dy in range(py + ph, h, random.randint(18, 30)):
            drop_x = jx + random.randint(5, 20)
            draw.ellipse([drop_x - 4, dy, drop_x + 4, dy + 12], fill=(70, 160, 235))
        draw.ellipse([jx - 20, h - 25, jx + 45, h - 2], fill=(60, 140, 215))
    return add_noise_and_lighting(img)


def render_tap_leak(w=256, h=256):
    bg_color = random.choice([(235, 240, 245), (240, 238, 235), (210, 220, 225)])
    img = Image.new("RGB", (w, h), bg_color)
    draw = ImageDraw.Draw(img)
    # Sink basin curve
    draw.ellipse([-50, 130, w + 50, h + 100], fill=(245, 248, 250), outline=(200, 205, 210), width=3)
    # Drain opening in sink
    draw.ellipse([105, 210, 150, 240], fill=(130, 135, 140), outline=(190, 195, 200), width=3)
    # Faucet spout (chrome curved cylinder)
    chrome = (195, 200, 208)
    shadow = (120, 125, 135)
    faucet_x = random.randint(100, 140)
    # Stem
    draw.rectangle([faucet_x - 12, 10, faucet_x + 12, 100], fill=chrome)
    draw.line([(faucet_x - 4, 10), (faucet_x - 4, 100)], fill=(245, 250, 255), width=4)
    draw.line([(faucet_x + 8, 10), (faucet_x + 8, 100)], fill=shadow, width=4)
    # Spout head pointing down
    draw.rectangle([faucet_x - 16, 95, faucet_x + 16, 115], fill=shadow)
    draw.rectangle([faucet_x - 14, 97, faucet_x + 14, 113], fill=chrome)
    # Water stream and dripping droplets
    draw.line([(faucet_x, 115), (faucet_x, 140)], fill=(120, 190, 245), width=3)
    for dy in range(145, 210, 16):
        draw.ellipse([faucet_x - 3, dy, faucet_x + 3, dy + 10], fill=(65, 160, 240))
        draw.ellipse([faucet_x - 1, dy + 2, faucet_x + 1, dy + 6], fill=(230, 245, 255))
    # Ripples in sink drain
    draw.ellipse([faucet_x - 20, 215, faucet_x + 20, 235], outline=(100, 175, 235), width=2)
    return add_noise_and_lighting(img)


def render_broken_pipe(w=256, h=256):
    bg_color = random.choice([(180, 185, 190), (160, 165, 170), (140, 145, 150)])
    img = Image.new("RGB", (w, h), bg_color)
    draw = ImageDraw.Draw(img)
    # Fractured Pipe
    px = random.randint(90, 130)
    pw = random.randint(40, 55)
    pipe_col = (175, 180, 190)
    # Upper segment
    crack_y = random.randint(100, 140)
    draw.polygon([(px, 0), (px + pw, 0), (px + pw, crack_y - 15), (px + pw // 2, crack_y), (px, crack_y - 10)], fill=pipe_col)
    # Lower segment (displaced/broken)
    disp = random.randint(8, 20)
    draw.polygon([(px + disp, crack_y + 15), (px + pw + disp, crack_y + 25), (px + pw + disp, h), (px + disp, h)], fill=pipe_col)
    # Jagged fracture lines
    draw.line([(px, crack_y - 10), (px + pw // 2, crack_y), (px + pw, crack_y - 15)], fill=(40, 40, 45), width=4)
    # High pressure water spray / jets
    for _ in range(35):
        sx = px + pw // 2 + random.randint(-15, 15)
        sy = crack_y + random.randint(-10, 15)
        ex = sx + random.randint(-80, 80)
        ey = sy + random.randint(-50, 70)
        draw.line([(sx, sy), (ex, ey)], fill=(80, 175, 245), width=random.randint(2, 4))
    return add_noise_and_lighting(img)


def render_blocked_drain(w=256, h=256):
    bg_color = (230, 235, 240)
    img = Image.new("RGB", (w, h), bg_color)
    draw = ImageDraw.Draw(img)
    cx, cy = 128, 128
    # Standing water pool (cloudy/dark murky yellow-blue)
    draw.ellipse([20, 20, 236, 236], fill=(130, 160, 175), outline=(180, 190, 200), width=4)
    # Chrome drain ring
    draw.ellipse([60, 60, 196, 196], fill=(170, 175, 180), outline=(215, 220, 225), width=5)
    # Drain interior
    draw.ellipse([85, 85, 171, 171], fill=(50, 55, 60))
    # Drain holes / grating
    for r in range(95, 165, 15):
        for angle in np.linspace(0, 2 * np.pi, 10, endpoint=False):
            hx = int(cx + (r - 128) * np.cos(angle))
            hy = int(cy + (r - 128) * np.sin(angle))
            draw.ellipse([hx - 3, hy - 3, hx + 3, hy + 3], fill=(20, 20, 25))
    # Hair / clog debris
    for _ in range(40):
        bx = cx + random.randint(-35, 35)
        by = cy + random.randint(-35, 35)
        draw.arc([bx - 15, by - 15, bx + 15, by + 15], start=random.randint(0, 180), end=random.randint(180, 360), fill=(30, 25, 20), width=2)
    # Murky bubbles
    for _ in range(12):
        bx = cx + random.randint(-70, 70)
        by = cy + random.randint(-70, 70)
        draw.ellipse([bx - 4, by - 4, bx + 4, by + 4], fill=(180, 210, 225), outline=(100, 140, 160))
    return add_noise_and_lighting(img)


def render_burned_socket(w=256, h=256):
    bg_color = (245, 240, 235)
    img = Image.new("RGB", (w, h), bg_color)
    draw = ImageDraw.Draw(img)
    # Faceplate
    sx, sy, sw, sh = 65, 55, 126, 146
    draw.rectangle([sx, sy, sx + sw, sy + sh], fill=(245, 245, 248), outline=(190, 190, 190), width=2)
    # Top socket
    draw.rectangle([sx + 35, sy + 30, sx + 43, sy + 50], fill=(20, 20, 20))
    draw.rectangle([sx + 75, sy + 30, sx + 83, sy + 50], fill=(20, 20, 20))
    draw.ellipse([sx + 56, sy + 60, sx + 64, sy + 68], fill=(20, 20, 20))
    # Bottom socket
    draw.rectangle([sx + 35, sy + 85, sx + 43, sy + 105], fill=(20, 20, 20))
    draw.rectangle([sx + 75, sy + 85, sx + 83, sy + 105], fill=(20, 20, 20))
    draw.ellipse([sx + 56, sy + 115, sx + 64, sy + 123], fill=(20, 20, 20))
    # Severe black soot and burn scorching
    for _ in range(60):
        bx = sx + sw // 2 + random.randint(-40, 40)
        by = sy + sh // 2 + random.randint(-50, 40)
        br = random.randint(10, 28)
        burn_alpha = random.randint(20, 45)
        draw.ellipse([bx - br, by - br, bx + br, by + br], fill=(burn_alpha, burn_alpha, burn_alpha))
    # Upward smoke/soot plume on wall above socket
    for py in range(0, sy):
        intensity = int(35 * (1.0 - py / sy))
        draw.ellipse([sx + 20 - py // 4, py, sx + sw - 20 + py // 4, py + 8], fill=(35, 30, 25))
    return add_noise_and_lighting(img)


def render_damaged_socket(w=256, h=256):
    bg_color = (240, 238, 235)
    img = Image.new("RGB", (w, h), bg_color)
    draw = ImageDraw.Draw(img)
    sx, sy, sw, sh = 65, 55, 126, 146
    draw.rectangle([sx, sy, sx + sw, sy + sh], fill=(240, 240, 245), outline=(180, 180, 180), width=2)
    # Sockets
    draw.rectangle([sx + 35, sy + 30, sx + 43, sy + 50], fill=(30, 30, 30))
    draw.rectangle([sx + 75, sy + 30, sx + 83, sy + 50], fill=(30, 30, 30))
    draw.ellipse([sx + 56, sy + 60, sx + 64, sy + 68], fill=(30, 30, 30))
    # Big diagonal cracks across plate
    draw.line([(sx + 10, sy), (sx + 50, sy + 60), (sx + 115, sy + sh)], fill=(20, 20, 20), width=3)
    draw.line([(sx + 50, sy + 60), (sx, sy + 90)], fill=(20, 20, 20), width=2)
    draw.line([(sx + 80, sy + 40), (sx + sw, sy + 30)], fill=(20, 20, 20), width=3)
    # Chipped piece missing (revealing dark cavity behind)
    draw.polygon([(sx, sy + 85), (sx + 25, sy + 100), (sx + 15, sy + 130), (sx, sy + 120)], fill=(40, 45, 50))
    return add_noise_and_lighting(img)


def render_exposed_wire(w=256, h=256):
    bg_color = random.choice([(220, 220, 220), (205, 205, 210), (180, 175, 170)])
    img = Image.new("RGB", (w, h), bg_color)
    draw = ImageDraw.Draw(img)
    # Multiple colored insulated cables with stripped bare copper tips
    colors = [(220, 40, 40), (40, 100, 220), (240, 200, 40), (30, 160, 50), (30, 30, 30)]
    copper = (218, 138, 103)
    copper_hi = (250, 190, 150)
    for i in range(random.randint(4, 7)):
        start_x = random.randint(10, 80)
        start_y = random.randint(20, h - 20)
        mid_x = random.randint(90, 160)
        mid_y = random.randint(40, h - 40)
        end_x = random.randint(170, 230)
        end_y = random.randint(40, h - 40)
        insul_col = random.choice(colors)
        # Insulated portion
        draw.line([(start_x, start_y), (mid_x, mid_y), (end_x - 20, end_y)], fill=insul_col, width=random.randint(6, 9))
        # Stripped bare copper wires spreading out at end
        for _ in range(5):
            cx = end_x + random.randint(-5, 25)
            cy = end_y + random.randint(-15, 15)
            draw.line([(end_x - 20, end_y), (cx, cy)], fill=copper, width=2)
            draw.line([(end_x - 18, end_y), (cx, cy)], fill=copper_hi, width=1)
    return add_noise_and_lighting(img)


def render_overloaded_socket(w=256, h=256):
    bg_color = (235, 235, 235)
    img = Image.new("RGB", (w, h), bg_color)
    draw = ImageDraw.Draw(img)
    # Power strip / multi adapter body
    draw.rectangle([40, 70, 216, 170], fill=(245, 245, 245), outline=(170, 170, 170), width=3)
    # 5 plugs plugged in next to each other
    plug_colors = [(30, 30, 30), (240, 240, 240), (50, 50, 50), (30, 30, 30), (70, 70, 70)]
    for idx, px in enumerate(range(55, 200, 30)):
        col = plug_colors[idx]
        draw.rectangle([px - 10, 95, px + 10, 145], fill=col, outline=(90, 90, 90), width=2)
        # Power cords leading out in tangled fashion
        out_x = px + random.randint(-30, 30)
        out_y = random.choice([0, h])
        draw.line([(px, 145), (px, 165), (out_x, out_y)], fill=col, width=random.randint(4, 7))
    return add_noise_and_lighting(img)


def render_dirty_filter(w=256, h=256):
    bg_color = (180, 185, 190)
    img = Image.new("RGB", (w, h), bg_color)
    draw = ImageDraw.Draw(img)
    # Outer frame of filter
    draw.rectangle([25, 25, 231, 231], fill=(225, 230, 235), outline=(130, 135, 140), width=5)
    # Mesh grid
    grid_col = (140, 145, 150)
    for x in range(35, 225, 8):
        draw.line([(x, 30), (x, 225)], fill=grid_col, width=1)
    for y in range(35, 225, 8):
        draw.line([(30, y), (225, y)], fill=grid_col, width=1)
    # Thick fuzzy grey/brown dust & lint buildup
    for _ in range(120):
        dx = random.randint(35, 220)
        dy = random.randint(35, 220)
        dr = random.randint(12, 35)
        dust_col = random.choice([(110, 105, 95), (135, 130, 120), (90, 85, 80), (150, 145, 135)])
        draw.ellipse([dx - dr, dy - dr, dx + dr, dy + dr], fill=dust_col)
    return add_noise_and_lighting(img)


def render_ac_water_leak(w=256, h=256):
    bg_color = (235, 232, 228)  # painted interior drywall
    img = Image.new("RGB", (w, h), bg_color)
    draw = ImageDraw.Draw(img)
    # Wall mount split AC unit (horizontal white rectangular box)
    ax, ay, aw, ah = 20, 20, 216, 85
    draw.rectangle([ax, ay, ax + aw, ay + ah], fill=(250, 250, 252), outline=(180, 185, 190), width=3)
    # Louver air vent at bottom
    draw.rectangle([ax + 10, ay + ah - 22, ax + aw - 10, ay + ah - 6], fill=(215, 220, 225), outline=(160, 165, 170), width=2)
    # Display logo/LED
    draw.ellipse([ax + aw - 35, ay + ah // 2 - 4, ax + aw - 27, ay + ah // 2 + 4], fill=(70, 200, 100))
    # Water leak overflowing from bottom edge and dripping down wall
    leak_x = ax + random.choice([35, aw - 45])
    draw.ellipse([leak_x - 12, ay + ah - 6, leak_x + 12, ay + ah + 8], fill=(90, 175, 240))
    # Water stream & moisture stain down drywall
    draw.polygon([(leak_x - 10, ay + ah), (leak_x + 10, ay + ah), (leak_x + 16, h), (leak_x - 16, h)], fill=(195, 215, 230))
    # Water drops falling
    for dy in range(ay + ah + 15, h, 25):
        draw.ellipse([leak_x - 4, dy, leak_x + 4, dy + 12], fill=(60, 150, 235))
    return add_noise_and_lighting(img)


def render_broken_door(w=256, h=256):
    img = Image.new("RGB", (w, h), (140, 80, 40))
    draw = ImageDraw.Draw(img)
    # Realistic wood grain
    for y in range(h):
        col_val = int(100 + 40 * np.sin(y / 4.0) + random.randint(-10, 10))
        draw.line([(0, y), (w, y)], fill=(col_val + 30, col_val - 20, max(0, col_val - 60)))
    # Door panel frame borders
    draw.rectangle([25, 25, 231, 231], outline=(70, 35, 15), width=6)
    draw.rectangle([45, 45, 211, 211], outline=(175, 110, 60), width=3)
    # Big broken fracture / splintered hole
    crack_x = random.randint(90, 150)
    crack_y = random.randint(80, 160)
    draw.line([(crack_x - 40, crack_y - 60), (crack_x, crack_y), (crack_x + 50, crack_y + 70)], fill=(25, 10, 5), width=5)
    # Splinters
    for _ in range(15):
        sx = crack_x + random.randint(-30, 30)
        sy = crack_y + random.randint(-40, 40)
        draw.line([(sx, sy), (sx + random.randint(-15, 15), sy + random.randint(-20, 20))], fill=(210, 160, 100), width=2)
    return add_noise_and_lighting(img)


def render_dirty_floor(w=256, h=256):
    img = Image.new("RGB", (w, h), (215, 210, 200))
    draw = ImageDraw.Draw(img)
    # Tile grout grid (perspective floor tiles)
    for x in range(0, w, 50):
        draw.line([(x, 0), (x, h)], fill=(160, 155, 145), width=2)
    for y in range(0, h, 50):
        draw.line([(0, y), (w, y)], fill=(160, 155, 145), width=2)
    # Grime, muddy splotches, spills, footprints
    for _ in range(45):
        mx = random.randint(15, w - 15)
        my = random.randint(15, h - 15)
        mr = random.randint(10, 35)
        stain_color = random.choice([
            (90, 75, 55),   # mud
            (70, 50, 35),   # coffee spill
            (110, 105, 95), # grey dirt
            (50, 45, 40),   # grime
        ])
        draw.ellipse([mx - mr, my - mr, mx + mr, my + mr], fill=stain_color)
    return add_noise_and_lighting(img)


RENDERERS = {
    "plumbing_pipe_leak": render_pipe_leak,
    "plumbing_tap_leak": render_tap_leak,
    "plumbing_broken_pipe": render_broken_pipe,
    "plumbing_blocked_drain": render_blocked_drain,
    "electrical_burned_socket": render_burned_socket,
    "electrical_damaged_socket": render_damaged_socket,
    "electrical_exposed_wire": render_exposed_wire,
    "electrical_overloaded_socket": render_overloaded_socket,
    "ac_dirty_filter": render_dirty_filter,
    "ac_water_leak": render_ac_water_leak,
    "carpentry_broken_door": render_broken_door,
    "cleaning_dirty_floor": render_dirty_floor,
}


def generate_realistic_raw_dataset(base_raw_dir: str, num_per_class: int = 40):
    print(f"[*] Generating realistic domain dataset in: {base_raw_dir} ({num_per_class} per class)")
    os.makedirs(base_raw_dir, exist_ok=True)

    for class_name in CLASSES:
        class_dir = os.path.join(base_raw_dir, class_name)
        os.makedirs(class_dir, exist_ok=True)
        renderer = RENDERERS.get(class_name, render_pipe_leak)

        for i in range(1, num_per_class + 1):
            img = renderer()
            file_path = os.path.join(class_dir, f"sample_{i:03d}.jpg")
            img.save(file_path, "JPEG", quality=95)

    print(f"[SUCCESS] High-fidelity dataset generated across {len(CLASSES)} classes ({len(CLASSES) * num_per_class} total images).")


if __name__ == "__main__":
    raw_path = os.path.abspath(os.path.join(os.path.dirname(__file__), "dataset", "raw"))
    generate_realistic_raw_dataset(raw_path, num_per_class=40)
