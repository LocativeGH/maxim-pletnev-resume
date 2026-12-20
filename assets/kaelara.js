(() => {
  const section = document.querySelector('#kaelara')
  const find = selector => section.querySelector(selector)
  const viewer = find('dialog')
  if (!viewer?.showModal) return

  // Числа в именах файлов соответствуют объектам исходной презентации.
  const chapters = [
    {
      label: 'Сайт Kaelara', short: 'Сайт',
      note: find('.ka-note').textContent,
      slides: [
        [7, 'Главная'],
        [17, 'Каталог проектов'],
        [25, 'Форум'],
        [33, 'Личный кабинет']
      ]
    },
    {
      label: 'Вход в игру', short: 'Вход',
      note: 'Пока игра подключается к серверу, на экране входа остаются новости проекта.',
      slides: [
        [41, 'Экран входа'],
        [48, 'Авторизация']
      ]
    },
    {
      label: 'Персонажи', short: 'Герои',
      note: '',
      slides: [
        [54, 'Выбор персонажа'],
        [61, 'Удаление персонажа'],
        [69, 'Классический экран · 4:3'],
        [70, 'Широкий экран · 16:9'],
        [77, 'Дневной лагерь · 16:9'],
        [78, 'Дневной лагерь · 21:9'],
        [79, 'Дневной лагерь · 32:9'],
        [86, 'Ночной лагерь · 16:9'],
        [87, 'Ночной лагерь · 21:9'],
        [88, 'Ночной лагерь · 32:9']
      ]
    },
    {
      label: 'Хардкор', short: 'Хардкор',
      note: 'Игрок выбирает классический режим или добавляет до восьми испытаний. Перед стартом можно сравнить награды.',
      slides: [
        [94, 'Выбор режима'],
        [95, 'Правила хардкора'],
        [101, 'Без испытаний'],
        [102, 'Все восемь испытаний'],
        [108, 'Классический хардкор'],
        [109, 'Хардкор с испытаниями'],
        [115, 'Награды за испытания'],
        [121, 'Сравнение наград']
      ]
    },
    {
      label: 'Магазин', short: 'Магазин',
      note: '',
      slides: [
        [166, 'Спецпредложения'],
        [182, 'Фамильный комплект Легиона'],
        [126, 'Транспорт'],
        [214, 'Трансмогрификация'],
        [230, 'Экипировка'],
        [246, 'Услуги'],
        [262, 'Эффекты персонажа'],
        [271, 'Примерка крыльев'],
        [134, 'Осмотр модели'],
        [292, 'Без брони и оружия'],
        [304, 'Уровни VIP и цены'],
        [323, 'Сравнение привилегий'],
        [344, 'Рамки портрета'],
        [140, 'Мои привилегии'],
        [146, 'Награды сезона'],
        [400, 'Задания недели'],
        [420, 'Магазин пропуска'],
        [151, 'Путь славы'],
        [456, 'Награды за время в игре'],
        [475, 'Зал славы'],
        [156, 'Рулетка «Дар Валькирии»'],
        [509, 'Лавка голосов']
      ]
    }
  ]
  const siteNotes = [
    chapters[0].note,
    'В каталоге видно, какой сервер уже работает, а где ещё идёт закрытый бета-тест.',
    'У каждого проекта свой форум. Темы, которые обсуждают сейчас, собрал в боковой колонке.',
    'В личном кабинете игрок распределяет бонусы между мирами Kaelara.'
  ]
  const shop = [['Каталог', 0], ['3D-примерочная', 6], ['VIP', 10], ['Боевой пропуск', 14], ['Слава', 17], ['Рулетка', 20]]
  const characters = [['Выбор', 0], ['Удаление', 1], ['4:3', 2], ['16:9', 4], ['21:9', 5], ['32:9', 6]]
  const artwork = [
    [528, 'Калимдор и Восточные королевства'],
    [530, 'Даларан'],
    [541, 'Сольхейм'],
    [543, 'Чертоги Доблести'],
    [554, 'Остров Зефрас'],
    [556, 'Мардум, Расколотая Бездна'],
    [567, 'Огненные Недра'],
    [569, 'Осквернённый Вечноцветущий дол'],
    [580, 'Осада Оргриммара'],
    [582, 'Казематы Стражей'],
    [593, 'Карта Калимдора'],
    [595, 'Запределье']
  ]
  const imageURL = id => 'assets/kaelara/' + id + '.webp?v=7'
  const screen = find('.ka-screen')
  const menu = find('.ka-sections')
  const stops = find('.ka-stops')
  const camp = document.createElement('div')
  camp.className = 'ka-stops ka-camp'
  camp.setAttribute('role', 'group')
  camp.setAttribute('aria-label', 'Персонажи и форматы экрана')
  stops.after(camp)
  const strip = find('.ka-strip')
  const formats = find('.ka-formats')
  const canvas = find('.ka-canvas')
  const zoom = find('.ka-zoom')
  const positions = chapters.map(() => 0)
  let chapter = 0
  let wide = 0
  let artIndex = null

  function button(parent, label, action) {
    const b = document.createElement('button')
    b.type = 'button'
    b.setAttribute('aria-label', label)
    b.addEventListener('click', action)
    parent.append(b)
    return b
  }

  function mark(parent, index) {
    Array.from(parent.children).forEach((el, i) => el.setAttribute('aria-pressed', i === index))
  }

  function arrows(parent, move, surface) {
    for (const dir of [-1, 1]) {
      const b = button(parent, dir < 0 ? 'Назад' : 'Далее', () => move(dir))
      if (surface && dir < 0) surface.before(b)
      b.innerHTML = '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
    }
  }

  function caption(node, title, index, length) {
    const count = document.createElement('span')
    count.textContent = (index + 1) + ' / ' + length
    node.replaceChildren(count, title)
  }

  function updateImage(img, url, title) {
    img.alt = title
    if (img.getAttribute('src') === url && (!img.complete || img.naturalWidth)) return
    img.classList.add('loading')
    img.classList.remove('revealed')
    img.onload = () => img.classList.replace('loading', 'revealed')
    img.onerror = () => {
      img.classList.remove('loading')
      img.alt = 'Не удалось загрузить изображение. ' + title
    }
    img.src = url
  }

  function render() {
    const group = chapters[chapter]
    const index = positions[chapter]
    const [id, title] = group.slides[index]
    const url = imageURL(id)
    mark(menu, chapter)
    menu.style.setProperty('--selected', chapter)
    screen.href = url
    screen.setAttribute('aria-label', 'Увеличить. ' + title)
    updateImage(screen.querySelector('img'), url, group.label + '. ' + title)
    caption(find('.ka-gallery .ka-caption'), title, index, group.slides.length)
    const isShop = chapter === chapters.length - 1
    stops.hidden = !isShop
    camp.hidden = chapter !== 2
    screen.classList.toggle('ka-detail', chapter === 3 && index < 6)
    if (!camp.hidden) {
      const current = index < 4 ? index : (index - 4) % 3 + 3
      Array.from(camp.children).forEach((el, i) => {
        el.setAttribute('aria-pressed', i < 6 ? i === current : index >= 4 && i === (index < 7 ? 6 : 7))
      })
    }
    find('.ka-note').hidden = isShop || !camp.hidden
    find('.ka-note').textContent = chapter === 0 ? siteNotes[index] : group.note
    if (isShop) mark(stops, shop.filter(([, start]) => start <= index).length - 1)
    if (viewer.open) showSlide()
  }

  const photo = canvas.querySelector('img')
  const less = find('.ka-less')
  const size = find('.ka-size')
  const fit = find('.ka-fit')
  const fingers = new Map()
  let x = 0, y = 0, scale = 1, base = 1, start = null
  const clamp = (n, limit) => Math.min(limit, Math.max(-limit, n))
  function draw(smooth = false) {
    const w = photo.naturalWidth * scale
    const h = photo.naturalHeight * scale
    x = clamp(x, Math.max(0, (w - canvas.clientWidth) / 2))
    y = clamp(y, Math.max(0, (h - canvas.clientHeight) / 2))
    canvas.classList.toggle('zoomed', scale > base + .001)
    photo.classList.toggle('smooth', smooth)
    photo.style.transform = 'translate3d(' + x + 'px,' + y + 'px,0) scale(' + scale + ')'
    size.textContent = Math.round(100 * scale) + '%'
    less.disabled = fit.disabled = scale <= base + .001
    zoom.disabled = scale >= 3
  }
  function fitImage(smooth = false) {
    if (!viewer.open || !photo.naturalWidth) return
    base = Math.min(1, canvas.clientWidth / photo.naturalWidth, canvas.clientHeight / photo.naturalHeight)
    photo.style.width = photo.naturalWidth + 'px'
    photo.style.height = photo.naturalHeight + 'px'
    scale = base
    x = y = 0
    draw(smooth)
  }
  function magnify(target, point, previous = point, smooth = true) {
    if (!photo.naturalWidth) return
    const r = canvas.getBoundingClientRect()
    const next = Math.min(3, Math.max(base, target))
    const ratio = next / scale
    const cx = r.left + r.width / 2, cy = r.top + r.height / 2
    x = (point?.x ?? cx) - cx + (x + cx - (previous?.x ?? cx)) * ratio
    y = (point?.y ?? cy) - cy + (y + cy - (previous?.y ?? cy)) * ratio
    scale = next
    draw(smooth)
  }
  function stepScale(direction) {
    const levels = [base, .25, .5, .75, 1, 1.25, 1.5, 2, 2.5, 3].filter(n => n >= base)
    magnify(direction > 0 ? levels.find(n => n > scale + .001) ?? 3 :
      levels.reverse().find(n => n < scale - .001) ?? base)
  }
  function frameSlide() {
    fitImage()
    if (!collection && artIndex === null && chapter === 3 && positions[3] < 6 && photo.naturalWidth) {
      // В центре снимка — окно режима. На телефоне вписываем его целиком.
      const detail = Math.min(canvas.clientWidth / (photo.naturalWidth * .42), canvas.clientHeight / (photo.naturalHeight * .74))
      magnify(Math.min(1,detail), undefined, undefined, false)
    }
  }
  photo.addEventListener('load', frameSlide)
  new ResizeObserver(() => { if (viewer.open) frameSlide() }).observe(canvas)
  fit.onclick = () => fitImage(true)
  size.onclick = () => magnify(1)
  zoom.onclick = () => stepScale(1)
  less.onclick = () => stepScale(-1)
  canvas.addEventListener('wheel', e => {
    e.preventDefault()
    const delta = e.deltaY * (e.deltaMode ? 16 : 1)
    magnify(scale * Math.exp(-clamp(delta, 160) * .0024), e)
  }, {passive: false})
  function gesture() {
    const [a, b = a] = fingers.values()
    return { x: (a.x + b.x)/2, y: (a.y + b.y)/2, distance: Math.hypot(a.x-b.x, a.y-b.y) }
  }
  canvas.onpointerdown = e => {
    if (e.button !== 0 || !photo.naturalWidth) return
    canvas.focus({preventScroll:true})
    canvas.setPointerCapture(e.pointerId)
    fingers.set(e.pointerId, e)
    start = fingers.size === 1 ? e : null
  }
  canvas.onpointermove = e => {
    if (!fingers.has(e.pointerId)) return
    const last = gesture()
    fingers.set(e.pointerId, e)
    const now = gesture()
    if (fingers.size > 1 || scale > base) {
      magnify(last.distance ? scale * now.distance / last.distance : scale, now, last, false)
    }
  }
  canvas.onpointerup = e => {
    if (!fingers.delete(e.pointerId) || !start) return
    const dx = e.x - start.x, dy = e.y - start.y
    start = null
    if (Math.hypot(dx,dy) < 6) {
      if (scale > base) fitImage(true)
      else magnify(Math.max(base * 1.45, Math.min(1,base * 2.5)), e)
    } else if (scale === base && Math.abs(dx) > Math.max(45, 2*Math.abs(dy))) move(dx < 0 ? 1 : -1)
  }
  canvas.onlostpointercapture = e => { if (fingers.delete(e.pointerId)) start = null }
  viewer.addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey) return
    if (['+', '=', '-'].includes(e.key)) stepScale(e.key === '-' ? -1 : 1)
    else if (e.key === '0') fitImage(true)
    else if (e.key === '1') magnify(1)
    else if (scale > base && e.target === canvas && e.key.startsWith('Arrow')) {
      x += (Number(e.key === 'ArrowLeft') - Number(e.key === 'ArrowRight')) * 80
      y += (Number(e.key === 'ArrowUp') - Number(e.key === 'ArrowDown')) * 80
      draw(true)
    } else return
    e.preventDefault()
    e.stopPropagation()
  })

  function showSlide() {
    fingers.clear()
    start = null
    const isArt = artIndex !== null
    const list = isArt ? artwork : chapters[chapter].slides
    const index = isArt ? artIndex : positions[chapter]
    const [id, title] = list[index]
    updateImage(canvas.querySelector('img'), imageURL(id + (isArt ? wide : 0)), title)
    if (photo.complete) frameSlide()
    caption(viewer.querySelector('.ka-caption'), title, index, list.length)
  }

  function openViewer(index) {
    artIndex = index
    viewer.showModal()
    showSlide()
  }

  // Общий просмотрщик для экранов сайта и портала.
  const portal = document.querySelector('.portal-display')
  const portalTabs = document.querySelector('.portal-tabs')
  const tabs = Array.from(portalTabs.children)
  const pages = document.querySelector('.av-pages')
  const links = Array.from(pages.querySelectorAll('.av-links a'))
  const shot = pages.querySelector('.av-shot')
  const mode = pages.querySelector('.av-mode')
  const handheld = shot.querySelector('.av-handheld')
  let portalIndex = 0, pageIndex = 0, mobile = false, collection = null

  function viewScreen(url, title, index, length) {
    updateImage(photo, url, title)
    if (photo.complete) fitImage()
    caption(viewer.querySelector('.ka-caption'), title, index, length)
  }

  function selectPortal(index) {
    portalIndex = index
    const tab = tabs[index]
    const img = portal.querySelector('img')
    const url = 'assets/p-' + tab.dataset.page + '.webp'
    mark(portalTabs, index)
    portal.href = url
    img.alt = tab.textContent + ' на портале AvtoApp'
    if (img.getAttribute('src') !== url) {
      img.classList.remove('enter')
      img.onload = () => img.classList.add('enter')
      img.src = url
    }
    if (collection === portal) viewScreen(url, tab.textContent, index, tabs.length)
  }
  tabs.forEach((tab, i) => { tab.onclick = () => selectPortal(i) })
  portalTabs.hidden = false

  function selectPage(index) {
    const link = links[index]
    pageIndex = index
    if (!link.dataset.mobile) mobile = false
    const url = mobile ? link.dataset.mobile : link.getAttribute('href')
    const title = link.lastChild.textContent + (mobile ? ' · Мобильная версия' : '')
    links.forEach(a => {
      if (a === link) a.setAttribute('aria-current', 'page')
      else a.removeAttribute('aria-current')
    })
    const rail = link.parentNode
    if (rail.scrollWidth > rail.clientWidth) {
      rail.scrollLeft += link.getBoundingClientRect().left - rail.getBoundingClientRect().left - (rail.clientWidth - link.offsetWidth)/2
    }
    mode.hidden = !link.dataset.mobile
    mode.setAttribute('aria-pressed', mobile)
    shot.href = url
    shot.classList.toggle('mobile-shot', mobile)
    handheld.hidden = !mobile
    updateImage(shot.querySelector(mobile ? '.scr img' : '.av-desktop'), url, link.dataset.caption)
    caption(pages.querySelector('.av-caption'), link.lastChild.textContent, index, links.length)
    if (collection === shot) viewScreen(url, title, index, links.length)
  }
  function changePage(dir) { selectPage((pageIndex + dir + links.length) % links.length) }
  mode.onclick = () => { mobile = !mobile; selectPage(pageIndex) }
  links.forEach((a, i) => {
    a.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      selectPage(i)
    }
  })
  const pageFrame = shot.parentElement
  arrows(pageFrame, changePage, shot)
  const tools = pages.querySelector('.av-tools')
  tools.hidden = false
  const compact = matchMedia('(max-width: 800px)')
  function placeTools() {
    const focused = document.activeElement
    if (compact.matches) pageFrame.before(tools)
    else pageFrame.after(tools)
    if (tools.contains(focused)) focused.focus({preventScroll: true})
  }
  placeTools()
  compact.addEventListener('change', placeTools)
  pages.addEventListener('keydown', e => {
    if (!['ArrowRight','ArrowLeft'].includes(e.key) || e.altKey || e.metaKey || e.ctrlKey) return
    e.preventDefault()
    changePage(e.key === 'ArrowRight' ? 1 : -1)
    if (links.includes(e.target) || (e.target === mode && mode.hidden)) links[pageIndex].focus({preventScroll:true})
  })
  selectPage(0)
  for (const link of [portal, shot]) {
    link.setAttribute('aria-haspopup','dialog')
    link.onclick = e => {
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey) return
      e.preventDefault()
      collection = link
      viewer.showModal()
      if (collection === portal) selectPortal(portalIndex)
      else selectPage(pageIndex)
    }
  }
  function move(dir) {
    if (collection === shot) return changePage(dir)
    if (collection === portal) return selectPortal((portalIndex + dir + tabs.length) % tabs.length)
    if (artIndex !== null) {
      artIndex = (artIndex + dir + artwork.length) % artwork.length
      showSlide()
    } else {
      const length = chapters[chapter].slides.length
      positions[chapter] = (positions[chapter] + dir + length) % length
      render()
    }
  }

  chapters.forEach(({label, short}, i) => {
    const b = button(menu, label, () => { chapter = i; render() })
    b.innerHTML = '<span>' + label + '</span><small>' + short + '</small>'
  })
  characters.forEach(([label, index]) => {
    button(camp, label, () => {
      positions[2] = index >= 4 && positions[2] >= 7 ? index + 3 : index
      render()
    }).textContent = label
  })
  const times = ['День', 'Ночь']
  times.forEach((label, i) => {
    button(camp, label, () => {
      const format = positions[2] < 4 ? 0 : (positions[2] - 4) % 3
      positions[2] = 4 + format + 3 * i
      render()
    }).textContent = label
  })
  shop.forEach(([label, index]) => {
    button(stops, label, () => { positions[chapter] = index; render() }).textContent = label
  })
  artwork.forEach(([id, title], i) => {
    const b = button(strip, title, () => openViewer(i))
    b.setAttribute('aria-haspopup', 'dialog')
    const img = new Image()
    img.alt = ''
    img.loading = 'lazy'
    img.decoding = 'async'
    img.fetchPriority = 'low'
    img.dataset.art = id
    b.append(img)
    const caption = document.createElement('span')
    caption.textContent = title
    b.append(caption)
  })
  let visibleArt = false
  function loadArt() {
    visibleArt = true
    strip.querySelectorAll('img').forEach(img => { img.src = imageURL(Number(img.dataset.art) + wide) })
  }
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(entries => {
      if (!entries.some(entry => entry.isIntersecting)) return
      observer.disconnect()
      loadArt()
    }, { rootMargin: '240px' })
    observer.observe(strip)
  } else loadArt()
  Array.from(formats.children).forEach((b, i) => b.addEventListener('click', () => {
    if (wide === i) return
    wide = i
    mark(formats, i)
    strip.classList.toggle('wide', !!wide)
    if (visibleArt) loadArt()
  }))

  const artArrows = find('.ka-art .ka-arrows')
  arrows(artArrows, dir => {
    const step = strip.children[1].offsetLeft - strip.children[0].offsetLeft
    strip.scrollBy({ left: dir * step * Math.round(strip.clientWidth / step) })
  })
  function updateEdges() {
    artArrows.firstElementChild.disabled = strip.scrollLeft < 1
    artArrows.lastElementChild.disabled = strip.scrollWidth - strip.scrollLeft - strip.clientWidth < 1
  }
  strip.addEventListener('scroll', updateEdges, { passive: true })
  if ('ResizeObserver' in window) new ResizeObserver(updateEdges).observe(strip)
  else window.addEventListener('resize', updateEdges)
  arrows(screen.parentElement, move, screen)
  arrows(viewer.querySelector('.ka-arrows'), move)
  screen.setAttribute('aria-haspopup', 'dialog')
  screen.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    openViewer(null)
  })
  find('.ka-close').onclick = () => viewer.close()
  viewer.onclose = () => { collection = null; artIndex = null; fingers.clear(); canvas.classList.remove('zoomed') }
  section.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return
    if ((!viewer.open && !e.target.closest('.ka-gallery, .ka-sections'))) return
    e.preventDefault()
    move(e.key === 'ArrowRight' ? 1 : -1)
  })
  for (const surface of [screen, shot]) {
    let start
    surface.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null
    }, { passive: true })
    surface.addEventListener('touchend', e => {
      if (!start || canvas.classList.contains('zoomed')) return
      const end = e.changedTouches[0]
      const dx = end.clientX - start.clientX
      if (Math.abs(dx) > Math.max(45, 2 * Math.abs(end.clientY - start.clientY))) {
        const step = surface === shot ? changePage : move
        step(dx < 0 ? 1 : -1)
      }
      start = null
    }, { passive: true })
  }
  menu.hidden = find('.ka-controls').hidden = find('.ka-art').hidden = false
  render()
  updateEdges()
})()
