import { createRef } from "react"

// Create a navigation reference that can be accessed outside of React components
export const navigationRef = createRef()

// Check if navigation is ready before performing actions
const isNavigationReady = () => {
  if (navigationRef.current && navigationRef.current.isReady()) {
    return true
  }
  console.warn("Navigation is not ready yet")
  return false
}

// Function to navigate to a screen
export function navigate(name, params) {
  if (isNavigationReady()) {
    // Verify the screen exists in the navigator before attempting to navigate
    try {
      navigationRef.current.navigate(name, params)
      console.log(`Successfully navigating to: ${name}`)
    } catch (error) {
      console.error(`Error navigating to ${name}:`, error)
    }
  }
}

// Function to reset the navigation state
export function reset(index, routes) {
  if (isNavigationReady()) {
    try {
      navigationRef.current.reset({
        index,
        routes,
      })
      console.log(`Successfully reset navigation to: ${routes[index].name}`)
    } catch (error) {
      console.error(`Error resetting navigation:`, error)
    }
  }
}

// Function to go back
export function goBack() {
  if (isNavigationReady()) {
    navigationRef.current.goBack()
  }
}