import React, { useEffect } from "react"
import { View, Image, StyleSheet } from "react-native"
import { useNavigation } from "@react-navigation/native"
import { useAuth } from "../context/AuthContext"

const SplashScreen = () => {
  const navigation = useNavigation()
  const { userToken } = useAuth()

  useEffect(() => {
    const timer = setTimeout(() => {
      if (userToken === null) {
        navigation.reset({
          index: 0,
          routes: [{ name: "OnboardingScreen" }],
        })
      } else {
        navigation.reset({
          index: 0,
          routes: [{ name: "MainTabs" }],
        })
      }
    }, 2000)

    return () => clearTimeout(timer)
  }, [navigation, userToken])

  return (
    <View style={styles.container}>
      <Image 
        source={require("../assets/logo.png")} 
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#FBFAF3",
  },
  logo: {
    width: 200,
    height: 200,
  },
})

export default SplashScreen
