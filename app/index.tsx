"use client"

import type React from "react"

import AccountLedger from "@/screens/account-ledger"
import ChartOfAccounts from "@/screens/chart-of-accounts"
import CroSummary from "@/screens/cro-summary"
import CustomerLedger from "@/screens/customer-ledger"
import DashboardScreen from "@/screens/DashboardScreen"
import EfsSummary from "@/screens/efs-summary"
import ExpensesSummary from "@/screens/expenses-summary"
import GRNSummary from "@/screens/GRNSummary"
import InventoryPosition from "@/screens/InventoryPosition"
import LoginScreen from "@/screens/LoginScreen"
import OnboardingScreen from "@/screens/OnboardingScreen"
import PartnershipSummary from "@/screens/PartnershipSummary"
import PaymentVoucherSummary from "@/screens/PaymentVoucherSummary"
import PettyCashVoucherSummary from "@/screens/PettyCashVoucherSummary"
import ProductLedger from "@/screens/product-ledger"
import ProfileScreen from "@/screens/ProfileScreen"
import PurchaseKnockOffSummary from "@/screens/PurchaseKnockOffSummary"
import PurchaseOverheadSummary from "@/screens/PurchaseOverheadSummary"
import PurchaseSummary from "@/screens/PurchaseSummary"
import ReceiveVoucherSummary from "@/screens/ReceiveVoucherSummary"
import SalesKnockOffSummary from "@/screens/SalesKnockOffSummary"
import SalesOverheadSummary from "@/screens/SalesOverheadSummary"
import SalesSummary from "@/screens/SalesSummary"
import SplashScreen from "@/screens/SplashScreen"
import TotalPayables from "@/screens/total-payables"
import TotalReceivables from "@/screens/total-receivables"
import TrialBalance from "@/screens/trial-balance"
import { createBottomTabNavigator } from "@react-navigation/bottom-tabs"
import { NavigationContainer, NavigationIndependentTree } from "@react-navigation/native"
import { createNativeStackNavigator } from "@react-navigation/native-stack"
import { useFonts } from "expo-font"
import { useEffect, useState } from "react"
import { StyleSheet, TouchableOpacity, View } from "react-native"

import SideMenu from "@/components/SideMenu"
import { AuthProvider, useAuth } from "@/context/AuthContext"
import { navigationRef } from "@/utils/navigationRef"
import { Feather } from "@expo/vector-icons"

const Stack = createNativeStackNavigator()
const Tab = createBottomTabNavigator()

function CustomTabBar({ state, descriptors, navigation, insets }) {
  // Added 'insets' to props
  return (
    <View style={[styles.tabBarContainer, { paddingBottom: insets.bottom }]}>
      {" "}
      {/* Applied paddingBottom */}
      {state.routes.map((route, index) => {
        const { options } = descriptors[route.key]
        const isFocused = state.index === index
        const iconName = route.name === "Home" ? "home" : "user"

        const onPress = () => {
          const event = navigation.emit({
            type: "tabPress",
            target: route.key,
            canPreventDefault: true,
          })
          if (!isFocused && !event.defaultPrevented) {
            navigation.navigate(route.name)
          }
        }

        return (
          <TouchableOpacity key={index} onPress={onPress} style={styles.tabButton}>
            <View style={isFocused ? styles.activeIconContainer : null}>
              <Feather name={iconName} size={22} color={isFocused ? "#fff" : "#8E9AAB"} />
            </View>
          </TouchableOpacity>
        )
      })}
    </View>
  )
}

function BottomTabs() {
  const { user } = useAuth()
  const username = user?.name || "Guest" // Adjust depending on user object

  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)

  const toggleSideMenu = () => setIsSideMenuOpen(!isSideMenuOpen)

  return (
    <>
      <View style={{ flex: 1 }}>
        <Tab.Navigator tabBar={(props) => <CustomTabBar {...props} />} screenOptions={{ headerShown: false }}>
          <Tab.Screen name="Home">
            {(props) => <DashboardScreen {...props} toggleSideMenu={toggleSideMenu} username={username} />}
          </Tab.Screen>
          <Tab.Screen name="Profile" component={ProfileScreen} />
        </Tab.Navigator>

        <SideMenu isOpen={isSideMenuOpen} onClose={toggleSideMenu} />
      </View>
    </>
  )
}

