export function Header() {
  return (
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
  );
}

