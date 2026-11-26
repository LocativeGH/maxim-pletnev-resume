(() => {
  const root = document.documentElement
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
    let cx = innerWidth / 2, cy = innerHeight / 2, tx = cx, ty = cy
    addEventListener('pointermove', (e) => { tx = e.clientX; ty = e.clientY; mx = e.clientX / innerWidth; my = e.clientY / innerHeight })
    const loop = () => { cx += (tx - cx) * .2; cy += (ty - cy) * .2; cur.style.transform = `translate(${cx}px,${cy}px)`; requestAnimationFrame(loop) }
    loop()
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

  const loader = document.querySelector('.loader')
  const gs = window.gsap, ST = window.ScrollTrigger, Split = window.SplitText
  /* Без библиотек или при «меньше движения» — статичная страница, всё видно. */
  if (!gs || !ST || reduce) { loader?.remove(); return }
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

  /* ── Загрузка → hero. */
  const hero = splits.get(document.querySelector('.h-hero'))
  gs.set(hero.words, { yPercent: 110 })
  gs.set('.hero-sub, .hero-acts > *, .hero-cases a, .top', { opacity: 0, y: 16 })
  const n = { v: 0 }, ld = document.getElementById('ld')
  const intro = gs.timeline()
  intro.to(n, { v: 100, duration: 1.4, ease: 'power3.inOut', onUpdate: () => { ld.textContent = Math.round(n.v) } })
    .to(loader, { yPercent: -100, duration: 1.05, ease: 'expo.inOut' }, '+=.08')
    .to(hero.words, { yPercent: 0, duration: 1.2, ease: 'expo.out', stagger: .045 }, '-=.55')
    .to('.top', { opacity: 1, y: 0, duration: .9, ease: 'power3.out' }, '-=1')
    .to('.hero-sub, .hero-acts > *, .hero-cases a', { opacity: 1, y: 0, duration: 1, ease: 'expo.out', stagger: .08 }, '-=.8')
    .add(() => loader.remove())

  /* Сцена hero: появляется после заголовка, наклоняется за курсором, уезжает при прокрутке. */
  const stageEl = document.querySelector('.hero-stage')
  if (stageEl && getComputedStyle(stageEl).display !== 'none') {
    gs.set('.hs-win, .hs-ph, .hs-chip', { opacity: 0, y: 70 })
    intro.to('.hs-win', { opacity: 1, y: 0, duration: 1.5, ease: 'expo.out', stagger: .16 }, '-=1.1')
      .to('.hs-ph', { opacity: 1, y: 0, duration: 1.4, ease: 'expo.out' }, '-=1.2')
      .to('.hs-chip', { opacity: 1, y: 0, duration: 1.1, ease: 'expo.out', stagger: .12 }, '-=1.1')
    gs.to('.hs-site', { yPercent: -26, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    gs.to('.hs-win:not(.hs-site)', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    gs.to('.hs-ph', { yPercent: -40, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })
    if (fine) {
      const rx = gs.quickTo(stageEl, 'rotationX', { duration: .9, ease: 'power3' }), ry = gs.quickTo(stageEl, 'rotationY', { duration: .9, ease: 'power3' })
      addEventListener('pointermove', (e) => { ry((e.clientX / innerWidth - .5) * 10); rx((e.clientY / innerHeight - .5) * -8) })
      gs.utils.toArray('.hs-chip').forEach((c, i) => gs.to(c, { y: i ? 10 : -10, duration: 3 + i, ease: 'sine.inOut', yoyo: true, repeat: -1, delay: 2.6 }))
    }
  }

  /* Hero уходит назад при прокрутке. */
  gs.to('.h-hero, .hero-foot', { yPercent: -18, opacity: .15, ease: 'none', scrollTrigger: { trigger: '.hero', start: 'top top', end: 'bottom top', scrub: true } })

  /* Остальные заголовки — слова снизу по мере появления. */
  splits.forEach((s, el) => {
    if (el.classList.contains('h-hero')) return
    gs.from(s.words, { yPercent: 110, duration: 1.1, ease: 'expo.out', stagger: .04, scrollTrigger: { trigger: el, start: 'top 85%' } })
  })
  gs.utils.toArray('.lead, .roles, .label, .tl-item ul, .path, .c-row, .m-txt').forEach((el) => {
    gs.from(el, { opacity: 0, y: 30, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: el, start: 'top 88%' } })
  })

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
      items.forEach((n) => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('img').forEach((im) => { im.alt = ''; im.draggable = false; im.loading = 'eager' }); r.appendChild(c) })
      const st = { r, i, drag: 0, vel: 0, down: false, lastX: 0, lastT: 0, moved: 0, w: 0, skew: gs.quickTo(r.children, 'skewX', { duration: .5, ease: 'power3' }) }
      /* Набор копий должен быть шире экрана с запасом, иначе при завороте справа видна пустота. */
      const fill = () => { let k = 0; while (r.scrollWidth < (r.children[items.length].offsetLeft - r.children[0].offsetLeft) + innerWidth * 1.3 && k++ < 6) items.forEach((n) => { const c = n.cloneNode(true); c.setAttribute('aria-hidden', 'true'); c.querySelectorAll('img').forEach((im) => { im.alt = ''; im.draggable = false; im.loading = 'eager' }); r.appendChild(c) }); st.skew = gs.quickTo(r.children, 'skewX', { duration: .5, ease: 'power3' }) }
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
    /* Картинки лент грузим и декодируем заранее, чтобы при первом рывке копии не мигали пустыми. */
    ST.create({ trigger: reel, start: 'top 250%', once: true, onEnter: () => reel.querySelectorAll('img').forEach((im) => { im.loading = 'eager'; im.decode?.().catch(() => {}) }) })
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

  /* ── Линия пути рисуется прокруткой. */
  const tl = document.querySelector('.tl'), tlLast = [...tl.querySelectorAll('.tl-item')].pop()
  const fitLine = () => { tl.querySelector('.tl-line').style.height = tlLast.offsetTop + 'px' }
  fitLine(); addEventListener('resize', fitLine); addEventListener('load', fitLine); document.fonts?.ready.then(fitLine)
  gs.to('.tl-line i', { scaleY: 1, ease: 'none', scrollTrigger: { trigger: '.tl', start: 'top 70%', end: 'bottom 70%', scrub: .8 } })
  gs.utils.toArray('.tl-item h3').forEach((h) => gs.from(h, { x: -40, opacity: 0, duration: 1.1, ease: 'expo.out', scrollTrigger: { trigger: h, start: 'top 85%' } }))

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
