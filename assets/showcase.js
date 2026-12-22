(() => {
  const reduced = matchMedia('(prefers-reduced-motion: reduce)')
  // Готовая рамка iPhone 16 Pro Max, Natural Titanium. Исходный PNG и лицензия в assets.
  const template = document.createElement('template')
  template.innerHTML = `
    <div class="iphone">
      <div class="display">
          <div class="status-bar" aria-hidden="true">
            <span>9:41</span>
            <svg viewBox="0 0 70 14" fill="currentColor">
              <rect x="0" y="8" width="3.5" height="4" rx=".8"/>
              <rect x="4.8" y="6" width="3.5" height="6" rx=".8"/>
              <rect x="9.6" y="3.5" width="3.5" height="8.5" rx=".8"/>
              <rect x="14.4" y="1" width="3.5" height="11" rx=".8"/>
              <path d="M22 4Q30-3 38 4l-2 2Q30 1 24 6zm3 3Q30 2.5 35 7l-2 2q-3-2.5-6 0zm3 3Q30 8 32 10l-2 2.6z"/>
              <rect x="42" y="1" width="24" height="11" fill="none" stroke="currentColor" opacity=".6" rx="3.2"/>
              <rect x="43.5" y="2.5" width="21" height="8" rx="1.8"/>
              <path d="M67.5 4q4 2.5 0 5z"/>
            </svg>
          </div>
          <div class="home-bar" aria-hidden="true"></div>

      </div>
      <img class="device-frame" src="assets/iphone-16-pro-max.png" alt="" width="1520" height="3068" decoding="async" loading="lazy" draggable="false">
    </div>`
  for (const group of document.querySelectorAll('.site-phones, .phones, .av-handheld')) {
    const devices = [...group.querySelectorAll('.ph')].map(phone => {
      const body = template.content.firstElementChild.cloneNode(true)
      body.querySelector('.display').append(phone.querySelector('.scr'))
      phone.append(body)
      return body
    })
    let request, x=0, y=0, targetX=0, targetY=0
    function update() {
      x += (targetX-x)*.12
      y += (targetY-y)*.12
      const done = Math.abs(targetX-x)+Math.abs(targetY-y)<.002
      if (done || reduced.matches) { x=targetX; y=targetY }
      devices.forEach((body,i) => {
        body.style.setProperty('--pan', (i===1 ? 6 : 4)*x+'deg')
        body.style.setProperty('--pitch', -4*y+'deg')
      })
      request = done || reduced.matches ? 0 : requestAnimationFrame(update)
    }
    function settle() {
      targetX=targetY=0
      if (!request) update()
    }
    group.addEventListener('pointermove', e => {
      if (reduced.matches || e.pointerType!=='mouse') return
      const rect=group.getBoundingClientRect()
      targetX = (e.clientX-rect.left)*2/rect.width-1
      targetY = (e.clientY-rect.top)*2/rect.height-1
      if (!request) update()
    })
    group.addEventListener('pointerleave',settle)
    reduced.addEventListener('change',settle)
  }

  const dispatch = document.querySelector('.dispatch')
  new IntersectionObserver(([entry]) => {
    dispatch.classList.toggle('in-view', entry.isIntersecting)
  }, {threshold: .12}).observe(dispatch)

  // После установки прокручиваемых сцен положение раздела может измениться.
  const destination = document.getElementById(location.hash.slice(1))
  if (destination?.matches('main > section')) {
    const guard = new AbortController()
    const cancel = () => guard.abort()
    for (const type of ['pointerdown', 'wheel', 'touchstart', 'keydown']) {
      addEventListener(type, cancel, {signal: guard.signal, passive: true})
    }
    addEventListener('load', () => requestAnimationFrame(() => requestAnimationFrame(() => {
      if (!guard.signal.aborted && location.hash === '#' + destination.id) {
        destination.scrollIntoView({behavior: 'instant'})
      }
      cancel()
    })), {once:true,signal:guard.signal})
  }

  const nav = [...document.querySelectorAll('.top nav a')]
  const chapters = nav.map(link => document.querySelector(link.hash))
  let requested = false
  function observeScroll() {
    if (requested) return
    requested = true
    requestAnimationFrame(() => {
      requested = false
      const current = chapters.findLastIndex(section => section.getBoundingClientRect().top <= innerHeight * .38)
      nav.forEach((a,i) => {
        if (i === current && scrollY > 60 && chapters[i].getBoundingClientRect().bottom > 95) a.setAttribute('aria-current', 'location')
        else a.removeAttribute('aria-current')
      })
    })
  }
  addEventListener('scroll', observeScroll, {passive: true})
  observeScroll()

  // Мягкий наклон обложек. Область наведения остаётся неподвижной.
  for (const article of document.querySelectorAll('.films article')) {
    const link = article.querySelector('a')
    let x = 0, y = 0, tx = 0, ty = 0, frame
    function step() {
      x += (tx - x) * .12
      y += (ty - y) * .12
      const done = Math.abs(tx - x) + Math.abs(ty - y) < .003
      article.style.transform = reduced.matches || (done && !tx && !ty) ? '' :
        'perspective(1300px) rotateY(' + x * 3.2 + 'deg) rotateX(' + -y * 3.8 + 'deg)'
      frame = done || reduced.matches ? 0 : requestAnimationFrame(step)
    }
    function reset() {
      tx = ty = 0
      if (!frame) step()
    }
    link.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse' || reduced.matches) return
      const r = article.getBoundingClientRect()
      tx = 2 * (e.clientX - r.left) / r.width - 1
      ty = 2 * (e.clientY - r.top) / r.height - 1
      if (!frame) step()
    })
    link.addEventListener('pointerleave', reset)
    link.addEventListener('click', reset)
    reduced.addEventListener('change', reset)
  }

  // Кинолента. Геометрия замкнута, перфорация идёт с постоянным шагом по длине.
  const canvas = document.querySelector('.ribbon canvas')
  const gl = canvas.getContext('webgl2', { alpha: true, antialias: true, powerPreference: 'low-power' })
  if (!gl || !('ResizeObserver' in window)) return
  const vertex = `#version 300 es
    precision highp float;
    layout(location=0) in vec3 point;
    layout(location=1) in vec2 letter;
    uniform float morph;
    uniform vec2 tilt;
    uniform float small;
    uniform float winding;
    uniform vec2 fit;
    out vec2 uv;
    out vec3 pos;
    out vec3 normal;
    mat2 rotation(float a) { return mat2(cos(a),sin(a),-sin(a),cos(a)); }
    vec3 path(float t) {
      float bend = mix(.46*sin(2.*t),.23*sin(t),winding);
      return vec3(1.48*cos(t),bend,.74*sin(t));
    }
    vec3 surface(float t,float v) {
      vec3 tangent=normalize(path(t+.001)-path(t-.001));
      vec3 side=normalize(cross(tangent,vec3(0,1,0)));
      vec3 up=cross(side,tangent);
      float twist=.49*cos(2.*t+.4)+.32*sin(t);
      twist+=winding*(.68*sin(t+.76)+.36*cos(2.*t-3.1*winding));
      // Optical correction for the tiny mark keeps both openings legible.
      vec3 p=path(t)+mix(.345,.29,small)*v*(cos(twist)*up+sin(twist)*side);
      p.xz=rotation(tilt.x)*p.xz;
      p.yz=rotation(tilt.y)*p.yz;
      p.xy=rotation(.142-.38*winding)*p.xy;
      return p;
    }
    void main() {
      float t=point.x;
      vec3 p=surface(t,point.y);
      vec3 tangent=surface(t+.002,point.y)-surface(t-.002,point.y);
      vec3 across=surface(t,1.)-surface(t,-1.);
      normal=normalize(cross(tangent,across));
      pos=p;
      uv=vec2(point.z,point.y);
      vec4 reel=vec4(p.xy*fit,-p.z*.37,1.-p.z*.115);
      gl_Position=mix(vec4(letter,0.,1.),reel,morph);
    }`
  const fragment = `#version 300 es
    precision highp float;
    in vec2 uv;
    in vec3 pos;
    in vec3 normal;
    uniform float feed;
    uniform float morph;
    uniform float small;
    uniform vec3 ink;
    uniform float sweep;
    uniform sampler2D frames;
    uniform vec2 exposure;
    out vec4 color;
    float band(float y, float c, float w) {
      float d=(y-c)/w;
      return exp(-d*d);
    }
    void main() {
      vec3 n=normalize(normal);
      vec3 eye=normalize(vec3(0,0,7)-pos);
      vec3 r=reflect(-eye,n);
      float fres=pow(1.-abs(dot(n,eye)),3.);
      float x=uv.x*mix(10.,5.,small)+feed;
      float v=abs(uv.y);
      vec2 hole=abs(vec2(fract(x*6.)-.5,(v-.837)*3.3))-vec2(.21,.17)-small*vec2(.026,.06);
      float edge=length(max(hole,0.))+min(max(hole.x,hole.y),0.)-.056;
      float aa=clamp(fwidth(edge)*.55,.006,.22);
      float opacity=mix(1.,smoothstep(-aa,aa,edge),smoothstep(.24,.83,morph));
      if(opacity<.02) discard;
      float light=r.y*.65-r.x*.73+.22*r.z;
      float sky=.5+.5*light;
      vec3 base=mix(vec3(.055,.032,.18),vec3(.47,.26,.95),smoothstep(.0,.82,sky));
      float frame=smoothstep(.71,.73,v)+smoothstep(.475,.49,abs(fract(x)-.5));
      base=mix(base,vec3(.072,.048,.155),min(1.,frame)*.77);
      if (exposure.x+exposure.y>.002 && v<.71) {
        // The front run travels right to left. Keep texture samples within each frame.
        float cell=mod(floor(x),5.);
        float u=(cell+mix(.98,.02,fract(x)))/5.;
        float row=clamp(.25-uv.y*.35,.01,.49);
        vec3 still=texture(frames,vec2(u,row)).rgb*exposure.x
                  +texture(frames,vec2(u,row+.5)).rgb*exposure.y;
        float printMask=.87*(1.-smoothstep(.65,.70,v))*(1.-min(1.,frame));
        base=base*(1.-printMask*(exposure.x+exposure.y))+still*printMask;
      }
      float gleam=.56*band(light,.48,.14)+.46*band(light,.50,.048)+.5*band(light,-.68,.11);
      gleam+=.36*band(light,-.35,.04)+.24*band(r.z,.12,.085);
      vec3 metal=base+vec3(.78,.89,1.)*gleam;
      float reflection = pos.x-.25*pos.y+.25*r.x;
      float softbox = .28*band(reflection,sweep,.32)+.41*band(reflection,sweep,.086);
      metal+=softbox*vec3(.8,.87,1.)*smoothstep(-.4,.51,pos.z);
      metal+=vec3(.40,.27,.54)*fres;
      metal+=vec3(.45,.32,.82)*(band(v,.98,.014)+band(v,.694,.012));
      metal+=.25*band(edge,.025,.02);
      metal*=.7+.3*smoothstep(-.75,.3,pos.z);
      metal*=1.-.52*exp(-pos.x*pos.x*2.7)*(1.-smoothstep(-.6,.45,pos.z));
      if (small>.5) {
        metal+=ink*(.1+.24*(1.-smoothstep(.0,.56,sky)));
        metal=mix(ink,metal,smoothstep(.04,.87,morph));
      }
      color=vec4(metal*opacity,opacity);
    }`
  // Each leg of the original path becomes a quarter of the same strip.
  // Its two feet meet on the front run. The inner V crosses behind them.
  function letterRails(q) {
    const k=Math.min(q,4-q), u=Math.max(0,k-1)
    let outer, inner
    if (k<=1) {
      outer=[0,121*(1-k)]
      inner=[38,121-70*k]
    } else {
      const t=(u-.28)/.20
      if (t<=0) outer=[35*u/.28,0]
      else if (t<1) outer=[35+28*t-8*t*t,18*t*t]
      else outer=[55+23*(u-.48)/.52,18+62*(u-.48)/.52]
      const a=Math.min(1,u/.85)
      inner=[38+27*a+13*Math.max(0,(u-.85)/.15),51+70*a]
    }
    const clip=([x,y])=>[(q>2 ? 1-x/78 : x/78-1)/1.3,(1-y/60.5)/1.3]
    return [...clip(inner),...clip(outer)]
  }

  function buildRibbon(gl,mark=false) {
    const program = gl.createProgram()
    for (const [type, source] of [[gl.VERTEX_SHADER,vertex],[gl.FRAGMENT_SHADER,fragment]]) {
      const shader = gl.createShader(type)
      gl.shaderSource(shader, source)
      gl.compileShader(shader)
      if (!gl.getShaderParameter(shader,gl.COMPILE_STATUS)) return
      gl.attachShader(program,shader)
      gl.deleteShader(shader)
    }
    gl.linkProgram(program)
    if (!gl.getProgramParameter(program,gl.LINK_STATUS)) return
    gl.useProgram(program)
    const winding = gl.getUniformLocation(program,'winding')
    const sweep = gl.getUniformLocation(program,'sweep')
    const strip = [], glyph = [], segments = 420
    let length = 0
    for (let i=0; i<=segments; i++) {
      const t=i*2*Math.PI/segments + (mark ? Math.PI/2 : 0)
      if (i) length+=Math.hypot(1.48*Math.sin(t),.92*Math.cos(2*t),.74*Math.cos(t))
      strip.push(t,-1,length,t,1,length)
      if (mark) glyph.push(...letterRails(i*4/segments))
    }
    for (let i=2; i<strip.length; i+=3) strip[i]/=length
    gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
    gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(strip),gl.STATIC_DRAW)
    gl.enableVertexAttribArray(0)
    gl.vertexAttribPointer(0,3,gl.FLOAT,false,0,0)
    if (mark) {
      gl.bindBuffer(gl.ARRAY_BUFFER,gl.createBuffer())
      gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(glyph),gl.STATIC_DRAW)
      gl.enableVertexAttribArray(1)
      gl.vertexAttribPointer(1,2,gl.FLOAT,false,0,0)
      gl.uniform1f(gl.getUniformLocation(program,'small'),1)
    }
    gl.enable(gl.DEPTH_TEST)
    const tilt = gl.getUniformLocation(program,'tilt')
    const fit = gl.getUniformLocation(program,'fit')
    const feed = gl.getUniformLocation(program,'feed')
    const exposure = gl.getUniformLocation(program, 'exposure')
    const texture = gl.createTexture()
    gl.bindTexture(gl.TEXTURE_2D, texture)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, null)
    const morph=gl.getUniformLocation(program,'morph')
    gl.uniform1f(morph,1)
    return {tilt,fit,feed,winding,sweep,exposure,morph,ink:gl.getUniformLocation(program,'ink'),count:strip.length/3}
  }

  function animateBrand() {
    const mark=document.querySelector('.top .monogram')
    if (!mark) return
    const brand=mark.closest('a'), screen=mark.querySelector('canvas')
    let ctx, mesh
    const swatch=document.createElement('canvas')
    swatch.width=swatch.height=1
    const sample=swatch.getContext('2d',{willReadFrequently:true})
    // The click can move the page between the two header colour schemes.
    function setInk() {
      sample.fillStyle=getComputedStyle(mark).color
      sample.fillRect(0,0,1,1)
      const [r,g,b]=sample.getImageData(0,0,1,1).data
      ctx.uniform3f(mesh.ink,r/255,g/255,b/255)
    }
    const ease=x=>{x=Math.max(0,Math.min(x,1));return x*x*x*(10+x*(6*x-15))}
    let raf=0
    function rest() {
      cancelAnimationFrame(raf)
      raf=0
      mark.classList.remove('playing')
    }
    brand.addEventListener('click',e=>{
      if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || raf || reduced.matches || document.hidden) return
      ctx ??= screen.getContext('webgl2',{alpha:true,antialias:true,powerPreference:'low-power'})
      if (!ctx || ctx.isContextLost()) return
      mesh ??= buildRibbon(ctx,true)
      if (!mesh) return
      const unit=screen.width/3.82
      ctx.uniform2f(mesh.fit,2*unit/screen.width,2*unit/screen.height)
      setInk()
      let start, returning=false
      function draw(now) {
        start ??= now
        const t=(now-start)/1000
        if (t>=2.62) return rest()
        if (!returning && t>1.71) {
          returning=true
          setInk()
        }
        const bend=ease(t/.86)*ease((2.62-t)/.91)
        ctx.clear(ctx.COLOR_BUFFER_BIT|ctx.DEPTH_BUFFER_BIT)
        ctx.uniform1f(mesh.morph,bend)
        ctx.uniform2f(mesh.tilt,.018+.108*Math.sin(t*2.7-2.7),-.045+.059*Math.cos(t*3.1-1))
        ctx.uniform1f(mesh.feed,.39*t+.58*bend)
        ctx.uniform1f(mesh.sweep,(t-1.28)*3.2)
        ctx.drawArrays(ctx.TRIANGLE_STRIP,0,mesh.count)
        mark.classList.add('playing')
        raf=requestAnimationFrame(draw)
      }
      raf=requestAnimationFrame(draw)
    })
    reduced.addEventListener('change',rest)
    document.addEventListener('visibilitychange',()=>{ if (document.hidden) rest() })
    screen.addEventListener('webglcontextlost',e=>{e.preventDefault();rest()})
    screen.addEventListener('webglcontextrestored',()=>{ mesh=null })
  }

  const ribbon=buildRibbon(gl)
  if (!ribbon) return
  const {winding,sweep,tilt,fit,feed,exposure,count}=ribbon
  const hero = document.querySelector('.motion')
  animateBrand()
  let ready = false, trailer = 0, stream = 0, advance = 0
  function loadFrames() {
    const sheet = new Image()
    sheet.onload = () => {
      if (gl.isContextLost()) return
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, sheet)
      gl.generateMipmap(gl.TEXTURE_2D)
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
      ready = true
    }
    sheet.src = ribbonFrames
  }
  if (typeof ribbonFrames === 'string') loadFrames()
  else document.querySelector('#ribbon-frames')?.addEventListener('load', loadFrames, {once:true})
  const films = hero.querySelector('.films')
  let running = null
  films.addEventListener('playing', event => {
    if (!event.target.paused) running = event.target
  }, true)
  for (const type of ['pause', 'ended', 'error']) {
    films.addEventListener(type, event => {
      if (event.target === running) running = null
    }, true)
  }
  let x=-.6, y=.55, targetX=0, targetY=0, travel=0, targetTravel=0, frame, last=0
  let visible=true
  let startTime, clock = 0
  const cinema = document.querySelector('.cinema')
  cinema.addEventListener('close', wake)

  function draw(now) {
    frame = 0
    if (!visible || document.hidden || cinema.open || gl.isContextLost() || !canvas.width || !canvas.height) return
    startTime ??= now
    const intro = reduced.matches ? 0 : Math.pow(Math.max(0, 1-(now-startTime)/3600),3)
    const dt=Math.min(60,now-last)
    last=now
    const mix=1-Math.exp(-dt/155)
    x+=(targetX-x)*mix
    y+=(targetY-y)*mix
    travel+=(targetTravel-travel)*mix
    const still=reduced.matches
    const id = !still && ready && running?.closest('.film')?.dataset.film
    trailer += ((id === 'trailer' ? 1 : 0) - trailer) * mix
    stream += ((id === 'stream' ? 1 : 0) - stream) * mix
    if (!still) {
      clock += dt / 1000
      advance = (advance + dt * (.18 + .38 * (trailer + stream)) / 1000) % 5
    }
    // Keep the 3D strip closed. A damped turn settles into the original path.
    const sec = Math.min(3,(now-startTime)*.001)
    const wind = still || sec>=3 ? 0 : Math.exp(-3.75*sec)*(Math.cos(sec*3.25)+1.15*Math.sin(sec*3.25))
    gl.uniform1f(winding,wind)
    gl.uniform1f(sweep,still ? 4 : -3.4+3.8*sec)
    gl.uniform2f(exposure, still ? 0 : trailer, still ? 0 : stream)
    gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT)
    gl.uniform2f(tilt,still ? .05 : .05+x*.24+travel*.20+.135*Math.sin(clock*.86),still ? -.10 : -.10+y*.18+travel*.25+.1*Math.sin(clock*1.1))
    gl.uniform1f(feed,still ? 0 : x*.23+travel*.8-intro*.82+advance)
    gl.drawArrays(gl.TRIANGLE_STRIP,0,count)
    canvas.parentElement.classList.add('live')
    if (!still) wake()
  }
  function wake() {
    if (!frame && visible && !document.hidden) frame=requestAnimationFrame(draw)
  }
  new ResizeObserver(() => {
    const dpr=Math.min(2.5,Math.max(1.5,devicePixelRatio))
    canvas.width=Math.round(canvas.clientWidth*dpr)
    canvas.height=Math.round(canvas.clientHeight*dpr)
    gl.viewport(0,0,canvas.width,canvas.height)
    const unit=Math.min(canvas.width/3.62,canvas.height/2.32)
    gl.uniform2f(fit,2*unit/canvas.width,2*unit/canvas.height)
    wake()
  }).observe(canvas)
  new IntersectionObserver(([entry]) => { visible=entry.isIntersecting; wake() }).observe(canvas)
  hero.addEventListener('pointermove',e => {
    if (!visible || reduced.matches || e.pointerType!=='mouse') return
    targetX=e.clientX/innerWidth*2-1
    targetY=e.clientY/innerHeight*2-1
    wake()
  })
  hero.addEventListener('pointerleave',()=>{ targetX=targetY=0; wake() })
  addEventListener('scroll',()=>{ targetTravel=Math.min(1,scrollY/innerHeight); if (!reduced.matches) wake() },{passive:true})
  reduced.addEventListener('change',wake)
  document.addEventListener('visibilitychange',wake)
  canvas.addEventListener('webglcontextlost',()=>canvas.parentElement.classList.remove('live'))
})()
