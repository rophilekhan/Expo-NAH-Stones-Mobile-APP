"use client"

import SideMenu from "@/components/SideMenu";
import SearchInput from "@/components/search-input"; // Import SearchInput
import { Ionicons } from "@expo/vector-icons";
import { useEffect, useMemo, useState } from "react"; // Added useMemo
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
const SalesSummary = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)))
  const [toDate, setToDate] = useState(new Date())
  const [salesData, setSalesData] = useState([])
  const [searchQuery, setSearchQuery] = useState("") // New state for search query
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const { selectedStone } = useAuth()
  const { apiBaseUrl } = useAuth()

  const API_BASE_URL = apiBaseUrl

  useEffect(() => {
    const updateDimensions = () => {
      setScreenWidth(Dimensions.get("window").width)
    }

    Dimensions.addEventListener("change", updateDimensions)

    return () => {
      const dimensionsHandler = Dimensions.addEventListener("change", updateDimensions)
      dimensionsHandler.remove()
    }
  }, [])

  const safeRender = (value, isNumber = false, decimals = 2) => {
    if (value === null || value === undefined) return isNumber ? "0.00" : "N/A"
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

  const formatDisplayDate = (date) => {
    if (!date) return ""
    const d = new Date(date)
    const day = String(d.getDate()).padStart(2, "0")
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const year = d.getFullYear()
    return `${day}/${month}/${year}`
  }

  const fetchSalesData = async () => {
    setIsLoading(true)

    try {
      const response = await fetch(`${API_BASE_URL}/GetSalesSummary`)

      if (!response.ok) {
        throw new Error(`HTTP error! Status: ${String(response.status)}`)
      }

      const data = await response.json()
      setSalesData(data)
    } catch (error) {
      console.error("Error fetching sales data:", error)
      Alert.alert("Error", "Failed to fetch sales data. Please try again later.")
      setSalesData([])
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchSalesData()
  }, [])

  const handleSearch = () => {
    fetchSalesData()
  }

  // const formatDate = (date) => {
  //   if (!date) return ""
  //   const d = new Date(date)
  //   const day = String(d.getDate()).padStart(2, "0")
  //   const month = String(d.getMonth() + 1).padStart(2, "0")
  //   const year = d.getFullYear()
  //   return `${day}/${month}/${year}`
  // }

  const parseAPIDate = (apiDate) => {
    if (!apiDate) return "-"

    const timestamp = Number.parseInt(String(apiDate).replace(/\/Date$$(\d+)$$\//, "$1"))
    if (isNaN(timestamp)) return "-"

    const date = new Date(timestamp)
    return formatDate(date)
  }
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
  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }

  const handlePrintProforma1 = (SalesID) => {
    const reportUrl = `http://155.133.23.125:7654/ReportViewer.aspx?Report=ProformaInvoice1&SalesID=${SalesID}`
    Linking.openURL(reportUrl).catch((err) => Alert.alert("Error", "Failed to open report: " + String(err.message)))
  }

  const handlePrintProforma2 = (SalesID) => {
    const reportUrl = `http://155.133.23.125:7654/ReportViewer.aspx?Report=ProformaInvoice2&SalesID=${SalesID}`
    Linking.openURL(reportUrl).catch((err) => Alert.alert("Error", "Failed to open report: " + String(err.message)))
  }

  const handlePrintPacking1 = (SalesID) => {
    const reportUrl = `http://155.133.23.125:7654/ReportViewer.aspx?Report=PackingList1&SalesID=${SalesID}`
    Linking.openURL(reportUrl).catch((err) => Alert.alert("Error", "Failed to open report: " + String(err.message)))
  }

  const handlePrintPacking2 = (SalesID) => {
    const reportUrl = `http://155.133.23.125:7654/ReportViewer.aspx?Report=PackingInvoice2&SalesID=${SalesID}`
    Linking.openURL(reportUrl).catch((err) => Alert.alert("Error", "Failed to open report: " + String(err.message)))
  }

  // Filter sales data based on search query
  const filteredSalesData = useMemo(() => {
    if (!searchQuery) {
      return salesData;
    }
    const lowerCaseQuery = searchQuery.toLowerCase();
    return salesData.filter(item =>
      (item.SalesNo && String(item.SalesNo).toLowerCase().includes(lowerCaseQuery)) ||
      (item.SalesCategory && String(item.SalesCategory).toLowerCase().includes(lowerCaseQuery)) ||
      (item.PurchaseOrders && String(item.PurchaseOrders).toLowerCase().includes(lowerCaseQuery)) ||
      (item.CustomerName && String(item.CustomerName).toLowerCase().includes(lowerCaseQuery)) ||
      (item.Port && String(item.Port).toLowerCase().includes(lowerCaseQuery)) ||
      (item.Terms && String(item.Terms).toLowerCase().includes(lowerCaseQuery)) ||
      (item.SalesType && String(item.SalesType).toLowerCase().includes(lowerCaseQuery)) ||
      (item.BlockType && String(item.BlockType).toLowerCase().includes(lowerCaseQuery))
    );
  }, [salesData, searchQuery]);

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
          <Text style={styles.headerTitle}>Sales Summary</Text>

          {/* Search Input - Right */}
          <View style={styles.searchWrapper}>
            <SearchInput
              placeholder="Search by Sales No, Customer, etc."
              value={searchQuery}
              onChangeText={setSearchQuery}
            />
          </View>
        </View>
      </View>

      <View style={styles.mainContent}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#009BA9" size="large" />
            <Text style={styles.loadingText}>Loading data...</Text>
          </View>
        ) : (
          <View style={styles.tableSection}>
            <Text style={styles.totalRecordsText}>Total Records: {String(filteredSalesData.length)}</Text>

            {/* Horizontal scroll wraps both header and body */}
            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View>
                {/* Sticky Header */}
                <View style={styles.tableHeader}>
                  <Text style={[styles.headerCell, { width: 50 }]}>S.No.</Text>
                  <Text style={[styles.headerCell, { width: 100 }]}>Date</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Sales No</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Sales Category</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Purchase No</Text>
                  <Text style={[styles.headerCell, { width: 160 }]}>Customer Name</Text>
                  <Text style={[styles.headerCell, { width: 160 }]}>Port</Text>
                  <Text style={[styles.headerCell, { width: 100 }]}>Terms</Text>
                  <Text style={[styles.headerCell, { width: 100 }]}>Sales Type</Text>
                  <Text style={[styles.headerCell, { width: 100 }]}>Total Tons</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Exchange Rate</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Amount (USD)</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Amount (PKR)</Text>
                  <Text style={[styles.headerCell, { width: 100 }]}>Block Type</Text>
                  <Text style={[styles.headerCell, { width: 180 }]}>Actions (Proforma)</Text>
                  <Text style={[styles.headerCell, { width: 180 }]}>Actions (Packing)</Text>
                </View>

                {/* Vertical scroll for rows only */}
                <ScrollView style={styles.tableRowsWrapper} showsVerticalScrollIndicator>
                  {filteredSalesData.length > 0 ? (
                    filteredSalesData.map((item, index) => (
                      <View key={String(item.SalesID)} style={styles.tableRow}>
                        <Text style={[styles.cell, { width: 50 }]}>{String(index + 1)}</Text>
                        <Text style={[styles.cell, { width: 100 }]}>{formatDate(item.EDate)}</Text>
                        <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.SalesNo)}</Text>
                        <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.SalesCategory)}</Text>
                        <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.PurchaseOrders)}</Text>
                        <Text style={[styles.cell, { width: 160 }]} numberOfLines={1}>{safeRender(item.CustomerName)}</Text>
                        <Text style={[styles.cell, { width: 160 }]} numberOfLines={1}>{safeRender(item.Port)}</Text>
                        <Text style={[styles.cell, { width: 100 }]}>{safeRender(item.Terms)}</Text>
                        <Text style={[styles.cell, { width: 100 }]}>{safeRender(item.SalesType)}</Text>
                        <Text style={[styles.cell, { width: 100 }]}>{safeRender(item.TotalTons, true)}</Text>
                        <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.ExchangeRate, true)}</Text>
                        <Text style={[styles.cell, { width: 120 }]}>{formatCurrency(item.TotalAmount, "$")}</Text>
                        <Text style={[styles.cell, { width: 120 }]}>{formatCurrency(item.TotalAmountPKR, "Rs ")}</Text>
                        <Text style={[styles.cell, { width: 100 }]}>{safeRender(item.BlockType)}</Text>

                        {/* Actions Proforma */}
                        <View style={[styles.cell, {
                          width: 180, flexDirection: "row", justifyContent: "space-around", alignItems: "center"
                        }]}>
                          <TouchableOpacity onPress={() => handlePrintProforma1(item.SalesID)} style={styles.reportButton}>
                            <Text style={styles.reportButtonText}>PI 1</Text>
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => handlePrintProforma2(item.SalesID)} style={styles.reportButton}>
                            <Text style={styles.reportButtonText}>PI 2</Text>
                          </TouchableOpacity>
                        </View>

                        {/* Actions Packing */}
                        <View style={[styles.cell, {
                          width: 180, flexDirection: "row", justifyContent: "space-around", alignItems: "center"
                        }]}>
                          <TouchableOpacity onPress={() => handlePrintPacking1(item.SalesID)} style={styles.reportButton}>
                            <Text style={styles.reportButtonText}>PL 1</Text>
                          </TouchableOpacity>
                          <TouchableOpacity onPress={() => handlePrintPacking2(item.SalesID)} style={styles.reportButton}>
                            <Text style={styles.reportButtonText}>PL 2</Text>
                          </TouchableOpacity>
                        </View>
                      </View>
                    ))
                  ) : (
                    <View style={styles.noDataContainer}>
                      <Ionicons name="document-text-outline" size={48} color="#ccc" />
                      <Text style={styles.noDataText}>No sales data available</Text>
                      <Text style={styles.noDataSubText}>Try adjusting your filter criteria</Text>
                    </View>
                  )}
                </ScrollView>
              </View>
            </ScrollView>
          </View>
        )}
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
    paddingHorizontal: 10, // Adjusted for search input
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
    flexDirection: "row",
  },
  // sidePanel: {
  //   width: "22%",
  //   paddingHorizontal: 10,
  //   paddingVertical: 15,
  // },
  tableSection: {
    width: "95%",
    paddingRight: 20,
    paddingLeft: 20,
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
    height: "100%",
  },
  datePickerContainer: {
    marginBottom: 10,
    width: "100%",
  },
  dateLabel: {
    fontSize: 13,
    color: "#666",
    marginBottom: 5,
  },
  datePickerButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 8,
    backgroundColor: "#f9f9f9",
  },
  dateText: {
    fontSize: 13,
    color: "#333",
  },
  tableRowsWrapper: {
    maxHeight: 500, // or Dimensions.get("window").height * 0.6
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
    width: "78%",
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  tableContainer: {
    minWidth: 1800,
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
  reportButton: {
    backgroundColor: "#009BA9",
    paddingVertical: 6,
    paddingHorizontal: 8,
    borderRadius: 5,
    marginHorizontal: 2,
  },
  reportButtonText: {
    color: "white",
    fontSize: 10,
    fontWeight: "600",
  },
})

export default SalesSummary
