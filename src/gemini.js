/**
 * Helper to call Google Gemini API (gemini-2.5-flash) using standard fetch.
 * Saves us from having extra heavy library imports.
 */
export async function sendMessageToGemini(apiKey, systemInstruction, history, userInput, temperature = 0.7) {
  if (!apiKey) {
    throw new Error("Gemini API Key is missing. Please provide a valid key in settings.");
  }
  
  // Format message history for Gemini structure
  // Gemini expects: { role: 'user' | 'model', parts: [{ text: string }] }
  const contents = [
    ...history.map(msg => ({
      role: msg.sender === 'user' ? 'user' : 'model',
      parts: [{ text: msg.text }]
    })),
    {
      role: 'user',
      parts: [{ text: userInput }]
    }
  ];

  const payload = {
    contents,
    generationConfig: {
      temperature: parseFloat(temperature),
      maxOutputTokens: 2048,
    }
  };

  // Add system instruction if provided
  if (systemInstruction && systemInstruction.trim() !== '') {
    payload.systemInstruction = {
      parts: [{ text: systemInstruction }]
    };
  }

  const url = `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`;

  const response = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json"
    },
    body: JSON.stringify(payload)
  });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    const errorMessage = errorData.error?.message || `API Error (Status ${response.status})`;
    throw new Error(errorMessage);
  }

  const data = await response.json();
  const text = data.candidates?.[0]?.content?.parts?.[0]?.text;
  
  if (!text) {
    throw new Error("No response generated from Gemini.");
  }

  return text;
}
