"use client"

import { Ionicons } from "@expo/vector-icons"
import { useEffect, useRef, useState } from "react"
import {
  Dimensions,
  Modal,
  PixelRatio,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from "react-native"

// Get the screen dimensions
const { width, height } = Dimensions.get("window")

// Create responsive breakpoints
const isTablet = Math.min(width, height) >= 768
const isLandscape = width > height

// Create a scale based on screen size
const baseWidth = isTablet ? 768 : 375
const scale = Math.min(width, height) / baseWidth

// Function to make fonts responsive
const normalize = (size: number) => {
  let newSize = size * scale
  if (isTablet) {
    newSize = size * (scale * 0.85)
  }
  newSize = Math.max(newSize, size * 0.8)
  newSize = Math.min(newSize, size * 1.3)
  if (Platform.OS === "ios") {
    return Math.round(PixelRatio.roundToNearestPixel(newSize))
  } else {
    return Math.round(PixelRatio.roundToNearestPixel(newSize)) - 2
  }
}

// Function to make spacing responsive
const spacing = (size: number) => {
  let newSize = size * scale
  if (isTablet) {
    newSize = size * (scale * 0.9)
  }
  return Math.max(newSize, size * 0.7)
}

interface BusinessDatePickerProps {
  label: string
  value: Date
  onChange: (date: Date) => void
  minDate?: Date
  maxDate?: Date
  style?: any
  disabled?: boolean
  placeholder?: string
}

const BusinessDatePicker = ({
  label,
  value,
  onChange,
  minDate,
  maxDate,
  style,
  disabled = false,
  placeholder = "Select date",
}: BusinessDatePickerProps) => {
  const [showPicker, setShowPicker] = useState(false)
  const [currentMonth, setCurrentMonth] = useState(value ? new Date(value) : new Date())
  const [hoveredDate, setHoveredDate] = useState<number | null>(null)
  const calendarRef = useRef<ScrollView>(null)

  const [showYearSelector, setShowYearSelector] = useState(false)
  const [showMonthSelector, setShowMonthSelector] = useState(false)

  // Update current month when value changes externally
  useEffect(() => {
    if (value) {
      setCurrentMonth(new Date(value.getFullYear(), value.getMonth(), 1))
    }
  }, [value])

  const formatDisplayDate = (date: Date | null) => {
    if (!date) return placeholder
    const day = String(date.getDate()).padStart(2, "0")
    const month = String(date.getMonth() + 1).padStart(2, "0")
    const year = date.getFullYear()
    return `${day}-${month}-${year}`
  }

  const isDateDisabled = (date: Date) => {
    if (minDate && date < new Date(minDate.setHours(0, 0, 0, 0))) return true
    if (maxDate && date > new Date(maxDate.setHours(23, 59, 59, 999))) return true
    return false
  }

  const handleDateSelect = (date: Date) => {
    if (!isDateDisabled(date)) {
      onChange(date)
      setShowPicker(false)
    }
  }

  const handleNativeDatePicker = () => {
    if (disabled) return

    if (Platform.OS === "web") {
      // For web, create a temporary input element
      const input = document.createElement("input")
      input.type = "date"

      // Format the date for the input (YYYY-MM-DD)
      if (value) {
        const year = value.getFullYear()
        const month = String(value.getMonth() + 1).padStart(2, "0")
        const day = String(value.getDate()).padStart(2, "0")
        input.value = `${year}-${month}-${day}`
      }

      // Set min and max dates if provided
      if (minDate) {
        const minYear = minDate.getFullYear()
        const minMonth = String(minDate.getMonth() + 1).padStart(2, "0")
        const minDay = String(minDate.getDate()).padStart(2, "0")
        input.min = `${minYear}-${minMonth}-${minDay}`
      }

      if (maxDate) {
        const maxYear = maxDate.getFullYear()
        const maxMonth = String(maxDate.getMonth() + 1).padStart(2, "0")
        const maxDay = String(maxDate.getDate()).padStart(2, "0")
        input.max = `${maxYear}-${maxMonth}-${maxDay}`
      }

      // Set up the change handler
      input.onchange = (e) => {
        // @ts-ignore
        const newDate = new Date(e.target.value)
        if (!isNaN(newDate.getTime())) {
          onChange(newDate)
        }
      }

      // Add to DOM temporarily, focus, click and then remove
      document.body.appendChild(input)
      input.click()

      // Use setTimeout to remove the element after interaction
      setTimeout(() => {
        document.body.removeChild(input)
      }, 1000)
    } else {
      // For mobile platforms, show our custom calendar
      setShowPicker(true)
    }
  }

  const getDaysInMonth = (year: number, month: number) => {
    return new Date(year, month + 1, 0).getDate()
  }

  const getFirstDayOfMonth = (year: number, month: number) => {
    return new Date(year, month, 1).getDay()
  }

  const showYearPicker = () => {
    setShowYearSelector(!showYearSelector)
    setShowMonthSelector(false) // Close month selector if year is opened
  }

  const renderCalendarHeader = () => {
    const monthNames = [
      "January",
      "February",
      "March",
      "April",
      "May",
      "June",
      "July",
      "August",
      "September",
      "October",
      "November",
      "December",
    ]
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()

    return (
      <View style={styles.calendarHeader}>
        <TouchableOpacity
          style={styles.calendarNavButton}
          onPress={() => {
            const newMonth = new Date(year, month - 1, 1)
            setCurrentMonth(newMonth)
          }}
        >
          <Ionicons name="chevron-back" size={normalize(20)} color="#333" />
        </TouchableOpacity>
        <View>
          <TouchableOpacity style={styles.monthYearSelector} onPress={() => setShowYearSelector(true)}>
            <Text style={styles.monthYearText}>
              {monthNames[month]} {year}
            </Text>
            <Ionicons name="chevron-down" size={normalize(16)} color="#333" />
          </TouchableOpacity>

          {/* Year Selector */}
          {showYearSelector && (
            <View style={styles.yearSelectorContainer}>
              <ScrollView style={styles.yearSelector} showsVerticalScrollIndicator={true}>
                {Array.from({ length: 30 }, (_, i) => year - 15 + i).map((yearOption) => (
                  <TouchableOpacity
                    key={yearOption}
                    style={[styles.yearOption, yearOption === year && styles.selectedYearOption]}
                    onPress={() => {
                      setCurrentMonth(new Date(yearOption, month, 1))
                      setShowYearSelector(false)
                    }}
                  >
                    <Text style={[styles.yearOptionText, yearOption === year && styles.selectedYearOptionText]}>
                      {yearOption}
                    </Text>
                  </TouchableOpacity>
                ))}
              </ScrollView>
            </View>
          )}

          {/* Month Selector - This logic seems to be for a separate month picker, not tied to year picker */}
          {/* I'm keeping it as is, but typically month selection would be part of the year selection flow or a separate button */}
          {showMonthSelector && (
            <View style={styles.monthSelectorContainer}>
              <View style={styles.monthSelector}>
                {monthNames.map((monthName, idx) => (
                  <TouchableOpacity
                    key={monthName}
                    style={[styles.monthOption, idx === month && styles.selectedMonthOption]}
                    onPress={() => {
                      setCurrentMonth(new Date(year, idx, 1))
                      setShowMonthSelector(false)
                    }}
                  >
                    <Text style={[styles.monthOptionText, idx === month && styles.selectedMonthOptionText]}>
                      {monthName.substring(0, 3)}
                    </Text>
                  </TouchableOpacity>
                ))}
              </View>
            </View>
          )}
        </View>
        <TouchableOpacity
          style={styles.calendarNavButton}
          onPress={() => {
            const newMonth = new Date(year, month + 1, 1)
            setCurrentMonth(newMonth)
          }}
        >
          <Ionicons name="chevron-forward" size={normalize(20)} color="#333" />
        </TouchableOpacity>
      </View>
    )
  }

  const renderCalendarDays = () => {
    const dayNames = ["Su", "Mo", "Tu", "We", "Th", "Fr", "Sa"]

    return (
      <View style={styles.daysHeader}>
        {dayNames.map((day, index) => (
          <Text key={index} style={styles.dayName}>
            {day}
          </Text>
        ))}
      </View>
    )
  }

  const renderCalendarDates = () => {
    const year = currentMonth.getFullYear()
    const month = currentMonth.getMonth()
    const daysInMonth = getDaysInMonth(year, month)
    const firstDayOfMonth = getFirstDayOfMonth(year, month)

    // Create array for all days in the month
    const days = []

    // Add empty spaces for days before the first day of the month
    for (let i = 0; i < firstDayOfMonth; i++) {
      days.push(null)
    }

    // Add all days in the month
    for (let i = 1; i <= daysInMonth; i++) {
      days.push(new Date(year, month, i))
    }

    // Calculate how many rows we need (ceil of days.length / 7)
    const rows = Math.ceil(days.length / 7)
    const calendarDates = []

    for (let i = 0; i < rows; i++) {
      const week = days.slice(i * 7, (i + 1) * 7)

      // If week is not full, add null values to fill it
      while (week.length < 7) {
        week.push(null)
      }

      calendarDates.push(
        <View key={i} style={styles.calendarRow}>
          {week.map((date, index) => {
            if (!date) {
              return <View key={`empty-${index}`} style={styles.emptyDate} />
            }

            const isSelected =
              value &&
              date.getDate() === value.getDate() &&
              date.getMonth() === value.getMonth() &&
              date.getFullYear() === value.getFullYear()

            const isToday =
              date.getDate() === new Date().getDate() &&
              date.getMonth() === new Date().getMonth() &&
              date.getFullYear() === new Date().getFullYear()

            const isDisabled = isDateDisabled(date)
            const isHovered = hoveredDate === date.getDate()

            return (
              <TouchableOpacity
                key={date.getTime()}
                style={[
                  styles.calendarDate,
                  isSelected && styles.selectedDate,
                  isToday && styles.todayDate,
                  isDisabled && styles.disabledDate,
                  isHovered && styles.hoveredDate,
                ]}
                onPress={() => handleDateSelect(date)}
                disabled={isDisabled}
                onMouseEnter={() => setHoveredDate(date.getDate())}
                onMouseLeave={() => setHoveredDate(null)}
              >
                <Text
                  style={[
                    styles.dateText,
                    isSelected && styles.selectedDateText,
                    isDisabled && styles.disabledDateText,
                  ]}
                >
                  {date.getDate()}
                </Text>
              </TouchableOpacity>
            )
          })}
        </View>,
      )
    }

    return calendarDates
  }

  const renderCalendar = () => {
    return (
      <View style={styles.calendar}>
        {renderCalendarHeader()}
        {renderCalendarDays()}
        <View style={styles.calendarDates}>{renderCalendarDates()}</View>
      </View>
    )
  }

  const renderQuickSelections = () => {
    const today = new Date()
    const yesterday = new Date(today)
    yesterday.setDate(yesterday.getDate() - 1)

    const lastWeek = new Date(today)
    lastWeek.setDate(lastWeek.getDate() - 7)

    const lastMonth = new Date(today)
    lastMonth.setMonth(lastMonth.getMonth() - 1)

    return (
      <View style={styles.quickSelections}>
        <Text style={styles.quickSelectionsTitle}>Quick Select</Text>
        <TouchableOpacity style={styles.quickSelectButton} onPress={() => handleDateSelect(today)}>
          <Text style={styles.quickSelectText}>Today</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickSelectButton} onPress={() => handleDateSelect(yesterday)}>
          <Text style={styles.quickSelectText}>Yesterday</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickSelectButton} onPress={() => handleDateSelect(lastWeek)}>
          <Text style={styles.quickSelectText}>Last Week</Text>
        </TouchableOpacity>
        <TouchableOpacity style={styles.quickSelectButton} onPress={() => handleDateSelect(lastMonth)}>
          <Text style={styles.quickSelectText}>Last Month</Text>
        </TouchableOpacity>
      </View>
    )
  }

  return (
    <View style={[styles.container, style]}>
      <Text style={styles.label}>{label}</Text>
      <TouchableOpacity
        style={[styles.dateButton, disabled && styles.disabledButton]}
        onPress={handleNativeDatePicker}
        disabled={disabled}
      >
        <Text style={[styles.dateText, !value && styles.placeholderText]}>{formatDisplayDate(value)}</Text>
        <Ionicons name="calendar-outline" size={normalize(20)} color={disabled ? "#999" : "#0F4761"} />
      </TouchableOpacity>

      <Modal visible={showPicker} transparent={true} animationType="fade" onRequestClose={() => setShowPicker(false)}>
        <TouchableOpacity style={styles.modalOverlay} activeOpacity={1} onPress={() => setShowPicker(false)}>
          <View style={styles.modalContent} onStartShouldSetResponder={() => true}>
            <View style={styles.modalHeader}>
              <Text style={styles.modalTitle}>Select Date</Text>
              <TouchableOpacity onPress={() => setShowPicker(false)}>
                <Ionicons name="close" size={normalize(24)} color="#333" />
              </TouchableOpacity>
            </View>

            <View style={styles.modalBody}>
              {renderCalendar()}
              {renderQuickSelections()}
            </View>

            {/* <View style={styles.modalFooter}>
              <TouchableOpacity style={[styles.footerButton, styles.cancelButton]} onPress={() => setShowPicker(false)}>
                <Text style={styles.cancelButtonText}>Cancel</Text>
              </TouchableOpacity>
              <TouchableOpacity
                style={[styles.footerButton, styles.applyButton]}
                onPress={() => {
                  if (value) {
                    onChange(value)
                  }
                  setShowPicker(false)
                }}
              >
                <Text style={styles.applyButtonText}>Apply</Text>
              </TouchableOpacity>
            </View> */}
          </View>
        </TouchableOpacity>
      </Modal>
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    marginBottom: spacing(10),
    width: "100%",
  },
  label: {
    fontSize: normalize(13),
    color: "#666",
    marginBottom: spacing(5),
    fontWeight: "500",
  },
  dateButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
    borderWidth: 1,
    borderColor: "#ddd",
    borderRadius: spacing(4),
    paddingHorizontal: spacing(12),
    paddingVertical: spacing(10),
    minHeight: spacing(40), // Reduced height
    backgroundColor: "#fff",
  },
  disabledButton: {
    backgroundColor: "#f5f5f5",
    borderColor: "#e0e0e0",
  },
  dateText: {
    fontSize: normalize(13),
    color: "#333",
  },
  placeholderText: {
    color: "#999",
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: "rgba(0,0,0,0.5)",
    justifyContent: "center",
    alignItems: "center",
  },
  modalContent: {
    width: "90%",
    maxWidth: spacing(500),
    backgroundColor: "white",
    borderRadius: spacing(8),
    overflow: "hidden",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: spacing(2) },
    shadowOpacity: 0.25,
    shadowRadius: spacing(3.84),
    elevation: spacing(5),
    maxHeight: height * 0.9, // Responsive max height
  },
  modalHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    padding: spacing(10),
    borderBottomWidth: 1,
    borderBottomColor: "#eee",
  },
  modalTitle: {
    fontSize: normalize(18),
    fontWeight: "600",
    color: "#333",
  },
  modalBody: {
    flexDirection: "row",
    maxHeight: height * 0.9, // Responsive max height for body
  },
  modalFooter: {
    flexDirection: "row",
    justifyContent: "flex-end",
    padding: spacing(16),
    borderTopWidth: 1,
    borderTopColor: "#eee",
  },
  footerButton: {
    paddingVertical: spacing(8),
    paddingHorizontal: spacing(16),
    borderRadius: spacing(4),
    marginLeft: spacing(8),
  },
  cancelButton: {
    backgroundColor: "#f5f5f5",
  },
  applyButton: {
    backgroundColor: "#0F4761",
  },
  cancelButtonText: {
    color: "#333",
    fontWeight: "500",
    fontSize: normalize(14),
  },
  applyButtonText: {
    color: "white",
    fontWeight: "500",
    fontSize: normalize(14),
  },
  calendar: {
    flex: 3,
    padding: spacing(10),
  },
  calendarHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing(10),
  },
  calendarNavButton: {
    padding: spacing(8),
  },
  monthYearSelector: {
    flexDirection: "row",
    alignItems: "center",
  },
  monthYearText: {
    fontSize: normalize(16),
    fontWeight: "600",
    color: "#333",
    marginRight: spacing(4),
  },
  daysHeader: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: spacing(8),
  },
  dayName: {
    width: spacing(32), // Responsive width
    textAlign: "center",
    fontSize: normalize(12),
    fontWeight: "500",
    color: "#666",
  },
  calendarDates: {},
  calendarRow: {
    flexDirection: "row",
    justifyContent: "space-around",
    marginBottom: spacing(8),
  },
  calendarDate: {
    width: spacing(32), // Responsive width
    height: spacing(32), // Responsive height
    justifyContent: "center",
    alignItems: "center",
    borderRadius: spacing(16), // Responsive border radius
  },
  dateText: {
    fontSize: normalize(14),
    color: "#333",
  },
  emptyDate: {
    width: spacing(32), // Responsive width
    height: spacing(32), // Responsive height
  },
  selectedDate: {
    backgroundColor: "#0F4761",
  },
  selectedDateText: {
    color: "white",
    fontWeight: "bold",
  },
  todayDate: {
    borderWidth: 1,
    borderColor: "#0F4761",
  },
  disabledDate: {
    opacity: 0.4,
  },
  disabledDateText: {
    color: "#999",
  },
  hoveredDate: {
    backgroundColor: "#e6f3f5",
  },
  quickSelections: {
    flex: 1,
    padding: spacing(16),
    backgroundColor: "#f9f9f9",
    borderLeftWidth: 1,
    borderLeftColor: "#eee",
  },
  quickSelectionsTitle: {
    fontSize: normalize(14),
    fontWeight: "600",
    color: "#333",
    marginBottom: spacing(12),
  },
  quickSelectButton: {
    paddingVertical: spacing(8),
    paddingHorizontal: spacing(12),
    borderRadius: spacing(4),
    marginBottom: spacing(8),
    backgroundColor: "#fff",
    borderWidth: 1,
    borderColor: "#ddd",
  },
  quickSelectText: {
    fontSize: normalize(13),
    color: "#333",
  },
  yearSelectorContainer: {
    position: "absolute",
    top: spacing(30),
    left: 0,
    right: 0,
    backgroundColor: "white",
    borderRadius: spacing(8),
    borderWidth: 1,
    borderColor: "#ddd",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: spacing(2) },
    shadowOpacity: 0.1,
    shadowRadius: spacing(2),
    elevation: spacing(3),
    zIndex: 10,
  },
  yearSelector: {
    maxHeight: spacing(200), // Responsive max height
  },
  yearOption: {
    paddingVertical: spacing(8),
    paddingHorizontal: spacing(16),
    borderBottomWidth: 1,
    borderBottomColor: "#f0f0f0",
  },
  selectedYearOption: {
    backgroundColor: "#e6f3f5",
  },
  yearOptionText: {
    fontSize: normalize(14),
    color: "#333",
    textAlign: "center",
  },
  selectedYearOptionText: {
    fontWeight: "bold",
    color: "#0F4761",
  },
  monthSelectorContainer: {
    position: "absolute",
    top: spacing(30),
    left: spacing(-50),
    right: spacing(-50),
    backgroundColor: "white",
    borderRadius: spacing(8),
    borderWidth: 1,
    borderColor: "#ddd",
    shadowColor: "#000",
    shadowOffset: { width: 0, height: spacing(2) },
    shadowOpacity: 0.1,
    shadowRadius: spacing(2),
    elevation: spacing(3),
    zIndex: 10,
  },
  monthSelector: {
    flexDirection: "row",
    flexWrap: "wrap",
    justifyContent: "center",
    padding: spacing(8),
  },
  monthOption: {
    width: "25%",
    paddingVertical: spacing(8),
    paddingHorizontal: spacing(4),
    alignItems: "center",
  },
  selectedMonthOption: {
    backgroundColor: "#e6f3f5",
    borderRadius: spacing(4),
  },
  monthOptionText: {
    fontSize: normalize(14),
    color: "#333",
  },
  selectedMonthOptionText: {
    fontWeight: "bold",
    color: "#0F4761",
  },
})

export default BusinessDatePicker
