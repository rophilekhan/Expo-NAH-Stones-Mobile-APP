"use client"

import { navigationRef } from "@/utils/navigationRef"
import { Ionicons } from "@expo/vector-icons"
import { useEffect, useState } from "react"
import { Alert, Dimensions, Image, ScrollView, StyleSheet, Text, TouchableOpacity, View } from "react-native"
import LogoutModal from "./LogoutModal"

const MenuItem = ({ icon, title, isLast = false, onPress, isActive = false }) => (
  <View>
    <TouchableOpacity
      style={[styles.menuItem, isActive && styles.activeMenuItem]}
      onPress={onPress}
      accessible={true}
      accessibilityLabel={title}
      accessibilityRole="button"
    >
      <Ionicons name={icon} size={24} color={isActive ? "#009BA9" : "#333"} style={styles.menuIcon} />
      <Text style={[styles.menuText, isActive && styles.activeMenuText]}>{title}</Text>
    </TouchableOpacity>
    {!isLast && <View style={styles.divider} />}
  </View>
)

const SideMenu = ({ isOpen, onClose, currentScreen = "" }) => {
  const [logoutModalVisible, setLogoutModalVisible] = useState(false)
  const [isLandscape, setIsLandscape] = useState(false)
  const [screenDimensions, setScreenDimensions] = useState({
    width: Dimensions.get("window").width,
    height: Dimensions.get("window").height,
  })

  // Calculate responsive values
  const menuWidth = screenDimensions.width < 600 ? (isLandscape ? "50%" : "80%") : isLandscape ? "40%" : "60%"

  const fontSize = {
    title: screenDimensions.width < 400 ? 24 : 30,
    subtitle: screenDimensions.width < 400 ? 14 : 18,
    menuItem: screenDimensions.width < 400 ? 14 : 16,
  }

  // Detect orientation and dimension changes
  useEffect(() => {
    const updateLayout = () => {
      const { width, height } = Dimensions.get("window")
      setIsLandscape(width > height)
      setScreenDimensions({ width, height })
    }

    // Set initial values
    updateLayout()

    // Listen for changes
    const dimensionsHandler = Dimensions.addEventListener("change", updateLayout)

    return () => {
      dimensionsHandler.remove()
    }
  }, [])

  const handleLogout = () => {
    setLogoutModalVisible(false)
    onClose()
    setTimeout(() => {
      try {
        if (navigationRef.current) {
          navigationRef.current.reset({
            index: 0,
            routes: [{ name: "Login" }],
          })
        } else {
          console.error("Navigation ref is not set")
        }
      } catch (error) {
        console.error("Navigation error:", error)
        Alert.alert("Error", "There was a problem logging out. Please try again.")
      }
    }, 300)
  }

  const handleNavigation = (screenName) => {
    onClose()
    setTimeout(() => {
      try {
        if (navigationRef.current) {
          navigationRef.current.navigate(screenName)
        } else {
          Alert.alert("Navigation Error", "Navigation reference is not set")
        }
      } catch (error) {
        Alert.alert("Navigation Error", `Could not navigate: ${error.message}`)
      }
    }, 300)
  }

  if (!isOpen) return null

  return (
    <View style={styles.container}>
      <View style={[styles.menu, { width: menuWidth }]}>
        <ScrollView
          style={styles.scrollView}
          contentContainerStyle={styles.scrollViewContent}
          showsVerticalScrollIndicator={true}
          bounces={true}
          alwaysBounceVertical={true}
        >
          {/* Header Section */}
          <View style={[styles.header, isLandscape && styles.headerLandscape]}>
            <Text
              style={[styles.companyNameArabic, { fontSize: fontSize.title }]}
              onPress={() => handleNavigation("MainTabs")}
            >
              NAH Stones{" "}
            </Text>
            <Text style={[styles.companyNameEnglish, { fontSize: fontSize.subtitle }]}>Company Profile</Text>
            <Image
              source={{
                uri: "https://images.unsplash.com/photo-1544502062-f82887f03d1c?fm=jpg&q=60&w=3000&ixlib=rb-4.0.3&ixid=M3wxMjA3fDB8MHxwaG90by1wYWdlfHx8fGVufDB8fHx8fA%3D%3D",
              }}
              style={[styles.profileImage, isLandscape && styles.profileImageLandscape]}
            />
          </View>

          {/* Menu Items Section */}
          <View style={styles.menuItemsContainer}>
            <MenuItem
              title="Purchase Summary"
              icon="cart-outline"
              onPress={() => handleNavigation("PurchaseSummary")}
              isActive={currentScreen === "PurchaseSummary"}
            />
            <MenuItem
              title="Partnership Summary"
              icon="people-outline"
              onPress={() => handleNavigation("PartnershipSummary")}
              isActive={currentScreen === "PartnershipSummary"}
            />
            <MenuItem
              title="Purchase Overheads Summary"
              icon="document-text-outline"
              onPress={() => handleNavigation("PurchaseOverheadSummary")}
              isActive={currentScreen === "PurchaseOverheadSummary"}
            />
            <MenuItem
              title="Sales Summary"
              icon="trending-up-outline"
              onPress={() => handleNavigation("SalesSummary")}
              isActive={currentScreen === "SalesSummary"}
            />
            <MenuItem
              title="Sales Overhead Summary"
              icon="cash-outline"
              onPress={() => handleNavigation("SalesOverheadSummary")}
              isActive={currentScreen === "SalesOverheadSummary"}
            />
            <MenuItem
              title="Sales Knock Off Summary"
              icon="calculator-outline"
              onPress={() => handleNavigation("SalesKnockOffSummary")}
              isActive={currentScreen === "SalesKnockOffSummary"}
            />
            <MenuItem
              title="GRN Summary"
              icon="receipt-outline"
              onPress={() => handleNavigation("GRNSummary")}
              isActive={currentScreen === "GRNSummary"}
            />
            <MenuItem
              title="Petty Cash Voucher Summary"
              icon="wallet-outline"
              onPress={() => handleNavigation("PettyCashVoucherSummary")}
              isActive={currentScreen === "PettyCashVoucherSummary"}
            />
            <MenuItem
              title="Payment Voucher Summary"
              icon="card-outline"
              onPress={() => handleNavigation("PaymentVoucherSummary")}
              isActive={currentScreen === "PaymentVoucherSummary"}
            />
            <MenuItem
              title="Receive Voucher Summary"
              icon="download-outline"
              onPress={() => handleNavigation("ReceiveVoucherSummary")}
              isActive={currentScreen === "ReceiveVoucherSummary"}
            />
            <MenuItem
              title="Inventory Position"
              icon="cube-outline"
              onPress={() => handleNavigation("InventoryPosition")}
              isActive={currentScreen === "InventoryPosition"}
            />
            <MenuItem
              title="Product Ledger"
              icon="book-outline"
              onPress={() => handleNavigation("ProductLedger")}
              isActive={currentScreen === "ProductLedger"}
            />
             <MenuItem
              title="Accounts Ledger"
              icon="book-outline"
              onPress={() => handleNavigation("AccountLedger")}
              isActive={currentScreen === "AccountLedger"}
            />
             <MenuItem
              title="Charts of Accounts "
              icon="bar-chart-outline"
              onPress={() => handleNavigation("ChartOfAccounts")}
              isActive={currentScreen === "ChartOfAccounts"}
            />
            <MenuItem
              title="Customer Ledger "
              icon="person-outline"
              onPress={() => handleNavigation("CustomerLedger")}
              isActive={currentScreen === "CustomerLedger"}
            />
            <MenuItem
              title="Expense Summary "
              icon="cash-outline"
              onPress={() => handleNavigation("ExpensesSummary")}
              isActive={currentScreen === "ExpensesSummary"}
            />
            <MenuItem
              title="Total Payables "
              icon="arrow-up-circle-outline"
              onPress={() => handleNavigation("TotalPayables")}
              isActive={currentScreen === "TotalPayables"}
            />
             <MenuItem
              title="Total Receivables "
              icon="arrow-down-circle-outline"
              onPress={() => handleNavigation("TotalReceivables")}
              isActive={currentScreen === "TotalReceivables"}
            />
             <MenuItem
              title="Trial Balance"
              icon="scale-outline"
              onPress={() => handleNavigation("TrialBalance")}
              isActive={currentScreen === "TrialBalance"}
            />
            <MenuItem
              title="EFS Summary"
              icon="document-text-outline"
              onPress={() => handleNavigation("EfsSummary")}
              isActive={currentScreen === "EfsSummary"}
            />
            <MenuItem
              title="CRO Summary"
              icon="document-text-outline"
              isLast={true}
              onPress={() => handleNavigation("CroSummary")}
              isActive={currentScreen === "CroSummary"}
            />
          </View>

          {/* Logout Section */}
          <View style={styles.logoutContainer}>
            <TouchableOpacity
              style={styles.logoutItem}
              onPress={() => setLogoutModalVisible(true)}
              accessible={true}
              accessibilityLabel="Log Out"
              accessibilityRole="button"
            >
              <Text style={[styles.menuText, { fontSize: fontSize.menuItem }]}>Log Out</Text>
              <Ionicons name="log-out-outline" size={20} color="#0F4761" />
            </TouchableOpacity>
          </View>
        </ScrollView>
      </View>
      <TouchableOpacity
        style={styles.closeArea}
        onPress={onClose}
        accessible={true}
        accessibilityLabel="Close menu"
        accessibilityRole="button"
      />
      <LogoutModal visible={logoutModalVisible} onClose={() => setLogoutModalVisible(false)} onLogout={handleLogout} />
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    position: "absolute",
    top: 0,
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: "rgba(0, 0, 0, 0.5)",
    flexDirection: "row",
    zIndex: 1000,
  },
  menu: {
    backgroundColor: "#fff",
    height: "100%",
    shadowColor: "#000",
    shadowOffset: { width: 2, height: 0 },
    shadowOpacity: 0.25,
    shadowRadius: 3.84,
    elevation: 5,
  },
  scrollView: {
    flex: 1,
    height: "100%",
  },
  scrollViewContent: {
    paddingBottom: 20,
  },
  closeArea: {
    flex: 1,
  },
  header: {
    alignItems: "center",
    paddingTop: 30,
    paddingHorizontal: 10,
    paddingBottom: 15,
  },
  headerLandscape: {
    paddingTop: 15,
    paddingBottom: 10,
    paddingHorizontal: 5,
  },
  companyNameArabic: {
    fontWeight: "bold",
    color: "#0F4761",
    marginBottom: 5,
    fontFamily: "Lexend-Regular",
    textAlign: "center",
  },
  companyNameEnglish: {
    color: "#009BA9",
    marginBottom: 15,
    marginTop: -5,
    fontFamily: "Lexend-Regular",
    textAlign: "center",
  },
  profileImage: {
    width: 80,
    height: 80,
    borderRadius: 40,
    borderWidth: 2,
    borderColor: "#009BA9",
  },
  profileImageLandscape: {
    width: 50,
    height: 50,
    borderRadius: 25,
    marginBottom: 5,
  },
  menuItemsContainer: {
    paddingHorizontal: 20,
    paddingTop: 10,
  },
  menuItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 10,
    borderRadius: 8,
  },
  activeMenuItem: {
    backgroundColor: "rgba(0, 155, 169, 0.1)",
  },
  menuIcon: {
    marginRight: 16,
    width: 24,
  },
  menuText: {
    fontSize: 16,
    color: "#0F4761",
    flex: 1,
    fontFamily: "Lexend-Regular",
  },
  activeMenuText: {
    color: "#009BA9",
    fontWeight: "bold",
  },
  divider: {
    height: 1,
    backgroundColor: "#eee",
    marginVertical: 2,
  },
  logoutContainer: {
    paddingHorizontal: 20,
    paddingBottom: 20,
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: "#eee",
    marginTop: 10,
  },
  logoutItem: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 12,
    borderRadius: 8,
  },
})

export default SideMenu
