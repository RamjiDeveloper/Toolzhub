
import { useState } from "react";

import Hero from "../components/Hero";
import CategoryCard from "../components/CategoryCard";
import Footer from "../components/Footer";
import { tools } from "../data/tools";

function Home() {
  const [search, setSearch] = useState("");

  const filteredTools = tools.filter((tool) => {
    const searchText = search.toLowerCase().trim();

    return (
      (tool.title || "").toLowerCase().includes(searchText) ||
      (tool.description || "").toLowerCase().includes(searchText)
    );
  });

  return (
    <>
      <Hero search={search} setSearch={setSearch} />

      <section
        id="categories"
        className="flex items-center justify-center"
        style={{ padding: "20px" }}
      >
        <div className="w-full">
          <div className="gap-5 text-center flex flex-col items-center" style={{marginBottom: "40px"}}>
            <p className="mb-3 text-sm font-bold uppercase tracking-widest text-red-600">
              Explore Our Tools
            </p>

            <h2 className="text-3xl font-extrabold text-slate-900 sm:text-4xl">
              Everything You Need
            </h2>

            <p className="mx-auto mt-4 max-w-2xl text-slate-500">
              Choose from our collection of useful tools designed to make your
              everyday tasks easier.
            </p>
          </div>

          <div
            className="mx-auto grid w-full grid-cols-1 gap-6 sm:grid-cols-3 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-4"
            style={{ fontFamily: "Graphik, Arial, sans-serif" }}
          >
            {filteredTools.map((tool) => (
              <CategoryCard
                key={tool.path}
                icon={tool.icon}
                title={tool.title}
                description={tool.description}
                path={tool.path}
              />
            ))}
          </div>

          {filteredTools.length === 0 && (
            <div className="py-16 text-center">
              <div className="text-5xl">🔍</div>

              <h3 className="mt-4 text-xl font-bold text-slate-800">
                No tools found
              </h3>

              <p className="mt-2 text-sm text-slate-500">
                Try searching for another tool.
              </p>
            </div>
          )}
        </div>
      </section>

      <Footer />
    </>
  );
}

export default Home;
