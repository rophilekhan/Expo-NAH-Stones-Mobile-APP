"use client"

import SideMenu from "@/components/SideMenu"
import { Ionicons, MaterialIcons } from "@expo/vector-icons"
import * as ScreenOrientation from 'expo-screen-orientation'
import React, { useEffect, useState } from "react"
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
import DatePicker from 'react-native-date-picker'
import { SafeAreaView } from "react-native-safe-area-context"
import { useAuth } from "../context/AuthContext"

const PurchaseKnockOffSummary = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(false)
  const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)))
  const [toDate, setToDate] = useState(new Date())
  const [fromDateModalOpen, setFromDateModalOpen] = useState(false)
  const [toDateModalOpen, setToDateModalOpen] = useState(false)
  const [purchaseData, setPurchaseData] = useState([])
  const [expandedRows, setExpandedRows] = useState({})
  const [screenWidth, setScreenWidth] = useState(Dimensions.get('window').width)
  const { selectedStone } = useAuth()

  // Force landscape orientation when component mounts
  useEffect(() => {
    const lockOrientation = async () => {
      try {
        await ScreenOrientation.lockAsync(
          ScreenOrientation.OrientationLock.LANDSCAPE
        );
      } catch (error) {
        console.error("Failed to lock orientation:", error);
      }
    };

    lockOrientation();

    // Listen for dimension changes
    const updateDimensions = () => {
      setScreenWidth(Dimensions.get('window').width);
    };

    Dimensions.addEventListener('change', updateDimensions);

    // Unlock orientation when component unmounts
    return () => {
      ScreenOrientation.unlockAsync();
      // Clean up dimension listener
      // Note: This syntax might vary based on React Native version
      const dimensionsHandler = Dimensions.addEventListener('change', updateDimensions);
      dimensionsHandler.remove();
    };
  }, []);

  // Mock data for demonstration
  const mockPurchaseData = [
    {
      id: "P001",
      date: "2025-04-10",
      purchaseNo: "PO-2025-001",
      supplierName: "Stone Suppliers Co.",
      totalTons: 75.5,
      exchangeRate: 7.23,
      totalAmountUSD: 22650,
      totalAmountRMB: 163759.5,
      deliveryDate: "2025-04-25",
      details: [
        {
          id: "D001",
          productName: "Black Onyx",
          size: "Large",
          blockNo: "BL-001",
          length: 200,
          width: 150,
          height: 120,
          density: 2.65,
          tons: 35.5,
          ratePerTon: 300,
          amountUSD: 10650,
          amountRMB: 76999.5
        },
        {
          id: "D002",
          productName: "White Marble",
          size: "Medium",
          blockNo: "BL-002",
          length: 180,
          width: 130,
          height: 100,
          density: 2.7,
          tons: 40,
          ratePerTon: 300,
          amountUSD: 12000,
          amountRMB: 86760
        }
      ]
    },
    {
      id: "P002",
      date: "2025-04-15",
      purchaseNo: "PO-2025-002",
      supplierName: "Global Stone Imports",
      totalTons: 95.0,
      exchangeRate: 7.25,
      totalAmountUSD: 28500,
      totalAmountRMB: 206625,
      deliveryDate: "2025-05-01",
      details: [
        {
          id: "D003",
          productName: "China Stone",
          size: "Extra Large",
          blockNo: "BL-003",
          length: 250,
          width: 180,
          height: 150,
          density: 2.75,
          tons: 60,
          ratePerTon: 325,
          amountUSD: 19500,
          amountRMB: 141375
        },
        {
          id: "D004",
          productName: "Flourite Crystal",
          size: "Small",
          blockNo: "BL-004",
          length: 120,
          width: 90,
          height: 70,
          density: 3.1,
          tons: 35,
          ratePerTon: 257.14,
          amountUSD: 9000,
          amountRMB: 65250
        }
      ]
    },
    {
      id: "P003",
      date: "2025-04-20",
      purchaseNo: "PO-2025-003",
      supplierName: "Premium Stones Ltd",
      totalTons: 110.5,
      exchangeRate: 7.22,
      totalAmountUSD: 38675,
      totalAmountRMB: 279293.5,
      deliveryDate: "2025-05-10",
      details: [
        {
          id: "D005",
          productName: "Premium Onyx",
          size: "Large",
          blockNo: "BL-005",
          length: 220,
          width: 180,
          height: 140,
          density: 2.8,
          tons: 45.5,
          ratePerTon: 350,
          amountUSD: 15925,
          amountRMB: 114978.5
        },
        {
          id: "D006",
          productName: "Specialty China Stone",
          size: "Large",
          blockNo: "BL-006",
          length: 230,
          width: 170,
          height: 135,
          density: 2.75,
          tons: 65,
          ratePerTon: 350,
          amountUSD: 22750,
          amountRMB: 164315
        }
      ]
    }
  ]

  const fetchPurchaseData = () => {
    setIsLoading(true)
    
    // Simulate API call
    setTimeout(() => {
      setPurchaseData(mockPurchaseData)
      setIsLoading(false)
    }, 1500)
  }

  useEffect(() => {
    fetchPurchaseData()
  }, [])

  const handleSearch = () => {
    setIsLoading(true)
    // Reset expanded rows when searching
    setExpandedRows({})
    
    // Simulate API call with date filters
    setTimeout(() => {
      setPurchaseData(mockPurchaseData)
      setIsLoading(false)
    }, 1500)
  }

  const toggleRowExpansion = (id) => {
    setExpandedRows(prev => ({
      ...prev,
      [id]: !prev[id]
    }))
  }

  const formatDate = (date) => {
    if (!date) return ""
    const d = new Date(date)
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`
  }

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }

  return (
    <SafeAreaView style={{ flex: 1, backgroundColor: "black" }}>
    
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <Text style={styles.headerTitle}>Purchase Knockk Off Summary</Text>
          <TouchableOpacity style={styles.menuButton} onPress={handleToggleSideMenu}>
            <Ionicons name="menu" size={24} color="white" />
          </TouchableOpacity>
        </View>
      </View>

      <View style={styles.mainContent}>
        <View style={styles.sidePanel}>
          <View style={styles.filterContainer}>
            <View style={styles.datePickerContainer}>
              <Text style={styles.dateLabel}>From Date:</Text>
              <TouchableOpacity 
                style={styles.datePickerButton}
                onPress={() => setFromDateModalOpen(true)}
              >
                <Text style={styles.dateText}>{formatDate(fromDate)}</Text>
                <Ionicons name="calendar-outline" size={20} color="#009BA9" />
              </TouchableOpacity>
              <DatePicker
                modal
                open={fromDateModalOpen}
                date={fromDate}
                mode="date"
                onConfirm={(date) => {
                  setFromDateModalOpen(false)
                  setFromDate(date)
                }}
                onCancel={() => {
                  setFromDateModalOpen(false)
                }}
              />
            </View>

            <View style={styles.datePickerContainer}>
              <Text style={styles.dateLabel}>To Date:</Text>
              <TouchableOpacity 
                style={styles.datePickerButton}
                onPress={() => setToDateModalOpen(true)}
              >
                <Text style={styles.dateText}>{formatDate(toDate)}</Text>
                <Ionicons name="calendar-outline" size={20} color="#009BA9" />
              </TouchableOpacity>
              <DatePicker
                modal
                open={toDateModalOpen}
                date={toDate}
                mode="date"
                onConfirm={(date) => {
                  setToDateModalOpen(false)
                  setToDate(date)
                }}
                onCancel={() => {
                  setToDateModalOpen(false)
                }}
              />
            </View>

            <TouchableOpacity 
              style={styles.searchButton}
              onPress={handleSearch}
              disabled={isLoading}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <Text style={styles.searchButtonText}>Search</Text>
              )}
            </TouchableOpacity>
          </View>
        </View>

        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#009BA9" size="large" />
            <Text style={styles.loadingText}>Loading data...</Text>
          </View>
        ) : (
          <View style={styles.tableSection}>
            <ScrollView 
              style={styles.tableContentWrapper}
              horizontal={false}
            >
              <ScrollView horizontal={true} showsHorizontalScrollIndicator={true}>
                <View style={styles.tableContainer}>
                  <View style={styles.tableHeader}>
                    <Text style={[styles.headerCell, { width: 100 }]}>Date</Text>
                    <Text style={[styles.headerCell, { width: 120 }]}>Purchase No</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Supplier</Text>
                    <Text style={[styles.headerCell, { width: 100 }]}>Total Tons</Text>
                    <Text style={[styles.headerCell, { width: 120 }]}>Exchange Rate</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Amount (USD)</Text>
                    <Text style={[styles.headerCell, { width: 150 }]}>Amount (RMB)</Text>
                    <Text style={[styles.headerCell, { width: 120 }]}>Delivery Date</Text>
                    <Text style={[styles.headerCell, { width: 80 }]}>Actions</Text>
                  </View>

                  {purchaseData.length > 0 ? (
                    purchaseData.map((item) => (
                      <View key={item.id}>
                        <TouchableOpacity
                          style={styles.tableRow}
                          onPress={() => toggleRowExpansion(item.id)}
                        >
                          <Text style={[styles.cell, { width: 100 }]}>{item.date}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{item.purchaseNo}</Text>
                          <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>{item.supplierName}</Text>
                          <Text style={[styles.cell, { width: 100 }]}>{item.totalTons.toFixed(2)}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{item.exchangeRate.toFixed(2)}</Text>
                          <Text style={[styles.cell, { width: 150 }]}>$ {item.totalAmountUSD.toLocaleString()}</Text>
                          <Text style={[styles.cell, { width: 150 }]}>¥ {item.totalAmountRMB.toLocaleString()}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{item.deliveryDate}</Text>
                          <View style={[styles.cell, { width: 80, flexDirection: 'row', justifyContent: 'center' }]}>
                            <MaterialIcons 
                              name={expandedRows[item.id] ? "expand-less" : "expand-more"} 
                              size={24} 
                              color="#009BA9" 
                            />
                          </View>
                        </TouchableOpacity>

                        {expandedRows[item.id] && (
                          <View style={styles.expandedSection}>
                            <View style={styles.expandedHeader}>
                              <Text style={styles.expandedHeaderTitle}>Order Details for {item.purchaseNo}</Text>
                            </View>
                            
                            <View style={styles.detailsTableHeader}>
                              <Text style={[styles.detailHeaderCell, { width: 140 }]}>Product</Text>
                              <Text style={[styles.detailHeaderCell, { width: 80 }]}>Size</Text>
                              <Text style={[styles.detailHeaderCell, { width: 100 }]}>Block No</Text>
                              <Text style={[styles.detailHeaderCell, { width: 80 }]}>Length</Text>
                              <Text style={[styles.detailHeaderCell, { width: 80 }]}>Width</Text>
                              <Text style={[styles.detailHeaderCell, { width: 80 }]}>Height</Text>
                              <Text style={[styles.detailHeaderCell, { width: 80 }]}>Density</Text>
                              <Text style={[styles.detailHeaderCell, { width: 80 }]}>Tons</Text>
                              <Text style={[styles.detailHeaderCell, { width: 100 }]}>Rate/Ton</Text>
                              <Text style={[styles.detailHeaderCell, { width: 120 }]}>USD</Text>
                              <Text style={[styles.detailHeaderCell, { width: 120 }]}>RMB</Text>
                            </View>

                            {item.details.map((detail) => (
                              <View key={detail.id} style={styles.detailsRow}>
                                <Text style={[styles.detailCell, { width: 140 }]} numberOfLines={1}>{detail.productName}</Text>
                                <Text style={[styles.detailCell, { width: 80 }]}>{detail.size}</Text>
                                <Text style={[styles.detailCell, { width: 100 }]}>{detail.blockNo}</Text>
                                <Text style={[styles.detailCell, { width: 80 }]}>{detail.length}</Text>
                                <Text style={[styles.detailCell, { width: 80 }]}>{detail.width}</Text>
                                <Text style={[styles.detailCell, { width: 80 }]}>{detail.height}</Text>
                                <Text style={[styles.detailCell, { width: 80 }]}>{detail.density}</Text>
                                <Text style={[styles.detailCell, { width: 80 }]}>{detail.tons.toFixed(2)}</Text>
                                <Text style={[styles.detailCell, { width: 100 }]}>${detail.ratePerTon.toFixed(2)}</Text>
                                <Text style={[styles.detailCell, { width: 120 }]}>$ {detail.amountUSD.toLocaleString()}</Text>
                                <Text style={[styles.detailCell, { width: 120 }]}>¥ {detail.amountRMB.toLocaleString()}</Text>
                              </View>
                            ))}
                            
                            <View style={styles.expandedFooter}>
                              <Text style={styles.expandedFooterText}>
                                Total: {item.details.length} items | {item.totalTons.toFixed(2)} tons
                              </Text>
                            </View>
                          </View>
                        )}
                      </View>
                    ))
                  ) : (
                    <View style={styles.noDataContainer}>
                      <Ionicons name="document-text-outline" size={48} color="#ccc" />
                      <Text style={styles.noDataText}>No purchase data available</Text>
                      <Text style={styles.noDataSubText}>Try adjusting your filter criteria</Text>
                    </View>
                  )}
                </View>
              </ScrollView>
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
    paddingTop: Platform.OS === 'ios' ? 20 : 10, // Reduced for landscape
    paddingBottom: 10,
    paddingHorizontal: 20,
    borderBottomLeftRadius: 20,
    borderBottomRightRadius: 20,
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  headerTitle: {
    fontSize: 20, // Reduced for landscape
    fontWeight: "bold",
    color: "#fff",
  },
  menuButton: {
    width: 40, // Reduced for landscape
    height: 40, // Reduced for landscape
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
  mainContent: {
    flex: 1,
    flexDirection: 'row', // Horizontal layout for landscape
  },
  sidePanel: {
    width: '22%', // Width for filter panel in landscape
    paddingHorizontal: 10,
    paddingVertical: 10,
  },
  tableSection: {
    width: '78%', // Width for table in landscape
    paddingRight: 10,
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
    height: '100%',
  },
  datePickerContainer: {
    marginBottom: 10,
    width: '100%',
  },
  dateLabel: {
    fontSize: 13, // Reduced for landscape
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
    paddingHorizontal: 10, // Reduced for landscape
    paddingVertical: 8, // Reduced for landscape
    backgroundColor: "#f9f9f9",
  },
  dateText: {
    fontSize: 13, // Reduced for landscape
    color: "#333",
  },
  searchButton: {
    backgroundColor: "#009BA9",
    paddingVertical: 10, // Reduced for landscape
    paddingHorizontal: 15, // Reduced for landscape
    borderRadius: 8,
    alignItems: "center",
    justifyContent: "center",
    marginTop: 10,
    width: '100%',
  },
  searchButtonText: {
    color: "white",
    fontSize: 14, // Reduced for landscape
    fontWeight: "600",
  },
  tableContentWrapper: {
    flex: 1,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    width: '78%', // Match tableSection width
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  tableContainer: {
    minWidth: '100%',
    marginTop: '10',
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#0F4761",
    paddingVertical: 10, // Reduced for landscape
    paddingHorizontal: 8,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
  },
  headerCell: {
    fontSize: 13, // Reduced for landscape
    fontWeight: "bold",
    color: "white",
    paddingHorizontal: 8,
  },
  tableRow: {
    flexDirection: "row",
    backgroundColor: "white",
    paddingVertical: 12, // Reduced for landscape
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  cell: {
    fontSize: 13, // Reduced for landscape
    color: "#333",
    paddingHorizontal: 8,
  },
  expandedSection: {
    backgroundColor: "#f9f9f9",
    padding: 12, // Reduced for landscape
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  expandedHeader: {
    borderBottomWidth: 1,
    borderBottomColor: "#e0e0e0",
    paddingBottom: 8, // Reduced for landscape
    marginBottom: 10, // Reduced for landscape
  },
  expandedHeaderTitle: {
    fontSize: 14, // Reduced for landscape
    fontWeight: "600",
    color: "#009BA9",
  },
  detailsTableHeader: {
    flexDirection: "row",
    backgroundColor: "#e6f3f5",
    paddingVertical: 6, // Reduced for landscape
    paddingHorizontal: 5,
    borderRadius: 5,
  },
  detailHeaderCell: {
    fontSize: 12, // Reduced for landscape
    fontWeight: "bold",
    color: "#0F4761",
    paddingHorizontal: 5,
  },
  detailsRow: {
    flexDirection: "row",
    paddingVertical: 8, // Reduced for landscape
    paddingHorizontal: 5,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  detailCell: {
    fontSize: 12, // Reduced for landscape
    color: "#444",
    paddingHorizontal: 5,
  },
  expandedFooter: {
    marginTop: 10, // Reduced for landscape
    paddingTop: 8, // Reduced for landscape
    borderTopWidth: 1,
    borderTopColor: "#e0e0e0",
    alignItems: "flex-end",
  },
  expandedFooterText: {
    fontSize: 13, // Reduced for landscape
    fontWeight: "600",
    color: "#0F4761",
  },
  noDataContainer: {
    padding: 30, // Reduced for landscape
    alignItems: "center",
    justifyContent: "center",
    backgroundColor: "white",
    borderRadius: 10,
  },
  noDataText: {
    fontSize: 16, // Reduced for landscape
    color: "#666",
    marginTop: 15,
  },
  noDataSubText: {
    fontSize: 13, // Reduced for landscape
    color: "#999",
    marginTop: 5,
  },
})

export default PurchaseKnockOffSummary