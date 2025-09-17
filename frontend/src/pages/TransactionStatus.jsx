import { useState } from 'react';
import axios from 'axios';
import { MagnifyingGlassIcon, ClockIcon } from '@heroicons/react/24/outline';

const TransactionStatus = () => {
  const [customOrderId, setCustomOrderId] = useState('');
  const [transactionStatus, setTransactionStatus] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [searched, setSearched] = useState(false);

  const handleSearch = async (e) => {
    e.preventDefault();
    
    if (!customOrderId.trim()) {
      setError('Please enter a custom order ID');
      return;
    }

    setLoading(true);
    setError('');
    setTransactionStatus(null);
    setSearched(true);

    try {
      const response = await axios.get(`http://localhost:5000/transactions/status/${customOrderId.trim()}`);
      setTransactionStatus(response.data);
    } catch (error) {
      console.error('Error fetching transaction status:', error);
      if (error.response?.status === 404) {
        setError('Transaction not found. Please check the custom order ID and try again.');
      } else {
        setError('Failed to fetch transaction status. Please try again.');
      }
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount || 0);
  };

  const getStatusBadge = (status) => {
    const baseClasses = 'inline-flex items-center px-3 py-1 rounded-full text-sm font-medium';
    switch (status) {
      case 'success':
        return `${baseClasses} bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200`;
      case 'pending':
        return `${baseClasses} bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200`;
      case 'failed':
        return `${baseClasses} bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200`;
      default:
        return `${baseClasses} bg-gray-100 text-gray-800 dark:bg-gray-900 dark:text-gray-200`;
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'success':
        return <div className="h-8 w-8 text-green-500">✓</div>;
      case 'pending':
        return <ClockIcon className="h-8 w-8 text-yellow-500" />;
      case 'failed':
        return <div className="h-8 w-8 text-red-500">✕</div>;
      default:
        return <div className="h-8 w-8 text-gray-500">?</div>;
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      return new Date(dateString).toLocaleString('en-IN', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    } catch (error) {
      return 'Invalid date';
    }
  };

  return (
    <div className="space-y-6">
      {/* Page Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Transaction Status Checker</h1>
        <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
          Check the current status of any transaction using its custom order ID
        </p>
      </div>

      {/* Search Form */}
      <div className="bg-white dark:bg-gray-800 shadow rounded-lg border border-gray-200 dark:border-gray-700 p-6">
        <form onSubmit={handleSearch} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
              Custom Order ID
            </label>
            <div className="flex gap-4">
              <div className="flex-1 relative">
                <MagnifyingGlassIcon className="h-5 w-5 absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" />
                <input
                  type="text"
                  placeholder="Enter custom order ID..."
                  className="pl-10 w-full rounded-md border border-gray-300 dark:border-gray-600 px-3 py-2 text-sm placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:border-primary-500 dark:bg-gray-700 dark:text-white"
                  value={customOrderId}
                  onChange={(e) => setCustomOrderId(e.target.value)}
                />
              </div>
              <button
                type="submit"
                disabled={loading}
                className="px-6 py-2 bg-primary-600 text-white text-sm font-medium rounded-md hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 focus:ring-offset-2 disabled:opacity-50 disabled:cursor-not-allowed dark:focus:ring-offset-gray-800"
              >
                {loading ? 'Checking...' : 'Check Status'}
              </button>
            </div>
          </div>
        </form>

        {error && (
          <div className="mt-4 rounded-md bg-red-50 dark:bg-red-900 p-4">
            <div className="flex">
              <div className="ml-3">
                <h3 className="text-sm font-medium text-red-800 dark:text-red-200">
                  {error}
                </h3>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Loading State */}
      {loading && (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto mb-4"></div>
          <p className="text-sm text-gray-500 dark:text-gray-400">Searching for transaction...</p>
        </div>
      )}

      {/* Transaction Status Result */}
      {transactionStatus && (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg border border-gray-200 dark:border-gray-700">
          <div className="px-6 py-4 border-b border-gray-200 dark:border-gray-700">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-medium text-gray-900 dark:text-white">
                Transaction Details
              </h3>
              <span className={getStatusBadge(transactionStatus.status)}>
                {transactionStatus.status || 'Unknown'}
              </span>
            </div>
          </div>

          <div className="p-6">
            {/* Status Overview */}
            <div className="flex items-center justify-center mb-8">
              <div className="text-center">
                {getStatusIcon(transactionStatus.status)}
                <h4 className="mt-2 text-xl font-semibold text-gray-900 dark:text-white">
                  Transaction {transactionStatus.status || 'Status Unknown'}
                </h4>
                {transactionStatus.payment_message && (
                  <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">
                    {transactionStatus.payment_message}
                  </p>
                )}
              </div>
            </div>

            {/* Transaction Details Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Transaction ID</dt>
                  <dd className="mt-1 text-sm font-mono text-gray-900 dark:text-white">
                    {transactionStatus.custom_order_id || transactionStatus.collect_id || 'N/A'}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">School ID</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">
                    {transactionStatus.school_id || 'N/A'}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Gateway</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">
                    {transactionStatus.gateway || 'N/A'}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Payment Mode</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">
                    {transactionStatus.payment_mode || 'N/A'}
                  </dd>
                </div>
              </div>

              <div className="space-y-4">
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Order Amount</dt>
                  <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(transactionStatus.order_amount)}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Transaction Amount</dt>
                  <dd className="mt-1 text-sm font-semibold text-gray-900 dark:text-white">
                    {formatCurrency(transactionStatus.transaction_amount)}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Bank Reference</dt>
                  <dd className="mt-1 text-sm font-mono text-gray-900 dark:text-white">
                    {transactionStatus.bank_reference || 'N/A'}
                  </dd>
                </div>

                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Payment Time</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">
                    {formatDate(transactionStatus.payment_time)}
                  </dd>
                </div>
              </div>
            </div>

            {/* Payment Details */}
            {transactionStatus.payment_details && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div>
                  <dt className="text-sm font-medium text-gray-500 dark:text-gray-400">Payment Details</dt>
                  <dd className="mt-1 text-sm text-gray-900 dark:text-white">
                    {transactionStatus.payment_details}
                  </dd>
                </div>
              </div>
            )}

            {/* Error Message */}
            {transactionStatus.error_message && transactionStatus.error_message !== 'NA' && (
              <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
                <div>
                  <dt className="text-sm font-medium text-red-600 dark:text-red-400">Error Message</dt>
                  <dd className="mt-1 text-sm text-red-700 dark:text-red-300 bg-red-50 dark:bg-red-900 p-3 rounded-md">
                    {transactionStatus.error_message}
                  </dd>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* No Results */}
      {searched && !loading && !transactionStatus && !error && (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
          <MagnifyingGlassIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            No transaction found
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            No transaction was found with the provided custom order ID.
          </p>
        </div>
      )}

      {/* Initial State */}
      {!searched && !loading && (
        <div className="bg-white dark:bg-gray-800 shadow rounded-lg border border-gray-200 dark:border-gray-700 p-12 text-center">
          <MagnifyingGlassIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900 dark:text-white">
            Ready to search
          </h3>
          <p className="mt-1 text-sm text-gray-500 dark:text-gray-400">
            Enter a custom order ID above to check the transaction status.
          </p>
        </div>
      )}
    </div>
  );
};

export default TransactionStatus;
