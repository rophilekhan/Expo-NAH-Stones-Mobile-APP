"use client"
import AnimatedSidePanel from "@/components/AnimatedSidePanel";
import BusinessDatePicker from "@/components/BusinessDatePicker";
import SideMenu from "@/components/SideMenu";
import SearchInput from "@/components/search-input"; // Import SearchInput
import { useAuth } from "@/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import * as ScreenOrientation from "expo-screen-orientation";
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

const CroSummary = () => {
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const [croData, setCroData] = useState([])
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState("") // New search state
const { apiBaseUrl } = useAuth()
  // Date states
  const [fromDate, setFromDate] = useState(() => {
    const date = new Date()
    date.setDate(date.getDate() - 30)
    return date
  })
  const [toDate, setToDate] = useState(new Date())

  // Force landscape orientation when component mounts
  useEffect(() => {
    const lockOrientation = async () => {
      try {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE)
      } catch (error) {
        console.error("Failed to lock orientation:", error)
      }
    }

    lockOrientation()

    // Listen for dimension changes
    const updateDimensions = () => {
      setScreenWidth(Dimensions.get("window").width)
    }

    const dimensionsHandler = Dimensions.addEventListener("change", updateDimensions)

    // Fetch data on component mount with default dates
    fetchCroSummary()

    // Unlock orientation when component unmounts
    return () => {
      ScreenOrientation.unlockAsync()
      // Clean up dimension listener
      dimensionsHandler.remove()
    }
  }, [])

  const formatDateForApi = (date) => {
    const year = date.getFullYear()
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const day = String(date.getDate()).padStart(2, "0")
    return `${year}-${month}-${day}`
  }

  // Function to parse date from API response format "/Date(timestamp)/"
  const parseApiDate = (dateString) => {
    if (!dateString) return "-"

    try {
      // Extract timestamp from "/Date(timestamp)/"
      const timestamp = dateString.replace("/Date(", "").replace(")/", "")
      const date = new Date(Number.parseInt(timestamp))

      // Format date as DD-MM-YYYY
      const day = String(date.getDate()).padStart(2, "0")
      const month = String(date.getMonth() + 1).padStart(2, "0")
      const year = date.getFullYear()

      return `${day}-${month}-${year}`
    } catch (error) {
      console.error("Error parsing date:", error)
      return dateString
    }
  }

  const fetchCroSummary = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const formattedFromDate = formatDateForApi(fromDate)
      const formattedToDate = formatDateForApi(toDate)
  if (!apiBaseUrl) return

      const url = `${apiBaseUrl}/GetCROEditSummary?fromDate=${formattedFromDate}&toDate=${formattedToDate}`

      console.log("Fetching CRO summary from URL:", url)

      const response = await axios.get(url, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      console.log("API Response:", JSON.stringify(response.data))

      if (Array.isArray(response.data)) {
        setCroData(response.data)
      } else {
        setError("Received data is not in the expected format")
        setCroData([])
      }
    } catch (error) {
      console.error("Error fetching CRO summary:", error)
      setError("Failed to fetch CRO summary")

      if (error.response) {
        console.error("Error response data:", error.response.data)
        console.error("Error response status:", error.response.status)
        Alert.alert(
          "Server Error",
          `Status: ${error.response.status}. ${error.response.data?.message || "Please try again later."}`,
        )
      } else if (error.request) {
        console.error("Error request:", error.request)
        Alert.alert("Network Error", "No response received from server. Please check your internet connection.")
      } else {
        Alert.alert("Error", error.message || "An unexpected error occurred. Please try again.")
      }

      setCroData([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = () => {
    fetchCroSummary()
  }

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }

    const handleToggleSidePanel = () => {
    setIsSidePanelOpen(!isSidePanelOpen)
  }
  // Helper function to format currency
  const formatCurrency = (amount, currency = "") => {
    if (amount === null || amount === undefined) return "-"

    const num = Number.parseFloat(amount)
    if (isNaN(num)) return "-"

    return `${currency}${num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  }

  // Calculate totals
  const calculateTotals = (data) => {
    let totalAmountUSD = 0
    let totalAmountPKR = 0
    let totalAgentExpense = 0
    let totalTransporterExpense = 0
    let totalCROCostPkr = 0

    data.forEach((item) => {
      totalAmountUSD += Number(item.TotalAmount) || 0
      totalAmountPKR += Number(item.TotalAmountPKR) || 0
      totalAgentExpense += Number(item.AgentExpense) || 0
      totalTransporterExpense += Number(item.TransporterExpense) || 0
      totalCROCostPkr += Number(item.TotalCROCostPkr) || 0
    })

    return {
      totalAmountUSD,
      totalAmountPKR,
      totalAgentExpense,
      totalTransporterExpense,
      totalCROCostPkr,
    }
  }

  // Filtered data based on search query
  const filteredCroData = useMemo(() => {
    if (!searchQuery) {
      return croData
    }
    const lowerCaseQuery = searchQuery.toLowerCase()
    return croData.filter(
      (item) =>
        (item.AccountTitle && String(item.AccountTitle).toLowerCase().includes(lowerCaseQuery)) ||
        (item.ContainerNumber && String(item.ContainerNumber).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Agent && String(item.Agent).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Transporter && String(item.Transporter).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Remarks && String(item.Remarks).toLowerCase().includes(lowerCaseQuery)),
    )
  }, [croData, searchQuery])

  const { totalAmountUSD, totalAmountPKR, totalAgentExpense, totalTransporterExpense, totalCROCostPkr } =
    calculateTotals(filteredCroData)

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
          <Text style={styles.headerTitle}>CRO Summary</Text>

          {/* Search Input - Right */}
          <View style={styles.searchWrapper}>
            <SearchInput placeholder="Search" value={searchQuery} onChangeText={setSearchQuery} />
          </View>
        </View>
      </View>

      <View style={styles.mainContent}>
 <AnimatedSidePanel isOpen={isSidePanelOpen} onToggle={handleToggleSidePanel} width={screenWidth * 0.22}>
          <ScrollView
            style={styles.sidePanelScroll}
            contentContainerStyle={styles.sidePanelScrollContent}
            showsVerticalScrollIndicator
          >
                        <View style={styles.filterContainer}>
              <View style={styles.datePickerContainer}>
                <BusinessDatePicker
                  label="From Date"
                  value={fromDate}
                  onChange={setFromDate}
                  placeholder="Select from date"
                  required={true}
                />
              </View>

              <View style={styles.datePickerContainer}>
                <BusinessDatePicker
                  label="To Date"
                  value={toDate}
                  onChange={setToDate}
                  placeholder="Select to date"
                  minDate={fromDate}
                  required={true}
                />
              </View>

              <TouchableOpacity style={styles.searchButton} onPress={handleSearch} disabled={isLoading}>
                {isLoading ? (
                  <ActivityIndicator color="#fff" size="small" />
                ) : (
                  <Text style={styles.searchButtonText}>Search</Text>
                )}
              </TouchableOpacity>
            </View>
          </ScrollView>
        </AnimatedSidePanel>

       
               <View style={[styles.contentArea, { marginLeft: isSidePanelOpen ? screenWidth * 0.22 : 0 }]}>
                 {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#009BA9" size="large" />
            <Text style={styles.loadingText}>Loading CRO summary...</Text>
          </View>
        ) : error ? (
          <View style={styles.errorContainer}>
            <Ionicons name="alert-circle-outline" size={48} color="#E74C3C" />
            <Text style={styles.errorText}>{error}</Text>
            <TouchableOpacity style={styles.retryButton} onPress={handleSearch}>
              <Text style={styles.retryButtonText}>Retry</Text>
            </TouchableOpacity>
          </View>
        ) : (
          <View style={styles.tableSection}>
            {filteredCroData.length > 0 && (
              <Text style={styles.totalRecordsText}>Total Records: {filteredCroData.length}</Text>
            )}
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View>
                {/* Sticky header - should NOT scroll vertically */}
                <View style={[styles.tableRow, styles.stickyHeader]}>
                  <Text style={[styles.headerCell, { width: 50 }]}>S.No</Text>
                  <Text style={[styles.headerCell, { width: 100 }]}>Date</Text>
                  <Text style={[styles.headerCell, { width: 150 }]}>Company Shipping</Text>
                  <Text style={[styles.headerCell, { width: 150 }]}>CR No</Text>
                  <Text style={[styles.headerCell, { width: 100, textAlign: "right" }]}>Exchange Rate</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Agent</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Transporter</Text>
                  <Text style={[styles.headerCell, { width: 120, textAlign: "right" }]}>CRO Amount $</Text>
                  <Text style={[styles.headerCell, { width: 120, textAlign: "right" }]}>CRO Amount PKR</Text>
                  <Text style={[styles.headerCell, { width: 120, textAlign: "right" }]}>Agent Expense</Text>
                  <Text style={[styles.headerCell, { width: 120, textAlign: "right" }]}>Transporter Expense</Text>
                  <Text style={[styles.headerCell, { width: 150, textAlign: "right" }]}>Total CRO Expense PKR</Text>
                  <Text style={[styles.headerCell, { width: 150 }]}>Remarks</Text>
                </View>

                {/* Vertically scrollable data */}
                <ScrollView style={{ maxHeight: 400 }}>
                  {filteredCroData.length > 0 ? (
                    filteredCroData.map((item, index) => (
                      <View key={index} style={[styles.tableRow, index % 2 === 0 ? styles.evenRow : null]}>
                        <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>
                        <Text style={[styles.cell, { width: 100 }]}>{parseApiDate(item.EDate)}</Text>
                        <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                          {item.AccountTitle || "-"}
                        </Text>
                        <Text style={[styles.cell, { width: 150 }]}>{item.ContainerNumber || "-"}</Text>
                        <Text style={[styles.cell, { width: 100, textAlign: "right" }]}>
                          {formatCurrency(item.ExchangeRate, "")}
                        </Text>
                        <Text style={[styles.cell, { width: 120 }]}>{item.Agent || "-"}</Text>
                        <Text style={[styles.cell, { width: 120 }]}>{item.Transporter || "-"}</Text>
                        <Text style={[styles.cell, { width: 120, textAlign: "right" }]}>
                          {formatCurrency(item.TotalAmount, "$")}
                        </Text>
                        <Text style={[styles.cell, { width: 120, textAlign: "right" }]}>
                          {formatCurrency(item.TotalAmountPKR, "Rs. ")}
                        </Text>
                        <Text style={[styles.cell, { width: 120, textAlign: "right" }]}>
                          {formatCurrency(item.AgentExpense, "Rs. ")}
                        </Text>
                        <Text style={[styles.cell, { width: 120, textAlign: "right" }]}>
                          {formatCurrency(item.TransporterExpense, "Rs. ")}
                        </Text>
                        <Text style={[styles.cell, { width: 150, textAlign: "right", fontWeight: "500" }]}>
                          {formatCurrency(item.TotalCROCostPkr, "Rs. ")}
                        </Text>
                        <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                          {item.Remarks || "-"}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <View style={styles.noDataContainer}>
                      <Ionicons name="document-text-outline" size={48} color="#ccc" />
                      <Text style={styles.noDataText}>No CRO import data available</Text>
                      <Text style={styles.noDataSubText}>Try adjusting the date range</Text>
                    </View>
                  )}

                  {/* Total row */}
                  <View style={styles.totalRow}>
                    <Text style={[styles.totalCell, { width: 50 }]}></Text>
                    <Text style={[styles.totalCell, { width: 100 }]}>Total</Text>
                    <Text style={[styles.totalCell, { width: 150 }]}></Text>
                    <Text style={[styles.totalCell, { width: 150 }]}></Text>
                    <Text style={[styles.totalCell, { width: 100 }]}></Text>
                    <Text style={[styles.totalCell, { width: 120 }]}></Text>
                    <Text style={[styles.totalCell, { width: 120 }]}></Text>
                    <Text style={[styles.totalCell, { width: 120, textAlign: "right" }]}>
                      {formatCurrency(totalAmountUSD, "$")}
                    </Text>
                    <Text style={[styles.totalCell, { width: 120, textAlign: "right" }]}>
                      {formatCurrency(totalAmountPKR, "Rs. ")}
                    </Text>
                    <Text style={[styles.totalCell, { width: 120, textAlign: "right" }]}>
                      {formatCurrency(totalAgentExpense, "Rs. ")}
                    </Text>
                    <Text style={[styles.totalCell, { width: 120, textAlign: "right" }]}>
                      {formatCurrency(totalTransporterExpense, "Rs. ")}
                    </Text>
                    <Text style={[styles.totalCell, { width: 150, textAlign: "right", color: "#0F4761" }]}>
                      {formatCurrency(totalCROCostPkr, "Rs. ")}
                    </Text>
                    <Text style={[styles.totalCell, { width: 150 }]}></Text>
                  </View>
                </ScrollView>
              </View>
            </ScrollView>
          </View>
        )}
      </View>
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
  stickyHeader: {
    backgroundColor: "#0F4761",
    flexDirection: "row",
    paddingVertical: 5,
    paddingHorizontal: 5,
    zIndex: 1, // keep it above rows
    borderRadius: 10,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  mainContent: {
  flex: 1,
  flexDirection: 'row',
  position: 'relative', // Ensures proper stacking context
  zIndex: 1, // Keeps this layer above the side panel only if needed
},
  contentArea: {
    flex: 1,
    paddingHorizontal: 10,
    // paddingVertical: 8,
  },
  sidePanelScroll: {
    flex: 1,
  },
  sidePanelScrollContent: {
    flexGrow: 1,
  },
  tableSection: {
    width: "100%",
    paddingRight: 10,
    marginBottom: 50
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
  },
  datePickerContainer: {
    marginBottom: 10,
    width: "100%",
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
    marginBottom: 10,
  },
  searchButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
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
  errorContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: "78%",
  },
  errorText: {
    marginTop: 10,
    fontSize: 16,
    color: "#E74C3C",
    textAlign: "center",
    maxWidth: "80%",
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: "#009BA9",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
  tableContentWrapper: {
    flex: 1,
  },
  tableContainer: {
    minWidth: "100%",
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
  evenRow: {
    backgroundColor: "rgba(0,0,0,0.02)",
  },
  cell: {
    fontSize: 13,
    color: "#333",
    paddingHorizontal: 8,
  },
  totalRow: {
    flexDirection: "row",
    backgroundColor: "#f0f8ff",
    paddingVertical: 14,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#ddd",
  },
  totalCell: {
    fontSize: 14,
    fontWeight: "bold",
    color: "#333",
    paddingHorizontal: 8,
  },
  noDataContainer: {
    padding: 30,
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    borderRadius: 10,
    minHeight: 200,
    width: "100%",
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
})

export default CroSummary
