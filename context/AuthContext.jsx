"use client"

import AsyncStorage from "@react-native-async-storage/async-storage"
import { createContext, useContext, useEffect, useState } from "react"

// Create the auth context
const AuthContext = createContext()

// Auth provider component
export const AuthProvider = ({ children }) => {
  const [isLoading, setIsLoading] = useState(true)
  const [userToken, setUserToken] = useState(null)
  const [selectedStone, setSelectedStone] = useState("Onyx")

  // Login function
  const login = async (token, stone) => {
    setIsLoading(true)
    try {
      await AsyncStorage.setItem("userToken", token)
      await AsyncStorage.setItem("selectedStone", stone)
      setUserToken(token)
      setSelectedStone(stone)
    } catch (e) {
      console.error("Failed to save token", e)
    }
    setIsLoading(false)
  }

  // Logout function
  const logout = async () => {
    setIsLoading(true)
    try {
      await AsyncStorage.removeItem("userToken")
      await AsyncStorage.removeItem("selectedStone")
      setUserToken(null)
      setSelectedStone("Onyx")
    } catch (e) {
      console.error("Failed to remove token", e)
    }
    setIsLoading(false)
  }

  // Restore token from AsyncStorage when app loads
  const restoreSession = async () => {
    try {
      const token = await AsyncStorage.getItem("userToken")
      const stone = await AsyncStorage.getItem("selectedStone")

      if (token) {
        setUserToken(token)
        setSelectedStone(stone || "Onyx")
      }
    } catch (e) {
      console.error("Failed to load token from storage", e)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    restoreSession()
  }, [])

  // Context value
  const authContext = {
    isLoading,
    userToken,
    selectedStone,
    login,
    logout,
  }

  return <AuthContext.Provider value={authContext}>{children}</AuthContext.Provider>
}

// Custom hook to use the auth context
export const useAuth = () => {
  const context = useContext(AuthContext)
  if (context === undefined) {
    throw new Error("useAuth must be used within an AuthProvider")
  }
  return context
}
