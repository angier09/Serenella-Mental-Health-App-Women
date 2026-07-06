// app/video-call.tsx
import React, { useEffect } from 'react';
import { View, StyleSheet, BackHandler, Alert } from 'react-native';
import { useLocalSearchParams, useRouter } from 'expo-router';
import * as ScreenOrientation from 'expo-screen-orientation';
import AgoraVideoView from '../components/video-call/agora-video-view';

export default function VideoCallScreen() {
  const router = useRouter();
  const params = useLocalSearchParams();
  
  // Extract params from URL
  const sessionId = params.sessionId as string;
  const therapistName = params.therapistName as string;
  const isTherapist = params.isTherapist === 'true';
  
  // Generate a channel name based on the session ID
  const channelName = `therapy-session-${sessionId}`;

  useEffect(() => {
    // Lock to portrait orientation for the call
    ScreenOrientation.lockAsync(ScreenOrientation.OrientationLock.PORTRAIT);
    
    // Handle back button to prevent accidental exits
    const backHandler = BackHandler.addEventListener('hardwareBackPress', () => {
      confirmEndCall();
      return true;
    });
    
    return () => {
      // Unlock orientation when leaving the screen
      ScreenOrientation.unlockAsync();
      backHandler.remove();
    };
  }, []);

  const confirmEndCall = () => {
    Alert.alert(
      'End Call',
      'Are you sure you want to end this therapy session?',
      [
        {
          text: 'Cancel',
          style: 'cancel',
        },
        {
          text: 'End Call',
          style: 'destructive',
          onPress: handleCallEnd,
        },
      ],
      { cancelable: false }
    );
  };

  const handleCallEnd = () => {
    // Navigate back
    router.back();
  };

  return (
    <View style={styles.container}>
      <AgoraVideoView
        channelName={channelName}
        onCallEnd={handleCallEnd}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
});