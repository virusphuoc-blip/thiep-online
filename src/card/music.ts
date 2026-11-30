/**
 * Nhạc nền mặc định tạo hoàn toàn bằng Web Audio API ngay trên trình duyệt:
 * giai điệu tự soạn từ vòng hợp âm cơ bản, không dùng bản ghi hay bài hát có bản quyền.
 */
export interface MusicPreset {
  id: string
  name: string
  bpm: number
  wave: OscillatorType
  /** Mỗi phần tử là 1 ô nhịp: nốt bass (MIDI) + các nốt arpeggio (MIDI). */
  bars: { bass: number; notes: number[] }[]
  gain: number
}

export const MUSIC_PRESETS: MusicPreset[] = [
  {
    id: 'hop-nhac',
    name: 'Hộp nhạc dịu dàng',
    bpm: 84,
    wave: 'triangle',
    gain: 0.09,
    bars: [
      { bass: 48, notes: [72, 76, 79, 84, 79, 76, 72, 76] },
      { bass: 43, notes: [71, 74, 79, 83, 79, 74, 71, 74] },
      { bass: 45, notes: [72, 76, 81, 84, 81, 76, 72, 76] },
      { bass: 41, notes: [69, 72, 77, 81, 77, 72, 69, 72] },
    ],
  },
  {
    id: 'piano',
    name: 'Piano nhẹ nhàng',
    bpm: 70,
    wave: 'sine',
    gain: 0.12,
    bars: [
      { bass: 45, notes: [69, 72, 76, 72, 81, 76, 72, 76] },
      { bass: 41, notes: [65, 69, 72, 69, 77, 72, 69, 72] },
      { bass: 48, notes: [67, 72, 76, 72, 79, 76, 72, 76] },
      { bass: 43, notes: [67, 71, 74, 71, 79, 74, 71, 74] },
    ],
  },
  {
    id: 'vui-tuoi',
    name: 'Vui tươi rộn ràng',
    bpm: 112,
    wave: 'square',
    gain: 0.035,
    bars: [
      { bass: 48, notes: [72, 74, 76, 79, 76, 74, 72, 79] },
      { bass: 53, notes: [77, 76, 74, 72, 74, 77, 81, 77] },
      { bass: 55, notes: [79, 77, 76, 74, 76, 79, 83, 79] },
      { bass: 48, notes: [76, 74, 72, 67, 72, 76, 79, 84] },
    ],
  },
  {
    id: 'truyen-thong',
    name: 'Ngũ cung truyền thống',
    bpm: 66,
    wave: 'triangle',
    gain: 0.1,
    bars: [
      { bass: 50, notes: [74, 77, 79, 81, 79, 77, 74, 72] },
      { bass: 45, notes: [69, 72, 74, 77, 74, 72, 69, 67] },
      { bass: 48, notes: [72, 74, 77, 79, 81, 79, 77, 74] },
      { bass: 50, notes: [74, 72, 69, 67, 69, 72, 74, 74] },
    ],
  },
]

export function getPreset(id: string): MusicPreset | null {
  return MUSIC_PRESETS.find((p) => p.id === id) || null
}

const freq = (midi: number) => 440 * Math.pow(2, (midi - 69) / 12)

export class MusicPlayer {
  private ctx: AudioContext | null = null
  private master: GainNode | null = null
  private timer: number | null = null
  private step = 0
  private nextTime = 0
  private preset: MusicPreset

  constructor(preset: MusicPreset) {
    this.preset = preset
  }

  get playing() {
    return this.timer !== null
  }

  start() {
    if (this.timer !== null) return
    const AC = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext
    if (!AC) return
    if (!this.ctx) {
      this.ctx = new AC()
      this.master = this.ctx.createGain()
      this.master.gain.value = this.preset.gain
      this.master.connect(this.ctx.destination)
    }
    void this.ctx.resume()
    this.nextTime = this.ctx.currentTime + 0.05
    this.timer = window.setInterval(() => this.schedule(), 50)
  }

  stop() {
    if (this.timer !== null) window.clearInterval(this.timer)
    this.timer = null
    void this.ctx?.suspend()
  }

  dispose() {
    this.stop()
    void this.ctx?.close()
    this.ctx = null
  }

  private note(midi: number, at: number, dur: number, vol: number, wave: OscillatorType) {
    if (!this.ctx || !this.master) return
    const o = this.ctx.createOscillator()
    const g = this.ctx.createGain()
    o.type = wave
    o.frequency.value = freq(midi)
    g.gain.setValueAtTime(0.0001, at)
    g.gain.exponentialRampToValueAtTime(vol, at + 0.015)
    g.gain.exponentialRampToValueAtTime(0.0001, at + dur)
    o.connect(g)
    g.connect(this.master)
    o.start(at)
    o.stop(at + dur + 0.05)
  }

  private schedule() {
    if (!this.ctx) return
    const eighth = 60 / this.preset.bpm / 2
    while (this.nextTime < this.ctx.currentTime + 0.25) {
      const bars = this.preset.bars
      const bar = bars[Math.floor(this.step / 8) % bars.length]
      const idx = this.step % 8
      if (idx === 0) this.note(bar.bass, this.nextTime, eighth * 7, 0.7, 'sine')
      this.note(bar.notes[idx], this.nextTime, eighth * 2.2, idx % 4 === 0 ? 0.9 : 0.6, this.preset.wave)
      this.nextTime += eighth
      this.step++
    }
  }
}
