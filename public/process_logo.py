from PIL import Image
import os

def remove_white_bg(img):
    img = img.convert("RGBA")
    datas = img.getdata()
    new_data = []
    for item in datas:
        # Check if the pixel is white (or very close to white)
        # item is (R, G, B, A)
        if item[0] > 240 and item[1] > 240 and item[2] > 240:
            new_data.append((255, 255, 255, 0)) # Make transparent
        else:
            new_data.append(item)
    img.putdata(new_data)
    return img

def main():
    try:
        source_path = "logo.png"
        if not os.path.exists(source_path):
            print(f"Error: {source_path} not found.")
            return

        print("Processing logo.png...")
        img = Image.open(source_path)
        
        # 1. Create Transparent Version
        img_trans = remove_white_bg(img)
        img_trans.save("logo-transparent.png", "PNG")
        print("created logo-transparent.png")

        # 2. Generate Favicon sizes
        # Base for favicons should be square. If logo isn't square, we might need to center it or just resize.
        # Assuming logo is roughly square or user accepts resize.
        
        # Resize algorithm
        # favicon.ico (multi-size)
        icon_sizes = [(16, 16), (32, 32), (48, 48)]
        img_trans.save("favicon.ico", format="ICO", sizes=icon_sizes)
        print("created favicon.ico")

        # Apple Touch Icon (180x180) - Usually needs opaque bg, but transparent often works or black bg. 
        # iOS adds white/black background automatically if transparent, sometimes black.
        # Let's keep it transparent for now or add a nice colored background if requested. 
        # User said "remove white background", so likely wants transparent.
        apple_icon = img_trans.resize((180, 180), Image.Resampling.LANCZOS)
        apple_icon.save("apple-touch-icon.png")
        print("created apple-touch-icon.png")

        # Android / Web Manifest icons
        sizes = {
            "android-chrome-192x192.png": (192, 192),
            "android-chrome-512x512.png": (512, 512),
            "favicon-32x32.png": (32, 32),
            "favicon-16x16.png": (16, 16)
        }

        for filename, size in sizes.items():
            resized = img_trans.resize(size, Image.Resampling.LANCZOS)
            resized.save(filename)
            print(f"created {filename}")

    except Exception as e:
        print(f"Error: {e}")

if __name__ == "__main__":
    main()
