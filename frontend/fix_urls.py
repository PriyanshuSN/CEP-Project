import os
import re

src_dir = r"C:\Users\OMEN\Desktop\CEP project\frontend\src"

for root, _, files in os.walk(src_dir):
    for file in files:
        if file.endswith(".jsx"):
            path = os.path.join(root, file)
            with open(path, "r", encoding="utf-8") as f:
                content = f.read()
            
            # Replace http://localhost:5000 with empty string
            new_content = content.replace("http://localhost:5000", "")
            
            if new_content != content:
                with open(path, "w", encoding="utf-8") as f:
                    f.write(new_content)
                print(f"Updated {file}")
