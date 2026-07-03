import React, { useState, useEffect } from 'react';
import Dashboard from './components/Dashboard';
import ChatbotWidget from './components/ChatbotWidget';
import './App.css';

// Safe localStorage utility to prevent crashes in sandboxed environments (like VS Code Simple Browser preview)
const safeLocalStorage = {
  getItem: (key) => {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn("localStorage is not accessible in this environment:", e);
      return null;
    }
  },
  setItem: (key, value) => {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn("localStorage cannot write in this environment:", e);
    }
  }
};

const DEFAULT_CONFIG = {
  botMode: "embassy", // 'embassy' | 'ai'
  botName: "Embassy Assistant",
  welcomeMessage: "Welcome to the Embassy of India, Kathmandu. Got any question?",
  placeholderText: "Type here...",
  themeColor: "#1e3a8a",
  headerBg: "#1e3a8a",
  botBubbleBg: "#f1f5f9",
  botBubbleText: "#1e293b",
  userBubbleBg: "#1e3a8a",
  userBubbleText: "#ffffff",
  avatarType: "preset", // 'preset' | 'image'
  avatarPreset: "support", // 'bot' | 'sparkles' | 'support'
  avatarUrl: "",
  position: "right", // 'right' | 'left'
  systemInstructions: "You are a helpful, polite, and intelligent AI assistant. Answer the user's questions clearly and concisely.",
  temperature: 0.7,
  apiKey: safeLocalStorage.getItem("gkk_gemini_api_key") || "",
  quickReplies: ["What are your services?", "How do I contact you?", "What can you do?"]
};

export default function App() {
  const [config, setConfig] = useState(DEFAULT_CONFIG);
  const [isWidgetMode, setIsWidgetMode] = useState(false);
  const [resetCounter, setResetCounter] = useState(0);

  // Check URL parameters on mount to determine if we are embedding the widget
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const mode = params.get('mode');
    
    if (mode === 'widget') {
      setIsWidgetMode(true);
      
      let widgetConfig = { ...DEFAULT_CONFIG };
      const configParam = params.get('config');
      const apiKeyParam = params.get('apiKey');

      if (configParam) {
        try {
          const parsed = JSON.parse(decodeURIComponent(configParam));
          widgetConfig = { ...widgetConfig, ...parsed };
        } catch (e) {
          console.error("Error parsing widget config:", e);
        }
      }

      if (apiKeyParam) {
        widgetConfig.apiKey = apiKeyParam;
      }

      setConfig(widgetConfig);
    }
  }, []);

  // Save API key to localStorage when it changes in the dashboard
  const handleSetConfig = (newConfig) => {
    if (typeof newConfig === 'function') {
      setConfig(prev => {
        const next = newConfig(prev);
        if (next.apiKey !== prev.apiKey) {
          safeLocalStorage.setItem("gkk_gemini_api_key", next.apiKey);
        }
        return next;
      });
    } else {
      if (newConfig.apiKey !== config.apiKey) {
        safeLocalStorage.setItem("gkk_gemini_api_key", newConfig.apiKey);
      }
      setConfig(newConfig);
    }
  };

  const handleResetChat = () => {
    // Increment resetCounter to trigger a re-mount/reset inside the ChatbotWidget
    setResetCounter(prev => prev + 1);
  };

  // Render Widget Mode (strictly the widget alone, ideal for standard iframe embed)
  if (isWidgetMode) {
    return (
      <div className="widget-only-container">
        <ChatbotWidget 
          key={`widget-only-${resetCounter}`}
          config={config} 
          alwaysOpen={true} 
        />
      </div>
    );
  }

  // Render full Customizer Dashboard
  return (
    <div className="app-container">
      <Dashboard 
        config={config} 
        setConfig={handleSetConfig} 
        onResetChat={handleResetChat}
      />
      {/* We mount the chatbot widget in the App layout too, but Dashboard handles placing it in the iframe mockup.
          Let's render a custom key so that resetting forces the widget to reload. */}
      <div style={{ display: 'none' }}>
        <span key={`reset-${resetCounter}`}></span>
      </div>
    </div>
  );
}
