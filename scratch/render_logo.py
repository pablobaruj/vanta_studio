import os
import sys

def install_and_import(package):
    import importlib
    try:
        importlib.import_module(package)
    except ImportError:
        import subprocess
        subprocess.check_call([sys.executable, "-m", "pip", "install", package])

# Make sure Pillow is installed
install_and_import('pillow')

from PIL import Image, ImageDraw, ImageFont

def draw_vanta_logo():
    # Create a 800x960 image with transparent background (RGBA)
    w, h = 800, 960
    img = Image.new("RGBA", (w, h), (0, 0, 0, 0))
    draw = ImageDraw.Draw(img)

    # 1. Draw open hexagon outline (thin silver lines)
    # Scaled translation (x + 200, y + 80)
    # Outline path coordinates:
    # 32, 24 -> 18, 24 -> 8, 48 -> 26, 78 -> 74, 78 -> 92, 48 -> 82, 24 -> 68, 24
    scale = 4.0 # scale factor for 100x100 to 400x400
    ox, oy = 200, 80 # offset
    
    def transform_pt(px, py):
        return (ox + px * scale, oy + py * scale)

    hexagon_pts = [
        transform_pt(32, 24),
        transform_pt(18, 24),
        transform_pt(8, 48),
        transform_pt(26, 78),
        transform_pt(74, 78),
        transform_pt(92, 48),
        transform_pt(82, 24),
        transform_pt(68, 24)
    ]
    
    # Draw outline
    draw.line(hexagon_pts, fill=(244, 243, 240, 76), width=7, joint="round")

    # 2. Draw stylized V
    # Gradient stops: start #8D84FF (141, 132, 255), end #4CE2F4 (76, 226, 244)
    # We can approximate the gradient by rendering multiple small polygons or just a solid color with a nice metallic silver-white, which is extremely elegant, or a linear interpolation of colors.
    # Let's do a beautiful gradient interpolation!
    
    def get_grad_color(val): # val between 0 and 1
        r = int(141 + (76 - 141) * val)
        g = int(132 + (226 - 132) * val)
        b = int(255 + (244 - 255) * val)
        return (r, g, b, 255)

    # We will draw the left branch (L) and right branch (R)
    # Left branch coordinates:
    # 29, 12 -> 41, 12 -> 53, 76 -> 41, 76
    # Right branch coordinates:
    # 71, 12 -> 59, 12 -> 47, 76 -> 59, 76
    
    # Left branch coordinates
    l_pts = [transform_pt(29, 12), transform_pt(41, 12), transform_pt(53, 76), transform_pt(41, 76)]
    # Right branch coordinates
    r_pts = [transform_pt(71, 12), transform_pt(59, 12), transform_pt(47, 76), transform_pt(59, 76)]
    # Gap/Shadow coordinates for overlay
    shadow_pts = [transform_pt(59, 12), transform_pt(46, 76), transform_pt(54, 76), transform_pt(71, 12)]

    # Draw shadow first (cutout of the background)
    # In RGBA with transparency, the shadow can be transparent (0, 0, 0, 0) or background color (5, 5, 6, 255)
    # Let's draw it as transparent or deep dark background to create the split
    draw.polygon(shadow_pts, fill=(5, 5, 6, 255))
    
    # Draw right branch (underneath)
    draw.polygon(r_pts, fill=(76, 226, 244, 255)) # cyan
    
    # Draw left branch (on top)
    draw.polygon(l_pts, fill=(141, 132, 255, 255)) # violet
    
    # Re-draw overlapping details with a gradient look
    # For a perfect gradient, we fill the polygons with a horizontal/diagonal pixel loop or simple blend
    # Let's write a simple pixel-by-pixel gradient filler for the polygon bounds to make it look 10K quality!
    
    # Left polygon mask
    mask_l = Image.new("L", (w, h), 0)
    draw_mask_l = ImageDraw.Draw(mask_l)
    draw_mask_l.polygon(l_pts, fill=255)
    
    # Right polygon mask
    mask_r = Image.new("L", (w, h), 0)
    draw_mask_r = ImageDraw.Draw(mask_r)
    draw_mask_r.polygon(r_pts, fill=255)
    
    # Fill gradient
    for y in range(int(oy + 12*scale), int(oy + 76*scale)):
        pct = (y - (oy + 12*scale)) / (64*scale)
        color = get_grad_color(pct)
        # Create a line of this color
        temp_line = Image.new("RGBA", (w, 1), color)
        # Paste onto image using masks
        img.paste(temp_line, (0, y), mask=mask_l.crop((0, y, w, y+1)))
        img.paste(temp_line, (0, y), mask=mask_r.crop((0, y, w, y+1)))

    # Re-draw the gap (shadow) to ensure it cuts through the right branch
    draw.polygon(shadow_pts, fill=(0, 0, 0, 0)) # transparent cut!
    
    # Draw inner line overlays (opacity 0.4 gray)
    draw.line([transform_pt(35, 12), transform_pt(47, 76)], fill=(5, 5, 6, 100), width=3)
    draw.line([transform_pt(65, 12), transform_pt(53, 76)], fill=(5, 5, 6, 100), width=3)

    # 3. Draw Text "VANTA" & "STUDIO"
    # Try to load a nice font, otherwise fallback to default
    try:
        # Load standard system fonts on Windows or fallbacks
        font_serif = ImageFont.truetype("georgiab.ttf", 100) # Georgia Bold
        font_sans = ImageFont.truetype("arial.ttf", 45) # Arial
    except IOError:
        font_serif = ImageFont.load_default()
        font_sans = ImageFont.load_default()

    # Draw VANTA
    draw.text((400, 660), "VANTA", fill=(244, 243, 240, 255), font=font_serif, anchor="mm")
    # Draw STUDIO with letter spacing (we draw character by character or draw spaces)
    draw.text((400, 780), "S T U D I O", fill=(166, 165, 158, 255), font=font_sans, anchor="mm")

    # Save PNG
    output_path = os.path.join("assets", "logo_full.png")
    img.save(output_path, "PNG")
    print(f"Successfully generated {output_path}")

if __name__ == "__main__":
    os.makedirs("assets", exist_ok=True)
    draw_vanta_logo()
