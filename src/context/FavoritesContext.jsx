// Shares the logged-in customer's favorite menu item ids across every
// FavoriteButton on the page, so toggling one heart updates all of
// them without each card fetching independently.

import { createContext, useContext, useEffect, useState, useCallback } from 'react'
import { useAuth } from './AuthContext'
import { getMyFavoriteIds, addFavorite, removeFavorite } from '../services/favoriteService'

const FavoritesContext = createContext(null)

export function FavoritesProvider({ children }) {
  const { session } = useAuth()
  const [ids, setIds] = useState(new Set())

  useEffect(() => {
    if (!session) {
      setIds(new Set())
      return
    }
    getMyFavoriteIds()
      .then((list) => setIds(new Set(list)))
      .catch(() => setIds(new Set()))
  }, [session])

  const isFavorite = useCallback((itemId) => ids.has(itemId), [ids])

  const toggleFavorite = useCallback(
    async (itemId) => {
      const wasFavorite = ids.has(itemId)
      setIds((prev) => {
        const next = new Set(prev)
        wasFavorite ? next.delete(itemId) : next.add(itemId)
        return next
      })
      try {
        if (wasFavorite) await removeFavorite(itemId)
        else await addFavorite(itemId)
      } catch {
        // roll back on failure
        setIds((prev) => {
          const next = new Set(prev)
          wasFavorite ? next.add(itemId) : next.delete(itemId)
          return next
        })
      }
    },
    [ids]
  )

  return (
    <FavoritesContext.Provider value={{ isFavorite, toggleFavorite }}>{children}</FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const ctx = useContext(FavoritesContext)
  if (!ctx) throw new Error('useFavorites must be used within FavoritesProvider')
  return ctx
}
