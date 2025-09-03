"use client"

import SideMenu from "@/components/SideMenu"
import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import * as ScreenOrientation from "expo-screen-orientation"
import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Alert,
  BackHandler,
  Dimensions,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"
import { LineChart } from "react-native-chart-kit"
import ConfirmationModal from "../components/ConfirmationModal"
import { useAuth } from "../context/AuthContext"

// Responsive helpers
const baseWidth = 375 // Reference width for scaling (e.g., iPhone 8 width)
const scale = Dimensions.get("window").width / baseWidth

const responsiveSize = (size) => Math.round(size * scale)
const responsiveFontSize = (size) => Math.round(size * scale)

const MovementLineChart = ({ data, title }) => {
  const chartWidth = Dimensions.get("window").width - responsiveSize(40) // Adjusted for padding

  if (!data || data.length === 0) {
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{title}</Text>
        <View style={[styles.chartContent, styles.loadingContainer]}>
          <ActivityIndicator color="#4A9FFF" size="large" />
          <Text style={styles.loadingText}>Loading chart data...</Text>
        </View>
      </View>
    )
  }

  const chartData = {
    labels: data.map((item) => item.label),
    datasets: [
      {
        data: data.map((item) => item.value),
        color: (opacity = 1) => `rgba(74, 159, 255, ${opacity})`,
        strokeWidth: 2,
      },
    ],
    legend: ["Sales"],
  }

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>{title}</Text>
      <View style={styles.chartContent}>
        <LineChart
          data={chartData}
          width={chartWidth}
          height={responsiveSize(200)}
          yAxisLabel="$"
          chartConfig={{
            backgroundColor: "#fff",
            backgroundGradientFrom: "#fff",
            backgroundGradientTo: "#fff",
            decimalPlaces: 0,
            color: (opacity = 1) => `rgba(74, 159, 255, ${opacity})`,
            labelColor: (opacity = 1) => `rgba(102, 102, 102, ${opacity})`,
            style: { borderRadius: responsiveSize(16) },
            propsForDots: {
              r: String(responsiveSize(4)),
              strokeWidth: String(responsiveSize(2)),
              stroke: "#4A9FFF",
            },
            propsForLabels: {
              fontSize: responsiveFontSize(10),
            },
          }}
          bezier
          style={{ marginVertical: responsiveSize(8), borderRadius: responsiveSize(16) }}
        />
      </View>
    </View>
  )
}

const MonthlyBarChart = ({ data, title, totalSales }) => {
  if (!data || data.length === 0) {
    return (
      <View style={styles.chartContainer}>
        <Text style={styles.chartTitle}>{title}</Text>
        <View style={[styles.chartContent, styles.loadingContainer]}>
          <ActivityIndicator color="#4A9FFF" size="small" />
          <Text style={styles.loadingText}>Loading chart data...</Text>
        </View>
      </View>
    )
  }

  // Calculate dynamic width for the bar chart content
  const minBarWidth = responsiveSize(60) // Minimum width for each bar container
  const totalContentWidth = Math.max(Dimensions.get("window").width - responsiveSize(40), data.length * minBarWidth)

  return (
    <View style={styles.chartContainer}>
      <Text style={styles.chartTitle}>{title}</Text>
      <ScrollView horizontal showsHorizontalScrollIndicator={true} style={styles.chartContent}>
        <View style={[styles.verticalChart, { width: totalContentWidth }]}>
          <View style={styles.verticalBars}>
            {data.map((item, index) => (
              <View key={index} style={[styles.verticalBarContainer, { width: minBarWidth }]}>
                <Text style={styles.barValue}>$ {item.value.toLocaleString()}</Text>
                <View
                  style={[
                    styles.verticalBar,
                    {
                      height: `${(item.value / Math.max(...data.map((d) => d.value))) * 80}%`,
                      backgroundColor: item.color || "#4A9FFF",
                    },
                  ]}
                />
                <Text style={styles.xAxisLabel}>{item.label}</Text>
              </View>
            ))}
          </View>
        </View>
      </ScrollView>
      <View style={styles.chartLegend}>
        <View style={styles.legendItem}>
          <View style={[styles.legendColor, { backgroundColor: "#4A9FFF" }]} />
          <Text style={styles.legendText}>Total Sales: $ {totalSales}</Text>
        </View>
      </View>
    </View>
  )
}

