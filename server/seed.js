import dotenv from 'dotenv'
import mongoose from 'mongoose'
import { connectDB } from './config/db.js'
import Movie from './models/Movie.js'
import User from './models/User.js'

dotenv.config()

const movies = [
  {
    title: 'Oppenheimer',
    year: 2023,
    genre: 'Drama',
    runtime: '3h 1m',
    rating: 8.6,
    quality: '4K',
    poster: 'https://image.tmdb.org/t/p/w500/8Gxv8gSFCU0XGDykEGv7zR1n2ua.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w1280/fm6KqXpk3M2HVveHwCrBSSBaO0V.jpg',
    trailerUrl: 'https://www.youtube.com/embed/uYPbbksJxIg',
    description:
      'A tense historical drama about power, ambition, invention, and the cost of changing the world.',
  },
  {
    title: 'Barbie',
    year: 2023,
    genre: 'Comedy',
    runtime: '1h 54m',
    rating: 7.1,
    quality: 'HD',
    poster: 'https://image.tmdb.org/t/p/w500/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w500/iuFNMS8U5cb6xfzi51Dbkovj7vM.jpg',
    trailerUrl: 'https://www.youtube.com/embed/pBk4NYhWNMM',
    description:
      'A bright fantasy comedy with sharp style, playful characters, and a surprisingly thoughtful heart.',
  },
  {
    title: 'John Wick Chapter 4',
    year: 2023,
    genre: 'Action',
    runtime: '2h 49m',
    rating: 7.7,
    quality: '4K',
    poster: 'https://image.tmdb.org/t/p/w500/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w500/vZloFAK7NmvMGKE7VkF5UHaz0I.jpg',
    trailerUrl: 'https://www.youtube.com/embed/qEVUtrk8_B4',
    description:
      'A precision-built action film with stylish fights, sharp lighting, and a relentless pace.',
  },
  {
    title: 'Kingdom of the Planet of Apes',
    year: 2024,
    genre: 'Sci-Fi',
    runtime: '2h 25m',
    rating: 7.0,
    quality: 'HD',
    poster: 'https://image.tmdb.org/t/p/w500/gKkl37BQuKTanygYQG1pyYgLVgf.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w500/gKkl37BQuKTanygYQG1pyYgLVgf.jpg',
    trailerUrl: 'https://www.youtube.com/embed/XtFI7SNtVpY',
    description:
      'A sweeping sci-fi adventure about legacy, survival, and the rise of a new civilization.',
  },
  {
    title: 'Dune',
    year: 2021,
    genre: 'Sci-Fi',
    runtime: '2h 35m',
    rating: 8.0,
    quality: '4K',
    poster: 'https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w500/d5NXSklXo0qyIYkgV94XAgMIckC.jpg',
    trailerUrl: 'https://www.youtube.com/embed/n9xhJrPXop4',
    description:
      'A vast desert epic with political tension, huge scale, and a slow-burning sense of danger.',
  },
  {
    title: "Zack Snyder's Justice League",
    year: 2021,
    genre: 'Action',
    runtime: '4h 2m',
    rating: 7.9,
    quality: 'HD',
    poster: 'https://image.tmdb.org/t/p/w500/tnAuB8q5vv7Ax9UAEje5Xi4BXik.jpg',
    backdrop: 'https://image.tmdb.org/t/p/w500/tnAuB8q5vv7Ax9UAEje5Xi4BXik.jpg',
    trailerUrl: 'https://www.youtube.com/embed/vM-Bja2Gy04',
    description:
      'A maximal superhero ensemble with dramatic visuals, expanded character arcs, and heavy action.',
  },
]

async function seed() {
  await connectDB()
  await Movie.deleteMany({})
  await Movie.insertMany(movies)

  const adminEmail = 'admin@cineflow.dev'
  const existingAdmin = await User.findOne({ email: adminEmail })

  if (!existingAdmin) {
    await User.create({
      name: 'CineFlow Admin',
      email: adminEmail,
      password: 'Admin@12345',
      role: 'admin',
    })
  }

  console.log('Seed complete')
  console.log('Admin login: admin@cineflow.dev / Admin@12345')
  await mongoose.disconnect()
}

seed().catch(async (error) => {
  console.error(error)
  await mongoose.disconnect()
  process.exit(1)
})
