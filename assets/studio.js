// Motion for the portfolio chapter and the original cinema.
window.studioMotion = (() => {
  const header = document.querySelector('.top')
  const progress = header.querySelector('.read-line')
  const section = document.querySelector('#works')
  const signature = section.querySelector('.signature')
  const sculpture = section.querySelector('.sculpture')
  const glass = section.querySelector('.glass')
  const chrome = section.querySelector('.chrome')
  const curtain = document.querySelector('.transition-curtain')
  const tools = section.querySelector('.portfolio-tools')
  const grid = section.querySelector('#gallery')
  const reduce = matchMedia('(prefers-reduced-motion: reduce)')
  const introLines = document.querySelectorAll('.type-line')
  const filmLoop = document.querySelector('.opening .ribbon')
  const ease = 'cubic-bezier(.16,.78,.18,1)'
  const glide = 'cubic-bezier(.7,0,.2,1)'
  const clamp = n => Math.min(1,Math.max(0,n))

  const play = (el,frames,duration,delay=0,easing=ease) => {
    if (!el || reduce.matches || !el.animate) return
    return el.animate(frames,{duration,delay,easing,fill:'backwards'})
  }
  function jump(y) {
    const top = Math.max(0,y)
    if (window.dispatchEvent(new CustomEvent('studio:jump',{cancelable:true,detail:top})))
      window.scrollTo({top,behavior:'instant'})
  }
  function anchorY(el) {
    const offset = el.closest('.folio') ? header.offsetHeight : parseFloat(getComputedStyle(el).scrollMarginTop) || 0
    return scrollY + el.getBoundingClientRect().top - offset
  }
  const go = el => jump(anchorY(el))
  function refresh() {
    window.ScrollTrigger?.refresh()
    requestTick()
  }
  new ResizeObserver(()=>{
    document.documentElement.style.setProperty('--mast-height',header.offsetHeight+'px')
    requestTick()
  }).observe(header)

  // Use one read phase per scroll frame. The type stays registered as the materials move.
  let frame=0
  function requestTick() { if (!frame) frame=requestAnimationFrame(tick) }
  function tick() {
    frame=0
    const box=section.getBoundingClientRect(), h=header.offsetHeight
    const pos=signature.getBoundingClientRect()
    const max=document.documentElement.scrollHeight-innerHeight
    header.classList.toggle('night',box.top<=h+1 && box.bottom>h)
    progress.style.transform='scaleX('+clamp(scrollY/Math.max(max,1))+')'
    if (!reduce.matches && scrollY<innerHeight*1.1) {
      const t=clamp(scrollY/innerHeight)
      introLines[0].style.translate='0 '+(-60*t)+'px'
      introLines[1].style.translate='0 '+(-16*t)+'px'
      filmLoop.style.translate=(t*4)+'% '+(-t*14)+'%'
    }
    if (reduce.matches || pos.bottom<0 || pos.top>innerHeight) return
    const phase=Math.max(-1,Math.min(1,(pos.top-h)/innerHeight))
    sculpture.style.transform='translate3d(0,'+phase*-28+'px,0) scale('+(1-.045*Math.abs(phase))+')'
    chrome.style.translate='0 '+(-phase*16)+'%'
    glass.style.translate='0 '+(phase*14)+'%'
  }
  window.addEventListener('scroll',requestTick,{passive:true})
  window.addEventListener('resize',requestTick)
  reduce.addEventListener('change',()=>{
    for (const el of [sculpture,chrome,glass,filmLoop,...introLines]) { el.style.transform=''; el.style.translate='' }
    requestTick()
  })
  requestTick()

  let entered=false
  function typeIn() {
    if (entered || reduce.matches) return
    entered=true
    const letters = signature.querySelectorAll('.word i')
    letters.forEach((letter,i)=>{
      play(letter,[
        {transform:'translate3d(0,68%,0) skewY(-6deg)',opacity:0},
        {opacity:1,offset:.36},
        {transform:'none',opacity:1}
      ],965,i*57)
    })
    play(glass,[{transform:'translate(18%,-19%) rotate(9deg) scale(.79)',opacity:0},
      {opacity:1,offset:.29},{transform:'translate(0,0) rotate(-7deg) scale(1)',opacity:1}],1440,85)
    play(chrome,[{transform:'translate(-28%,8%) rotate(-12deg)',opacity:0},
      {opacity:1,offset:.35},{transform:'translate(0,0) rotate(-1deg)',opacity:1}],1480)
    play(tools,[{transform:'translateY(25px)',opacity:0},{transform:'none',opacity:1}],700,270)
  }
  new IntersectionObserver(([e])=>{
    if (e.isIntersecting) typeIn()
    else if (e.boundingClientRect.top>0) entered=false
  },{threshold:.12}).observe(signature)

  // Open the archive directly from the header. Cover the jump while the paper changes colour.
  let cutting=false
  const strip=document.createElement('span')
  const filmEdge=document.createElement('aside')
  filmEdge.className='splice'
  filmEdge.append(strip)
  curtain.lastElementChild.append(filmEdge)
  function loadStrip() {
    if (strip.childElementCount) return
    const frames=['zest','sdvig','hrum','temp','kaelara','sloy','forma','avtoapp','tishe','maxim']
    for (const id of frames) {
      const image=new Image()
      image.alt=''
      image.src='assets/folio/'+id+'-1.webp'
      strip.append(image)
    }
  }
  header.querySelector('.all-work').addEventListener('pointerenter',loadStrip,{once:true})
  async function crossTo(target,apply) {
    if (cutting) return
    function arrive() {
      apply()
      go(target)
      if (target===section) {
        target.focus({preventScroll:true})
        entered=false
        typeIn()
      }
      requestTick()
    }
    const distance=target.getBoundingClientRect().top-header.offsetHeight
    if (reduce.matches || Math.abs(distance)<innerHeight*.65 || !curtain.animate) { arrive(); return }
    cutting=true
    const sign=distance>0 ? 1 : -1
    const panes=[...curtain.children]
    loadStrip()
    curtain.classList.toggle('backward',sign<0)
    curtain.classList.add('running')
    play(strip,[{transform:'translateX('+9*sign+'%)'},{transform:'translateX('+(-8*sign)+'%)'}],1040,0,'cubic-bezier(.15,.55,.3,1)')
    panes[1].style.background=target===section ? '#111114' : '#f5f4f8'
    try {
      const first=panes.map((el,i)=>el.animate([
        {transform:'translateY('+101*sign+'%)'},{transform:'translateY(0)'}
      ],{duration:420,easing:glide,delay:i*25,fill:'both'}))
      await first[1].finished
      arrive()
      panes[0].style.visibility='hidden'
      await panes[1].animate([{transform:'translateY(0)'},{transform:'translateY('+(-101*sign)+'%)'}],
        {duration:595,easing:'cubic-bezier(.63,0,.15,1)',fill:'forwards'}).finished
    } finally {
      curtain.classList.remove('running')
      panes[0].style.visibility=''
      for (const pane of panes) pane.getAnimations().forEach(a=>a.cancel())
      cutting=false
    }
  }

  // Jump back into one detailed case instead of flying through thousands of pixels.
  header.addEventListener('click', e=>{
    const a=e.target.closest('a')
    if (!a || e.defaultPrevented || e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || a.hash==='#works' || !header.classList.contains('night')) return
    const target=document.getElementById(a.hash.slice(1))
    if (!target) return
    e.preventDefault()
    crossTo(target,()=>history.pushState(null,'',a.hash))
  },true)

  // Group posters by their physical row. The three prints settle from the same vanishing point.
  const seen=new WeakSet()
  const arrivals = new IntersectionObserver(entries=>{
    const incoming=entries.filter(e=>e.isIntersecting && !seen.has(e.target))
    for (const {target:card,boundingClientRect:r} of incoming) {
      seen.add(card)
      arrivals.unobserve(card)
      if (reduce.matches || card.closest('.list') || r.bottom<80) continue
      const side=(r.x+r.width*.5-innerWidth*.5)/innerWidth
      const offset=innerWidth<620 ? 0 : (r.x/innerWidth)*160
      const art=card.querySelector('.art')
      play(art,[
        {transform:'perspective(1300px) translate3d('+(-side*42)+'%,17%,-90px) rotateX(-13deg) rotateZ('+side*13+'deg)',clipPath:'inset(0 5% 23% round 18px)',opacity:0},
        {opacity:1,offset:.26},
        {transform:'none',clipPath:'inset(0 0 0 round 0px)',opacity:1}
      ],990,offset)
      play(card.querySelector('.tile-info'),[{opacity:0,transform:'translateY(17px)'},{opacity:1,transform:'none'}],595,offset+143)
    }
  },{rootMargin:'0px 0px 0px 0px',threshold:.045})
  const observe=card=>arrivals.observe(card)

  // Reflow using the two actual browser layouts. Never measure a hidden card as a target.
  function reflow(apply) {
    const cards=[...grid.children]
    const before=new Map()
    for (const card of cards) {
      if (!card.hidden) before.set(card,card.getBoundingClientRect())
      card.getAnimations().forEach(a=>a.cancel())
    }
    apply()
    refresh()
    const after=cards.filter(c=>!c.hidden).map(c=>[c,c.getBoundingClientRect()])
    let n=0
    for (const [card,r] of after) {
      if (r.top>innerHeight || r.bottom<0) continue
      const old=before.get(card)
      const nearby=old && Math.abs(old.y-r.y)<innerHeight*.87
      const x=nearby?old.x-r.x:0
      const y=nearby?old.y-r.y:32
      const scale=nearby?Math.max(.82,Math.min(1.13,old.width/r.width)):.96
      seen.add(card)
      arrivals.unobserve(card)
      play(card,[{transform:'translate3d('+x+'px,'+y+'px,0) scale('+scale+')',opacity:nearby ? .7 : 0},
        {transform:'none',opacity:1}],610,n++*35)
    }
  }

  // Match the visible image inside object-fit:contain, including its letterbox.
  function cardPose(source,media) {
    const card=source?.getBoundingClientRect()
    if (!card?.width || card.bottom<=0 || card.top>=innerHeight) return null
    const box=media.getBoundingClientRect()
    if (!box.width || !box.height) return null
    const ratio=media.naturalWidth/media.naturalHeight || media.videoWidth/media.videoHeight || card.width/card.height
    const scale=Math.min(card.width/ratio,card.height)/Math.min(box.width/ratio,box.height)
    const x=card.x+card.width/2-box.x-box.width/2
    const y=card.y+card.height/2-box.y-box.height/2
    const insetX=Math.max(0,(box.width-card.width/scale)/2)
    const insetY=Math.max(0,(box.height-card.height/scale)/2)
    const radius=(parseFloat(getComputedStyle(source).borderTopLeftRadius)||0)/scale
    return {
      transform:'translate3d('+x+'px,'+y+'px,0) scale('+scale+')',
      clipPath:'inset('+insetY+'px '+insetX+'px round '+radius+'px)'
    }
  }
  function expand(source,media,modal) {
    if (!media || reduce.matches) return
    modal.classList.remove('leaving')
    const pose=cardPose(source,media)
    if (pose) play(source,[{opacity:0},{opacity:0,offset:.81},{opacity:1}],590,0,'linear')
    play(media,[pose || {transform:'scale(.95)',opacity:0},
      {transform:'none',clipPath:'inset(0px 0px round 0px)',opacity:1}],670,0,'cubic-bezier(.25,.78,.16,1)')
    const lines=modal.querySelectorAll('.case-head,.caption,.description,.actions,.advance,.controls,.cinema-bar,.chapters')
    lines.forEach((line,i)=>play(line,[{transform:'translateY(24px)',opacity:0},{transform:'none',opacity:1}],590,105+i*38))
  }
  function fold(modal,source,media,close) {
    if (!modal.open || modal.classList.contains('leaving')) return
    if (reduce.matches || !media || !media.animate) { close(); return }
    modal.classList.add('leaving')
    if (media.tagName==='VIDEO') media.pause()
    // A quick Escape can interrupt expansion. Measure the layout box only after
    // saving the current pose and releasing the in-flight transform.
    const style=getComputedStyle(media)
    const start={transform:style.transform,clipPath:style.clipPath==='none'?'inset(0px 0px round 0px)':style.clipPath,opacity:style.opacity}
    for (const effect of media.getAnimations()) effect.cancel()
    const pose=cardPose(source,media)
    for (const el of modal.querySelectorAll('.case-head,.story,.controls,.cinema-bar,.chapters')) {
      el.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(12px)'}],
        {duration:185,fill:'forwards',easing:'ease-in'})
    }
    const duration=440
    if (pose) play(source,[{opacity:0},{opacity:0,offset:.90},{opacity:1}],duration,0,'linear')
    const effect=media.animate([
      start,
      {opacity:pose ? 1 : .6,offset:pose ? .997 : .55},
      {...(pose || {transform:'translateY(12px) scale(.96)'}),opacity:0}
    ],{duration,easing:'cubic-bezier(.45,0,.25,1)',fill:'forwards'})
    effect.onfinish=()=>{ if (modal.open && modal.classList.contains('leaving')) close() }
  }
  const cinema=document.querySelector('.cinema')
  let lastFilm=null
  for (const dialog of [cinema,section.querySelector('#viewer')]) {
    dialog.addEventListener('close',()=>{
      dialog.classList.remove('leaving')
      for (const effect of dialog.getAnimations({subtree:true})) effect.cancel()
    })
  }
  function quitFilm(e) {
    e.preventDefault()
    e.stopImmediatePropagation()
    fold(cinema,lastFilm,cinema.querySelector('video'),()=>cinema.close())
  }
  cinema.addEventListener('cancel',quitFilm,true)
  cinema.addEventListener('keydown',e=>{
    if (e.key==='Escape' && !document.fullscreenElement) quitFilm(e)
  })
  cinema.addEventListener('click',e=>{
    if (e.target===cinema || e.target.closest('.cinema-bar button')) quitFilm(e)
  },true)
  for (const film of document.querySelectorAll('.films .film')) {
    film.addEventListener('click',()=>{
      if (cinema.open) {
        lastFilm=film
        expand(film,cinema.querySelector('video'),cinema)
      }
    })
  }
  return {jump,go,anchorY,refresh,observe,crossTo,reflow,expand,fold}
})()
