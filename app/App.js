import { registerRootComponent } from "expo"
import { NavigationContainer } from "@react-navigation/native"
import { navigationRef } from "../utils/navigationRef"

// Import your main app component
import MainApp from "./index"

function App() {
  return (
    <NavigationContainer 
      ref={navigationRef}
      onReady={() => {
        console.log("Navigation is ready")
      }}
    >
      <MainApp />
    </NavigationContainer>
  )
}

export default registerRootComponent(App)