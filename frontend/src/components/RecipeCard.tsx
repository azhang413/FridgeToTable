import { Recipe } from "@/services/api"
import { Clock, Users, ChefHat, CheckCircle, XCircle } from "lucide-react"
import { Button } from "@/components/ui/button"

interface RecipeCardProps {
  recipe: Recipe
  onViewDetails?: (recipe: Recipe) => void
}

export function RecipeCard({ recipe, onViewDetails }: RecipeCardProps) {
  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty.toLowerCase()) {
      case 'easy':
        return 'text-green-600 bg-green-100'
      case 'medium':
        return 'text-yellow-600 bg-yellow-100'
      case 'hard':
        return 'text-red-600 bg-red-100'
      default:
        return 'text-gray-600 bg-gray-100'
    }
  }

  return (
    <div className="bg-card border rounded-lg p-6 shadow-sm hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div>
          <h3 className="text-xl font-semibold text-foreground mb-2">
            {recipe.name}
          </h3>
          <p className="text-muted-foreground text-sm">
            {recipe.description}
          </p>
        </div>
        <span className={`px-2 py-1 rounded-full text-xs font-medium ${getDifficultyColor(recipe.difficulty)}`}>
          {recipe.difficulty}
        </span>
      </div>

      {/* Recipe Info */}
      <div className="flex items-center gap-4 mb-4 text-sm text-muted-foreground">
        <div className="flex items-center gap-1">
          <Clock className="h-4 w-4" />
          <span>{recipe.cookingTime}</span>
        </div>
        <div className="flex items-center gap-1">
          <Users className="h-4 w-4" />
          <span>{recipe.servings} servings</span>
        </div>
      </div>

      {/* Ingredients */}
      <div className="mb-4">
        <h4 className="font-medium text-foreground mb-2 flex items-center gap-2">
          <ChefHat className="h-4 w-4" />
          Ingredients
        </h4>
        <div className="space-y-1">
          {recipe.ingredients.slice(0, 4).map((ingredient, index) => (
            <div key={index} className="flex items-center gap-2 text-sm">
              {ingredient.available ? (
                <CheckCircle className="h-3 w-3 text-green-500" />
              ) : (
                <XCircle className="h-3 w-3 text-red-500" />
              )}
              <span className={ingredient.available ? "text-foreground" : "text-muted-foreground"}>
                {ingredient.amount} {ingredient.name}
              </span>
            </div>
          ))}
          {recipe.ingredients.length > 4 && (
            <p className="text-xs text-muted-foreground">
              +{recipe.ingredients.length - 4} more ingredients
            </p>
          )}
        </div>
      </div>

      {/* Tips */}
      {recipe.tips && (
        <div className="mb-4">
          <p className="text-sm text-muted-foreground italic">
            💡 {recipe.tips}
          </p>
        </div>
      )}

      {/* Actions */}
      <div className="flex gap-2">
        <Button
          variant="outline"
          size="sm"
          onClick={() => onViewDetails?.(recipe)}
          className="flex-1"
        >
          View Recipe
        </Button>
      </div>
    </div>
  )
}


