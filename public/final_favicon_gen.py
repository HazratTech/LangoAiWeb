from PIL import Image
import os

def regenerate_favicons(source_path):
    if not os.path.exists(source_path):
        print(f"Error: {source_path} does not exist.")
        return

    print(f"Processing {source_path} to regenerate favicons...")
    img = Image.open(source_path)
    
    # Ensure it is square - resize to largest needed size first
    base_size = (512, 512)
    img_resized = img.resize(base_size, Image.Resampling.LANCZOS)
    
    # Generate favicon.ico (multi-size)
    # Browsers look for 16, 32, 48 usually.
    icon_sizes = [(16, 16), (32, 32), (48, 48)]
    img_resized.save("favicon.ico", format="ICO", sizes=icon_sizes)
    print("Regenerated favicon.ico")

    # Apple Touch Icon (180x180)
    apple_icon = img_resized.resize((180, 180), Image.Resampling.LANCZOS)
    apple_icon.save("apple-touch-icon.png")
    print("Regenerated apple-touch-icon.png")

    # Android / Web Manifest icons
    sizes = {
        "android-chrome-192x192.png": (192, 192),
        "android-chrome-512x512.png": (512, 512),
        "favicon-32x32.png": (32, 32),
        "favicon-16x16.png": (16, 16)
    }

    for filename, size in sizes.items():
        resized = img_resized.resize(size, Image.Resampling.LANCZOS)
        resized.save(filename)
        print(f"Regenerated {filename}")

if __name__ == "__main__":
    # Use logo.png which is the user's preferred current file
    regenerate_favicons("logo.png")
