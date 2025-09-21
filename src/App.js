import React, { useState, useEffect } from 'react';

const App = () => {
  const [page, setPage] = useState('shortener');
  const [urls, setUrls] = useState(() => {
    const savedUrls = localStorage.getItem('shortenedUrls');
    return savedUrls ? JSON.parse(savedUrls) : [];
  });
  const [statsUrl, setStatsUrl] = useState('');
  const [error, setError] = useState('');

  // Effect to save data to localStorage whenever the urls state changes
  useEffect(() => {
    localStorage.setItem('shortenedUrls', JSON.stringify(urls));
  }, [urls]);

  const shortenUrl = (longUrl, validity, shortcode) => {
    if (!longUrl || !longUrl.startsWith('http')) {
      setError('Please enter a valid URL (must start with http or https).');
      return;
    }
    
    // Check if a URL with the same shortcode already exists
    if (shortcode && urls.find(url => url.shortcode === shortcode)) {
      setError('This shortcode is already in use. Please choose a different one.');
      return;
    }

    const newShortcode = shortcode || Math.random().toString(36).substring(2, 8);
    const newUrl = {
      longUrl,
      shortUrl: `https://short.me/${newShortcode}`,
      createdAt: new Date().toISOString(),
      expiresAt: validity ? new Date(new Date().getTime() + validity * 60000).toISOString() : 'Never',
      shortcode: newShortcode,
      totalClicks: 0,
      clickData: [],
    };
    
    setUrls([...urls, newUrl]);
    setError('');
  };

  const handleSimulateClick = (shortcode) => {
    const updatedUrls = urls.map(url => {
      if (url.shortcode === shortcode) {
        const newClick = {
          timestamp: new Date().toISOString(),
          source: ['Direct', 'Social Media', 'Email'][Math.floor(Math.random() * 3)],
          location: ['USA', 'UK', 'India', 'Germany', 'Japan'][Math.floor(Math.random() * 5)],
        };
        return {
          ...url,
          totalClicks: url.totalClicks + 1,
          clickData: [...url.clickData, newClick],
        };
      }
      return url;
    });
    setUrls(updatedUrls);
  };
  
  const handleStatsClick = (shortcode) => {
    setStatsUrl(shortcode);
    setPage('stats');
  };
  
  const currentStats = urls.find(url => url.shortcode === statsUrl) || {};

  return (
    <div className="min-h-screen bg-gray-100 p-8 font-sans antialiased text-gray-800">
      <div className="max-w-4xl mx-auto bg-white p-8 rounded-2xl shadow-lg">
        <h1 className="text-4xl font-bold text-center text-blue-600 mb-8">URL Shortener</h1>

        <nav className="flex justify-center space-x-4 mb-8">
          <button
            onClick={() => setPage('shortener')}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              page === 'shortener'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Shorten URL
          </button>
          <button
            onClick={() => {
              if (urls.length > 0) {
                setStatsUrl(urls[0].shortcode);
              }
              setPage('stats');
            }}
            className={`px-4 py-2 rounded-lg font-medium transition-colors ${
              page === 'stats'
                ? 'bg-blue-600 text-white'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            View Stats
          </button>
        </nav>

        {error && (
          <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded-lg relative mb-4">
            <span className="block sm:inline">{error}</span>
          </div>
        )}

        {page === 'shortener' && (
          <div className="space-y-6">
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold">Shorten a URL</h2>
              {urls.length < 5 && (
                <div className="flex flex-col space-y-4 md:flex-row md:space-y-0 md:space-x-4 items-end">
                  <div className="w-full">
                    <label htmlFor="longUrl" className="block text-sm font-medium text-gray-700">Original URL</label>
                    <input
                      type="url"
                      id="longUrl"
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3"
                      placeholder="e.g., https://www.google.com"
                      required
                    />
                  </div>
                  <div className="w-full md:w-1/4">
                    <label htmlFor="validity" className="block text-sm font-medium text-gray-700">Validity (minutes)</label>
                    <input
                      type="number"
                      id="validity"
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3"
                      placeholder="e.g., 60"
                    />
                  </div>
                  <div className="w-full md:w-1/4">
                    <label htmlFor="shortcode" className="block text-sm font-medium text-gray-700">Shortcode (optional)</label>
                    <input
                      type="text"
                      id="shortcode"
                      className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus:border-blue-500 focus:ring-blue-500 p-3"
                      placeholder="e.g., mylink"
                    />
                  </div>
                  <button
                    onClick={() => {
                      const longUrl = document.getElementById('longUrl').value;
                      const validity = document.getElementById('validity').value;
                      const shortcode = document.getElementById('shortcode').value;
                      shortenUrl(longUrl, validity, shortcode);
                    }}
                    className="w-full md:w-auto px-6 py-3 bg-blue-600 text-white rounded-lg font-bold hover:bg-blue-700 transition-colors"
                  >
                    Shorten
                  </button>
                </div>
              )}
            </div>
            <div className="space-y-4">
              <h2 className="text-2xl font-semibold">Shortened URLs</h2>
              {urls.length === 0 ? (
                <p className="text-gray-500">No URLs shortened yet.</p>
              ) : (
                <ul className="space-y-4">
                  {urls.map((url, index) => (
                    <li key={index} className="bg-gray-50 p-4 rounded-lg flex flex-col md:flex-row justify-between items-center space-y-2 md:space-y-0">
                      <div className="text-sm md:text-base">
                        <div className="text-gray-500 truncate">{url.longUrl}</div>
                        <a href={url.shortUrl} target="_blank" rel="noopener noreferrer" className="font-medium text-blue-600 hover:underline">
                          {url.shortUrl}
                        </a>
                      </div>
                      <div className="text-xs text-gray-500 md:text-right">
                        <div>Expires: {url.expiresAt === 'Never' ? 'Never' : new Date(url.expiresAt).toLocaleString()}</div>
                      </div>
                      <div className="flex space-x-2 mt-2 md:mt-0">
                        <button
                          onClick={() => handleSimulateClick(url.shortcode)}
                          className="px-4 py-2 text-xs bg-green-500 text-white rounded-lg font-bold hover:bg-green-600 transition-colors"
                        >
                          Simulate Click
                        </button>
                        <button
                          onClick={() => handleStatsClick(url.shortcode)}
                          className="px-4 py-2 text-xs bg-blue-500 text-white rounded-lg font-bold hover:bg-blue-600 transition-colors"
                        >
                          View Stats
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        )}
        {page === 'stats' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-semibold">Statistics for {currentStats.shortUrl}</h2>
            <div className="bg-gray-50 p-6 rounded-lg space-y-4">
              <p><strong>Original URL:</strong> <a href={currentStats.longUrl} target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:underline">{currentStats.longUrl}</a></p>
              <p><strong>Creation Date:</strong> {new Date(currentStats.createdAt).toLocaleString()}</p>
              <p><strong>Expiry Date:</strong> {currentStats.expiresAt === 'Never' ? 'Never' : new Date(currentStats.expiresAt).toLocaleString()}</p>
              <p><strong>Total Clicks:</strong> <span className="text-lg font-bold text-blue-600">{currentStats.totalClicks}</span></p>
            </div>
            <div className="space-y-4">
              <h3 className="text-xl font-semibold">Detailed Click Data</h3>
              {currentStats.clickData && currentStats.clickData.length === 0 ? (
                <p className="text-gray-500">No click data available. Click the "Simulate Click" button on the previous page to generate data.</p>
              ) : (
                <div className="bg-gray-50 p-4 rounded-lg">
                  <ul className="divide-y divide-gray-200">
                    {currentStats.clickData && currentStats.clickData.map((click, index) => (
                      <li key={index} className="py-2">
                        <p className="text-sm">
                          <span className="font-semibold">{new Date(click.timestamp).toLocaleString()}:</span> Click from {click.source} in {click.location}
                        </p>
                      </li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
export default App;
