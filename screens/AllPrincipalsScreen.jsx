import { useNavigation } from "@react-navigation/native"
import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  FlatList,
  Image,
  SafeAreaView,
  StatusBar,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"
import Icon from "react-native-vector-icons/Ionicons"
// import AsyncStorage from "@react-native-async-storage/async-storage"
import AsyncStorage from "@react-native-async-storage/async-storage"
// import { useGlobalState } from "../context/GlobalStateContext"

// Get screen dimensions
const { width: screenWidth, height: screenHeight } = Dimensions.get("window")

// Responsive helper functions
const wp = (percentage) => {
  return (percentage * screenWidth) / 100
}

const hp = (percentage) => {
  return (percentage * screenHeight) / 100
}

const responsiveFontSize = (size) => {
  const scale = screenWidth / 375 // Base width (iPhone X)
  const newSize = size * scale
  return Math.max(12, Math.min(newSize, size * 1.3)) // Min 12, max 130% of original
}

// Updated PrincipalItem component for the grid layout
const PrincipalItem = ({ principal, onPress }) => (
  <TouchableOpacity style={styles.principalItem} onPress={onPress}>
    <Image
      source={{
        uri:
          principal.logo ||
          "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png", // Updated to a valid placeholder
      }}
      style={styles.principalLogo}
      defaultSource={require("../assets/placeholder.jpg")}
    />
    <Text style={styles.principalName} numberOfLines={2}>
      {principal.name || ""}
    </Text>
  </TouchableOpacity>
)

