"use client"

import SideMenu from "@/components/SideMenu";
import SearchInput from "@/components/search-input"; // Import SearchInput
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import * as ScreenOrientation from "expo-screen-orientation";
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

const PartnershipSummary = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [partnershipData, setPartnershipData] = useState([])
  const [searchQuery, setSearchQuery] = useState("") // New state for search query
  const [expandedRows, setExpandedRows] = useState({})
  const [purchaseOrderData, setPurchaseOrderData] = useState({})
  const [partnerDetailsData, setPartnerDetailsData] = useState({})
  const [detailLoading, setDetailLoading] = useState({})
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
      // Clean up dimension listener
      const dimensionsHandler = Dimensions.addEventListener("change", updateDimensions)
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

  const fetchPartnershipData = async () => {
    setIsLoading(true)
    try {
      if (!apiBaseUrl) return
      const url = `${apiBaseUrl}/GetPartnershipSummary`

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error("Network response was not ok")
      }

      const data = await response.json()
      setPartnershipData(data)
    } catch (error) {
      console.error("Error fetching partnership data:", error)
      Alert.alert("Error", "Failed to fetch data. Please try again later.")
    } finally {
      setIsLoading(false)
    }
  }

  const fetchPurchaseOrderData = async (contractID) => {
    try {
        if (!apiBaseUrl) return
      const url = `${apiBaseUrl}/GetPartnersSummaryTransactions?ContractID=${contractID}`

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error("Network response was not ok")
      }

      const data = await response.json()
      console.log("Purchase Order data received:", data)

      // Check if data is an array and use it directly, otherwise handle it as a single object
      if (Array.isArray(data)) {
        setPurchaseOrderData((prevData) => ({
          ...prevData,
          [contractID]: data,
        }))
      } else if (data && typeof data === "object") {
        // Convert single object to array with one item for consistent handling
        setPurchaseOrderData((prevData) => ({
          ...prevData,
          [contractID]: [data],
        }))
      } else {
        // Handle empty or null data
        setPurchaseOrderData((prevData) => ({
          ...prevData,
          [contractID]: [],
        }))
      }
    } catch (error) {
      console.error("Error fetching purchase order data:", error)
      Alert.alert("Error", "Failed to fetch purchase order details. Please try again.")
    }
  }

  const fetchPartnerDetailsData = async (contractID) => {
    try {
        if (!apiBaseUrl) return
      const url = `${apiBaseUrl}/GetPartnershipPartnersTransactions?ContractID=${contractID}`

      const response = await fetch(url)
      if (!response.ok) {
        throw new Error("Network response was not ok")
      }

      const data = await response.json()
      console.log("Partner Details data received:", data)

      // Check if data is an array and use it directly, otherwise handle it as a single object
      if (Array.isArray(data)) {
        setPartnerDetailsData((prevData) => ({
          ...prevData,
          [contractID]: data,
        }))
      } else if (data && typeof data === "object") {
        // Convert single object to array with one item for consistent handling
        setPartnerDetailsData((prevData) => ({
          ...prevData,
          [contractID]: [data],
        }))
      } else {
        // Handle empty or null data
        setPartnerDetailsData((prevData) => ({
          ...prevData,
          [contractID]: [],
        }))
      }
    } catch (error) {
      console.error("Error fetching partner details data:", error)
      Alert.alert("Error", "Failed to fetch partner details. Please try again.")
    }
  }

  useEffect(() => {
    fetchPartnershipData()
  }, [])

  const toggleRowExpansion = (contractID) => {
    // If we don't have the details for this row yet, fetch them
    if (expandedRows[contractID] !== true && (!purchaseOrderData[contractID] || !partnerDetailsData[contractID])) {
      setDetailLoading((prev) => ({
        ...prev,
        [contractID]: true,
      }))

      Promise.all([fetchPurchaseOrderData(contractID), fetchPartnerDetailsData(contractID)]).finally(() => {
        setDetailLoading((prev) => ({
          ...prev,
          [contractID]: false,
        }))
      })
    }

    setExpandedRows((prev) => ({
      ...prev,
      [contractID]: !prev[contractID],
    }))
  }

  const handlePrint = (ContractID) => {
    const printUrl = `http://155.133.23.125:7654/ReportViewer.aspx?Report=%27ContractLedger%27&ContractID=${ContractID}`
    Linking.openURL(printUrl).catch((err) => {
      console.error("Failed to open URL:", err)
      Alert.alert("Error", "Failed to open print report.")
    })
  }

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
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

  // Filter partnership data based on search query
  const filteredPartnershipData = useMemo(() => {
    if (!searchQuery) {
      return partnershipData;
    }
    const lowerCaseQuery = searchQuery.toLowerCase();
    return partnershipData.filter(item =>
      (item.ContractTitle && String(item.ContractTitle).toLowerCase().includes(lowerCaseQuery)) ||
      (item.ContractID && String(item.ContractID).toLowerCase().includes(lowerCaseQuery)) // Assuming ContractID might be searchable
    );
  }, [partnershipData, searchQuery]);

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
          <Text style={styles.headerTitle}>Partnership Summary</Text>

          {/* Search Input - Right */}
          <View style={styles.searchWrapper}>
            <SearchInput
              placeholder="Search by Contract Title"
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
            <Text style={styles.totalRecordsText}>Total Records: {filteredPartnershipData.length}</Text>

            <ScrollView horizontal showsHorizontalScrollIndicator>
              <View style={styles.tableContainer}>
                {/* Sticky Header */}
                <View style={styles.tableHeader}>
                  <Text style={[styles.headerCell, { width: 50 }]}>S.No.</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Actions</Text>
                  <Text style={[styles.headerCell, { width: 150 }]}>Contract Date</Text>
                  <Text style={[styles.headerCell, { width: 300 }]}>Contract Title</Text>
                </View>

                {/* Scrollable rows */}
                <ScrollView style={styles.tableRowsWrapper} showsVerticalScrollIndicator>
                  {filteredPartnershipData.length > 0 ? (
                    filteredPartnershipData.map((item, index) => (
                      <View key={item.ContractID}>
                        <View style={styles.tableRow}>
                          {/* S.No. */}
                          <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>

                          {/* Actions */}
                          <View style={[styles.cell, { width: 120, flexDirection: "row", alignItems: "center", gap: 10 }]}>
                            <TouchableOpacity onPress={() => handlePrint(item.ContractID)} style={styles.printButton}>
                              <Ionicons name="print" size={18} color="#009BA9" />
                            </TouchableOpacity>
                            <TouchableOpacity onPress={() => toggleRowExpansion(item.ContractID)}>
                              <MaterialIcons
                                name={expandedRows[item.ContractID] ? "expand-less" : "expand-more"}
                                size={22}
                                color="#009BA9"
                              />
                            </TouchableOpacity>
                          </View>

                          {/* Date & Title */}
                          <Text style={[styles.cell, { width: 150 }]}>{formatAPIDate(item.ContractDate)}</Text>
                          <Text style={[styles.cell, { width: 300 }]} numberOfLines={2}>
                            {safeRender(item.ContractTitle)}
                          </Text>
                        </View>

                        {/* Expanded rows */}
                        {expandedRows[item.ContractID] && (
                          <View style={styles.expandedSection}>
                            {detailLoading[item.ContractID] ? (
                              <View style={styles.loadingDetailsContainer}>
                                <ActivityIndicator size="small" color="#009BA9" />
                                <Text style={styles.loadingText}>Loading details...</Text>
                              </View>
                            ) : (
                              <>
                                {/* Purchase Orders */}
                                <View style={styles.subGridSection}>
                                  <Text style={styles.expandedHeaderTitle}>Purchase Order Details</Text>
                                  {purchaseOrderData[item.ContractID]?.length > 0 ? (
                                    <>
                                      <View style={styles.detailsTableHeader}>
                                        <Text style={[styles.detailHeaderCell, { width: 60 }]}>S.No.</Text>
                                        <Text style={[styles.detailHeaderCell, { width: 120 }]}>Purchase No</Text>
                                        <Text style={[styles.detailHeaderCell, { width: 120 }]}>File Number</Text>
                                        <Text style={[styles.detailHeaderCell, { width: 150 }]}>Mine Owner</Text>
                                        <Text style={[styles.detailHeaderCell, { width: 150 }]}>Mine</Text>
                                      </View>

                                      {purchaseOrderData[item.ContractID].map((detail, i) => (
                                        <View key={i} style={styles.detailsRow}>
                                          <Text style={[styles.detailCell, { width: 60 }]}>{i + 1}</Text>
                                          <Text style={[styles.detailCell, { width: 120 }]}>{safeRender(detail.PurchaseNo)}</Text>
                                          <Text style={[styles.detailCell, { width: 120 }]}>{safeRender(detail.FileNumber)}</Text>
                                          <Text style={[styles.detailCell, { width: 150 }]}>{safeRender(detail.MineOwnerName)}</Text>
                                          <Text style={[styles.detailCell, { width: 150 }]}>{safeRender(detail.MineName)}</Text>
                                        </View>
                                      ))}
                                    </>
                                  ) : (
                                    <Text style={styles.noDataText}>No purchase order details available</Text>
                                  )}
                                </View>

                                {/* Partner Details */}
                                <View style={styles.subGridSection}>
                                  <Text style={styles.expandedHeaderTitle}>Partners Details</Text>
                                  {partnerDetailsData[item.ContractID]?.length > 0 ? (
                                    <>
                                      <View style={styles.detailsTableHeader}>
                                        <Text style={[styles.detailHeaderCell, { width: 60 }]}>S.No.</Text>
                                        <Text style={[styles.detailHeaderCell, { width: 200 }]}>Partner Name</Text>
                                        <Text style={[styles.detailHeaderCell, { width: 150 }]}>Partnership %</Text>
                                      </View>

                                      {partnerDetailsData[item.ContractID].map((partner, i) => (
                                        <View key={i} style={styles.detailsRow}>
                                          <Text style={[styles.detailCell, { width: 60 }]}>{i + 1}</Text>
                                          <Text style={[styles.detailCell, { width: 200 }]}>{safeRender(partner.PartnerName)}</Text>
                                          <Text style={[styles.detailCell, { width: 150 }]}>
                                            {safeRender(partner.PartnershipPercent, true)}%
                                          </Text>
                                        </View>
                                      ))}
                                    </>
                                  ) : (
                                    <Text style={styles.noDataText}>No partner details available</Text>
                                  )}
                                </View>
                              </>
                            )}
                          </View>
                        )}
                      </View>
                    ))
                  ) : (
                    <View style={styles.noDataContainer}>
                      <Ionicons name="document-text-outline" size={48} color="#ccc" />
                      <Text style={styles.noDataText}>No partnership data available</Text>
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
  },
  tableSection: {
    flex: 1,
    padding: 10,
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
    zIndex: 10, // Ensure header stays on top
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
  printButton: {
    padding: 4,
    borderRadius: 4,
    backgroundColor: "#f0f9ff",
  },
  expandedSection: {
    backgroundColor: "#f9f9f9",
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  subGridSection: {
    marginBottom: 20,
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
  totalRecordsText: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F4761",
    marginBottom: 8,
    textAlign: "right",
    paddingRight: 10,
  },
})

export default PartnershipSummary
