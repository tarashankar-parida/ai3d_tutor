export interface Message {
  id: string;
  role: 'user' | 'model';
  text: string;
  image?: string; // Base64 string
  timestamp: Date;
}

export interface ChatState {
  messages: Message[];
  isLoading: boolean;
  isSpeaking: boolean;
}
