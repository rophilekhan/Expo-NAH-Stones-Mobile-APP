"use client"

import AnimatedSidePanel from "@/components/AnimatedSidePanel"
import BusinessDatePicker from "@/components/BusinessDatePicker"
import CustomDropdown from "@/components/custom-dropdown"
import SearchInput from "@/components/search-input"
import SideMenu from "@/components/SideMenu"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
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

const ProductLedger = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const { selectedStone } = useAuth()
  const [ledgerData, setLedgerData] = useState([])
  const [searchQuery, setSearchQuery] = useState("")

  const [fromDate, setFromDate] = useState(new Date())
  const [toDate, setToDate] = useState(new Date())
const { apiBaseUrl } = useAuth()
  const [selectedProduct, setSelectedProduct] = useState("")
  const [selectedSize, setSelectedSize] = useState("")
  const [selectedWarehouse, setSelectedWarehouse] = useState("")

  useEffect(() => {
    const lockOrientation = async () => {
      try {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.LANDSCAPE)
      } catch (error) {
        console.error("Failed to lock orientation:", error)
      }
    }

    lockOrientation()

    const updateDimensions = () => {
      setScreenWidth(Dimensions.get("window").width)
    }

    const dimensionsHandler = Dimensions.addEventListener("change", updateDimensions)

    return () => {
      ScreenOrientation.unlockAsync()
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
    if (!selectedProduct || !selectedSize || !selectedWarehouse) {
      Alert.alert("Required Fields", "Please select Product, Size, and Warehouse to continue.")
      return
    }

    setIsLoading(true)

    try {
      const formattedFromDate = formatDateForApi(fromDate)
      const formattedToDate = formatDateForApi(toDate)

  if (!apiBaseUrl) return
      const url = `${apiBaseUrl}/GetProductLedger?FromDate=${formattedFromDate}&ToDate=${formattedToDate}&ProductID=${selectedProduct || ""}&SizeID=${selectedSize || ""}&WarehouseID=${selectedWarehouse || ""}`

      const response = await axios.get(url)

      if (response.data && response.data.data) {
        setLedgerData(response.data.data)
      } else {
        setLedgerData([])
      }
    } catch (error) {
      console.error("Error fetching ledger data:", error)
      Alert.alert("Error", "Failed to fetch data. Please try again later.")
      setLedgerData([])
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

  const safeRender = (value, isNumber = false, decimals = 2) => {
    if (value === null || value === undefined) return isNumber ? "0.00" : "-"
    if (isNumber) {
      const num = Number.parseFloat(value)
      return isNaN(num) ? "0.00" : num.toFixed(decimals)
    }
    return value
  }

  const formatDate = (dateString) => {
    if (!dateString) return "-"

    try {
      const timestamp = Number.parseInt(dateString.replace(/\/Date$$(\d+)$$\//, "$1"))
      const date = new Date(timestamp)

      const day = String(date.getDate()).padStart(2, "0")
      const month = String(date.getMonth() + 1).padStart(2, "0")
      const year = date.getFullYear()

      return `${day}-${month}-${year}`
    } catch (error) {
      console.error("Error formatting date:", error)
      return dateString
    }
  }

  const filteredLedgerData = useMemo(() => {
    if (!searchQuery) {
      return ledgerData
    }
    const lowerCaseQuery = searchQuery.toLowerCase()
    return ledgerData.filter(
      (item) =>
        (item.ProductName && String(item.ProductName).toLowerCase().includes(lowerCaseQuery)) ||
        (item.SizeName && String(item.SizeName).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Details && String(item.Details).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Particular && String(item.Particular).toLowerCase().includes(lowerCaseQuery)) ||
        (item.In && String(item.In).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Out && String(item.Out).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Balance && String(item.Balance).toLowerCase().includes(lowerCaseQuery)),
    )
  }, [ledgerData, searchQuery])

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "black" }}>
    
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.menuButton} onPress={handleToggleSideMenu}>
            <Ionicons name="menu" size={24} color="white" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Product Ledger</Text>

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
                label="Product:"
                // apiEndpoint="https://olm.genevathread.com/MasterApi/GetProductsNew"
                apiEndpoint={apiBaseUrl ? `${apiBaseUrl}/GetProductsNew` : null} // 👈 use dynamic base URL
                onSelect={setSelectedProduct}
                selectedValue={selectedProduct}
                displayKey="Name"
                valueKey="ID"
                placeholder="Select Product (optional)"
              />

              <CustomDropdown
                label="Size:"
                // apiEndpoint="https://olm.genevathread.com/MasterApi/GetSizesNew"
                apiEndpoint={apiBaseUrl ? `${apiBaseUrl}/GetSizesNew` : null} // 👈 use dynamic base URL
                onSelect={setSelectedSize}
                selectedValue={selectedSize}
                displayKey="Name"
                valueKey="ID"
                placeholder="Select Size (optional)"
              />

              <CustomDropdown
                label="Warehouse:"
                apiEndpoint={apiBaseUrl ? `${apiBaseUrl}/GetWarehouse` : null} // 👈 use dynamic base URL
                // apiEndpoint="https://olm.genevathread.com/MasterApi/GetWarehouse"
                onSelect={setSelectedWarehouse}
                selectedValue={selectedWarehouse}
                displayKey="Name"
                valueKey="ID"
                placeholder="Select Warehouse (optional)"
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
              <Text style={styles.totalRecordsText}>Total Records: {String(filteredLedgerData.length)}</Text>




              <ScrollView horizontal showsHorizontalScrollIndicator>
                <View style={[styles.tableContainer]}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.headerCell, { width: 50, textAlign: "center" }]}>S.No</Text>
                    <Text style={[styles.headerCell, { width: 100 }]}>Date</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Product Title</Text>
                    <Text style={[styles.headerCell, { width: 80 }]}>Size</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Detail</Text>
                    <Text style={[styles.headerCell, { width: 200 }]}>Particular</Text>
                    <Text style={[styles.headerCell, { width: 80 }]}>In</Text>
                    <Text style={[styles.headerCell, { width: 80 }]}>Out</Text>
                    <Text style={[styles.headerCell, { width: 80 }]}>Balance</Text>
                  </View>

                  {filteredLedgerData.length > 0 ? (
                    filteredLedgerData.map((item, index) => (
                      <View key={`${item.TransactionNo}-${index}`} style={styles.tableRow}>
                        <Text style={[styles.cell, { width: 50, textAlign: "center" }]}>{index + 1}</Text>
                        <Text style={[styles.cell, { width: 100 }]}>{formatDate(item.EDate)}</Text>
                        <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                          {safeRender(item.ProductName)}
                        </Text>
                        <Text style={[styles.cell, { width: 80 }]}>{safeRender(item.SizeName)}</Text>
                        <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                          {safeRender(item.Details)}
                        </Text>
                        <Text style={[styles.cell, { width: 200 }]} numberOfLines={1}>
                          {safeRender(item.Particular)}
                        </Text>
                        <Text style={[styles.cell, { width: 80 }]}>{safeRender(item.In, true)}</Text>
                        <Text style={[styles.cell, { width: 80 }]}>{safeRender(item.Out, true)}</Text>
                        <Text style={[styles.cell, { width: 80, fontWeight: "bold" }]}>
                          {safeRender(item.Balance, true)}
                        </Text>
                      </View>
                    ))
                  ) : (
                    <View style={styles.noDataContainer}>
                      <Ionicons name="cube-outline" size={48} color="#ccc" />
                      <Text style={styles.noDataText}>No stock data available</Text>
                      <Text style={styles.noDataSubText}>Try adjusting your filter criteria</Text>
                    </View>
                  )}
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


export default ProductLedger
