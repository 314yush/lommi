import test from 'node:test';
import assert from 'node:assert/strict';
import {handleSignup,publicConfig,validateSignup} from '../lib/signup.mjs';

const env={WAITLIST_ENABLED:'true',APP_ORIGIN:'https://lommi.example',LEGAL_NAME:'Example Studio LLC',LEGAL_ADDRESS:'123 Example Street, Example City',MERCHANT_COUNTRY:'US',SUPPORT_EMAIL:'help@lommi.example',BUTTONDOWN_API_KEY:'private-provider-secret',BUTTONDOWN_USERNAME:'lommi-test',TURNSTILE_SITE_KEY:'real-looking-site-key',TURNSTILE_SECRET_KEY:'private-turnstile-secret',VERCEL_ENV:'production',VERCEL:'1'};
const valid={email:' First.Last+kitchen@example.com ',country:'CA',consent:true,website:'',token:'a-real-single-use-token'};
const generic='If a confirmation is needed, look out for an email from Lommi. Confirm your address to join the list. Already confirmed? You do not need to do anything.';
function request(body=valid,headers={},origin='https://lommi.example'){
  return new Request('https://lommi.example/api/waitlist',{method:'POST',headers:{'Content-Type':'application/json',Origin:origin,'x-vercel-forwarded-for':'203.0.113.4',...headers},body:typeof body==='string'?body:JSON.stringify(body)});
}
function services({challenge={success:true,hostname:'lommi.example',action:'waitlist'},status=201,result={id:'provider-private-id',email_address:'private@example.com',type:'unactivated'},throws=false}={}){
  const calls=[];
  return {calls,fetch:async(url,init)=>{
    calls.push({url,init});
    if(throws)throw new Error('secret upstream error private-provider-secret');
    return String(url).includes('siteverify')?Response.json(challenge):Response.json(result,{status});
  },now:()=>new Date('2026-11-30T20:00:00Z')};
}
test('disabled or incomplete settings never call external services',async()=>{
  for(const e of [{},{...env,WAITLIST_ENABLED:'false'},{...env,LEGAL_ADDRESS:''},{...env,BUTTONDOWN_API_KEY:''}]){
    const deps=services();const r=await handleSignup(request(),e,deps);assert.equal(r.status,503);assert.equal(deps.calls.length,0);
  }
});
test('public config is an allowlist and hides private credentials',()=>{
  const cfg=publicConfig(env);assert.equal(cfg.enabled,true);assert.equal(cfg.siteKey,env.TURNSTILE_SITE_KEY);
  assert.equal(JSON.stringify(cfg).includes('private-'),false);assert.equal('BUTTONDOWN_API_KEY' in cfg,false);
});
test('preview deployments and production test keys cannot collect signups',()=>{
  assert.equal(publicConfig({...env,VERCEL_ENV:'preview'}).enabled,false);
  assert.equal(publicConfig({...env,TURNSTILE_SITE_KEY:'1x00000000000000000000AA'}).enabled,false);
  assert.equal(publicConfig({...env,APP_ORIGIN:'http://lommi.example'}).enabled,false);
});
test('email normalization preserves alias and dot identity',()=>{
  assert.equal(validateSignup(valid).email,'first.last+kitchen@example.com');
});
test('hosted signup can open without API credentials while the collection API remains closed', async()=>{
  const hostedEnv={...env,WAITLIST_MODE:'hosted',BUTTONDOWN_API_KEY:'',TURNSTILE_SITE_KEY:'',TURNSTILE_SECRET_KEY:''};
  const cfg=publicConfig(hostedEnv);
  assert.equal(cfg.available,true);assert.equal(cfg.hosted,true);assert.equal(cfg.enabled,false);
  assert.equal(cfg.newsletterUrl,'https://buttondown.com/lommi-test');
  const deps=services();assert.equal((await handleSignup(request(),hostedEnv,deps)).status,503);assert.equal(deps.calls.length,0);
  assert.equal(publicConfig({...hostedEnv,WAITLIST_ENABLED:'false'}).available,false);
  assert.equal(publicConfig({...hostedEnv,VERCEL_ENV:'preview'}).available,false);
});
test('signup interest is validated and saved separately from any purchase', async()=>{
  assert.equal(validateSignup(valid).interest,'updates');
  assert.throws(()=>validateSignup({...valid,interest:'paid'}),/interest/i);
  const deps=services();const r=await handleSignup(request({...valid,interest:'preorder'}),env,deps);
  assert.equal(r.status,202);assert.equal(JSON.parse(deps.calls[1].init.body).metadata.interest,'preorder');
});
for(const email of ['bad','a b@example.com','a\n@example.com','a@@example.com','.a@example.com','a..b@example.com','a@localhost','<b>@example.com','x'.repeat(65)+'@example.com']){
  test(`rejects malformed email ${JSON.stringify(email)}`,()=>assert.throws(()=>validateSignup({...valid,email}),/email/i));
}
test('consent and supported country are required',()=>{
  assert.throws(()=>validateSignup({...valid,consent:'true'}),/consent/i);
  assert.throws(()=>validateSignup({...valid,country:'XX'}),/country/i);
  assert.throws(()=>validateSignup({...valid,extra:'field'}),/fields/i);
});
test('cross-origin, missing-origin and cross-site requests never reach services',async()=>{
  for(const req of [request(valid,{},'https://evil.example'),request(valid,{Origin:''}),request(valid,{'Sec-Fetch-Site':'cross-site'})]){
    const deps=services();assert.equal((await handleSignup(req,env,deps)).status,403);assert.equal(deps.calls.length,0);
  }
});
test('content type, malformed JSON and oversized bodies are rejected before verification',async()=>{
  for(const [req,status] of [[request(valid,{'Content-Type':'text/plain'}),415],[request('{'),400],[request('x'.repeat(4097)),413],[request(valid,{'Content-Length':'50000'}),413]]){
    const deps=services();assert.equal((await handleSignup(req,env,deps)).status,status);assert.equal(deps.calls.length,0);
  }
});
test('honeypot produces no subscription or service calls',async()=>{
  const deps=services();const r=await handleSignup(request({...valid,website:'https://spam.example'}),env,deps);assert.equal(r.status,202);assert.equal(deps.calls.length,0);
});
for(const challenge of [{success:false,'error-codes':['timeout-or-duplicate']},{success:true,hostname:'evil.example',action:'waitlist'},{success:true,hostname:'lommi.example',action:'other'}]){
  test(`rejects invalid or replayed challenge ${JSON.stringify(challenge)}`,async()=>{
    const deps=services({challenge});assert.equal((await handleSignup(request(),env,deps)).status,403);assert.equal(deps.calls.length,1);
  });
}
test('a new signup requires provider confirmation and returns no subscriber data',async()=>{
  const deps=services();const r=await handleSignup(request(),env,deps);
  assert.equal(r.status,202);assert.equal(r.headers.get('Cache-Control'),'no-store');
  assert.deepEqual(await r.json(),{message:generic});assert.equal(deps.calls.length,2);
  const sent=JSON.parse(deps.calls[1].init.body);
  assert.equal(sent.email_address,'first.last+kitchen@example.com');assert.equal(sent.type,'unactivated');
  assert.equal(sent.metadata.country,'CA');assert.equal(sent.metadata.consent_version,'launch-updates-v1');assert.equal(sent.ip_address,'203.0.113.4');
  const headers=new Headers(deps.calls[1].init.headers);
  assert.equal(headers.has('X-Buttondown-Collision-Behavior'),false);assert.equal(headers.has('X-Buttondown-Bypass-Firewall'),false);
});
for(const code of ['email_already_exists','subscriber_already_exists','subscriber_suppressed','subscriber_blocked','email_blocked']){
  test(`${code} preserves the contact and uses the same neutral response`,async()=>{
    const deps=services({status:400,result:{code,detail:'do not expose private@example.com'}});
    const r=await handleSignup(request(),env,deps);assert.equal(r.status,202);assert.deepEqual(await r.json(),{message:generic});
    assert.equal(deps.calls.length,2);assert.equal(deps.calls[1].init.method,'POST');
  });
}
test('unrecognized provider failures are not accepted as a signup',async()=>{
  for(const status of [400,401,403,500]){
    const deps=services({status,result:{code:'unknown',detail:'private-provider-secret'}});
    const r=await handleSignup(request(),env,deps);assert.equal(r.status,503);assert.equal((await r.text()).includes('private'),false);
  }
});
test('a provider response that skips confirmation is not called successful',async()=>{
  const deps=services({result:{type:'regular'}});assert.equal((await handleSignup(request(),env,deps)).status,503);
});
test('provider rate limits remain retryable failures',async()=>{
  const deps=services({status:429,result:{code:'rate_limited'}});const r=await handleSignup(request(),env,deps);assert.equal(r.status,429);assert.equal(r.headers.get('Retry-After'),'3600');
});
test('network failures do not leak secrets or create fake success',async()=>{
  const deps=services({throws:true});const r=await handleSignup(request(),env,deps);assert.equal(r.status,503);assert.equal((await r.text()).includes('private'),false);
});
test('non-Vercel forwarded headers are never sent as trusted client IP',async()=>{
  const deps=services();await handleSignup(request(),{...env,VERCEL:undefined},deps);assert.equal('ip_address' in JSON.parse(deps.calls[1].init.body),false);
});

 test('Shopify signup uses only the configured store page and needs no email API key', async()=>{
  const shopifyEnv={...env,WAITLIST_MODE:'shopify',SHOPIFY_STORE_DOMAIN:'test-lommi.myshopify.com',SHOPIFY_SIGNUP_PAGE_HANDLE:'lommi-updates',BUTTONDOWN_USERNAME:'',BUTTONDOWN_API_KEY:'',TURNSTILE_SITE_KEY:'',TURNSTILE_SECRET_KEY:''};
  const cfg=publicConfig(shopifyEnv);
  assert.equal(cfg.available,true);assert.equal(cfg.enabled,false);assert.equal(cfg.hosted,true);
  assert.equal(cfg.newsletterProvider,'Shopify');assert.equal(cfg.newsletterUrl,'https://test-lommi.myshopify.com/pages/lommi-updates');
  const deps=services();assert.equal((await handleSignup(request(),shopifyEnv,deps)).status,503);assert.equal(deps.calls.length,0);
  assert.equal(publicConfig({...shopifyEnv,SHOPIFY_STORE_DOMAIN:'test-lommi.myshopify.com.evil.example'}).available,false);
  assert.equal(publicConfig({...shopifyEnv,SHOPIFY_SIGNUP_PAGE_HANDLE:'../products/lommi'}).available,false);
  assert.equal(publicConfig({...shopifyEnv,VERCEL_ENV:'preview'}).available,false);
});
