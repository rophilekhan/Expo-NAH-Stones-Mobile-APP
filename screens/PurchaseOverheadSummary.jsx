"use client"

import AnimatedSidePanel from "@/components/AnimatedSidePanel"
import BusinessDatePicker from "@/components/BusinessDatePicker"
import CustomDropdown from "@/components/custom-dropdown"
import SearchInput from "@/components/search-input"
import SideMenu from "@/components/SideMenu"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import axios from "axios"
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

const PurchaseOverheadSummary = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)))
  const [toDate, setToDate] = useState(new Date())
  const [selectedPurchaseNoId, setSelectedPurchaseNoId] = useState(null)
  const [selectedLoadingNoId, setSelectedLoadingNoId] = useState(null)
  const [overheadData, setOverheadData] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const { selectedStone } = useAuth()
  const [expandedRows, setExpandedRows] = useState({})
const { apiBaseUrl } = useAuth()
  const [subGridData, setSubGridData] = useState({})
  const [subGridLoading, setSubGridLoading] = useState({})

  const API_BASE_URL = apiBaseUrl

  useEffect(() => {
    const updateDimensions = () => {
      setScreenWidth(Dimensions.get("window").width)
    }

    const dimensionsHandler = Dimensions.addEventListener("change", updateDimensions)

    return () => {
      dimensionsHandler.remove()
    }
  }, [])

  const fetchOverheadData = async () => {
    setIsLoading(true)

    try {
      const fromDateStr = formatDateForApi(fromDate)
      const toDateStr = formatDateForApi(toDate)

      const url = `${API_BASE_URL}/GetPurchaseOverheadSummary?FromDate=${fromDateStr}&ToDate=${toDateStr}&PurchaseId=${selectedPurchaseNoId || ""}&LoadingNo=${selectedLoadingNoId || ""}`

      const response = await axios.get(url)

      if (response.data) {
        setOverheadData(response.data)
        setExpandedRows({})
        setSubGridData({})
      } else {
        setOverheadData([])
      }
    } catch (error) {
      console.error("Error fetching overhead data:", error)
      Alert.alert("Error", "Failed to fetch data. Please try again later.")
      setOverheadData([])
    } finally {
      setIsLoading(false)
    }
  }

  const fetchSubGridData = async (purchaseOverheadId) => {
    setSubGridLoading((prev) => ({ ...prev, [purchaseOverheadId]: true }))

    try {
      const url = `${API_BASE_URL}/GetPurchaseOverheadTransactions?PurchaseOverheadId=${purchaseOverheadId}`

      const response = await axios.get(url)

      if (response.data) {
        setSubGridData((prev) => ({ ...prev, [purchaseOverheadId]: response.data }))
      } else {
        setSubGridData((prev) => ({ ...prev, [purchaseOverheadId]: [] }))
      }
    } catch (error) {
      console.error(`Error fetching sub-grid data for overhead ${String(purchaseOverheadId)}:`, error)
      Alert.alert("Error", "Failed to fetch transaction details. Please try again.")
      setSubGridData((prev) => ({ ...prev, [purchaseOverheadId]: [] }))
    } finally {
      setSubGridLoading((prev) => ({ ...prev, [purchaseOverheadId]: false }))
    }
  }

  const toggleRowExpansion = (overheadId) => {
    if (expandedRows[overheadId] !== true && !subGridData[overheadId]) {
      fetchSubGridData(overheadId)
    }

    setExpandedRows((prev) => ({
      ...prev,
      [overheadId]: !prev[overheadId],
    }))
  }

  useEffect(() => {
    fetchOverheadData()
  }, [])

  const handleSearch = () => {
    setExpandedRows({})
    setSubGridData({})
    setSubGridLoading({})
    fetchOverheadData()
  }

  const formatDateForApi = (date) => {
    if (!date) return ""
    const d = new Date(date)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`
  }

  const formatDate = (dateString) => {
    if (!dateString) return "-"

    try {
      if (typeof dateString === "string" && String(dateString).includes("/Date(")) {
        const matches = String(dateString).match(/\d+/)
        if (!matches || !matches[0]) return "-"

        const timestamp = Number.parseInt(matches[0])
        const date = new Date(timestamp)

        if (isNaN(date.getTime())) return "-"

        return `${String(date.getDate()).padStart(2, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${date.getFullYear()}`
      }

      const date = new Date(dateString)
      if (isNaN(date.getTime())) return "-"

      return `${String(date.getDate()).padStart(2, "0")}-${String(date.getMonth() + 1).padStart(2, "0")}-${date.getFullYear()}`
    } catch (error) {
      console.error("Error formatting date:", error)
      return "-"
    }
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

  const formatCurrency = (value) => {
    if (value === null || value === undefined) return "0"
    const num = Number.parseFloat(String(value))
    return String(isNaN(num) ? "0" : num.toLocaleString())
  }

  const filteredOverheadData = useMemo(() => {
    if (!searchQuery) {
      return overheadData
    }
    const lowerCaseQuery = searchQuery.toLowerCase()
    return overheadData.filter(
      (item) =>
        (item.VehicleNo && String(item.VehicleNo).toLowerCase().includes(lowerCaseQuery)) ||
        (item.PurchaseNo && String(item.PurchaseNo).toLowerCase().includes(lowerCaseQuery)),
    )
  }, [overheadData, searchQuery])

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "black" }}>
    
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.menuButton} onPress={handleToggleSideMenu}>
            <Ionicons name="menu" size={24} color="white" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Purchase Overhead Summary</Text>

          <View style={styles.searchWrapper}>
            <SearchInput
              placeholder="Search by Vehicle No or Purchase No"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>
      </View>

      <View style={styles.mainContent}>
        <AnimatedSidePanel isOpen={isSidePanelOpen} onToggle={handleToggleSidePanel} width={screenWidth * 0.22}>
          <ScrollView style={styles.sidePanelScroll}>
            <View style={styles.filterContainer}>
              <BusinessDatePicker label="From Date:" value={fromDate} onChange={setFromDate} maxDate={toDate} />

              <BusinessDatePicker label="To Date:" value={toDate} onChange={setToDate} minDate={fromDate} />
              <CustomDropdown
                label="Purchase No:"
                apiEndpoint={apiBaseUrl ? `${apiBaseUrl}/GetPurchaseNoListNew` : null} 
                // apiEndpoint="https://olm.genevathread.com/MasterApi/GetPurchaseNoListNew"
                onSelect={(id) => setSelectedPurchaseNoId(id)}
                selectedValue={selectedPurchaseNoId}
                displayKey="Name"
                valueKey="ID"
                placeholder="Select Purchase No (optional)"
                extraOptions={[{ ID: null, Name: "-- None --" }]}
              />

              <CustomDropdown
                label="Loading No:"
                apiEndpoint={`${API_BASE_URL}/GetPurchaseLoadingNoNew?PurchaseID=${selectedPurchaseNoId || ""}`}
                onSelect={setSelectedLoadingNoId}
                selectedValue={selectedLoadingNoId}
                displayKey="Name"
                valueKey="ID"
                placeholder="Select Loading No (optional)"
                disabled={!selectedPurchaseNoId}
                extraOptions={[{ ID: null, Name: "-- None --" }]}
              />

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
              <Text style={styles.loadingText}>Loading data...</Text>
            </View>
          ) : (
            <View style={styles.tableSection}>
              <Text style={styles.totalRecordsText}>Total Records: {String(filteredOverheadData.length)}</Text>

              <ScrollView horizontal showsHorizontalScrollIndicator>
                <View>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.headerCell, { width: 50 }]}>S.No.</Text>
                    <Text style={[styles.headerCell, { width: 80 }]}>Actions</Text>
                    <Text style={[styles.headerCell, { width: 100 }]}>Date</Text>
                    <Text style={[styles.headerCell, { width: 120 }]}>Vehicle No</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Purchase No</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Total Amount USD</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Total Amount PKR</Text>
                  </View>

                  <ScrollView style={styles.tableContentWrapper} nestedScrollEnabled>
                    {filteredOverheadData.length > 0 ? (
                      filteredOverheadData.map((item, index) => (
                        <View key={String(item.PurchaseOverHeadID)}>
                          <TouchableOpacity
                            style={styles.tableRow}
                            onPress={() => toggleRowExpansion(item.PurchaseOverHeadID)}
                          >
                            <Text style={[styles.cell, { width: 50 }]}>{String(index + 1)}</Text>
                            <View
                              style={[
                                styles.cell,
                                { width: 80, flexDirection: "row", justifyContent: "center", alignItems: "center" },
                              ]}
                            >
                              <MaterialIcons
                                name={expandedRows[item.PurchaseOverHeadID] ? "expand-less" : "expand-more"}
                                size={24}
                                color="#009BA9"
                              />
                            </View>
                            <Text style={[styles.cell, { width: 100 }]}>{formatDate(item.EDate)}</Text>
                            <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.VehicleNo || "N/A")}</Text>
                            <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                              {safeRender(item.PurchaseNo)}
                            </Text>
                            <Text style={[styles.cell, { width: 150 }]}>{formatCurrency(item.TotalAmount)}</Text>
                            <Text style={[styles.cell, { width: 150 }]}>{formatCurrency(item.TotalAmountPKR)}</Text>
                          </TouchableOpacity>

                          {expandedRows[item.PurchaseOverHeadID] && (
                            <View style={styles.expandedSection}>
                              <View style={styles.expandedHeader}>
                                <Text style={styles.expandedHeaderTitle}>
                                  Transaction Details for Overhead No: {safeRender(item.PurchaseNo)}
                                </Text>
                              </View>

                              {subGridLoading[item.PurchaseOverHeadID] ? (
                                <View style={styles.loadingDetailsContainer}>
                                  <ActivityIndicator color="#009BA9" size="small" />
                                  <Text style={styles.loadingText}>Loading transaction details...</Text>
                                </View>
                              ) : subGridData[item.PurchaseOverHeadID]?.length > 0 ? (
                                <>
                                  <View style={styles.detailsTableHeader}>
                                    <Text style={[styles.detailHeaderCell, { width: 50 }]}>S.No.</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 180 }]}>Expense Title</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 180 }]}>Paid From</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 120 }]}>Amount</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 120 }]}>Exchange Rate</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 120 }]}>Amount PKR</Text>
                                    <Text style={[styles.detailHeaderCell, { width: 150 }]}>Remarks</Text>
                                  </View>

                                  {subGridData[item.PurchaseOverHeadID].map((subItem, subIndex) => (
                                    <View key={String(subIndex)} style={styles.detailsRow}>
                                      <Text style={[styles.detailCell, { width: 50 }]}>{String(subIndex + 1)}</Text>
                                      <Text style={[styles.detailCell, { width: 180 }]} numberOfLines={1}>
                                        {safeRender(subItem.ExpenseAccountTitle)}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 180 }]} numberOfLines={1}>
                                        {safeRender(subItem.PayByAccountTitle)}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 120 }]}>
                                        {formatCurrency(subItem.Amount)}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 120 }]}>
                                        {safeRender(subItem.ExchangeRate)}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 120 }]}>
                                        {formatCurrency(subItem.AmountPKR)}
                                      </Text>
                                      <Text style={[styles.detailCell, { width: 150 }]} numberOfLines={1}>
                                        {safeRender(subItem.Remarks)}
                                      </Text>
                                    </View>
                                  ))}

                                  <View style={styles.expandedFooter}>
                                    <Text style={styles.expandedFooterText}>
                                      Total Amount: {formatCurrency(item.TotalAmount)} | PKR:{" "}
                                      {formatCurrency(item.TotalAmountPKR)}
                                    </Text>
                                  </View>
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
                        <Text style={styles.noDataText}>No overhead data available</Text>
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
    minWidth: 1100,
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

export default PurchaseOverheadSummary
