import os
import re

target_dir = r"c:\Users\OMEN\Desktop\CEP project\frontend\src"

replacements = {
    r'\bbg-white\b': 'bg-white dark:bg-slate-800',
    r'\bbg-gray-50\b': 'bg-gray-50 dark:bg-slate-900',
    r'\btext-gray-900\b': 'text-gray-900 dark:text-white',
    r'\btext-gray-500\b': 'text-gray-500 dark:text-gray-400',
    r'\btext-gray-700\b': 'text-gray-700 dark:text-gray-300',
    r'\bborder-gray-100\b': 'border-gray-100 dark:border-slate-700',
    r'\bborder-gray-200\b': 'border-gray-200 dark:border-slate-600',
    r'\bbg-gray-200\b': 'bg-gray-200 dark:bg-slate-700',
    r'\bborder-gray-300\b': 'border-gray-300 dark:border-slate-600',
}

for root, _, files in os.walk(target_dir):
    for file in files:
        if file.endswith('.jsx'):
            filepath = os.path.join(root, file)
            with open(filepath, 'r', encoding='utf-8') as f:
                content = f.read()
                
            new_content = content
            for old, new in replacements.items():
                # Avoid doubling up
                new_content = re.sub(old + r'(?! dark:)', new, new_content)
                    
            if content != new_content:
                with open(filepath, 'w', encoding='utf-8') as f:
                    f.write(new_content)
                print(f"Updated {file}")