const DashboardScreen = ({ username }) => {
  const [logoutModalVisible, setLogoutModalVisible] = useState(false)
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const { logout } = useAuth()
  const { apiBaseUrl } = useAuth()

  // State for API data
  const [salesData, setSalesData] = useState(null)
  const [purchasesData, setPurchasesData] = useState(null)
  const [expensesData, setExpensesData] = useState(null)
  const [pettyCashData, setPettyCashData] = useState(null)
  const [salesChartData, setSalesChartData] = useState([])
  const [monthlySalesData, setMonthlySalesData] = useState([])
  const [isLoading, setIsLoading] = useState(true)

  // Force portrait orientation when component mounts
  useEffect(() => {
    const lockOrientation = async () => {
      try {
        await ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT_UP)
      } catch (error) {
        console.error("Failed to lock orientation:", error)
      }
    }
    lockOrientation()

    // Unlock orientation when component unmounts
    return () => {
      ScreenOrientation.unlockAsync()
    }
  }, [])

  // Fetch data from APIs

useEffect(() => {
  // const { apiBaseUrl } = useAuth() // 🔑 get apiBaseUrl from auth

  const fetchData = async () => {
    if (!apiBaseUrl) {
      console.log("API base URL not set yet")
      return
    }

    setIsLoading(true)
    try {
      console.log("Fetching data using:", apiBaseUrl)

      // Sales Data
      const salesResponse = await axios.get(`${apiBaseUrl}/GetSalesData`)
      setSalesData(salesResponse.data)
      // console.log("Sales data:", salesResponse.data)

      // Purchases Data
      const purchasesResponse = await axios.get(`${apiBaseUrl}/GetPurchasesData`)
      setPurchasesData(purchasesResponse.data)
      // console.log("Purchases data:", purchasesResponse.data)

      // Expenses Data
      const expensesResponse = await axios.get(`${apiBaseUrl}/GetExpensesData`)
      setExpensesData(expensesResponse.data)
      // console.log("Expenses data:", expensesResponse.data)

      // Petty Cash Data
      const pettyCashResponse = await axios.get(`${apiBaseUrl}/GetPettyCashData`)
      setPettyCashData(pettyCashResponse.data)
      // console.log("Petty cash data:", pettyCashResponse.data)

      // Sales Chart Data
      const salesChartResponse = await axios.get(`${apiBaseUrl}/GetSalesChartData`)
      if (Array.isArray(salesChartResponse.data)) {
        const formatted = salesChartResponse.data.map((item) => ({
          label: getMonthName(item.Month),
          value: item.TotalSales,
        }))
        setSalesChartData(formatted)
        // console.log("Sales chart data:", formatted)
      }

      // Monthly Sales Data
      const monthlySalesResponse = await axios.get(`${apiBaseUrl}/GetMonthlySalesData`)
      if (Array.isArray(monthlySalesResponse.data)) {
        const formatted = monthlySalesResponse.data.map((item) => ({
          label: getMonthName(item.Month),
          value: item.TotalSales,
        }))
        setMonthlySalesData(formatted)
        // console.log("Monthly sales data:", formatted)
      }
    } catch (error) {
      console.error("Error fetching dashboard data:", error)
    } finally {
      setIsLoading(false)
    }
  }

  fetchData()
}, [])


  // Helper function to get month name from month number
  const getMonthName = (monthNumber) => {
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"]
    return months[monthNumber - 1] || `M${monthNumber}`
  }

  // Format currency
  const formatCurrency = (amount) => {
    if (amount === null || amount === undefined) return "$ 0.00"
    const num = Number.parseFloat(amount)
    if (isNaN(num)) return "$ 0.00"
    return `$ ${num.toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    })}`
  }

  // Format percentage change
 const formatPercentChange = (percentChange) => {
  // Handle null, undefined, empty, or invalid types
  if (percentChange === null || percentChange === undefined || percentChange === "") return "+0.00"

  // Ensure it's a string for regex cleanup
  const cleanedValue = String(percentChange).replace(/[^\d.-]/g, "")

  // Convert to float
  const num = parseFloat(cleanedValue)

  // If conversion fails, return default
  if (isNaN(num)) return "+0.00"

  // Return formatted with sign
  return num >= 0 ? `+${num.toFixed(2)}` : `${num.toFixed(2)}`
}


  // Determine change type based on percentage
  const getChangeType = (percentChange) => {
  if (percentChange === null || percentChange === undefined || percentChange === "") return "neutral"

  // Remove any non-numeric characters except dot and minus
  const cleaned = String(percentChange).replace(/[^\d.-]/g, "")
  const num = parseFloat(cleaned)

  if (isNaN(num)) return "neutral"
  if (num > 0) return "up"
  if (num < 0) return "down"
  return "neutral"
}


  // Get trend text based on percentage change
  const getTrendText = () => {
    return "Since last month"
  }

  // Calculate total sales for monthly chart
  const totalSales =
    monthlySalesData.length > 0 ? monthlySalesData.reduce((sum, month) => sum + month.value, 0).toLocaleString() : "0"

  useEffect(() => {
    // Handle back button press
    const backAction = () => {
      Alert.alert(
        "Exit App",
        "Are you sure you want to exit the app?",
        [
          {
            text: "Cancel",
            onPress: () => null,
            style: "cancel",
          },
          {
            text: "Yes",
            onPress: () => BackHandler.exitApp(),
          },
        ],
        { cancelable: false },
      )
      return true // Prevents default back button behavior
    }
    // Add event listener for hardware back press
    const backHandler = BackHandler.addEventListener("hardwareBackPress", backAction)
    // Clean up the event listener when component unmounts
    return () => backHandler.remove()
  }, [])

  const statsData = [
    {
      title: "Sales",
      amount: salesData ? formatCurrency(salesData.totalSales) : "$ --",
      percentChange: salesData ? formatPercentChange(salesData.percentageChange) : "+0.00",
      changeType: salesData ? getChangeType(salesData.percentageChange) : "neutral",
      trendText: salesData ? getTrendText(salesData.percentageChange) : "No change",
      icon: "cart-outline",
      backgroundColor: "#f0f6ff",
      iconColor: "#6098ff",
    },
    {
      title: "Purchases",
      amount: purchasesData ? formatCurrency(purchasesData.totalPurchases) : "$ --",
      percentChange: purchasesData ? formatPercentChange(purchasesData.percentageChange) : "+0.00",
      changeType: purchasesData ? getChangeType(purchasesData.percentageChange) : "neutral",
      trendText: purchasesData ? getTrendText(purchasesData.percentageChange) : "No change",
      icon: "bag-check-outline",
      backgroundColor: "#f0fff6",
      iconColor: "#4CAF50",
    },
    {
      title: "Expenses",
      amount: expensesData ? formatCurrency(expensesData.totalExpenses) : "$ --",
      percentChange: expensesData ? formatPercentChange(expensesData.percentageChange) : "+0.00",
      changeType: expensesData ? getChangeType(expensesData.percentageChange) : "neutral",
      trendText: expensesData ? getTrendText(expensesData.percentageChange) : "No change",
      icon: "cash-outline",
      backgroundColor: "#fff6f0",
      iconColor: "#FF9800",
    },
    {
      title: "Petty Cash",
      amount: pettyCashData ? formatCurrency(pettyCashData.pettyCash) : "$ --",
      percentChange: pettyCashData ? formatPercentChange(pettyCashData.percentageChange) : "+0.00",
      changeType: pettyCashData ? getChangeType(pettyCashData.percentageChange) : "neutral",
      trendText: pettyCashData ? getTrendText(pettyCashData.percentageChange) : "No change",
      icon: "wallet-outline",
      backgroundColor: "#f6f0ff",
      iconColor: "#9C27B0",
    },
  ]

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }

  const handleLogout = () => {
    setLogoutModalVisible(true)
  }

  const confirmLogout = () => {
    setLogoutModalVisible(false)
    logout()
  }

  const cancelLogout = () => {
    setLogoutModalVisible(false)
  }

  return (
    
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Hi {username || "Hassan"}</Text>
          </View>
          <TouchableOpacity style={styles.menuButton} onPress={handleToggleSideMenu}>
            <Ionicons name="menu" size={responsiveSize(24)} color="white" />
          </TouchableOpacity>
        </View>
      </View>
      <ScrollView style={styles.content}>
        <View style={styles.statsContainer}>
          {statsData.map((stat, index) => (
            <View key={index} style={[styles.statCard, { backgroundColor: stat.backgroundColor }]}>
              <View style={styles.statHeader}>
                <Text style={styles.statTitle}>{stat.title}</Text>
                <View style={[styles.iconContainer, { backgroundColor: stat.iconColor + "20" }]}>
                  <Ionicons name={stat.icon} size={responsiveSize(20)} color={stat.iconColor} />
                </View>
              </View>
              {isLoading ? (
                <ActivityIndicator color={stat.iconColor} size="small" style={{ marginVertical: responsiveSize(10) }} />
              ) : (
                <Text style={styles.statAmount}>{stat.amount}</Text>
              )}
              <View style={styles.statFooter}>
                <Text
                  style={[
                    styles.statPercentage,
                    stat.changeType === "up"
                      ? styles.statUp
                      : stat.changeType === "down"
                        ? styles.statDown
                        : styles.statNeutral,
                  ]}
                >
                  {stat.changeType === "up" ? "↑ " : stat.changeType === "down" ? "↓ " : ""}
                  {stat.percentChange}%
                </Text>
                <Text style={styles.statPeriod}>{stat.trendText}</Text>
              </View>
            </View>
          ))}
        </View>
        <MovementLineChart data={salesChartData} title="Recent Movement" />
        <MonthlyBarChart data={monthlySalesData} title="Monthly Sales" totalSales={totalSales} />
        <View style={{height:90}}></View>


      </ScrollView>
      <SideMenu isOpen={isSideMenuOpen} onClose={handleToggleSideMenu} />
      <ConfirmationModal
        visible={logoutModalVisible}
        title="Are you sure to log out of your account?"
        confirmText="Log Out"
        cancelText="Cancel"
        onConfirm={confirmLogout}
        onCancel={cancelLogout}
        icon="log-out-outline"
      />

    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#f5f5f5",
  },
  header: {
    backgroundColor: "#f5f5f5",
    paddingTop: responsiveSize(Platform.OS === "ios" ? 20 : 30),
    paddingBottom: responsiveSize(15),
    paddingHorizontal: responsiveSize(20),
  },
  headerContent: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  greeting: {
    fontSize: responsiveFontSize(28),
    fontWeight: "bold",
    color: "#10A1AE",
  },
  menuButton: {
    width: responsiveSize(45),
    height: responsiveSize(45),
    borderRadius: responsiveSize(10),
    backgroundColor: "#10A1AE",
    justifyContent: "center",
    alignItems: "center",
    elevation: responsiveSize(5),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: responsiveSize(2) },
    shadowOpacity: 0.2,
    shadowRadius: responsiveSize(4),
  },
  content: {
    flex: 1,
    padding: responsiveSize(15),
  },
  chartContainer: {
    backgroundColor: "white",
    borderRadius: responsiveSize(15),
    padding: responsiveSize(20),
    marginBottom: responsiveSize(25),
    shadowColor: "#000",
    shadowOffset: { width: 0, height: responsiveSize(2) },
    shadowOpacity: 0.1,
    shadowRadius: responsiveSize(4),
    elevation: responsiveSize(3),
  },
  chartTitle: {
    fontSize: responsiveFontSize(16),
    color: "#666",
    marginBottom: responsiveSize(10),
  },
  chartContent: {
    height: responsiveSize(230),
    marginBottom: responsiveSize(10),
  },
  loadingContainer: {
    justifyContent: "center",
    alignItems: "center",
  },
  loadingText: {
    marginTop: responsiveSize(10),
    fontSize: responsiveFontSize(14),
    color: "#666",
  },
  verticalChart: {
    flexDirection: "column",
    height: "100%",
  },
  verticalBars: {
    flexDirection: "row",
    height: "100%",
    alignItems: "flex-end",
    justifyContent: "space-evenly",
    paddingHorizontal: responsiveSize(10),
  },
  verticalBarContainer: {
    // width is now set dynamically in the component
    height: "100%",
    alignItems: "center",
    justifyContent: "flex-end",
  },
  verticalBar: {
    width: responsiveSize(40),
    borderRadius: responsiveSize(4),
    backgroundColor: "#4A9FFF",
    marginBottom: responsiveSize(10),
  },
  xAxisLabel: {
    fontSize: responsiveFontSize(12),
    color: "#666",
  },
  chartLegend: {
    flexDirection: "row",
    justifyContent: "flex-end",
    marginTop: responsiveSize(10),
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    marginLeft: responsiveSize(10),
  },
  legendColor: {
    width: responsiveSize(12),
    height: responsiveSize(12),
    borderRadius: responsiveSize(2),
    backgroundColor: "#4A9FFF",
    marginRight: responsiveSize(5),
  },
  legendText: {
    fontSize: responsiveFontSize(14),
    color: "#333",
    fontWeight: "600",
  },
  statsContainer: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "space-between",
    marginBottom: responsiveSize(20),
  },
  statCard: {
    width: "48%",
    borderRadius: responsiveSize(15),
    padding: responsiveSize(16),
    marginBottom: responsiveSize(15),
    backgroundColor: "#fff",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: responsiveSize(1) },
    shadowOpacity: 0.1,
    shadowRadius: responsiveSize(2),
    elevation: responsiveSize(2),
  },
  statHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: responsiveSize(10),
  },
  statTitle: {
    fontSize: responsiveFontSize(14),
    color: "#8E9AAB",
  },
  iconContainer: {
    width: responsiveSize(32),
    height: responsiveSize(32),
    borderRadius: responsiveSize(8),
    justifyContent: "center",
    alignItems: "center",
  },
  statAmount: {
    fontSize: responsiveFontSize(16),
    fontWeight: "bold",
    color: "#111",
    marginBottom: responsiveSize(10),
  },
  statFooter: {
    flexDirection: "row",
    alignItems: "center",
  },
  statPercentage: {
    fontSize: responsiveFontSize(10),
    fontWeight: "500",
    marginRight: responsiveSize(3),
  },
  statUp: {
    color: "#4CAF50",
  },
  statDown: {
    color: "#F44336",
  },
  statNeutral: {
    color: "#8E9AAB",
  },
  statPeriod: {
    fontSize: responsiveFontSize(10),
    color: "#8E9AAB",
  },
  barValue: {
    fontSize: responsiveFontSize(10),
    color: "#333",
    marginBottom: responsiveSize(3),
    fontWeight: "500",
  },
})

export default DashboardScreen
