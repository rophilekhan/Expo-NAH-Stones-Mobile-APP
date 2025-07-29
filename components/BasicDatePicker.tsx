"use client"

import { useState } from "react"
import { View, Text, StyleSheet, TextInput } from "react-native"

interface BasicDatePickerProps {
  label: string
  value: Date
  onChange: (date: Date) => void
  style?: any
}

const BasicDatePicker = ({ label, value, onChange, style }: BasicDatePickerProps) => {
  const [day, setDay] = useState(value ? value.getDate().toString() : "")
  const [month, setMonth] = useState(value ? (value.getMonth() + 1).toString() : "")
  const [year, setYear] = useState(value ? value.getFullYear().toString() : "")

  const updateDate = () => {
    const dayNum = Number.parseInt(day, 10)
    const monthNum = Number.parseInt(month, 10) - 1 // JavaScript months are 0-indexed
    const yearNum = Number.parseInt(year, 10)

    if (!isNaN(dayNum) && !isNaN(monthNum) && !isNaN(yearNum)) {
      if (dayNum >= 1 && dayNum <= 31 && monthNum >= 0 && monthNum <= 11 && yearNum >= 1900 && yearNum <= 2100) {
        const newDate = new Date(yearNum, monthNum, dayNum)
        onChange(newDate)
      }
    }
  }

  const formatDate = (date: Date) => {
    if (!date) return ""
    const day = String(date.getDate()).padStart(2, "0")
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const year = date.getFullYear()
    return `${day}-${month}-${year}`
  }

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>{label}</Text>
      <View style={styles.dateContainer}>
        <View style={styles.inputGroup}>
          <TextInput
            style={styles.input}
            value={day}
            onChangeText={(text) => {
              setDay(text)
              if (text.length === 2) updateDate()
            }}
            placeholder="DD"
            keyboardType="numeric"
            maxLength={2}
          />
          <Text style={styles.separator}>-</Text>
          <TextInput
            style={styles.input}
            value={month}
            onChangeText={(text) => {
              setMonth(text)
              if (text.length === 2) updateDate()
            }}
            placeholder="MM"
            keyboardType="numeric"
            maxLength={2}
          />
          <Text style={styles.separator}>-</Text>
          <TextInput
            style={[styles.input, styles.yearInput]}
            value={year}
            onChangeText={(text) => {
              setYear(text)
              if (text.length === 4) updateDate()
            }}
            placeholder="YYYY"
            keyboardType="numeric"
            maxLength={4}
            onBlur={updateDate}
          />
        </View>
        <Text style={styles.currentDate}>{formatDate(value)}</Text>
      </View>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: 10,
    width: "100%",
  },
  label: {
    fontSize: 13,
    color: "#666",
    marginBottom: 5,
  },
  dateContainer: {
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: 8,
    backgroundColor: "#f9f9f9",
    padding: 10,
  },
  inputGroup: {
    flexDirection: "row",
    alignItems: "center",
  },
  input: {
    width: 30,
    height: 30,
    borderWidth: 1,
    borderColor: "#ccc",
    borderRadius: 4,
    textAlign: "center",
    fontSize: 13,
    color: "#333",
    backgroundColor: "white",
  },
  yearInput: {
    width: 50,
  },
  separator: {
    marginHorizontal: 5,
    fontSize: 16,
    color: "#666",
  },
  currentDate: {
    marginTop: 5,
    fontSize: 12,
    color: "#009BA9",
    fontWeight: "500",
  },
})

export default BasicDatePicker
