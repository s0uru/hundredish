import { useEffect, useRef, useState } from 'react'
import { createStadium } from './scenery'
import type { Place } from './scenery'

// The way of drawing with characters comes from the room of Guesscii.

/** The size of one character, in pixels of the page. The fans are small on phones, so they need finer ones. */
const cellNow = () => (innerWidth < 700 ? [2, 3] : [3, 5])
const FRAME_INTERVAL = 1000 / 40
const detailNow = () => (innerWidth < 700 ? 1.25 : 0.75)
/** From the lightest to the densest character. */
const RAMP = ' ░▒▓█'

const VERTEX = `#version 300 es
void main() { gl_Position = vec4(vec2(gl_VertexID & 1, gl_VertexID >> 1) * 4. - 1., 0, 1); }`

const FRAGMENT = `#version 300 es
precision highp float;
out vec4 result;
uniform sampler2D scene, glyphs;
uniform vec2 size, cell;
uniform float scale;

void main() {
  vec2 p = vec2(gl_FragCoord.x, size.y - gl_FragCoord.y) / scale, all = size / scale;
  vec2 at = floor(p / cell), inside = fract(p / cell);
  vec3 color = vec3(0);
  for (int i = 0; i < 4; i++) color += texture(scene, (at + vec2(i % 2, i / 2) * .5 + .25) * cell / all).rgb;
  color /= 4.;
  vec3 soft = vec3(0);
  for (int i = 0; i < 12; i++) {
    float a = float(i) * 2.4, r = sqrt(float(i) + .5) * 5.5;
    soft += texture(scene, (p + vec2(cos(a), sin(a)) * r) / all).rgb;
  }
  soft /= 12.;
  float b = max(color.r, max(color.g, color.b));
  float pick = floor(clamp(pow(b, .7) * 1.12, 0., .999) * ${RAMP.length}.);
  float ink = texture(glyphs, vec2((pick + inside.x) / ${RAMP.length}., inside.y)).r;
  result = vec4(color * (.42 + .62 * ink) + soft * soft * .3, 1.);
}`

function drawGlyphs(scale: number, cell: number[]): HTMLCanvasElement {
  const width = Math.round(cell[0] * scale)
  const height = Math.round(cell[1] * scale)
  const canvas = document.createElement('canvas')
  canvas.width = width * RAMP.length
  canvas.height = height
  const context = canvas.getContext('2d')!
  // The squares are painted by hand, because fonts blur characters this small
  ;[...RAMP].forEach((_, shade) => {
    const light = [0, 0.35, 0.6, 0.85, 1][shade]
    context.fillStyle = `rgb(${light * 150} 0 0)`
    context.fillRect(shade * width, 0, width, height)
    context.fillStyle = `rgb(${light * 255} 0 0)`
    context.fillRect(shade * width, 0, width - 1, height - 1)
  })
  return canvas
}

function createProgram(gl: WebGL2RenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, VERTEX],
    [gl.FRAGMENT_SHADER, FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(program)!)
  gl.useProgram(program)
  return program
}

/** Shows a painting as characters. Gives back null when the browser cannot do it. */
function createPrinter(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { antialias: false })
  if (!gl) return null
  const program = createProgram(gl)
  const at = (name: string) => gl.getUniformLocation(program, name)
  for (const unit of [0, 1]) {
    gl.activeTexture(gl.TEXTURE0 + unit)
    gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
    const filter = unit ? gl.NEAREST : gl.LINEAR
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  }
  gl.uniform1i(at('scene'), 0)
  gl.uniform1i(at('glyphs'), 1)
  return {
    resize(scale: number) {
      const cell = cellNow()
      gl.uniform2f(at('cell'), cell[0], cell[1])
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform2f(at('size'), canvas.width, canvas.height)
      gl.uniform1f(at('scale'), scale)
      gl.activeTexture(gl.TEXTURE1)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, drawGlyphs(scale, cell))
    },
    print(painting: HTMLCanvasElement) {
      gl.activeTexture(gl.TEXTURE0)
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, painting)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
    },
  }
}

const calm = matchMedia('(prefers-reduced-motion: reduce)')

/** The stadium behind the whole page, made of characters. */
export function Stadium() {
  const canvasRef = useRef<HTMLCanvasElement>(null)
  // Without WebGL the painting is shown as it is
  const [plain, setPlain] = useState(false)

  useEffect(() => {
    const canvas = canvasRef.current!
    const printer = plain ? null : createPrinter(canvas)
    if (!printer && !plain) {
      setPlain(true)
      return
    }
    const stadium = createStadium()
    const context = plain ? canvas.getContext('2d') : null
    let size = ''

    const draw = (seconds: number) => {
      const next = [innerWidth, innerHeight, devicePixelRatio].join()
      if (next !== size) {
        size = next
        const scale = Math.max(1, Math.min(2, devicePixelRatio))
        canvas.width = Math.round(innerWidth * scale)
        canvas.height = Math.round(innerHeight * scale)
        stadium.resize(innerWidth, innerHeight, detailNow())
        printer?.resize(scale)
      }
      const find = (name: string): Place | null => {
        const element = document.querySelector(name)
        if (!element) return null
        const { x, y, width, height } = element.getBoundingClientRect()
        return { x, y, w: width, h: height }
      }
      const board = find('.board')
      const stand = find('.stand')
      const seats = find('.seats')
      if (!board || !stand || !seats) return
      stadium.paint(seconds, { board, stand, seats }, calm.matches)
      if (printer) printer.print(stadium.canvas)
      else context?.drawImage(stadium.canvas, 0, 0, canvas.width, canvas.height)
    }

    let request = 0
    let last = -Infinity
    const loop = (now: number) => {
      request = requestAnimationFrame(loop)
      if (now - last < FRAME_INTERVAL - 2) return
      last = now
      draw(now / 1000)
    }
    request = requestAnimationFrame(loop)
    return () => cancelAnimationFrame(request)
  }, [plain])

  return <canvas key={String(plain)} ref={canvasRef} className="stadium" aria-hidden="true" />
}
