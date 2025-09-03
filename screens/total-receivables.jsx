"use client"

import SearchInput from "@/components/search-input"; // Import SearchInput
import SideMenu from "@/components/SideMenu";
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react"; // Import useMemo
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";

const TotalReceivables = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [salesData, setSalesData] = useState([])
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const { selectedStone } = useAuth()
  const [searchQuery, setSearchQuery] = useState("") // New search state
  const { apiBaseUrl } = useAuth()

  const API_BASE_URL = apiBaseUrl

  useEffect(() => {
    const updateDimensions = () => {
      setScreenWidth(Dimensions.get("window").width)
    }

    Dimensions.addEventListener("change", updateDimensions)

    return () => {
      const dimensionsHandler = Dimensions.addEventListener("change", updateDimensions)
      dimensionsHandler.remove()
    }
  }, [])

  const safeRender = (value, isNumber = false, decimals = 2) => {
    if (value === null || value === undefined) return isNumber ? "0.00" : "N/A"
    if (isNumber) {
      const num = Number.parseFloat(String(value))
      return String(isNaN(num) ? "0.00" : num.toFixed(decimals))
    }
    return String(value)
  }

  const formatCurrency = (value, prefix = "") => {
    if (value === null || value === undefined) return `${prefix} 0.00`
    const num = Number.parseFloat(String(value))
    return String(
      isNaN(num)
        ? `${prefix} 0.00`
        : `${prefix} ${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`,
    )
  }

  const fetchSalesData = async () => {
    setIsLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/GetTotalReceivablesData`)

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${String(response.status)}`)
      }

      const data = await response.json()
      setSalesData(data)
    } catch (error) {
      console.error("Error fetching sales data:", error)
      Alert.alert("Error", "Failed to fetch sales data. Please try again later.")
      setSalesData([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSalesData()
  }, [])

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }

  // Filtered data based on search query
  const filteredSalesData = useMemo(() => {
    if (!searchQuery) {
      return salesData
    }
    const lowerCaseQuery = searchQuery.toLowerCase()
    return salesData.filter(
      (item) =>
        (item.AccountTitle && String(item.AccountTitle).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Balance && String(item.Balance).toLowerCase().includes(lowerCaseQuery)),
    )
  }, [salesData, searchQuery])

  return (
<SafeAreaView style={{ flex: 1, backgroundColor: "black" }}>

    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          {/* Menu Button - Left */}
          <TouchableOpacity style={styles.menuButton} onPress={handleToggleSideMenu}>
            <Ionicons name="menu" size={24} color="white" />
          </TouchableOpacity>

          {/* Header Title - Center */}
          <Text style={styles.headerTitle}>Total Receivables</Text>

          {/* Search Input - Right */}
          <View style={styles.searchWrapper}>
            <SearchInput placeholder="Search" value={searchQuery} onChangeText={setSearchQuery} />
          </View>
        </View>
      </View>

      <View style={styles.mainContent}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#009BA9" size="large" />
            <Text style={styles.loadingText}>Loading data...</Text>
          </View>
        ) : (
          <View style={styles.tableSection}>
            <Text style={styles.totalRecordsText}>Total Records: {String(filteredSalesData.length)}</Text>

            {/* Horizontal scroll wraps both header and body */}
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View>
                {/* Sticky Header */}
                <View style={styles.tableHeader}>
                  <Text style={[styles.headerCell, { width: 100 }]}>S.No.</Text>
                  <Text style={[styles.headerCell, { width: 300 }]}>Account Title</Text>
                  <Text style={[styles.headerCell, { width: 300 }]}>Balance</Text>
                </View>

                {/* Vertical scroll for rows only */}
                <ScrollView style={styles.tableRowsWrapper} showsVerticalScrollIndicator>
                  {filteredSalesData.length > 0 ? (
                    filteredSalesData.map((item, index) => (
                      <View key={String(item.AccountCode)} style={styles.tableRow}>
                        <Text style={[styles.cell, { width: 100 }]}>{String(index + 1)}</Text>
                        <Text style={[styles.cell, { width: 300 }]} numberOfLines={1}>
                          {safeRender(item.AccountTitle)}
                        </Text>
                        <Text style={[styles.cell, { width: 300 }]}>{formatCurrency(item.Balance)}</Text>
                      </View>
                    ))
                  ) : (
                    <View style={styles.noDataContainer}>
                      <Ionicons name="document-text-outline" size={48} color="#ccc" />
                      <Text style={styles.noDataText}>No Total Receivables data available</Text>
                      <Text style={styles.noDataSubText}>Try adjusting your filter criteria</Text>
                    </View>
                  )}
                </ScrollView>
              </View>
            </ScrollView>
          </View>
        )}
      </View>

      <SideMenu isOpen={isSideMenuOpen} onClose={handleToggleSideMenu} />
    </View>
    </SafeAreaView>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#0F4761",
    paddingTop: Platform.OS === "ios" ? 20 : 10,
    paddingBottom: 10,
    paddingHorizontal: 10, // Adjusted for consistency
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerRow: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  headerTitle: {
    flex: 1,
    fontSize: 18, // Adjusted for consistency
    fontWeight: "bold",
    color: "#fff",
    textAlign: "center",
  },
  menuButton: {
    width: 40,
    height: 40,
    borderRadius: 10,
    backgroundColor: "#009BA9",
    justifyContent: "center",
    alignItems: "center",
    elevation: 5,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
  },
  searchWrapper: {
    width: 240, // adjust as needed
    marginLeft: 10,
  },
  mainContent: {
    flex: 1,
    flexDirection: "row",
  },
  // sidePanel: { // This style is not used in this component, removed for clarity
  //   width: "22%",
  //   paddingHorizontal: 10,
  //   paddingVertical: 15,
  // },
  tableSection: {
    width: "95%",
    paddingRight: 20,
    paddingLeft: 20,
  },
  filterContainer: {
    padding: 10,
    backgroundColor: "white",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    height: "100%",
  },
  datePickerContainer: {
    marginBottom: 10,
    width: "100%",
  },
  dateLabel: {
    fontSize: 13,
    color: "#666",
    marginBottom: 5,
  },
  datePickerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#f9f9f9",
  },
  dateText: {
    fontSize: 13,
    color: "#333",
  },
  tableRowsWrapper: {
    maxHeight: 500, // or Dimensions.get("window").height * 0.6
  },

  searchButton: {
    backgroundColor: "#009BA9",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    width: "100%",
  },
  searchButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  tableContentWrapper: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "78%",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  tableContainer: {
    minWidth: 1800,
    marginTop: 10,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#0F4761",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  headerCell: {
    fontSize: 13,
    fontWeight: "bold",
    color: "white",
    paddingHorizontal: 8,
  },
  tableRow: {
    flexDirection: "row",
    backgroundColor: "white",
    paddingVertical: 12,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  cell: {
    fontSize: 13,
    color: "#333",
    paddingHorizontal: 8,
  },
  noDataContainer: {
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    borderRadius: 10,
  },
  noDataText: {
    fontSize: 16,
    color: "#666",
    marginTop: 15,
  },
  noDataSubText: {
    fontSize: 13,
    color: "#999",
    marginTop: 5,
  },
  totalRecordsText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F4761",
    marginBottom: 8,
    textAlign: "right",
    paddingRight: 10,
  },
  reportButton: {
    backgroundColor: "#009BA9",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 5,
    marginHorizontal: 2,
  },
  reportButtonText: {
    color: "white",
    fontSize: 10,
    fontWeight: "600",
  },
})

export default TotalReceivables
