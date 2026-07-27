import React, { useEffect, useState } from 'react'
import { ThemeContext } from './ThemeContext'

export function ThemeProvider({children}) {

    const [theme, setTheme] = useState(() => {
        try {
            const savedTheme = localStorage.getItem('theme-pos')
            return savedTheme || 'light'
            
        } catch (error) {
            console.error(error)
        }
    })
    useEffect(() => {
        localStorage.setItem('theme-pos',theme)
        document.documentElement.setAttribute('data-theme', theme)
    }, [theme])
    
    const toggleTheme = () => {
        setTheme((prevTheme)=>(prevTheme === 'light' ? 'dark' : 'light'))
    }

  return (
    <ThemeContext.Provider value={{theme,toggleTheme}}>{children}</ThemeContext.Provider>
  )
}
