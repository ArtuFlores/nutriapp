"""Simulación de la lista de aceptación en el navegador (modo demo).

Uso, desde la raíz del proyecto:
    pip install playwright && playwright install chromium
    npm run build && npm run preview -- --port 4173 --host 127.0.0.1   (en otra terminal)
    python tests/acceptance/aceptacion.py
Para cada alergia compara el menú contra un plan de control sin restricciones.
"""
import json, subprocess
from playwright.sync_api import sync_playwright
cat=json.loads(subprocess.check_output(['node','tests/acceptance/catalogo.mjs']))
URL='http://127.0.0.1:4173'
def flow(pg, allergies=(), veg=False, budget='2000', goal='Perder peso'):
    pg.goto(URL); pg.evaluate('localStorage.clear()') if False else None
    def t(v): pg.get_by_label('Tu respuesta').fill(v); pg.get_by_role('button',name='Enviar').click()
    def c(n): pg.get_by_role('button',name=n,exact=True).click()
    t('Prueba'); t('30'); c('Hombre'); t('80'); t('175'); c('Moderado (3-5 días/semana)'); c(goal); c('No'); c('Sí' if veg else 'No')
    if allergies:
        for a in allergies: c(a)
        c('Continuar')
    else: c('No tengo alergias')
    t(budget); pg.get_by_text('IMC').wait_for()
def menu_text(pg):
    pg.get_by_role('button',name='Menú semanal',exact=True).click()
    pg.evaluate("document.querySelectorAll('details').forEach(d=>d.open=true)")
    return pg.inner_text('main') if pg.locator('main').count() else pg.inner_text('body')
res=[]
with sync_playwright() as p:
    b=p.chromium.launch()
    def page():
        ctx=b.new_context(viewport={'width':1280,'height':900}); pg=ctx.new_page(); errs=[]
        pg.on('pageerror',lambda e:errs.append(str(e))); pg.on('console',lambda m:m.type=='error' and errs.append(m.text)); return ctx,pg,errs
    # control
    ctx,pg,errs=page(); flow(pg); control=menu_text(pg).lower(); ctx.close()
    print('control len',len(control))
    for key,label in cat['ALLERGENS'].items():
        names=[i['name'] for i in cat['ing'] if key in i['allergens']]
        ctx,pg,errs=page(); flow(pg,[label]); txt=menu_text(pg).lower()
        found=[n for n in names if n.lower() in txt]
        in_ctrl=[n for n in names if n.lower() in control]
        ok=not found and len(txt)>300 and not errs
        res.append((f'alergia {label}',ok,f'ingredientes prohibidos: {len(names)}, presentes en control: {len(in_ctrl)}, aparecen con alergia: {found}'))
        ctx.close()
    # vegetariano
    ctx,pg,errs=page(); flow(pg,veg=True); txt=menu_text(pg).lower()
    meat=[i['name'] for i in cat['ing'] if i['meat']]; allf=[i['name'] for i in cat['ing'] if set(i['allergens'])&{'pescado','mariscos'}]
    bad=[n for n in set(meat+allf) if n.lower() in txt]
    res.append(('vegetariano',not bad and len(txt)>300,f'carnes/pescados que aparecen: {bad}')); ctx.close()
    # todas las alergias juntas
    ctx,pg,errs=page(); labels=list(cat['ALLERGENS'].values()); flow(pg,labels[:3]+[labels[4]]); txt=menu_text(pg).lower()
    prohibited=[i['name'] for i in cat['ing'] if set(i['allergens'])&{'lacteos','gluten','huevo','mariscos'}]
    bad=[n for n in prohibited if n.lower() in txt]
    res.append(('lácteos+gluten+huevo+mariscos',not bad and len(txt)>300,f'aparecen: {bad}')); ctx.close()
    # borrado
    ctx,pg,errs=page(); flow(pg,budget='2000'); pg.get_by_role('button',name='Nuevo plan').click(); flow_ok=True
    flow(pg,goal='Mantener peso')
    pg.get_by_role('button',name='Mis planes').click(); n0=pg.locator('ul.list li').count()
    pg.get_by_role('button',name='Eliminar').first.click(); pg.wait_for_timeout(500); n1=pg.locator('ul.list li').count()
    res.append(('borrar un plan',n0==2 and n1==1,f'planes antes: {n0}, después: {n1}'))
    pg.once('dialog',lambda d:d.dismiss()); pg.get_by_text('Borrar todos mis datos guardados').click(); pg.wait_for_timeout(400)
    n2=pg.locator('ul.list li').count()
    res.append(('cancelar borrado total',n2==1,f'planes tras cancelar: {n2}'))
    pg.once('dialog',lambda d:d.accept()); pg.get_by_text('Borrar todos mis datos guardados').click(); pg.wait_for_timeout(600)
    res.append(('borrar todos los planes',pg.get_by_text('Todavía no tienes planes guardados').count()==1,'mensaje de lista vacía visible'))
    res.append(('sin errores de consola',not errs,str(errs))); ctx.close()
    # desbordamiento móvil
    ctx=b.new_context(viewport={'width':390,'height':800}); pg=ctx.new_page(); flow(pg)
    ov=[]
    for tab in ['Resumen','Menú semanal','Costos','Mis planes']:
        pg.get_by_role('button',name=tab,exact=True).click(); ov.append(pg.evaluate('document.documentElement.scrollWidth>innerWidth'))
    res.append(('sin desbordamiento horizontal a 390 px',not any(ov),str(ov))); ctx.close(); b.close()
for n,ok,d in res: print(('OK  ' if ok else 'FALLA'),n,'-',d)
raise SystemExit(0 if all(r[1] for r in res) else 1)
