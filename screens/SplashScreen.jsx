import { useNavigation } from "@react-navigation/native"
import React, { useEffect } from "react"
import { Image, StyleSheet, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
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
    <SafeAreaView style={{ flex: 1, backgroundColor: "black" }}>
    
    <View style={styles.container}>
      <Image 
        source={require("../assets/logo.png")} 
        style={styles.logo}
        resizeMode="contain"
      />
    </View>
    </SafeAreaView>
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
