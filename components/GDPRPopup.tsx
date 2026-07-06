import React from "react";
import { Modal, View, Text, TouchableOpacity, StyleSheet } from "react-native";

interface GDPRPopupProps {
  isVisible: boolean;
  onClose: () => void;
}

const GDPRPopup: React.FC<GDPRPopupProps> = ({ isVisible, onClose }) => {
  return (
    <Modal
      animationType="fade"
      transparent={true}
      visible={isVisible}
      onRequestClose={onClose}
    >
      <View style={styles.centeredView}>
        <View style={styles.modalView}>
          <Text style={styles.modalTitle}>Data Privacy Notice</Text>
          <Text style={styles.modalText}>
            In accordance with GDPR, we want to inform you about how we handle
            your data:
          </Text>
          <Text style={styles.bulletPoint}>
            • We store records of your sessions with therapists.
          </Text>
          <Text style={styles.bulletPoint}>
            • We track your activities such as hobbies and music preferences to
            provide personalized recommendations.
          </Text>
          <Text style={styles.bulletPoint}>
            • Your data is fully secure and all required privacy concerns are
            addressed.
          </Text>
          <Text style={styles.modalText}>
            By using our app, you consent to our data practices. You can request
            to view, modify, or delete your data at any time.
          </Text>
          <TouchableOpacity style={styles.button} onPress={onClose}>
            <Text style={styles.buttonText}>I Understand</Text>
          </TouchableOpacity>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  centeredView: {
    flex: 1,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "rgba(0, 0, 0, 0.5)",
  },
  modalView: {
    margin: 20,
    backgroundColor: "#1C1C4D",
    borderRadius: 20,
    padding: 35,
    alignItems: "center",
    shadowColor: "#000",
    shadowOffset: {
      width: 0,
      height: 2,
    },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 5,
  },
  modalTitle: {
    marginBottom: 15,
    textAlign: "center",
    fontSize: 20,
    fontWeight: "bold",
    color: "#fff",
  },
  modalText: {
    marginBottom: 15,
    textAlign: "center",
    color: "#f3f8ff",
  },
  bulletPoint: {
    marginBottom: 10,
    textAlign: "left",
    color: "#f3f8ff",
    alignSelf: "stretch",
  },
  button: {
    borderRadius: 20,
    padding: 10,
    elevation: 2,
    backgroundColor: "#6c8af6",
  },
  buttonText: {
    color: "white",
    fontWeight: "bold",
    textAlign: "center",
  },
});

export default GDPRPopup;
