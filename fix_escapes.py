# -*- coding: utf-8 -*-
import re, os

BASE = os.path.dirname(os.path.abspath(__file__))

files = [
    'src/App.jsx',
    'src/contexts/AuthContext.jsx',
    'src/pages/Login.jsx',
    'src/pages/Register.jsx',
    'src/pages/ForgotPassword.jsx',
]

for f in files:
    path = os.path.join(BASE, f)
    with open(path, 'r', encoding='utf-8') as fh:
        content = fh.read()
    
    # Replace \uXXXX with actual Unicode character
    def replace_escape(m):
        return chr(int(m.group(1), 16))
    
    new_content = re.sub(r'\\u([0-9a-fA-F]{4})', replace_escape, content)
    
    with open(path, 'w', encoding='utf-8') as fh:
        fh.write(new_content)
    
    count = len(re.findall(r'\\u[0-9a-fA-F]{4}', content))
    print(f'  Fixed {f}: {count} escapes replaced')