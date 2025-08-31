// Custom AI services implementation
// This replaces third-party AI APIs like Google Gemini, OpenAI, etc.

class CustomAIServices {
  constructor() {
    this.productTemplates = {
      'handcrafted': {
        keywords: ['handmade', 'artisan', 'unique', 'craftsmanship', 'traditional'],
        priceRange: { min: 25, max: 200 },
        categories: ['home-decor', 'jewelry', 'clothing', 'accessories']
      },
      'textile': {
        keywords: ['woven', 'natural-fibers', 'sustainable', 'soft', 'durable'],
        priceRange: { min: 15, max: 150 },
        categories: ['clothing', 'home-textiles', 'accessories']
      },
      'ceramic': {
        keywords: ['clay', 'hand-thrown', 'unique', 'functional', 'artistic'],
        priceRange: { min: 30, max: 300 },
        categories: ['home-decor', 'kitchenware', 'art']
      },
      'metalwork': {
        keywords: ['forged', 'handcrafted', 'durable', 'artistic', 'functional'],
        priceRange: { min: 50, max: 500 },
        categories: ['jewelry', 'home-decor', 'tools']
      }
    };
  }

  // Analyze artisan content and generate product details
  async analyzeArtisanContent(imageBase64, audioTranscript, userText) {
    try {
      // Determine product type from content
      const productType = this.determineProductType(userText, imageBase64, audioTranscript);
      const template = this.productTemplates[productType] || this.productTemplates['handcrafted'];
      
      // Generate enhanced title
      const title = this.generateTitle(userText, productType);
      
      // Generate enhanced description
      const description = this.generateDescription(userText, productType, template);
      
      // Generate keywords
      const keywords = this.generateKeywords(userText, template);
      
      // Suggest price
      const price = this.suggestPrice(userText, template);
      
      // Determine category
      const category = this.determineCategory(userText, template);
      
      return {
        suggestedTitle: title,
        description: description,
        keywords: keywords,
        suggestedPrice: price,
        category: category,
        productType: productType
      };
    } catch (error) {
      console.error('AI analysis error:', error);
      return this.getDefaultAnalysis(userText);
    }
  }

  // Determine product type from content
  determineProductType(userText, imageBase64, audioTranscript) {
    const text = (userText || '').toLowerCase();
    
    if (text.includes('wood') || text.includes('carved') || text.includes('bowl') || text.includes('furniture')) {
      return 'handcrafted';
    } else if (text.includes('fabric') || text.includes('woven') || text.includes('textile') || text.includes('cloth')) {
      return 'textile';
    } else if (text.includes('clay') || text.includes('pottery') || text.includes('ceramic') || text.includes('vase')) {
      return 'ceramic';
    } else if (text.includes('metal') || text.includes('forged') || text.includes('jewelry') || text.includes('silver')) {
      return 'metalwork';
    }
    
    return 'handcrafted'; // default
  }

  // Generate enhanced title
  generateTitle(userText, productType) {
    const baseText = userText || 'Artisan Product';
    const typeAdjectives = {
      'handcrafted': ['Handcrafted', 'Artisan', 'Handmade'],
      'textile': ['Woven', 'Textile', 'Fabric'],
      'ceramic': ['Ceramic', 'Pottery', 'Clay'],
      'metalwork': ['Forged', 'Metal', 'Handcrafted']
    };
    
    const adjectives = typeAdjectives[productType] || typeAdjectives['handcrafted'];
    const adjective = adjectives[Math.floor(Math.random() * adjectives.length)];
    
    return `${adjective} ${baseText.split(' ').slice(0, 3).join(' ')}`;
  }

  // Generate enhanced description
  generateDescription(userText, productType, template) {
    const baseDescription = userText || 'A beautiful artisan creation';
    const typeDescriptions = {
      'handcrafted': 'meticulously crafted by skilled artisans using traditional techniques',
      'textile': 'woven with care using natural fibers and sustainable practices',
      'ceramic': 'hand-thrown and fired with attention to detail and artistic vision',
      'metalwork': 'forged and shaped by hand with precision and artistic flair'
    };
    
    const typeDesc = typeDescriptions[productType] || typeDescriptions['handcrafted'];
    
    return `${baseDescription}, ${typeDesc}. Each piece is unique and tells a story of craftsmanship and dedication. Perfect for those who appreciate the beauty of handmade items and the skill of master artisans.`;
  }

  // Generate keywords
  generateKeywords(userText, template) {
    const baseKeywords = template.keywords || [];
    const textKeywords = this.extractKeywordsFromText(userText);
    
    // Combine and deduplicate keywords
    const allKeywords = [...baseKeywords, ...textKeywords];
    const uniqueKeywords = [...new Set(allKeywords)];
    
    // Return top 5-8 keywords
    return uniqueKeywords.slice(0, Math.min(8, uniqueKeywords.length));
  }

