t=open('template.html').read()
three=open('node_modules/three/build/three.min.js').read()
game=open('game.js').read()
assert '</script' not in three and '</script' not in game
t=t.replace('/*THREE*/',three,1).replace('/*GAME*/',game,1)
import os; os.makedirs('dist',exist_ok=True)
open('dist/index.html','w').write(t)
print(len(t))
