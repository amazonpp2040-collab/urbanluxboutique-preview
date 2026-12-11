import test from 'node:test';
import assert from 'node:assert/strict';
import {readFile} from 'node:fs/promises';
import {resolve,dirname} from 'node:path';
import {fileURLToPath} from 'node:url';

const root=resolve(dirname(fileURLToPath(import.meta.url)),'..');
const read=(path)=>readFile(resolve(root,path),'utf8');
const routes=['index.html','shop/index.html','collections/index.html',...['watches','bags','shoes','clothing','sunglasses','belts','jewelry','accessories'].map(s=>`categories/${s}/index.html`),'product/index.html','about/index.html','contact/index.html','faq/index.html','privacy/index.html','terms/index.html','policy/index.html'];

test('all required pages have a title, description, one H1, and meaningful page content',async()=>{
  for(const route of routes){
    const html=await read(route);
    assert.match(html,/<title>[^<]{3,}<\/title>/,route);
    assert.match(html,/<meta name="description" content="[^"\n]{20,}"/,route);
    assert.equal((html.match(/<h1\b/g)||[]).length,1,route);
    assert.ok(html.replace(/<[^>]+>/g,' ').trim().length>600,route);
    assert.doesNotMatch(html,/Not Found|Coming Soon|Page under construction/i,route);
  }
});

test('Contact form is a local preview interaction and cannot transmit or retain submitted fields',async()=>{
  const html=await read('contact/index.html');
  const js=await read('assets/contact-form.js');
  const css=await read('assets/site-pages.css');
  for(const id of ['contact-name','contact-email','contact-topic','contact-message'])assert.match(html,new RegExp(`for="${id}"`),id);
  assert.match(html,/data-contact-form/);
  const form=html.match(/<form\b[\s\S]*?<\/form>/)?.[0]||'';
  assert.match(form,/method="get"/);
  assert.match(form,/action="#contact-preview-form"/);
  assert.doesNotMatch(form,/<(?:input|select|textarea)\b[^>]*\bname=/i);
  assert.match(html,/type="email"/);
  assert.match(html,/required/);
  assert.match(html,/assets\/contact-form\.js/);
  assert.match(js,/event\.preventDefault\(\)/);
  assert.match(js,/form\.reportValidity\(\)/);
  assert.match(js,/not sent or stored/);
  assert.doesNotMatch(js,/fetch\(|XMLHttpRequest|localStorage|sessionStorage|\.submit\(/i);
  assert.match(css,/\.contact-layout\{display:grid/);
  assert.match(css,/@media\(max-width:700px\)\{\.contact-layout\{grid-template-columns:1fr\}/);
});

test('the public preview does not configure a live catalog, checkout, or payment flow',async()=>{
  for(const route of routes){
    const html=await read(route);
    assert.match(html,/data-wc-store-api=""/ ,route);
    assert.doesNotMatch(html,/<form[^>]*(?:checkout|payment)|add to cart|proceed to checkout/i,route);
  }
  const contact=await read('contact/index.html');
  assert.match(contact,/no message is sent or stored/i);
});
