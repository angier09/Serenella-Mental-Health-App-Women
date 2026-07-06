// Agora service to handle connection and session management
import { createAgoraRtcEngine, ClientRoleType, ChannelProfileType } from 'react-native-agora';

const appId = process.env.EXPO_PUBLIC_AGORA_APP_ID || '';

class AgoraService {
  private engine: any;
  private channelName: string = '';
  private uid: number = 0;
  private isInitialized: boolean = false;

  // Initialize the Agora engine
  async initialize() {
    if (this.isInitialized) return;
    
    try {
      if (!appId) {
        throw new Error('Missing EXPO_PUBLIC_AGORA_APP_ID environment variable');
      }

      this.engine = createAgoraRtcEngine();
      this.engine.initialize({ appId });
      
      // Set audio/video configurations
      this.engine.enableVideo();
      this.engine.enableAudio();
      
      this.isInitialized = true;
      console.log('Agora engine initialized successfully');
    } catch (error) {
      console.error('Failed to initialize Agora engine:', error);
      throw error;
    }
  }

  // Join a channel (therapy session)
  async joinChannel(channelName: string, uid: number = 0) {
    if (!this.isInitialized) {
      await this.initialize();
    }
    
    try {
      this.channelName = channelName;
      this.uid = uid;
      
      // Set channel profile and client role
      this.engine.setChannelProfile(ChannelProfileType.ChannelProfileCommunication);
      this.engine.setClientRole(ClientRoleType.ClientRoleBroadcaster);
      
      // Generate a temporary token (in production, you should get this from your server)
      // For testing, you can set the token as null if you have App Certificate disabled
      const token = null;
      
      // Join the channel
      this.engine.joinChannel(token, channelName, uid, {
        // Optional channel media options
        channelMediaOptions: {
          publishCameraTrack: true,
          publishMicrophoneTrack: true,
          autoSubscribeAudio: true,
          autoSubscribeVideo: true,
        },
      });
      
      console.log(`Joined channel: ${channelName}`);
      return true;
    } catch (error) {
      console.error('Failed to join channel:', error);
      throw error;
    }
  }

  // Leave the current channel
  leaveChannel() {
    if (!this.isInitialized) return;
    
    try {
      this.engine.leaveChannel();
      console.log('Left channel');
      return true;
    } catch (error) {
      console.error('Failed to leave channel:', error);
      throw error;
    }
  }

  // Toggle local video (camera)
  toggleLocalVideo(enabled: boolean) {
    if (!this.isInitialized) return;
    this.engine.enableLocalVideo(enabled);
  }

  // Toggle local audio (microphone)
  toggleLocalAudio(enabled: boolean) {
    if (!this.isInitialized) return;
    this.engine.enableLocalAudio(enabled);
  }

  // Switch between front and back camera
  switchCamera() {
    if (!this.isInitialized) return;
    this.engine.switchCamera();
  }

  // Register event listeners
  registerEvents(events: { [key: string]: Function }) {
    if (!this.isInitialized) return;
    
    // Common events to listen for
    const eventNames = [
      'onJoinChannelSuccess',
      'onUserJoined',
      'onUserOffline',
      'onError',
      'onConnectionStateChanged',
    ];
    
    // Register each event with its callback
    Object.keys(events).forEach(eventName => {
      if (eventNames.includes(eventName)) {
        this.engine.addListener(eventName, events[eventName]);
      }
    });
  }

  // Unregister event listeners
  unregisterEvents(eventNames: string[]) {
    if (!this.isInitialized) return;
    
    eventNames.forEach(eventName => {
      this.engine.removeAllListeners(eventName);
    });
  }

  // Destroy the engine when no longer needed
  destroy() {
    if (!this.isInitialized) return;
    
    this.engine.release();
    this.isInitialized = false;
    console.log('Agora engine destroyed');
  }
}

// Export as singleton
export default new AgoraService();
