#!/usr/bin/env python3
"""Join verify.mjs phone screenshots four to a sheet, so every step can be looked at.

    python3 contact_sheet.py out/shots-p01      # writes sheet0.png, sheet1.png, ... there
"""
import sys, glob
from PIL import Image
d=sys.argv[1]; fs=sorted(glob.glob(f'{d}/shot-phone-step*.png'))+sorted(glob.glob(f'{d}/shot-phone-case-*.png'))
per=4
for i in range(0,len(fs),per):
    ims=[Image.open(f) for f in fs[i:i+per]]
    sc=0.5; w=int(sum(im.width*sc+8 for im in ims)); h=int(max(im.height*sc for im in ims))
    s=Image.new('RGB',(w,h),'white'); x=0
    for im in ims: s.paste(im.resize((int(im.width*sc),int(im.height*sc))),(x,0)); x+=int(im.width*sc)+8
    s.save(f'{d}/sheet{i//per}.png')
print(len(fs))