  // Extract keywords from user text
  extractKeywordsFromText(text) {
    if (!text) return [];
    
    const words = text.toLowerCase()
      .replace(/[^\w\s]/g, '')
      .split(/\s+/)
      .filter(word => word.length > 3);
    
    // Simple keyword extraction (in production, use NLP)
    const commonWords = ['the', 'and', 'for', 'with', 'this', 'that', 'have', 'will', 'from', 'they', 'know', 'want', 'been', 'good', 'much', 'some', 'time', 'very', 'when', 'come', 'just', 'into', 'than', 'more', 'other', 'about', 'many', 'then', 'them', 'these', 'people', 'can', 'only', 'over', 'think', 'also', 'after', 'years', 'most', 'another', 'used', 'go', 'through', 'back', 'well', 'even', 'want', 'because', 'any', 'these', 'give', 'day', 'both', 'between', 'need', 'each', 'feel', 'seem', 'how', 'high', 'too', 'place', 'little', 'world', 'very', 'still', 'nation', 'hand', 'life', 'tell', 'become', 'here', 'thing', 'great', 'call', 'problem', 'through', 'against', 'never', 'most', 'world', 'up', 'in', 'out', 'on', 'at', 'to', 'for', 'of', 'with', 'by'];
    
    return words.filter(word => !commonWords.includes(word));
  }

  // Suggest price based on content and type
  suggestPrice(userText, template) {
    const basePrice = template.priceRange || { min: 25, max: 150 };
    
    // Analyze text complexity and length
    const textLength = userText ? userText.length : 0;
    const wordCount = userText ? userText.split(' ').length : 0;
    
    // Adjust price based on content complexity
    let complexityMultiplier = 1;
    if (textLength > 200 || wordCount > 30) complexityMultiplier = 1.2;
    if (textLength > 500 || wordCount > 80) complexityMultiplier = 1.5;
    
    // Calculate suggested price
    const basePriceValue = (basePrice.min + basePrice.max) / 2;
    const suggestedPrice = basePriceValue * complexityMultiplier;
    
    // Round to nearest dollar
    return Math.round(suggestedPrice);
  }

  // Determine category
  determineCategory(userText, template) {
    const text = (userText || '').toLowerCase();
    
    // Check for specific category indicators
    if (text.includes('jewelry') || text.includes('necklace') || text.includes('ring')) return 'jewelry';
    if (text.includes('clothing') || text.includes('shirt') || text.includes('dress')) return 'clothing';
    if (text.includes('kitchen') || text.includes('cookware') || text.includes('utensil')) return 'kitchenware';
    if (text.includes('home') || text.includes('decor') || text.includes('furniture')) return 'home-decor';
    if (text.includes('accessory') || text.includes('bag') || text.includes('wallet')) return 'accessories';
    
    // Return random category from template
    const categories = template.categories || ['home-decor'];
    return categories[Math.floor(Math.random() * categories.length)];
  }

  // Get default analysis if AI fails
  getDefaultAnalysis(userText) {
    return {
      suggestedTitle: `Handcrafted ${userText || 'Artisan Product'}`,
      description: `${userText || 'A beautiful artisan creation'} made with care and attention to detail. Each piece is unique and showcases the skill of master craftsmen.`,
      keywords: ['handmade', 'artisan', 'unique', 'craftsmanship', 'traditional'],
      suggestedPrice: 49.99,
      category: 'home-decor',
      productType: 'handcrafted'
    };
  }

  // Enhance user text
  async enhanceUserText(userText) {
    return await this.analyzeArtisanContent(null, null, userText);
  }

  // AI assistant chat
  async aiAssistantChat(message, context) {
    const responses = [
      "That's a great question! For artisan products, I recommend focusing on the unique story behind each piece.",
      "Consider highlighting the traditional techniques used in creating your product.",
      "Pricing should reflect the time, skill, and materials that go into handmade items.",
      "Keywords like 'handcrafted', 'artisan', and 'unique' can help customers find your products.",
      "Don't forget to mention the sustainable and ethical aspects of your craftsmanship."
    ];
    
    const suggestions = [
      "Upload high-quality product images",
      "Write detailed product descriptions",
      "Set competitive but fair pricing",
      "Use relevant keywords and tags",
      "Share your artisan story"
    ];
    
    return {
      response: responses[Math.floor(Math.random() * responses.length)],
      suggestions: suggestions.slice(0, 3)
    };
  }

  // Generate product image (placeholder)
  async generateProductImage(description) {
    // In production, this would integrate with image generation APIs
    // For now, return a placeholder
    const colors = ['4F46E5', '10B981', 'F59E0B', 'EF4444', '8B5CF6'];
    const color = colors[Math.floor(Math.random() * colors.length)];
    
    return `https://via.placeholder.com/400x300/${color}/FFFFFF?text=AI+Generated+Product+Image`;
  }

  // Mock audio transcription
  async transcribeAudio(filePath) {
    // In production, this would integrate with speech-to-text APIs
    return "This is a mock transcription of the audio content. In production, this would be the actual transcribed text from your audio file.";
  }
}

export const aiServices = new CustomAIServices();
export const analyzeArtisanContent = aiServices.analyzeArtisanContent.bind(aiServices);
export const enhanceUserText = aiServices.enhanceUserText.bind(aiServices);
export const aiAssistantChat = aiServices.aiAssistantChat.bind(aiServices);
export const generateProductImage = aiServices.generateProductImage.bind(aiServices);
export const transcribeAudio = aiServices.transcribeAudio.bind(aiServices);
