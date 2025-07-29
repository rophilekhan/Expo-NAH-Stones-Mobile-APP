"use client"

import { useState } from "react"
import { View, Text, StyleSheet, TouchableOpacity, Modal, ActivityIndicator, Alert } from "react-native"
import { Ionicons } from "@expo/vector-icons"

const LogoutModal = ({ visible, onClose, onLogout }) => {
  const [isLoggingOut, setIsLoggingOut] = useState(false)

  const handleLogout = async () => {
    setIsLoggingOut(true)

    try {
      // In a real app, you would call your logout API here
      await new Promise((resolve) => setTimeout(resolve, 1000))

      // Close the modal first
      onClose()

      // Then call the onLogout callback
      setTimeout(() => {
        onLogout()
      }, 100)
    } catch (error) {
      console.error("Logout failed:", error)
      setIsLoggingOut(false)
      // Show error message to user
      Alert.alert("Logout Failed", "Please try again later.")
    }
  }

  return (
    <Modal visible={visible} transparent={true} animationType="fade" onRequestClose={onClose}>
      <View style={styles.modalOverlay}>
        <View style={styles.modalContainer}>
          {/* Logout Icon */}
          <View style={styles.iconContainer}>
            <Ionicons name="log-out-outline" size={30} color="#009BA9" />
          </View>

          {/* Confirmation Text */}
          <Text style={styles.confirmationText}>Are you sure to log out of your account?</Text>

          {/* Logout Button */}
          <TouchableOpacity style={styles.logoutButton} onPress={handleLogout} disabled={isLoggingOut}>
            {isLoggingOut ? (
              <ActivityIndicator color="#fff" size="small" />
            ) : (
              <Text style={styles.logoutButtonText}>Log Out</Text>
            )}
          </TouchableOpacity>

          {/* Cancel Button */}
          <TouchableOpacity style={styles.cancelButton} onPress={onClose} disabled={isLoggingOut}>
            <Text style={styles.cancelButtonText}>Cancel</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  )
}

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContainer: {
    width: "80%",
    backgroundColor: "white",
    borderRadius: 15,
    padding: 20,
    alignItems: "center",
  },
  iconContainer: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: "#E6F7F8",
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 20,
  },
  confirmationText: {
    fontSize: 16,
    textAlign: "center",
    marginBottom: 25,
    color: "#333",
    fontFamily: "Lexend-Regular",
  },
  logoutButton: {
    backgroundColor: "#009BA9",
    borderRadius: 25,
    paddingVertical: 12,
    paddingHorizontal: 30,
    width: "100%",
    alignItems: "center",
    marginBottom: 15,
  },
  logoutButtonText: {
    color: "white",
    fontSize: 16,
    fontFamily: "Lexend-Regular",
  },
  cancelButton: {
    paddingVertical: 10,
  },
  cancelButtonText: {
    color: "#009BA9",
    fontSize: 16,
    fontFamily: "Lexend-Regular",
  },
});

export default LogoutModal

