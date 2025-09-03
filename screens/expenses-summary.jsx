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
  Linking,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";
import { useAuth } from "../context/AuthContext";


const ExpensesSummary = () => {
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)))
  const [toDate, setToDate] = useState(new Date())
  const [voucherData, setVoucherData] = useState([])
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const { selectedStone } = useAuth()
  const [searchQuery, setSearchQuery] = useState("") // New search state
  
  // Dropdown states for selected IDs and Names
  const [selectedPettyCashAccount, setSelectedPettyCashAccount] = useState("")
  const [selectedPettyCashAccountName, setSelectedPettyCashAccountName] = useState("-- Select Petty Cash Account --")
  const [selectedWarehouse, setSelectedWarehouse] = useState("")
  const [selectedWarehouseName, setSelectedWarehouseName] = useState("-- Select Warehouse --")
  const { apiBaseUrl } = useAuth()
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
    // Correctly capture the subscription object for cleanup
    const dimensionsSubscription = Dimensions.addEventListener("change", updateDimensions)

    // Load initial data
    fetchVoucherData()

    // Unlock orientation when component unmounts
    return () => {
      ScreenOrientation.unlockAsync()
      // Correctly remove the event listener using the captured subscription object
      dimensionsSubscription.remove()
    }
  }, [])

  const fetchVoucherData = async () => {
    setIsLoading(true)
    try {
      const fromDateStr = formatDateForApi(fromDate)
      const toDateStr = formatDateForApi(toDate)

      const url = `${API_BASE_URL}/GetExpensesSummary?fromDate=${fromDateStr}&toDate=${toDateStr}&parentAccountCode=${selectedWarehouse || ""}&accountCode=${selectedPettyCashAccount || ""}&companyBranchID=1`

      const response = await axios.get(url)

      if (response.data && Array.isArray(response.data)) {
        setVoucherData(response.data)
      } else {
        setVoucherData([])
      }
    } catch (error) {
      console.error("Error fetching voucher data:", error)
      Alert.alert("Error", "Failed to fetch voucher data. Please try again later.")
      setVoucherData([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchVoucherData()
  }, [selectedPettyCashAccount, selectedWarehouse]) // Re-fetch when dropdowns change

  const handleSearch = () => {
    fetchVoucherData()
  }

  const formatDateForApi = (date) => {
    if (!date) return ""
    const d = new Date(date)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
  }

  const formatDateForPrint = (date) => {
    if (!date) return ""
    const d = new Date(date)
    const day = String(d.getDate()).padStart(2, "0")
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const year = d.getFullYear()
    return `${year}-${month}-${day}` // ✅ yyyy-MM-dd format
  }

  const parseDotNetDate = (dotNetDateString) => {
    if (!dotNetDateString) return ""
    const timestampMatch = /\/Date$$(\d+)(?:[+-]\d+)?$$\//.exec(dotNetDateString)
    if (!timestampMatch) return ""
    const timestamp = Number.parseInt(timestampMatch[1], 10)
    const date = new Date(timestamp)

    const day = String(date.getDate()).padStart(2, "0")
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const year = date.getFullYear()

    return `${day}/${month}/${year}`
  }

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }
  const handleToggleSidePanel = () => {
    setIsSidePanelOpen(!isSidePanelOpen)
  }

  const safeRender = (value, isNumber = false, decimals = 2) => {
    if (value === null || value === undefined) return isNumber ? "0.00" : "-"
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

  const handlePrintSummary = () => {
    const fromDateFormatted = formatDateForPrint(fromDate)
    const toDateFormatted = formatDateForPrint(toDate)
    console.log("Fetching voucher data with parameters:", {
      fromDate: fromDateFormatted,
      toDate: toDateFormatted,
      pettyCashAccountID: selectedPettyCashAccount,
      warehouseID: selectedWarehouse,
    })
    const printUrl = `http://155.133.23.125:7654/ReportViewer.aspx?Report='ExpenesesSummary'&FromDate=${fromDateFormatted}&ToDate=${toDateFormatted}&ParentAccountCode=${selectedWarehouse || ""}&AccountCode=${selectedPettyCashAccount || ""}&CompanyBranchID=1`

    console.log("Opening print summary URL:", printUrl)
    Linking.openURL(printUrl).catch((err) => {
      console.error("Failed to open print summary URL:", err)
      Alert.alert("Error", "Failed to open print summary report.")
    })
  }

  // Filtered data based on search query
  const filteredVoucherData = useMemo(() => {
    if (!searchQuery) {
      return voucherData
    }
    const lowerCaseQuery = searchQuery.toLowerCase()
    return voucherData.filter(
      (item) =>
        (item.Description && String(item.Description).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Remarks && String(item.Remarks).toLowerCase().includes(lowerCaseQuery)) ||
        (item.DebitAmount && String(item.DebitAmount).toLowerCase().includes(lowerCaseQuery)) ||
        (item.CreditAmount && String(item.CreditAmount).toLowerCase().includes(lowerCaseQuery)),
    )
  }, [voucherData, searchQuery])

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
          <Text style={styles.headerTitle}>Expense Summary</Text>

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
              <BusinessDatePicker label="From Date:" value={fromDate} onChange={setFromDate} maxDate={toDate} />
              <BusinessDatePicker label="To Date:" value={toDate} onChange={setToDate} minDate={fromDate} />

              <CustomDropdown
                label="Expenses:"
                apiEndpoint={`${API_BASE_URL}/GetExpensesChartOfAccountsWithAccountCodeNew`}
                onSelect={setSelectedPettyCashAccount}
                selectedValue={selectedPettyCashAccount}
                displayKey="Name"
                valueKey="ID"
                placeholder="Select Expenese`"
              />

              <CustomDropdown
                label="Parent Expense:"
                apiEndpoint={`${API_BASE_URL}/GetParentExpensesChartOfAccountsWithAccountCodeNew`}
                onSelect={setSelectedWarehouse}
                selectedValue={selectedWarehouse}
                displayKey="Name"
                valueKey="ID"
                placeholder="Select Parent Expense"
              />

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
            <Text style={styles.loadingText}>Loading data...</Text>
          </View>
        ) : (
          <View style={styles.tableSection}>
            <Text style={styles.totalRecordsText}>Total Records: {String(filteredVoucherData.length)}</Text>
            <ScrollView style={styles.tableContentWrapper} horizontal={false}>
              <ScrollView horizontal={true} showsHorizontalScrollIndicator={true}>
                <View style={[styles.tableContainer, { minWidth: 1050 }]}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.headerCell, { width: 50, textAlign: "center" }]}>S.No.</Text>
                    <Text style={[styles.headerCell, { width: 100 }]}>Entry Date</Text>
                    <Text style={[styles.headerCell, { width: 180 }]}>Description</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Remarks</Text>
                    <Text style={[styles.headerCell, { width: 120, textAlign: "right" }]}>Debit Amount</Text>
                    <Text style={[styles.headerCell, { width: 120, textAlign: "right" }]}>Credit Amount</Text>
                  </View>

                  {/* Removed maxHeight from this ScrollView to allow all rows to show */}
                  {filteredVoucherData.length > 0 ? (
                    filteredVoucherData.map((item, index) => (
                      // Fixed: Ensure key is always a unique string. Use index as fallback if item.ID is null/undefined.
                      <View key={item.ID != null ? String(item.ID) : String(index)} style={styles.tableRow}>
                        <Text style={[styles.cell, { width: 50, textAlign: "center" }]}>{String(index + 1)}</Text>
                        <Text style={[styles.cell, { width: 100 }]}>{parseDotNetDate(item.EDate)}</Text>
                        <Text style={[styles.cell, { width: 180 }]} numberOfLines={1}>
                          {safeRender(item.Description)}
                        </Text>
                        <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                          {safeRender(item.Remarks)}
                        </Text>
                        <Text style={[styles.cell, { width: 120, textAlign: "right" }]}>
                          {formatCurrency(item.DebitAmount)}
                        </Text>
                        <Text style={[styles.cell, { width: 120, textAlign: "right" }]}>
                          {formatCurrency(item.CreditAmount)}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <View style={styles.noDataContainer}>
                      <Ionicons name="document-text-outline" size={48} color="#ccc" />
                      <Text style={styles.noDataText}>No expense data available</Text>
                      <Text style={styles.noDataSubText}>Try adjusting your filter criteria</Text>
                    </View>
                  )}
                </View>
              </ScrollView>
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


export default ExpensesSummary
