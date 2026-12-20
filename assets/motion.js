(() => {
  const dialog = document.querySelector('.cinema')
  if (!dialog?.showModal) return

  const player = dialog.querySelector('video')
  const error = dialog.querySelector('[role="alert"]')
  const chapters = dialog.querySelector('.chapters')
  const hover = matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)')
  const scenes = {
    trailer: [[0, 'Kaelara'], [7.6, 'Valkyrion'], [22, 'Рейды'], [54.6, 'Arena Copium']],
    stream: [[0, 'Баннеры'], [24, 'Переходы'], [29, 'Камера и чат'], [80, 'Панели Twitch']]
  }

  // Local files cannot reliably load external WebVTT tracks.
  const captions = [
    [0, 'Каелара. Платформа игровых серверов World of Warcraft.'],
    [3.8, 'Создай единый аккаунт и выбирай,\nгде начать своё приключение.'],
    [7.7, 'Например, на Валькирионе,'],
    [9.5, 'в расширенной версии любимого многими\n«Гнева Короля-лича».'],
    [12.9, 'Здесь тебя ждёт новая игровая раса Валькира'],
    [15.4, 'со своим уникальным классом Вершительницей,'],
    [18.1, 'а также два класса из будущих дополнений —\nмонах и охотник на демонов.'],
    [22.8, 'Испытай свои силы в Изумрудном Кошмаре\nс ключами до плюс двадцать пятого.'],
    [27.2, 'Собери рейд и брось вызов Одину\nв Чертогах Доблести.'],
    [31.3, 'А вместе с гильдией преврати небольшой лагерь\nв неприступную крепость.'],
    [36.5, 'И поборись за первенство на Валькирионе.'],
    [39, 'На кону миллион рублей!'],
    [41.5, 'Стань первым игроком на сервере,\nдостигшим восьмидесятого уровня,'],
    [45, 'и забери пятьдесят тысяч рублей.'],
    [47.8, 'Но и на восьмидесятом уровне\nпрокачка не заканчивается.'],
    [51.2, 'Развивай Парагон,\nусиливая характеристики своего героя.'],
    [54.7, 'А для любителей PvP на Каеларе\nесть отдельный проект — Арена Копиум.'],
    [59.6, 'Здесь ты начинаешь сразу с восьмидесятого уровня.'],
    [62.5, 'Выбирай любую расу и класс,\nа напарников для арены игра найдёт сама.'],
    [67.1, 'Один аккаунт. Множество миров.'],
    [69.6, 'Выбирай свой на kaelara.one.']
  ]

  function addCaptions() {
    const track = document.createElement('track')
    track.kind = 'captions'
    track.label = 'Русский'
    track.srclang = 'ru'
    const stamp = seconds => new Date(Math.round(seconds * 1000)).toISOString().slice(11, 23)
    const cues = captions.map(([time, text], i) =>
      stamp(time) + ' --> ' + stamp(captions[i + 1]?.[0] ?? 72.2) + '\n' + text)
    track.src = 'data:text/vtt;charset=utf-8,' + encodeURIComponent('WEBVTT\n\n' + cues.join('\n\n') + '\n')
    player.append(track)
  }

  function play() {
    player.play().catch(() => {
      if (dialog.open && !player.error) player.focus()
    })
  }

  for (const link of document.querySelectorAll('.film')) {
    const id = link.dataset.film
    link.setAttribute('aria-haspopup', 'dialog')
    let preview
    function preparePreview() {
      if (!hover.matches || navigator.connection?.saveData || dialog.open || document.hidden) return
      if (preview) return preview
      preview = document.createElement('video')
      preview.setAttribute('aria-hidden', 'true')
      preview.muted = true
      preview.playsInline = true
      preview.preload = navigator.connection?.downlink < 5 ? 'metadata' : 'auto'
      preview.src = 'assets/motion/' + id + '-preview.mp4?v=47'
      const cue = document.createElement('span')
      cue.className = 'film-cue'
      cue.setAttribute('aria-hidden', 'true')
      const label = document.createElement('span')
      label.textContent = 'Смотреть целиком'
      const progress = document.createElement('span')
      progress.className = 'film-perfs'
      const duration = document.createElement('span')
      duration.textContent = link.querySelector('.mono').textContent
      cue.append(label, progress, duration)
      link.append(cue)
      preview.addEventListener('timeupdate', () => {
        if (preview.duration) progress.style.setProperty('--played', preview.currentTime / preview.duration)
      })
      preview.addEventListener('error', stop)
      preview.addEventListener('playing', () => {
        if (!preview.paused) preview.classList.add('playing')
      })
      preview.addEventListener('ended', stop)
      link.querySelector('.film-art').append(preview)
      return preview
    }
    function stop() {
      if (!preview) return
      preview.pause()
      preview.classList.remove('playing')
      if (preview.currentTime) preview.currentTime = 0
    }
    function startPreview() {
      const video = preparePreview()
      if (!video || !video.paused) return
      video.play().catch(err => {
        if (err.name !== 'AbortError') stop()
      })
    }
    // Готовим ролики на первом экране после отрисовки страницы.
    function warmPreview() {
      const rect = link.getBoundingClientRect()
      if (rect.bottom <= 0 || rect.top >= innerHeight) return
      if (link.matches(':hover')) startPreview()
      else preparePreview()
    }
    if ('IntersectionObserver' in window) {
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.isIntersecting) requestAnimationFrame(warmPreview)
        else stop()
      })
      observer.observe(link)
    } else requestAnimationFrame(warmPreview)
    link.addEventListener('pointerenter', event => {
      if (event.pointerType === 'mouse') startPreview()
    })
    link.addEventListener('pointerleave', stop)
    hover.addEventListener('change', () => hover.matches ? warmPreview() : stop())
    document.addEventListener('visibilitychange', () => document.hidden ? stop() : warmPreview())
    link.addEventListener('click', event => {
      if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return
      event.preventDefault()
      stop()
      const title = link.nextElementSibling.textContent
      dialog.querySelector('h3').textContent = title
      dialog.querySelector('.credits').textContent = link.parentElement.querySelector('p').textContent
      error.hidden = true
      error.querySelector('a').href = link.href
      const poster = link.querySelector('img')
      player.poster = poster.currentSrc || poster.src
      player.src = link.href
      if (id === 'trailer') addCaptions()
      chapters.replaceChildren(...scenes[id].map(([time, name], i) => {
        const button = document.createElement('button')
        button.type = 'button'
        button.dataset.time = time
        const stamp = document.createElement('span')
        stamp.className = 'mono'
        stamp.textContent = new Date(time * 1000).toISOString().slice(14, 19)
        const still = new Image(320, 180)
        still.alt = ''
        still.decoding = 'async'
        still.onerror = () => still.remove()
        still.src = 'assets/motion/' + id + '-chapter-' + (i + 1) + '.webp'
        const title = document.createElement('span')
        title.textContent = name
        button.append(still, stamp, title)
        button.onclick = () => {
          player.currentTime = time
          play()
        }
        return button
      }))
      markChapter()
      dialog.showModal()
      play()
    })
  }

  function markChapter() {
    const buttons = Array.from(chapters.children)
    const now = player.currentTime
    buttons.forEach((button, index) => {
      const start = +button.dataset.time
      const end = buttons[index + 1] ? +buttons[index + 1].dataset.time : player.duration
      const active = now >= start && (index === buttons.length - 1 || now < end)
      if (active && !button.hasAttribute('aria-current')) button.setAttribute('aria-current', 'true')
      if (!active && button.hasAttribute('aria-current')) button.removeAttribute('aria-current')
      const played = end > start ? Math.min(1, Math.max(0, (now - start) / (end - start))) : 0
      button.style.setProperty('--played', played)
    })
  }
  player.addEventListener('timeupdate', markChapter)
  player.addEventListener('seeked', markChapter)
  player.addEventListener('error', () => {
    if (dialog.open) error.hidden = false
  })
  dialog.querySelector('button').onclick = () => dialog.close()
  dialog.addEventListener('click', event => {
    if (event.target === dialog) dialog.close()
  })
  dialog.addEventListener('close', () => {
    player.pause()
    player.replaceChildren()
    player.removeAttribute('src')
    player.removeAttribute('poster')
    player.load()
  })
})()
