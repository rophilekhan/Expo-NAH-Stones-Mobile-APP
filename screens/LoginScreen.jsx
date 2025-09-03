"use client";

import { Feather } from "@expo/vector-icons";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { useNavigation, useRoute } from "@react-navigation/native";
import { useState } from "react";
import {
  ActivityIndicator,
  Dimensions,
  KeyboardAvoidingView,
  Platform,
  Pressable,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native";
import Svg, { Path } from "react-native-svg";
import ConfirmationModal from "../components/ConfirmationModal";
import Toast from "../components/Toast";
import { useAuth } from "../context/AuthContext";

const { width: screenWidth } = Dimensions.get("window");
const HEADER_HEIGHT = 250;

const LoginScreen = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [showToast, setShowToast] = useState(false);
  const [toastMessage, setToastMessage] = useState("");
  const [toastType, setToastType] = useState("success");
  const [showModal, setShowModal] = useState(false);
  const [errors, setErrors] = useState({});
const { apiBaseUrl } = useAuth()
  const route = useRoute();
  const navigation = useNavigation();
  const { login } = useAuth();
  const { selectedStone } = useAuth()

  const validateInputs = () => {
    const newErrors = {};
    if (!email.trim()) newErrors.email = "Email/Username is required";
    if (!password.trim()) newErrors.password = "Password is required";
    else if (password.length < 3) newErrors.password = "Password must be at least 3 characters";
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleLogin = () => {
    if (!validateInputs()) {
      setToastMessage("Please enter valid user name and password");
      setToastType("error");
      setShowToast(true);
      return;
    }
    setShowModal(true);
  };

  const confirmLogin = async () => {
  setShowModal(false)
  setIsLoading(true)
  setErrors({})

  try {
    if (!apiBaseUrl) {
      console.warn("API base URL is missing.")
      return
    }

    const apiUrl = `${apiBaseUrl}/AuthenticateUser?Username=${encodeURIComponent(email)}&Password=${encodeURIComponent(password)}`
    console.log("🔗 API URL:", apiUrl)
    console.log("🪨 Selected Stone:", selectedStone)

    const response = await fetch(apiUrl, {
      method: "POST",
      headers: {
        Accept: "application/json",
        "Content-Type": "application/json",
      },
    })

    console.log("📡 Response status:", response.status)
    // console.log("📄 Response headers:", response.headers)

    let responseData
    const contentType = response.headers.get("content-type")
    if (contentType && contentType.includes("application/json")) {
      responseData = await response.json()
      console.log("✅ Parsed JSON response:", responseData)
    } else {
      responseData = await response.text()
      console.log("📄 Raw text response:", responseData)
    }

    const isSuccess =
      typeof responseData === "object"
        ? responseData.success !== false && responseData.status !== "error"
        : responseData &&
          !responseData.toLowerCase().includes("error") &&
          !responseData.toLowerCase().includes("failed")

    // console.log("🧠 Login success evaluation:", isSuccess)

    if (isSuccess) {
      const mockToken = `token-${selectedStone.toLowerCase()}-${Date.now()}`
      console.log("🔐 Mock Token:", mockToken)

      await AsyncStorage.setItem("userToken", mockToken)
      await AsyncStorage.setItem("username", selectedStone)

      login(mockToken, selectedStone)

      setToastMessage("Login successful! Welcome back.")
      setToastType("success")
      setShowToast(true)

      setTimeout(() => {
        // console.log("🧭 Navigating to MainTabs...")
        navigation.navigate("MainTabs", { username: selectedStone })
      }, 1500)
    } else {
      const errorMessage =
        typeof responseData === "object"
          ? responseData.message || responseData.error || "Invalid credentials"
          : responseData || "Login failed. Try again."
      console.error("❌ Login failed:", errorMessage)
      throw new Error(errorMessage)
    }
  } catch (error) {
    let message = "Something went wrong. Please try again."
    if (error.message.includes("Network request failed"))
      message = "Cannot reach server. Check your internet."
    else if (error.message.includes("timeout"))
      message = "Request timeout. Try again later."
    else if (error.message) message = error.message

    console.error("🚨 Error:", message)
    setToastMessage(message)
    setToastType("error")
    setShowToast(true)
  } finally {
    setIsLoading(false)
    console.log("🔚 Login process finished.")
  }
}


  const clearError = (field) => {
    if (errors[field]) {
      setErrors((prev) => {
        const newErrors = { ...prev };
        delete newErrors[field];
        return newErrors;
      });
    }
  };

  return (
    
    <KeyboardAvoidingView
      behavior={Platform.OS === "ios" ? "padding" : "height"}
      style={styles.keyboardAvoidingView}
    >
      <StatusBar barStyle="light-content" backgroundColor="#0F4761" />
      <View style={[styles.headerContainer, { height: HEADER_HEIGHT }]}>
        <Svg
          width={screenWidth}
          height={HEADER_HEIGHT}
          viewBox={`0 0 ${screenWidth} ${HEADER_HEIGHT}`}
          style={styles.svgHeader}
        >
          <Path
            fillRule="evenodd"
            clipRule="evenodd"
            d={`M0 0H${screenWidth}V${HEADER_HEIGHT * 0.78}C${screenWidth} ${HEADER_HEIGHT * 0.78} ${
              screenWidth * 0.846
            } ${HEADER_HEIGHT} ${screenWidth * 0.498} ${HEADER_HEIGHT}C${screenWidth * 0.149} ${HEADER_HEIGHT} 0 ${
              HEADER_HEIGHT * 0.78
            } 0 ${HEADER_HEIGHT * 0.78}V0Z`}
            fill="#0F4761"
          />
        </Svg>
        <View style={styles.headerTextContainer}>
          <Text style={styles.headerTitle}>Sign In</Text>
          <Text style={styles.headerSubtitle}>
            Log in to access your NAH Stones App experience
          </Text>
        </View>
      </View>

      <View style={styles.formContainer}>
        <View style={styles.inputGroup}>
          <Text style={styles.label}>Email Address / Username</Text>
          <View style={[styles.inputWrapper, errors.email && styles.inputError]}>
            <Feather name="mail" size={20} color="#424242" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Enter your email or username..."
              placeholderTextColor="#ccc"
              value={email}
              onChangeText={(text) => {
                setEmail(text);
                clearError("email");
              }}
              keyboardType="email-address"
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
            />
          </View>
          {errors.email && <Text style={styles.errorText}>{errors.email}</Text>}
        </View>

        <View style={styles.inputGroup}>
          <Text style={styles.label}>Password</Text>
          <View style={[styles.inputWrapper, errors.password && styles.inputError]}>
            <Feather name="lock" size={20} color="#424242" style={styles.inputIcon} />
            <TextInput
              style={styles.input}
              placeholder="Enter your password..."
              placeholderTextColor="#ccc"
              value={password}
              onChangeText={(text) => {
                setPassword(text);
                clearError("password");
              }}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              editable={!isLoading}
            />
            <Pressable onPress={() => setShowPassword(!showPassword)} disabled={isLoading}>
              <Feather
                name={showPassword ? "eye" : "eye-off"}
                size={20}
                color="#009BA9"
                style={styles.passwordToggle}
              />
            </Pressable>
          </View>
          {errors.password && <Text style={styles.errorText}>{errors.password}</Text>}
        </View>

        <TouchableOpacity
          style={[styles.loginButton, isLoading && styles.loginButtonDisabled]}
          onPress={handleLogin}
          disabled={isLoading}
        >
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="#fff" size="small" />
              <Text style={styles.loadingText}>Signing In...</Text>
            </View>
          ) : (
            <>
              <Text style={styles.loginButtonText}>Sign In</Text>
              <Feather name="arrow-right" size={20} color="#fff" />
            </>
          )}
        </TouchableOpacity>
      </View>

      <Toast visible={showToast} message={toastMessage} type={toastType} onHide={() => setShowToast(false)} />

      <ConfirmationModal
        visible={showModal}
        title="Confirm Login"
        message={`Are you sure you want to login with username: ${email}?`}
        confirmText="Yes, Login"
        cancelText="Cancel"
        onConfirm={confirmLogin}
        onCancel={() => setShowModal(false)}
        icon="log-in-outline"
      />
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  keyboardAvoidingView: {
    flex: 1,
    backgroundColor: "white",
  },
  headerContainer: {
    width: "100%",
    position: "relative",
  },
  svgHeader: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
  },
  headerTextContainer: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    height: "100%",
    justifyContent: "center",
    alignItems: "center",
    paddingTop: "5%",
  },
  headerTitle: {
    color: "#10A1AE",
    fontSize: screenWidth * 0.08,
    fontWeight: "bold",
    marginBottom: "3%",
  },
  headerSubtitle: {
    color: "#fff",
    fontSize: screenWidth * 0.04,
    textAlign: "center",
    paddingHorizontal: "10%",
  },
  formContainer: {
    flex: 1,
    paddingHorizontal: screenWidth * 0.05,
    paddingTop: 50,
  },
  inputGroup: {
    marginBottom: 30,
  },
  label: {
    fontSize: screenWidth * 0.04,
    marginBottom: 8,
    color: "#333",
    fontWeight: "500",
  },
  inputWrapper: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F5F7FA",
    borderRadius: 10,
    paddingHorizontal: 15,
    borderWidth: 1,
    borderColor: "transparent",
  },
  inputError: {
    borderColor: "#FF6B6B",
    backgroundColor: "#FFF5F5",
  },
  inputIcon: {
    marginRight: 10,
  },
  input: {
    flex: 1,
    height: 50,
    fontSize: screenWidth * 0.04,
    color: "#333",
  },
  passwordToggle: {
    paddingLeft: 10,
  },
  errorText: {
    color: "#FF6B6B",
    fontSize: 14,
    marginTop: 5,
    marginLeft: 5,
  },
  loginButton: {
    backgroundColor: "#009BA9",
    borderRadius: 30,
    paddingVertical: 15,
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    marginTop: 20,
    elevation: 3,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  loginButtonDisabled: {
    backgroundColor: "#B0B0B0",
    elevation: 0,
    shadowOpacity: 0,
  },
  loginButtonText: {
    color: "white",
    fontSize: screenWidth * 0.045,
    fontWeight: "600",
    marginRight: 10,
  },
  loadingContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  loadingText: {
    color: "white",
    fontSize: 16,
    marginLeft: 10,
    fontWeight: "500",
  },
});


export default LoginScreen;
