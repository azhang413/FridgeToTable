# Fridge To Table - Frontend

A modern React application built with Next.js, TypeScript, and shadcn/ui components for transforming fridge contents into delicious recipes.

## Features

- 🎨 **Modern UI**: Clean, ChatGPT-inspired design with shadcn/ui components
- 🌙 **Dark/Light Mode**: Toggle between themes with smooth transitions
- 📸 **Image Upload**: Upload photos of your fridge contents
- 💬 **Recipe Prompts**: Type in what you'd like to cook
- 📱 **Responsive**: Works perfectly on desktop and mobile devices

## Tech Stack

- **Next.js 14** - React framework with App Router
- **TypeScript** - Type-safe development
- **Tailwind CSS** - Utility-first CSS framework
- **shadcn/ui** - Beautiful, accessible UI components
- **next-themes** - Theme management
- **Lucide React** - Beautiful icons

## Getting Started

1. **Install dependencies:**
   ```bash
   npm install
   ```

2. **Run the development server:**
   ```bash
   npm run dev
   ```

3. **Open your browser:**
   Navigate to [http://localhost:3000](http://localhost:3000)

## Project Structure

```
frontend/
├── src/
│   ├── app/
│   │   ├── globals.css      # Global styles and CSS variables
│   │   ├── layout.tsx       # Root layout with theme provider
│   │   └── page.tsx         # Main landing page
│   ├── components/
│   │   ├── ui/              # shadcn/ui components
│   │   └── theme-provider.tsx
│   └── lib/
│       └── utils.ts         # Utility functions
├── package.json
├── tailwind.config.js
├── tsconfig.json
└── next.config.js
```

## Available Scripts

- `npm run dev` - Start development server
- `npm run build` - Build for production
- `npm run start` - Start production server
- `npm run lint` - Run ESLint

## Customization

The landing page is fully customizable through the main component in `src/app/page.tsx`. You can:

- Modify the title and description
- Change the color scheme in `tailwind.config.js`
- Add new features or components
- Customize the layout and styling

## Theme System

The app uses CSS variables for theming, defined in `src/app/globals.css`. You can easily customize colors by modifying the `:root` and `.dark` selectors.






