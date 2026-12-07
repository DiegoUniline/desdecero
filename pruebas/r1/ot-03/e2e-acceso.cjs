const {chromium}=require('playwright');
const B='http://localhost:4173', O='/home/user/desdecero/pruebas/r1/ot-03/';
const correo=process.argv[2], clave='Prueba-e2e-2026';
const log=[];const ok=(m)=>{log.push('OK '+m);console.log('OK',m)};
(async()=>{const b=await chromium.launch();const ctx=await b.newContext({viewport:{width:375,height:812},deviceScaleFactor:2});const p=await ctx.newPage();
const errs=[];p.on('pageerror',e=>errs.push(e.message));
for(let i=0;i<20;i++){try{await p.goto(B+'/proyecto/9');break}catch{await new Promise(r=>setTimeout(r,300))}}
await p.waitForURL('**/entrar');ok('sin sesión, ruta interna → Entrar');
await p.screenshot({path:O+'entrar-375.png'});
await p.getByRole('link',{name:'Crea una'}).click();
await p.getByRole('button',{name:'Crear cuenta'}).click();
await p.getByText('Escribe tu nombre.').waitFor();ok('validación: campos vacíos muestran qué falta');
await p.getByLabel('Tu nombre').fill('Prueba E2E');await p.getByLabel('Correo').fill(correo);await p.getByLabel('Contraseña', { exact: true }).fill(clave);
await p.screenshot({path:O+'crear-cuenta-375.png'});
await p.getByRole('button',{name:'Crear cuenta'}).click();
await Promise.race([p.waitForURL('**/revisa-tu-correo',{timeout:15000}),p.getByRole('alert').waitFor({timeout:15000})]);
if(!p.url().includes('revisa-tu-correo')){console.log('ALERTA', await p.getByRole('alert').innerText());await p.screenshot({path:O+'error-registro.png'});console.log(JSON.stringify(errs));await b.close();process.exit(2)}
ok('crear cuenta → «Revisa tu correo»');await p.screenshot({path:O+'revisa-correo-375.png'});
await p.goto(B+'/entrar');await p.getByLabel('Correo').fill(correo);await p.getByLabel('Contraseña', { exact: true }).fill(clave);await p.getByRole('button',{name:'Entrar'}).click();
await p.getByText(/Confirma tu correo/).waitFor();ok('entrar sin confirmar → «Confirma tu correo» + reenviar');
await p.screenshot({path:O+'sin-confirmar-375.png'});
console.log('ESPERANDO_CONFIRMACION');
await new Promise(r=>{process.stdin.once('data',r)});
await p.getByLabel('Contraseña', { exact: true }).fill('equivocada-123');await p.getByRole('button',{name:'Entrar'}).click();
await p.getByText('Correo o contraseña incorrectos.').waitFor();ok('contraseña incorrecta → mensaje sin decir cuál dato');
await p.getByLabel('Contraseña', { exact: true }).fill(clave);await p.getByRole('button',{name:'Entrar'}).click();
await p.getByRole('heading',{name:'Hola, Prueba E2E'}).waitFor({timeout:15000});ok('entrar → «Hola, Prueba E2E» (nombre desde la tabla usuarios)');
await p.screenshot({path:O+'inicio-375.png'});
await p.reload();await p.getByRole('heading',{name:'Hola, Prueba E2E'}).waitFor();ok('la sesión se conserva al recargar');
await p.goto(B+'/entrar');await p.waitForURL(B+'/');ok('con sesión, Entrar regresa al inicio');
await p.getByRole('button',{name:'Salir'}).click();await p.waitForURL('**/entrar');ok('salir → Entrar');
await p.goto(B+'/');await p.waitForURL('**/entrar');ok('tras salir, el inicio vuelve a pedir Entrar');
await p.goto(B+'/crear-cuenta');await p.getByLabel('Tu nombre').fill('Otra');await p.getByLabel('Correo').fill(correo);await p.getByLabel('Contraseña', { exact: true }).fill(clave);
await p.getByRole('button',{name:'Crear cuenta'}).click();await p.getByText(/Ya existe una cuenta/).waitFor({timeout:15000});ok('correo ya registrado → mensaje + enlace a Entrar');
await p.goto(B+'/nueva-contrasena');await p.getByText(/El enlace ya venció/).waitFor();ok('nueva contraseña sin enlace válido → pide uno nuevo');
await p.goto(B+'/entrar');await ctx.setOffline(true);await p.getByLabel('Correo').fill(correo);await p.getByLabel('Contraseña', { exact: true }).fill(clave);await p.getByRole('button',{name:'Entrar'}).click();
await p.getByText(/No hay conexión/).waitFor({timeout:20000});ok('sin conexión → «No hay conexión…», sin pantalla en blanco');await ctx.setOffline(false);
// computadora
const d=await b.newPage({viewport:{width:1280,height:800},deviceScaleFactor:2});await d.goto(B+'/entrar');await d.screenshot({path:O+'entrar-1280.png'});
await d.getByLabel('Correo').fill(correo);await d.getByLabel('Contraseña', { exact: true }).fill(clave);await d.getByRole('button',{name:'Entrar'}).click();await d.getByRole('heading',{name:'Hola, Prueba E2E'}).waitFor({timeout:15000});await d.screenshot({path:O+'inicio-1280.png'});ok('entrar en computadora (1280 px)');
for(const [pg,n] of [[p,'375'],[d,'1280']]){const sx=await pg.evaluate(()=>document.documentElement.scrollWidth-document.documentElement.clientWidth);const chicos=await pg.evaluate(()=>[...document.querySelectorAll('button,input')].filter(e=>e.getBoundingClientRect().height<44).length);log.push(`${n}px: scroll horizontal ${sx}, controles <44px ${chicos}`)}
log.push('errores de página: '+errs.length);console.log(log.slice(-3).join('\n'));
require('fs').writeFileSync(O+'e2e-log.txt',log.join('\n')+'\n');await b.close()})().catch(e=>{console.error('FALLO',e.message);process.exit(1)});
