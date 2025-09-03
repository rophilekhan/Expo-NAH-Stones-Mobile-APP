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


const PettyCashVoucherSummary = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)))
  const [toDate, setToDate] = useState(new Date())
  const [voucherData, setVoucherData] = useState([])
  const [searchQuery, setSearchQuery] = useState("")
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const { selectedStone } = useAuth()
  const { apiBaseUrl } = useAuth()
  const [selectedPettyCashAccount, setSelectedPettyCashAccount] = useState("")
  const [selectedPettyCashAccountName, setSelectedPettyCashAccountName] = useState("-- Select Petty Cash Account --")
  const [selectedWarehouse, setSelectedWarehouse] = useState("")
  const [selectedWarehouseName, setSelectedWarehouseName] = useState("-- Select Warehouse --")
  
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

  const dimensionListener = Dimensions.addEventListener("change", updateDimensions)

  fetchVoucherData()

  return () => {
    ScreenOrientation.unlockAsync()
    dimensionListener.remove() // ✅ Use .remove() on the listener subscription
  }
}, [])


  const fetchVoucherData = async () => {
    setIsLoading(true)
    try {
      const fromDateStr = formatDateForApi(fromDate)
      const toDateStr = formatDateForApi(toDate)

      console.log("Fetching voucher data with parameters:", {
        fromDate: fromDateStr,
        toDate: toDateStr,
        pettyCashAccountID: selectedPettyCashAccount,
        warehouseID: selectedWarehouse,
      })

      const url = `${apiBaseUrl}/GetPettyCashVoucherTransactions?FromDate=${fromDateStr}&ToDate=${toDateStr}&PettyCashAccountID=${selectedPettyCashAccount || ""}&WarehouseID=${selectedWarehouse || ""}`

      const response = await axios.get(url)
      console.log(response)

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
  }, [selectedPettyCashAccount, selectedWarehouse])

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
    return `${day}/${month}/${year}`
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

    const printUrl = `http://155.133.23.125:7654/ReportViewer.aspx?Report=PettyCashVoucher&FromDate=${fromDateFormatted}&ToDate=${toDateFormatted}&Warehouse=${selectedWarehouse || ""}&WarehouseName=${encodeURIComponent(selectedWarehouseName)}&PettyCashAccount=${selectedPettyCashAccount || ""}&PettyCashAccountName=${encodeURIComponent(selectedPettyCashAccountName)}`

    console.log("Opening print summary URL:", printUrl)
    Linking.openURL(printUrl).catch((err) => {
      console.error("Failed to open print summary URL:", err)
      Alert.alert("Error", "Failed to open print summary report.")
    })
  }

  const filteredVoucherData = useMemo(() => {
    if (!searchQuery) {
      return voucherData
    }
    const lowerCaseQuery = searchQuery.toLowerCase()
    return voucherData.filter(
      (item) =>
        (item.PettyCashAccountTitle && String(item.PettyCashAccountTitle).toLowerCase().includes(lowerCaseQuery)) ||
        (item.AccountTitle && String(item.AccountTitle).toLowerCase().includes(lowerCaseQuery)) ||
        (item.Remarks && String(item.Remarks).toLowerCase().includes(lowerCaseQuery)) ||
        (item.WarehouseName && String(item.WarehouseName).toLowerCase().includes(lowerCaseQuery)),
    )
  }, [voucherData, searchQuery])

  return (
<SafeAreaView style={{ flex: 1, backgroundColor: "black" }}>

    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>
          <TouchableOpacity style={styles.menuButton} onPress={handleToggleSideMenu}>
            <Ionicons name="menu" size={24} color="white" />
          </TouchableOpacity>

          <Text style={styles.headerTitle}>Petty Cash Voucher Summary</Text>

          <View style={styles.searchWrapper}>
            <SearchInput
              placeholder="Search by Petty Cash, Pay To, Remarks, Warehouse"
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>
      </View>

      <View style={styles.mainContent}>
        <AnimatedSidePanel isOpen={isSidePanelOpen} onToggle={handleToggleSidePanel} width={screenWidth * 0.22}>
          <ScrollView style={styles.sidePanelScroll} contentContainerStyle={styles.sidePanelScrollContent}>
            <View style={styles.filterContainer}>
              <BusinessDatePicker label="From Date:" value={fromDate} onChange={setFromDate} maxDate={toDate} />
              <BusinessDatePicker label="To Date:" value={toDate} onChange={setToDate} minDate={fromDate} />

              <CustomDropdown
                label="Petty Cash Account:"
                apiEndpoint={`${apiBaseUrl}/GetPettyCashChartOfAccountsWithAccountCodeNew`}
                onSelect={setSelectedPettyCashAccount}
                selectedValue={selectedPettyCashAccount}
                displayKey="Title"
                valueKey="ID"
                placeholder="Select Petty Cash Account (optional)"
              />

              <CustomDropdown
                label="Warehouse:"
                apiEndpoint={`${apiBaseUrl}/GetWarehouse`}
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
                      <Text style={[styles.headerCell, { width: 180 }]}>Petty Cash</Text>
                      <Text style={[styles.headerCell, { width: 180 }]}>Pay to</Text>
                      <Text style={[styles.headerCell, { width: 120, textAlign: "right" }]}>Amount USD</Text>
                      <Text style={[styles.headerCell, { width: 120, textAlign: "right" }]}>Amount PKR</Text>
                      <Text style={[styles.headerCell, { width: 150 }]}>Remarks</Text>
                      <Text style={[styles.headerCell, { width: 180 }]}>Warehouse</Text>
                    </View>

                    <ScrollView style={{ maxHeight: 500 }}>
                      {filteredVoucherData.length > 0 ? (
                        filteredVoucherData.map((item, index) => (
                          <View key={String(item.ID)} style={styles.tableRow}>
                            <Text style={[styles.cell, { width: 50, textAlign: "center" }]}>{String(index + 1)}</Text>
                           <Text style={[styles.cell, { width: 100 }]}>
  {new Date(parseInt(item.EDate.match(/\d+/)[0], 10)).toLocaleDateString("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  })}
</Text>

                            <Text style={[styles.cell, { width: 180 }]} numberOfLines={1}>
                              {safeRender(item.PettyCashAccountTitle)}
                            </Text>
                            <Text style={[styles.cell, { width: 180 }]} numberOfLines={1}>
                              {safeRender(item.AccountTitle)}
                            </Text>
                            <Text style={[styles.cell, { width: 120, textAlign: "right" }]}>
                              {formatCurrency(item.Amount, "$ ")}
                            </Text>
                            <Text style={[styles.cell, { width: 120, textAlign: "right" }]}>
                              {formatCurrency(item.AmountPKR, "Rs ")}
                            </Text>
                            <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                              {safeRender(item.Remarks)}
                            </Text>
                            <Text style={[styles.cell, { width: 180 }]} numberOfLines={1}>
                              {safeRender(item.WarehouseName)}
                            </Text>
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
    marginBottom: 10,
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

export default PettyCashVoucherSummary
