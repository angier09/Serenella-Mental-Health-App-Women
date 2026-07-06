import type React from "react"
import { View, TextInput, Text, StyleSheet } from "react-native"

interface AddressFormProps {
  address: string
  setAddress: (text: string) => void
  city: string
  setCity: (text: string) => void
  state: string
  setState: (text: string) => void
  postalCode: string
  setPostalCode: (text: string) => void
  errors: {
    address?: string
    city?: string
    state?: string
    postalCode?: string
  }
}

const AddressForm: React.FC<AddressFormProps> = ({
  address,
  setAddress,
  city,
  setCity,
  state,
  setState,
  postalCode,
  setPostalCode,
  errors,
}) => {
  return (
    <View style={styles.container}>
      <TextInput
        style={styles.input}
        placeholder="Address"
        placeholderTextColor="#666"
        value={address}
        onChangeText={setAddress}
      />
      {errors.address ? <Text style={styles.errorText}>{errors.address}</Text> : null}

      <View style={styles.row}>
        <View style={styles.halfColumn}>
          <TextInput
            style={styles.input}
            placeholder="City"
            placeholderTextColor="#666"
            value={city}
            onChangeText={setCity}
          />
          {errors.city ? <Text style={styles.errorText}>{errors.city}</Text> : null}
        </View>

        <View style={styles.halfColumn}>
          <TextInput
            style={styles.input}
            placeholder="State/Province"
            placeholderTextColor="#666"
            value={state}
            onChangeText={setState}
          />
          {errors.state ? <Text style={styles.errorText}>{errors.state}</Text> : null}
        </View>
      </View>

      <TextInput
        style={styles.input}
        placeholder="Postal Code"
        placeholderTextColor="#666"
        value={postalCode}
        onChangeText={setPostalCode}
        keyboardType="numeric"
      />
      {errors.postalCode ? <Text style={styles.errorText}>{errors.postalCode}</Text> : null}
    </View>
  )
}

const styles = StyleSheet.create({
  container: {
    width: "100%",
  },
  input: {
    width: "100%",
    height: 50,
    backgroundColor: "#f3f8ff",
    borderRadius: 10,
    paddingHorizontal: 15,
    marginVertical: 10,
    fontSize: 14,
  },
  row: {
    flexDirection: "row",
    justifyContent: "space-between",
  },
  halfColumn: {
    width: "48%",
  },
  errorText: {
    color: "red",
    fontSize: 12,
    marginTop: -5,
    marginBottom: 5,
  },
})

export default AddressForm

