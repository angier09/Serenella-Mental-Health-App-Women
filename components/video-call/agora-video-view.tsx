import React, { useEffect, useState } from 'react';
import { View, StyleSheet, Text, TouchableOpacity, Platform } from 'react-native';
import { RtcSurfaceView, RtcTextureView } from 'react-native-agora';
import { MaterialIcons } from '@expo/vector-icons';
import AgoraService from '../../lib/agora-services';

interface AgoraVideoViewProps {
  channelName: string;
  uid?: number;
  onCallEnd: () => void;
}

const AgoraVideoView: React.FC<AgoraVideoViewProps> = ({ 
  channelName, 
  uid = 0, 
  onCallEnd 
}) => {
  const [joined, setJoined] = useState(false);
  const [remoteUid, setRemoteUid] = useState<number | null>(null);
  const [isMuted, setIsMuted] = useState(false);
  const [isCameraOff, setIsCameraOff] = useState(false);
  const [sessionTime, setSessionTime] = useState(0);

  useEffect(() => {
    // Initialize Agora and join channel
    const initAgora = async () => {
      try {
        // Request permissions first
        await requestPermissions();
        
        // Initialize Agora service
        await AgoraService.initialize();
        
        // Register event listeners
        AgoraService.registerEvents({
          onJoinChannelSuccess: (connection: any, elapsed: number) => {
            console.log('Successfully joined the channel', connection);
            setJoined(true);
          },
          onUserJoined: (connection: any, remoteUid: number, elapsed: number) => {
            console.log('Remote user joined', remoteUid);
            setRemoteUid(remoteUid);
          },
          onUserOffline: (connection: any, remoteUid: number, reason: number) => {
            console.log('Remote user left', remoteUid);
            setRemoteUid(null);
          },
          onError: (err: any, msg: string) => {
            console.error('Agora error', err, msg);
          }
        });
        
        // Join the channel
        await AgoraService.joinChannel(channelName, uid);
        
        // Start session timer
        const timerInterval = setInterval(() => {
          setSessionTime(prev => prev + 1);
        }, 1000);
        
        return () => {
          clearInterval(timerInterval);
        };
      } catch (error) {
        console.error('Failed to initialize Agora:', error);
      }
    };
    
    initAgora();
    
    // Cleanup when component unmounts
    return () => {
      AgoraService.leaveChannel();
      AgoraService.unregisterEvents([
        'onJoinChannelSuccess',
        'onUserJoined',
        'onUserOffline',
        'onError'
      ]);
    };
  }, [channelName, uid]);

  const requestPermissions = async () => {
    // Permissions are handled by Expo modules
    return true;
  };

  const toggleMute = () => {
    AgoraService.toggleLocalAudio(!isMuted);
    setIsMuted(!isMuted);
  };

  const toggleCamera = () => {
    AgoraService.toggleLocalVideo(!isCameraOff);
    setIsCameraOff(!isCameraOff);
  };

  const switchCamera = () => {
    AgoraService.switchCamera();
  };

  const endCall = () => {
    AgoraService.leaveChannel();
    onCallEnd();
  };

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <View style={styles.container}>
      {/* Remote user's video */}
      {remoteUid !== null ? (
        <View style={styles.remoteContainer}>
          {Platform.OS === 'android' ? (
            <RtcSurfaceView 
              style={styles.remoteVideo} 
              canvas={{ uid: remoteUid }} 
            />
          ) : (
            <RtcTextureView 
              style={styles.remoteVideo} 
              canvas={{ uid: remoteUid }} 
            />
          )}
        </View>
      ) : (
        <View style={styles.waitingContainer}>
          <Text style={styles.waitingText}>
            {joined ? 'Waiting for the other participant to join...' : 'Joining session...'}
          </Text>
        </View>
      )}

      {/* Local user's video */}
      {joined && (
        <View style={styles.localContainer}>
          {!isCameraOff ? (
            Platform.OS === 'android' ? (
              <RtcSurfaceView 
                style={styles.localVideo} 
                canvas={{ uid: 0 }} 
                zOrderMediaOverlay={true}
              />
            ) : (
              <RtcTextureView 
                style={styles.localVideo} 
                canvas={{ uid: 0 }} 
              />
            )
          ) : (
            <View style={[styles.localVideo, styles.cameraOffContainer]}>
              <MaterialIcons name="videocam-off" size={24} color="white" />
            </View>
          )}
        </View>
      )}

      {/* Session timer */}
      <View style={styles.timerContainer}>
        <Text style={styles.timerText}>{formatTime(sessionTime)}</Text>
      </View>

      {/* Call controls */}
      <View style={styles.controlsContainer}>
        <TouchableOpacity 
          style={styles.controlButton} 
          onPress={toggleMute}
        >
          <MaterialIcons 
            name={isMuted ? 'mic-off' : 'mic'} 
            size={24} 
            color="white" 
          />
        </TouchableOpacity>

        <TouchableOpacity 
          style={[styles.controlButton, styles.endCallButton]} 
          onPress={endCall}
        >
          <MaterialIcons name="call-end" size={24} color="white" />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.controlButton} 
          onPress={toggleCamera}
        >
          <MaterialIcons 
            name={isCameraOff ? 'videocam-off' : 'videocam'} 
            size={24} 
            color="white" 
          />
        </TouchableOpacity>

        <TouchableOpacity 
          style={styles.controlButton} 
          onPress={switchCamera}
        >
          <MaterialIcons name="flip-camera-ios" size={24} color="white" />
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a1a',
  },
  remoteContainer: {
    flex: 1,
  },
  remoteVideo: {
    flex: 1,
  },
  waitingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
  },
  waitingText: {
    color: 'white',
    fontSize: 16,
    textAlign: 'center',
  },
  localContainer: {
    position: 'absolute',
    top: 40,
    right: 20,
    width: 100,
    height: 150,
    borderRadius: 10,
    overflow: 'hidden',
    borderWidth: 2,
    borderColor: 'white',
  },
  localVideo: {
    width: '100%',
    height: '100%',
  },
  cameraOffContainer: {
    backgroundColor: '#555',
    justifyContent: 'center',
    alignItems: 'center',
  },
  timerContainer: {
    position: 'absolute',
    top: 10,
    alignSelf: 'center',
    backgroundColor: 'rgba(0,0,0,0.5)',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 15,
  },
  timerText: {
    color: 'white',
    fontSize: 16,
  },
  controlsContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 20,
    backgroundColor: 'rgba(0,0,0,0.5)',
  },
  controlButton: {
    width: 50,
    height: 50,
    borderRadius: 25,
    backgroundColor: '#444',
    justifyContent: 'center',
    alignItems: 'center',
    marginHorizontal: 10,
  },
  endCallButton: {
    backgroundColor: '#ff3b30',
  },
});

export default AgoraVideoView;
