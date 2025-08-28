import React, { useState, useEffect } from 'react';

// Main App component
export default function App() {
  // --- State Management for API Data ---
  const [summaryData, setSummaryData] = useState({
    total_invoices: 0,
    processed_today: 0,
    pending_invoices: 0,
    average_processing_time: 'N/A',
  });
  const [invoicesData, setInvoicesData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // --- useEffect Hook for Data Fetching ---
  useEffect(() => {
    const fetchData = async () => {
      try {
        // Fetch summary data
        const summaryResponse = await fetch('http://127.0.0.1:5000/api/summary');
        if (!summaryResponse.ok) {
          throw new Error('Failed to fetch summary data');
        }
        const summaryJson = await summaryResponse.json();
        setSummaryData(summaryJson);

        // Fetch invoices data
        const invoicesResponse = await fetch('http://127.0.0.1:5000/api/invoices');
        if (!invoicesResponse.ok) {
          throw new Error('Failed to fetch invoices data');
        }
        const invoicesJson = await invoicesResponse.json();
        setInvoicesData(invoicesJson);
      } catch (e) {
        console.error('Fetching error:', e);
        setError(e.message);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  // New function to handle the parsing action
  const handleParse = async (invoiceId) => {
    try {
      // First, optimistically update the UI to show "Parsing in Progress"
      setInvoicesData((prevInvoices) =>
        prevInvoices.map((inv) =>
          inv.id === invoiceId ? { ...inv, parse_status: 'parse-parsing' } : inv
        )
      );

      // Send a POST request to the backend to trigger parsing
      const response = await fetch(`http://127.0.0.1:5000/api/parse/${invoiceId}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
      });

      if (!response.ok) {
        throw new Error('Failed to trigger parsing on the backend');
      }

      // After successful response, you might want to refetch the data to get the latest status
      // A better approach would be to receive the updated status in the response and update state
      // For now, let's refetch to keep it simple.
      const updatedInvoicesResponse = await fetch('http://127.0.0.1:5000/api/invoices');
      const updatedInvoicesJson = await updatedInvoicesResponse.json();
      setInvoicesData(updatedInvoicesJson);

    } catch (error) {
      console.error('Error triggering parse:', error);
      // Revert the UI state on error
      setInvoicesData((prevInvoices) =>
        prevInvoices.map((inv) =>
          inv.id === invoiceId ? { ...inv, parse_status: 'parse-parse-failed' } : inv
        )
      );
    }
  };

  // Helper function to get status text and inline SVG icon
  const getStatusInfo = (downloadStatus, parseStatus) => {
    const statusMap = {
      'download-success': {
        text: 'File Downloaded',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="text-emerald-500 w-6 h-6 md:w-8 md:h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M7 16a4 4 0 01-4-4v-1.5a4 4 0 014-4c.95 0 1.85-.34 2.578-.962m.895-.895A4 4 0 0115 4a4 4 0 014 4v1.5a4 4 0 01-4 4m-2.707 5.293L13 19l2.707-2.707M13 18v-2" />
          </svg>
        ),
      },
      'download-downloading': {
        text: 'Downloading...',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="text-indigo-500 w-6 h-6 md:w-8 md:h-8 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
          </svg>
        ),
      },
      'download-download-failed': {
        text: 'Download Failed',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="text-red-500 w-6 h-6 md:w-8 md:h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
      },
      'parse-success': {
        text: 'Parsed Successfully',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="text-emerald-500 w-6 h-6 md:w-8 md:h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
      },
      'parse-parsing': {
        text: 'Parsing in Progress',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="text-indigo-500 w-6 h-6 md:w-8 md:h-8 animate-spin" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
      },
      'parse-pending': {
        text: 'Parsing Pending',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="text-gray-500 w-6 h-6 md:w-8 md:h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h2a2 2 0 012-2h4a2 2 0 012 2h2a2 2 0 012 2v6m-9 0h10a2 2 0 002-2V7a2 2 0 00-2-2h-3a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z" />
          </svg>
        ),
      },
      'parse-parse-failed': {
        text: 'Parsing Failed',
        icon: (
          <svg xmlns="http://www.w3.org/2000/svg" className="text-red-500 w-6 h-6 md:w-8 md:h-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M10 14l2-2m0 0l2-2m-2 2l-2-2m2 2l2 2m7-2a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
        ),
      },
    };
    return {
      download: statusMap[downloadStatus],
      parse: statusMap[parseStatus],
    };
  };

  // --- Conditional Rendering for Loading and Error States ---
  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gray-100">
        <div className="flex flex-col items-center">
          <div className="loader ease-linear rounded-full border-8 border-t-8 border-gray-200 h-24 w-24 mb-4"></div>
          <p className="text-xl font-semibold text-gray-700">Loading dashboard...</p>
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-red-100 p-4">
        <div className="text-center text-red-700">
          <svg xmlns="http://www.w3.org/2000/svg" className="inline-block w-10 h-10 mb-2" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
          </svg>
          <h1 className="text-2xl font-bold">Error: {error}</h1>
          <p className="text-lg mt-2">Could not connect to the backend API. Please make sure your Python Flask server is running.</p>
        </div>
      </div>
    );
  }

  // --- Main Dashboard UI ---
  return (
    <div className="min-h-screen bg-gray-100 text-gray-900 font-sans p-4 md:p-8 flex flex-col items-center">
      <div className="w-full max-w-7xl mx-auto space-y-8">
        {/* Header */}
        <header className="flex flex-col md:flex-row justify-between items-center space-y-4 md:space-y-0">
          <h1 className="text-3xl font-extrabold text-gray-800">
            Invoice Processing Dashboard
          </h1>
          <div className="flex items-center space-x-2">
            <button className="flex items-center justify-center p-2 rounded-full bg-indigo-600 text-white shadow-lg transition-transform duration-200 transform hover:scale-105 hover:bg-indigo-700">
              <svg xmlns="http://www.w3.org/2000/svg" className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M17.5 14.5l5 5m0 0l-5 5m5-5H2" />
              </svg>
            </button>
            <p className="text-sm md:text-base font-medium text-gray-600">
              Go to Raw Data
            </p>
          </div>
        </header>

        {/* Summary Cards Section */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Card 1: Total Invoices */}
          <div className="flex flex-col items-start p-6 bg-white rounded-lg shadow-md transition-shadow duration-300 hover:shadow-xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="text-indigo-500 w-12 h-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6m-3-3v6m-9 1V7a2 2 0 012-2h2a2 2 0 012-2h4a2 2 0 012 2h2a2 2 0 012 2v6m-9 0h10a2 2 0 002-2V7a2 2 0 00-2-2h-3a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
            <h2 className="text-xl font-semibold text-gray-800">
              Total Invoices
            </h2>
            <p className="text-4xl font-bold text-gray-900 mt-2">
              {summaryData.total_invoices}
            </p>
          </div>

          {/* Card 2: Processed Today */}
          <div className="flex flex-col items-start p-6 bg-white rounded-lg shadow-md transition-shadow duration-300 hover:shadow-xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="text-emerald-500 w-12 h-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="text-xl font-semibold text-gray-800">
              Processed Today
            </h2>
            <p className="text-4xl font-bold text-gray-900 mt-2">
              {summaryData.processed_today}
            </p>
          </div>

          {/* Card 3: Pending Invoices */}
          <div className="flex flex-col items-start p-6 bg-white rounded-lg shadow-md transition-shadow duration-300 hover:shadow-xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="text-orange-500 w-12 h-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <h2 className="text-xl font-semibold text-gray-800">
              Pending Invoices
            </h2>
            <p className="text-4xl font-bold text-gray-900 mt-2">
              {summaryData.pending_invoices}
            </p>
          </div>

          {/* Card 4: Avg. Processing Time */}
          <div className="flex flex-col items-start p-6 bg-white rounded-lg shadow-md transition-shadow duration-300 hover:shadow-xl">
            <svg xmlns="http://www.w3.org/2000/svg" className="text-purple-500 w-12 h-12 mb-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
              <path strokeLinecap="round" strokeLinejoin="round" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
            </svg>
            <h2 className="text-xl font-semibold text-gray-800">
              Avg. Proc. Time
            </h2>
            <p className="text-4xl font-bold text-gray-900 mt-2">
              {summaryData.average_processing_time}
            </p>
          </div>
        </section>

        {/* Recent Invoices Table */}
        <section className="bg-white rounded-lg shadow-md p-4 md:p-6 overflow-x-auto">
          <div className="flex justify-between items-center mb-6">
            <h2 className="text-2xl font-bold text-gray-800">
              Recent Invoices
            </h2>
            <button className="flex items-center px-4 py-2 bg-gray-200 text-gray-700 rounded-full font-semibold text-sm transition-transform duration-200 transform hover:scale-105 hover:bg-gray-300">
              View All
            </button>
          </div>
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  ID
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Name
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Company
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Parse Status
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Amount
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Date
                </th>
                <th scope="col" className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {invoicesData.map((invoice) => {
                const { download, parse } = getStatusInfo(
                  invoice.status,
                  invoice.parse_status
                );
                return (
                  <tr key={invoice.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {invoice.id}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {invoice.name}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {invoice.company}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold">
                        {download.icon}
                        <span className="ml-1 text-gray-700">
                          {download.text}
                        </span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm">
                      <span className="inline-flex items-center px-2 py-1 rounded-full text-xs font-semibold">
                        {parse.icon}
                        <span className="ml-1 text-gray-700">{parse.text}</span>
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500 font-bold">
                      ${invoice.amount.toFixed(2)}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                      {invoice.date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                       <button
                          onClick={() => handleParse(invoice.id)}
                          className="px-4 py-2 bg-indigo-500 text-white rounded-full hover:bg-indigo-600 transition-colors"
                        >
                          Parse
                        </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </section>
      </div>
    </div>
  );
}
