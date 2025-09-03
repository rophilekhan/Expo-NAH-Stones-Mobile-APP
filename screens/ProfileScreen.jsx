"use client"

import SideMenu from "@/components/SideMenu"
import { Feather, Ionicons } from "@expo/vector-icons"
import { useState } from "react"
import {
  Dimensions,
  Image,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native"
// import { SafeAreaView } from "react-native-safe-area-context"
import LogoutModal from "@/components/LogoutModal"
import { useAuth } from "../context/AuthContext"

const { width: screenWidth } = Dimensions.get("window")
const HEADER_HEIGHT = 80

const ProfileScreen = () => {
  const [logoutModalVisible, setLogoutModalVisible] = useState(false)
  const [isSideMenuOpen, setIsSideMenuOpen] = useState(false)
  const [isEditing, setIsEditing] = useState(false)
  const { selectedStone } = useAuth()
  const { logout } = useAuth()

  
  const [profileData, setProfileData] = useState({
    name: "user",
    email: "abc.user@gmail.com",
    phone: "+92-3000000000",
    stoneType: selectedStone ,
    address: "Karachi",
    UserType: "Super Admin"
  })
 const handleLogout = async () => {
    setLogoutModalVisible(false)
    onClose()

    try {
      await logout() // ✅ Clear AsyncStorage and context

      setTimeout(() => {
        if (navigationRef.current) {
          navigationRef.current.reset({
            index: 0,
            routes: [{ name: "OnboardingScreen" }],
          })
        } else {
          console.error("Navigation ref is not set")
        }
      }, 300)
    } catch (error) {
      console.error("Navigation error:", error)
      Alert.alert("Error", "There was a problem logging out. Please try again.")
    }
  }
  const [editData, setEditData] = useState({...profileData})

  const handleToggleSideMenu = () => {
    setIsSideMenuOpen(!isSideMenuOpen)
  }

  const handleEdit = () => {
    if (isEditing) {
      // Save changes
      setProfileData({...editData})
      setIsEditing(false)
    } else {
      setIsEditing(true)
    }
  }

  const handleInputChange = (field, value) => {
    setEditData({...editData, [field]: value})
  }

  const handleCancel = () => {
    setEditData({...profileData})
    setIsEditing(false)
  }

  return (
  <SafeAreaView style={{ flex: 1, backgroundColor: "white" }}>
    
    <View style={styles.container}>
      <View style={styles.header}>
        <View style={styles.headerRow}>

          {/* Header Title - Center */}
          <Text style={styles.headerTitle}>Profile</Text>
 <TouchableOpacity style={styles.menuButton} onPress={handleToggleSideMenu}>
            <Ionicons name="menu" size={24} color="white" />
          </TouchableOpacity>
          {/* Search Input - Right */}
          {/* <View style={styles.searchWrapper}>
            <SearchInput placeholder="Search" value={searchQuery} onChangeText={setSearchQuery} />
          </View> */}
        </View>
      </View>


      <ScrollView style={styles.content}>
        <View style={styles.profileImageContainer}>
          <View style={styles.profileImageWrapper}>
            <Image 
              source={require("../assets/profile-placeholder.png")} 
              style={styles.profileImage}
            />
          </View>
          <Text style={styles.profileName}>{profileData.name}</Text>
          <Text style={styles.profileStoneType}>{profileData.stoneType} Stone User</Text>
        </View>

        <View style={styles.cardContainer}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Personal Information</Text>
            {/* <TouchableOpacity style={styles.editButton} onPress={handleEdit}>
              <Text style={styles.editButtonText}>
                {isEditing ? "Save" : "Edit"}
              </Text>
              <Feather name={isEditing ? "check" : "edit-2"} size={16} color="#009BA9" />
            </TouchableOpacity> */}
          </View>

          <View style={styles.infoSection}>
            <View style={styles.infoRow}>
              <View style={styles.infoLabelContainer}>
                <Feather name="user" size={18} color="#666" />
                <Text style={styles.infoLabel}>Full Name</Text>
              </View>
              {isEditing ? (
                <TextInput
                  style={styles.inputField}
                  value={editData.name}
                  onChangeText={(text) => handleInputChange("name", text)}
                />
              ) : (
                <Text style={styles.infoValue}>{profileData.name}</Text>
              )}
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoLabelContainer}>
                <Feather name="mail" size={18} color="#666" />
                <Text style={styles.infoLabel}>Email</Text>
              </View>
              {isEditing ? (
                <TextInput
                  style={styles.inputField}
                  value={editData.email}
                  onChangeText={(text) => handleInputChange("email", text)}
                  keyboardType="email-address"
                />
              ) : (
                <Text style={styles.infoValue}>{profileData.email}</Text>
              )}
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoLabelContainer}>
                <Feather name="phone" size={18} color="#666" />
                <Text style={styles.infoLabel}>Phone</Text>
              </View>
              {isEditing ? (
                <TextInput
                  style={styles.inputField}
                  value={editData.phone}
                  onChangeText={(text) => handleInputChange("phone", text)}
                  keyboardType="phone-pad"
                />
              ) : (
                <Text style={styles.infoValue}>{profileData.phone}</Text>
              )}
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoLabelContainer}>
                <Feather name="map-pin" size={18} color="#666" />
                <Text style={styles.infoLabel}>Address</Text>
              </View>
              {isEditing ? (
                <TextInput
                  style={styles.inputField}
                  value={editData.address}
                  onChangeText={(text) => handleInputChange("address", text)}
                />
              ) : (
                <Text style={styles.infoValue}>{profileData.address}</Text>
              )}
            </View>

            <View style={styles.infoRow}>
              <View style={styles.infoLabelContainer}>
                <Feather name="airplay" size={18} color="#666" />
                <Text style={styles.infoLabel}>User Type</Text>
              </View>
              <Text style={styles.infoValue}>{profileData.UserType}</Text>
            </View>
          </View>

          {isEditing && (
            <TouchableOpacity 
              style={styles.cancelButton} 
              onPress={handleCancel}
            >
              <Text style={styles.cancelButtonText}>Cancel</Text>
            </TouchableOpacity>
          )}
        </View>

        {/* <View style={styles.cardContainer}>
          <View style={styles.cardHeader}>
            <Text style={styles.cardTitle}>Security</Text>
          </View>

          <TouchableOpacity style={styles.securityOption}>
            <View style={styles.securityOptionIconContainer}>
              <Feather name="lock" size={18} color="#666" />
            </View>
            <View style={styles.securityOptionTextContainer}>
              <Text style={styles.securityOptionText}>Change Password</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#999" />
          </TouchableOpacity>

          <TouchableOpacity style={styles.securityOption}>
            <View style={styles.securityOptionIconContainer}>
              <Feather name="shield" size={18} color="#666" />
            </View>
            <View style={styles.securityOptionTextContainer}>
              <Text style={styles.securityOptionText}>Privacy Settings</Text>
            </View>
            <Feather name="chevron-right" size={20} color="#999" />
          </TouchableOpacity>
        </View> */}

        {/* <TouchableOpacity style={styles.logoutButton}
          onPress={() => setLogoutModalVisible(true)}>
          <Feather name="log-out" size={18} color="#F44336" />
          <Text style={styles.logoutButtonText}
         
          >Log Out</Text>
        </TouchableOpacity> */}
      </ScrollView>

      <SideMenu isOpen={isSideMenuOpen} onClose={handleToggleSideMenu} />
    </View>
    <LogoutModal 
        visible={logoutModalVisible} 
        onClose={() => setLogoutModalVisible(false)} 
        onLogout={handleLogout} 
      />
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
    marginTop: 45,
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
  content: {
    flex: 1,
    padding: 20,
  },
  profileImageContainer: {
    alignItems: "center",
    marginTop: 50,
    marginBottom: 20,
  },
  profileImageWrapper: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  profileImage: {
    width: 90,
    height: 90,
    borderRadius: 45,
    backgroundColor: "#e0e0e0",
  },
  profileName: {
    fontSize: 22,
    fontWeight: "bold",
    color: "#333",
    marginTop: 10,
    fontFamily: "Lexend-Bold",
  },
  profileStoneType: {
    fontSize: 14,
    color: "#666",
    marginTop: 5,
    fontFamily: "Lexend-Regular",
  },
  cardContainer: {
    backgroundColor: "#fff",
    borderRadius: 15,
    padding: 20,
    marginBottom: 20,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 15,
  },
  cardTitle: {
    fontSize: 18,
    fontWeight: "600",
    color: "#333",
    fontFamily: "Lexend-Bold",
  },
  editButton: {
    flexDirection: "row",
    alignItems: "center",
  },
  editButtonText: {
    fontSize: 14,
    fontWeight: "500",
    color: "#009BA9",
    marginRight: 5,
    fontFamily: "Lexend-Regular",
  },
  infoSection: {
    marginBottom: 10,
  },
  infoRow: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    paddingVertical: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  infoLabelContainer: {
    flexDirection: "row",
    alignItems: "center",
  },
  infoLabel: {
    fontSize: 14,
    color: "#666",
    marginLeft: 10,
    fontFamily: "Lexend-Regular",
  },
  infoValue: {
    fontSize: 14,
    color: "#333",
    fontWeight: "500",
    fontFamily: "Lexend-Regular",
  },
  inputField: {
    fontSize: 14,
    color: "#333",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    paddingHorizontal: 10,
    paddingVertical: 5,
    width: "60%",
    textAlign: "right",
    fontFamily: "Lexend-Regular",
  },
  securityOption: {
    flexDirection: "row",
    alignItems: "center",
    paddingVertical: 15,
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  securityOptionIconContainer: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: "#f5f7fa",
    justifyContent: "center",
    alignItems: "center",
    marginRight: 10,
  },
  securityOptionTextContainer: {
    flex: 1,
  },
  securityOptionText: {
    fontSize: 16,
    color: "#333",
    fontFamily: "Lexend-Regular",
  },
  cancelButton: {
    backgroundColor: "#f5f5f5",
    padding: 10,
    borderRadius: 8,
    alignItems: "center",
    marginTop: 10,
  },
  cancelButtonText: {
    fontSize: 14,
    color: "#666",
    fontFamily: "Lexend-Regular",
  },
  logoutButton: {
    flexDirection: "row",
    justifyContent: "center",
    alignItems: "center",
    paddingVertical: 15,
    backgroundColor: "#fff",
    borderRadius: 15,
    marginBottom: 30,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  logoutButtonText: {
    fontSize: 16,
    color: "#F44336",
    fontWeight: "500",
    marginLeft: 10,
    fontFamily: "Lexend-Regular",
  }
})

export default ProfileScreen