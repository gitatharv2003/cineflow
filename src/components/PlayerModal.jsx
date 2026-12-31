import { useRef, useEffect } from 'react'
import { ExternalLink } from 'lucide-react'
import { useCine } from '../context'
import { Dialog } from './Common'
let playerReady
function loadPlayer() {
  if (window.YT?.Player) return Promise.resolve(window.YT)
  if (!playerReady)
    playerReady = new Promise((resolve, reject) => {
      const script = document.createElement('script')
      script.src = 'https://www.youtube.com/iframe_api'
      script.onerror = () => {
        playerReady = null
        reject(new Error('YouTube unavailable'))
      }
      window.onYouTubeIframeAPIReady = () => resolve(window.YT)
      document.head.appendChild(script)
    })
  return playerReady
}
export default function PlayerModal({ movie, onClose }) {
  const { recordActivity } = useCine()
  const frame = useRef(null)
  const id = movie.trailerUrl?.match(/youtube\.com\/embed\/([\w-]{11})/)?.[1]
  useEffect(() => {
    if (!id) return
    let stopped = false,
      logged = false,
      player
    loadPlayer()
      .then((YT) => {
        if (stopped) return
        player = new YT.Player(frame.current, {
          events: {
            onStateChange: (event) => {
              if (event.data === 1 && !logged) {
                logged = true
                recordActivity(movie, 'trailer')
              }
            },
          },
        })
      })
      .catch(() => {})
    return () => {
      stopped = true
      player?.stopVideo?.()
    }
  }, [movie, id, recordActivity])
  return (
    <Dialog title={movie.title} onClose={onClose} variant="player">
      <div className="eyebrow">Official trailer</div>
      <div className="player-heading">
        <h2>{movie.title}</h2>
        {id && (
          <a
            className="link"
            href={'https://www.youtube.com/watch?v=' + id}
            target="_blank"
            rel="noreferrer"
          >
            Open on YouTube <ExternalLink size={14} />
          </a>
        )}
      </div>
      {id ? (
        <iframe
          ref={frame}
          title={movie.title + ' trailer'}
          src={
            'https://www.youtube.com/embed/' +
            id +
            '?enablejsapi=1&rel=0&autoplay=1&origin=' +
            encodeURIComponent(location.origin)
          }
          referrerPolicy="strict-origin-when-cross-origin"
          allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
          allowFullScreen
        />
      ) : (
        <p>Trailer unavailable</p>
      )}
    </Dialog>
  )
}
