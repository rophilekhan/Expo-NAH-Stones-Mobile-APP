"use client"

import SearchInput from "@/components/search-input"; // Import SearchInput
import SideMenu from "@/components/SideMenu";
import { useAuth } from "@/context/AuthContext";
import { Ionicons } from "@expo/vector-icons";
import axios from "axios";
import * as ScreenOrientation from "expo-screen-orientation";
import { useEffect, useMemo, useState } from "react"; // Import useMemo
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
} from "react-native";
import { SafeAreaView } from "react-native-safe-area-context";

const ChartOfAccounts = () => {
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isLoading, setIsLoading] = useState(true)
  const [screenWidth, setScreenWidth] = useState(Dimensions.get("window").width)
  const [accountsData, setAccountsData] = useState([])
  const [error, setError] = useState(null)
  const [searchQuery, setSearchQuery] = useState("") // New search state
  const { apiBaseUrl } = useAuth()
  const API_BASE_URL = apiBaseUrl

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

    // Fetch data on component mount
    fetchChartOfAccounts()

    // Unlock orientation when component unmounts
    return () => {
      ScreenOrientation.unlockAsync()
      // Clean up dimension listener
      dimensionsHandler.remove()
    }
  }, [])

  const fetchChartOfAccounts = async () => {
    setIsLoading(true)
    try {
      const url = `${API_BASE_URL}/GetChartOfAccountsWithAccountCodeNew` // Corrected API endpoint

      const response = await axios.get(url)

      if (response.data && Array.isArray(response.data)) {
        setAccountsData(response.data)
      } else {
        setAccountsData([])
      }
    } catch (error) {
      console.error("Error fetching chart of accounts:", error)
      Alert.alert("Error", "Failed to fetch chart of accounts. Please try again later.")
      setAccountsData([])
    } finally {
      setIsLoading(false)
    }
  }

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }

  // Helper function to get indentation based on account level
  const getIndentation = (level) => {
    return { paddingLeft: (level - 1) * 20 }
  }

  // Helper function to get background color based on account level
  const getLevelBackgroundColor = (level) => {
    switch (level) {
      case 1:
        return { backgroundColor: "#f0f8ff" } // Light blue for top level
      case 2:
        return { backgroundColor: "#f5f5f5" } // Light gray for second level
      case 3:
        return { backgroundColor: "#fafafa" } // Lighter gray for third level
      default:
        return { backgroundColor: "white" } // White for deeper levels
    }
  }

  // Helper function to get font weight based on account level
  const getLevelFontWeight = (level) => {
    switch (level) {
      case 1:
        return { fontWeight: "bold" }
      case 2:
        return { fontWeight: "600" }
      default:
        return { fontWeight: "normal" }
    }
  }

  // Helper function to safely render the running balance
  const renderRunningBalance = (balance) => {
    if (balance === null || balance === undefined) return "0.00"

    try {
      const num = Number.parseFloat(balance)
      return num.toLocaleString("en-US", {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      })
    } catch (e) {
      return "0.00"
    }
  }

  // Filtered data based on search query
  const filteredAccountsData = useMemo(() => {
    if (!searchQuery) {
      return accountsData
    }
    const lowerCaseQuery = searchQuery.toLowerCase()
    return accountsData.filter(
      (account) =>
        (account.AccountCode && String(account.AccountCode).toLowerCase().includes(lowerCaseQuery)) ||
        (account.AccountTitle && String(account.AccountTitle).toLowerCase().includes(lowerCaseQuery)) ||
        (account.Level && String(account.Level).toLowerCase().includes(lowerCaseQuery)) ||
        (account.GeneralDetail && String(account.GeneralDetail).toLowerCase().includes(lowerCaseQuery)) ||
        (account.RunningBalance && String(account.RunningBalance).toLowerCase().includes(lowerCaseQuery)),
    )
  }, [accountsData, searchQuery])

  const renderTableContent = () => {
    if (error) {
      return (
        <View style={styles.noDataContainer}>
          <Ionicons name="alert-circle-outline" size={48} color="#E74C3C" />
          <Text style={styles.errorText}>{error}</Text>
          <TouchableOpacity style={styles.retryButton} onPress={fetchChartOfAccounts}>
            <Text style={styles.retryButtonText}>Retry</Text>
          </TouchableOpacity>
        </View>
      )
    }

    if (!Array.isArray(filteredAccountsData) || filteredAccountsData.length === 0) {
      return (
        <View style={styles.noDataContainer}>
          <Ionicons name="document-text-outline" size={48} color="#ccc" />
          <Text style={styles.noDataText}>No accounts available</Text>
          <Text style={styles.noDataSubText}>The chart of accounts is empty or does not match your search</Text>
        </View>
      )
    }

    return (
      <ScrollView style={styles.tableContentWrapper}>
        {filteredAccountsData.map((account, index) => (
          <View
            key={account.ID || index}
            style={[styles.tableRow, getLevelBackgroundColor(account.Level), index % 2 === 0 ? styles.evenRow : null]}
          >
            <Text style={[styles.cell, { width: 200 }, getLevelFontWeight(account.Level)]}>
              {account.AccountCode || "-"}
            </Text>
            <Text
              style={[
                styles.cell,
                { flex: 1 },
                getIndentation(account.Level || 1),
                getLevelFontWeight(account.Level || 1),
              ]}
              numberOfLines={1}
            >
              {account.AccountTitle || "-"}
            </Text>
            <Text style={[styles.cell, { width: 100 }]}>{account.Level || "-"}</Text>
            <Text style={[styles.cell, { width: 100 }]}>{account.GeneralDetail === "G" ? "General" : "Detail"}</Text>
            <Text
              style={[
                styles.cell,
                { width: 150, textAlign: "right" },
                account.RunningBalance !== 0 ? styles.balanceHighlight : null,
              ]}
            >
              {renderRunningBalance(account.RunningBalance)}
            </Text>
          </View>
        ))}
      </ScrollView>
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
          <Text style={styles.headerTitle}>Chart of Accounts</Text>

          {/* Search Input - Right */}
          <View style={styles.searchWrapper}>
            <SearchInput placeholder="Search" value={searchQuery} onChangeText={setSearchQuery} />
          </View>
        </View>
      </View>

      <View style={styles.mainContent}>
        {isLoading ? (
          <View style={styles.loadingContainer}>
            <ActivityIndicator color="#009BA9" size="large" />
            <Text style={styles.loadingText}>Loading chart of accounts...</Text>
          </View>
        ) : (
          <View style={styles.tableContainer}>
            <View style={styles.tableHeader}>
              <Text style={[styles.headerCell, { width: 200 }]}>Account Code</Text>
              <Text style={[styles.headerCell, { flex: 1 }]}>Account Title</Text>
              <Text style={[styles.headerCell, { width: 100 }]}>Level</Text>
              <Text style={[styles.headerCell, { width: 100 }]}>Type</Text>
              <Text style={[styles.headerCell, { width: 150 }]}>Running Balance</Text>
            </View>

            {renderTableContent()}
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
    paddingHorizontal: 10, // Adjusted for consistency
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
    fontSize: 18, // Adjusted for consistency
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
    width: 240, // adjust as needed
    marginLeft: 10,
  },
  mainContent: {
    flex: 1,
    padding: 10,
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
    flex: 1,
    backgroundColor: "white",
    borderRadius: 10,
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  tableHeader: {
    flexDirection: "row",
    backgroundColor: "#0F4761",
    paddingVertical: 12,
    paddingHorizontal: 15,
  },
  headerCell: {
    fontSize: 14,
    fontWeight: "bold",
    color: "white",
    paddingHorizontal: 8,
  },
  tableContentWrapper: {
    flex: 1,
  },
  tableRow: {
    flexDirection: "row",
    paddingVertical: 10,
    paddingHorizontal: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
    alignItems: "center",
  },
  evenRow: {
    backgroundColor: "rgba(0,0,0,0.02)",
  },
  cell: {
    fontSize: 13,
    color: "#333",
    paddingHorizontal: 8,
  },
  balanceHighlight: {
    color: "#009BA9",
    fontWeight: "600",
  },
  noDataContainer: {
    padding: 50,
    alignItems: "center",
    justifyContent: "center",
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
  errorText: {
    fontSize: 16,
    color: "#E74C3C",
    marginTop: 15,
    textAlign: "center",
  },
  retryButton: {
    marginTop: 20,
    backgroundColor: "#009BA9",
    paddingVertical: 10,
    paddingHorizontal: 20,
    borderRadius: 8,
  },
  retryButtonText: {
    color: "white",
    fontSize: 14,
    fontWeight: "600",
  },
})

export default ChartOfAccounts
