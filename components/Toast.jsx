"use client"

import { useEffect, useRef } from "react"
import { Text, StyleSheet, Animated, Dimensions } from "react-native"
import { Ionicons } from "@expo/vector-icons"

const { width } = Dimensions.get("window")

const Toast = ({ visible, message, type = "success", onHide }) => {
  const translateYAnim = useRef(new Animated.Value(100)).current
  const opacityAnim = useRef(new Animated.Value(0)).current

  useEffect(() => {
    if (visible) {
      // Show toast
      Animated.parallel([
        Animated.timing(translateYAnim, {
          toValue: 0,
          duration: 300,
          useNativeDriver: true,
        }),
        Animated.timing(opacityAnim, {
          toValue: 1,
          duration: 300,
          useNativeDriver: true,
        }),
      ]).start()

      // Hide toast after 2 seconds
      const timer = setTimeout(() => {
        Animated.parallel([
          Animated.timing(translateYAnim, {
            toValue: 100,
            duration: 300,
            useNativeDriver: true,
          }),
          Animated.timing(opacityAnim, {
            toValue: 0,
            duration: 300,
            useNativeDriver: true,
          }),
        ]).start(() => {
          if (onHide) onHide()
        })
      }, 2000)

      return () => clearTimeout(timer)
    }
  }, [visible])

  if (!visible) return null

  return (
    <Animated.View
      style={[
        styles.container,
        {
          transform: [{ translateY: translateYAnim }],
          opacity: opacityAnim,
          backgroundColor: type === "success" ? "#009BA9" : type === "error" ? "#FF6B6B" : "#FF9800",
        },
      ]}
    >
      <Ionicons
        name={type === "success" ? "checkmark-circle" : type === "error" ? "alert-circle" : "information-circle"}
        size={24}
        color="#fff"
      />
      <Text style={styles.message}>{message}</Text>
    </Animated.View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    bottom: 20,
    left: width * 0.1,
    right: width * 0.1,
    backgroundColor: "#009BA9",
    borderRadius: 10,
    padding: 16,
    flexDirection: "row",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
    zIndex: 1000,
  },
  message: {
    color: "#fff",
    fontSize: 14,
    fontWeight: "bold",
    marginLeft: 8,
    flex: 1,
    fontFamily: "Lexend-Regular",
  },
})

export default Toast
