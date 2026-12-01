import React, { useState } from 'react';
import {
  Modal,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { useApp } from '../context/AppContext';

interface AddSubjectModalProps {
  visible: boolean;
  onClose: () => void;
}

export const AddSubjectModal: React.FC<AddSubjectModalProps> = ({ visible, onClose }) => {
  const { colors, addSubject } = useApp();
  const [name, setName] = useState('');
  const [error, setError] = useState<string | null>(null);

  const handleAdd = async () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setError('বিষয়ের নাম খালি রাখা যাবে না');
      return;
    }

    const created = await addSubject(trimmed);
    if (!created) {
      setError('এই নামের একটি বিষয় ইতিমধ্যে রয়েছে');
      return;
    }

    setName('');
    setError(null);
    onClose();
  };

  const handleCancel = () => {
    setName('');
    setError(null);
    onClose();
  };

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      onRequestClose={handleCancel}
    >
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
        style={styles.overlay}
      >
        <TouchableOpacity
          activeOpacity={1}
          onPress={handleCancel}
          style={styles.backdrop}
        />
        <View
          style={[
            styles.dialog,
            {
              backgroundColor: colors.surface,
              borderColor: colors.border,
            },
          ]}
        >
          <Text style={[styles.title, { color: colors.textPrimary }]}>
            নতুন বিষয় যোগ করুন
          </Text>
          <Text style={[styles.description, { color: colors.textSecondary }]}>
            আপনার নোটগুলো গুছিয়ে রাখতে নতুন বিষয়ের নাম লিখুন।
          </Text>

          <TextInput
            style={[
              styles.input,
              {
                backgroundColor: colors.surfaceSubtle,
                borderColor: error ? colors.danger : colors.border,
                color: colors.textPrimary,
              },
            ]}
            placeholder="যেমন: পদার্থবিজ্ঞান, রসায়ন, সাধারণ জ্ঞান"
            placeholderTextColor={colors.textMuted}
            value={name}
            onChangeText={(text) => {
              setName(text);
              if (error) setError(null);
            }}
            autoFocus
            maxLength={35}
            returnKeyType="done"
            onSubmitEditing={handleAdd}
          />

          {error ? <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text> : null}

          <View style={styles.buttonRow}>
            <TouchableOpacity
              onPress={handleCancel}
              style={[styles.button, styles.cancelButton, { borderColor: colors.border }]}
              activeOpacity={0.7}
            >
              <Text style={[styles.buttonText, { color: colors.textSecondary }]}>বাতিল</Text>
            </TouchableOpacity>

            <TouchableOpacity
              onPress={handleAdd}
              style={[styles.button, styles.addButton, { backgroundColor: colors.accent }]}
              activeOpacity={0.8}
            >
              <Text style={[styles.buttonText, { color: colors.accentContrast, fontWeight: '700' }]}>
                যোগ করুন
              </Text>
            </TouchableOpacity>
          </View>
        </View>
      </KeyboardAvoidingView>
    </Modal>
  );
};

const styles = StyleSheet.create({
  overlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.65)',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  backdrop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
  },
  dialog: {
    width: '100%',
    maxWidth: 400,
    borderRadius: 16,
    borderWidth: 1,
    padding: 22,
    zIndex: 10,
  },
  title: {
    fontSize: 19,
    fontWeight: '700',
    letterSpacing: -0.3,
    marginBottom: 6,
  },
  description: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: 16,
  },
  input: {
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 14,
    paddingVertical: 12,
    fontSize: 15,
    marginBottom: 8,
  },
  errorText: {
    fontSize: 12,
    marginBottom: 10,
    marginLeft: 2,
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
    marginTop: 10,
  },
  button: {
    flex: 1,
    paddingVertical: 12,
    borderRadius: 10,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cancelButton: {
    borderWidth: 1,
  },
  addButton: {},
  buttonText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
