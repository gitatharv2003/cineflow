import { createContext, useContext } from 'react'
export const CineContext = createContext(null)
export const useCine = () => useContext(CineContext)
