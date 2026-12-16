import { useState } from 'react'
import { Mic, MicOff, Video, VideoOff } from 'lucide-react'
import { Modal } from '../shared/ui'
import type { Booking } from './model'
export function Room({ call, close, end }: { call: Booking; close: () => void; end: () => void }) {
  const [muted, mute] = useState(false),
    [camera, video] = useState(call.video)
  return (
    <Modal label="Call preview" onClose={close}>
      <h2>{call.name}</h2>
      <div className="grid h-60 place-items-center rounded-xl bg-ink text-center text-white">
        <div>
          <b className="text-4xl">{call.name[0]}</b>
          <p className="mt-4">
            Demo call · {camera ? 'Video' : 'Voice'} · {muted ? 'Muted' : 'Mic on'}
          </p>
        </div>
      </div>
      <div className="flex justify-center gap-3">
        <button aria-label="Toggle microphone" className="secondary" onClick={() => mute(!muted)}>
          {muted ? <MicOff /> : <Mic />}
        </button>
        {call.video && (
          <button className="secondary" aria-label="Toggle camera" onClick={() => video(!camera)}>
            {camera ? <Video /> : <VideoOff />}
          </button>
        )}
        <button onClick={end} className="danger">
          End call
        </button>
      </div>
    </Modal>
  )
}
