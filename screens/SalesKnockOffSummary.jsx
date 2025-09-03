"use client"

import AnimatedSidePanel from "@/components/AnimatedSidePanel"
import BusinessDatePicker from "@/components/BusinessDatePicker"
import SearchInput from "@/components/search-input"
import SideMenu from "@/components/SideMenu"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import * as ScreenOrientation from "expo-screen-orientation"
import { useEffect, useMemo, useState } from "react"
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
} from "react-native"
import { SafeAreaView } from "react-native-safe-area-context"
import { useAuth } from "../context/AuthContext"

const SalesKnockOffSummary = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)))
  const [toDate, setToDate] = useState(new Date())
  const [knockOffData, setKnockOffData] = useState([])
  const [expandedRows, setExpandedRows] = useState({})
  const [detailData, setDetailData] = useState({})
  const [detailLoading, setDetailLoading] = useState({})
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const [searchQuery, setSearchQuery] = useState("")
  const { selectedStone } = useAuth()
const { apiBaseUrl } = useAuth()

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
      dimensionsHandler.remove()
    }
  }, [])

  const formatAPIDate = (dateString) => {
    if (!dateString) return ""

    // Extract the timestamp value from the "/Date(timestamp)/" format
    const matches = dateString.match(/\d+/)
    if (!matches || !matches[0]) return ""

    const timestamp = Number.parseInt(matches[0])

    // Create a new Date object using the timestamp
    const date = new Date(timestamp)

    // Format the date as YYYY-MM-DD
    return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")}`
  }

  const fetchKnockOffData = async () => {
    setIsLoading(true)
    try {
      const fromDateFormatted = formatDate(fromDate)
      const toDateFormatted = formatDate(toDate)
        if (!apiBaseUrl) return
      const url = `${apiBaseUrl}/GetSalesKnockOffVoucherSummary?FromDate=${fromDateFormatted}&ToDate=${toDateFormatted}`

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error("Network response was not ok")
      }

      const data = await response.json()
      setKnockOffData(data)
    } catch (error) {
      console.error("Error fetching sales knock off data:", error)
      Alert.alert("Error", "Failed to fetch data. Please try again later.")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchDetailData = async (salesKnockOffMasterID) => {
    try {
        if (!apiBaseUrl) return
      // Set loading state for this specific ID
      setDetailLoading((prev) => ({
        ...prev,
        [salesKnockOffMasterID]: true,
      }))

      const url = `${apiBaseUrl}/GetSalesKnockOffTransactionDetailForGrid?SalesKnockOffMasterID=${salesKnockOffMasterID}`

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error("Network response was not ok")
      }

      const data = await response.json()
      console.log("Detail data received:", data)

      // Check if data is an array and use it directly, otherwise handle it as a single object
      if (Array.isArray(data)) {
        setDetailData((prevData) => ({
          ...prevData,
          [salesKnockOffMasterID]: data,
        }))
      } else if (data && typeof data === "object") {
        // Convert single object to array with one item for consistent handling
        setDetailData((prevData) => ({
          ...prevData,
          [salesKnockOffMasterID]: [data],
        }))
      } else {
        // Handle empty or null data
        setDetailData((prevData) => ({
          ...prevData,
          [salesKnockOffMasterID]: [],
        }))
      }
    } catch (error) {
      console.error("Error fetching detail data:", error)
      Alert.alert("Error", "Failed to fetch transaction details. Please try again.")
    } finally {
      // Clear loading state for this specific ID
      setDetailLoading((prev) => ({
        ...prev,
        [salesKnockOffMasterID]: false,
      }))
    }
  }

  useEffect(() => {
    fetchKnockOffData()
  }, [])

  const handleSearch = () => {
    // Reset expanded rows when searching
    setExpandedRows({})
    setDetailData({})
    setDetailLoading({})
    fetchKnockOffData()
  }

  const toggleRowExpansion = (id) => {
    // If we don't have the details for this row yet, fetch them
    if (expandedRows[id] !== true && !detailData[id]) {
      fetchDetailData(id)
    }

    setExpandedRows((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))
  }

  const formatDate = (date) => {
    if (!date) return ""
    const d = new Date(date)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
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
  const formatCurrency = (value, prefix = "") => {
    if (value === null || value === undefined) return `${prefix} 0`
    const num = Number.parseFloat(value)
    return isNaN(num) ? `${prefix} 0` : `${prefix} ${num.toLocaleString()}`
  }

  // Filtered data based on search query
  const filteredKnockOffData = useMemo(() => {
    if (!searchQuery) {
      return knockOffData
    }
    const lowerCaseQuery = searchQuery.toLowerCase()
    return knockOffData.filter(
      (item) =>
        (item.Customers && String(item.Customers).toLowerCase().includes(lowerCaseQuery)) ||
        (item.ReceivingAccount && String(item.ReceivingAccount).toLowerCase().includes(lowerCaseQuery)) ||
        (item.ChequeNo && String(item.ChequeNo).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Remarks && String(item.Remarks).toLowerCase().includes(lowerCaseQuery)),
    )
  }, [knockOffData, searchQuery])

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "black" }}>
    
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.menuButton} onPress={handleToggleSideMenu}>
            <Ionicons name="menu" size={24} color="white" />
          </TouchableOpacity>
          <Text style={styles.headerTitle}>Sales Knock Off Summary</Text>
          <View style={styles.searchWrapper}>
            <SearchInput placeholder="Search" value={searchQuery} onChangeText={setSearchQuery} />
          </View>
        </View>
      </View>

      <View style={styles.mainContent}>
        {/* Animated Side Panel */}
        <AnimatedSidePanel isOpen={isSidePanelOpen} onToggle={handleToggleSidePanel} position="left">
          <ScrollView style={styles.sidePanelScroll}>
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
              <Text style={styles.totalRecordsText}>Total Records: {filteredKnockOffData.length}</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator>
                <View>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.headerCell, { width: 50 }]}>S.No</Text>
                    <Text style={[styles.headerCell, { width: 80 }]}>Actions</Text>
                    <Text style={[styles.headerCell, { width: 120 }]}>Receiving Date</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Customers</Text>
                    <Text style={[styles.headerCell, { width: 200 }]}>Receiving Account</Text>
                    <Text style={[styles.headerCell, { width: 120 }]}>Exchange Rate</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Amount (USD)</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Amount (PKR)</Text>
                    <Text style={[styles.headerCell, { width: 120 }]}>Cheque No</Text>
                    <Text style={[styles.headerCell, { width: 120 }]}>Cheque Date</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Remarks</Text>
                  </View>
                  <ScrollView style={styles.tableContentWrapper} nestedScrollEnabled>
                    {filteredKnockOffData.length > 0 ? (
                      filteredKnockOffData.map((item, index) => (
                        <View key={item.SalesKnockOffMasterID}>
                          <TouchableOpacity
                            style={styles.tableRow}
                            onPress={() => toggleRowExpansion(item.SalesKnockOffMasterID)}
                          >
                            <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>
                            <View style={[styles.cell, { width: 80, flexDirection: "row", justifyContent: "center" }]}>
                              <MaterialIcons
                                name={expandedRows[item.SalesKnockOffMasterID] ? "expand-less" : "expand-more"}
                                size={24}
                                color="#009BA9"
                              />
                            </View>
                            <Text style={[styles.cell, { width: 120 }]}>{formatAPIDate(item.ReceivingDate)}</Text>
                            <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                              {safeRender(item.Customers)}
                            </Text>
                            <Text style={[styles.cell, { width: 200 }]} numberOfLines={1}>
                              {safeRender(item.ReceivingAccount)}
                            </Text>
                            <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.ExchangeRate, true)}</Text>
                            <Text style={[styles.cell, { width: 150 }]}>
                              {formatCurrency(item.ReceivingAmountUSD, "$")}
                            </Text>
                            <Text style={[styles.cell, { width: 150 }]}>
                              {formatCurrency(item.ReceivingAmountPKR, "PKR")}
                            </Text>
                            <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.ChequeNo)}</Text>
                            <Text style={[styles.cell, { width: 120 }]}>
                              {item.ChequeDate ? formatAPIDate(item.ChequeDate) : "-"}
                            </Text>
                            <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                              {safeRender(item.Remarks)}
                            </Text>
                          </TouchableOpacity>

                          {expandedRows[item.SalesKnockOffMasterID] && (
                            <View style={styles.expandedSection}>
                              <View style={styles.expandedHeader}>
                                <Text style={styles.expandedHeaderTitle}>
                                  Transaction Details for {safeRender(item.Customers)}
                                </Text>
                              </View>

                              {detailLoading[item.SalesKnockOffMasterID] ? (
                                <View style={styles.loadingDetailsContainer}>
                                  <ActivityIndicator color="#009BA9" size="small" />
                                  <Text style={styles.loadingText}>Loading transaction details...</Text>
                                </View>
                              ) : detailData[item.SalesKnockOffMasterID] &&
                                detailData[item.SalesKnockOffMasterID].length > 0 ? (
                                <>
                                  <View style={styles.detailsTableHeader}>
                                    <Text style={[styles.detailHeaderCell, { width: 50 }]}>S.No</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 120 }]}>Sales No</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 120 }]}>Date</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 100 }]}>Sales Type</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 80 }]}>Tons</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 120 }]}>Exchange Rate</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 150 }]}>Sales Amount USD</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 150 }]}>Amount USD</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 150 }]}>Amount PKR</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 150 }]}>Remarks</Text>
                                  </View>

                                  {detailData[item.SalesKnockOffMasterID].map((detail, index) => (
                                    <View key={index} style={styles.detailsRow}>
                                      <Text style={[styles.detailCell, { width: 50 }]}>{index + 1}</Text>
                                      <Text style={[styles.detailCell, { width: 120 }]}>
                                        {safeRender(detail.SalesNo)}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 120 }]}>
                                        {detail.EDate ? formatAPIDate(detail.EDate) : "-"}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 100 }]}>
                                        {safeRender(detail.SalesType)}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 80 }]}>
                                        {safeRender(detail.TotalTons, true)}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 120 }]}>
                                        {safeRender(detail.ExchangeRate, true)}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 150 }]}>
                                        {formatCurrency(detail.TotalAmountUSD, "$")}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 150 }]}>
                                        {formatCurrency(detail.Amount, "$")}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 150 }]}>
                                        {formatCurrency(detail.TotalPaidAmount, "PKR")}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 150 }]} numberOfLines={1}>
                                        {safeRender(detail.TraRemarks)}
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
                        <Text style={styles.noDataText}>No sales knock off data available</Text>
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
})

export default SalesKnockOffSummary
