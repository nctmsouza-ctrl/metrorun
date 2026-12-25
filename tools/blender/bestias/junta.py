import sys; from PIL import Image
L=[Image.open(f) for f in sys.argv[2:]]; I=Image.new('RGB',(sum(i.width for i in L),max(i.height for i in L))); x=0
for i in L: I.paste(i,(x,0)); x+=i.width
I.save(sys.argv[1],quality=88)
