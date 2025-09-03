"use client"

import AnimatedSidePanel from "@/components/AnimatedSidePanel";
import BusinessDatePicker from "@/components/BusinessDatePicker";
import CustomDropdown from "@/components/custom-dropdown";
import SearchInput from "@/components/search-input"; // Import SearchInput
import SideMenu from "@/components/SideMenu";
import { Ionicons, MaterialIcons } from "@expo/vector-icons";
import axios from "axios";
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

const PurchaseSummary = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isSidePanelOpen, setIsSidePanelOpen] = useState(true)
  const [isLoading, setIsLoading] = useState(false)
  const [fromDate, setFromDate] = useState(new Date(new Date().setDate(new Date().getDate() - 30)))
  const [toDate, setToDate] = useState(new Date())
  const [purchaseData, setPurchaseData] = useState([])
  const [searchQuery, setSearchQuery] = useState("") // New state for search query
  const { apiBaseUrl } = useAuth() // 🔑 get apiBaseUrl from auth
  const [expandedRows, setExpandedRows] = useState({})
  const [expandedSubGrids, setExpandedSubGrids] = useState({})
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const { selectedStone } = useAuth()

  // States for subgrid data
  const [orderDetails, setOrderDetails] = useState({})
  const [weightDetails, setWeightDetails] = useState({})
  const [goodsDeclarationDetails, setGoodsDeclarationDetails] = useState({})
  const [goodsReceivingDetails, setGoodsReceivingDetails] = useState({})
  const [overheadDetails, setOverheadDetails] = useState({})
  const [paymentDetails, setPaymentDetails] = useState({})
  const [salesDetails, setSalesDetails] = useState({})
  const [salesOverheadDetails, setSalesOverheadDetails] = useState({})

  // State for selected Mine Owner ID
  const [selectedMineOwnerId, setSelectedMineOwnerId] = useState(null)

  // const apiBaseUrl = "https://olm.genevathread.com/"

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

  const fetchPurchaseData = async () => {
    setIsLoading(true)
    try {
      const response = await axios.get(`${apiBaseUrl}/GetPurchases`)
      setPurchaseData(response.data)
      console.log("data is " + JSON.stringify(response.data))
    } catch (error) {
      console.error("Error fetching purchase data:", error)
      Alert.alert("Error", "Failed to load purchase data. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  useEffect(() => {
    fetchPurchaseData()
  }, [])

  // Convert a date string from DD/MM/YYYY format to a Date object
  const parseDate = (dateString) => {
    if (!dateString) return null
    const [day, month, year] = dateString.split("/")
    return new Date(`${year}-${month}-${day}`)
  }

  // Format a date as DD/MM/YYYY
  const formatDisplayDate = (date) => {
    if (!date) return ""
    const d = new Date(date)
    const day = String(d.getDate()).padStart(2, "0")
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const year = d.getFullYear()
    return `${day}/${month}/${year}`
  }

  const formatApiDate = (date) => {
    if (!date) return ""
    const d = new Date(date)
    const day = String(d.getDate()).padStart(2, "0")
    const month = String(d.getMonth() + 1).padStart(2, "0")
    const year = d.getFullYear()
    return `${year}-${month}-${day}`
  }

  const fetchSubGridData = async (PurchaseID, subgridType) => {
    try {
      let endpoint = ""
      let setterFunction = null

      switch (subgridType) {
        case "orderDetails":
          endpoint = `/GetPurchaseSummaryTransactions?PurchaseId=${PurchaseID}`
          setterFunction = (data) => setOrderDetails((prev) => ({ ...prev, [PurchaseID]: data }))
          break
        case "weightDetails":
          endpoint = `/GetPurchaseWeightSummaryTransactions?PurchaseId=${PurchaseID}`
          setterFunction = (data) => setWeightDetails((prev) => ({ ...prev, [PurchaseID]: data }))
          break
        case "goodsDeclaration":
          endpoint = `/GetPurchaseGoodsDeclarationTransactions?PurchaseId=${PurchaseID}`
          setterFunction = (data) => setGoodsDeclarationDetails((prev) => ({ ...prev, [PurchaseID]: data }))
          break
        case "goodsReceiving":
          endpoint = `/GetPurchaseGoodsReceivingTransactions?PurchaseId=${PurchaseID}`
          setterFunction = (data) => setGoodsReceivingDetails((prev) => ({ ...prev, [PurchaseID]: data }))
          break
        case "overheadDetails":
          endpoint = `/GetPurchaseOverSummaryTransactions?PurchaseId=${PurchaseID}`
          setterFunction = (data) => setOverheadDetails((prev) => ({ ...prev, [PurchaseID]: data }))
          break
        case "paymentDetails":
          endpoint = `/GetPurchasePaymentSummaryTransactions?PurchaseId=${PurchaseID}`
          setterFunction = (data) => setPaymentDetails((prev) => ({ ...prev, [PurchaseID]: data }))
          break
        case "salesDetails":
          endpoint = `/GetPurchaseSalesSummaryTransactions?PurchaseId=${PurchaseID}`
          setterFunction = (data) => {
            const dataArray = Array.isArray(data) ? data : [data]
            console.log("Fetched salesDetails data:", JSON.stringify(dataArray))
            setSalesDetails((prev) => ({ ...prev, [PurchaseID]: dataArray }))
          }
          break
        case "salesOverheadDetails":
          endpoint = `/GetPurchaseSalesOverheadSummaryTransactions?PurchaseId=${PurchaseID}`
          setterFunction = (data) => {
            const dataArray = Array.isArray(data) ? data : [data]
            setSalesOverheadDetails((prev) => ({ ...prev, [PurchaseID]: dataArray }))
          }
          break
        default:
          console.error("Unknown subgrid type:", subgridType)
          return
      }

      const response = await axios.get(`${apiBaseUrl}${endpoint}`)
      const responseData = response.data

      const dataArray = Array.isArray(responseData) ? responseData : [responseData]
      setterFunction(dataArray)

      console.log(`Fetched ${subgridType} data:`, dataArray)
    } catch (error) {
      console.error(`Error fetching ${subgridType} data:`, error)
    }
  }

  const handleSearch = async () => {
    setIsLoading(true)
    // Reset expanded rows when searching
    setExpandedRows({})
    setExpandedSubGrids({})

    try {
      // Format dates as DD/MM/YYYY for the API request
      const fromDateFormatted = formatDisplayDate(fromDate)
      const toDateFormatted = formatDisplayDate(toDate)

      const params = {
        fromDate: fromDateFormatted,
        toDate: toDateFormatted,
      }

      // Add selected mine owner to params if available
      if (selectedMineOwnerId) {
        params.mineOwnerId = selectedMineOwnerId
      }

      const response = await axios.get(`${apiBaseUrl}/GetPurchases`, { params })

      // Filter results based on date range if API doesn't support filtering
      const filteredData = response.data.filter((item) => {
        if (!item.EDate) return true

        const itemDate = parseDate(item.EDate)
        if (!itemDate) return true

        return itemDate >= fromDate && itemDate <= toDate
      })

      setPurchaseData(filteredData)
    } catch (error) {
      console.error("Error searching purchase data:", error)
      Alert.alert("Error", "Failed to search purchase data. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const toggleRowExpansion = (id) => {
    const newExpandedState = !expandedRows[id]

    setExpandedRows((prev) => ({
      ...prev,
      [id]: newExpandedState,
    }))

    if (newExpandedState) {
      // Fetch all subgrid data when row is expanded
      fetchSubGridData(id, "orderDetails")
    }
  }

  const toggleSubGridExpansion = (PurchaseID, subgridType) => {
    const key = `${PurchaseID}_${subgridType}`
    const newExpandedState = !expandedSubGrids[key]

    setExpandedSubGrids((prev) => ({
      ...prev,
      [key]: newExpandedState,
    }))

    if (newExpandedState) {
      fetchSubGridData(PurchaseID, subgridType)
    }
  }

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }
     const handleToggleSidePanel = () => {
    setIsSidePanelOpen(!isSidePanelOpen)
  }

  const isSubGridExpanded = (PurchaseID, subgridType) => {
    return expandedSubGrids[`${PurchaseID}_${subgridType}`] || false
  }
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

  // Function to handle print button click
  const handlePrint = (PurchaseID) => {
    const reportUrl = `http://155.133.23.125:7654/ReportViewer.aspx?Report='PurchaseOrderSummaryNew'&PurchaseID=${PurchaseID}`
    Linking.openURL(reportUrl).catch((err) => Alert.alert("Error", "Failed to open report: " + err.message))
  }

  // Helper function to safely render values
  const safeRender = (value, isNumber = false, decimals = 2) => {
    if (value === null || value === undefined) return isNumber ? "0.00" : "N/A"
    if (isNumber) {
      const num = Number.parseFloat(value)
      return isNaN(num) ? "0.00" : num.toFixed(decimals)
    }
    return String(value)
  }

  // Helper function to format currency
  const formatCurrency = (value, prefix = "") => {
    if (value === null || value === undefined) return `${prefix} 0.00`
    const num = Number.parseFloat(value)
    return isNaN(num)
      ? `${prefix} 0.00`
      : `${prefix} ${num.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
  }

  // Filter purchase data based on search query
  const filteredPurchaseData = useMemo(() => {
    if (!searchQuery) {
      return purchaseData;
    }
    const lowerCaseQuery = searchQuery.toLowerCase();
    return purchaseData.filter(item =>
      (item.PurchaseNo && String(item.PurchaseNo).toLowerCase().includes(lowerCaseQuery)) ||
      (item.MineOwnerName && String(item.MineOwnerName).toLowerCase().includes(lowerCaseQuery)) ||
      (item.MineName && String(item.MineName).toLowerCase().includes(lowerCaseQuery)) ||
      (item.ColourName && String(item.ColourName).toLowerCase().includes(lowerCaseQuery)) ||
      (item.LocationName && String(item.LocationName).toLowerCase().includes(lowerCaseQuery)) ||
      (item.OrderType && String(item.OrderType).toLowerCase().includes(lowerCaseQuery)) ||
      (item.FileNumber && String(item.FileNumber).toLowerCase().includes(lowerCaseQuery))
    );
  }, [purchaseData, searchQuery]);

  // Render the Purchase Order Details subgrid
  const renderOrderDetailsSubGrid = (PurchaseID) => {
    const data = orderDetails[PurchaseID] || []
    const isExpanded = isSubGridExpanded(PurchaseID, "orderDetails")

    return (
      <View style={styles.subGridContainer}>
        <TouchableOpacity
          style={styles.subGridHeader}
          onPress={() => toggleSubGridExpansion(PurchaseID, "orderDetails")}
        >
          <View style={styles.subGridHeaderTitleContainer}>
            <MaterialIcons
              name={isExpanded ? "keyboard-arrow-down" : "keyboard-arrow-right"}
              size={24}
              color="#009BA9"
            />
            <Text style={styles.subGridHeaderTitle}>Purchase Order Details</Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.subGridContent}>
            <View style={styles.subGridTableHeader}>
              <Text style={[styles.subGridHeaderCell, { width: 80 }]}>S.no</Text>
              <Text style={[styles.subGridHeaderCell, { width: 150 }]}>Product Name</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Size</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Price</Text>
            </View>

            <ScrollView style={styles.subGridScrollView}>
              {data.length > 0 ? (
                data.map((item, index) => (
                  <View key={index} style={styles.subGridRow}>
                    <Text style={[styles.subGridCell, { width: 80 }]}>{index + 1}</Text>
                    <Text style={[styles.subGridCell, { width: 150 }]}>{safeRender(item.ProductName)}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{safeRender(item.Size)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{formatCurrency(item.Price, "$")}</Text>
                  </View>
                ))
              ) : (
                <View style={styles.noDataRow}>
                  <Text style={styles.noDataText}>No order details available</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>
    )
  }

  // Render the Weight Details subgrid
  const renderWeightDetailsSubGrid = (PurchaseID) => {
    const data = weightDetails[PurchaseID] || []
    const isExpanded = isSubGridExpanded(PurchaseID, "weightDetails")

    return (
      <View style={styles.subGridContainer}>
        <TouchableOpacity
          style={styles.subGridHeader}
          onPress={() => toggleSubGridExpansion(PurchaseID, "weightDetails")}
        >
          <View style={styles.subGridHeaderTitleContainer}>
            <MaterialIcons
              name={isExpanded ? "keyboard-arrow-down" : "keyboard-arrow-right"}
              size={24}
              color="#009BA9"
            />
            <Text style={styles.subGridHeaderTitle}>Weight Details</Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.subGridContent}>
            <View style={styles.subGridTableHeader}>
              <Text style={[styles.subGridHeaderCell, { width: 80 }]}>S.No</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Date</Text>
              <Text style={[styles.subGridHeaderCell, { width: 150 }]}>Product Name</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Location</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Size</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Total Tons</Text>
            </View>

            <ScrollView style={styles.subGridScrollView}>
              {data.length > 0 ? (
                data.map((item, index) => (
                  <View key={index} style={styles.subGridRow}>
                    <Text style={[styles.subGridCell, { width: 80 }]}>{index + 1}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{formatAPIDate(item.EntryDate)}</Text>
                    <Text style={[styles.subGridCell, { width: 150 }]}>{safeRender(item.ProductName)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.Location)}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{safeRender(item.Size)}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{safeRender(item.TotalTons, true)}</Text>
                  </View>
                ))
              ) : (
                <View style={styles.noDataRow}>
                  <Text style={styles.noDataText}>No weight details available</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>
    )
  }

  // Render the Goods Declaration Details subgrid
  const renderGoodsDeclarationSubGrid = (PurchaseID) => {
    const data = goodsDeclarationDetails[PurchaseID] || []
    const isExpanded = isSubGridExpanded(PurchaseID, "goodsDeclaration")

    return (
      <View style={styles.subGridContainer}>
        <TouchableOpacity
          style={styles.subGridHeader}
          onPress={() => toggleSubGridExpansion(PurchaseID, "goodsDeclaration")}
        >
          <View style={styles.subGridHeaderTitleContainer}>
            <MaterialIcons
              name={isExpanded ? "keyboard-arrow-down" : "keyboard-arrow-right"}
              size={24}
              color="#009BA9"
            />
            <Text style={styles.subGridHeaderTitle}>Goods Declaration Details</Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.subGridContent}>
            <View style={styles.subGridTableHeader}>
              <Text style={[styles.subGridHeaderCell, { width: 80 }]}>S.No</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Date</Text>
              <Text style={[styles.subGridHeaderCell, { width: 150 }]}>Goods Declaration</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Location</Text>
              <Text style={[styles.subGridHeaderCell, { width: 150 }]}>GD Value</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Vehicle No</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Total Tons</Text>
            </View>

            <ScrollView style={styles.subGridScrollView}>
              {data.length > 0 ? (
                data.map((item, index) => (
                  <View key={index} style={styles.subGridRow}>
                    <Text style={[styles.subGridCell, { width: 80 }]}>{index + 1}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{formatAPIDate(item.EntryDate)}</Text>
                    <Text style={[styles.subGridCell, { width: 150 }]}>{safeRender(item.GoodsDeclarationNo)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.Location)}</Text>
                    <Text style={[styles.subGridCell, { width: 150 }]}>
                      {safeRender(item.GoodsDeclarationValue, true)}
                    </Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.VehicleNo)}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{safeRender(item.TotalTons, true)}</Text>
                  </View>
                ))
              ) : (
                <View style={styles.noDataRow}>
                  <Text style={styles.noDataText}>No goods declaration details available</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>
    )
  }

  // Render the Goods Receiving Details subgrid
  const renderGoodsReceivingSubGrid = (PurchaseID) => {
    const data = goodsReceivingDetails[PurchaseID] || []
    const isExpanded = isSubGridExpanded(PurchaseID, "goodsReceiving")

    return (
      <View style={styles.subGridContainer}>
        <TouchableOpacity
          style={styles.subGridHeader}
          onPress={() => toggleSubGridExpansion(PurchaseID, "goodsReceiving")}
        >
          <View style={styles.subGridHeaderTitleContainer}>
            <MaterialIcons
              name={isExpanded ? "keyboard-arrow-down" : "keyboard-arrow-right"}
              size={24}
              color="#009BA9"
            />
            <Text style={styles.subGridHeaderTitle}>Goods Receiving Details</Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.subGridContent}>
            <View style={styles.subGridTableHeader}>
              <Text style={[styles.subGridHeaderCell, { width: 80 }]}>S.No</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Date</Text>
              <Text style={[styles.subGridHeaderCell, { width: 150 }]}>Product Name</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Location</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Loading No</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Warehouse</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Size</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Received Qty</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Total Tons</Text>
              <Text style={[styles.subGridHeaderCell, { width: 80 }]}>Tons</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Rate</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Total Amount</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>No of Blocks</Text>
            </View>

            <ScrollView style={styles.subGridScrollView}>
              {" "}
              {/* Removed horizontal={true} */}
              {data.length > 0 ? (
                data.map((item, index) => (
                  <View key={index} style={styles.subGridRow}>
                    <Text style={[styles.subGridCell, { width: 80 }]}>{index + 1}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{formatAPIDate(item.EntryDate)}</Text>
                    <Text style={[styles.subGridCell, { width: 150 }]}>{safeRender(item.ProductName)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.Location)}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{safeRender(item.LoadingNo)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.Warehouse)}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{safeRender(item.Size)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>
                      {safeRender(item.TotalReceivedQuantity, true)}
                    </Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{safeRender(item.TotalTons, true)}</Text>
                    <Text style={[styles.subGridCell, { width: 80 }]}>{safeRender(item.Tons, true)}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{safeRender(item.Rate, true)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{formatCurrency(item.Amount)}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{safeRender(item.NoOfBlocks, true)}</Text>
                  </View>
                ))
              ) : (
                <View style={styles.noDataRow}>
                  <Text style={styles.noDataText}>No goods receiving details available</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>
    )
  }

  // Render the Purchase Overhead Details subgrid
  const renderOverheadDetailsSubGrid = (PurchaseID) => {
    const data = overheadDetails[PurchaseID] || []
    const isExpanded = isSubGridExpanded(PurchaseID, "overheadDetails")

    return (
      <View style={styles.subGridContainer}>
        <TouchableOpacity
          style={styles.subGridHeader}
          onPress={() => toggleSubGridExpansion(PurchaseID, "overheadDetails")}
        >
          <View style={styles.subGridHeaderTitleContainer}>
            <MaterialIcons
              name={isExpanded ? "keyboard-arrow-down" : "keyboard-arrow-right"}
              size={24}
              color="#009BA9"
            />
            <Text style={styles.subGridHeaderTitle}>Purchase Overhead Details</Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.subGridContent}>
            <View style={styles.subGridTableHeader}>
              <Text style={[styles.subGridHeaderCell, { width: 80 }]}>S.No</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Date</Text>
              <Text style={[styles.subGridHeaderCell, { width: 150 }]}>Account Title</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Total Amount</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Pay By</Text>
              <Text style={[styles.subGridHeaderCell, { width: 200 }]}>Remarks</Text>
            </View>

            <ScrollView style={styles.subGridScrollView}>
              {data.length > 0 ? (
                data.map((item, index) => (
                  <View key={index} style={styles.subGridRow}>
                    <Text style={[styles.subGridCell, { width: 80 }]}>{index + 1}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{formatAPIDate(item.EntryDate)}</Text>
                    <Text style={[styles.subGridCell, { width: 150 }]}>{safeRender(item.AccountTitle)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{formatCurrency(item.Amount)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.PayByTitle)}</Text>
                    <Text style={[styles.subGridCell, { width: 200 }]}>{safeRender(item.Remarks)}</Text>
                  </View>
                ))
              ) : (
                <View style={styles.noDataRow}>
                  <Text style={styles.noDataText}>No overhead details available</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>
    )
  }

  // Render the Payment Details subgrid
  const renderPaymentDetailsSubGrid = (PurchaseID) => {
    const data = paymentDetails[PurchaseID] || []
    const isExpanded = isSubGridExpanded(PurchaseID, "paymentDetails")

    return (
      <View style={styles.subGridContainer}>
        <TouchableOpacity
          style={styles.subGridHeader}
          onPress={() => toggleSubGridExpansion(PurchaseID, "paymentDetails")}
        >
          <View style={styles.subGridHeaderTitleContainer}>
            <MaterialIcons
              name={isExpanded ? "keyboard-arrow-down" : "keyboard-arrow-right"}
              size={24}
              color="#009BA9"
            />
            <Text style={styles.subGridHeaderTitle}>Payment Details</Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.subGridContent}>
            <View style={styles.subGridTableHeader}>
              <Text style={[styles.subGridHeaderCell, { width: 80 }]}>S.No</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Payment Date</Text>
              <Text style={[styles.subGridHeaderCell, { width: 150 }]}>Account Title</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Cheque No</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Cheque Date</Text>
              <Text style={[styles.subGridHeaderCell, { width: 200 }]}>Remarks</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Total Amount</Text>
            </View>

            <ScrollView style={styles.subGridScrollView}>
              {data.length > 0 ? (
                data.map((item, index) => (
                  <View key={index} style={styles.subGridRow}>
                    <Text style={[styles.subGridCell, { width: 80 }]}>{index + 1}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{formatAPIDate(item.EntryDate)}</Text>
                    <Text style={[styles.subGridCell, { width: 150 }]}>{safeRender(item.AccountTitle)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.ChequeNo)}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{formatAPIDate(item.ChequeDate)}</Text>
                    <Text style={[styles.subGridCell, { width: 200 }]}>{safeRender(item.Remarks)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{formatCurrency(item.Amount)}</Text>
                  </View>
                ))
              ) : (
                <View style={styles.noDataRow}>
                  <Text style={styles.noDataText}>No payment details available</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>
    )
  }

  // Render the Sales Details subgrid
  const renderSalesDetailsSubGrid = (PurchaseID) => {
    const data = salesDetails[PurchaseID] || []
    const isExpanded = isSubGridExpanded(PurchaseID, "salesDetails")

    return (
      <View style={styles.subGridContainer}>
        <TouchableOpacity
          style={styles.subGridHeader}
          onPress={() => toggleSubGridExpansion(PurchaseID, "salesDetails")}
        >
          <View style={styles.subGridHeaderTitleContainer}>
            <MaterialIcons
              name={isExpanded ? "keyboard-arrow-down" : "keyboard-arrow-right"}
              size={24}
              color="#009BA9"
            />
            <Text style={styles.subGridHeaderTitle}>Sales Details</Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.subGridContent}>
            <View style={styles.subGridTableHeader}>
              <Text style={[styles.subGridHeaderCell, { width: 80 }]}>S.No</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Date</Text>
              <Text style={[styles.subGridHeaderCell, { width: 150 }]}>Customer</Text>
              <Text style={[styles.subGridHeaderCell, { width: 150 }]}>Product Name</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Sales Type</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Size</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Block No</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Exchange Rate</Text>
              <Text style={[styles.subGridHeaderCell, { width: 80 }]}>Tons</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Rate per ton</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Amount USD</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Amount PKR</Text>
            </View>

            <ScrollView style={styles.subGridScrollView}>
              {" "}
              {/* Removed horizontal={true} */}
              {data.length > 0 ? (
                data.map((item, index) => (
                  <View key={index} style={styles.subGridRow}>
                    <Text style={[styles.subGridCell, { width: 80 }]}>{index + 1}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{formatAPIDate(item.EntryDate)}</Text>
                    <Text style={[styles.subGridCell, { width: 150 }]}>{safeRender(item.Customer)}</Text>
                    <Text style={[styles.subGridCell, { width: 150 }]}>{safeRender(item.ProductName)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.SalesType)}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{safeRender(item.Size)}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{safeRender(item.NoOfBlocks, true)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.ExchangeRate, true)}</Text>
                    <Text style={[styles.subGridCell, { width: 80 }]}>{safeRender(item.Tons, true)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.Rate, true)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{formatCurrency(item.Amount, "$")}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{formatCurrency(item.AmountPKR, "RS ")}</Text>
                  </View>
                ))
              ) : (
                <View style={styles.noDataRow}>
                  <Text style={styles.noDataText}>No sales details available</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>
    )
  }

  // Render the Sales Overhead Details subgrid
  const renderSalesOverheadSubGrid = (PurchaseID) => {
    const data = salesOverheadDetails[PurchaseID] || []
    const isExpanded = isSubGridExpanded(PurchaseID, "salesOverheadDetails")

    return (
      <View style={styles.subGridContainer}>
        <TouchableOpacity
          style={styles.subGridHeader}
          onPress={() => toggleSubGridExpansion(PurchaseID, "salesOverheadDetails")}
        >
          <View style={styles.subGridHeaderTitleContainer}>
            <MaterialIcons
              name={isExpanded ? "keyboard-arrow-down" : "keyboard-arrow-right"}
              size={24}
              color="#009BA9"
            />
            <Text style={styles.subGridHeaderTitle}>Sales Overhead Details</Text>
          </View>
        </TouchableOpacity>

        {isExpanded && (
          <View style={styles.subGridContent}>
            <View style={styles.subGridTableHeader}>
              <Text style={[styles.subGridHeaderCell, { width: 80 }]}>S.No</Text>
              <Text style={[styles.subGridHeaderCell, { width: 100 }]}>Date</Text>
              <Text style={[styles.subGridHeaderCell, { width: 150 }]}>Expense Account</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Pay By</Text>
              <Text style={[styles.subGridHeaderCell, { width: 200 }]}>Remarks</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Exchange Rate</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Amount USD</Text>
              <Text style={[styles.subGridHeaderCell, { width: 120 }]}>Amount PKR</Text>
            </View>

            <ScrollView style={styles.subGridScrollView}>
              {" "}
              {/* Removed horizontal={true} */}
              {data.length > 0 ? (
                data.map((item, index) => (
                  <View key={index} style={styles.subGridRow}>
                    <Text style={[styles.subGridCell, { width: 80 }]}>{index + 1}</Text>
                    <Text style={[styles.subGridCell, { width: 100 }]}>{formatAPIDate(item.EntryDate)}</Text>
                    <Text style={[styles.subGridCell, { width: 150 }]}>{safeRender(item.AccountTitle)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.PayByTitle)}</Text>
                    <Text style={[styles.subGridCell, { width: 200 }]}>{safeRender(item.Remarks)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{safeRender(item.ExchangeRate, true)}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{formatCurrency(item.Amount, "$")}</Text>
                    <Text style={[styles.subGridCell, { width: 120 }]}>{formatCurrency(item.AmountPKR, "RS ")}</Text>
                  </View>
                ))
              ) : (
                <View style={styles.noDataRow}>
                  <Text style={styles.noDataText}>No sales overhead details available</Text>
                </View>
              )}
            </ScrollView>
          </View>
        )}
      </View>
    )
  }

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
          <Text style={styles.headerTitle}>Purchase Summary</Text>

          {/* Search Input - Right */}
          <View style={styles.searchWrapper}>
            <SearchInput
              placeholder="Search"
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
                label="Mine Owner:"
               apiEndpoint={apiBaseUrl ? `${apiBaseUrl}/GetMineOwnersNew` : null} // 👈 use dynamic base URL
                onSelect={setSelectedMineOwnerId}
                selectedValue={selectedMineOwnerId}
                displayKey="Name"
                valueKey="ID"
                placeholder="Select Mine Owner"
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
            <Text style={styles.totalRecordsText}>Total Records: {filteredPurchaseData.length}</Text>
            {/* Shared Horizontal ScrollView */}
            <ScrollView style={styles.tableContentWrapper} horizontal={true} showsHorizontalScrollIndicator={true}>
              <View style={[styles.tableContainer, { minWidth: 2200 }]}>
                {/* Sticky Table Header */}
                <View style={styles.tableHeader}>
                  <Text style={[styles.headerCell, { width: 50 }]}>S.No.</Text> {/* New S.No. column */}
                  <Text style={[styles.headerCell, { width: 80 }]}>Actions</Text> {/* Moved to first */}
                  <Text style={[styles.headerCell, { width: 100 }]}>Date</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Order Type</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Contractor Title</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Group</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Purchase No</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>File Number</Text>
                  <Text style={[styles.headerCell, { width: 150 }]}>Mine Owner Title</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Mine</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Colour</Text>
                  <Text style={[styles.headerCell, { width: 100 }]}>Wastage Tons</Text>
                  <Text style={[styles.headerCell, { width: 100 }]}>Total Tons</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Tons Received</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Balance Weight</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Overheads</Text>
                  <Text style={[styles.headerCell, { width: 130 }]}>Purchase Amount</Text>
                  <Text style={[styles.headerCell, { width: 130 }]}>Paid Amount</Text>
                  <Text style={[styles.headerCell, { width: 150 }]}>Remaining Balance</Text>
                  <Text style={[styles.headerCell, { width: 120 }]}>Landing Cost</Text>
                  <Text style={[styles.headerCell, { width: 130 }]}>Kanta Location</Text>
                  
                </View>

                {/* Vertically Scrollable Table Body */}
                <ScrollView style={{ maxHeight: 500 }}>
                  {filteredPurchaseData.length > 0 ? (
                    filteredPurchaseData.map((item, index) => (
                      <View key={item.id || item.PurchaseID}>
                        <TouchableOpacity
                          style={styles.tableRow}
                          onPress={() => toggleRowExpansion(item.id || item.PurchaseID)}
                        >
                          <Text style={[styles.cell, { width: 50 }]}>{index + 1}</Text>
                          {/* Actions Column - Moved to first */}
                          <View
                            style={[
                              styles.cell,
                              {
                                width: 80,
                                flexDirection: "row",
                                justifyContent: "space-around",
                                alignItems: "center",
                              },
                            ]}
                          >
                            <TouchableOpacity
                              onPress={(e) => {
                                e.stopPropagation()
                                handlePrint(item.id || item.PurchaseID)
                              }}
                              style={styles.printButton}
                            >
                              <Ionicons name="print" size={20} color="#009BA9" />
                            </TouchableOpacity>
                            <MaterialIcons
                              name={expandedRows[item.id || item.PurchaseID] ? "expand-less" : "expand-more"}
                              size={24}
                              color="#009BA9"
                            />
                          </View>
                          {/* S.No. Column - New */}

                          <Text style={[styles.cell, { width: 100 }]}> {safeRender(item.EDate)}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.OrderType)}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.ContractTitle)}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.GroupTitle)}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.PurchaseNo)}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.FileNumber)}</Text> 
                          <Text style={[styles.cell, { width: 150 }]} numberOfLines={1}>
                            {safeRender(item.MineOwnerName)}
                          </Text>
                          <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.MineName)}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.ColourName)}</Text>
                          <Text style={[styles.cell, { width: 100 }]}>{safeRender(item.WastageTons, true)}</Text>
                          <Text style={[styles.cell, { width: 100 }]}>{safeRender(item.TotalTons, true)}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.TonsReceived, true)}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.BalanceWeight, true)}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{safeRender(item.Overheads, true)}</Text>
                          <Text style={[styles.cell, { width: 130 }]}>{formatCurrency(item.PurchaseAmount)}</Text>
                          <Text style={[styles.cell, { width: 130 }]}>{formatCurrency(item.PaidAmount)}</Text>
                          <Text style={[styles.cell, { width: 150 }]}>{formatCurrency(item.BalanceAmount)}</Text>
                          <Text style={[styles.cell, { width: 120 }]}>{formatCurrency(item.TotalLandingCost)}</Text>
                          <Text style={[styles.cell, { width: 130 }]}>{safeRender(item.LocationName)}</Text>
                        </TouchableOpacity>

                        {expandedRows[item.id || item.PurchaseID] && (
                          <View style={styles.expandedSection}>
                            <View style={styles.expandedHeader}>
                              <Text style={styles.expandedHeaderTitle}>
                                Details for Purchase {safeRender(item.PurchaseNo)}
                              </Text>
                            </View>

                            {/* Render Sub-Grids */}
                            {renderOrderDetailsSubGrid(item.id || item.PurchaseID)}
                            {renderWeightDetailsSubGrid(item.id || item.PurchaseID)}
                            {renderGoodsDeclarationSubGrid(item.id || item.PurchaseID)}
                            {renderGoodsReceivingSubGrid(item.id || item.PurchaseID)}
                            {renderOverheadDetailsSubGrid(item.id || item.PurchaseID)}
                            {renderPaymentDetailsSubGrid(item.id || item.PurchaseID)}
                            {renderSalesDetailsSubGrid(item.id || item.PurchaseID)}
                            {renderSalesOverheadSubGrid(item.id || item.PurchaseID)}

                            <View style={styles.expandedFooter}>
                              <Text style={styles.expandedFooterText}>
                                Purchase ID: {safeRender(item.id || item.PurchaseID)}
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
    width: 240, // adjust as needed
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
    height: "100%",
  },
  datePickerContainer: {
    marginBottom: 10,
    width: "100%",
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
    width: "100%",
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
    width: "78%", // Match tableSection width
  },
  loadingText: {
    marginTop: 10,
    fontSize: 16,
    color: "#666",
  },
  tableContainer: {
    // minWidth adjusted inline for new columns
    marginTop: 10,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#0F4761",
    paddingVertical: 10,
    paddingHorizontal: 8,
    borderTopLeftRadius: 10,
    borderTopRightRadius: 10,
    zIndex: 10,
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

  // Subgrid styles
  subGridContainer: {
    marginVertical: 6,
    backgroundColor: "white",
    borderRadius: 8,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  subGridHeader: {
    backgroundColor: "#e6f3f5",
    paddingVertical: 8,
    paddingHorizontal: 12,
  },
  subGridHeaderTitleContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  subGridHeaderTitle: {
    fontSize: 14,
    fontWeight: "600",
    color: "#0F4761",
    marginLeft: 5,
  },
  subGridContent: {
    paddingBottom: 8,
  },
  subGridTableHeader: {
    flexDirection: "row",
    backgroundColor: "#f0f8fa",
    paddingVertical: 8,
    paddingHorizontal: 8,
  },
  subGridHeaderCell: {
    fontSize: 12,
    fontWeight: "bold",
    color: "#0F4761",
    paddingHorizontal: 5,
  },
  subGridScrollView: {
    maxHeight: 200,
  },
  subGridRow: {
    flexDirection: "row",
    paddingVertical: 8,
    paddingHorizontal: 8,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  subGridCell: {
    fontSize: 12,
    color: "#444",
    paddingHorizontal: 5,
  },
  noDataRow: {
    paddingVertical: 15,
    alignItems: "center",
    justifyContent: "center",
  },
  // New style for the print button
  printButton: {
    padding: 5,
    borderRadius: 5,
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

export default PurchaseSummary
