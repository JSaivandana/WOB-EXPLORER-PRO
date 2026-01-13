
import { GoogleGenAI, Type } from "@google/genai";

const API_KEY = process.env.API_KEY;

export class ScraperService {
  private ai: GoogleGenAI;

  constructor() {
    this.ai = new GoogleGenAI({ apiKey: API_KEY! });
  }

  async scrapeNavigation() {
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: "Generate a realistic list of 5 high-level navigation headings for 'World of Books' (wob.com). Include 'Books', 'Rare Books', 'Collections', etc.",
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              slug: { type: Type.STRING }
            },
            required: ["title", "slug"]
          }
        }
      }
    });
    return JSON.parse(response.text);
  }

  async scrapeCategories(headingTitle: string) {
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate 6 categories and subcategories specifically for the '${headingTitle}' section of World of Books. Include product counts.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              slug: { type: Type.STRING },
              productCount: { type: Type.NUMBER }
            },
            required: ["title", "slug", "productCount"]
          }
        }
      }
    });
    return JSON.parse(response.text);
  }

  async scrapeProducts(categoryTitle: string, page: number = 1) {
    const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate 12 book products for the category '${categoryTitle}' (Page ${page}) as they would appear on World of Books. Include Title, Author, Price (approx 3-25 GBP), and a realistic unique Source ID.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.ARRAY,
          items: {
            type: Type.OBJECT,
            properties: {
              title: { type: Type.STRING },
              author: { type: Type.STRING },
              price: { type: Type.NUMBER },
              sourceId: { type: Type.STRING },
              imageUrl: { type: Type.STRING }
            },
            required: ["title", "author", "price", "sourceId", "imageUrl"]
          }
        }
      }
    });
    return JSON.parse(response.text);
  }

  async scrapeProductDetail(title: string) {
     const response = await this.ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: `Generate a detailed product page analysis for the book '${title}'. Include a long description, specs (ISBN, Publisher, Date), user reviews, and 4 related book recommendations.`,
      config: {
        responseMimeType: "application/json",
        responseSchema: {
          type: Type.OBJECT,
          properties: {
            description: { type: Type.STRING },
            specs: {
               type: Type.OBJECT,
               properties: {
                 isbn: { type: Type.STRING },
                 publisher: { type: Type.STRING },
                 publishedDate: { type: Type.STRING },
                 format: { type: Type.STRING }
               }
            },
            ratingsAvg: { type: Type.NUMBER },
            reviews: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  author: { type: Type.STRING },
                  rating: { type: Type.NUMBER },
                  text: { type: Type.STRING }
                }
              }
            },
            recommendations: {
              type: Type.ARRAY,
              items: {
                type: Type.OBJECT,
                properties: {
                  title: { type: Type.STRING },
                  author: { type: Type.STRING },
                  price: { type: Type.NUMBER },
                  sourceId: { type: Type.STRING }
                }
              }
            }
          }
        }
      }
    });
    return JSON.parse(response.text);
  }
}
