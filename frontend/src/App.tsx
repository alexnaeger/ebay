import { useState } from "react";
import Navbar from "./components/Navbar";
import HomePage from "./components/HomePage";
import SearchPage from "./components/SearchPage";
import ProductDetailPage from "./components/ProductDetailPage";
import type { RankedItem } from "./types";

type Page = "home" | "search" | "product";

export default function App() {
  const [currentPage, setCurrentPage] = useState<Page>("home");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedProductId, setSelectedProductId] = useState<string>("");
  const [searchResults, setSearchResults] = useState<RankedItem[]>([]);

  const handleNavigate = (page: string, productId?: string) => {
    setCurrentPage(page as Page);
    if (productId) setSelectedProductId(productId);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const handleSearch = (query: string) => {
    setSearchQuery(query);
  };

  return (
    <div className="min-h-screen bg-white font-sans">
      <Navbar
        onSearch={handleSearch}
        searchQuery={searchQuery}
        onNavigate={handleNavigate}
      />
      {currentPage === "home" && (
        <HomePage onSearch={handleSearch} onNavigate={handleNavigate} />
      )}
      {currentPage === "search" && (
        <SearchPage
          query={searchQuery}
          onNavigate={handleNavigate}
          onResults={setSearchResults}
        />
      )}
      {currentPage === "product" && (
        <ProductDetailPage
          productId={selectedProductId}
          items={searchResults}
          onNavigate={handleNavigate}
        />
      )}
    </div>
  );
}
