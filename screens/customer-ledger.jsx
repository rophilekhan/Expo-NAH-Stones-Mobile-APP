"use client"

import AnimatedSidePanel from "@/components/AnimatedSidePanel";
import BusinessDatePicker from "@/components/BusinessDatePicker";
import CustomDropdown from "@/components/custom-dropdown";
import SearchInput from "@/components/search-input"; // Import SearchInput
import SideMenu from "@/components/SideMenu";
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
import { useAuth } from "../context/AuthContext";

const CustomerLedger = () => {
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const { selectedStone } = useAuth()
  const [ledgerData, setLedgerData] = useState([])
  const [openingBalance, setOpeningBalance] = useState(0)
  const [searchQuery, setSearchQuery] = useState("") // New search state
  const { apiBaseUrl } = useAuth()
  // Date states
  const [fromDate, setFromDate] = useState(new Date())
  const [toDate, setToDate] = useState(new Date())
  
  // Filter states
  const [selectedAccountCode, setSelectedAccountCode] = useState("")
  
  const API_BASE_URL = apiBaseUrl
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

    // Unlock orientation when component unmounts
    return () => {
      ScreenOrientation.unlockAsync()
      // Clean up dimension listener
      dimensionsHandler.remove()
    }
  }, [])

  const formatDateForApi = (date) => {
    const day = String(date.getDate()).padStart(2, "0")
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const year = date.getFullYear()
    return `${day}-${month}-${year}`
  }

  const fetchLedgerData = async () => {
    // Validate that all required fields are selected
    if (!selectedAccountCode) {
      Alert.alert("Required Field", "Please select a Customer to continue.")
      return
    }

    setIsLoading(true)

    try {
      const formattedFromDate = formatDateForApi(fromDate)
      const formattedToDate = formatDateForApi(toDate)

      const url = `${API_BASE_URL}/GetCustomersLedger?fromDate=${formattedFromDate}&toDate=${formattedToDate}&accountCode=${selectedAccountCode}&companyBranchID=1`

      console.log("Fetching customer ledger data from URL:", url)

      const response = await axios.get(url, {
        headers: {
          Accept: "application/json",
          "Content-Type": "application/json",
        },
      })

      console.log("API Response:", JSON.stringify(response.data))

      if (response.data && Array.isArray(response.data)) {
        // Find the opening balance (first entry's Balance - first entry's DebitAmount or + first entry's CreditAmount)
        let openingBal = 0
        if (response.data.length > 0) {
          const firstEntry = response.data[0]
          if (firstEntry.DebitAmount) {
            openingBal = firstEntry.Balance - firstEntry.DebitAmount
          } else if (firstEntry.CreditAmount) {
            openingBal = firstEntry.Balance + firstEntry.CreditAmount
          }
        }

        setOpeningBalance(openingBal)
        setLedgerData(response.data)
      } else {
        setLedgerData([])
        setOpeningBalance(0)
        Alert.alert("Error", "Received unexpected data format from server.")
      }
    } catch (error) {
      console.error("Error fetching ledger data:", error)

      // Provide more specific error messages based on the error type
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

      setLedgerData([])
      setOpeningBalance(0)
    } finally {
      setIsLoading(false)
    }
  }

  const handleSearch = () => {
    fetchLedgerData()
  }

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }
  const handleToggleSidePanel = () => {
    setIsSidePanelOpen(!isSidePanelOpen)
  }


  // Helper function to safely render values
  const safeRender = (value, isNumber = false, decimals = 2) => {
    if (value === null || value === undefined) return isNumber ? "0.00" : "-"
    if (isNumber) {
      const num = Number.parseFloat(value)
      return isNaN(num) ? "0.00" : num.toFixed(decimals)
    }
    return value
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

  // Filtered data based on search query
  const filteredLedgerData = useMemo(() => {
    if (!searchQuery) {
      return ledgerData
    }
    const lowerCaseQuery = searchQuery.toLowerCase()
    return ledgerData.filter(
      (item) =>
        (item.Description && String(item.Description).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Remarks && String(item.Remarks).toLowerCase().includes(lowerCaseQuery)) ||
        (item.DebitAmount && String(item.DebitAmount).toLowerCase().includes(lowerCaseQuery)) ||
        (item.CreditAmount && String(item.CreditAmount).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Balance && String(item.Balance).toLowerCase().includes(lowerCaseQuery)),
    )
  }, [ledgerData, searchQuery])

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
          <Text style={styles.headerTitle}>Customer Ledger</Text>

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
              <>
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
                    minDate={fromDate} // Ensure to date is not before from date
                    required={true}
                  />
                </View>

                <CustomDropdown
                  label="Customer:"
                  apiEndpoint={`${API_BASE_URL}/GetCustomerFromAccountCodeNew`}
                  onSelect={setSelectedAccountCode}
                  selectedValue={selectedAccountCode}
                  displayKey="Name"
                  valueKey="ID"
                  placeholder="Select Customer"
                />

                <TouchableOpacity style={styles.searchButton} onPress={handleSearch} disabled={isLoading}>
                  {isLoading ? (
                    <ActivityIndicator color="#fff" size="small" />
                  ) : (
                    <Text style={styles.searchButtonText}>Search</Text>
                  )}
                </TouchableOpacity>
              </>
            </View>
          </ScrollView>
        </AnimatedSidePanel>
         <View style={[styles.contentArea, { marginLeft: isSidePanelOpen ? screenWidth * 0.22 : 0 }]}>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#009BA9" size="large" />
            <Text style={styles.loadingText}>Loading data...</Text>
          </View>
        ) : (
          <View style={styles.tableSection}>
            <Text style={styles.totalRecordsText}>Total Records: {String(filteredLedgerData.length)}</Text>

            {/* Horizontal ScrollView wraps both header and body */}
            <ScrollView horizontal={true} showsHorizontalScrollIndicator={true}>
              <View>
                {/* Sticky Header (not inside vertical scroll) */}
                <View style={styles.tableHeader}>
                  <Text style={[styles.headerCell, { width: 50, textAlign: "center" }]}>S.No.</Text>
                  <Text style={[styles.headerCell, { width: 100 }]}>Date</Text>
                  <Text style={[styles.headerCell, { width: 150 }]}>Description</Text>
                  <Text style={[styles.headerCell, { width: 250 }]}>Remarks</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Debit Amount</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Credit Amount</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Balance</Text>
                </View>

                {/* Vertically scrollable rows */}
                <ScrollView style={styles.tableContentWrapper}>
                  <View style={styles.tableContainer}>
                    {filteredLedgerData.length > 0 ? (
                      filteredLedgerData.map((item, index) => (
                        <View key={index} style={[styles.tableRow, index % 2 === 0 ? styles.evenRow : null]}>
                          <Text style={[styles.cell, { width: 50, textAlign: "center" }]}>{String(index + 1)}</Text>
                          <Text style={[styles.cell, { width: 100 }]}>{item.TransactionDate}</Text>
                          <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                            {safeRender(item.Description)}
                          </Text>
                          <Text style={[styles.cell, { width: 250 }]} numberOfLines={1}>
                            {safeRender(item.Remarks)}
                          </Text>
                          <Text
                            style={[
                              styles.cell,
                              {
                                width: 120,
                                color: item.DebitAmount ? "#009BA9" : "#333",
                              },
                            ]}
                          >
                            {formatCurrency(item.DebitAmount)}
                          </Text>
                          <Text
                            style={[
                              styles.cell,
                              {
                                width: 120,
                                color: item.CreditAmount ? "#E74C3C" : "#333",
                              },
                            ]}
                          >
                            {formatCurrency(item.CreditAmount)}
                          </Text>
                          <Text style={[styles.cell, { width: 120, fontWeight: "bold" }]}>
                            {formatCurrency(item.Balance)}
                          </Text>
                        </View>
                      ))
                    ) : (
                      <View style={styles.noDataContainer}>
                        <Ionicons name="document-text-outline" size={48} color="#ccc" />
                        <Text style={styles.noDataText}>No ledger data available</Text>
                        <Text style={styles.noDataSubText}>Please select a customer and search</Text>
                      </View>
                    )}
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
    paddingHorizontal: 10,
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
    fontSize: 18,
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
    width: 240,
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
    backgroundColor: "white",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
    padding: 15,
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
  },
  loadingDetailsContainer: {
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  noDetailsContainer: {
    padding: 20,
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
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
  cell: {
    fontSize: 13,
    color: "#333",
    paddingHorizontal: 8,
  },
  expandedSection: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  expandedHeader: {
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    paddingBottom: 8,
    marginBottom: 10,
  },
  expandedHeaderTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#009BA9",
  },
  detailsTableHeader: {
    flexDirection: "row",
    backgroundColor: "#e6f3f5",
    paddingVertical: 6,
    paddingHorizontal: 5,
    borderRadius: 5,
  },
  detailHeaderCell: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#0F4761",
    paddingHorizontal: 5,
  },
  detailsRow: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  detailCell: {
    fontSize: 12,
    color: "#444",
    paddingHorizontal: 5,
  },
  expandedFooter: {
    marginTop: 10,
    paddingTop: 8,
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    alignItems: "flex-end",
  },
  expandedFooterText: {
    fontSize: 13,
    fontWeight: "600",
    color: "#0F4761",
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


export default CustomerLedger
