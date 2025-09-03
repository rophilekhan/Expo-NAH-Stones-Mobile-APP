"use client"

import AnimatedSidePanel from "@/components/AnimatedSidePanel"
import BusinessDatePicker from "@/components/BusinessDatePicker"
import SideMenu from "@/components/SideMenu"
import SearchInput from "@/components/search-input"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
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
import { useAuth } from "../context/AuthContext"

const ReceiveVoucherSummary = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)))
  const [toDate, setToDate] = useState(new Date())
  const [voucherData, setVoucherData] = useState([])
  const { apiBaseUrl } = useAuth()
  const [searchQuery, setSearchQuery] = useState("")
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const { selectedStone } = useAuth()
  const [expandedRows, setExpandedRows] = useState({})
  const [subGridData, setSubGridData] = useState({})
  const [subGridLoading, setSubGridLoading] = useState({})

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

  const fetchVoucherData = async () => {
    setIsLoading(true)

    try {
      const fromDateStr = formatDateForApi(fromDate)
      const toDateStr = formatDateForApi(toDate)
if (!apiBaseUrl) return
      const url = `${apiBaseUrl}/GetReceiveVoucherSummary?FromDate=${fromDateStr}&ToDate=${toDateStr}`

      const response = await axios.get(url)

      if (response.data) {
        setVoucherData(response.data)
        // Clear any expanded rows when loading new data
        setExpandedRows({})
        setSubGridData({})
      } else {
        setVoucherData([])
      }
    } catch (error) {
      console.error("Error fetching voucher data:", error)
      Alert.alert("Error", "Failed to fetch data. Please try again later.")
      setVoucherData([])
    } finally {
      setIsLoading(false)
    }
  }

  const fetchSubGridData = async (receiveVoucherID) => {
    setSubGridLoading((prev) => ({ ...prev, [receiveVoucherID]: true }))

    try {
      if (!apiBaseUrl) return
      const url = `${apiBaseUrl}/GetReceiveTransactionDetailForGrid?ReceiveVoucherID=${receiveVoucherID}`

      const response = await axios.get(url)

      if (response.data) {
        setSubGridData((prev) => ({ ...prev, [receiveVoucherID]: response.data }))
      } else {
        setSubGridData((prev) => ({ ...prev, [receiveVoucherID]: [] }))
      }
    } catch (error) {
      console.error(`Error fetching sub-grid data for voucher ${receiveVoucherID}:`, error)
      Alert.alert("Error", "Failed to fetch transaction details. Please try again.")
      setSubGridData((prev) => ({ ...prev, [receiveVoucherID]: [] }))
    } finally {
      setSubGridLoading((prev) => ({ ...prev, [receiveVoucherID]: false }))
    }
  }

  const toggleRowExpansion = (voucherId) => {
    // If we don't have the details for this row yet, fetch them
    if (expandedRows[voucherId] !== true && !subGridData[voucherId]) {
      fetchSubGridData(voucherId)
    }

    setExpandedRows((prev) => ({
      ...prev,
      [voucherId]: !prev[voucherId],
    }))
  }

  useEffect(() => {
    fetchVoucherData()
  }, [])

  const handleSearch = () => {
    // Reset expanded rows when searching
    setExpandedRows({})
    setSubGridData({})
    setSubGridLoading({})
    fetchVoucherData()
  }

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }

  const handleToggleSidePanel = () => {
    setIsSidePanelOpen(!isSidePanelOpen)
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
    return `${day}-${month}-${year}`
  }

  // Completely rewritten formatDate function with a simpler approach
  const formatDate = (dateString) => {
    if (!dateString) return "-"

    try {
      // Handle Microsoft JSON date format: /Date(1751428800000)/
      if (typeof dateString === "string" && dateString.includes("/Date(")) {
        // Extract the number between parentheses
        const matches = dateString.match(/\d+/)
        if (!matches || !matches[0]) return "-"

        const timestamp = Number.parseInt(matches[0])
        const date = new Date(timestamp)

        // Check if date is valid
        if (isNaN(date.getTime())) return "-"

        // Format as DD-MM-YYYY
        return `${String(date.getDate()).padStart(2, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${date.getFullYear()}`
      }

      // Handle regular Date object
      const date = new Date(dateString)
      if (isNaN(date.getTime())) return "-"

      // Format as DD-MM-YYYY
      return `${String(date.getDate()).padStart(2, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${date.getFullYear()}`
    } catch (error) {
      console.error("Error formatting date:", error)
      return "-"
    }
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
  const formatCurrency = (value) => {
    if (value === null || value === undefined) return "0"
    const num = Number.parseFloat(value)
    return isNaN(num) ? "0" : num.toLocaleString()
  }

  const handlePrintSummary = () => {
    const fromDateFormatted = formatDateForPrint(fromDate)
    const toDateFormatted = formatDateForPrint(toDate)

    const printUrl = `http://155.133.23.125:7654/ReportViewer.aspx?Report=%27ReceiveVoucherSummary%27&FromDate=${fromDateFormatted}&ToDate=${toDateFormatted}`

    console.log("Opening print summary URL:", printUrl)
    Linking.openURL(printUrl).catch((err) => {
      console.error("Failed to open print summary URL:", err)
      Alert.alert("Error", "Failed to open print summary report.")
    })
  }

  // Filter voucher data based on search query
  const filteredVoucherData = useMemo(() => {
    if (!searchQuery) {
      return voucherData
    }
    const lowerCaseQuery = searchQuery.toLowerCase()
    return voucherData.filter(
      (item) =>
        (item.ReceivedFrom && String(item.ReceivedFrom).toLowerCase().includes(lowerCaseQuery)) ||
        (item.ChequeNo && String(item.ChequeNo).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Remarks && String(item.Remarks).toLowerCase().includes(lowerCaseQuery)),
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
          <Text style={styles.headerTitle}>Receive Voucher Summary</Text>

          {/* Search Input - Right */}
          <View style={styles.searchWrapper}>
            <SearchInput
              placeholder="Search by Received From, Cheque No, Remarks"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>
      </View>

      <View style={styles.mainContent}>
        {/* Animated Side Panel */}
        <AnimatedSidePanel isOpen={isSidePanelOpen} onToggle={handleToggleSidePanel} position="left">
          <ScrollView style={styles.sidePanelScroll} contentContainerStyle={styles.sidePanelScrollContent}>
            <View style={styles.filterContainer}>
              <BusinessDatePicker label="From Date:" value={fromDate} onChange={setFromDate} maxDate={toDate} />
              <BusinessDatePicker label="To Date:" value={toDate} onChange={setToDate} minDate={fromDate} />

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

        {/* Main Content Area */}
        <View style={[styles.contentArea, { marginLeft: isSidePanelOpen ? screenWidth * 0.22 : 0 }]}>
          {isLoading ? (
            <View style={styles.loadingContainer}>
              <ActivityIndicator color="#009BA9" size="large" />
              <Text style={styles.loadingText}>Loading data...</Text>
            </View>
          ) : (
            <View style={styles.tableSection}>
              <Text style={styles.totalRecordsText}>Total Records: {String(filteredVoucherData.length)}</Text>

              {/* Horizontal Scroll */}
              <ScrollView horizontal showsHorizontalScrollIndicator={true}>
                <View style={[styles.tableContainer, { minWidth: 1050 }]}>
                  {/* Sticky Header (outside vertical scroll) */}
                  <View style={styles.tableHeader}>
                    <Text style={[styles.headerCell, { width: 50 }]}>S.No.</Text>
                    <Text style={[styles.headerCell, { width: 80 }]}>Actions</Text>
                    <Text style={[styles.headerCell, { width: 100 }]}>Date</Text>
                    <Text style={[styles.headerCell, { width: 180 }]}>Received From</Text>
                    <Text style={[styles.headerCell, { width: 120 }]}>Cheque No</Text>
                    <Text style={[styles.headerCell, { width: 100 }]}>Cheque Date</Text>
                    <Text style={[styles.headerCell, { width: 100 }]}>Amount</Text>
                    <Text style={[styles.headerCell, { width: 100 }]}>Credit</Text>
                    <Text style={[styles.headerCell, { width: 100 }]}>Debit</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Remarks</Text>
                  </View>

                  {/* Vertical Scroll */}
                  <ScrollView style={styles.tableContentWrapper}>
                    {filteredVoucherData.length > 0 ? (
                      filteredVoucherData.map((item, index) => (
                        <View key={item.ReceiveVoucherMasterID}>
                          <TouchableOpacity
                            style={styles.tableRow}
                            onPress={() => toggleRowExpansion(item.ReceiveVoucherMasterID)}
                          >
                            <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>
                            <View style={[styles.cell, { width: 80 }]}>
                              <MaterialIcons
                                name={expandedRows[item.ReceiveVoucherMasterID] ? "expand-less" : "expand-more"}
                                size={24}
                                color="#009BA9"
                              />
                            </View>
                            <Text style={[styles.cell, { width: 100 }]}>{formatDate(item.EDate)}</Text>
                            <Text style={[styles.cell, { width: 180 }]} numberOfLines={1}>
                              {safeRender(item.ReceivedFrom)}
                            </Text>
                            <Text style={[styles.cell, { width: 120 }]} numberOfLines={1}>
                              {safeRender(item.ChequeNo)}
                            </Text>
                            <Text style={[styles.cell, { width: 100 }]}>
                              {item.ChequeDate ? formatDate(item.ChequeDate) : "-"}
                            </Text>
                            <Text style={[styles.cell, { width: 100 }]}>{formatCurrency(item.Amount)}</Text>
                            <Text style={[styles.cell, { width: 100 }]}>{formatCurrency(item.CreditAmount)}</Text>
                            <Text style={[styles.cell, { width: 100 }]}>{formatCurrency(item.DebitAmount)}</Text>
                            <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                              {safeRender(item.Remarks)}
                            </Text>
                          </TouchableOpacity>

                          {expandedRows[item.ReceiveVoucherMasterID] && (
                            <View style={styles.expandedSection}>
                              <View style={styles.expandedHeader}>
                                <Text style={styles.expandedHeaderTitle}>
                                  Transaction Details for {safeRender(item.ReceivedFrom)}
                                </Text>
                              </View>

                              {subGridLoading[item.ReceiveVoucherMasterID] ? (
                                <View style={styles.loadingDetailsContainer}>
                                  <ActivityIndicator color="#009BA9" size="small" />
                                  <Text style={styles.loadingText}>Loading transaction details...</Text>
                                </View>
                              ) : subGridData[item.ReceiveVoucherMasterID]?.length > 0 ? (
                                <>
                                  {/* Subgrid Header */}
                                  <View style={styles.detailsTableHeader}>
                                    <Text style={[styles.detailHeaderCell, { width: 50 }]}>S.No</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 180 }]}>Receive In</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 100 }]}>Amount</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 150 }]}>Remarks</Text>
                                  </View>

                                  {/* Subgrid Rows */}
                                  {subGridData[item.ReceiveVoucherMasterID].map((subItem, subIndex) => (
                                    <View key={subIndex} style={styles.detailsRow}>
                                      <Text style={[styles.detailCell, { width: 50 }]}>{subIndex + 1}</Text>
                                      <Text style={[styles.detailCell, { width: 180 }]} numberOfLines={1}>
                                        {safeRender(subItem.p?.AccountTitle)}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 100 }]}>
                                        {formatCurrency(subItem.pot?.Amount)}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 150 }]} numberOfLines={1}>
                                        {safeRender(subItem.pot?.Remarks)}
                                      </Text>
                                    </View>
                                  ))}
                                </>
                              ) : (
                                <View style={styles.noDetailsContainer}>
                                  <Text style={styles.noDataText}>No transaction details available</Text>
                                </View>
                              )}
                            </View>
                          )}
                        </View>
                      ))
                    ) : (
                      <View style={styles.noDataContainer}>
                        <Ionicons name="document-text-outline" size={48} color="#ccc" />
                        <Text style={styles.noDataText}>No voucher data available</Text>
                        <Text style={styles.noDataSubText}>Try adjusting your filter criteria</Text>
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
    padding: 10,
    backgroundColor: "white",
    borderRadius: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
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

export default ReceiveVoucherSummary
