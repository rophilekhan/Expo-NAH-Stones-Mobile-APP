"use client"

import { Ionicons } from "@expo/vector-icons"
import axios from "axios"
import { useEffect, useState } from "react"
import {
  ActivityIndicator,
  Dimensions,
  FlatList,
  Modal,
  Platform,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from "react-native"

const { width: screenWidth, height: screenHeight } = Dimensions.get("window")

const CustomDropdown = ({
  label,
  apiEndpoint,
  onSelect,
  selectedValue,
  displayKey,
  valueKey,
  placeholder = "Select an item",
  method = "GET",
  requestBody = {},
  disabled = false,
}) => {
  const [modalVisible, setModalVisible] = useState(false)
  const [items, setItems] = useState([])
  const [loading, setLoading] = useState(false)
  const [searchQuery, setSearchQuery] = useState("")

  useEffect(() => {
    const fetchData = async () => {
      if (disabled && method === "GET") {
        console.log("❌ Disabled - Skipping GET request")
        setItems([])
        return
      }
      if (disabled && method === "POST" && Object.keys(requestBody).length === 0) {
        console.log("❌ Disabled - Skipping POST request with empty body")
        setItems([])
        return
      }

      setLoading(true)
      // console.log(`📡 Fetching data from ${apiEndpoint} [${method}]...`)

      try {
        const config = {
          method,
          url: apiEndpoint,
        }

        if (method === "POST" || method === "PUT") {
          config.data = requestBody
        }

        const response = await axios(config)
        // console.log("✅ API Response:", response.data)

        let processedData = []
        if (Array.isArray(response.data)) {
          processedData = response.data
        } else if (response.data && typeof response.data === "object") {
          processedData = [response.data]
        }

        // console.log("📥 Processed Data:", processedData)
        setItems(processedData)
      } catch (error) {
        // console.error(`❌ Error fetching from ${apiEndpoint}:`, error)
        setItems([])
      } finally {
        setLoading(false)
      }
    }

    if (!disabled || (method === "POST" && Object.keys(requestBody).length > 0)) {
      fetchData()
    } else {
      setItems([])
    }
  }, [apiEndpoint, method, JSON.stringify(requestBody), disabled])

  const filteredItems = Array.isArray(items)
    ? items.filter((item) => {
        const text = item?.[displayKey]?.toString()?.toLowerCase() || ""
        const query = searchQuery.toLowerCase()
        return text.includes(query)
      })
    : []

  // console.log("🔍 Filtered Items:", filteredItems)

  const selectedItem = items.find((item) => item[valueKey] === selectedValue)
  const selectedItemName = selectedItem ? selectedItem[displayKey] : placeholder

  return (
    <View style={styles.dropdownContainer}>
      {label && <Text style={styles.label}>{label}</Text>}

      <TouchableOpacity
        style={[styles.dropdownButton, disabled && { backgroundColor: "#eee" }]}
        onPress={() => !disabled && setModalVisible(true)}
        disabled={disabled}
      >
        <Text style={styles.dropdownButtonText} numberOfLines={2}>
          {selectedItemName}
        </Text>
        <Ionicons name="chevron-down" size={20} color="#555" />
      </TouchableOpacity>

      <Modal
        visible={modalVisible}
        animationType="slide"
        transparent={true}
        onRequestClose={() => setModalVisible(false)}
      >
        <View style={styles.modalOverlay}>
          <View style={styles.modalContent}>
            <TextInput
              placeholder="Search..."
              value={searchQuery}
              onChangeText={(text) => {
                setSearchQuery(text)
                // console.log("📝 Search query updated:", text)
              }}
              style={styles.searchInput}
              autoFocus
            />

            {loading ? (
              <ActivityIndicator size="large" color="#000" style={{ marginTop: 20 }} />
            ) : (
              <FlatList
                data={filteredItems}
                keyExtractor={(item, index) => `${String(item[valueKey])}-${index}`}
                ListHeaderComponent={
                  selectedValue ? (
                    <TouchableOpacity
                      style={[styles.dropdownItem, { backgroundColor: "#fef1f1" }]}
                      onPress={() => {
                        // console.log("🚫 Unselected item, resetting to placeholder")
                        onSelect(null, null)
                        setModalVisible(false)
                        setSearchQuery("")
                      }}
                    >
                      <Text style={[styles.dropdownItemText, { color: "#d00", fontWeight: "600" }]}>
                        ❌ UN SELECT
                      </Text>
                    </TouchableOpacity>
                  ) : null
                }
                renderItem={({ item }) => (
                  <TouchableOpacity
                    style={styles.dropdownItem}
                    onPress={() => {
                      // console.log("✅ Selected item:", item)
                      onSelect(item[valueKey], item)
                      setModalVisible(false)
                      setSearchQuery("")
                    }}
                  >
                    <Text style={styles.dropdownItemText}>{String(item[displayKey])}</Text>
                  </TouchableOpacity>
                )}
                ListEmptyComponent={
                  <View style={styles.noDataContainer}>
                    <Text style={styles.noDataText}>No items found</Text>
                  </View>
                }
              />
            )}

            <TouchableOpacity style={styles.closeButton} onPress={() => setModalVisible(false)}>
              <Text style={styles.closeButtonText}>Close</Text>
            </TouchableOpacity>
          </View>
        </View>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  dropdownContainer: {
    marginVertical: 10,
  },
  label: {
    fontSize: 16,
    fontWeight: "600",
    marginBottom: 6,
    color: "#333",
  },
  dropdownButton: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 10,
    paddingVertical: Platform.OS === "ios" ? 14 : 12,
    paddingHorizontal: 16,
    backgroundColor: "#fff",
  },
  dropdownButtonText: {
    fontSize: 12,
    color: "#333",
    flexShrink: 1,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.3)",
    justifyContent: "center",
    padding: 5,
  },
  modalContent: {
    backgroundColor: "#fff",
    borderRadius: 12,
    padding: 16,
    maxHeight: screenHeight * 0.6,
  },
  searchInput: {
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 8,
    paddingHorizontal: 12,
    paddingVertical: Platform.OS === "ios" ? 12 : 10,
    fontSize: 16,
    marginBottom: 12,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 12,
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  dropdownItemText: {
    fontSize: 16,
    color: "#333",
  },
  closeButton: {
    marginTop: 10,
    paddingVertical: 10,
    alignItems: "center",
    backgroundColor: "#f0f0f0",
    borderRadius: 8,
  },
  closeButtonText: {
    fontSize: 16,
    color: "#444",
    fontWeight: "500",
  },
  noDataContainer: {
    paddingVertical: 15,
    alignItems: "center",
  },
  noDataText: {
    fontSize: 14,
    color: "#888",
  },
})

export default CustomDropdown