const AllPrincipalsScreen = () => {
  const navigation = useNavigation()
  const [searchQuery, setSearchQuery] = useState("")
  const [principals, setPrincipals] = useState([])
  const [filteredPrincipals, setFilteredPrincipals] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)
  // const { globalCustomerID, globalDistributorID } = useGlobalState()

  // Fetch data from API
  useEffect(() => {
    const loadData = async () => {
      const isConnected = await isNetworkAvailable()
      if (!isConnected) {
        try {
          const cachedData = await AsyncStorage.getItem("cachedPrincipals")
          if (cachedData) {
            const parsedData = JSON.parse(cachedData)
            setPrincipals(parsedData)
            setLoading(false)
            setError("You are offline. Showing cached data.")
          } else {
            setLoading(false)
            setError("You are offline and no cached data is available.")
          }
        } catch (cacheError) {
          console.error("Error reading cached data:", cacheError)
          setLoading(false)
          setError("Error loading cached data.")
        }
      } else {
        fetchPrincipals()
      }
    }

    loadData()
  }, [])

  const fetchPrincipals = async (retryCount = 0) => {
    try {
      setLoading(true)
      setError(null)

      try {
        const cachedData = await AsyncStorage.getItem("cachedPrincipals")
        if (cachedData) {
          const parsedData = JSON.parse(cachedData)
          console.log("Using cached principals data while fetching fresh data")
          setPrincipals(parsedData)
        }
      } catch (cacheError) {
        console.error("Error reading cached data:", cacheError)
      }

      // const distributorId = globalDistributorID
      // const customerID = globalCustomerID
      const apiUrl = `https://zareyaapitest.hassoftsolutions.com/api/Principals/AllPrincipals?DistributorID=1&CustomerID=46643`
      console.log("Fetching principals from:", apiUrl)

      const controller = new AbortController()
      const timeoutId = setTimeout(() => controller.abort(), 15000)

      try {
        const response = await fetch(apiUrl, {
          method: "GET",
          signal: controller.signal,
          headers: {
            Accept: "application/json",
            "Content-Type": "application/json",
          },
        })

        clearTimeout(timeoutId)

        if (!response.ok) {
          throw new Error(`API request failed with status ${response.status}`)
        }

        const responseText = await response.text()
        console.log("API Response received, length:", responseText.length)

        let data
        try {
          data = JSON.parse(responseText)
        } catch (error) {
          console.error("Error parsing response:", error)
          throw new Error("Invalid response format")
        }

        if (!data.principal || !Array.isArray(data.principal)) {
          throw new Error("Invalid API response format")
        }

        console.log("Principals data received, count:", data.principal.length)

        const mappedData = data.principal.map((item) => ({
          id: item.principalID?.toString() || Math.random().toString(),
          name: item.principalTitle || "Unknown",
          logo: item.principalLogo || "https://upload.wikimedia.org/wikipedia/commons/8/89/Portrait_Placeholder.png",
          description: item.description || "No description available",
          lastVisited: "",
          since: item.since ,
          type: item.type ,
        }))

        console.log("Data mapped successfully")

        await AsyncStorage.setItem("cachedPrincipals", JSON.stringify(mappedData))
        await AsyncStorage.setItem("principalsCacheTimestamp", Date.now().toString())

        setPrincipals(mappedData)
        setLoading(false)
      } catch (fetchError) {
        clearTimeout(timeoutId)
        throw fetchError
      }
    } catch (error) {
      console.error("Error fetching principals:", error)

      try {
        const cachedData = await AsyncStorage.getItem("cachedPrincipals")
        if (cachedData) {
          const parsedData = JSON.parse(cachedData)
          setPrincipals(parsedData)
          setError("Using cached data. " + (error.message || "Network request failed"))
        } else {
          setError(error.message || "Network request failed")
        }
      } catch (cacheError) {
        console.error("Error reading cache:", cacheError)
        setError(error.message || "Network request failed")
      }

      if (retryCount < 3 && error.message !== "The user aborted a request.") {
        const retryDelay = Math.pow(2, retryCount) * 1000
        console.log(`Retrying in ${retryDelay}ms...`)

        setTimeout(() => {
          fetchPrincipals(retryCount + 1)
        }, retryDelay)
      } else {
        setLoading(false)
      }
    }
  }

  const isNetworkAvailable = async () => {
    try {
      const response = await fetch("https://www.google.com", {
        method: "HEAD",
        timeout: 5000,
      })
      return response.ok
    } catch (error) {
      return false
    }
  }

  useEffect(() => {
    let result = [...principals]

    if (searchQuery) {
      const query = searchQuery.toLowerCase()
      result = result.filter(
        (item) =>
          item.name.toLowerCase().includes(query) ||
          (item.description && item.description.toLowerCase().includes(query)),
      )
    }

    result.sort((a, b) => a.name.localeCompare(b.name))

    setFilteredPrincipals(result)
  }, [principals, searchQuery])

  const navigateToPrincipalDetail = (principle) => {
    navigation.navigate("PrincipleDetail", { principle })
  }

  const renderErrorView = () => (
    <View style={styles.errorContainer}>
      <Icon name="cloud-offline-outline" size={wp(12.5)} color="#ff3b30" style={{ marginBottom: hp(1.2) }} />
      <Text style={styles.errorText}>{error || ""}</Text>
      <TouchableOpacity
        style={styles.retryButton}
        onPress={async () => {
          const isConnected = await isNetworkAvailable()
          if (isConnected) {
            fetchPrincipals()
          } else {
            Alert.alert("Offline", "You are currently offline. Please check your internet connection and try again.", [
              { text: "OK" },
            ])
          }
        }}
      >
        <Text style={styles.retryButtonText}>Retry</Text>
      </TouchableOpacity>
    </View>
  )

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="light-content" backgroundColor="#0F4761" />

      {/* Header */}
      <View style={styles.header}>
        <TouchableOpacity onPress={() => navigation.goBack()} style={styles.backButton}>
          <Icon name="chevron-back" size={wp(6)} color="#333" />
        </TouchableOpacity>
        <Text style={styles.headerTitle}>All Principals</Text>
        <View style={{ width: wp(6) }} /> {/* Empty view for spacing */}
      </View>

      {/* Search Bar */}
      <View style={styles.searchContainer}>
        <Icon name="search" size={wp(5)} color="#999" style={styles.searchIcon} />
        <TextInput
          style={styles.searchInput}
          placeholder="Search Principals"
          placeholderTextColor="#666"
          value={searchQuery}
          onChangeText={setSearchQuery}
        />
      </View>

      {/* Principals List (Grid) */}
      <View style={styles.listContainer}>
        {loading ? (
          <ActivityIndicator size="large" color="#009BA9" style={styles.loader} />
        ) : error ? (
          renderErrorView()
        ) : (
          <FlatList
            data={filteredPrincipals}
            renderItem={({ item }) => (
              <PrincipalItem principal={item} onPress={() => navigateToPrincipalDetail(item)} />
            )}
            keyExtractor={(item) => item.id}
            numColumns={2} // 2-column grid
            contentContainerStyle={styles.principalsGrid}
            columnWrapperStyle={styles.row} // Style for rows in the grid
            ListEmptyComponent={
              <Text style={styles.emptyText}>No principals found. Try changing your search query.</Text>
            }
          />
        )}
      </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#fff",
  },
  header: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    paddingHorizontal: wp(2.5),
    paddingTop: hp(2.5),
    paddingBottom: hp(2),
  },
  backButton: {
    padding: wp(2),
  },
  headerTitle: {
    fontSize: responsiveFontSize(24),
    fontWeight: "bold",
    color: "#333",
  },
  searchContainer: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#f5f5f5",
    borderRadius: wp(4),
    marginHorizontal: wp(5),
    marginBottom: hp(2.2),
    paddingHorizontal: wp(4),
    height: hp(5),
  },
  searchIcon: {
    marginRight: wp(2),
  },
  searchInput: {
    flex: 1,
    height: hp(5),
    fontSize: responsiveFontSize(16),
    color: "#333",
  },
  listContainer: {
    flex: 1,
    paddingHorizontal: wp(4),
  },
  principalsGrid: {
    paddingBottom: hp(2.5),
    justifyContent: "space-between",
  },
  row: {
    justifyContent: "space-around",
    marginBottom: wp(4),
  },
  principalItem: {
    backgroundColor: "#fff",
    borderRadius: 10,
    padding: wp(2),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
    width: wp(42),
    height: wp(42),
    justifyContent: "center",
    alignItems: "center",
    marginHorizontal: wp(1.5),
  },
  principalLogo: {
    width: wp(25),
    height: wp(25),
    resizeMode: "contain",
    marginBottom: hp(1),
  },
  principalName: {
    fontSize: responsiveFontSize(14),
    fontWeight: "bold",
    color: "#333",
    textAlign: "center",
    marginTop: hp(0.5),
  },
  loader: {
    marginTop: hp(5),
  },
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    marginTop: hp(5),
  },
  errorText: {
    fontSize: responsiveFontSize(16),
    color: "#ff3b30",
    marginBottom: hp(2),
    textAlign: "center",
    paddingHorizontal: wp(5),
    lineHeight: responsiveFontSize(22),
  },
  retryButton: {
    backgroundColor: "#009BA9",
    paddingVertical: hp(1.2),
    paddingHorizontal: wp(5),
    borderRadius: wp(2),
  },
  retryButtonText: {
    color: "#fff",
    fontWeight: "bold",
    fontSize: responsiveFontSize(14),
  },
  emptyText: {
    textAlign: "center",
    marginTop: hp(5),
    color: "#666",
    fontSize: responsiveFontSize(16),
    paddingHorizontal: wp(5),
    lineHeight: responsiveFontSize(22),
  },
})

export default AllPrincipalsScreen
