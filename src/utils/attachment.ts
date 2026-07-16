import { Alert } from 'react-native';

// Shared attachment picker action.
// TODO: Replace with expo-image-picker / expo-document-picker when added to the project.
// Both packages require permission flows; install and wire per the Expo SDK 57 docs.
export function openAttachmentPicker(): void {
  Alert.alert(
    'Attachments',
    'Photo and document sharing will be available in a future update.',
    [{ text: 'OK' }],
  );
}
