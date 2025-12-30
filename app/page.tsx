import Image from "next/image";

export default function Home() {
  // Mock recipe data - will be replaced with Supabase data later
  const featuredRecipes = [
    {
      id: 1,
      title: "Classic Chocolate Chip Cookies",
      description: "Soft and chewy cookies that melt in your mouth",
      prepTime: 15,
      cookTime: 12,
      image: "/recipe-placeholder.jpg",
      author: "Chef Sarah",
    },
    {
      id: 2,
      title: "Homemade Pasta Carbonara",
      description: "Creamy Italian pasta dish with pancetta and parmesan",
      prepTime: 10,
      cookTime: 20,
      image: "/recipe-placeholder.jpg",
      author: "Chef Marco",
    },
    {
      id: 3,
      title: "Fresh Garden Salad",
      description: "Light and refreshing salad with seasonal vegetables",
      prepTime: 15,
      cookTime: 0,
      image: "/recipe-placeholder.jpg",
      author: "Chef Emily",
    },
    {
      id: 4,
      title: "Beef Stew",
      description: "Hearty and comforting stew perfect for cold days",
      prepTime: 20,
      cookTime: 120,
      image: "/recipe-placeholder.jpg",
      author: "Chef James",
    },
    {
      id: 5,
      title: "Blueberry Pancakes",
      description: "Fluffy pancakes loaded with fresh blueberries",
      prepTime: 10,
      cookTime: 15,
      image: "/recipe-placeholder.jpg",
      author: "Chef Anna",
    },
    {
      id: 6,
      title: "Grilled Salmon",
      description: "Perfectly grilled salmon with lemon and herbs",
      prepTime: 10,
      cookTime: 15,
      image: "/recipe-placeholder.jpg",
      author: "Chef David",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b border-gray-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-2">
              <h1 className="text-2xl font-bold text-orange-600">Recipe Share</h1>
            </div>
            <nav className="hidden md:flex items-center gap-6">
              <a href="#" className="text-gray-700 hover:text-orange-600 transition-colors">
                Browse
              </a>
              <a href="#" className="text-gray-700 hover:text-orange-600 transition-colors">
                Favorites
              </a>
              <a
                href="#"
                className="bg-orange-600 text-white px-4 py-2 rounded-lg hover:bg-orange-700 transition-colors"
              >
                Sign In
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section with Search */}
      <section className="bg-white border-b border-gray-200 py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-8">
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Discover Amazing Recipes
            </h2>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Share your culinary creations and explore recipes from home cooks around the world
            </p>
          </div>
          <div className="max-w-2xl mx-auto">
            <div className="relative">
              <input
                type="search"
                placeholder="Search for recipes, ingredients, or tags..."
                className="w-full px-4 py-3 pl-12 pr-4 border border-gray-300 rounded-lg focus:ring-2 focus:ring-orange-500 focus:border-transparent outline-none"
              />
              <svg
                className="absolute left-4 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"
                />
              </svg>
            </div>
          </div>
        </div>
      </section>

      {/* Recipe Feed */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="flex items-center justify-between mb-8">
          <h3 className="text-2xl font-bold text-gray-900">Latest Recipes</h3>
          <div className="flex gap-2">
            <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Latest
            </button>
            <button className="px-4 py-2 text-sm font-medium text-gray-700 bg-white border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors">
              Popular
            </button>
          </div>
        </div>

        {/* Recipe Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {featuredRecipes.map((recipe) => (
            <article
              key={recipe.id}
              className="bg-white rounded-lg shadow-sm border border-gray-200 overflow-hidden hover:shadow-md transition-shadow cursor-pointer"
            >
              {/* Recipe Image Placeholder */}
              <div className="relative h-48 bg-gradient-to-br from-orange-100 to-orange-200">
                <div className="absolute inset-0 flex items-center justify-center">
                  <svg
                    className="w-16 h-16 text-orange-400"
                    fill="none"
                    stroke="currentColor"
                    viewBox="0 0 24 24"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={1.5}
                      d="M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253"
                    />
                  </svg>
                </div>
              </div>

              {/* Recipe Content */}
              <div className="p-5">
                <h4 className="text-xl font-semibold text-gray-900 mb-2 line-clamp-1">
                  {recipe.title}
                </h4>
                <p className="text-gray-600 text-sm mb-4 line-clamp-2">
                  {recipe.description}
                </p>

                {/* Recipe Meta */}
                <div className="flex items-center justify-between text-sm text-gray-500 mb-4">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1">
                      <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                        />
                      </svg>
                      {recipe.prepTime + recipe.cookTime} min
                    </span>
                  </div>
                  <span className="text-gray-400">by {recipe.author}</span>
                </div>

                {/* Action Button */}
                <button className="w-full bg-orange-600 text-white py-2 rounded-lg hover:bg-orange-700 transition-colors font-medium">
                  View Recipe
                </button>
              </div>
            </article>
          ))}
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t border-gray-200 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="text-center text-gray-600">
            <p>&copy; {new Date().getFullYear()} Recipe Share. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
