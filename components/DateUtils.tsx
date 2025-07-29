/**
 * Utilidades para el manejo de fechas en la aplicación
 */

/**
 * Convierte una fecha en formato .NET a formato DD/MM/YYYY
 * @param dotNetDateString Fecha en formato .NET (/Date(timestamp)/)
 * @returns Fecha formateada como DD/MM/YYYY o "-" si no es válida
 */
export const parseDotNetDate = (dotNetDateString: string | null | undefined): string => {
    // Si no hay fecha, mostrar un guión
    if (!dotNetDateString) return "-"
  
    try {
      // Verificar si es formato .NET
      if (typeof dotNetDateString === "string" && dotNetDateString.includes("/Date(")) {
        // Extraer el timestamp usando una expresión regular más robusta
        const matches = dotNetDateString.match(/\/Date$$(\d+)(?:[+-]\d+)?$$\//)
  
        if (matches && matches[1]) {
          // Convertir el timestamp a número
          const timestamp = Number.parseInt(matches[1], 10)
  
          // Crear objeto Date
          const date = new Date(timestamp)
  
          // Verificar que la fecha sea válida
          if (!isNaN(date.getTime())) {
            // Formatear como DD/MM/YYYY
            const day = String(date.getDate()).padStart(2, "0")
            const month = String(date.getMonth() + 1).padStart(2, "0")
            const year = date.getFullYear()
  
            return `${day}/${month}/${year}`
          }
        }
      }
  
      // Si no es formato .NET o no se pudo parsear, devolver el string original
      return dotNetDateString
    } catch (error) {
      console.error("Error parsing .NET date:", error, dotNetDateString)
      return "-"
    }
  }
  
  /**
   * Convierte una fecha en formato DD/MM/YYYY a un objeto Date
   * @param dateString Fecha en formato DD/MM/YYYY
   * @returns Objeto Date o null si no es válida
   */
  export const parseDate = (dateString: string | null | undefined): Date | null => {
    if (!dateString) return null
  
    try {
      const [day, month, year] = dateString.split("/")
      return new Date(`${year}-${month}-${day}`)
    } catch (error) {
      console.error("Error parsing date:", error, dateString)
      return null
    }
  }
  
  /**
   * Formatea una fecha como DD/MM/YYYY
   * @param date Objeto Date a formatear
   * @returns Fecha formateada como DD/MM/YYYY o cadena vacía si no es válida
   */
  export const formatDisplayDate = (date: Date | null | undefined): string => {
    if (!date) return ""
  
    try {
      const d = new Date(date)
  
      // Verificar que la fecha sea válida
      if (isNaN(d.getTime())) return ""
  
      const day = String(d.getDate()).padStart(2, "0")
      const month = String(d.getMonth() + 1).padStart(2, "0")
      const year = d.getFullYear()
  
      return `${day}/${month}/${year}`
    } catch (error) {
      console.error("Error formatting date:", error, date)
      return ""
    }
  }
  
  /**
   * Formatea una fecha como YYYY-MM-DD (para API)
   * @param date Objeto Date a formatear
   * @returns Fecha formateada como YYYY-MM-DD o cadena vacía si no es válida
   */
  export const formatApiDate = (date: Date | null | undefined): string => {
    if (!date) return ""
  
    try {
      const d = new Date(date)
  
      // Verificar que la fecha sea válida
      if (isNaN(d.getTime())) return ""
  
      const day = String(d.getDate()).padStart(2, "0")
      const month = String(d.getMonth() + 1).padStart(2, "0")
      const year = d.getFullYear()
  
      return `${year}-${month}-${day}`
    } catch (error) {
      console.error("Error formatting API date:", error, date)
      return ""
    }
  }
  