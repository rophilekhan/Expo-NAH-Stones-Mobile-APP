"use client"

import { useNavigation } from "@react-navigation/native"
import { useState } from "react"
import { Dimensions, Image, ScrollView, StatusBar, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useAuth } from "../context/AuthContext"

const { width } = Dimensions.get("window")

const stones = [
  {
    id: "onyx",
    name: "Onyx",
    description: "A powerful protection stone known for its strength-giving properties.",
    image: require("../assets/onyx.png"),
  },
  {
    id: "china",
    name: "China",
    description: "Elegant stone with unique patterns and historical significance.",
    image: require("../assets/china.png"),
  },
  {
    id: "flourite",
    name: "Flourite",
    description: "Known for its beautiful colors and clarity-enhancing properties.",
    image: require("../assets/flourite.png"),
  },
]
const OnboardingScreen = () => {
  const { setStone } = useAuth()
  const [activeIndex, setActiveIndex] = useState(0)
  const { selectedStone } = useAuth()
  const navigation = useNavigation()

const handleStoneSelect = async (stone) => {
  await setStone(stone.name)  // Save globally
  await setStone(stone.id)  // Save globally
  navigation.navigate("Login") // Now no need to pass stone via route
}

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "black" }}>
    
    <View style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F4761" />
      <View style={styles.header}>
        <Text style={styles.title}>NAH Stones</Text>
        <Text style={styles.subtitle}>Select your preferred stone</Text>
      </View>

      <ScrollView
        horizontal
        pagingEnabled
        showsHorizontalScrollIndicator={false}
        onScroll={(event) => {
          const scrollX = event.nativeEvent.contentOffset.x
          setActiveIndex(Math.round(scrollX / width))
        }}
        scrollEventThrottle={16}
      >
        {stones.map((stone, index) => (
          <View key={stone.id} style={styles.slide}>
            <View style={styles.card}>
              <Image source={stone.image} style={styles.stoneImage} resizeMode="contain" />
              <Text style={styles.stoneName}>{stone.name}</Text>
              <Text style={styles.stoneDescription}>{stone.description}</Text>
              <TouchableOpacity style={styles.selectButton} onPress={() => handleStoneSelect(stone)}>
                <Text style={styles.selectButtonText}>Select</Text>
              </TouchableOpacity>
            </View>
          </View>
        ))}
      </ScrollView>

      <View style={styles.pagination}>
        {stones.map((_, index) => (
          <View key={index} style={[styles.paginationDot, index === activeIndex ? styles.paginationDotActive : {}]} />
        ))}
      </View>
    </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#FBFAF3",
  },
  header: {
    paddingTop: 60,
    paddingBottom: 20,
    alignItems: "center",
  },
  title: {
    fontSize: 34,
    fontWeight: "bold",
    color: "#0F4761",
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 16,
    color: "#666",
  },
  slide: {
    width,
    justifyContent: "center",
    alignItems: "center",
    paddingHorizontal: 20,
  },
  card: {
    backgroundColor: "white",
    borderRadius: 20,
    padding: 20,
    width: "100%",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 5,
  },
  stoneImage: {
    width: 200,
    height: 200,
    marginBottom: 20,
  },
  stoneName: {
    fontSize: 24,
    fontWeight: "bold",
    color: "#009BA9",
    marginBottom: 10,
  },
  stoneDescription: {
    fontSize: 16,
    color: "#666",
    textAlign: "center",
    marginBottom: 30,
  },
  selectButton: {
    backgroundColor: "#009BA9",
    paddingVertical: 12,
    paddingHorizontal: 30,
    borderRadius: 30,
  },
  selectButtonText: {
    color: "white",
    fontSize: 16,
    fontWeight: "600",
  },
  pagination: {
    flexDirection: "row",
    justifyContent: "center",
    marginBottom: 40,
  },
  paginationDot: {
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: "#ccc",
    marginHorizontal: 5,
  },
  paginationDotActive: {
    backgroundColor: "#009BA9",
    width: 20,
  },
})

export default OnboardingScreen