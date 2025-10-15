"use client";
import Header from "../layout/Header";


export default function LandingPage() {
  return (
    <div>
      <Header />

      <main className="pt-20 max-w-7xl mx-auto p-6">
        <section className="text-center py-20">
          <h1 className="text-5xl font-bold mb-6">Welcome to Neighborhood Collab</h1>
          <p className="text-lg text-gray-700 mb-8">
            Share issues in your neighborhood, vote for priorities, and connect with local vendors.
          </p>
          <button className="px-6 py-3 bg-blue-600 text-white rounded hover:bg-blue-700 transition">
            Get Started
          </button>
        </section>

        {/* You can add more sections here: Features, How it works, etc. */}
      </main>
    </div>
  );
}
