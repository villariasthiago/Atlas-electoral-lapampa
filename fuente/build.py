# Compila el Atlas. Uso: python3 build.py ACTUAL.html SALIDA.html  (en la carpeta con los fuentes)
# Requisitos: npm i react@18.3.1 react-dom@18.3.1 esbuild @fontsource-variable/archivo
# Los datos (5 bloques JSON), el icono y la tipografia se toman del index.html actual.
import re,subprocess,sys,os
act=open(sys.argv[1],encoding='utf-8').read(); r=lambda f:open(next(x for x in(f,f+'.txt') if os.path.exists(x)),encoding='utf-8').read()
open('main.jsx','w').write("import * as React from 'react';import * as ReactDOM from 'react-dom/client';\n"+r('core.js')+'\n'+''.join(r(f) for f in('a_base.jsx','b_elec.jsx','c_estado.jsx','e_inter.jsx','d_app.jsx')))
subprocess.run(['node_modules/.bin/esbuild','main.jsx','--bundle','--minify','--format=iife','--target=es2019','--charset=utf8','--define:process.env.NODE_ENV="production"','--outfile=bundle.js'],check=True)
font=re.search(r'data:font/woff2;base64,([^)]+)',act)[1]; dk=r('dark.txt').strip()
css=r('style.css').replace('@@FONT@@',font).replace('@@DARKMQ@@','@media(prefers-color-scheme:dark){:root:not([data-theme=light]){'+dk+'}}\n:root[data-theme=dark]{'+dk+'}')
a=act.index('<style>@font-face'); b=act.index('</style>',a); k=act.index('</script>',act.index('id="patrimonio-data">'))+9; z=act.rindex('</script>')
open(sys.argv[2],'w',encoding='utf-8').write(act[:a]+'<style>'+css+act[b:k]+'\n<script>'+open('bundle.js',encoding='utf-8').read().replace('</script','<\\/script')+act[z:])