const MainApp: React.FC = () => {
  const [fontsLoaded] = useFonts({
    "Lexend-Regular": require("@/assets/fonts/Lexend-Regular.ttf"),
    "Lexend-Bold": require("@/assets/fonts/Lexend-Bold.ttf"),
    "Lexend-Black": require("@/assets/fonts/Lexend-Black.ttf"),
  })

  useEffect(() => {
    if (fontsLoaded) {
      // Optionally hide splash
    }
  }, [fontsLoaded])

  if (!fontsLoaded) return null

  return (
    <NavigationIndependentTree>
      <NavigationContainer ref={navigationRef}>
        <Stack.Navigator initialRouteName="SplashScreen" screenOptions={{ headerShown: false }}>
          <Stack.Screen name="SplashScreen" component={SplashScreen} />
          <Stack.Screen name="Login" component={LoginScreen} />
          <Stack.Screen name="OnboardingScreen" component={OnboardingScreen} />
          <Stack.Screen name="MainTabs" component={BottomTabs} />
          <Stack.Screen name="PurchaseSummary" component={PurchaseSummary} />
          <Stack.Screen name="PurchaseOverheadSummary" component={PurchaseOverheadSummary} />
          <Stack.Screen name="PurchaseKnockOffSummary" component={PurchaseKnockOffSummary} />
          <Stack.Screen name="SalesSummary" component={SalesSummary} />
          <Stack.Screen name="SalesOverheadSummary" component={SalesOverheadSummary} />
          <Stack.Screen name="SalesKnockOffSummary" component={SalesKnockOffSummary} />
          <Stack.Screen name="GRNSummary" component={GRNSummary} />
          <Stack.Screen name="PettyCashVoucherSummary" component={PettyCashVoucherSummary} />
          <Stack.Screen name="PaymentVoucherSummary" component={PaymentVoucherSummary} />
          <Stack.Screen name="ReceiveVoucherSummary" component={ReceiveVoucherSummary} />
          <Stack.Screen name="InventoryPosition" component={InventoryPosition} />
          <Stack.Screen name="ProductLedger" component={ProductLedger} />
          <Stack.Screen name="AccountLedger" component={AccountLedger} />
          <Stack.Screen name="ChartOfAccounts" component={ChartOfAccounts} />
          <Stack.Screen name="CustomerLedger" component={CustomerLedger} />
          <Stack.Screen name="ExpensesSummary" component={ExpensesSummary} />
          <Stack.Screen name="TotalPayables" component={TotalPayables} />
          <Stack.Screen name="TotalReceivables" component={TotalReceivables} />
          <Stack.Screen name="TrialBalance" component={TrialBalance} />
          <Stack.Screen name="EfsSummary" component={EfsSummary} />
          <Stack.Screen name="CroSummary" component={CroSummary} />
          <Stack.Screen name="PartnershipSummary" component={PartnershipSummary} />
        </Stack.Navigator>
      </NavigationContainer>
    </NavigationIndependentTree>
  )
}

const App: React.FC = () => {
  return (
    <AuthProvider>
      <MainApp />
    </AuthProvider>
  )
}

export default App

const styles = StyleSheet.create({
  tabBarContainer: {
    flexDirection: "row",
    height: 60,
    backgroundColor: "#fff",
    borderTopWidth: 1,
    borderTopColor: "#F0F0F0",
    // Removed marginTop: -20 as paddingBottom is the correct way to handle safe areas
  },
  tabButton: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
  },
  activeIconContainer: {
    backgroundColor: "#009BA9",
    borderRadius: 20,
    width: 42,
    height: 40,
    justifyContent: "center",
    alignItems: "center",
  },
})
