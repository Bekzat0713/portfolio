import { atlas, compose, flat } from './type'
import { fieldSize, type Frame } from './field'

const vertex = `#version 300 es
precision highp float;
layout(location=0) in vec4 cell;
layout(location=1) in vec2 line;
uniform sampler2D field;
uniform vec2 eye;
uniform float cols, travel, burst;
out vec2 uv;
out vec3 ink;
out float weight;
void main(){
  vec2 corner=vec2(gl_VertexID%2,gl_VertexID/2)-.5;
  vec2 pos=cell.xy/cols;
  float lum=texture(field,pos*vec2(1.,.8)).r;
  float seed=fract(52.982*fract(dot(cell.xy,vec2(.06711,.005837))));
  float open=smoothstep(.45,.98,travel);
  float read=smoothstep(.46,.87,travel);
  float highlighted=step(.5,cell.w);
  float comment=step(2.5,cell.w);
  float zoom=pow(cols/42.,travel);
  float depth=(lum-.5)*.05*sin(travel*3.14159)+burst*(seed-.45)*.63;
  vec2 center=vec2(.5,.625);
  vec2 delta=pos-mix(center,eye,1.-pow(1.-travel,3.));
  vec2 drift=vec2(cos(seed*82.),sin(seed*82.))*burst*.026;
  vec2 page=(delta+drift)*zoom;
  page.y*=1.+smoothstep(.16,.78,travel)*.99;
  page.x=mix(page.x,line.x*(1.+comment*.26)*zoom/cols,open*highlighted);
  page.y=mix(page.y,line.y*3.15*zoom/cols,open);
  page+=corner*vec2(1.32,2.14)*zoom/cols*(1.+comment*.26*open);
  gl_Position=vec4(page*vec2(2.,-1.6),0.,1.-depth);
  uv=(vec2(mod(cell.z,10.),floor(cell.z/10.))+.5+corner*vec2(.63,1.))/10.;
  vec3 blue=vec3(.19,.36,1.);
  vec3 bone=vec3(1.,.977,.92);
  vec3 tint=mix(blue,bone,smoothstep(.3,1.,lum));
  vec3 syntax=mix(vec3(.78,.83,.97),vec3(.36,.55,1.),step(1.5,cell.w));
  syntax=mix(syntax,bone,comment);
  ink=mix(tint*min(1.,lum*2.8)*smoothstep(.03,.19,lum),syntax*highlighted,read);
  weight=mix(1.25+lum*1.85,1.,smoothstep(.23,.7,travel));
}`
const fragment = `#version 300 es
precision highp float;
uniform sampler2D glyphs;
in vec2 uv;
in vec3 ink;
in float weight;
out vec4 color;
void main(){
  float mask=texture(glyphs,uv).a;
  float halo=max(weight-1.,0.)*.055;
  color=vec4(ink*(min(1.,mask*weight)+halo),1.);
}`

export function renderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl2', { alpha: false, antialias: false, depth: false })
  if (!gl) {
    const ctx = canvas.getContext('2d')!
    return {
      gpu: false,
      set(f: Frame) {
        flat(ctx, f.light, f.x, f.y)
      },
      draw() {},
      dispose() {},
    }
  }
  const program = gl.createProgram()!
  for (const [kind, source] of [
    [gl.VERTEX_SHADER, vertex],
    [gl.FRAGMENT_SHADER, fragment],
  ] as const) {
    const shader = gl.createShader(kind)!
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(shader)!)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(program)!)
  gl.useProgram(program)
  const loc = (name: string) => gl.getUniformLocation(program, name)
  const travel = loc('travel'),
    burst = loc('burst')
  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  for (const i of [0, 1]) {
    gl.enableVertexAttribArray(i)
    gl.vertexAttribPointer(i, i ? 2 : 4, gl.FLOAT, false, 24, i * 16)
    gl.vertexAttribDivisor(i, 1)
  }
  const glyphs = gl.createTexture()
  gl.bindTexture(gl.TEXTURE_2D, glyphs)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, atlas())
  gl.generateMipmap(gl.TEXTURE_2D)
  const field = gl.createTexture()
  gl.activeTexture(gl.TEXTURE1)
  gl.bindTexture(gl.TEXTURE_2D, field)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR)
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
  gl.uniform1i(loc('field'), 1)
  gl.clearColor(0.027, 0.035, 0.059, 1)
  gl.enable(gl.BLEND)
  gl.blendFunc(gl.ONE, gl.ONE)
  let count = 0,
    previous = ''
  return {
    gpu: true,
    set(f: Frame, cols = 232) {
      const id = [cols, f.x, f.y].join('/')
      if (previous !== id) {
        const data = compose(cols, f.x, f.y)
        count = data.length / 6
        gl.bufferData(gl.ARRAY_BUFFER, data, gl.STATIC_DRAW)
        gl.uniform2f(loc('eye'), f.x, f.y * 1.25)
        gl.uniform1f(loc('cols'), cols)
        previous = id
      }
      gl.texImage2D(
        gl.TEXTURE_2D,
        0,
        gl.R8,
        fieldSize[0],
        fieldSize[1],
        0,
        gl.RED,
        gl.UNSIGNED_BYTE,
        f.light,
      )
    },
    draw(progress = 0, spread = 0) {
      gl.viewport(0, 0, canvas.width, canvas.height)
      gl.uniform1f(travel, progress)
      gl.uniform1f(burst, spread)
      gl.clear(gl.COLOR_BUFFER_BIT)
      gl.drawArraysInstanced(gl.TRIANGLE_STRIP, 0, 4, count)
    },
    dispose() {
      gl.deleteBuffer(buffer)
      gl.deleteTexture(field)
      gl.deleteTexture(glyphs)
      gl.deleteProgram(program)
      gl.getExtension('WEBGL_lose_context')?.loseContext()
    },
  }
}
