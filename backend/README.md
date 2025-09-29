# FridgeToTable Backend API

A Node.js/Express backend API that analyzes fridge images and generates recipes using Google Gemini AI.

## Features

- 🖼️ **Image Upload & Processing**: Upload and process fridge images with automatic optimization
- 🤖 **AI-Powered Analysis**: Use Google Gemini to identify ingredients in fridge images
- 🍳 **Recipe Generation**: Generate creative recipes based on available ingredients
- 🔒 **Security**: Rate limiting, input validation, and secure file handling
- 📊 **Logging**: Comprehensive logging for monitoring and debugging

## Quick Start

### Prerequisites

- Node.js 16+ 
- Google Gemini API key

### Installation

1. Install dependencies:
```bash
npm install
```

2. Set up environment variables:
```bash
cp env.example .env
```

3. Configure your `.env` file:
```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=3001
NODE_ENV=development
```

4. Start the server:
```bash
# Development
npm run dev

# Production
npm start
```

## API Endpoints

### Health Check
- `GET /health` - Check API status

### Image Upload & Analysis
- `POST /api/upload/analyze` - Upload multiple images for analysis
- `POST /api/upload/single` - Upload single image for quick analysis
- `GET /api/upload/images/:filename` - Serve uploaded images
- `DELETE /api/upload/images/:filename` - Delete uploaded image
- `GET /api/upload/status` - Get upload service status

### Recipe Generation
- `POST /api/recipes/generate` - Generate recipes from ingredients
- `POST /api/recipes/tips` - Get cooking tips for ingredients
- `POST /api/recipes/complete` - Complete workflow (analyze + generate)
- `GET /api/recipes/suggestions` - Get quick recipe suggestions
- `GET /api/recipes/health` - Check recipe service health

## Usage Examples

### Upload and Analyze Fridge Image

```bash
curl -X POST http://localhost:3001/api/upload/single \
  -F "image=@fridge.jpg" \
  -F "prompt=What ingredients do you see?"
```

### Generate Recipes from Ingredients

```bash
curl -X POST http://localhost:3001/api/recipes/generate \
  -H "Content-Type: application/json" \
  -d '{
    "ingredients": [
      {"name": "chicken breast", "quantity": "2 pieces"},
      {"name": "broccoli", "quantity": "1 head"},
      {"name": "garlic", "quantity": "3 cloves"}
    ],
    "preferences": {
      "dietary": "healthy",
      "cookingTime": "30 minutes"
    }
  }'
```

### Complete Workflow

```bash
curl -X POST http://localhost:3001/api/recipes/complete \
  -H "Content-Type: application/json" \
  -d '{
    "imagePath": "/path/to/uploaded/image.jpg",
    "userPrompt": "Generate healthy recipes",
    "preferences": {
      "dietary": "vegetarian",
      "difficulty": "easy"
    }
  }'
```

## Configuration

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| `GEMINI_API_KEY` | Google Gemini API key | Required |
| `PORT` | Server port | 3001 |
| `NODE_ENV` | Environment | development |
| `MAX_FILE_SIZE` | Max upload size in bytes | 10485760 (10MB) |
| `UPLOAD_DIR` | Upload directory | uploads |
| `ALLOWED_ORIGINS` | CORS allowed origins | http://localhost:3000 |

### File Upload Limits

- **Max file size**: 10MB (configurable)
- **Max files per request**: 5
- **Supported formats**: JPEG, PNG, GIF, WebP
- **Auto-processing**: Images are resized and optimized

## Project Structure

```
backend/
├── middleware/
│   ├── uploadMiddleware.js    # File upload handling
│   └── validationMiddleware.js # Input validation
├── routes/
│   ├── uploadRoutes.js        # Image upload endpoints
│   └── recipeRoutes.js        # Recipe generation endpoints
├── services/
│   └── geminiService.js       # Google Gemini integration
├── utils/
│   └── logger.js              # Logging utility
├── uploads/                   # Uploaded images (auto-created)
├── logs/                      # Log files (auto-created)
├── server.js                  # Main server file
├── package.json
└── README.md
```

## Security Features

- **Rate Limiting**: Prevents API abuse
- **Input Validation**: Sanitizes and validates all inputs
- **File Type Validation**: Only allows image files
- **CORS Protection**: Configurable cross-origin requests
- **Helmet**: Security headers
- **Error Handling**: Secure error responses

## Development

### Scripts

- `npm start` - Start production server
- `npm run dev` - Start development server with nodemon
- `npm test` - Run tests (placeholder)

### Logging

Logs are written to the `logs/` directory:
- `app.log` - General application logs
- `error.log` - Error logs only
- `debug.log` - Debug logs (development only)

## Error Handling

The API returns consistent error responses:

```json
{
  "error": "Error type",
  "message": "Human-readable error message"
}
```

Common HTTP status codes:
- `200` - Success
- `400` - Bad Request (validation errors)
- `404` - Not Found
- `429` - Too Many Requests (rate limited)
- `500` - Internal Server Error

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests if applicable
5. Submit a pull request

## License

MIT License - see LICENSE file for details.



