// API service for communicating with the FridgeToTable backend

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

export interface Ingredient {
  name: string;
  quantity?: string;
  condition?: string;
  category?: string;
}

export interface Recipe {
  name: string;
  description: string;
  difficulty: string;
  cookingTime: string;
  servings: string;
  ingredients: Array<{
    name: string;
    amount: string;
    available: boolean;
  }>;
  instructions: string[];
  tips?: string;
  nutritionalInfo?: string;
}

export interface AnalysisResult {
  ingredients: Ingredient[];
  summary: string;
  suggestions?: string;
}

export interface UploadResponse {
  success: boolean;
  message: string;
  data: {
    filename: string;
    analysis: AnalysisResult;
  };
}

export interface RecipeResponse {
  success: boolean;
  message: string;
  data: {
    recipes: Recipe[];
    totalRecipes: number;
    ingredients: Ingredient[];
    preferences?: any;
  };
}

class ApiService {
  private async makeRequest<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${API_BASE_URL}${endpoint}`;
    
    const defaultOptions: RequestInit = {
      headers: {
        'Content-Type': 'application/json',
        ...options.headers,
      },
    };

    const response = await fetch(url, { ...defaultOptions, ...options });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
    }

    return response.json();
  }

  // Upload and analyze a single image
  async uploadAndAnalyzeImage(
    file: File,
    prompt?: string
  ): Promise<UploadResponse> {
    const formData = new FormData();
    formData.append('image', file);
    if (prompt) {
      formData.append('prompt', prompt);
    }

    const response = await fetch(`${API_BASE_URL}/api/upload/single`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      throw new Error(errorData.message || `Upload failed: ${response.status}`);
    }

    return response.json();
  }

  // Generate recipes from ingredients
  async generateRecipes(
    ingredients: Ingredient[],
    preferences?: any
  ): Promise<RecipeResponse> {
    return this.makeRequest<RecipeResponse>('/api/recipes/generate', {
      method: 'POST',
      body: JSON.stringify({ ingredients, preferences }),
    });
  }

  // Complete workflow: analyze image and generate recipes
  async completeWorkflow(
    imagePath: string,
    userPrompt?: string,
    preferences?: any
  ): Promise<{
    success: boolean;
    message: string;
    data: {
      analysis: AnalysisResult;
      recipes: Recipe[];
      totalRecipes: number;
      preferences?: any;
    };
  }> {
    return this.makeRequest('/api/recipes/complete', {
      method: 'POST',
      body: JSON.stringify({ imagePath, userPrompt, preferences }),
    });
  }

  // Get cooking tips
  async getCookingTips(
    ingredients: Ingredient[],
    recipeType?: string
  ): Promise<{
    success: boolean;
    message: string;
    data: {
      tips: string;
      ingredients: Ingredient[];
      recipeType?: string;
    };
  }> {
    return this.makeRequest('/api/recipes/tips', {
      method: 'POST',
      body: JSON.stringify({ ingredients, recipeType }),
    });
  }

  // Health check
  async healthCheck(): Promise<{ status: string; message: string; timestamp: string }> {
    return this.makeRequest('/health');
  }
}

export const apiService = new ApiService();


