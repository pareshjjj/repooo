import { GoogleGenerativeAI } from '@google/generative-ai';

class GeminiAIServices {
  constructor() {
    const apiKey = process.env.GEMINI_API_KEY;
    
    if (!apiKey) {
      console.warn('⚠️  GEMINI_API_KEY not set, AI features will be limited');
      console.warn('💡 Set GEMINI_API_KEY environment variable to enable full AI features');
      this.ai = null;
    } else {
      this.ai = new GoogleGenerativeAI(apiKey);
      console.log('✅ Gemini AI initialized successfully');
    }
  }

  // Analyze artisan content and generate product details
  async analyzeArtisanContent(imageBase64, audioTranscript, userText) {
    try {
      if (!this.ai) {
        return this.getDefaultAnalysis(userText);
      }

      const model = this.ai.getGenerativeModel({ model: "gemini-1.5-flash" });

      let prompt = `Analyze this artisan product content and provide detailed information:

Product Description: ${userText || 'No description provided'}`;

      if (audioTranscript) {
        prompt += `\nAudio Transcript: ${audioTranscript}`;
      }

      prompt += `\n\nPlease analyze and provide:
1. Product Type (handcrafted, textile, ceramic, metalwork, etc.)
2. Crafting Technique used
3. Materials likely used
4. Style description
5. Suggested title (enhanced version)
6. Detailed description (enhanced version)
7. Relevant keywords (5-8 keywords)
8. Suggested price range (in USD)
9. Best category (home-decor, jewelry, clothing, accessories, kitchenware, art)

Format the response as JSON with these exact keys:
{
  "productType": "string",
  "craftingTechnique": "string", 
  "materials": ["array", "of", "materials"],
  "style": "string",
  "suggestedTitle": "string",
  "description": "string",
  "keywords": ["array", "of", "keywords"],
  "suggestedPrice": number,
  "category": "string"
}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      // Try to parse JSON response
      try {
        const analysis = JSON.parse(text);
        return {
          suggestedTitle: analysis.suggestedTitle || `Handcrafted ${userText || 'Artisan Product'}`,
          description: analysis.description || this.getDefaultDescription(userText),
          keywords: analysis.keywords || ['handmade', 'artisan', 'unique', 'craftsmanship'],
          suggestedPrice: analysis.suggestedPrice || 49.99,
          category: analysis.category || 'home-decor',
          productType: analysis.productType || 'handcrafted',
          craftingTechnique: analysis.craftingTechnique || 'handcrafted',
          materials: analysis.materials || ['natural materials'],
          style: analysis.style || 'traditional artisan'
        };
      } catch (parseError) {
        console.error('Failed to parse Gemini response:', parseError);
        return this.getDefaultAnalysis(userText);
      }

    } catch (error) {
      console.error('Gemini AI analysis error:', error);
      return this.getDefaultAnalysis(userText);
    }
  }

  // AI assistant chat
  async aiAssistantChat(message, context) {
    try {
      if (!this.ai) {
        return this.getDefaultChatResponse();
      }

      const model = this.ai.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `You are an AI assistant helping artisans with their product listings. 

Context: ${context || 'General artisan product assistance'}

User Message: ${message}

Please provide:
1. A helpful response to the user's question
2. 3 specific suggestions for improving their artisan product listing

Format as JSON:
{
  "response": "your helpful response",
  "suggestions": ["suggestion1", "suggestion2", "suggestion3"]
}`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      const text = response.text();
      
      try {
        const chatResponse = JSON.parse(text);
        return {
          response: chatResponse.response || this.getDefaultChatResponse().response,
          suggestions: chatResponse.suggestions || this.getDefaultChatResponse().suggestions
        };
      } catch (parseError) {
        console.error('Failed to parse Gemini chat response:', parseError);
        return this.getDefaultChatResponse();
      }

    } catch (error) {
      console.error('Gemini AI chat error:', error);
      return this.getDefaultChatResponse();
    }
  }

  // Generate product image description (for image generation)
  async generateProductImageDescription(description) {
    try {
      if (!this.ai) {
        return this.getDefaultImageDescription(description);
      }

      const model = this.ai.getGenerativeModel({ model: "gemini-1.5-flash" });

      const prompt = `Create a detailed image description for an artisan product based on this description:

Product: ${description}

Generate a detailed visual description that could be used to create an AI-generated image. Include:
- Product appearance
- Materials and textures
- Lighting and style
- Background context
- Artistic style

Keep it under 200 words and focus on visual details.`;

      const result = await model.generateContent(prompt);
      const response = await result.response;
      return response.text();

    } catch (error) {
      console.error('Gemini AI image description error:', error);
      return this.getDefaultImageDescription(description);
    }
  }

  // Transcribe audio (placeholder - would need separate audio transcription service)
  async transcribeAudio(filePath) {
    // This would integrate with Google Speech-to-Text or similar service
    // For now, return a placeholder
    return "This is a placeholder transcription. In production, integrate with Google Speech-to-Text API.";
  }

  // Default responses when AI is not available
  getDefaultAnalysis(userText) {
    return {
      suggestedTitle: `Handcrafted ${userText || 'Artisan Product'}`,
      description: `${userText || 'A beautiful artisan creation'} made with care and attention to detail. Each piece is unique and showcases the skill of master craftsmen.`,
      keywords: ['handmade', 'artisan', 'unique', 'craftsmanship', 'traditional'],
      suggestedPrice: 49.99,
      category: 'home-decor',
      productType: 'handcrafted',
      craftingTechnique: 'handcrafted',
      materials: ['natural materials'],
      style: 'traditional artisan'
    };
  }

  getDefaultDescription(userText) {
    return `${userText || 'A beautiful artisan creation'} made with care and attention to detail. Each piece is unique and tells a story of craftsmanship and dedication. Perfect for those who appreciate the beauty of handmade items and the skill of master artisans.`;
  }

  getDefaultChatResponse() {
    return {
      response: "I'm here to help you with your artisan product! Consider highlighting the unique story behind each piece and the traditional techniques used in creating your product.",
      suggestions: [
        "Upload high-quality product images",
        "Write detailed product descriptions", 
        "Set competitive but fair pricing"
      ]
    };
  }

  getDefaultImageDescription(description) {
    return `A beautifully crafted artisan product: ${description}. The item is displayed against a clean, neutral background with soft, natural lighting that highlights the craftsmanship and texture of the materials. The composition emphasizes the unique, handmade quality of the piece.`;
  }
}

export const geminiAIServices = new GeminiAIServices();
export const analyzeArtisanContent = geminiAIServices.analyzeArtisanContent.bind(geminiAIServices);
export const enhanceUserText = geminiAIServices.analyzeArtisanContent.bind(geminiAIServices);
export const aiAssistantChat = geminiAIServices.aiAssistantChat.bind(geminiAIServices);
export const generateProductImage = geminiAIServices.generateProductImageDescription.bind(geminiAIServices);
export const generateProductImageDescription = geminiAIServices.generateProductImageDescription.bind(geminiAIServices);
export const transcribeAudio = geminiAIServices.transcribeAudio.bind(geminiAIServices);
