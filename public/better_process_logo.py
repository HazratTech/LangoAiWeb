from PIL import Image

def crop_and_remove_background(input_path, output_path):
    print(f"Processing {input_path}...")
    img = Image.open(input_path)
    img = img.convert("RGBA")
    
    # 1. First, simply crop the image to the central square that contains the app icon.
    # Based on the user's screenshot, there is a large white border around the actual rounded app icon.
    # We can detect the bonding box of the non-white content or just crop centrally if we knew dimensions.
    # Let's try finding the bounding box of non-white pixels.
    
    datas = img.getdata()
    new_data = []
    
    # Threshold for "white". The image has a slight shadow/gradient background, so it's not pure white (255).
    # The user marked the outer white area. The icon itself is blue.
    # Let's say anything very bright is background.
    
    # Better approach: The user wants to keep the Rounded Square Icon and remove the white/light box around it.
    # We can try to find the bounding box of the colored region (the blue bird).
    # But the bird is on a blue rounded square. 
    # Let's toggle alpha based on brightness.
    
    width, height = img.size
    
    # Analyze corners to pick background color
    corner_color = img.getpixel((0, 0))
    print(f"Corner color: {corner_color}")

    # It seems the background is not just white, but maybe a light gradient.
    # Let's try a flood fill or simple distance check from corner color.
    
    # Create a mask
    for item in datas:
        # Check tolerance (e.g., within 10-20 values of 255)
        # Or checking against the corner color
        # Since the icon is a distinct blue shape, let's make everything TRANSPARENT that is "light" 
        # BUT the eyes are white. We must be careful not to make eyes transparent.
        # Flood fill from corners is safest for this "outer boxing" removal.
        new_data.append(item)

    # Let's use a smarter flood filling approach for outer removal
    # We will create a new image for manipulation
    processed_img = Image.new("RGBA", img.size)
    processed_img.putdata(datas)
    
    # Flood fill corners with 0 alpha
    # seed points: corners
    from collections import deque
    
    def flood_fill_transparency(image, threshold=30):
        # customized flood fill to make pixels transparent if they are close to white/background color
        pixels = image.load()
        w, h = image.size
        
        # Start from top-left, top-right, bottom-left, bottom-right
        seeds = [(0, 0), (w-1, 0), (0, h-1), (w-1, h-1)]
        queue = deque(seeds)
        visited = set(seeds)
        
        # Assumption: Corners are definitely background
        bg_reference = pixels[0, 0] 
        
        def is_similar(p1, p2, thresh):
            return abs(p1[0] - p2[0]) < thresh and \
                   abs(p1[1] - p2[1]) < thresh and \
                   abs(p1[2] - p2[2]) < thresh

        while queue:
            x, y = queue.popleft()
            current_pixel = pixels[x, y]
            
            # Make it transparent
            pixels[x, y] = (0, 0, 0, 0)
            
            # Check neighbors
            for dx, dy in [(-1, 0), (1, 0), (0, -1), (0, 1)]:
                nx, ny = x + dx, y + dy
                if 0 <= nx < w and 0 <= ny < h:
                    if (nx, ny) not in visited:
                        neighbor = pixels[nx, ny]
                        # If neighbor is similar to the corner reference (background), continue fill
                        if is_similar(neighbor, bg_reference, threshold):
                            visited.add((nx, ny))
                            queue.append((nx, ny))
                            
        return image

    processed_img = flood_fill_transparency(processed_img, threshold=40) # Increased threshold to catch shadows
    
    # Now Crop to the bounding box of non-transparent pixels
    bbox = processed_img.getbbox()
    if bbox:
        processed_img = processed_img.crop(bbox)
        
    processed_img.save(output_path)
    print(f"Saved to {output_path}")
    
    # Generate favicons from this clean image
    icon_sizes = [(16, 16), (32, 32), (48, 48)]
    processed_img.save("favicon.ico", format="ICO", sizes=icon_sizes)
    print("Regenerated favicon.ico")
    
    apple_icon = processed_img.resize((180, 180), Image.Resampling.LANCZOS)
    apple_icon.save("apple-touch-icon.png")
    
    sizes = {
        "android-chrome-192x192.png": (192, 192),
        "android-chrome-512x512.png": (512, 512),
        "favicon-32x32.png": (32, 32),
        "favicon-16x16.png": (16, 16)
    }

    for filename, size in sizes.items():
        resized = processed_img.resize(size, Image.Resampling.LANCZOS)
        resized.save(filename)
        print(f"Regenerated {filename}")

if __name__ == "__main__":
    crop_and_remove_background("logo.png", "logo-transparent.png")
