'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Image from "next/image";

export default function Home() {
  const [jtiToken, setJtiToken] = useState('');
  const router = useRouter();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (jtiToken.trim()) {
      router.push(`/customer_review/${jtiToken.trim()}`);
    }
  };

  const handleQuickAccess = () => {
    const sampleToken = 'pAJyL-fIRAWZjc64N86zrUCA-6W0OVxGmMUIngye5Pg';
    router.push(`/customer_review/${sampleToken}`);
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-4">
            <div className="flex items-center">
              <Image
                className="dark:invert"
                src="/next.svg"
                alt="Logo"
                width={120}
                height={25}
                priority
              />
              <span className="ml-4 text-lg font-semibold text-gray-900">
                Road Maintenance System
              </span>
            </div>
            <nav className="flex space-x-6">
              <a href="/" className="text-blue-600 hover:text-blue-800 font-medium">
                Početna
              </a>
              <a href="#" className="text-gray-600 hover:text-gray-800">
                O nama
              </a>
              <a href="#" className="text-gray-600 hover:text-gray-800">
                Kontakt
              </a>
            </nav>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="py-12">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Hero Section */}
          <div className="text-center mb-12">
            <h1 className="text-4xl font-bold text-gray-900 mb-4">
              Pregled rada - Kupac
            </h1>
            <p className="text-xl text-gray-600 mb-8">
              Molimo pregledajte izvršeni rad i potvrdite ili zatražite izmjene
            </p>
          </div>

          {/* JTI Token Input */}
          <div className="bg-white rounded-lg shadow-sm border p-8 mb-8">
            <h2 className="text-2xl font-semibold text-gray-900 mb-6 text-center">
              Pristup pregledu rada
            </h2>
            
            <form onSubmit={handleSubmit} className="space-y-6">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  JTI Token:
                </label>
                <input
                  type="text"
                  value={jtiToken}
                  onChange={(e) => setJtiToken(e.target.value)}
                  className="w-full px-4 py-3 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-blue-500 text-lg"
                  placeholder="Unesite JTI token koji ste dobili..."
                  required
                />
              </div>
              
              <button
                type="submit"
                className="w-full px-6 py-3 bg-blue-600 text-white rounded-md hover:bg-blue-700 font-medium text-lg transition-colors"
              >
                Pristupiti pregledu
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-gray-200">
              <p className="text-sm text-gray-500 text-center mb-4">
                Za testiranje možete koristiti:
              </p>
              <button
                onClick={handleQuickAccess}
                className="w-full px-4 py-2 bg-gray-100 text-gray-700 rounded-md hover:bg-gray-200 font-medium transition-colors"
              >
                Demo token (pAJyL-fIRAWZjc64N86zrUCA-6W0OVxGmMUIngye5Pg)
              </button>
            </div>
          </div>

          {/* Instructions */}
          <div className="bg-blue-50 border border-blue-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-blue-900 mb-3">
              Kako funkcionira?
            </h3>
            <ol className="text-blue-800 space-y-2 list-decimal list-inside">
              <li>Unesite JTI token koji ste dobili putem email-a ili SMS-a</li>
              <li>Pregledajte detalje izvršenog rada i lokaciju na karti</li>
              <li>Odaberite da prihvaćate rad ili tražite izmjene</li>
              <li>Ako tražite izmjene, opišite što treba popraviti</li>
              <li>Potvrdite svoju odluku</li>
            </ol>
          </div>

          {/* Format Examples */}
          <div className="mt-8 bg-gray-50 border border-gray-200 rounded-lg p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-3">
              Primjeri URL-ova:
            </h3>
            <div className="space-y-2 font-mono text-sm text-gray-600">
              <div>http://localhost:3000/customer_review/&lt;JTI_TOKEN&gt;</div>
              <div className="text-blue-600">
                http://localhost:3000/customer_review/pAJyL-fIRAWZjc64N86zrUCA-6W0OVxGmMUIngye5Pg
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="bg-white border-t mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <p className="text-center text-gray-500">
            © 2025 Road Maintenance System. Sva prava zadržana.
          </p>
        </div>
      </footer>
    </div>
  );
}
