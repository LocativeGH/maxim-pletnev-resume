(() => {
  const section = document.querySelector('#kaelara')
  const find = selector => section.querySelector(selector)
  const viewer = find('dialog')
  if (!viewer?.showModal) return

  // Числа в именах файлов соответствуют объектам исходной презентации.
  const chapters = [
    {
      label: 'Сайт Kaelara', short: 'Сайт', cover: 7,
      note: find('.ka-note').textContent,
      slides: [
        [7, 'Главная'],
        [17, 'Каталог проектов'],
        [25, 'Форум'],
        [33, 'Личный кабинет']
      ]
    },
    {
      label: 'Вход в игру', short: 'Вход', cover: 41,
      note: 'Пока игра подключается к серверу, на экране входа остаются новости проекта.',
      slides: [
        [41, 'Экран входа'],
        [48, 'Авторизация']
      ]
    },
    {
      label: 'Персонажи', short: 'Герои', cover: 54,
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
      label: 'Хардкор', short: 'Хардкор', cover: 115,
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
      label: 'Магазин', short: 'Магазин', cover: 156,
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
  const imageURL = id => 'assets/kaelara/' + id + '.webp'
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

  function arrows(parent, move) {
    for (const dir of [-1, 1]) {
      const b = button(parent, dir < 0 ? 'Назад' : 'Далее', () => move(dir))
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

  function setZoom(on) {
    zoom.setAttribute('aria-pressed', on)
    zoom.setAttribute('aria-label', on ? 'Уменьшить' : 'Увеличить')
    canvas.tabIndex = on ? 0 : -1
    canvas.classList.toggle('zoomed', on)
    if (on) {
      canvas.focus({ preventScroll: true })
      canvas.scrollLeft = (canvas.scrollWidth - canvas.clientWidth) / 2
      canvas.scrollTop = (canvas.scrollHeight - canvas.clientHeight) / 2
    }
  }

  function showSlide() {
    setZoom(false)
    const isArt = artIndex !== null
    const list = isArt ? artwork : chapters[chapter].slides
    const index = isArt ? artIndex : positions[chapter]
    const [id, title] = list[index]
    updateImage(canvas.querySelector('img'), imageURL(id + (isArt ? wide : 0)), title)
    caption(viewer.querySelector('.ka-caption'), title, index, list.length)
  }

  function openViewer(index) {
    artIndex = index
    viewer.showModal()
    showSlide()
  }

  function move(dir) {
    if (artIndex !== null) {
      artIndex = (artIndex + dir + artwork.length) % artwork.length
      showSlide()
    } else {
      const length = chapters[chapter].slides.length
      positions[chapter] = (positions[chapter] + dir + length) % length
      render()
    }
  }

  chapters.forEach(({label, short, cover}, i) => {
    const b = button(menu, label, () => { chapter = i; render() })
    b.innerHTML = '<img loading="lazy" decoding="async" alt="" width="96" height="54" src="' +
      imageURL(cover + '-sm') + '"><span>' + label + '</span><small>' + short +
      '</small><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M4 12h16m-7-7 7 7-7 7"/></svg>'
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
  arrows(find('.ka-gallery .ka-arrows'), move)
  arrows(viewer.querySelector('.ka-arrows'), move)
  screen.setAttribute('aria-haspopup', 'dialog')
  screen.addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
    event.preventDefault()
    openViewer(null)
  })
  const videos = find('.ka-videos')
  const compact = matchMedia('(max-width: 820px)')
  function placeVideos() {
    find(compact.matches ? '.ka-layout' : '.ka-index').append(videos)
  }
  compact.addEventListener('change', placeVideos)
  placeVideos()
  find('.ka-close').onclick = () => viewer.close()
  zoom.onclick = () => setZoom(!canvas.classList.contains('zoomed'))
  canvas.onclick = e => { if (e.target === canvas) viewer.close() }
  viewer.onclose = () => { artIndex = null; setZoom(false) }
  section.addEventListener('keydown', e => {
    if (!['ArrowRight', 'ArrowLeft'].includes(e.key) || e.altKey || e.ctrlKey || e.metaKey) return
    if ((!viewer.open && !e.target.closest('.ka-gallery, .ka-sections')) || canvas.classList.contains('zoomed')) return
    e.preventDefault()
    move(e.key === 'ArrowRight' ? 1 : -1)
  })
  for (const surface of [screen, canvas]) {
    let start
    surface.addEventListener('touchstart', e => {
      start = e.touches.length === 1 ? e.touches[0] : null
    }, { passive: true })
    surface.addEventListener('touchend', e => {
      if (!start || canvas.classList.contains('zoomed')) return
      const end = e.changedTouches[0]
      const dx = end.clientX - start.clientX
      if (Math.abs(dx) > Math.max(45, 2 * Math.abs(end.clientY - start.clientY))) move(dx < 0 ? 1 : -1)
      start = null
    }, { passive: true })
  }
  menu.hidden = find('.ka-controls').hidden = find('.ka-art').hidden = false
  render()
  updateEdges()
})()
