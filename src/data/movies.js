import apesPoster from '../assets/cinema/apes.jpg'
import barbiePoster from '../assets/cinema/barbie.jpg'
import cinemaBg from '../assets/cinema/cinema-bg.jpg'
import dunePoster from '../assets/cinema/dune.jpg'
import johnWickPoster from '../assets/cinema/john-wick.jpg'
import justicePoster from '../assets/cinema/justice.jpg'
import oppenheimerPoster from '../assets/cinema/oppenheimer.jpg'
import oppenheimerBackdrop from '../assets/cinema/oppenheimer-backdrop.jpg'

const demoVideo = '/videos/cinema-demo.mp4'

export const appBackground = cinemaBg

export const movies = [
  {
    id: 1,
    title: 'Oppenheimer',
    year: 2023,
    genre: 'Drama',
    runtime: '3h 1m',
    rating: 8.6,
    quality: '4K',
    poster: oppenheimerPoster,
    backdrop: oppenheimerBackdrop,
    video: demoVideo,
    description:
      'A tense historical drama about power, ambition, invention, and the cost of changing the world.',
  },
  {
    id: 2,
    title: 'Barbie',
    year: 2023,
    genre: 'Comedy',
    runtime: '1h 54m',
    rating: 7.1,
    quality: 'HD',
    poster: barbiePoster,
    backdrop: barbiePoster,
    video: demoVideo,
    description:
      'A bright fantasy comedy with sharp style, playful characters, and a surprisingly thoughtful heart.',
  },
  {
    id: 3,
    title: 'John Wick Chapter 4',
    year: 2023,
    genre: 'Action',
    runtime: '2h 49m',
    rating: 7.7,
    quality: '4K',
    poster: johnWickPoster,
    backdrop: johnWickPoster,
    video: demoVideo,
    description:
      'A precision-built action film with stylish fights, sharp lighting, and a relentless pace.',
  },
  {
    id: 4,
    title: 'Kingdom of the Planet of Apes',
    year: 2024,
    genre: 'Sci-Fi',
    runtime: '2h 25m',
    rating: 7.0,
    quality: 'HD',
    poster: apesPoster,
    backdrop: apesPoster,
    video: demoVideo,
    description:
      'A sweeping sci-fi adventure about legacy, survival, and the rise of a new civilization.',
  },
  {
    id: 5,
    title: 'Dune',
    year: 2021,
    genre: 'Sci-Fi',
    runtime: '2h 35m',
    rating: 8.0,
    quality: '4K',
    poster: dunePoster,
    backdrop: dunePoster,
    video: demoVideo,
    description:
      'A vast desert epic with political tension, huge scale, and a slow-burning sense of danger.',
  },
  {
    id: 6,
    title: "Zack Snyder's Justice League",
    year: 2021,
    genre: 'Action',
    runtime: '4h 2m',
    rating: 7.9,
    quality: 'HD',
    poster: justicePoster,
    backdrop: justicePoster,
    video: demoVideo,
    description:
      'A maximal superhero ensemble with dramatic visuals, expanded character arcs, and heavy action.',
  },
]
