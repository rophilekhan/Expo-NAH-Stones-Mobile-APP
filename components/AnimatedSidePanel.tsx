"use client"

import { Ionicons } from "@expo/vector-icons"
import type React from "react"
import { useEffect, useRef } from "react"
import { Animated, Dimensions, StyleSheet, TouchableOpacity, View } from "react-native"

interface AnimatedSidePanelProps {
  isOpen: boolean
  onToggle: () => void
  children: React.ReactNode
  position?: "left" | "right"
  width?: number
}

const AnimatedSidePanel: React.FC<AnimatedSidePanelProps> = ({
  isOpen,
  onToggle,
  children,
  position = "left",
  width = Dimensions.get("window").width * 0.22,
}) => {
  const slideAnim = useRef(new Animated.Value(isOpen ? 0 : -width)).current
  const opacityAnim = useRef(new Animated.Value(isOpen ? 1 : 0)).current

  useEffect(() => {
    Animated.parallel([
      Animated.timing(slideAnim, {
        toValue: isOpen ? 0 : -width,
        duration: 300,
        useNativeDriver: true,
      }),
      Animated.timing(opacityAnim, {
        toValue: isOpen ? 1 : 0,
        duration: 300,
        useNativeDriver: true,
      }),
    ]).start()
  }, [isOpen, slideAnim, opacityAnim, width])

  return (
    <>
      {/* Animated Side Panel */}
      <Animated.View
        style={[
          styles.sidePanel,
          {
            width,
            transform: [{ translateX: slideAnim }],
            opacity: opacityAnim,
            [position]: 0,
          },
        ]}
      >
        {/* Panel Header with Close/Toggle Button */}
        <View style={styles.panelHeader}>
          <TouchableOpacity style={styles.toggleButton} onPress={onToggle}>
            <Ionicons name={isOpen ? "chevron-back" : "chevron-forward"} size={20} color="#0F4761" />
          </TouchableOpacity>
        </View>

        {/* Panel Content */}
        <View style={styles.panelContent}>{children}</View>
      </Animated.View>

      {/* Floating Toggle Button (when panel is closed) */}
      {!isOpen && (
        <Animated.View
          style={[
            styles.floatingToggle,
            {
              [position]: 10,
              opacity: opacityAnim.interpolate({
                inputRange: [0, 1],
                outputRange: [1, 0],
              }),
            },
          ]}
        >
          <TouchableOpacity style={styles.floatingButton} onPress={onToggle}>
            <Ionicons name="options" size={24} color="white" />
          </TouchableOpacity>
        </Animated.View>
      )}
    </>
  )
}

const styles = StyleSheet.create({
  sidePanel: {
    position: "absolute",
    top: 0,
    bottom: 0,
    backgroundColor: "white",
    zIndex: 1000,
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  panelHeader: {
    flexDirection: "row",
    justifyContent: "flex-end",
    alignItems: "center",
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    backgroundColor: "#f8f9fa",
  },
  toggleButton: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "#e9ecef",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  panelContent: {
    flex: 1,
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  floatingToggle: {
    position: "absolute",
    top: 100,
    zIndex: 999,
  },
  floatingButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: "#009BA9",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
})

export default AnimatedSidePanel
