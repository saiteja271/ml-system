const $=s=>document.querySelector(s);
function icon(x){return `<span aria-hidden="true">${x}</span>`}
function toast(msg){const e=document.createElement('div');e.className='toast';e.textContent=msg;document.body.appendChild(e);setTimeout(()=>e.remove(),2400)}
function badge(v){let c=/success|ready|production|completed|succeeded|healthy/i.test(v)?'success':/running|processing|staging|queued/i.test(v)?'warning':/error|failed|archived/i.test(v)?'danger':'info';return `<span class="badge ${c}">${v}</span>`}
function card(title,body,extra=''){return `<section class="card">${extra?`<div class="kpi">${extra}</div>`:''}<h2>${title}</h2>${body}</section>`}
function modal(title,body,onOpen=''){return `<div class="modal-backdrop" id="modal"><div class="modal"><div class="page-head"><h2>${title}</h2><button class="btn" onclick="closeModal()">✕</button></div>${body}</div></div>`}
function openModal(html){document.body.insertAdjacentHTML('beforeend',html);requestAnimationFrame(()=>$('#modal')?.classList.add('open'))}
function closeModal(){$('#modal')?.remove()}
