"use client"

import { useState } from "react"
import { Upload, Camera, Send, Loader2, AlertCircle } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Input } from "@/components/ui/input"
import { ThemeToggle } from "@/components/ui/theme-toggle"
import { RecipeCard } from "@/components/RecipeCard"
import { RecipeModal } from "@/components/RecipeModal"
import { apiService, Recipe, AnalysisResult } from "@/services/api"

export default function Home() {
  const [recipePrompt, setRecipePrompt] = useState("")
  const [selectedFile, setSelectedFile] = useState<File | null>(null)
  const [isLoading, setIsLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [recipes, setRecipes] = useState<Recipe[]>([])
  const [analysis, setAnalysis] = useState<AnalysisResult | null>(null)
  const [selectedRecipe, setSelectedRecipe] = useState<Recipe | null>(null)
  const [isModalOpen, setIsModalOpen] = useState(false)

  const handleFileUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0]
    if (file) {
      setSelectedFile(file)
      setError(null)
    }
  }

  const handleSubmit = async () => {
    if (!selectedFile && !recipePrompt.trim()) return

    setIsLoading(true)
    setError(null)
    setRecipes([])
    setAnalysis(null)

    try {
      if (selectedFile) {
        // Upload and analyze image
        const response = await apiService.uploadAndAnalyzeImage(selectedFile, recipePrompt)
        setAnalysis(response.data.analysis)
        
        // Generate recipes from the analyzed ingredients
        if (response.data.analysis.ingredients.length > 0) {
          const recipeResponse = await apiService.generateRecipes(response.data.analysis.ingredients)
          setRecipes(recipeResponse.data.recipes)
        } else {
          setError("No ingredients detected in the image. Please try with a clearer photo of your fridge.")
        }
      } else {
        // Generate recipes from text prompt only
        const mockIngredients = [{ name: recipePrompt, quantity: "available" }]
        const recipeResponse = await apiService.generateRecipes(mockIngredients)
        setRecipes(recipeResponse.data.recipes)
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.")
    } finally {
      setIsLoading(false)
    }
  }

  const handleViewRecipe = (recipe: Recipe) => {
    setSelectedRecipe(recipe)
    setIsModalOpen(true)
  }

  return (
    <div className="min-h-screen bg-background">
      {/* Header with theme toggle */}
      <header className="flex justify-end p-4">
        <ThemeToggle />
      </header>

      {/* Main content */}
      <main className="flex flex-col items-center justify-center min-h-[calc(100vh-80px)] px-4">
        <div className="w-full max-w-4xl mx-auto">
          {/* Title */}
          <div className="text-center mb-12">
            <h1 className="text-6xl md:text-7xl font-bold bg-gradient-to-r from-primary to-primary/60 bg-clip-text text-transparent mb-4">
              Fridge To Table
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto">
              Transform your fridge contents into delicious recipes with AI-powered suggestions
            </p>
          </div>

          {/* Main interaction area */}
          <div className="bg-card border rounded-2xl p-8 shadow-lg">
            <div className="flex flex-col md:flex-row gap-4 items-center">
              {/* Upload button */}
              <div className="flex flex-col items-center gap-2">
                <label htmlFor="file-upload" className="cursor-pointer">
                  <Button
                    variant="outline"
                    size="lg"
                    className="h-16 w-16 rounded-full border-2 border-dashed border-primary/50 hover:border-primary hover:bg-primary/5 transition-colors"
                  >
                    {selectedFile ? (
                      <Camera className="h-8 w-8 text-primary" />
                    ) : (
                      <Upload className="h-8 w-8 text-primary" />
                    )}
                  </Button>
                </label>
                <input
                  id="file-upload"
                  type="file"
                  accept="image/*"
                  onChange={handleFileUpload}
                  className="hidden"
                />
                <span className="text-sm text-muted-foreground text-center">
                  {selectedFile ? selectedFile.name : "Upload fridge photo"}
                </span>
              </div>

              {/* Divider */}
              <div className="hidden md:block text-muted-foreground text-2xl">or</div>

              {/* Recipe prompt input */}
              <div className="flex-1 w-full">
                <div className="relative">
                  <Input
                    type="text"
                    placeholder="Describe what you'd like to cook or ask for recipe suggestions..."
                    value={recipePrompt}
                    onChange={(e) => setRecipePrompt(e.target.value)}
                    className="h-16 text-lg pr-12"
                    onKeyPress={(e) => e.key === "Enter" && handleSubmit()}
                  />
                  <Button
                    size="icon"
                    className="absolute right-2 top-2 h-12 w-12"
                    onClick={handleSubmit}
                    disabled={(!selectedFile && !recipePrompt.trim()) || isLoading}
                  >
                    {isLoading ? (
                      <Loader2 className="h-5 w-5 animate-spin" />
                    ) : (
                      <Send className="h-5 w-5" />
                    )}
                  </Button>
                </div>
              </div>
            </div>

            {/* Submit button for mobile */}
            <div className="mt-6 md:hidden">
              <Button
                onClick={handleSubmit}
                disabled={(!selectedFile && !recipePrompt.trim()) || isLoading}
                className="w-full h-12"
              >
                {isLoading ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin mr-2" />
                    Generating...
                  </>
                ) : (
                  "Generate Recipe"
                )}
              </Button>
            </div>
          </div>

          {/* Error Display */}
          {error && (
            <div className="mt-8 bg-destructive/10 border border-destructive/20 rounded-lg p-4">
              <div className="flex items-center gap-2 text-destructive">
                <AlertCircle className="h-4 w-4" />
                <span className="font-medium">Error</span>
              </div>
              <p className="text-destructive/80 mt-1">{error}</p>
            </div>
          )}

          {/* Analysis Results */}
          {analysis && (
            <div className="mt-8 bg-card border rounded-lg p-6">
              <h3 className="text-lg font-semibold text-foreground mb-3">
                🧠 AI Analysis
              </h3>
              <p className="text-muted-foreground mb-4">{analysis.summary}</p>
              
              {analysis.ingredients.length > 0 && (
                <div>
                  <h4 className="font-medium text-foreground mb-2">Detected Ingredients:</h4>
                  <div className="flex flex-wrap gap-2">
                    {analysis.ingredients.map((ingredient, index) => (
                      <span
                        key={index}
                        className="px-2 py-1 bg-primary/10 text-primary rounded-full text-sm"
                      >
                        {ingredient.name}
                        {ingredient.quantity && ` (${ingredient.quantity})`}
                      </span>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Recipe Results */}
          {recipes.length > 0 && (
            <div className="mt-8">
              <h3 className="text-2xl font-bold text-foreground mb-6 text-center">
                🍳 Generated Recipes
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recipes.map((recipe, index) => (
                  <RecipeCard
                    key={index}
                    recipe={recipe}
                    onViewDetails={handleViewRecipe}
                  />
                ))}
              </div>
            </div>
          )}

          {/* Features section */}
          <div className="mt-16 grid grid-cols-1 md:grid-cols-3 gap-8 text-center">
            <div className="space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                <Camera className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Smart Detection</h3>
              <p className="text-muted-foreground">
                AI identifies ingredients in your fridge photos
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                <Send className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Recipe Generation</h3>
              <p className="text-muted-foreground">
                Get personalized recipe suggestions based on your ingredients
              </p>
            </div>
            <div className="space-y-2">
              <div className="w-12 h-12 bg-primary/10 rounded-lg flex items-center justify-center mx-auto">
                <Upload className="h-6 w-6 text-primary" />
              </div>
              <h3 className="text-lg font-semibold">Easy Upload</h3>
              <p className="text-muted-foreground">
                Simply take a photo or describe what you want to cook
              </p>
            </div>
          </div>
        </div>
      </main>

      {/* Recipe Modal */}
      <RecipeModal
        recipe={selectedRecipe}
        isOpen={isModalOpen}
        onClose={() => {
          setIsModalOpen(false)
          setSelectedRecipe(null)
        }}
      />
    </div>
  )
}


