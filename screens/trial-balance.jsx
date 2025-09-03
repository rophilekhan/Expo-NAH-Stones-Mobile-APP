"use client"

import AnimatedSidePanel from "@/components/AnimatedSidePanel"
import BusinessDatePicker from "@/components/BusinessDatePicker"
import SearchInput from "@/components/search-input"
import SideMenu from "@/components/SideMenu"
import { useAuth } from "@/context/AuthContext"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import * as ScreenOrientation from "expo-screen-orientation"
import { useEffect, useMemo, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"

const TrialBalance = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
   const [searchQuery, setSearchQuery] = useState("")
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const [trialBalanceData, setTrialBalanceData] = useState([])
  const [stockData, setStockData] = useState([]);
  const { apiBaseUrl } = useAuth()

  const [error, setError] = useState(null)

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
    fetchTrialBalance()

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

  const fetchTrialBalance = async () => {
    setIsLoading(true)
    setError(null)

    try {
      const formattedFromDate = formatDateForApi(fromDate)
      const formattedToDate = formatDateForApi(toDate)
if (!apiBaseUrl) return

      const url = `${apiBaseUrl}/GetTrialBalance?fromDate=${formattedFromDate}&toDate=${formattedToDate}`

      console.log("Fetching trial balance from URL:", url)

      const response = await axios.get(url, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      console.log("API Response:", JSON.stringify(response.data))

      if (Array.isArray(response.data)) {
        setTrialBalanceData(response.data)
      } else {
        setError("Received data is not in the expected format")
        setTrialBalanceData([])
      }
    } catch (error) {
      console.error("Error fetching trial balance:", error)
      setError("Failed to fetch trial balance")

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

      setTrialBalanceData([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = () => {
    fetchTrialBalance()
  }
 const formatDateForPrint = (date) => {
    if (!date) return ""
    const d = new Date(date)
    const day = String(d.getDate()).padStart(2, "0")
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const year = d.getFullYear()
    return `${day}/${month}/${year}`
  }

  const handlePrintSummary = () => {
      const fromDateFormatted = formatDateForPrint(fromDate)
      const toDateFormatted = formatDateForPrint(toDate)

      const printUrl = `http://155.133.23.125:7654/ReportViewer.aspx?Report=%27TrialBalance%27&FromDate=${fromDateFormatted}&ToDate=${toDateFormatted}`

      console.log("Opening print summary URL:", printUrl)
      Linking.openURL(printUrl).catch((err) => {
        console.error("Failed to open print summary URL:", err)
        Alert.alert("Error", "Failed to open print summary report.")
      })
    }

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }
   const handleToggleSidePanel = () => {
    setIsSidePanelOpen(!isSidePanelOpen)
  }

  // Helper function to format currency
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return "-"

    const num = Number.parseFloat(amount)
    if (isNaN(num)) return "-"

    return num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })
  }

  // Calculate totals
  const calculateTotals = () => {
    let totalDebit = 0
    let totalCredit = 0

    trialBalanceData.forEach((item) => {
      totalDebit += Number(item.DEBIT) || 0
      totalCredit += Number(item.CREDIT) || 0
    })

    return { totalDebit, totalCredit }
  }

  const { totalDebit, totalCredit } = calculateTotals()

    // Filter trial balance data based on search query
    const filteredTrialBalanceData = useMemo(() => {
      if (!searchQuery) {
        return trialBalanceData;
      }
      const lowerCaseQuery = searchQuery.toLowerCase();
      return trialBalanceData.filter(item =>
        (item.AccountCode && String(item.AccountCode).toLowerCase().includes(lowerCaseQuery)) ||
        (item.AccountTitle && String(item.AccountTitle).toLowerCase().includes(lowerCaseQuery))
      );
    }, [trialBalanceData, searchQuery]);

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
    <Text style={styles.headerTitle}>Trial Balance</Text>

    {/* Search Input - Right */}
    <View style={styles.searchWrapper}>
      <SearchInput
        placeholder="Search"
        value={searchQuery}
        onChangeText={setSearchQuery}
      />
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

            <TouchableOpacity style={styles.printSummaryButton} onPress={handlePrintSummary}>
              <Ionicons name="print" size={20} color="white" />
              <Text style={styles.printSummaryButtonText}>Print Summary</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
     </AnimatedSidePanel>
         <View style={[styles.contentArea, { marginLeft: isSidePanelOpen ? screenWidth * 0.22 : 0 }]}>

      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator color="#009BA9" size="large" />
          <Text style={styles.loadingText}>Loading trial balance...</Text>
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
  <Text style={styles.totalRecordsText}>
    Total Records: {String(filteredTrialBalanceData.length)}
  </Text>

  {/* Horizontal Scroll including header and rows */}
  <ScrollView horizontal={true} showsHorizontalScrollIndicator={true}>
    <View>
      {/* Sticky Header (Outside of vertical ScrollView) */}
      <View style={styles.tableHeader}>
        <Text style={[styles.headerCell, { width: 50 }]}>S.NO</Text>
        <Text style={[styles.headerCell, { width: 150 }]}>Account Code</Text>
        <Text style={[styles.headerCell, { width: 200 }]}>Account Title</Text>
        <Text style={[styles.headerCell, { width: 150, textAlign: "right" }]}>Debit Amount</Text>
        <Text style={[styles.headerCell, { width: 150, textAlign: "right" }]}>Credit Amount</Text>
      </View>

      {/* Vertical Scroll for rows only */}
      <ScrollView style={{ maxHeight: 500 }} showsVerticalScrollIndicator>
        {filteredTrialBalanceData.length > 0 ? (
          <>
            {filteredTrialBalanceData.map((item, index) => (
              <View key={index} style={[styles.tableRow, index % 2 === 0 ? styles.evenRow : null]}>
                <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>
                <Text style={[styles.cell, { width: 150 }]}>{item.AccountCode}</Text>
                <Text style={[styles.cell, { width: 200 }]} numberOfLines={2}>
                  {item.AccountTitle}
                </Text>
                <Text style={[styles.cell, { width: 150, textAlign: "right", color: "#009BA9" }]}>
                  {formatCurrency(item.DEBIT)}
                </Text>
                <Text style={[styles.cell, { width: 150, textAlign: "right", color: "#E74C3C" }]}>
                  {formatCurrency(item.CREDIT)}
                </Text>
              </View>
            ))}

            {/* Totals Row */}
            <View style={styles.totalRow}>
              <Text style={[styles.totalCell, { width: 50 }]}></Text>
              <Text style={[styles.totalCell, { width: 150 }]}></Text>
              <Text style={[styles.totalCell, { width: 300 }]}>Total</Text>
              <Text style={[styles.totalCell, { width: 150, textAlign: "right", color: "#009BA9" }]}>
                {formatCurrency(totalDebit)}
              </Text>
              <Text style={[styles.totalCell, { width: 150, textAlign: "right", color: "#E74C3C" }]}>
                {formatCurrency(totalCredit)}
              </Text>
            </View>
          </>
        ) : (
          <View style={styles.noDataContainer}>
            <Ionicons name="document-text-outline" size={48} color="#ccc" />
            <Text style={styles.noDataText}>No matching trial balance data available</Text>
            <Text style={styles.noDataSubText}>Try adjusting your search or date range</Text>
          </View>
        )}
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
  paddingHorizontal: 10,
  borderBottomLeftRadius: 20,
  borderBottomRightRadius: 20,
},
headerRow: {
  flexDirection: "row",
  alignItems: "center",
  justifyContent: "space-between",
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
headerTitle: {
  flex: 1,
  fontSize: 18,
  fontWeight: "bold",
  color: "#fff",
  textAlign: "center",
},
searchWrapper: {
  width: 240, // adjust as needed
  marginLeft: 10,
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
    paddingVertical: 10,
  },
  sidePanelScroll: {
    flex: 1,
  },
  sidePanelScrollContent: {
    flexGrow: 1,
  },
 tableSection: {
    flex: 1,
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
  printSummaryButton: {
    backgroundColor: "#f3aa18ff",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    width: "100%",
    flexDirection: "row",
    gap: 8,
  },
  printSummaryButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
})

export default TrialBalance
