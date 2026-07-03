import React, { useState } from 'react';
import { 
  Settings, Paintbrush, Bot, Code, HelpCircle, Key, Plus, Trash2, 
  ExternalLink, Check, Copy, Eye, Monitor, Smartphone, RefreshCw, Sparkles 
} from 'lucide-react';
import ChatbotWidget from './ChatbotWidget';

export default function Dashboard({ config, setConfig, onResetChat }) {
  const [activeTab, setActiveTab] = useState('visuals');
  const [newQuickReply, setNewQuickReply] = useState('');
  const [copied, setCopied] = useState(false);
  const [apiKeyVisible, setApiKeyVisible] = useState(false);
  const [previewDevice, setPreviewDevice] = useState('desktop');

  const addQuickReply = () => {
    if (newQuickReply.trim() && config.quickReplies.length < 5) {
      setConfig({
        ...config,
        quickReplies: [...config.quickReplies, newQuickReply.trim()]
      });
      setNewQuickReply('');
    }
  };

  const removeQuickReply = (index) => {
    const updated = [...config.quickReplies];
    updated.splice(index, 1);
    setConfig({
      ...config,
      quickReplies: updated
    });
  };

  const handleColorChange = (key, value) => {
    setConfig(prev => ({
      ...prev,
      [key]: value
    }));
  };

  // Embed script generation
  // Uses a generic iframe to embed the application pointing to ?mode=widget with base64 encoded configuration
  const getEmbedCode = () => {
    const baseUri = window.location.origin + window.location.pathname;
    
    // Create a configuration object excluding the apiKey for security in standard shared embed codes,
    // or include it if the client understands it's their private key. We'll add a placeholder or note.
    const configToEmbed = { ...config };
    delete configToEmbed.apiKey; // Don't expose key directly in general code

    const encodedConfig = encodeURIComponent(JSON.stringify(configToEmbed));
    const widgetUrl = `${baseUri}?mode=widget&config=${encodedConfig}`;
    
    return `<!-- GKK Gemini Chatbot Embed -->
<script>
  (function() {
    var iframe = document.createElement('iframe');
    iframe.src = "${widgetUrl}&apiKey=YOUR_GEMINI_API_KEY";
    iframe.style.position = "fixed";
    iframe.style.bottom = "20px";
    iframe.style.right = "20px";
    iframe.style.width = "380px";
    iframe.style.height = "600px";
    iframe.style.border = "none";
    iframe.style.borderRadius = "16px";
    iframe.style.boxShadow = "0 10px 25px rgba(0,0,0,0.15)";
    iframe.style.zIndex = "999999";
    iframe.setAttribute("id", "gkk-gemini-chatbot");
    document.body.appendChild(iframe);
  })();
</script>`;
  };

  const copyEmbedCode = () => {
    navigator.clipboard.writeText(getEmbedCode());
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="dashboard-container">
      {/* Sidebar Editor */}
      <div className="dashboard-sidebar">
        <div className="sidebar-header">
          <Settings className="header-icon" />
          <h2>Bot Customizer</h2>
        </div>

        {/* Tab Headers */}
        <div className="sidebar-tabs">
          <button 
            className={`tab-btn ${activeTab === 'visuals' ? 'active' : ''}`}
            onClick={() => setActiveTab('visuals')}
          >
            <Paintbrush size={16} />
            <span>Design</span>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'behavior' ? 'active' : ''}`}
            onClick={() => setActiveTab('behavior')}
          >
            <Bot size={16} />
            <span>Behavior</span>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'api' ? 'active' : ''}`}
            onClick={() => setActiveTab('api')}
          >
            <Key size={16} />
            <span>Credentials</span>
          </button>
          <button 
            className={`tab-btn ${activeTab === 'embed' ? 'active' : ''}`}
            onClick={() => setActiveTab('embed')}
          >
            <Code size={16} />
            <span>Embed</span>
          </button>
        </div>

        {/* Tab Contents */}
        <div className="sidebar-content">
          {/* Tab: Visuals */}
          {activeTab === 'visuals' && (
            <div className="settings-section">
              <h3>Chatbot Branding</h3>
              
              <div className="control-group">
                <label>Theme Primary Color</label>
                <div className="color-picker-wrapper">
                  <input 
                    type="color" 
                    value={config.themeColor} 
                    onChange={(e) => handleColorChange('themeColor', e.target.value)} 
                  />
                  <input 
                    type="text" 
                    value={config.themeColor} 
                    onChange={(e) => handleColorChange('themeColor', e.target.value)}
                    placeholder="#2563eb"
                  />
                </div>
              </div>

              <div className="control-group">
                <label>Header Color</label>
                <div className="color-picker-wrapper">
                  <input 
                    type="color" 
                    value={config.headerBg} 
                    onChange={(e) => handleColorChange('headerBg', e.target.value)} 
                  />
                  <input 
                    type="text" 
                    value={config.headerBg} 
                    onChange={(e) => handleColorChange('headerBg', e.target.value)}
                    placeholder="#2563eb"
                  />
                </div>
              </div>

              <div className="control-row">
                <div className="control-group half">
                  <label>Bot Bubble Color</label>
                  <div className="color-picker-wrapper small">
                    <input 
                      type="color" 
                      value={config.botBubbleBg} 
                      onChange={(e) => handleColorChange('botBubbleBg', e.target.value)} 
                    />
                    <input 
                      type="text" 
                      value={config.botBubbleBg} 
                      onChange={(e) => handleColorChange('botBubbleBg', e.target.value)}
                    />
                  </div>
                </div>

                <div className="control-group half">
                  <label>Bot Text Color</label>
                  <div className="color-picker-wrapper small">
                    <input 
                      type="color" 
                      value={config.botBubbleText} 
                      onChange={(e) => handleColorChange('botBubbleText', e.target.value)} 
                    />
                    <input 
                      type="text" 
                      value={config.botBubbleText} 
                      onChange={(e) => handleColorChange('botBubbleText', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="control-row">
                <div className="control-group half">
                  <label>User Bubble Color</label>
                  <div className="color-picker-wrapper small">
                    <input 
                      type="color" 
                      value={config.userBubbleBg} 
                      onChange={(e) => handleColorChange('userBubbleBg', e.target.value)} 
                    />
                    <input 
                      type="text" 
                      value={config.userBubbleBg} 
                      onChange={(e) => handleColorChange('userBubbleBg', e.target.value)}
                    />
                  </div>
                </div>

                <div className="control-group half">
                  <label>User Text Color</label>
                  <div className="color-picker-wrapper small">
                    <input 
                      type="color" 
                      value={config.userBubbleText} 
                      onChange={(e) => handleColorChange('userBubbleText', e.target.value)} 
                    />
                    <input 
                      type="text" 
                      value={config.userBubbleText} 
                      onChange={(e) => handleColorChange('userBubbleText', e.target.value)}
                    />
                  </div>
                </div>
              </div>

              <div className="control-group">
                <label>Launcher Widget Placement</label>
                <div className="toggle-group">
                  <button 
                    className={config.position === 'right' ? 'active' : ''} 
                    onClick={() => setConfig({...config, position: 'right'})}
                  >
                    Bottom Right
                  </button>
                  <button 
                    className={config.position === 'left' ? 'active' : ''} 
                    onClick={() => setConfig({...config, position: 'left'})}
                  >
                    Bottom Left
                  </button>
                </div>
              </div>

              <hr />

              <h3>Avatar Configurations</h3>
              
              <div className="control-group">
                <label>Avatar Mode</label>
                <div className="toggle-group">
                  <button 
                    className={config.avatarType === 'preset' ? 'active' : ''} 
                    onClick={() => setConfig({...config, avatarType: 'preset'})}
                  >
                    Presets
                  </button>
                  <button 
                    className={config.avatarType === 'image' ? 'active' : ''} 
                    onClick={() => setConfig({...config, avatarType: 'image'})}
                  >
                    Custom URL
                  </button>
                </div>
              </div>

              {config.avatarType === 'preset' ? (
                <div className="control-group">
                  <label>Select Preset Icon</label>
                  <div className="avatar-presets">
                    <button 
                      className={`preset-btn ${config.avatarPreset === 'bot' ? 'active' : ''}`}
                      onClick={() => setConfig({...config, avatarPreset: 'bot'})}
                    >
                      <Bot size={18} />
                      <span>Robot</span>
                    </button>
                    <button 
                      className={`preset-btn ${config.avatarPreset === 'sparkles' ? 'active' : ''}`}
                      onClick={() => setConfig({...config, avatarPreset: 'sparkles'})}
                    >
                      <Sparkles size={18} />
                      <span>AI Magic</span>
                    </button>
                    <button 
                      className={`preset-btn ${config.avatarPreset === 'support' ? 'active' : ''}`}
                      onClick={() => setConfig({...config, avatarPreset: 'support'})}
                    >
                      <HelpCircle size={18} />
                      <span>Agent</span>
                    </button>
                  </div>
                </div>
              ) : (
                <div className="control-group">
                  <label>Avatar Image URL</label>
                  <input 
                    type="url" 
                    value={config.avatarUrl} 
                    onChange={(e) => setConfig({...config, avatarUrl: e.target.value})}
                    placeholder="https://example.com/logo.jpg"
                  />
                  <small className="help-text">Provide an absolute URL to a hosting website (e.g. SVG or JPG).</small>
                </div>
              )}
            </div>
          )}

          {/* Tab: Behavior */}
          {activeTab === 'behavior' && (
            <div className="settings-section">
              <h3>Chatbot Mode</h3>
              <div className="control-group">
                <label>Operational Mode</label>
                <div className="toggle-group">
                  <button 
                    className={config.botMode === 'embassy' ? 'active' : ''} 
                    type="button"
                    onClick={() => setConfig({...config, botMode: 'embassy'})}
                  >
                    Embassy Flow
                  </button>
                  <button 
                    className={config.botMode === 'ai' ? 'active' : ''} 
                    type="button"
                    onClick={() => setConfig({...config, botMode: 'ai'})}
                  >
                    Gemini AI
                  </button>
                </div>
                <small className="help-text" style={{ fontSize: '11.5px', color: '#64748b', marginTop: '2px', lineHeight: '1.4' }}>
                  {config.botMode === 'embassy' 
                    ? "Guided Flow: Follows the client's custom India Embassy flow diagram. Works offline, no API key required."
                    : "AI Agent: Uses generative AI to answer general user questions (requires a Gemini API key)."
                  }
                </small>
              </div>

              <hr />

              <h3>Chatbot Personality</h3>
              
              <div className="control-group">
                <label>Chatbot Name</label>
                <input 
                  type="text" 
                  value={config.botName} 
                  onChange={(e) => setConfig({...config, botName: e.target.value})}
                  placeholder="Gemini Assistant"
                />
              </div>

              <div className="control-group">
                <label>Welcome / Greeting Message</label>
                <textarea 
                  value={config.welcomeMessage} 
                  onChange={(e) => setConfig({...config, welcomeMessage: e.target.value})}
                  placeholder="Hello! How can I help you today?"
                  rows={2}
                />
              </div>

              <div className="control-group">
                <label>Input Box Placeholder</label>
                <input 
                  type="text" 
                  value={config.placeholderText} 
                  onChange={(e) => setConfig({...config, placeholderText: e.target.value})}
                  placeholder="Type a message..."
                />
              </div>

              <div className="control-group">
                <div className="label-with-help">
                  <label>System Instructions (Prompt)</label>
                  <span className="tooltip-trigger" title="Defines the behavior, knowledge scope, and boundaries of the bot.">?</span>
                </div>
                <textarea 
                  value={config.systemInstructions} 
                  onChange={(e) => setConfig({...config, systemInstructions: e.target.value})}
                  placeholder="You are a helpful customer support agent..."
                  rows={5}
                  className="code-font"
                />
              </div>

              <div className="control-group">
                <div className="slider-header">
                  <label>AI Creativity (Temperature)</label>
                  <span>{config.temperature}</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="1" 
                  step="0.1" 
                  value={config.temperature} 
                  onChange={(e) => setConfig({...config, temperature: parseFloat(e.target.value)})}
                />
                <div className="slider-labels">
                  <span>Precise (0)</span>
                  <span>Creative (1)</span>
                </div>
              </div>

              <hr />

              <h3>Quick Starters (FAQs)</h3>
              <p className="section-desc">Add up to 5 suggested questions that appear as quick response buttons on first load.</p>
              
              <div className="quick-replies-list">
                {config.quickReplies.map((reply, index) => (
                  <div key={index} className="quick-reply-item">
                    <span>{reply}</span>
                    <button onClick={() => removeQuickReply(index)} className="delete-btn" title="Remove">
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
              </div>

              {config.quickReplies.length < 5 && (
                <div className="add-quick-reply-box">
                  <input 
                    type="text" 
                    value={newQuickReply} 
                    onChange={(e) => setNewQuickReply(e.target.value)}
                    placeholder="Ask a question..."
                    maxLength={50}
                    onKeyDown={(e) => e.key === 'Enter' && addQuickReply()}
                  />
                  <button onClick={addQuickReply} className="add-btn">
                    <Plus size={16} />
                  </button>
                </div>
              )}
            </div>
          )}

          {/* Tab: API Credentials */}
          {activeTab === 'api' && (
            <div className="settings-section">
              <h3>Google Gemini Access</h3>
              {config.botMode === 'embassy' && (
                <div style={{
                  padding: '10px 14px',
                  backgroundColor: '#eff6ff',
                  border: '1px solid #bfdbfe',
                  borderRadius: '8px',
                  color: '#1e40af',
                  fontSize: '12.5px',
                  marginBottom: '10px',
                  lineHeight: '1.4'
                }}>
                  <strong>Notice:</strong> You are currently using <strong>Embassy Flow Mode</strong>. This runs completely offline using a local conversational flow, so no API key is required.
                </div>
              )}
              <p className="section-desc">
                To test the chatbot in <strong>Gemini AI</strong> mode, please input a Gemini API Key.
              </p>

              <div className="api-key-banner">
                <span className="banner-badge">Free Tier</span>
                <p>Google offers free API keys to build, test, and prototype with Gemini. The API key is securely saved in your local browser storage and never stored on external servers.</p>
                <a 
                  href="https://aistudio.google.com/" 
                  target="_blank" 
                  rel="noreferrer"
                  className="banner-link"
                >
                  Get API Key from Google AI Studio <ExternalLink size={12} />
                </a>
              </div>

              <div className="control-group" style={{ marginTop: '20px' }}>
                <label>Gemini API Key</label>
                <div className="api-key-input-wrapper">
                  <input 
                    type={apiKeyVisible ? 'text' : 'password'} 
                    value={config.apiKey} 
                    onChange={(e) => setConfig({...config, apiKey: e.target.value})}
                    placeholder="AIzaSy..."
                  />
                  <button 
                    onClick={() => setApiKeyVisible(!apiKeyVisible)}
                    className="visibility-toggle"
                  >
                    <Eye size={16} />
                  </button>
                </div>
                {config.apiKey && (
                  <span className="success-badge">✓ API Key Saved Locally</span>
                )}
              </div>
            </div>
          )}

          {/* Tab: Embed */}
          {activeTab === 'embed' && (
            <div className="settings-section">
              <h3>Integrate on Your Site</h3>
              <p className="section-desc">
                Copy this HTML script tag and paste it right before the closing <code>&lt;/body&gt;</code> tag on your webpage (like in your <code>gkk.html</code> file!).
              </p>

              <div className="embed-code-box">
                <div className="code-header">
                  <span>HTML Embed Code</span>
                  <button onClick={copyEmbedCode} className="copy-btn">
                    {copied ? <Check size={14} className="success-color" /> : <Copy size={14} />}
                    <span>{copied ? 'Copied' : 'Copy'}</span>
                  </button>
                </div>
                <pre><code>{getEmbedCode()}</code></pre>
              </div>

              <div className="embed-instructions">
                <h4>Integration Steps:</h4>
                <ol>
                  <li>
                    Replace the placeholder <code>YOUR_GEMINI_API_KEY</code> in the script tag with your actual API key.
                  </li>
                  <li>
                    Save your code, and the floating widget icon will automatically render in the specified position.
                  </li>
                  <li>
                    When users click the launcher icon, it opens the styled responsive chatbot.
                  </li>
                </ol>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Main Simulator Preview Pane */}
      <div className="dashboard-preview">
        <div className="preview-toolbar">
          <div className="toolbar-title">
            <Monitor size={18} />
            <span>Interactive Simulator</span>
          </div>

          <div className="device-controls">
            <button 
              className={previewDevice === 'desktop' ? 'active' : ''} 
              onClick={() => setPreviewDevice('desktop')}
              title="Desktop Preview"
            >
              <Monitor size={16} />
            </button>
            <button 
              className={previewDevice === 'mobile' ? 'active' : ''} 
              onClick={() => setPreviewDevice('mobile')}
              title="Mobile Preview"
            >
              <Smartphone size={16} />
            </button>
          </div>

          <button onClick={onResetChat} className="reset-preview-btn">
            <RefreshCw size={14} />
            <span>Restart Chat</span>
          </button>
        </div>

        {/* Outer Simulated Screen */}
        <div className={`simulator-screen ${previewDevice}`}>
          {/* Simulated Browser Frame */}
          <div className="browser-frame-header">
            <div className="browser-dots">
              <span className="dot dot-red"></span>
              <span className="dot dot-yellow"></span>
              <span className="dot dot-green"></span>
            </div>
            <div className="browser-address">
              <span>https://yourclientwebsite.com/preview</span>
            </div>
          </div>

          {/* Background Mockup Web Page */}
          <div className="mockup-page-content">
            <div className="mockup-hero">
              <h1>Transforming Ideas into Reality</h1>
              <p>We provide state of the art software solutions, engineering consultancies, and digital infrastructure strategies tailored to meet custom enterprise needs.</p>
              <div className="mockup-cta">
                <button style={{ backgroundColor: config.themeColor }}>Explore Services</button>
                <button className="secondary">Learn More</button>
              </div>
            </div>

            <div className="mockup-features">
              <div className="feature-card">
                <h3>Scalable Cloud Solutions</h3>
                <p>Deploy secure, elastic web services optimized for performance and reliability across global server frameworks.</p>
              </div>
              <div className="feature-card">
                <h3>Custom API Integrations</h3>
                <p>Seamlessly connect legacy databases, cognitive modules, and third-party gateways to your digital endpoints.</p>
              </div>
              <div className="feature-card">
                <h3>Artificial Intelligence</h3>
                <p>Leverage custom neural network prompting, computer vision models, and natural language interfaces.</p>
              </div>
            </div>

            <div className="mockup-footer">
              <span>© 2026 Enterprise Corp. All rights reserved.</span>
            </div>
          </div>

          {/* Floating Live Chatbot overlayed inside the simulated browser */}
          <div className={`preview-chatbot-wrapper ${config.position}`}>
            <ChatbotWidget 
              config={config} 
              isDemoMode={true} 
              alwaysOpen={previewDevice === 'mobile'} 
            />
          </div>
        </div>
      </div>
    </div>
  );
}
