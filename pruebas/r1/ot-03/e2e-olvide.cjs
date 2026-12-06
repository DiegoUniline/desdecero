const {chromium}=require('playwright');(async()=>{const b=await chromium.launch();const p=await b.newPage({viewport:{width:375,height:812},deviceScaleFactor:2});
await p.goto('http://localhost:4173/olvide-contrasena');await p.getByLabel('Correo').fill(process.argv[2]);await p.getByRole('button',{name:'Enviar enlace'}).click();
const r=await Promise.race([p.getByText(/te llegará un correo/).waitFor({timeout:15000}).then(()=>'OK olvidé mi contraseña → confirma que se envió el enlace'),p.getByRole('alert').waitFor({timeout:15000}).then(async()=>'AVISO '+await p.getByRole('alert').innerText())]);
console.log(r);await p.screenshot({path:'/home/user/desdecero/pruebas/r1/ot-03/olvide-375.png'});await b.close()})()
