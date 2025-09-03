"use client"

import AsyncStorage from "@react-native-async-storage/async-storage"
import React, { createContext, useContext, useEffect, useState } from "react"

// Define base URLs per stone
const STONE_API_BASES = {
  onyx: "https://olm.genevathread.com/MasterApi",
  china: "https://china-api.example.com",
  flourite: "https://flourite-api.example.com",
}

const AuthContext = createContext()

export const AuthProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [userToken, setUserToken] = useState(null)
  const [selectedStone, setSelectedStone] = useState(null)
  const [apiBaseUrl, setApiBaseUrl] = useState(null)

  /**
   * Login function: stores token and selected stone
   */
  const login = async (token, stone) => {
    setIsLoading(true)
    try {
      await AsyncStorage.setItem("userToken", token)
      await AsyncStorage.setItem("selectedStone", stone)
      setUserToken(token)
      setSelectedStone(stone)
      setApiBaseUrl(STONE_API_BASES[stone] || null)
    } catch (e) {
      console.error("Failed to save token", e)
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Logout function: clears all user session data
   */
  const logout = async () => {
    setIsLoading(true)
    try {
      await AsyncStorage.removeItem("userToken")
      await AsyncStorage.removeItem("selectedStone")
      setUserToken(null)
      setSelectedStone(null)
      setApiBaseUrl(null)
    } catch (e) {
      console.error("Failed to clear session", e)
    } finally {
      setIsLoading(false)
    }
  }

  /**
   * Set stone only (before login or anywhere)
   */
  const setStone = async (stoneName) => {
    try {
      await AsyncStorage.setItem("selectedStone", stoneName)
      setSelectedStone(stoneName)
      setApiBaseUrl(STONE_API_BASES[stoneName] || null)
    } catch (e) {
      console.error("Failed to set selected stone", e)
    }
  }

  /**
   * Restore session (token + stone + baseUrl)
   */
  const restoreSession = async () => {
    try {
      const token = await AsyncStorage.getItem("userToken")
      const stone = await AsyncStorage.getItem("selectedStone")

      if (token) setUserToken(token)
      if (stone) {
        setSelectedStone(stone)
        setApiBaseUrl(STONE_API_BASES[stone] || null)
      }
    } catch (e) {
      console.error("Failed to restore session", e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    restoreSession()
  }, [])

  const authContext = {
    isLoading,
    userToken,
    selectedStone,
    apiBaseUrl,
    isLoggedIn: !!userToken,
    login,
    logout,
    setStone,
  }

  return (
    <AuthContext.Provider value={authContext}>
      {children}
    </AuthContext.Provider>
  )
}

// Hook
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
