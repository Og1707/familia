import {test,expect} from '@playwright/test';
const code='0123456789abcdef0123456789abcdef0123456789abcdef';
test.afterEach(async ({page})=>{expect(await page.evaluate(()=>localStorage.length+sessionStorage.length)).toBe(0);});
async function login(page,index=0){await page.goto('/');await page.getByRole('button',{name:'Comenzar'}).click();await page.getByText(`Persona Prueba ${index}`,{exact:true}).click();await page.getByLabel('Tu código privado').fill(code);await page.getByRole('button',{name:'Continuar',exact:true}).click();}
test('CP-004/006/008/009/010/015/017: flujo persistente entre navegadores',async({page,browser})=>{
 await login(page);await expect(page.getByRole('button',{name:'Girar la ruleta'})).toBeVisible();
 await page.getByRole('button',{name:'Girar la ruleta'}).click();await expect(page.getByRole('button',{name:'Girar la ruleta'})).toBeDisabled();
 await expect(page.getByRole('heading',{name:/Ya tienes/})).toBeVisible({timeout:10000});const receiver=await page.locator('h2').textContent();await expect(page.getByText(/50\.000/)).toBeVisible();await expect(page.getByRole('img',{name:/Fotografía pendiente/})).toBeVisible();
 await page.reload();await login(page);await expect(page.locator('h2')).toHaveText(receiver);
 await page.getByRole('button',{name:'Volver al inicio'}).click();await expect(page.getByRole('button',{name:'Comenzar'})).toBeVisible();
 const context=await browser.newContext();const other=await context.newPage();await login(other);await expect(other.locator('h2')).toHaveText(receiver);await context.close();
});
test('CP-016: pérdida de respuesta después de confirmar el giro',async({page})=>{
 await login(page,1);await page.route('**/api/draw/spin',async route=>{await route.fetch();await route.abort('connectionfailed');});await page.getByRole('button',{name:'Girar la ruleta'}).click();await expect(page.getByRole('heading',{name:/Ya tienes/})).toBeVisible();
});
test('CP-005: fotografía autorizada se decodifica en el navegador',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});await login(page,3);await page.getByRole('button',{name:'Girar la ruleta'}).click();const img=page.locator('.portrait img');await expect(img).toBeVisible();await expect.poll(()=>img.evaluate(el=>el.complete&&el.naturalWidth===480&&el.naturalHeight===600)).toBe(true);
});
test('CP-020: 320/375/768/1440 sin desbordamiento, teclado y movimiento reducido',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const width of [320,375,768,1440]){await page.setViewportSize({width,height:900});await page.goto('/');await page.screenshot({path:`test-results/welcome-${width}.png`,fullPage:true});const overflow=await page.evaluate(()=>[...document.querySelectorAll('body *')].filter(el=>el.getBoundingClientRect().right>innerWidth+1).map(el=>({tag:el.tagName,class:el.className,right:el.getBoundingClientRect().right})));expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth),JSON.stringify(overflow)).toBe(true);}
 await page.setViewportSize({width:320,height:800});await page.goto('/');await expect(page.locator('#app')).toBeFocused();await page.keyboard.press('Tab');await expect(page.getByRole('button',{name:'Comenzar'})).toBeFocused();await page.keyboard.press('Enter');await expect(page.getByRole('heading',{name:'¿Quién eres?'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);
 await page.getByText('Persona Prueba 2',{exact:true}).click();await page.getByLabel('Tu código privado').fill(code);await page.getByRole('button',{name:'Continuar',exact:true}).click();await expect(page.getByRole('button',{name:'Girar la ruleta'})).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'test-results/wheel-320.png',fullPage:true});await page.getByRole('button',{name:'Girar la ruleta'}).click();await expect(page.locator('h2')).toBeVisible();expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true);await page.screenshot({path:'test-results/result-320.png',fullPage:true});
});

test('una fotografía tardía no pasa al resultado de otra sesión',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 let release,started;
 const held=new Promise(resolve=>{release=resolve;});
 const pending=new Promise(resolve=>{started=resolve;});
 let first=true;
 await page.route('**/api/draw/result/photo',async route=>{
  if(!first){await route.continue();return;}
  first=false;const response=await route.fetch();started();await held;await route.fulfill({response});
 });
 await login(page,3);await expect(page.locator('h2')).toBeVisible();await pending;
 await page.getByRole('button',{name:'Volver al inicio'}).click();
 await page.getByRole('button',{name:'Comenzar'}).click();
 await page.getByText('Persona Prueba 0',{exact:true}).click();await page.getByLabel('Tu código privado').fill(code);
 await page.getByRole('button',{name:'Continuar',exact:true}).click();
 await expect(page.locator('h2')).toBeVisible();
 const response=page.waitForResponse('**/api/draw/result/photo');release();await response;
 await expect(page.getByRole('img',{name:/Fotografía pendiente/})).toBeVisible();
 await expect(page.locator('.portrait img')).toHaveCount(0);
});

test('los participantes restantes completan el sorteo desde la interfaz',async({page})=>{
 await page.emulateMedia({reducedMotion:'reduce'});
 for(const index of [4,5]){
  await login(page,index);await expect(page.getByRole('button',{name:'Girar la ruleta'})).toBeVisible();
  await page.getByRole('button',{name:'Girar la ruleta'}).click();
  await expect(page.locator('h2')).toBeVisible();
  await expect(page.locator('h2')).not.toHaveText(`Persona Prueba ${index}`);
  await page.getByRole('button',{name:'Volver al inicio'}).click();
 }
});

