/* Shared by Sai's chapter apps. All evidence is stored on this device, per subject bank. */
(() => {
  'use strict'
  const escape = value => String(value ?? '').replace(/[&<>"']/g, c => ({
    '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;'
  })[c])
  const style = `
  .sai-cr,dialog.sai-cr-dialog{font:16px/1.55 system-ui,sans-serif;color:#183647;background:#fffefa;border:1px solid #b9cfca;border-radius:12px;text-align:left}
  .sai-cr{padding:16px 20px;margin:16px 0}.sai-cr h2,.sai-cr-dialog h2{font-size:1.4rem;font-weight:700;margin:0 0 6px}.sai-cr p,.sai-cr-dialog p{margin:5px 0 10px}
  .sai-cr button,.sai-cr-dialog button{font:inherit;border-radius:7px;padding:8px 13px;cursor:pointer;color:#fff;background:#145d54;border:1px solid #145d54}
  .sai-cr button:disabled,.sai-cr-dialog button:disabled{opacity:.5;cursor:default}.sai-cr button.secondary,.sai-cr-dialog button.secondary{color:#20564e;background:#fff;border:1px solid #a6c0b8}
  .sai-cr button:focus-visible,.sai-cr-dialog :focus-visible{outline:3px solid #bd641b;outline-offset:2px}
  .sai-cr summary{cursor:pointer;margin-top:10px}.sai-cr ul{list-style:disc;padding-left:24px}.sai-cr-actions{display:flex;gap:8px;flex-wrap:wrap;margin-top:10px}
  dialog.sai-cr-dialog{box-sizing:border-box;width:min(660px,calc(100% - 24px));max-width:calc(100% - 24px);max-height:88vh;max-height:88dvh;margin:auto;padding:18px 20px;overflow:auto;color-scheme:light}
  dialog.sai-cr-dialog::backdrop{background:#132e3bb0}.sai-cr-dialog header{position:static;display:flex;gap:12px;justify-content:space-between;align-items:start;background:none;color:inherit;padding:0;border:0;box-shadow:none}
  .sai-cr-dialog h3{font-weight:700;font-size:1.13rem;margin:12px 0 6px}.sai-cr-dialog h4{font-weight:700;margin:9px 0 2px}.sai-cr-dialog .pre{white-space:pre-line;overflow-wrap:anywhere}
  .sai-cr-dialog fieldset{border:0;margin:8px 0;padding:0;min-width:0}.sai-cr-dialog legend{font:600 1.15rem/1.5 system-ui;margin:4px 0 10px;padding:0}
  .sai-cr-dialog label{display:flex;align-items:baseline;gap:10px;background:#fff;border:1px solid #b9cfca;border-radius:7px;margin:7px 0;padding:9px 12px;cursor:pointer}
  .sai-cr-dialog label:has(:checked){background:#e6f4ed;border-color:#145d54}.sai-cr-dialog input{appearance:auto;width:auto;flex:none;margin:0}
  .sai-cr-dialog ol{list-style:decimal;padding-left:25px}.sai-cr-dialog li{margin-bottom:4px}.sai-cr-dialog article{border-top:1px solid #ccd9d3;margin-top:15px;padding:5px 0}
  .sai-cr-dialog textarea{display:block;width:100%;min-height:10em;font:13px/1.4 monospace;background:white;color:#152a34;border:1px solid #79978b}
  .sai-cr-dialog a{text-decoration:underline;color:#155e68}.sai-cr [data-warning]{color:#794a14}
  `
  function create({slug, clues, questions}) {
    const key = 'saimcq:' + slug + ':revision:v1'
    const labels = new Map(clues.map(c => [c.id, c.title]))
    const reserve = new Map(questions.map(q => [q.id, q]))
    const initial = () => ({practice: [], checks: [], seen: [], round: []})
    let memory = initial(), canSave = true, host, dialog, mode
    const validPick = (index, length) => Number.isInteger(index) && index >= 0 && index < length
    function read() {
      if (!canSave) return
      try {
        const raw = JSON.parse(localStorage.getItem(key))
        const state = initial()
        if (raw && typeof raw === 'object') {
          const items = new Set()
          for (const e of Array.isArray(raw.practice) ? raw.practice : []) {
            if (!e || typeof e.item !== 'string' || items.has(e.item)) continue
            if (e.clue !== null && (!labels.has(e.clue) || ![e.stem,e.selected,e.feedback].every(x => typeof x === 'string'))) continue
            items.add(e.item); state.practice.push(e)
          }
          const answered = new Set()
          for (const e of Array.isArray(raw.checks) ? raw.checks : []) {
            if (!e || !reserve.has(e.id) || answered.has(e.id) || !validPick(e.pick,4)) continue
            answered.add(e.id); state.checks.push(e)
          }
          state.seen = [...new Set([...(Array.isArray(raw.seen) ? raw.seen : []),...answered])].filter(id=>reserve.has(id))
          if (Array.isArray(raw.round) && raw.round.length <= 3 && new Set(raw.round).size === raw.round.length && raw.round.every(id=>reserve.has(id))) state.round = raw.round
        }
        memory = state
      } catch (err) {
        if (err instanceof SyntaxError) memory = initial()
        else canSave = false
      }
    }
    function save() {
      if (canSave) try {localStorage.setItem(key,JSON.stringify(memory))} catch {canSave = false}
    }
    function record(item, pick, q) {
      const tags = q?.missClues
      if (!Array.isArray(tags) || !tags.some(id=>labels.has(id)) || !validPick(pick,q.options.length)) return
      read()
      const clue = pick !== q.answer && labels.has(tags[pick]) ? tags[pick] : null
      const first = memory.practice.find(e=>e.item === item)
      if (first) return first.clue === clue ? clue : null
      memory.practice.push(clue ? {item, clue, stem:q.stem, selected:q.options[pick], feedback:q.miss[pick], at:Date.now()} : {item, clue:null})
      save(); panel()
      return clue
    }
    const pending = () => memory.round.find(id=>!memory.checks.some(e=>e.id === id))
    function history() {
      const rows = new Map()
      for (const e of memory.practice) {
        if (!e.clue) continue
        if (!rows.has(e.clue)) rows.set(e.clue,{id:e.clue,title:labels.get(e.clue),missed:[],examples:[],revision:[],lastMiss:0,lastCheck:-1,lastRight:false})
        const r=rows.get(e.clue)
        r.missed.push(e.item); r.examples.push({item:e.item,stem:e.stem,selected:e.selected,feedback:e.feedback}); r.lastMiss=Math.max(r.lastMiss,Number(e.at)||0)
      }
      for (const e of memory.checks) {
        if (pending() && memory.round.includes(e.id)) continue
        const q=reserve.get(e.id), r=rows.get(q.clue)
        if (!r) continue
        const correct=e.pick===q.answer
        r.revision.push({id:q.id,stem:q.stem,selected:q.options[e.pick],correct})
        r.lastCheck=Number(e.at)||0; r.lastRight=correct
      }
      const needs = r => Number(!r.lastRight || r.lastMiss > r.lastCheck)
      const misses = r => r.missed.length + r.revision.filter(e=>!e.correct).length
      return [...rows.values()].sort((a,b)=>needs(b)-needs(a) || misses(b)-misses(a) || a.revision.length-b.revision.length)
    }
    function select(rows) {
      const pools=rows.map(r=>questions.filter(q=>q.clue===r.id && !memory.seen.includes(q.id)))
      const list=[]
      for (let i=0; list.length<3; i++) {
        const layer=pools.map(pool=>pool[i]).filter(Boolean)
        if (!layer.length) break
        list.push(...layer.slice(0,3-list.length).map(q=>q.id))
      }
      return list
    }
    const button=(action,title,disabled=false,secondary=false)=>`<button type="button" data-cr="${action}" ${disabled?'disabled':''} class="${secondary?'secondary':''}">${escape(title)}</button>`
    function panel() {
      if (!host?.isConnected) return
      const rows=history(), active=pending(), available=active?memory.round:select(rows)
      const message=active?'Your unfinished round is saved.':available.length?'Try up to three unseen NEET questions on clues from your earlier choices. See the solutions after the round.':rows.length?'You have tried the available fresh questions for these clues. Copy your record for another set.':'Try a chapter question or the APMA paper. When a choice reveals a missed clue, fresh NEET questions will appear here.'
      host.innerHTML=`<section class="sai-cr" aria-label="Clue revision"><h2>Clue revision</h2><p>${message}</p>
        ${canSave?'':'<p data-warning>Progress is available for this visit only. Copy your revision record to keep it.</p>'}
        <div class="sai-cr-actions">${button('start',active?'Resume revision':'Start fresh revision',!available.length)}
        ${!active && memory.round.length?button('results','Last revision results',false,true):''}
        ${rows.length?button('record','Copy revision record',false,true):''}</div>
        ${rows.length?`<details><summary>Your clue history</summary><ul>${rows.map(r=>`<li>${escape(r.title)} · ${r.missed.length} distinct practice ${r.missed.length===1?'miss':'misses'}${r.revision.length?' · '+r.revision.filter(e=>e.correct).length+'/'+r.revision.length+' solved independently':''}</li>`).join('')}</ul></details>`:''}</section>`
    }
    function report() {
      return {format:'saimcq-clues-v1',bank:slug,clues:history().map(({id,title,missed,examples,revision})=>({id,title,missed,examples,revision})),seen:memory.seen.map(id=>({id,stem:reserve.get(id).stem}))}
    }
    function show(kind) {
      mode=kind
      if (!dialog) {
        dialog=document.createElement('dialog'); dialog.className='sai-cr-dialog'; dialog.setAttribute('aria-label','Clue revision')
        document.body.append(dialog); dialog.addEventListener('click',handle)
        dialog.addEventListener('change',e=>{
          if (e.target.name==='sai-cr-option') dialog.querySelector('[data-cr="submit"]').disabled=false
        })
        dialog.addEventListener('close',()=>{mode=null; dialog.replaceChildren(); read(); panel(); host?.querySelector('[data-cr="start"]:not(:disabled),[data-cr="results"]')?.focus()})
      }
      const close=button('close','Close',false,true)
      let title, content
      if (kind==='round') {
        const id=pending()
        if (!id) return show('results')
        if (!memory.seen.includes(id)) memory.seen.push(id)
        save()
        const q=reserve.get(id)
        title='Try it on your own'
        content=`<p>NEET revision · ${memory.round.indexOf(id)+1} of ${memory.round.length}</p><fieldset><legend class="pre">${escape(q.stem)}</legend>${q.options.map((o,i)=>`<label><input name="sai-cr-option" type="radio" value="${i}"><span class="pre">${'ABCD'[i]}. ${escape(o)}</span></label>`).join('')}</fieldset>${button('submit',id===memory.round.at(-1)?'Finish and review':'Save and continue',true)}`
        dialog.dataset.question=id
      } else if (kind==='results') {
        if (pending()) return show('round')
        const cards=memory.round.map(id=>({q:reserve.get(id),pick:memory.checks.find(e=>e.id===id)?.pick}))
        title='Revision results'
        content=`<p><strong>${cards.filter(({q,pick})=>q.answer===pick).length} / ${cards.length} solved independently</strong></p>`+cards.map(({q,pick},i)=>{
          const ref=escape(q.reference)
          return `<article><h3>Question ${i+1} · ${pick===q.answer?'Solved independently':'Clue to revisit'}</h3><p class="pre">${escape(q.stem)}</p>
          <p><b>Your choice</b> · ${escape(q.options[pick])}</p>${pick===q.answer?'':`<p><b>Correct answer</b> · ${escape(q.options[q.answer])}</p><p>${escape(q.miss[pick])}</p>`}
          <h4>${escape(labels.get(q.clue))}</h4><ol>${q.steps.map(s=>`<li>${escape(s)}</li>`).join('')}</ol><h4>Spot it next time</h4><p>${escape(q.transfer)}</p>
          <small>Source · ${/^https?:\/\//i.test(q.url||'')?`<a href="${escape(q.url)}" target="_blank" rel="noopener noreferrer">${ref}</a>`:ref}</small></article>`
        }).join('')+button('record','Copy revision record',false,true)
      } else {
        title='Revision record'
        content='<p>Paste this record into a new saimcq chat for more fresh questions.</p><textarea readonly aria-label="Revision record"></textarea><div class="sai-cr-actions">'+button('copy','Copy record')+'</div><p data-copy-status role="status"></p>'
      }
      dialog.innerHTML=`<header><h2 tabindex="-1">${title}</h2>${close}</header>${content}`
      if (kind==='record') dialog.querySelector('textarea').value=JSON.stringify(report(),null,2)
      if (!dialog.open) dialog.showModal()
      dialog.scrollTop=0; dialog.querySelector('h2').focus({preventScroll:true})
    }
    function handle(e) {
      const b=e.target.closest('button[data-cr]')
      if (!b || b.disabled) return
      const action=b.dataset.cr
      read()
      if (action==='start') {
        if (!pending()) {
          const next=select(history())
          if (!next.length) {panel();return}
          memory.round=next
        }
        show('round')
      } else if (action==='submit') {
        const id=pending()
        if (id!==dialog.dataset.question) {show(id?'round':'results');return}
        const checked=dialog.querySelector('input:checked')
        if (!checked || !id) return
        memory.checks.push({id,pick:Number(checked.value),at:Date.now()}); save(); show(pending()?'round':'results')
      } else if (action==='results'||action==='record') show(action)
      else if (action==='close') dialog.close()
      else if (action==='copy') {
        const box=dialog.querySelector('textarea')
        const fallback=()=>{box.focus();box.select();const status=dialog.querySelector('[data-copy-status]'); if(status) status.textContent='Record selected. Use your device’s Copy command.'}
        if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(()=>{const status=dialog.querySelector('[data-copy-status]'); if(status) status.textContent='Copied.'},fallback)
        else fallback()
      }
    }
    function mount(el) {
      if (!el) return
      if (!document.getElementById('sai-cr-style')) {
        const css=document.createElement('style'); css.id='sai-cr-style';css.textContent=style;document.head.append(css)
      }
      host?.removeEventListener('click',handle);host=el;host.addEventListener('click',handle);read();panel()
    }
    window.addEventListener('storage', e=>{
      if (e.key!==key && e.key!==null) return
      read();panel()
      if (dialog?.open && mode==='round' && pending()!==dialog.dataset.question) show(pending()?'round':'results')
    })
    function reset() {
      memory=initial();save();if(dialog?.open)dialog.close();panel()
    }
    function hasMiss(item, selected) {
      read()
      return memory.practice.some(e => e.item === item && e.clue && e.selected === selected)
    }
    function hasActivity() {
      read()
      return memory.practice.length > 0 || memory.seen.length > 0
    }
    return {mount,record,reset,hasMiss,hasActivity}
  }
  window.SaiClueRevision={create}
})()
