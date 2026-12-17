(() => {
  const root = document.documentElement
  // При клонировании ленты браузер начинает загрузку даже для loading="lazy".
  // Назначаем адреса всей группе только при подходе к ней.
  function loadGallery(group) {
    group.querySelectorAll('img[data-src]').forEach(img => {
      img.loading = 'eager'
      img.src = img.dataset.src
      delete img.dataset.src
      img.decode?.().catch(() => {})
    })
  }
  function prepareGallery(selector, margin) {
    const groups = document.querySelectorAll(selector)
    if (!('IntersectionObserver' in window)) return groups.forEach(loadGallery)
    const nearby = new IntersectionObserver(entries => {
      for (const { target, isIntersecting } of entries) {
        if (!isIntersecting) continue
        nearby.unobserve(target)
        loadGallery(target)
      }
    }, { rootMargin: margin })
    groups.forEach(group => nearby.observe(group))
  }
  prepareGallery('.sky-stills', '0px')
  prepareGallery('.site-phones, .reel', '600px 0px')

  const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches
  const fine = matchMedia('(hover: hover) and (pointer: fine)').matches
  const desktop = matchMedia('(min-width: 901px)').matches
  if (reduce) root.classList.add('reduce')

  /* ── Аврора: несколько мягких пятен на холсте, медленно дрейфуют, одно тянется к курсору. */
  const cv = document.querySelector('.aurora'), ctx = cv.getContext('2d')
  let W = 0, H = 0, mx = .7, my = .2
  /* Одна палитра: фиолетовый бренда и его холодный сосед. Пятна у краёв, текст на чистом фоне. */
  const blobs = [
    { c: [124, 58, 237], r: .4, x: .86, y: .12, sp: .00012, ph: 0 },
    { c: [167, 139, 250], r: .3, x: .98, y: .62, sp: .00016, ph: 2 },
    { c: [129, 140, 248], r: .34, x: .02, y: .96, sp: .0001, ph: 4 },
  ]
  const resize = () => { const d = Math.min(devicePixelRatio, 1.5); W = cv.width = innerWidth * d / 2; H = cv.height = innerHeight * d / 2 }
  resize(); addEventListener('resize', resize)
  const draw = (t) => {
    ctx.clearRect(0, 0, W, H)
    blobs.forEach((b, i) => {
      const k = i === 0 ? .2 : 0
      const x = (b.x + Math.sin(t * b.sp + b.ph) * .08) * (1 - k) + mx * k
      const y = (b.y + Math.cos(t * b.sp * 1.3 + b.ph) * .08) * (1 - k) + my * k
      const r = b.r * Math.max(W, H)
      const g = ctx.createRadialGradient(x * W, y * H, 0, x * W, y * H, r)
      g.addColorStop(0, `rgba(${b.c},.42)`); g.addColorStop(1, `rgba(${b.c},0)`)
      ctx.fillStyle = g; ctx.fillRect(0, 0, W, H)
    })
    if (!reduce) requestAnimationFrame(draw)
  }
  requestAnimationFrame(draw)

  document.querySelectorAll('img').forEach((i) => { i.draggable = false })

  /* ── Курсор и магнитные кнопки. */
  const cur = document.querySelector('.cursor')
  if (fine && !reduce) {
    let cx, cy, tx, ty, frame
    const loop = () => {
      cx += (tx - cx) * .2
      cy += (ty - cy) * .2
      cur.style.transform = `translate(${cx}px,${cy}px)`
      frame = requestAnimationFrame(loop)
    }
    addEventListener('pointermove', (e) => {
      tx = e.clientX; ty = e.clientY
      mx = tx / innerWidth; my = ty / innerHeight
      if (frame == null) {
        cx = tx; cy = ty
        loop()
        cur.classList.add('visible')
      }
    })
    root.addEventListener('pointerleave', () => {
      cancelAnimationFrame(frame)
      frame = null
      cur.classList.remove('visible')
    })
    document.querySelectorAll('a, button').forEach((el) => {
      el.addEventListener('pointerenter', () => cur.classList.add('big'))
      el.addEventListener('pointerleave', () => cur.classList.remove('big'))
    })
    document.querySelectorAll('.magnetic').forEach((b) => {
      b.addEventListener('pointermove', (e) => { const r = b.getBoundingClientRect(); b.style.transform = `translate(${(e.clientX - r.left - r.width / 2) * .22}px,${(e.clientY - r.top - r.height / 2) * .35}px)` })
      b.addEventListener('pointerleave', () => { b.style.transition = 'transform .6s cubic-bezier(.16,1,.3,1)'; b.style.transform = ''; setTimeout(() => { b.style.transition = '' }, 600) })
    })
  }

  /* ── Почта в буфер. */
  const copy = document.getElementById('copy'), copied = document.getElementById('copied')
  copy?.addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(copy.dataset.mail); copied.textContent = 'Адрес скопирован'; setTimeout(() => { copied.textContent = '' }, 2200) }
    catch { location.href = 'mailto:' + copy.dataset.mail }
  })

  // Отдельный запуск для каждого ряда, в том числе при переходе по #exp.
  const career = document.querySelector('#exp')
  if (career && !reduce && 'IntersectionObserver' in window) {
    const rows = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue
        const row = entry.target.closest('.career-head') || entry.target
        row.classList.replace('waiting', 'entered')
        rows.unobserve(entry.target)
      }
    }, { rootMargin: '0px 0px -6% 0px' })

    for (const number of career.querySelectorAll('strong')) {
      number.parentElement.setAttribute('aria-label', number.parentElement.textContent)
      number.replaceChildren(...Array.from(number.textContent, (digit, index) => {
        const span = document.createElement('span')
        span.setAttribute('aria-hidden', 'true')
        span.textContent = digit
        span.style.setProperty('--digit', index)
        return span
      }))
    }
    for (const row of career.querySelectorAll('.career-head, .career-path, .career-results')) {
      row.classList.add('waiting')
      rows.observe(row.classList.contains('career-head') ? row.firstElementChild : row)
    }
  }

  /* Skydee — заставка и запись прокрутки страницы «О проекте». */
  const gallery = document.querySelector('.skydee-gallery')
  const stage = gallery.querySelector('.skydee-stage')
  const backdrop = stage.querySelector('.sky-land')
  const tour = stage.querySelector('.sky-tour')
  const show = stage.querySelector('.sky-show')
  const stills = stage.querySelector('.sky-stills')
  const scenes = [...show.querySelectorAll('button')]
  const controls = gallery.querySelector('.skydee-switch')
  const play = controls.querySelector('.sky-play')
  const motion = matchMedia('(prefers-reduced-motion: reduce)')
  let visible = false
  let requested = !motion.matches
  let progressFrame

  function selectView(view, screen = 'sky-about') {
    gallery.dataset.view = view
    gallery.classList.remove('intro')
    show.inert = view !== 'tour'
    stills.inert = view !== 'still'
    stills.classList.toggle('home', screen === 'sky-home')
    stills.querySelector('.skydee-phone').setAttribute('aria-hidden', String(screen !== 'sky-home'))
    for (const button of controls.querySelectorAll('[aria-pressed]')) {
      const id = button.getAttribute('aria-controls')
      button.setAttribute('aria-pressed', String(id === screen))
      if (id === 'sky-about') continue
      const img = document.getElementById(id)
      if (id === screen) img.removeAttribute('aria-hidden')
      else img.setAttribute('aria-hidden', 'true')
    }
  }

  function progress() {
    const t = tour.currentTime
    const length = tour.duration || 13.5
    play.style.setProperty('--total', t / length)
    scenes.forEach((button, i) => {
      const start = Number(button.dataset.time)
      const end = Number(scenes[i + 1]?.dataset.time ?? length)
      const part = Math.min(1, Math.max(0, (t - start) / (end - start)))
      button.style.setProperty('--part', part)
      if (t >= start && t < end) button.setAttribute('aria-current', 'step')
      else button.removeAttribute('aria-current')
    })
    if (!tour.paused) progressFrame = requestAnimationFrame(progress)
  }

  function syncSkydee() {
    const running = requested && visible && !document.hidden
    const cover = gallery.dataset.view === 'cover'
    play.classList.toggle('running', running)
    gallery.classList.toggle('paused', !running)
    if (running && cover) {
      gallery.classList.add('intro')
      backdrop.play().catch(err => {
        if (err.name !== 'AbortError' && requested && gallery.dataset.view === 'cover') startTour()
      })
    } else {
      backdrop.pause()
    }
    if (running && gallery.dataset.view === 'tour') {
      tour.play().catch(err => {
        if (err.name !== 'AbortError') { requested = false; syncSkydee() }
      })
    } else tour.pause()
  }

  function startTour(time = 0) {
    selectView('tour')
    tour.currentTime = time
    requested = true
    syncSkydee()
  }

  backdrop.addEventListener('timeupdate', () => {
    if (requested && gallery.dataset.view === 'cover' && backdrop.currentTime >= 3) startTour()
  })
  tour.addEventListener('playing', () => {
    cancelAnimationFrame(progressFrame)
    progress()
  })
  tour.addEventListener('error', () => {
    requested = false
    selectView('cover')
    syncSkydee()
    play.hidden = true
    controls.querySelector('[aria-pressed][aria-controls="sky-about"]').hidden = true
  })
  tour.addEventListener('ended', () => {
    if (gallery.dataset.view !== 'tour') return
    if (show.contains(document.activeElement)) play.focus({ preventScroll: true })
    requested = false
    selectView('cover')
    cancelAnimationFrame(progressFrame)
    play.style.removeProperty('--total')
    syncSkydee()
  })
  scenes.forEach(button => button.addEventListener('click', () => startTour(Number(button.dataset.time))))
  play.addEventListener('click', () => {
    if (!requested && gallery.dataset.view !== 'tour') return startTour()
    requested = !requested
    syncSkydee()
  })
  for (const button of controls.querySelectorAll('[aria-pressed]')) {
    button.addEventListener('click', () => {
      const id = button.getAttribute('aria-controls')
      if (id === 'sky-about') return startTour()
      requested = false
      selectView('still', id)
      cancelAnimationFrame(progressFrame)
      play.style.removeProperty('--total')
      syncSkydee()
    })
  }
  controls.hidden = false
  document.addEventListener('visibilitychange', syncSkydee)
  motion.addEventListener('change', () => {
    if (motion.matches) { requested = false; syncSkydee() }
  })
  new IntersectionObserver(([entry]) => {
    visible = entry.intersectionRatio >= .45
    syncSkydee()
  }, { threshold: .45 }).observe(stage)

  const gs = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText
  /* Без библиотек или при «меньше движения» — статичная страница, всё видно. */
  if (!gs || !ST || reduce) return
  gs.registerPlugin(ST, Split)

  /* ── Плавная прокрутка. */
  let lenis = null
  if (window.Lenis) {
    lenis = new window.Lenis({ duration: 1.15, smoothWheel: true })
    lenis.on('scroll', ST.update)
    gs.ticker.add((t) => lenis.raf(t * 1000))
    gs.ticker.lagSmoothing(0)
    document.querySelectorAll('a[href^="#"]').forEach((a) => a.addEventListener('click', (e) => {
      const id = a.getAttribute('href'); const el = id === '#top' ? 0 : document.querySelector(id)
      if (el !== null) { e.preventDefault(); lenis.scrollTo(el, { duration: 1.6 }) }
    }))
  }

  /* ── Заголовки: разбиение на слова/буквы. */
  const splits = new Map()
  document.querySelectorAll('[data-split]').forEach((el) => splits.set(el, new Split(el, { type: 'lines,words', linesClass: 'sl', mask: 'lines' })))

  /* Остальные заголовки — слова снизу по мере появления. */
  splits.forEach((s, el) => {
    gs.from(s.words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: el, start: 'top 85%' } })
  })
  gs.utils.toArray('.lead, .roles, .label, .c-row, .m-txt').forEach((el) => {
    gs.from(el, { opacity: 0, y: 30, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
  })

  // Фон и логотип входят вместе. Запуск видео не меняет видимость логотипа.
  gs.timeline({ scrollTrigger: { trigger: gallery, start: 'top 88%', once: true } })
    .from(stage, { y: 32, scale: .965, opacity: 0, duration: .78, ease: 'expo.out' })
    .from(stage.querySelector('.sky-crest img'), {
      yPercent: 6, scale: .88, opacity: 0, duration: .95, ease: 'power3.out', clearProps: 'transform,opacity'
    }, .08)

  /* ── Окно портала растет до экрана. */
  if (desktop) {
    gs.fromTo('.device', { scale: .62, rotateX: 18, y: 40, borderRadius: 28 }, {
      scale: 1, rotateX: 0, y: 0, borderRadius: 18, ease: 'none',
      scrollTrigger: { trigger: '.grow', start: 'top top', end: '+=120%', scrub: 1, pin: '.grow-pin' },
    })
    gs.set('.grow-pin', { perspective: 1600 })
  } else {
    gs.from('.device', { y: 60, opacity: 0, duration: 1.2, ease: 'expo.out', scrollTrigger: { trigger: '.device', start: 'top 85%' } })
  }

  /* ── Счетчики. */
  document.querySelectorAll('[data-count]').forEach((el) => {
    const to = +el.dataset.count, o = { v: 0 }
    el.textContent = '0'
    gs.to(o, { v: to, duration: 2, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 85%' }, onUpdate: () => { el.textContent = Math.round(o.v).toLocaleString('ru-RU') } })
  })
  gs.from('.fact', { y: 50, opacity: 0, duration: 1.1, ease: 'expo.out', stagger: .1, scrollTrigger: { trigger: '.facts', start: 'top 80%' } })

  /* ── Экраны кейса: сетка, плитки поднимаются по очереди, картинка чуть приближается. */
  gs.utils.toArray('.slide').forEach((s, i) => {
    gs.from(s, { y: 80, opacity: 0, duration: 1.2, ease: 'expo.out', delay: (i % 3) * .1, scrollTrigger: { trigger: s, start: 'top 90%' } })
    gs.from(s.querySelector('.s-img img'), { scale: 1.12, duration: 1.6, ease: 'expo.out', delay: (i % 3) * .1, scrollTrigger: { trigger: s, start: 'top 90%' } })
  })

  /* ── Телефоны всплывают с параллаксом. */
  gs.utils.toArray('.phones .ph').forEach((p, i) => {
    gs.fromTo(p, { y: 160 + i * 70 }, { y: i === 1 ? -48 : 0, ease: 'none', scrollTrigger: { trigger: '.phones', start: 'top bottom', end: 'center center', scrub: 1 } })
  })

  /* ── Сайт avtoapp.ru: телефоны веером, ленты окон едут навстречу друг другу от прокрутки. */
  gs.from('.site-phones .ph', { y: 120, opacity: 0, duration: 1.3, ease: 'expo.out', stagger: .12, scrollTrigger: { trigger: '.site-phones', start: 'top 80%' } })
  {
    /* Каждый ряд: сдвиг от прокрутки + свой сдвиг от перетаскивания с инерцией.
       Содержимое ряда продублировано, сдвиг заворачивается по ширине одной копии — края нет. */
    const reel = document.querySelector('.reel'), rows = gs.utils.toArray('.reel-row')
    let prog = 0
    ST.create({ trigger: reel, start: 'top bottom', end: 'bottom top', onUpdate: (st) => { prog = st.progress } })
    const state = rows.map((r, i) => {
      const items = [...r.children]
      items.forEach((n) => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('img').forEach((im) => { im.alt = ''; im.draggable = false }); r.appendChild(c) })
      const st = { r, i, drag: 0, vel: 0, down: false, lastX: 0, lastT: 0, moved: 0, w: 0, skew: gs.quickTo(r.children, 'skewX', { duration: .5, ease: 'power3' }) }
      /* Набор копий должен быть шире экрана с запасом, иначе при завороте справа видна пустота. */
      const fill = () => { let k = 0; while (r.scrollWidth < (r.children[items.length].offsetLeft - r.children[0].offsetLeft) + innerWidth * 1.3 && k++ < 6) items.forEach((n) => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('img').forEach((im) => { im.alt = ''; im.draggable = false }); r.appendChild(c) }); st.skew = gs.quickTo(r.children, 'skewX', { duration: .5, ease: 'power3' }) }
      fill(); addEventListener('resize', fill)
      const measure = () => { const gap = parseFloat(getComputedStyle(r).columnGap) || 0; st.w = r.children[items.length].offsetLeft - r.children[0].offsetLeft || (r.scrollWidth + gap) / 2 }
      measure(); addEventListener('resize', measure); addEventListener('load', measure)
      r.addEventListener('pointerdown', (e) => { st.down = true; st.moved = 0; st.lastX = e.clientX; st.lastT = performance.now(); st.vel = 0; reel.classList.add('grabbing'); cur.classList.add('grab'); r.setPointerCapture(e.pointerId) })
      r.addEventListener('pointermove', (e) => {
        if (!st.down) return
        const now = performance.now(), dx = e.clientX - st.lastX
        st.drag += dx; st.moved += Math.abs(dx); st.vel = st.vel * .75 + gs.utils.clamp(-60, 60, dx / Math.max(8, now - st.lastT) * 16) * .25; st.lastX = e.clientX; st.lastT = now
      })
      const up = () => { st.down = false; reel.classList.remove('grabbing'); cur.classList.remove('grab') }
      r.addEventListener('pointerup', up); r.addEventListener('pointercancel', up)
      r.addEventListener('click', (e) => { if (st.moved > 6) e.preventDefault() }, true)
      return st
    })
    reel.addEventListener('dragstart', (e) => e.preventDefault())
    const vw = () => innerWidth / 100
    gs.ticker.add(() => {
      state.forEach((st) => {
        if (!st.down) { st.drag += st.vel; st.vel *= .95 }
        const base = (st.i ? -30 + 24 * prog : -6 - 30 * prog) * vw()
        const x = st.w ? gs.utils.wrap(-st.w, 0, base + st.drag) : base + st.drag
        st.r.style.transform = `translate3d(${x}px,0,0)`
        st.skew(gs.utils.clamp(-4, 4, st.vel * -.2))
      })
    })
    if (fine) {
      reel.addEventListener('pointerenter', () => cur.classList.add('drag'))
      reel.addEventListener('pointerleave', () => cur.classList.remove('drag'))
    }
  }

  /* ── Бенто: карточки раскрываются по очереди. */
  gs.utils.toArray('.bento .card').forEach((c, i) => {
    gs.from(c, { y: 90, opacity: 0, clipPath: 'inset(10% 4% 0% 4% round 28px)', duration: 1.3, ease: 'expo.out', delay: (i % 2) * .12,
      clearProps: 'clipPath', scrollTrigger: { trigger: c, start: 'top 88%' } })
  })
  ST.create({ trigger: '.pipe', start: 'top 85%', onEnter: () => document.querySelector('.pipe').classList.add('run') })
  ST.create({ trigger: '.aiw', start: 'top 85%', onEnter: () => document.querySelector('.aiw').classList.add('run') })
  /* ── Агенты LibreChat: клик переключает разговор, ответ печатается. До первого клика агенты листаются сами. */
  {
    const aiw = document.querySelector('.aiw'), chat = aiw?.querySelector('.lc-chat'), tabs = aiw ? [...aiw.querySelectorAll('.ag')] : []
    const talk = [
      ['Напиши SQL: доля заявок с подачей дольше 90 минут по регионам за неделю.', 'Готово. Запрос группирует заявки по регионам, считает долю с подачей дольше 90 минут и сортирует по убыванию. Запустите его у себя: сами данные мне не нужны.'],
      ['Какие тарифы на эвакуацию у крупных сервисов в Москве? Только открытые источники.', 'Собрал с сайтов пяти сервисов: легковая машина в пределах МКАД стоит от 3 500 до 6 000 ₽, ночью наценка 20–30%. Ссылки на каждый тариф приложил.'],
      ['Напиши партнёру, что акт осмотра нужен до пятницы.', 'Добрый день! Чтобы закрыть дело вовремя, пришлите, пожалуйста, акт осмотра до пятницы. Если что-то мешает, напишите, поможем.'],
      ['Вот выгрузка заявок на эвакуацию за неделю. Где нарушали SLA?', 'Нарушений 7 из 412. Пять у одного подрядчика в Подмосковье: подача дольше 90 минут ночью. Таблицу по каждой заявке приложил.', ['Заявки_эвакуация_17–23_ноября.xlsx', '412 строк · 86 КБ'], ['Нарушения_SLA_17–23_ноября.xlsx', '7 строк · 12 КБ']],
      ['Что делать, если подрядчик не подтвердил выезд?', 'Передайте заявку следующему подрядчику в списке и отметьте причину в CRM. Нашёл в регламенте отдела эвакуации, раздел про назначение.'],
      ['Что обещали клиенту по заявке 48213 и чем всё закончилось?', 'Обещали эвакуатор за 60 минут, приехал через 75. Клиент пожаловался, оператор дал скидку на следующую заявку. Нашёл в базе заявок на офисном сервере.'],
    ]
    let cur = 0, run = 0, auto = true, timer = 0
    const sleep = (ms) => new Promise((r) => { timer = setTimeout(r, ms) })
    const show = async (k) => {
      const id = ++run; cur = k; clearTimeout(timer)
      tabs.forEach((t, n) => { t.classList.toggle('on', n === k); t.setAttribute('aria-selected', String(n === k)) })
      aiw.classList.remove('auto'); void aiw.offsetWidth; if (auto) aiw.classList.add('auto')
      const [q, a, qf, af] = talk[k]
      const file = (f) => { const d = document.createElement('div'); d.className = 'file in'; d.innerHTML = '<i>XLS</i><b></b><span></span>'; d.querySelector('b').textContent = f[0]; d.querySelector('span').textContent = f[1]; return d }
      chat.innerHTML = ''
      if (tabs[k].classList.contains('loc')) { const n = document.createElement('div'); n.className = 'lc-note mono in'; n.textContent = 'Локальная модель · данные не покидают офис'; chat.appendChild(n) }
      const me = document.createElement('div'); me.className = 'msg me in'; me.textContent = q; if (qf) me.appendChild(file(qf)); chat.appendChild(me)
      await sleep(reduce ? 0 : 500); if (id !== run) return
      const bot = document.createElement('div'); bot.className = 'msg bot in'
      bot.innerHTML = '<b class="dots"><i></i><i></i><i></i></b>'; chat.appendChild(bot)
      await sleep(reduce ? 0 : 900); if (id !== run) return
      const ans = document.createElement('span'); ans.className = 'ans'; bot.innerHTML = ''; bot.appendChild(ans)
      if (reduce) { ans.textContent = a } else {
        const caret = document.createElement('i'); caret.className = 'caret'
        for (let n = 1; n <= a.length; n++) { ans.textContent = a.slice(0, n); ans.appendChild(caret); await sleep(16); if (id !== run) return }
        caret.remove()
      }
      if (af) bot.appendChild(file(af))
      if (auto) { await sleep(5200); if (id === run && auto) show((k + 1) % talk.length) }
    }
    if (aiw && chat) {
      tabs.forEach((t, n) => t.addEventListener('click', () => { auto = false; aiw.classList.remove('auto'); show(n) }))
      ST.create({ trigger: aiw, start: 'top 80%', once: true, onEnter: () => show(0) })
    }
  }

  /* ── Строки стека: бегут сами медленно и бесконечно. Прокрутка плавно разгоняет и чуть наклоняет,
     после остановки скорость и наклон затухают за ~1 с, без рывка. */
  {
    const tracks = gs.utils.toArray('.velo-track')
    tracks.forEach((t) => { t.textContent = t.textContent.repeat(4) })
    let boost = 0, tilt = 0, visible = false
    const pos = tracks.map(() => 0)
    ST.create({ trigger: '.skills', start: 'top bottom', end: 'bottom top', onToggle: (st) => { visible = st.isActive } })
    gs.ticker.add((time, dt) => {
      if (!visible) return
      const v = lenis ? lenis.velocity : 0
      const k = Math.min(1, dt / 16.7)
      boost += (gs.utils.clamp(-14, 14, v * .35) - boost) * .06 * k
      tilt += (gs.utils.clamp(-7, 7, v * -.25) - tilt) * .08 * k
      tracks.forEach((t, i) => {
        const dir = i ? 1 : -1, quarter = t.scrollWidth / 4
        pos[i] += (dir * .6 + dir * boost) * k
        pos[i] = gs.utils.wrap(-quarter, 0, pos[i])
        t.style.transform = `translate3d(${pos[i]}px,0,0) skewX(${tilt.toFixed(2)}deg)`
      })
    })
  }


  /* ── Финальная надпись проявляется буквами снизу. */
  

  addEventListener('load', () => ST.refresh())
})()
