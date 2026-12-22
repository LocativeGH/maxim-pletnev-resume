(() => {
  'use strict'
  const root = document.querySelector('#works')
  const $ = sel => sel==='#works' ? root : root.querySelector(sel)
  const studio = window.studioMotion
  const icon = id => '<svg class="icon" aria-hidden="true"><use href="#'+id+'"/></svg>'
  const outdoor = new Set(['temp', 'sloy', 'tishe', 'zest'])
  const file = (id, index) => {
    const name = id + '-' + index + '.webp'
    if (outdoor.has(id)) return 'assets/folio/outdoor-313c8d1/' + name
    return 'assets/folio/' + name + (id === 'hrum' || id === 'sdvig' ? '?v=2' : '')
  }
  const filters = { all: 'Все работы', web: 'Сайты', ads: 'Реклама', branding: 'Айдентика', games: 'Игры', motion: 'Моушн' }
  const projects = [
    {
      id: 'hrum', title: 'ХРУМ!', role: 'Промобаннеры и обложка', tags: ['ads'], concept: true,
      text: 'Придумал пять акций для доставки еды. На каждом баннере выделил главное условие, а внизу оставил место для сроков и реквизитов. Данные продавца и условия акций вымышлены.',
      frames: ['Обложка с бургером и промокодом', 'Пять рекламных форматов для доставки еды']
    },
    {
      id: 'kaelara', title: 'Kaelara', role: 'Редизайн игровой платформы и React', tags: ['web','games'], detail: 'kaelara', demo: true,
      text: 'Переработал сайт Kaelara и написал фронтенд на React. Теперь с главной можно выбрать игровой проект, перейти в личный кабинет или заглянуть на форум.',
      frames: ['Обложка Kaelara', 'Выбор проекта на главной', 'Страницы игровых проектов', 'Личный кабинет', 'Форум и компоненты']
    },
    {
      id: 'forma', title: 'FORMA', role: 'Сайт архитектурного бюро', tags: ['web'], concept: true, demo: true,
      text: 'Придумал бюро FORMA и собрал рабочую демоверсию сайта. На главной чередую общие планы домов и детали отделки. Внутри проекта даю рассмотреть пространство от фасада до гостиной.',
      frames: ['Обложка сайта FORMA', 'Первый экран с домом среди сосен', 'Редакционная сетка главной', 'Страница резиденции', 'Мобильные экраны']
    },
    {
      id: 'zest', title: 'ZEST', role: 'Билборд для лимонада', tags: ['ads'], concept: true,
      text: 'Взял банку крупным планом, показал вкус через срез грейпфрута и превратил звук открывающейся банки в заголовок. Марку и производителя придумал для проекта.',
      frames: ['Грейпфрутовый лимонад ZEST', 'Билборд в городской среде']
    },
    {
      id: 'skydee', title: 'Skydee', role: 'Дизайн и разработка игрового сайта', tags: ['web','games'], detail: 'skydee', demo: true,
      text: 'Мой проект на базе World of Warcraft. Сделал дизайн, анимацию, фронтенд и бэкенд. В оружейной можно найти персонажа и рассмотреть его экипировку.',
      frames: ['Обложка Skydee', 'Первый экран', 'Новости и разделы главной', 'Оружейная и страница персонажа', 'Визуальная система']
    },
    {
      id: 'trailer', title: 'Трейлер Kaelara', role: 'Трейлер от сценария до озвучки', tags: ['motion','games'], detail: 'motion',
      text: 'Написал сценарий и сам снял все сцены. Сделал графику и анимацию, смонтировал трейлер и проработал саунд-дизайн. За кадром звучит мой голос.',
      video: 'assets/motion/trailer.mp4', poster: 'assets/motion/trailer.webp'
    },
    {
      id: 'stream', title: 'Kaelara для Twitch', role: 'Оформление стримов', tags: ['motion','games'], detail: 'motion',
      text: 'Подготовил заставки, переходы между сценами, рамки для камеры и панели канала. В ролике без звука показываю, как они работают в эфире.',
      video: 'assets/motion/stream.mp4', poster: 'assets/motion/stream.webp'
    },
    {
      id: 'avtoapp', title: 'AvtoApp', role: 'Сайт для автомобилистов', tags: ['web'], detail: 'site', demo: true,
      text: 'На сайте собрал 23 услуги для водителей. В демо показываю, как выбрать эвакуатор и рассчитать стоимость поездки на компьютере и телефоне.',
      frames: ['Сайт AvtoApp', 'Главная страница сервиса', 'Разделы сайта', 'Каталог и внутренние страницы', 'Карточки и детали интерфейса']
    },
    {
      id: 'sdvig', title: 'Сдвиг', role: 'Афиши музыкального фестиваля', tags: ['ads','branding'], concept: true,
      text: 'Одна волна проходит через три афиши. Каждый лист можно повесить и отдельно. Фестиваль вымышленный, организатор и маркировка 18+ приведены для примера.',
      frames: ['Графика фестиваля электронной музыки', 'Триптих афиш на стене']
    },
    {
      id: 'maxim', title: 'MAXIM', role: 'Личный стиль и обложки услуг', tags: ['branding','ads'],
      text: 'Собрал логотип из пяти геометричных букв. Для дизайна выбрал фиолетовое стекло, для разработки — синее. Хромированная лента проходит сквозь буквы и связывает обложки.',
      frames: ['Фирменная обложка MAXIM', 'Оформление услуг', 'Шапки профиля']
    },
    {
      id: 'temp', title: 'Темп', role: 'Билборд бегового клуба', tags: ['ads'], concept: true,
      text: 'Героем утренней пробежки стал заяц. Вытянул силуэт по ходу движения и оставил в палитре два главных цвета, чтобы плакат читался на скорости.',
      frames: ['Графика клуба «Темп»', 'Билборд в городе']
    },
    {
      id: 'portal', title: 'Портал AvtoApp', role: 'Продуктовый дизайн и разработка', tags: ['web'], detail: 'case',
      text: 'Разобрался, как сотрудники принимают заявки по телефону. Спроектировал рабочее место с подсказками, обучением и базой знаний. Интерфейс сделал на React и TypeScript.',
      frames: ['Корпоративный портал', 'Рабочее пространство', 'Разделы портала', 'Сценарий сотрудника', 'Компоненты интерфейса']
    },
    {
      id: 'sloy', title: 'Слой', role: 'Наружная реклама пекарни', tags: ['ads'], concept: true,
      text: 'Придумал для пекарни персонажа и собрал вокруг него утреннюю афишу. Проверил, как она смотрится на фасаде.',
      frames: ['Иллюстрация для пекарни «Слой»', 'Плакат на фасаде']
    },
    {
      id: 'valkyrion', wide: true, title: 'Valkyrion', role: 'Игровые интерфейсы', tags: ['games'], detail: 'kaelara',
      text: 'Спроектировал выбор персонажа, режимы с испытаниями и магазин с примеркой. Для экрана выбора героя подготовил дневную и ночную сцены под разные пропорции мониторов.',
      frames: ['Вход в игру', 'Персонажи в лагере', 'Ночная сцена', 'Выбор испытаний', 'Сравнение наград', 'Магазин', 'Примерка крыльев'],
      images: [41,77,86,102,121,166,271].map(n => 'assets/kaelara/'+n+'.webp')
    },
    {
      id: 'tishe', title: 'Тише', role: 'Реклама домиков у озера', tags: ['ads'], concept: true,
      text: 'Вместо фотографии домика сделал акцент на озере. Зеркальное отражение и тёплый свет заката стали основой всей композиции.',
      frames: ['Афиша «Тише»', 'Рекламный макет на улице']
    }
  ]

  const shortcut = document.querySelector('.all-work')
  shortcut.querySelector('sup').textContent = projects.length
  shortcut.setAttribute('aria-label','Все работы ('+projects.length+')')
  const gallery = $('#gallery')
  const preview = $('.preview')
  const collection = $('.collection')
  const viewer = $('#viewer')
  const board = $('.media')
  const thumbs = $('.thumbs')
  const filtersBar = $('.filters')
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  const wide = matchMedia('(min-width:761px)')
  let currentFilter = 'all'
  let active, slide, origin, noticeTimer, touch, settling, previousTitle = document.title
  const items = new Map()

  function makeButton(text, callback, parent, label) {
    const button = document.createElement('button')
    button.type = 'button'
    button.innerHTML = text
    if (label) button.setAttribute('aria-label', label)
    button.onclick = callback
    parent.append(button)
    return button
  }

  function showPreview(item) {
    if (!item || item.hidden || !collection.classList.contains('list')) return
    const old = gallery.querySelector('.current')
    if (item === old && preview.firstChild) return
    old?.classList.remove('current')
    item.classList.add('current')
    if (!wide.matches) return
    const image = new Image()
    image.alt = ''
    image.src = item.querySelector('img').src
    preview.classList.toggle('wide-art',item.classList.contains('wide-art'))
    preview.replaceChildren(image)
  }
  for (const [i,p] of projects.entries()) {
    const cover = p.poster || p.images?.[0] || file(p.id,1)
    p.slides = (p.frames || []).map((alt,j) => ({alt, src:p.images?.[j] || file(p.id,j+1)}))
    if (p.demo || p.video) {
      p.slides.push({alt:p.demo ? 'Видеодемонстрация' : p.title, src:cover, video:p.video || 'assets/folio/'+p.id+'.mp4'})
    }
    const card = document.createElement('a')
    card.href = '#project/'+p.id
    card.className = p.video || p.wide ? 'item wide-art' : 'item'
    card.setAttribute('aria-haspopup','dialog')
    card.innerHTML = `<div class="art"><img src="${cover}" alt="" loading="${i < 3 ? 'eager' : 'lazy'}" decoding="async">
      ${p.video ? '<span class="watch">'+icon('play')+'</span>' : ''}</div>
      <div class="tile-info"><span class="title">${p.title}${icon('out')}</span><span class="kind">${p.role}</span></div>`
    itemEvents(card,p)
    gallery.append(card)
    items.set(p.id,card)
    studio.observe(card)
  }

  function itemEvents(card,p) {
    // Defer second images and silent motion samples until an intentional hover.
    const art = card.querySelector('.art')
    let timer
    function clearSample() {
      clearTimeout(timer)
      const sample = art.querySelector('.alternate')
      if (!sample) return
      sample.pause?.()
      sample.remove()
    }
    art.onpointerenter = e => {
      if (e.pointerType !== 'mouse' || reduced.matches || collection.classList.contains('list') || navigator.connection?.saveData) return
      timer = setTimeout(() => {
        if (!art.matches(':hover') || active) return
        const media = document.createElement(p.video ? 'video' : 'img')
        media.className = 'alternate'
        media.setAttribute('aria-hidden','true')
        art.append(media)
        const ready = () => media.classList.add('ready')
        if (p.video) {
          media.muted = true
          media.playsInline = media.loop = true
          media.onplaying = ready
          media.src = p.video.replace('.mp4','-preview.mp4')
          media.play().catch(()=>media.remove())
        } else {
          media.alt = ''
          media.onload = ready
          media.src = p.slides[1].src
        }
      }, 480)
    }
    art.onpointerleave = clearSample
    card.onpointerenter = card.onfocus = () => showPreview(card)
    card.onclick = event => {
      if (event.ctrlKey || event.metaKey || event.altKey || event.shiftKey) return
      event.preventDefault()
      clearSample()
      origin = {card, y:scrollY}
      history.pushState({fromGrid:true},'',card.hash)
      openProject(p,true)
    }
  }

  const matches = (p,key) => key === 'all' || p.tags.includes(key)
  for (const [key,label] of Object.entries(filters)) {
    const count = projects.filter(p=>matches(p,key)).length
    const button = makeButton(label+'<sup>'+count+'</sup>', () => {
      if (currentFilter === key) return
      history.replaceState(null,'',key === 'all' ? '#works' : '#works/'+key)
      studio.reflow(()=>{
        filter(key)
        alignGallery()
      })
    }, filtersBar, label + ', ' + count)
    button.dataset.key = key
  }
  function alignGallery() {
    const projects = $('.projects')
    if (projects.getBoundingClientRect().top < document.querySelector('.top').offsetHeight - 8)
      studio.go(projects)
  }
  function filter(key) {
    currentFilter = key
    for (const b of filtersBar.children) b.setAttribute('aria-pressed', b.dataset.key === key)
    const visible = projects.filter(p=>matches(p,key))
    // Keep the website pair and both films in their own rows in the full selection.
    const length = visible.length
    const pairs = length % 3 === 1 ? 4 : length % 3
    for (const p of projects) {
      const i = visible.indexOf(p)
      const item = items.get(p.id)
      item.hidden = i < 0
      item.classList.toggle('expanded', key === 'all'
        ? ['zest','skydee','trailer','stream'].includes(p.id) || i >= length-2
        : i >= length-pairs)
      item.classList.toggle('solo',length%2===1 && i===length-1)
    }
    showPreview(gallery.querySelector('a:not([hidden])'))
  }
  for (const button of $('.views').children) {
    button.onclick = () => {
      for (const b of $('.views').children) b.setAttribute('aria-pressed',b === button)
      studio.reflow(()=>{
        collection.classList.toggle('list',button.dataset.view === 'list')
        if (button.dataset.view === 'list') showPreview(gallery.querySelector('a:not([hidden])'))
        else preview.replaceChildren()
        alignGallery()
      })
    }
  }
  wide.addEventListener('change',()=>showPreview(gallery.querySelector('.current')))
  $('.portfolio-tools').hidden = false

  function zoom(enabled) {
    $('.sheet').classList.toggle('zoom',enabled)
    if (enabled) {
      board.scrollLeft = (board.scrollWidth - board.clientWidth)/2
      board.scrollTop = (board.scrollHeight - board.clientHeight)/2
    }
    $('.exit').setAttribute('aria-label', enabled ? 'Уменьшить' : 'Закрыть')
  }
  function render(index, play = false, landed = false) {
    resetSwipe()
    zoom(false)
    slide = (index + active.slides.length) % active.slides.length
    const frame = active.slides[slide]
    const element = document.createElement(frame.video ? 'video' : 'img')
    if (frame.video) {
      element.playsInline = true
      element.controls = true
      element.preload = 'none'
      element.poster = frame.src
      element.src = frame.video
      element.setAttribute('aria-label',frame.alt)
    } else {
      element.src = frame.src
      element.alt = frame.alt
      element.draggable = false
      element.tabIndex = 0
      element.setAttribute('role','button')
      element.setAttribute('aria-label',frame.alt+'. Изменить масштаб')
      element.onclick = () => zoom(!$('.sheet').classList.contains('zoom'))
      element.onkeydown = e => {
        if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); element.click() }
      }
    }
    element.onerror = () => {
      if (!element.isConnected) return
      const msg = document.createElement('p')
      msg.textContent = 'Не удалось загрузить '+(frame.video ? 'видео.' : 'изображение.')
      const retry = makeButton('Попробовать ещё раз',()=>render(slide,play),msg)
      retry.className = 'retry'
      board.replaceChildren(msg)
    }
    const swapping = board.firstChild && !frame.video && !board.querySelector('video')
    board.replaceChildren(element)
    if (swapping && !landed && !reduced.matches)
      element.animate([{opacity:.3,transform:'scale(.985)'},{opacity:1,transform:'none'}],{duration:420,easing:'cubic-bezier(.18,.76,.25,1)'})
    if (frame.video && play) element.play().catch(()=>{})
    if (frame.video && board.getBoundingClientRect().top < 0) viewer.scrollTop = 0
    for (const [i,b] of Array.from(thumbs.children).entries()) {
      b.setAttribute('aria-pressed',i===slide)
      if (i===slide) {
        const shift = b.getBoundingClientRect().left - thumbs.getBoundingClientRect().left
        if (shift < 3 || shift + b.offsetWidth > thumbs.clientWidth-3)
          thumbs.scrollLeft += shift-(thumbs.clientWidth-b.offsetWidth)/2
      }
    }
    $('#position').textContent = (slide+1)+' из '+active.slides.length+'. '+frame.alt
    const videoButton = $('.actions button')
    if (videoButton) {
      videoButton.innerHTML = frame.video ? 'К макетам' : icon('play')+'Смотреть видео'
      videoButton.onclick = () => render(frame.video ? 0 : active.slides.length-1, true)
    }
  }
  function openProject(p,clicked=false) {
    if (active === p) return
    $('.notice').textContent = ''
    active = p
    document.title = p.title+' — '+p.role+' · Максим Плетнев'
    $('#name').textContent = p.title
    $('.caption').textContent = (p.concept ? 'Концепт · ' : '') + p.role
    $('.description').textContent = p.text
    thumbs.replaceChildren()
    $('.controls').hidden = p.slides.length < 2
    for (const [i,s] of p.slides.entries()) {
      makeButton('<img alt="" src="'+s.src+'">'+(s.video ? icon('play') : ''),()=>render(i,!!s.video),thumbs,s.alt)
    }
    const actions = $('.actions')
    actions.replaceChildren()
    if (p.demo) makeButton('',null,actions)
    if (p.detail) {
      const a = document.createElement('a')
      a.href = '#'+p.detail
      a.onclick = e => {
        if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
        e.preventDefault()
        origin = null
        history.replaceState(null,'','#'+p.detail)
        closeProject()
        studio.crossTo(document.getElementById(p.detail),()=>{})
      }
      a.innerHTML = 'Подробнее о проекте'+icon('out')
      actions.append(a)
    }
    const wasOpen = viewer.open
    viewer.classList.toggle('waking', !wasOpen)
    if (!wasOpen) viewer.showModal()
    viewer.scrollTop = 0
    render(0,clicked && !!p.video)
    const source = !wasOpen && clicked && origin?.card.querySelector('.art')
    studio.expand(source || null,board.firstElementChild,viewer)
  }

  $('.advance').onclick = () => {
    const visible = projects.filter(p=>matches(p,currentFilter))
    const next = visible[(visible.indexOf(active)+1)%visible.length]
    history.replaceState(history.state,'','#project/'+next.id)
    openProject(next)
    $('.exit').focus({preventScroll:true})
  }
  function closeProject() {
    if (!active) return
    resetSwipe()
    board.replaceChildren()
    thumbs.replaceChildren()
    $('.notice').textContent = ''
    viewer.close()
    active = null
    document.title = previousTitle
    if (origin) {
      const {card,y,restore} = origin
      if (restore) history.scrollRestoration = restore
      card.focus({preventScroll:true})
      if (scrollY !== y) studio.jump(y)
    }
    origin = null
  }
  function dismiss() {
    resetSwipe()
    if ($('.sheet').classList.contains('zoom')) return zoom(false)
    const original = origin?.card.hash === '#project/'+active.id
    const source = original && slide===0 ? origin.card.querySelector('.art') : null
    studio.fold(viewer,source,board.firstElementChild,returnFromProject)
  }
  function returnFromProject() {
    if (history.state?.fromGrid) history.back()
    else {
      history.replaceState(null,'','#works')
      closeProject()
      studio.go(root)
    }
  }
  function route() {
    const [page,id] = location.hash.slice(1).split('/')
    const p = page==='project' && projects.find(x=>x.id===id)
    if (p) return openProject(p)
    const wasOpen = viewer.open
    closeProject()
    if (page==='works') {
      const key = Object.hasOwn(filters,id) ? id : 'all'
      if (key !== currentFilter) { filter(key); studio.refresh() }
      if (id && !wasOpen) studio.go($('.projects'))
    }
  }
  for (const link of document.querySelectorAll('a[href="#works"]')) {
    link.addEventListener('click',e=>{
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      studio.crossTo(root,()=>{
        if (location.hash !== '#works') history.pushState(null,'','#works')
        filter('all')
        studio.refresh()
      })
    })
  }
  filter('all')
  route()
  studio.refresh()
  // On the first Back, Chrome can seek to the top of #works between popstate
  // and hashchange. Take over restoration for this transition only.
  window.addEventListener('popstate',()=>{
    if (!origin || !active || location.hash.startsWith('#project/') || !history.scrollRestoration) return
    origin.restore = history.scrollRestoration
    history.scrollRestoration = 'manual'
  })
  window.addEventListener('hashchange',route)
  window.addEventListener('pagehide', () => {
    for (const video of document.querySelectorAll('video')) video.pause()
  })
  $('.exit').onclick = dismiss
  viewer.oncancel = e => {
    if (e.cancelable) { e.preventDefault(); dismiss() }
  }
  // Some browser back gestures close a native dialog without a cancellable key event.
  viewer.onclose = () => { if (active && !viewer.open) returnFromProject() }
  $('.prev').onclick = () => render(slide-1)
  $('.next').onclick = () => render(slide+1)
  viewer.onkeydown = e => {
    if (e.key==='Escape' && !document.fullscreenElement) {
      e.preventDefault()
      if (!e.repeat) dismiss()
      return
    }
    if (viewer.classList.contains('leaving')) return
    if (e.target.tagName === 'VIDEO' || $('.sheet').classList.contains('zoom')) return
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault()
      render(slide+(e.key==='ArrowRight' ? 1 : -1))
    }
  }
  // Keep the current frame under the finger. Only prepare the one adjacent
  // image being revealed. Video playback and zoom retain their native gestures.
  function resetSwipe() {
    touch = null
    if (settling) {
      settling.incoming.onfinish=null
      settling.incoming.cancel()
      settling.outgoing.cancel()
      settling=null
    }
    board.querySelector('.neighbour')?.remove()
    board.firstElementChild?.style.removeProperty('transform')
    board.classList.remove('dragging')
  }
  board.ontouchstart = e => {
    if (settling?.commit) render(settling.next,false,true)
    else resetSwipe()
    if (e.touches.length !== 1 || $('.sheet').classList.contains('zoom') ||
        !board.firstElementChild?.matches('img') || active.slides.length < 2) return
    const finger = e.touches[0]
    touch = {x:finger.clientX, y:finger.clientY, dx:0, width:board.clientWidth+12}
  }
  board.addEventListener('touchmove',e=>{
    if (!touch || e.touches.length !== 1) return
    const dx=e.touches[0].clientX-touch.x
    const dy=e.touches[0].clientY-touch.y
    if (!touch.direction) {
      if (Math.max(Math.abs(dx),Math.abs(dy)) < 9) return
      if (Math.abs(dx) < Math.abs(dy)*1.3) { touch=null; return }
    }
    const direction=dx<0 ? 1 : -1
    const frames=active.slides
    if (touch.direction!==direction) {
      touch.direction=direction
      if (!reduced.matches) {
        if (!touch.preview) {
          const preview=new Image()
          preview.className='neighbour'
          preview.alt=''
          board.classList.add('dragging')
          board.append(preview)
          touch.preview=preview
        }
        touch.preview.src=frames[(slide+direction+frames.length)%frames.length].src
      }
    }
    touch.dx=Math.sign(dx)*Math.min(Math.abs(dx),touch.width)
    if (touch.preview) {
      board.firstElementChild.style.transform='translate3d('+touch.dx+'px,0,0)'
      touch.preview.style.transform='translate3d('+(touch.dx+direction*touch.width)+'px,0,0)'
    }
  },{passive:true})
  function finishSwipe(cancel) {
    const drag=touch
    touch=null
    if (!drag?.direction) return
    const commit=!cancel && Math.abs(drag.dx)>Math.min(76,drag.width*.16)
    const next=slide+drag.direction
    if (!drag.preview || reduced.matches) {
      resetSwipe()
      if (commit) render(next)
      return
    }
    const distance=drag.direction*drag.width
    const target=commit ? -distance : 0
    const duration=190+180*Math.abs(target-drag.dx)/drag.width
    const glide=(node,x)=>node.animate([{transform:node.style.transform},
      {transform:'translate3d('+x+'px,0,0)'}],{duration,easing:'cubic-bezier(.18,.78,.24,1)',fill:'forwards'})
    const outgoing=glide(board.firstElementChild,target)
    const incoming=glide(drag.preview,target+distance)
    settling={incoming,outgoing,commit,next}
    incoming.onfinish=()=>{
      if (commit && viewer.open) render(next,false,true)
      else resetSwipe()
    }
  }
  board.ontouchcancel = () => finishSwipe(true)
  board.ontouchend = () => finishSwipe(false)
  $('.share').onclick = async () => {
    const url = location.href
    let label
    try {
      await navigator.clipboard.writeText(url)
      label = location.protocol==='file:' ? 'Локальная ссылка скопирована' : 'Ссылка скопирована'
    } catch { label = url }
    clearTimeout(noticeTimer)
    $('.notice').textContent = label
    noticeTimer = setTimeout(()=>$('.notice').textContent='',3600)
  }
  // The two materials pass behind different parts of the fixed wordmark.
  const scene = $('.sculpture')
  let x=0,y=0,dx=0,dy=0, moving=false
  function move() {
    if (reduced.matches) { moving=false; scene.removeAttribute('style'); return }
    x += (dx-x)*.095
    y += (dy-y)*.095
    const vars = {cx:x,cy:y,gx:-x*.58,gy:-y*.7}
    for (const k in vars) scene.style.setProperty('--'+k,vars[k].toFixed(2)+'px')
    moving = Math.abs(dx-x)+Math.abs(dy-y)>.08
    if (moving) requestAnimationFrame(move)
  }
  function drift(mx,my) {
    dx=mx; dy=my
    if (!moving && !reduced.matches) { moving=true; requestAnimationFrame(move) }
  }
  $('.signature').onpointermove = e => {
    if (e.pointerType === 'mouse') drift((e.clientX/innerWidth-.5)*36,((e.clientY-e.currentTarget.getBoundingClientRect().top)/e.currentTarget.offsetHeight-.5)*24)
  }
  $('.signature').onpointerleave = () => drift(0,0)
})()
