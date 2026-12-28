// WebGPU host for serum shaders, ported from serum's site/src/host.ts and uniforms.ts.
// Imported during the prerender, so navigator is only touched inside functions.

export type Runtime = {
  shader: string
  size: number
  layout: { key: string; type: string; offset: number }[]
  values: Record<string, number[]>
  wgsl: string
}

export type FrameInput = {
  width: number
  height: number
  time: number
  dpr: number
  pointerX: number
  pointerY: number
  seed: number
}

export function packParams(layout: Runtime['layout'], size: number, values: Runtime['values']) {
  const buffer = new ArrayBuffer(Math.max(16, Math.ceil(size / 16) * 16))
  const view = new DataView(buffer)
  for (const { key, type, offset } of layout) {
    values[key]?.forEach((lane, i) => {
      const at = offset + i * 4
      if (type === 'u32') view.setUint32(at, lane, true)
      else if (type === 'i32') view.setInt32(at, lane, true)
      else view.setFloat32(at, lane, true)
    })
  }
  return buffer
}

export const hexToRgb = (hex: string) => [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16) / 255)

export function withColors(values: Runtime['values'], colors: Record<string, string>): Runtime['values'] {
  const overrides = Object.entries(colors).map(([key, hex]) => [key, hexToRgb(hex)])
  return { ...values, ...Object.fromEntries(overrides) }
}

let devicePromise: Promise<GPUDevice | null> | undefined
const lostDevices = new WeakSet<GPUDevice>()

async function requestDevice() {
  try {
    const adapter = await navigator.gpu?.requestAdapter()
    const device = await adapter?.requestDevice()
    if (!device) return null
    void device.lost.then(() => {
      lostDevices.add(device)
      devicePromise = undefined
    })
    return device
  } catch {
    return null
  }
}

export function getDevice() {
  devicePromise ??= requestDevice()
  return devicePromise
}

const pipelines = new WeakMap<GPUDevice, Map<string, Promise<GPURenderPipeline>>>()

async function compile(device: GPUDevice, runtime: Runtime, format: GPUTextureFormat) {
  const module = device.createShaderModule({ label: runtime.shader, code: runtime.wgsl })
  const { messages } = await module.getCompilationInfo()
  const error = messages.find((m) => m.type === 'error')
  if (error) throw new Error(error.message)
  return device.createRenderPipelineAsync({
    layout: 'auto',
    vertex: { module, entryPoint: 'shader_vs' },
    fragment: { module, entryPoint: 'shader_fs_pm', targets: [{ format }] },
  })
}

function cachedPipeline(device: GPUDevice, runtime: Runtime, format: GPUTextureFormat) {
  let byShader = pipelines.get(device)
  if (!byShader) pipelines.set(device, (byShader = new Map()))
  let pipeline = byShader.get(runtime.shader)
  if (!pipeline) byShader.set(runtime.shader, (pipeline = compile(device, runtime, format)))
  return pipeline
}

export type Mounted = Awaited<ReturnType<typeof mountShader>>

export async function mountShader(device: GPUDevice, runtime: Runtime, format: GPUTextureFormat) {
  const pipeline = await cachedPipeline(device, runtime, format)
  const usage = GPUBufferUsage.UNIFORM | GPUBufferUsage.COPY_DST
  const frameBuffer = device.createBuffer({ size: 32, usage })
  const paramsBuffer = device.createBuffer({ size: packParams([], runtime.size, {}).byteLength, usage })
  const destroy = () => {
    frameBuffer.destroy()
    paramsBuffer.destroy()
  }

  // A bad bind group does not throw; without the scope it would draw black over the still.
  device.pushErrorScope('validation')
  const bindGroup = device.createBindGroup({
    layout: pipeline.getBindGroupLayout(0),
    entries: [
      { binding: 0, resource: { buffer: frameBuffer } },
      { binding: 1, resource: { buffer: paramsBuffer } },
    ],
  })
  const invalid = await device.popErrorScope()
  if (invalid) {
    destroy()
    throw new Error(invalid.message)
  }

  return {
    setParams(params: ArrayBuffer) {
      device.queue.writeBuffer(paramsBuffer, 0, params)
    },
    draw(context: GPUCanvasContext, f: FrameInput) {
      if (lostDevices.has(device)) throw new Error('WebGPU device lost')
      const frame = new Float32Array([f.width, f.height, f.time, f.dpr, f.pointerX, f.pointerY, f.seed, 0])
      device.queue.writeBuffer(frameBuffer, 0, frame)
      const encoder = device.createCommandEncoder()
      const view = context.getCurrentTexture().createView()
      const pass = encoder.beginRenderPass({
        colorAttachments: [{ view, loadOp: 'clear', storeOp: 'store', clearValue: [0, 0, 0, 0] }],
      })
      pass.setPipeline(pipeline)
      pass.setBindGroup(0, bindGroup)
      pass.draw(3)
      pass.end()
      device.queue.submit([encoder.finish()])
    },
    destroy,
  }
}
