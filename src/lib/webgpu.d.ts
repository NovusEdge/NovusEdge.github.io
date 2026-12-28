// Only what serum-host.ts and shader-plate.tsx call. TypeScript's DOM lib has no WebGPU yet, and
// @webgpu/types is here only as a transitive dependency. Delete this if it becomes a direct one.

type GPUTextureFormat = string

declare const GPUBufferUsage: { readonly UNIFORM: number; readonly COPY_DST: number }

interface GPU {
  requestAdapter(): Promise<GPUAdapter | null>
  getPreferredCanvasFormat(): GPUTextureFormat
}

interface GPUAdapter {
  requestDevice(): Promise<GPUDevice>
}

interface GPUDevice {
  readonly lost: Promise<unknown>
  readonly queue: GPUQueue
  createShaderModule(descriptor: { label?: string; code: string }): GPUShaderModule
  createRenderPipelineAsync(descriptor: {
    layout: 'auto'
    vertex: { module: GPUShaderModule; entryPoint: string }
    fragment: { module: GPUShaderModule; entryPoint: string; targets: { format: GPUTextureFormat }[] }
  }): Promise<GPURenderPipeline>
  createBuffer(descriptor: { size: number; usage: number }): GPUBuffer
  createBindGroup(descriptor: {
    layout: GPUBindGroupLayout
    entries: { binding: number; resource: { buffer: GPUBuffer } }[]
  }): GPUBindGroup
  createCommandEncoder(): GPUCommandEncoder
  pushErrorScope(filter: 'validation'): void
  popErrorScope(): Promise<GPUError | null>
}

interface GPUQueue {
  writeBuffer(buffer: GPUBuffer, offset: number, data: ArrayBuffer | ArrayBufferView): void
  submit(commands: GPUCommandBuffer[]): void
}

interface GPUShaderModule {
  getCompilationInfo(): Promise<{ messages: { type: string; message: string }[] }>
}

interface GPUBuffer {
  destroy(): void
}

interface GPURenderPipeline {
  getBindGroupLayout(index: number): GPUBindGroupLayout
}

interface GPUBindGroupLayout {
  readonly label: string
}

interface GPUBindGroup {
  readonly label: string
}

interface GPUCommandBuffer {
  readonly label: string
}

interface GPUTextureView {
  readonly label: string
}

interface GPUCommandEncoder {
  beginRenderPass(descriptor: {
    colorAttachments: {
      view: GPUTextureView
      loadOp: 'clear'
      storeOp: 'store'
      clearValue: [number, number, number, number]
    }[]
  }): GPURenderPassEncoder
  finish(): GPUCommandBuffer
}

interface GPURenderPassEncoder {
  setPipeline(pipeline: GPURenderPipeline): void
  setBindGroup(index: number, group: GPUBindGroup): void
  draw(vertexCount: number): void
  end(): void
}

interface GPUCanvasContext {
  configure(configuration: { device: GPUDevice; format: GPUTextureFormat; alphaMode: 'premultiplied' }): void
  getCurrentTexture(): { createView(): GPUTextureView }
}

interface Navigator {
  readonly gpu?: GPU
}

interface HTMLCanvasElement {
  getContext(contextId: 'webgpu'): GPUCanvasContext | null
}
