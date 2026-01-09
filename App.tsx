import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  ScrollView,
  StyleSheet,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
} from 'react-native';
import { useLLM, SMOLLM2_1_135M, Message } from 'react-native-executorch';

export default function App() {
  const [inputText, setInputText] = useState('');
  const [messages, setMessages] = useState<Message[]>([]);

  // Initialize the model - it will auto-download on first use
  const llm = useLLM({ model: SMOLLM2_1_135M });

  // Monitor model status
  useEffect(() => {
    if (llm.error) {
      console.error('Model error:', llm.error);
    }
  }, [llm.error]);

  // Handle sending message
  const handleSend = async () => {
    if (!inputText.trim() || !llm.isReady || llm.isGenerating) return;

    const userMessage = inputText.trim();
    setInputText('');

    // Add user message to chat
    setMessages(prev => [
      ...prev,
      { role: 'user', content: userMessage }
    ]);

    // Prepare chat history for the model
    const chatHistory: Message[] = [
      { role: 'system', content: 'You are a helpful assistant' },
      ...messages,
      { role: 'user', content: userMessage }
    ];

    // Log sending data
    console.log('📤 Sending message data:', JSON.stringify(chatHistory, null, 2));

    // Generate response
    await llm.generate(chatHistory);

    // Add model response to chat
    if (llm.response) {
      // Log response data
      console.log('📥 Received response:', JSON.stringify({
        role: 'assistant',
        content: llm.response,
        length: llm.response.length
      }, null, 2));

      setMessages(prev => [...prev, { role: 'assistant', content: llm.response }]);
    }
  };

  return (
    <SafeAreaView style={styles.safeArea}>
      <KeyboardAvoidingView
        style={styles.container}
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
      >
        {/* Model Status */}
        <View style={styles.statusBar}>
          {!llm.isReady && (
            <View style={styles.statusContent}>
              <ActivityIndicator size="small" color="#007AFF" />
              <Text style={styles.statusText}>
                {llm.downloadProgress > 0 && llm.downloadProgress < 1
                  ? `Downloading model: ${(llm.downloadProgress * 100).toFixed(0)}%`
                  : 'Loading model...'}
              </Text>
            </View>
          )}
          {llm.isReady && (
            <Text style={styles.statusReady}>✓ Model Ready (SmolLM2-135M)</Text>
          )}
          {llm.error && (
            <Text style={styles.statusError}>
              Error: {typeof llm.error === 'string' ? llm.error : JSON.stringify(llm.error)}
            </Text>
          )}
        </View>

        {/* Chat Messages */}
        <ScrollView
          style={styles.messagesContainer}
          contentContainerStyle={styles.messagesContent}
        >
          {messages.length === 0 && (
            <Text style={styles.emptyText}>
              Send a message to start chatting with SmolLM2-135M
            </Text>
          )}
          {messages.map((msg, index) => (
            <View
              key={index}
              style={[
                styles.messageBubble,
                msg.role === 'user' ? styles.userBubble : styles.assistantBubble
              ]}
            >
              <Text style={styles.messageRole}>
                {msg.role === 'user' ? 'You' : 'AI'}
              </Text>
              <Text style={styles.messageText}>{msg.content}</Text>
            </View>
          ))}

          {/* Show generating indicator */}
          {llm.isGenerating && (
            <View style={[styles.messageBubble, styles.assistantBubble]}>
              <Text style={styles.messageRole}>AI</Text>
              <View style={styles.generatingContainer}>
                <ActivityIndicator size="small" color="#666" />
                <Text style={styles.generatingText}>Generating...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input Area */}
        <View style={styles.inputContainer}>
          <TextInput
            style={styles.input}
            placeholder="Type your message..."
            value={inputText}
            onChangeText={setInputText}
            multiline
            maxLength={500}
            editable={llm.isReady && !llm.isGenerating}
          />
          <TouchableOpacity
            style={[
              styles.sendButton,
              (!llm.isReady || llm.isGenerating || !inputText.trim()) &&
              styles.sendButtonDisabled
            ]}
            onPress={handleSend}
            disabled={!llm.isReady || llm.isGenerating || !inputText.trim()}
          >
            <Text style={styles.sendButtonText}>Send</Text>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  container: {
    flex: 1,
    backgroundColor: '#f5f5f5',
  },
  statusBar: {
    backgroundColor: '#fff',
    padding: 12,
    borderBottomWidth: 1,
    borderBottomColor: '#e0e0e0',
  },
  statusContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  statusText: {
    fontSize: 14,
    color: '#666',
  },
  statusReady: {
    fontSize: 14,
    color: '#4CAF50',
    fontWeight: '500',
  },
  statusError: {
    fontSize: 14,
    color: '#f44336',
  },
  messagesContainer: {
    flex: 1,
  },
  messagesContent: {
    padding: 16,
  },
  emptyText: {
    textAlign: 'center',
    color: '#999',
    marginTop: 40,
    fontSize: 16,
  },
  messageBubble: {
    marginBottom: 16,
    padding: 12,
    borderRadius: 12,
    maxWidth: '80%',
  },
  userBubble: {
    backgroundColor: '#007AFF',
    alignSelf: 'flex-end',
  },
  assistantBubble: {
    backgroundColor: '#fff',
    alignSelf: 'flex-start',
    borderWidth: 1,
    borderColor: '#e0e0e0',
  },
  messageRole: {
    fontSize: 12,
    fontWeight: '600',
    marginBottom: 4,
    color: '#666',
  },
  messageText: {
    fontSize: 16,
    color: '#333',
  },
  generatingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  generatingText: {
    fontSize: 14,
    color: '#666',
    fontStyle: 'italic',
  },
  inputContainer: {
    flexDirection: 'row',
    padding: 12,
    backgroundColor: '#fff',
    borderTopWidth: 1,
    borderTopColor: '#e0e0e0',
    gap: 8,
  },
  input: {
    flex: 1,
    backgroundColor: '#f5f5f5',
    borderRadius: 20,
    paddingHorizontal: 16,
    paddingVertical: 10,
    fontSize: 16,
    maxHeight: 100,
  },
  sendButton: {
    backgroundColor: '#007AFF',
    borderRadius: 20,
    paddingHorizontal: 20,
    paddingVertical: 10,
    justifyContent: 'center',
  },
  sendButtonDisabled: {
    backgroundColor: '#ccc',
  },
  sendButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
});