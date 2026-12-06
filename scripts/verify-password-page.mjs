import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const code = fs.readFileSync('client/senha.js', 'utf8').replace(/^import .*;\n/, '');
async function setup(search = '', user = null, origin = 'https://acervofeminista.org') {
  const elements = new Map();
  const $ = id => { if (!elements.has(id)) elements.set(id, {value:'',hidden:false,checked:false,disabled:false,listeners:{},addEventListener(type,fn){this.listeners[type]=fn;},focus(){},reset(){this.didReset=true;}}); return elements.get(id); };
  let base, request, reset, changed, error, destination;
  const auth = {
    getSession:async()=>({data:{user}}),
    requestPasswordReset:async data=>{request=data;return error?{error:{message:error}}:{};},
    resetPassword:async data=>{reset=data;return error?{error:{message:error}}:{};},
    changePassword:async data=>{changed=data;return {};},signOut:async()=>{},
  };
  const context = vm.createContext({document:{getElementById:$},createAuthClient:url=>{base=url;return auth;},location:{origin,search,reload(){},replace(url){destination=url;}},URLSearchParams,history:{replaceState(){}}});
  vm.runInContext(code, context);
  await new Promise(r=>setImmediate(r));
  async function submit(id) { const form=$(id);const button={disabled:false};form.querySelector=()=>button;form.listeners.submit({preventDefault(){},target:form});await new Promise(r=>setImmediate(r));assert.equal(button.disabled,false); }
  return {$,submit,get destination(){return destination;},get base(){return base;},get request(){return request;},get reset(){return reset;},get changed(){return changed;},setError:value=>{error=value;}};
}
const page=await setup();assert.equal(page.base,'https://acervofeminista.org/api/auth');assert.equal(page.$('request').hidden,false);
page.$('request-email').value=' test@example.invalid ';await page.submit('request-form');assert.equal(page.request.email,'test@example.invalid');assert.equal(page.request.redirectTo,'https://acervofeminista.org/senha.html');
page.setError('Invalid origin');await page.submit('request-form');assert.match(page.$('status').textContent,/domínio.*Neon Auth/);assert.equal(page.$('status').className,'status error');
const reset=await setup('?token=fixture-token');assert.equal(reset.$('reset').hidden,false);reset.$('reset-new').value=reset.$('reset-confirm').value='fixture-password';await reset.submit('reset-form');assert.equal(reset.reset.token,'fixture-token');assert.equal(reset.$('request').hidden,false);assert.equal(reset.$('reset').hidden,true);
const change=await setup('',{email:'test@example.invalid'});assert.equal(change.$('change').hidden,false);change.$('change-current').value='fixture-old';change.$('change-new').value=change.$('change-confirm').value='fixture-new';await change.submit('change-form');assert.equal(change.changed.currentPassword,'fixture-old');
console.log('PASS password page: same-origin proxy, signed-in session, reset request, local origin error, token reset and completed form state.');

for (const origin of ['https://www.acervofeminista.org','https://www.acervofeminista.site']) {
 const other = await setup('', null, origin); other.$('request-email').value='test@example.invalid'; await other.submit('request-form'); assert.equal(other.request.redirectTo,'https://acervofeminista.org/senha.html');
}

assert.equal(reset.destination,'https://acervofeminista.org/');
const failed=await setup('?token=expired-fixture');failed.setError('Invalid token');failed.$('reset-new').value=failed.$('reset-confirm').value='fixture-password';await failed.submit('reset-form');assert.equal(failed.destination,undefined);assert.equal(failed.$('status').className,'status error');
console.log('PASS redirect home only after successful reset; errors stay on form; no token in destination.');
