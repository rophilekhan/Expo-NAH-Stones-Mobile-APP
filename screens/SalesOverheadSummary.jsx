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

const SalesOverheadSummary = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 160)))
  const [toDate, setToDate] = useState(new Date())
  const [purchaseData, setPurchaseData] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [expandedRows, setExpandedRows] = useState({})
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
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

    Dimensions.addEventListener("change", updateDimensions)

    // Unlock orientation when component unmounts
    return () => {
      ScreenOrientation.unlockAsync()
      const dimensionsHandler = Dimensions.addEventListener("change", updateDimensions)
      dimensionsHandler.remove()
    }
  }, [])

  const fetchPurchaseData = async () => {
    setIsLoading(true)
    try {
        if (!apiBaseUrl) return
      const response = await fetch(
        `${apiBaseUrl}/GetSalesOverheadSummary?FromDate=${formatDate(fromDate)}&Todate=${formatDate(toDate)}`,
      )
      const data = await response.json()
      setPurchaseData(data)
    } catch (error) {
      console.error("Error fetching purchase data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchPurchaseData()
  }, [fromDate, toDate])

  const handleSearch = () => {
    setExpandedRows({})
    fetchPurchaseData()
  }

  const toggleRowExpansion = async (id) => {
    setExpandedRows((prev) => ({
      ...prev,
      [id]: !prev[id],
    }))

    if (!expandedRows[id]) {
      // Fetch sub-grid data when expanding the row
      const response = await fetch(
        `${apiBaseUrl}/GetSalesOverheadTransactions?SalesOverheadID=${id}`,
      )
      const subData = await response.json()
      setExpandedRows((prev) => ({
        ...prev,
        [id]: { expanded: true, details: subData },
      }))
    }
  }

  const formatDate = (date) => {
    if (!date) return ""
    const d = new Date(date)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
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

  // Filter purchase data based on search query
  const filteredPurchaseData = useMemo(() => {
    if (!searchQuery) {
      return purchaseData
    }
    const lowerCaseQuery = searchQuery.toLowerCase()
    return purchaseData.filter(
      (item) =>
        (item.SalesNo && String(item.SalesNo).toLowerCase().includes(lowerCaseQuery)) ||
        (item.TotalAmountPKR && String(item.TotalAmountPKR).toLowerCase().includes(lowerCaseQuery)),
    )
  }, [purchaseData, searchQuery])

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
          <Text style={styles.headerTitle}>Sales Overhead Summary</Text>

          {/* Search Input - Right */}
          <View style={styles.searchWrapper}>
            <SearchInput placeholder="Search by Sales No or Amount" value={searchQuery} onChangeText={setSearchQuery} />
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
              <Text style={styles.totalRecordsText}>Total Records: {filteredPurchaseData.length}</Text>

              <ScrollView style={styles.tableContentWrapper} horizontal={false}>
                <ScrollView horizontal={true} showsHorizontalScrollIndicator={true}>
                  <View style={styles.tableContainer}>
                    <View style={styles.tableHeader}>
                      <Text style={[styles.headerCell, { width: 50 }]}>S.No</Text>
                      <Text style={[styles.headerCell, { width: 70 }]}>Actions</Text>
                      <Text style={[styles.headerCell, { width: 100 }]}>Date</Text>
                      <Text style={[styles.headerCell, { width: 200 }]}>Purchase No</Text>
                      <Text style={[styles.headerCell, { width: 150 }]}>Total Amount PKR</Text>
                    </View>

                    {filteredPurchaseData.length > 0 ? (
                      filteredPurchaseData.map((item, index) => (
                        <View key={item.SalesOverheadID}>
                          <TouchableOpacity
                            style={styles.tableRow}
                            onPress={() => toggleRowExpansion(item.SalesOverheadID)}
                          >
                            <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>
                            <View style={[styles.cell, { width: 70, flexDirection: "row", justifyContent: "center" }]}>
                              <MaterialIcons
                                name={expandedRows[item.SalesOverheadID] ? "expand-less" : "expand-more"}
                                size={24}
                                color="#009BA9"
                              />
                            </View>
                            <Text style={[styles.cell, { width: 100 }]}> {parseDotNetDate(item.EDate)}</Text>
                            <Text style={[styles.cell, { width: 200 }]}>{item.SalesNo}</Text>
                            <Text style={[styles.cell, { width: 150 }]}>
                              ₨ {Number(item.TotalAmountPKR).toLocaleString()}
                            </Text>
                          </TouchableOpacity>

                          {expandedRows[item.SalesOverheadID] && expandedRows[item.SalesOverheadID].expanded && (
                            <View style={styles.expandedSection}>
                              <View style={styles.expandedHeader}>
                                <Text style={styles.expandedHeaderTitle}>Order Details for {item.SalesNo}</Text>
                              </View>

                              <View style={styles.detailsTableHeader}>
                                <Text style={[styles.detailHeaderCell, { width: 50 }]}>S.No</Text>
                                <Text style={[styles.detailHeaderCell, { width: 140 }]}>Expense Account</Text>
                                <Text style={[styles.detailHeaderCell, { width: 100 }]}>Paid From</Text>
                                <Text style={[styles.detailHeaderCell, { width: 100 }]}>Amount</Text>
                                <Text style={[styles.detailHeaderCell, { width: 100 }]}>Exchange Rate</Text>
                                <Text style={[styles.detailHeaderCell, { width: 100 }]}>Amount PKR</Text>
                                <Text style={[styles.detailHeaderCell, { width: 100 }]}>Remarks</Text>
                              </View>

                              {expandedRows[item.SalesOverheadID].details.map((detail) => (
                                <View key={detail.ExpenseAccountCode} style={styles.detailsRow}>
                                  <Text style={[styles.detailCell, { width: 50 }]}>{index + 1}</Text>
                                  <Text style={[styles.detailCell, { width: 140 }]}>{detail.ExpenseAccountTitle}</Text>
                                  <Text style={[styles.detailCell, { width: 100 }]}>{detail.PayByAccountTitle}</Text>
                                  <Text style={[styles.detailCell, { width: 100 }]}>
                                    $ {Number(detail.Amount).toLocaleString()}
                                  </Text>
                                  <Text style={[styles.detailCell, { width: 100 }]}>
                                    {Number(detail.ExchangeRate).toLocaleString()}
                                  </Text>
                                  <Text style={[styles.detailCell, { width: 100 }]}>
                                    ₨ {Number(detail.AmountPKR).toLocaleString()}
                                  </Text>
                                  <Text style={[styles.detailCell, { width: 100 }]}>{detail.Remarks}</Text>
                                </View>
                              ))}
                            </View>
                          )}
                        </View>
                      ))
                    ) : (
                      <View style={styles.noDataContainer}>
                        <Ionicons name="document-text-outline" size={48} color="#ccc" />
                        <Text style={styles.noDataText}>No Sales Overhead data available</Text>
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

export default SalesOverheadSummary
