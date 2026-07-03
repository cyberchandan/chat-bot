import React, { useState, useEffect, useRef } from 'react';
import { Send, MessageSquare, X, RefreshCw, AlertTriangle, Sparkles, User, Bot, Trash2 } from 'lucide-react';
import { sendMessageToGemini } from '../gemini';

export default function ChatbotWidget({ config, isDemoMode = false, alwaysOpen = false }) {
  const [isOpen, setIsOpen] = useState(alwaysOpen || isDemoMode);
  const [messages, setMessages] = useState([]);
  const [inputValue, setInputValue] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [flowState, setFlowState] = useState('START');
  const [userName, setUserName] = useState('');
  
  const messagesEndRef = useRef(null);

  // Load welcome message when configuration changes or widget resets
  useEffect(() => {
    resetChat();
  }, [config.welcomeMessage, config.botName, config.botMode]);

  // Scroll to bottom on new messages
  useEffect(() => {
    if (messagesEndRef.current) {
      messagesEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isGenerating]);

  const resetChat = () => {
    setMessages([
      {
        id: 'welcome',
        sender: 'bot',
        text: config.welcomeMessage || 'Welcome to the Embassy of India, Kathmandu. Got any question?',
        timestamp: new Date()
      }
    ]);
    setFlowState('START');
    setUserName('');
    setErrorMsg('');
    setIsGenerating(false);
  };

  const handleEmbassyFlow = (userText) => {
    const text = userText.trim();
    setErrorMsg('');

    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: text,
      timestamp: new Date()
    };

    let nextState = flowState;
    let botResponse = '';

    if (flowState === 'START') {
      if (text.toLowerCase() === 'yes') {
        nextState = 'ASK_NAME';
        botResponse = "Before we get started, what's your name?";
      } else if (text.toLowerCase() === 'no') {
        nextState = 'THANK_YOU';
        botResponse = "Thank you for visiting. Have a good day!";
      } else {
        nextState = 'START';
        botResponse = "Got any question? Please select Yes or No below.";
      }
    } else if (flowState === 'ASK_NAME') {
      setUserName(text);
      nextState = 'SELECT_SERVICE';
      botResponse = `Hi ${text}! Please select Service below:\n\ni) 3rd Country Travel NOC\nii) Embassy Registration for Indian Nationals`;
    } else if (flowState === 'SELECT_SERVICE') {
      if (text === '3rd Country Travel NOC' || text.includes('3rd') || text.includes('NOC')) {
        nextState = 'NOC_SUBOPTIONS';
        botResponse = "Please select one of the options below:\n\nI) Do you need No Objection Certificate (NOC) to travel from Nepal to a third country?\nII) Who is exempted from requirement of travel NOC?";
      } else if (text === 'Embassy Registration for Indian Nationals' || text.includes('Registration') || text.includes('Indian')) {
        nextState = 'REGISTRATION_SUBOPTIONS';
        botResponse = "Please select one of the options below:\n\nI) First-time Registration\nII) Renewal/Loss of Old Registration\nIII) Form for Registration";
      } else {
        nextState = 'SELECT_SERVICE';
        botResponse = `Please select Service below:\n\ni) 3rd Country Travel NOC\nii) Embassy Registration for Indian Nationals`;
      }
    } else if (flowState === 'NOC_SUBOPTIONS') {
      if (text.includes('Do you need') || text.includes('Certificate') || text.includes('Nepal to a third country')) {
        nextState = 'NOC_OPTION_1';
        botResponse = "Option 1: Please visit following link for more details:\nhttps://www.indembkathmandu.gov.in/latest-advisory-regarding-consular-services\n\nAny other query?";
      } else if (text.includes('exempted') || text.includes('Who is')) {
        nextState = 'NOC_OPTION_2';
        botResponse = "Option 2:\ni) Diplomatic Passport holders\nii) Minors under age of 10 years\niii) Transit passengers who will not cross Nepal immigration\n\nAny other query?";
      } else {
        nextState = 'NOC_SUBOPTIONS';
        botResponse = "Please choose one of the options for 3rd Country Travel NOC:";
      }
    } else if (flowState === 'REGISTRATION_SUBOPTIONS') {
      if (text.includes('First-time') || text.includes('First time')) {
        nextState = 'REG_OPTION_1';
        botResponse = "Option 1: Please visit Embassy of India, Kathmandu with following documents:\n1) Passport/ voter ID issued by Election Commission of India or In case of minor-Birth certificate of the Child a/w parents proof of Indian Nationality\n2) Residence proof\n\nAny other query?";
      } else if (text.includes('Renewal') || text.includes('Loss') || text.includes('Old Registration')) {
        nextState = 'REG_OPTION_2';
        botResponse = "Option 2: Please visit Embassy of India, Kathmandu with following documents:\n1) Passport/ voter ID issued by Election Commission of India or In case of minor-Birth certificate of the Child a/w parents proof of Indian Nationality\n2) Residence proof\n3) Old Registration or FIR Copy of lost report (in case of Loss)\n4) Fees - NPR 3290/-\n\nAny other query?";
      } else if (text.includes('Form') || text.includes('Form for Registration')) {
        nextState = 'REG_OPTION_3';
        botResponse = "Option 3: Please fill form and take print out from this link:\nhttps://www.indembkathmandu.gov.in/student-registrationNationality\n\nAny other query?";
      } else {
        nextState = 'REGISTRATION_SUBOPTIONS';
        botResponse = "Please choose one of the options for Embassy Registration:";
      }
    } else if (['NOC_OPTION_1', 'NOC_OPTION_2', 'REG_OPTION_1', 'REG_OPTION_2', 'REG_OPTION_3'].includes(flowState)) {
      if (text.toLowerCase() === 'yes') {
        nextState = 'SELECT_SERVICE';
        botResponse = `Please select Service below:\n\ni) 3rd Country Travel NOC\nii) Embassy Registration for Indian Nationals`;
      } else if (text.toLowerCase() === 'no') {
        nextState = 'THANK_YOU';
        botResponse = "Thank you for visiting. Have a good day!";
      } else {
        nextState = flowState;
        botResponse = "Any other query? Please select Yes or No.";
      }
    } else if (flowState === 'THANK_YOU') {
      nextState = 'START';
      botResponse = "Welcome to the Embassy of India, Kathmandu. Got any question?";
    }

    setFlowState(nextState);
    setMessages(prev => [...prev, userMsg]);
    setIsGenerating(true);

    setTimeout(() => {
      const botMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: botResponse,
        timestamp: new Date()
      };
      setMessages(prev => [...prev, botMsg]);
      setIsGenerating(false);
    }, 450);
  };

  const handleSend = async (textToSend) => {
    const text = textToSend || inputValue;
    if (!text || text.trim() === '') return;

    if (!textToSend) {
      setInputValue('');
    }

    if (config.botMode === 'embassy') {
      handleEmbassyFlow(text);
      return;
    }

    setErrorMsg('');

    // Append user message
    const userMsg = {
      id: Date.now().toString(),
      sender: 'user',
      text: text.trim(),
      timestamp: new Date()
    };

    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setIsGenerating(true);

    try {
      if (!config.apiKey) {
        throw new Error("Gemini API Key is missing. Please set it in the configuration panel.");
      }

      // Call Gemini API helper
      // Pass the conversation history minus the first welcome message
      const historyForApi = updatedMessages.slice(1, -1);
      
      const responseText = await sendMessageToGemini(
        config.apiKey,
        config.systemInstructions,
        historyForApi,
        text.trim(),
        config.temperature || 0.7
      );

      const botMsg = {
        id: (Date.now() + 1).toString(),
        sender: 'bot',
        text: responseText,
        timestamp: new Date()
      };

      setMessages(prev => [...prev, botMsg]);
    } catch (err) {
      console.error(err);
      setErrorMsg(err.message || 'Something went wrong. Please check your connection.');
      setMessages(prev => [
        ...prev,
        {
          id: (Date.now() + 2).toString(),
          sender: 'system-error',
          text: `Error: ${err.message || 'Failed to generate response.'}`,
          timestamp: new Date()
        }
      ]);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleKeyPress = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      // Only allow sending text via Enter key if in name input state, or when in AI mode
      const canSend = config.botMode !== 'embassy' || flowState === 'ASK_NAME';
      if (canSend) {
        handleSend();
      }
    }
  };

  // Preset Avatar Icons
  const renderAvatar = (sender) => {
    const avatarStyle = {
      width: '32px',
      height: '32px',
      borderRadius: '50%',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '14px',
      flexShrink: 0
    };

    if (sender === 'user') {
      return (
        <div style={{
          ...avatarStyle,
          backgroundColor: config.userBubbleBg || '#2563eb',
          color: config.userBubbleText || '#ffffff'
        }}>
          <User size={16} />
        </div>
      );
    }

    // Bot avatar
    if (config.avatarType === 'image' && config.avatarUrl) {
      return (
        <img 
          src={config.avatarUrl} 
          alt={config.botName} 
          style={{
            ...avatarStyle,
            objectFit: 'cover',
            border: `1px solid ${config.themeColor || '#2563eb'}`
          }}
          onError={(e) => {
            e.target.onerror = null;
            e.target.src = "https://images.unsplash.com/photo-1618005182384-a83a8bd57fbe?w=80&h=80&fit=crop"; // fallback abstract image
          }}
        />
      );
    }

    // Preset Icon Avatars
    let BotIcon = Bot;
    if (config.avatarPreset === 'sparkles') BotIcon = Sparkles;
    if (config.avatarPreset === 'support') BotIcon = MessageSquare;

    return (
      <div style={{
        ...avatarStyle,
        backgroundColor: config.themeColor || '#2563eb',
        color: '#ffffff'
      }}>
        <BotIcon size={16} />
      </div>
    );
  };

  // Inline basic Markdown parser for LLM formatting
  const parseMarkdown = (text) => {
    if (!text) return null;
    const lines = text.split('\n');
    return lines.map((line, idx) => {
      let content = line;
      // Convert raw links to clickable anchor tags
      content = content.replace(/(https?:\/\/[^\s]+)/g, '<a href="$1" target="_blank" rel="noopener noreferrer" style="color: inherit; text-decoration: underline; font-weight: 600;">$1</a>');
      // Bold **text**
      content = content.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>');
      // Italic *text*
      content = content.replace(/\*(.*?)\*/g, '<em>$1</em>');
      // Code `code`
      content = content.replace(/`(.*?)`/g, '<code>$1</code>');

      // List item
      if (line.startsWith('- ') || line.startsWith('* ')) {
        return (
          <li 
            key={idx} 
            dangerouslySetInnerHTML={{ __html: content.substring(2) }} 
            style={{ 
              marginLeft: '18px', 
              listStyleType: 'disc',
              marginBottom: '4px',
              lineHeight: '1.4'
            }} 
          />
        );
      }

      // Ordered list item
      const numMatch = line.match(/^(\d+)\.\s(.*)/);
      if (numMatch) {
        return (
          <li 
            key={idx} 
            dangerouslySetInnerHTML={{ __html: numMatch[2] }} 
            style={{ 
              marginLeft: '18px', 
              listStyleType: 'decimal',
              marginBottom: '4px',
              lineHeight: '1.4'
            }} 
          />
        );
      }

      // Heading
      if (line.startsWith('### ')) {
        return <h4 key={idx} dangerouslySetInnerHTML={{ __html: content.substring(4) }} style={{ margin: '8px 0 4px 0', fontWeight: '600', fontSize: '15px' }} />;
      }
      if (line.startsWith('## ')) {
        return <h3 key={idx} dangerouslySetInnerHTML={{ __html: content.substring(3) }} style={{ margin: '10px 0 5px 0', fontWeight: '700', fontSize: '16px' }} />;
      }

      return (
        <p 
          key={idx} 
          dangerouslySetInnerHTML={{ __html: content }} 
          style={{ 
            margin: '0 0 6px 0',
            lineHeight: '1.4',
            wordBreak: 'break-word'
          }} 
        />
      );
    });
  };

  const widgetStyles = {
    position: isDemoMode ? 'relative' : 'fixed',
    bottom: isDemoMode ? '0' : '24px',
    right: isDemoMode ? '0' : (config.position === 'left' ? 'auto' : '24px'),
    left: isDemoMode ? '0' : (config.position === 'left' ? '24px' : 'auto'),
    width: isDemoMode ? '100%' : '370px',
    height: isDemoMode ? '100%' : '580px',
    maxWidth: isDemoMode ? '100%' : 'calc(100vw - 48px)',
    maxHeight: isDemoMode ? '100%' : 'calc(100vh - 100px)',
    display: 'flex',
    flexDirection: 'column',
    backgroundColor: '#ffffff',
    borderRadius: '16px',
    boxShadow: '0 10px 25px -5px rgba(0, 0, 0, 0.1), 0 8px 10px -6px rgba(0, 0, 0, 0.1)',
    zIndex: 99999,
    overflow: 'hidden',
    fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Helvetica, Arial, sans-serif',
    border: '1px solid rgba(0,0,0,0.08)',
    transition: 'all 0.3s cubic-bezier(0.16, 1, 0.3, 1)'
  };

  if (!isOpen) {
    return (
      <button
        onClick={() => setIsOpen(true)}
        className="chatbot-launcher"
        style={{
          position: isDemoMode ? 'relative' : 'fixed',
          bottom: '24px',
          right: config.position === 'left' ? 'auto' : '24px',
          left: config.position === 'left' ? '24px' : 'auto',
          width: '60px',
          height: '60px',
          borderRadius: '50%',
          backgroundColor: config.themeColor || '#2563eb',
          color: '#ffffff',
          border: 'none',
          boxShadow: '0 4px 14px rgba(0, 0, 0, 0.16)',
          cursor: 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 99999,
          transition: 'transform 0.2s ease, background-color 0.2s ease'
        }}
        title="Open Chatbot"
      >
        <MessageSquare size={26} />
      </button>
    );
  }

  return (
    <div style={widgetStyles} className="chatbot-window">
      {/* Header */}
      <div 
        style={{
          background: config.headerBg || config.themeColor || '#2563eb',
          color: '#ffffff',
          padding: '16px 20px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          borderBottom: '1px solid rgba(255,255,255,0.1)',
          flexShrink: 0
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          {renderAvatar('bot')}
          <div>
            <h4 style={{ margin: 0, fontSize: '15px', fontWeight: '600' }}>{config.botName || 'Gemini Assistant'}</h4>
            <div style={{ display: 'flex', alignItems: 'center', gap: '5px', marginTop: '2px' }}>
              <span style={{ width: '6px', height: '6px', backgroundColor: '#10b981', borderRadius: '50%' }}></span>
              <span style={{ fontSize: '11px', opacity: 0.85 }}>Online</span>
            </div>
          </div>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <button 
            onClick={resetChat} 
            style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: '4px', opacity: 0.8 }}
            title="Reset Chat"
          >
            <Trash2 size={16} />
          </button>
          {!alwaysOpen && (
            <button 
              onClick={() => setIsOpen(false)} 
              style={{ background: 'none', border: 'none', color: '#ffffff', cursor: 'pointer', padding: '4px', opacity: 0.8 }}
              title="Close Chat"
            >
              <X size={18} />
            </button>
          )}
        </div>
      </div>

      {/* Message Area */}
      <div 
        style={{
          flexGrow: 1,
          padding: '20px',
          overflowY: 'auto',
          backgroundColor: '#f8fafc',
          display: 'flex',
          flexDirection: 'column',
          gap: '16px'
        }}
        className="chatbot-messages"
      >
        {messages.map((msg) => {
          if (msg.sender === 'system-error') {
            return (
              <div 
                key={msg.id} 
                style={{ 
                  display: 'flex', 
                  alignItems: 'flex-start', 
                  gap: '8px', 
                  backgroundColor: '#fef2f2', 
                  border: '1px solid #fca5a5', 
                  padding: '10px 14px', 
                  borderRadius: '10px',
                  color: '#b91c1c',
                  fontSize: '13px'
                }}
              >
                <AlertTriangle size={16} style={{ flexShrink: 0, marginTop: '2px' }} />
                <span>{msg.text}</span>
              </div>
            );
          }

          const isBot = msg.sender === 'bot';
          return (
            <div 
              key={msg.id} 
              style={{
                display: 'flex',
                justifyContent: isBot ? 'flex-start' : 'flex-end',
                alignItems: 'flex-start',
                gap: '8px',
                width: '100%'
              }}
            >
              {isBot && renderAvatar('bot')}
              <div 
                style={{
                  maxWidth: '75%',
                  backgroundColor: isBot ? (config.botBubbleBg || '#e2e8f0') : (config.userBubbleBg || '#2563eb'),
                  color: isBot ? (config.botBubbleText || '#1e293b') : (config.userBubbleText || '#ffffff'),
                  padding: '10px 14px',
                  borderRadius: isBot ? '4px 16px 16px 16px' : '16px 4px 16px 16px',
                  boxShadow: '0 1px 2px 0 rgba(0, 0, 0, 0.05)',
                  fontSize: '14px'
                }}
              >
                {isBot ? parseMarkdown(msg.text) : <p style={{ margin: 0, wordBreak: 'break-word', whiteSpace: 'pre-wrap', lineHeight: '1.4' }}>{msg.text}</p>}
              </div>
              {!isBot && renderAvatar('user')}
            </div>
          );
        })}

        {isGenerating && (
          <div style={{ display: 'flex', justifyContent: 'flex-start', alignItems: 'flex-start', gap: '8px', width: '100%' }}>
            {renderAvatar('bot')}
            <div 
              style={{
                backgroundColor: config.botBubbleBg || '#e2e8f0',
                padding: '12px 16px',
                borderRadius: '4px 16px 16px 16px',
                display: 'flex',
                alignItems: 'center',
                gap: '4px'
              }}
            >
              <div className="typing-dot" style={{ width: '6px', height: '6px', backgroundColor: '#64748b', borderRadius: '50%' }}></div>
              <div className="typing-dot" style={{ width: '6px', height: '6px', backgroundColor: '#64748b', borderRadius: '50%' }}></div>
              <div className="typing-dot" style={{ width: '6px', height: '6px', backgroundColor: '#64748b', borderRadius: '50%' }}></div>
            </div>
          </div>
        )}
        <div ref={messagesEndRef} />
      </div>

      {/* Flowchart Choice Buttons for Embassy Mode */}
      {config.botMode === 'embassy' && !isGenerating && (() => {
        let buttons = [];
        let isVertical = false;

        switch (flowState) {
          case 'START':
            buttons = [
              { label: 'Yes', value: 'Yes' },
              { label: 'No', value: 'No' }
            ];
            break;
          case 'SELECT_SERVICE':
            buttons = [
              { label: '3rd Country Travel NOC', value: '3rd Country Travel NOC' },
              { label: 'Embassy Registration for Indian Nationals', value: 'Embassy Registration for Indian Nationals' }
            ];
            isVertical = true;
            break;
          case 'NOC_SUBOPTIONS':
            buttons = [
              { label: 'Do you need No Objection Certificate (NOC) to travel from Nepal to a third country?', value: 'Do you need No Objection Certificate (NOC) to travel from Nepal to a third country?' },
              { label: 'Who is exempted from requirement of travel NOC?', value: 'Who is exempted from requirement of travel NOC?' }
            ];
            isVertical = true;
            break;
          case 'REGISTRATION_SUBOPTIONS':
            buttons = [
              { label: 'First-time Registration', value: 'First-time Registration' },
              { label: 'Renewal/Loss of Old Registration', value: 'Renewal/Loss of Old Registration' },
              { label: 'Form for Registration', value: 'Form for Registration' }
            ];
            isVertical = true;
            break;
          case 'NOC_OPTION_1':
          case 'NOC_OPTION_2':
          case 'REG_OPTION_1':
          case 'REG_OPTION_2':
          case 'REG_OPTION_3':
            buttons = [
              { label: 'Yes', value: 'Yes' },
              { label: 'No', value: 'No' }
            ];
            break;
          case 'THANK_YOU':
            buttons = [
              { label: 'Start Over ↺', value: 'Restart' }
            ];
            break;
          default:
            buttons = [];
        }

        if (buttons.length === 0) return null;

        return (
          <div 
            style={{
              padding: '0 20px 16px 20px',
              display: 'flex',
              flexDirection: isVertical ? 'column' : 'row',
              gap: '8px',
              backgroundColor: '#f8fafc',
              flexShrink: 0
            }}
          >
            {buttons.map((btn, index) => (
              <button
                key={index}
                onClick={() => {
                  if (btn.value === 'Restart') {
                    resetChat();
                  } else {
                    handleEmbassyFlow(btn.value);
                  }
                }}
                style={{
                  flexGrow: 1,
                  backgroundColor: '#ffffff',
                  border: `1.5px solid ${config.themeColor || '#1e3a8a'}`,
                  borderRadius: '10px',
                  padding: '10px 14px',
                  fontSize: '13px',
                  fontWeight: '600',
                  color: config.themeColor || '#1e3a8a',
                  cursor: 'pointer',
                  textAlign: isVertical ? 'left' : 'center',
                  transition: 'all 0.2s ease',
                  boxShadow: '0 2px 4px rgba(0,0,0,0.04)',
                  lineHeight: '1.4'
                }}
                onMouseOver={(e) => {
                  e.target.style.backgroundColor = config.themeColor || '#1e3a8a';
                  e.target.style.color = '#ffffff';
                }}
                onMouseOut={(e) => {
                  e.target.style.backgroundColor = '#ffffff';
                  e.target.style.color = config.themeColor || '#1e3a8a';
                }}
              >
                {btn.label}
              </button>
            ))}
          </div>
        );
      })()}

      {/* Suggested Quick Starter Prompts */}
      {config.quickReplies && config.quickReplies.length > 0 && messages.length <= 1 && !isGenerating && config.botMode !== 'embassy' && (
        <div 
          style={{
            padding: '8px 16px',
            backgroundColor: '#f8fafc',
            display: 'flex',
            flexWrap: 'wrap',
            gap: '8px',
            borderTop: '1px solid rgba(0,0,0,0.03)',
            flexShrink: 0
          }}
        >
          {config.quickReplies.map((reply, index) => (
            <button
              key={index}
              onClick={() => handleSend(reply)}
              style={{
                backgroundColor: '#ffffff',
                border: `1px solid ${config.themeColor || '#2563eb'}33`,
                borderRadius: '20px',
                padding: '6px 12px',
                fontSize: '12px',
                color: config.themeColor || '#2563eb',
                cursor: 'pointer',
                transition: 'all 0.2s ease',
                fontWeight: '500',
                boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
              }}
              onMouseOver={(e) => {
                e.target.style.backgroundColor = `${config.themeColor || '#2563eb'}0d`;
              }}
              onMouseOut={(e) => {
                e.target.style.backgroundColor = '#ffffff';
              }}
            >
              {reply}
            </button>
          ))}
        </div>
      )}

      {/* Input Box */}
      <div 
        style={{
          padding: '16px',
          borderTop: '1px solid rgba(0,0,0,0.06)',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
          backgroundColor: '#ffffff',
          flexShrink: 0
        }}
      >
        <textarea
          value={inputValue}
          onChange={(e) => setInputValue(e.target.value)}
          onKeyDown={handleKeyPress}
          placeholder={config.botMode === 'embassy' 
            ? (flowState === 'ASK_NAME' ? "Type your name..." : "Please choose an option above...") 
            : (config.placeholderText || 'Type a message...')}
          disabled={isGenerating || (config.botMode === 'embassy' && flowState !== 'ASK_NAME')}
          rows={1}
          style={{
            flexGrow: 1,
            border: '1px solid #cbd5e1',
            borderRadius: '20px',
            padding: '10px 16px',
            fontSize: '14px',
            resize: 'none',
            outline: 'none',
            fontFamily: 'inherit',
            maxHeight: '80px',
            lineHeight: '1.3',
            backgroundColor: (config.botMode === 'embassy' && flowState !== 'ASK_NAME') ? '#f1f5f9' : '#ffffff'
          }}
        />
        <button
          onClick={() => handleSend()}
          disabled={!inputValue.trim() || isGenerating || (config.botMode === 'embassy' && flowState !== 'ASK_NAME')}
          style={{
            width: '40px',
            height: '40px',
            borderRadius: '50%',
            backgroundColor: (inputValue.trim() && !isGenerating && (config.botMode !== 'embassy' || flowState === 'ASK_NAME')) ? (config.themeColor || '#1e3a8a') : '#e2e8f0',
            color: (inputValue.trim() && !isGenerating && (config.botMode !== 'embassy' || flowState === 'ASK_NAME')) ? '#ffffff' : '#94a3b8',
            border: 'none',
            cursor: (inputValue.trim() && !isGenerating && (config.botMode !== 'embassy' || flowState === 'ASK_NAME')) ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'background-color 0.2s ease'
          }}
          title="Send"
        >
          <Send size={16} />
        </button>
      </div>

      {/* Branding */}
      <div 
        style={{
          padding: '6px',
          backgroundColor: '#ffffff',
          textAlign: 'center',
          fontSize: '9px',
          color: '#94a3b8',
          borderTop: '1px solid rgba(0,0,0,0.03)',
          letterSpacing: '0.5px',
          textTransform: 'uppercase',
          flexShrink: 0
        }}
      >
        {config.botMode === 'embassy' ? 'Embassy Services Flow Assistant' : 'Powered by Gemini AI'}
      </div>
    </div>
  );
}
