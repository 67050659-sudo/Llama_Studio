import React, { useState, useEffect } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TextInput,
  TouchableOpacity,
  FlatList,
  SafeAreaView,
  StatusBar,
  Image,
  Linking,
} from 'react-native';
import { Directory, File, Paths } from 'expo-file-system';
import * as ImagePicker from 'expo-image-picker';

const notesFile = new File(Paths.document, 'notes.json');
const photosDir = new Directory(Paths.document, 'photos');

export default function App() {
  const [noteText, setNoteText] = useState('');
  const [pendingPhoto, setPendingPhoto] = useState(null);
  const [notes, setNotes] = useState([]);
  const [permissionMessage, setPermissionMessage] = useState('');
  const [showSettingsButton, setShowSettingsButton] = useState(false);

  useEffect(() => {
    loadNotes();
  }, []);

  const loadNotes = () => {
    try {
      if (notesFile.exists) {
        const content = notesFile.textSync();
        const parsed = JSON.parse(content);
        if (Array.isArray(parsed)) {
          setNotes(parsed);
        }
      }
    } catch {
      setNotes([]);
    }
  };

  const saveNotes = (updatedNotes) => {
    try {
      notesFile.write(JSON.stringify(updatedNotes));
    } catch {
      // Ignore write errors
    }
  };

  const ensurePhotosDir = () => {
    if (!photosDir.exists) {
      photosDir.create({ intermediates: true });
    }
  };

  const savePhotoToDocuments = (sourceUri) => {
    ensurePhotosDir();
    const fileName = `photo-${Date.now()}.jpg`;
    const sourceFile = new File(sourceUri);
    const destFile = new File(photosDir, fileName);
    sourceFile.copy(destFile);
    return fileName;
  };

  const openCamera = async () => {
    const result = await ImagePicker.launchCameraAsync({
      quality: 0.5,
    });

    if (result.canceled || !result.assets || result.assets.length === 0) {
      return;
    }

    const fileName = savePhotoToDocuments(result.assets[0].uri);
    setPendingPhoto(fileName);
  };

  const handleTakePhoto = async () => {
    setPermissionMessage('');
    setShowSettingsButton(false);

    try {
      let permission = await ImagePicker.getCameraPermissionsAsync();

      if (!permission.granted && permission.canAskAgain) {
        permission = await ImagePicker.requestCameraPermissionsAsync();
      }

      if (permission.granted) {
        await openCamera();
        return;
      }

      if (permission.canAskAgain) {
        setPermissionMessage(
          'The camera is needed to add a photo. Tap Take photo to allow it.'
        );
        return;
      }

      setPermissionMessage('Camera access is off. Turn it on in Settings.');
      setShowSettingsButton(true);
    } catch (error) {
      setPermissionMessage(error?.message || 'Could not open camera.');
    }
  };

  const addNote = () => {
    const trimmed = noteText.trim();
    if (!trimmed && !pendingPhoto) {
      return;
    }

    const newNote = {
      id: Date.now().toString(),
      text: trimmed,
      photo: pendingPhoto || undefined,
      createdAt: new Date().toLocaleString(),
    };

    const updated = [newNote, ...notes];
    setNotes(updated);
    saveNotes(updated);
    setNoteText('');
    setPendingPhoto(null);
  };

  const getPhotoUri = (fileName) => {
    if (!fileName) {
      return null;
    }
    return new File(photosDir, fileName).uri;
  };

  const renderNote = ({ item }) => {
    const photoUri = getPhotoUri(item.photo);
    return (
      <View style={styles.noteItem}>
        {photoUri ? (
          <Image source={{ uri: photoUri }} style={styles.noteThumbnail} />
        ) : null}
        <View style={styles.noteContent}>
          {item.text ? <Text style={styles.noteText}>{item.text}</Text> : null}
          {item.createdAt ? (
            <Text style={styles.noteDate}>{item.createdAt}</Text>
          ) : null}
        </View>
      </View>
    );
  };

  return (
    <SafeAreaView style={styles.container}>
      <StatusBar barStyle="dark-content" />
      <View style={styles.header}>
        <Text style={styles.title}>Photo Notes</Text>
      </View>

      <View style={styles.inputSection}>
        <TextInput
          style={styles.input}
          placeholder="Write a note..."
          value={noteText}
          onChangeText={setNoteText}
          multiline
        />

        {pendingPhoto ? (
          <View style={styles.previewRow}>
            <Image
              source={{ uri: getPhotoUri(pendingPhoto) }}
              style={styles.previewImage}
            />
            <Text style={styles.previewLabel}>Photo attached</Text>
          </View>
        ) : null}

        {permissionMessage ? (
          <View style={styles.permissionBox}>
            <Text style={styles.permissionText}>{permissionMessage}</Text>
            {showSettingsButton ? (
              <TouchableOpacity
                style={styles.settingsButton}
                onPress={() => Linking.openSettings()}
              >
                <Text style={styles.settingsButtonText}>Open Settings</Text>
              </TouchableOpacity>
            ) : null}
          </View>
        ) : null}

        <View style={styles.buttonRow}>
          <TouchableOpacity
            style={styles.photoButton}
            onPress={handleTakePhoto}
          >
            <Text style={styles.photoButtonText}>Take photo</Text>
          </TouchableOpacity>

          <TouchableOpacity style={styles.addButton} onPress={addNote}>
            <Text style={styles.addButtonText}>Add note</Text>
          </TouchableOpacity>
        </View>
      </View>

      <FlatList
        data={notes}
        keyExtractor={(item) => item.id}
        renderItem={renderNote}
        contentContainerStyle={styles.listContent}
        ListEmptyComponent={
          <Text style={styles.emptyText}>No notes yet.</Text>
        }
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#f8fafc',
  },
  header: {
    paddingHorizontal: 20,
    paddingTop: 16,
    paddingBottom: 12,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    color: '#0f172a',
  },
  inputSection: {
    paddingHorizontal: 20,
    marginBottom: 16,
    gap: 10,
  },
  input: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#cbd5e1',
    borderRadius: 10,
    padding: 12,
    fontSize: 16,
    minHeight: 80,
    textAlignVertical: 'top',
    color: '#0f172a',
  },
  previewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  previewImage: {
    width: 48,
    height: 48,
    borderRadius: 8,
  },
  previewLabel: {
    fontSize: 14,
    color: '#475569',
  },
  permissionBox: {
    backgroundColor: '#fef3c7',
    borderWidth: 1,
    borderColor: '#f59e0b',
    borderRadius: 10,
    padding: 12,
    gap: 8,
  },
  permissionText: {
    fontSize: 14,
    color: '#92400e',
  },
  settingsButton: {
    backgroundColor: '#b45309',
    minHeight: 48,
    borderRadius: 8,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 14,
  },
  settingsButtonText: {
    color: '#ffffff',
    fontSize: 14,
    fontWeight: '600',
  },
  buttonRow: {
    flexDirection: 'row',
    gap: 10,
  },
  photoButton: {
    flex: 1,
    backgroundColor: '#e2e8f0',
    minHeight: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  photoButtonText: {
    color: '#0f172a',
    fontSize: 16,
    fontWeight: '600',
  },
  addButton: {
    flex: 1,
    backgroundColor: '#2563eb',
    minHeight: 48,
    borderRadius: 10,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: 16,
  },
  addButtonText: {
    color: '#ffffff',
    fontSize: 16,
    fontWeight: '600',
  },
  listContent: {
    paddingHorizontal: 20,
    paddingBottom: 24,
    gap: 10,
  },
  noteItem: {
    backgroundColor: '#ffffff',
    borderWidth: 1,
    borderColor: '#e2e8f0',
    borderRadius: 10,
    padding: 14,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  noteThumbnail: {
    width: 60,
    height: 60,
    borderRadius: 8,
  },
  noteContent: {
    flex: 1,
  },
  noteText: {
    fontSize: 16,
    color: '#0f172a',
  },
  noteDate: {
    fontSize: 12,
    color: '#64748b',
    marginTop: 6,
  },
  emptyText: {
    textAlign: 'center',
    color: '#64748b',
    marginTop: 32,
    fontSize: 16,
  },
});
