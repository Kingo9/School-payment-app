import { useState, useEffect, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';
import { 
  MagnifyingGlassIcon, 
  FunnelIcon, 
  ArrowUpIcon, 
  ArrowDownIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  XMarkIcon,
  CheckCircleIcon,
  ClockIcon,
  XCircleIcon,
  CreditCardIcon,
  BuildingLibraryIcon,
  BanknotesIcon
} from '@heroicons/react/24/outline';

const Transactions = () => {
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [schoolFilter, setSchoolFilter] = useState('all');
  const [sortField, setSortField] = useState('');
  const [sortDirection, setSortDirection] = useState('asc');
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage] = useState(10);

  useEffect(() => {
    fetchTransactions();
  }, []);

  const fetchTransactions = async () => {
    try {
      const response = await axios.get('http://localhost:5000/transactions');
      setTransactions(response.data || []);
    } catch (error) {
      console.error('Error fetching transactions:', error);
      setTransactions([]);
    } finally {
      setLoading(false);
    }
  };

  // Get unique school IDs for filter dropdown
  const uniqueSchools = useMemo(() => {
    const schools = [...new Set(transactions.map(t => t.school_id).filter(Boolean))];
    return schools.sort();
  }, [transactions]);

  // Filter and sort transactions
  const filteredAndSortedTransactions = useMemo(() => {
    let filtered = transactions.filter(transaction => {
      const matchesSearch = 
        searchTerm === '' ||
        (transaction.custom_order_id && transaction.custom_order_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (transaction.collect_id && transaction.collect_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (transaction.school_id && transaction.school_id.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (transaction.gateway && transaction.gateway.toLowerCase().includes(searchTerm.toLowerCase()));

      const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter;
      const matchesSchool = schoolFilter === 'all' || transaction.school_id === schoolFilter;

      return matchesSearch && matchesStatus && matchesSchool;
    });

    // Sort transactions
    if (sortField) {
      filtered.sort((a, b) => {
        let aValue = a[sortField];
        let bValue = b[sortField];

        // Handle different data types
        if (sortField === 'transaction_amount' || sortField === 'order_amount') {
          aValue = parseFloat(aValue) || 0;
          bValue = parseFloat(bValue) || 0;
        } else if (typeof aValue === 'string') {
          aValue = aValue.toLowerCase();
          bValue = (bValue || '').toLowerCase();
        }

        if (aValue < bValue) return sortDirection === 'asc' ? -1 : 1;
        if (aValue > bValue) return sortDirection === 'asc' ? 1 : -1;
        return 0;
      });
    }

    return filtered;
  }, [transactions, searchTerm, statusFilter, schoolFilter, sortField, sortDirection]);

  // Pagination
  const totalPages = Math.ceil(filteredAndSortedTransactions.length / itemsPerPage);
  const startIndex = (currentPage - 1) * itemsPerPage;
  const paginatedTransactions = filteredAndSortedTransactions.slice(startIndex, startIndex + itemsPerPage);

  const handleSort = (field) => {
    if (sortField === field) {
      setSortDirection(sortDirection === 'asc' ? 'desc' : 'asc');
    } else {
      setSortField(field);
      setSortDirection('asc');
    }
  };

  const getSortIcon = (field) => {
    if (sortField !== field) return null;
    return sortDirection === 'asc' ? 
      <ArrowUpIcon className="h-4 w-4 ml-1" /> : 
      <ArrowDownIcon className="h-4 w-4 ml-1" />;
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-IN', {
      style: 'currency',
      currency: 'INR',
    }).format(amount || 0);
  };

  const getStatusBadge = (status) => {
    const configs = {
      success: {
        bg: 'bg-emerald-50 dark:bg-emerald-900/20',
        text: 'text-emerald-700 dark:text-emerald-300',
        border: 'border-emerald-200 dark:border-emerald-700',
        icon: CheckCircleIcon
      },
      pending: {
        bg: 'bg-amber-50 dark:bg-amber-900/20',
        text: 'text-amber-700 dark:text-amber-300',
        border: 'border-amber-200 dark:border-amber-700',
        icon: ClockIcon
      },
      failed: {
        bg: 'bg-red-50 dark:bg-red-900/20',
        text: 'text-red-700 dark:text-red-300',
        border: 'border-red-200 dark:border-red-700',
        icon: XCircleIcon
      }
    };
    
    return configs[status] || {
      bg: 'bg-gray-50 dark:bg-gray-900/20',
      text: 'text-gray-700 dark:text-gray-300',
      border: 'border-gray-200 dark:border-gray-700',
      icon: ClockIcon
    };
  };
  
  const getGatewayIcon = (gateway) => {
    if (!gateway) return CreditCardIcon;
    const gatewayLower = gateway.toLowerCase();
    if (gatewayLower.includes('phonepe') || gatewayLower.includes('paytm') || gatewayLower.includes('upi')) {
      return BanknotesIcon;
    }
    return CreditCardIcon;
  };

  const resetFilters = () => {
    setSearchTerm('');
    setStatusFilter('all');
    setSchoolFilter('all');
    setSortField('');
    setSortDirection('asc');
    setCurrentPage(1);
  };

  // Skeleton loader component
  const SkeletonLoader = () => (
    <motion.div 
      className="space-y-6"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
    >
      <div className="animate-pulse">
        {/* Header skeleton */}
        <div className="mb-6">
          <div className="h-8 bg-gray-200 dark:bg-gray-700 rounded-lg w-1/3 mb-2"></div>
          <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-2/3"></div>
        </div>
        
        {/* Filters skeleton */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 p-6 mb-6">
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {[...Array(4)].map((_, i) => (
              <div key={i} className="space-y-2">
                <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                <div className="h-10 bg-gray-200 dark:bg-gray-700 rounded-lg"></div>
              </div>
            ))}
          </div>
        </div>
        
        {/* Table skeleton */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700">
          <div className="p-6">
            <div className="space-y-4">
              {[...Array(8)].map((_, i) => (
                <div key={i} className="flex items-center space-x-4">
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded flex-1"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-24"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-16"></div>
                  <div className="h-4 bg-gray-200 dark:bg-gray-700 rounded w-20"></div>
                  <div className="h-6 bg-gray-200 dark:bg-gray-700 rounded-full w-16"></div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </motion.div>
  );

  if (loading) {
    return <SkeletonLoader />;
  }

  return (
    <motion.div 
      className="space-y-8"
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.6 }}
    >
      {/* Page Header */}
      <motion.div 
        className="relative"
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
      >
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center space-x-4">
            <motion.div 
              className="h-12 w-12 bg-gradient-to-r from-blue-500 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg"
              whileHover={{ scale: 1.05, rotate: 3 }}
            >
              <CreditCardIcon className="h-6 w-6 text-white" />
            </motion.div>
            <div>
              <h1 className="text-3xl font-bold bg-gradient-to-r from-gray-900 to-gray-600 dark:from-white dark:to-gray-300 bg-clip-text text-transparent">
                All Transactions
              </h1>
              <p className="text-gray-500 dark:text-gray-400">
                Complete list of all payment transactions with advanced filtering
              </p>
            </div>
          </div>
          <motion.div 
            className="text-right"
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.2 }}
          >
            <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">Total Records</div>
            <div className="text-2xl font-bold text-primary-600 dark:text-primary-400">
              {transactions.length.toLocaleString()}
            </div>
          </motion.div>
        </div>
      </motion.div>

      {/* Filters and Search */}
      <motion.div 
        className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl shadow-lg rounded-2xl border border-gray-200/50 dark:border-gray-700/50 p-6"
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
      >
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          {/* Search */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Search Transactions
            </label>
            <div className="relative group">
              <MagnifyingGlassIcon className="h-5 w-5 absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400 group-focus-within:text-primary-500 transition-colors" />
              <input
                type="text"
                placeholder="Search by ID, gateway, school..."
                className="pl-12 w-full rounded-xl border-0 bg-gray-50 dark:bg-gray-700/50 px-4 py-3 text-sm placeholder-gray-400 dark:placeholder-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:bg-white dark:focus:bg-gray-700 dark:text-white transition-all duration-200 shadow-sm"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
              {searchTerm && (
                <motion.button
                  initial={{ scale: 0 }}
                  animate={{ scale: 1 }}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.9 }}
                  onClick={() => setSearchTerm('')}
                  className="absolute right-3 top-1/2 transform -translate-y-1/2 h-6 w-6 rounded-full bg-gray-200 dark:bg-gray-600 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-gray-500 transition-colors"
                >
                  <XMarkIcon className="h-3 w-3 text-gray-600 dark:text-gray-400" />
                </motion.button>
              )}
            </div>
          </motion.div>

          {/* Status Filter */}
          <motion.div
            initial={{ opacity: 0, x: -10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.35 }}
          >
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              Payment Status
            </label>
            <select
              className="w-full rounded-xl border-0 bg-gray-50 dark:bg-gray-700/50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:bg-white dark:focus:bg-gray-700 dark:text-white transition-all duration-200 shadow-sm cursor-pointer"
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
            >
              <option value="all">All Statuses</option>
              <option value="success">Success</option>
              <option value="pending">Pending</option>
              <option value="failed">Failed</option>
            </select>
          </motion.div>

          {/* School Filter */}
          <motion.div
            initial={{ opacity: 0, x: 10 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <label className="block text-sm font-semibold text-gray-700 dark:text-gray-300 mb-2">
              School Selection
            </label>
            <select
              className="w-full rounded-xl border-0 bg-gray-50 dark:bg-gray-700/50 px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500/50 focus:bg-white dark:focus:bg-gray-700 dark:text-white transition-all duration-200 shadow-sm cursor-pointer"
              value={schoolFilter}
              onChange={(e) => setSchoolFilter(e.target.value)}
            >
              <option value="all">All Schools</option>
              {uniqueSchools.map(school => (
                <option key={school} value={school}>{school}</option>
              ))}
            </select>
          </motion.div>

          {/* Reset Button */}
          <motion.div 
            className="flex items-end"
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.45 }}
          >
            <motion.button
              onClick={resetFilters}
              className="w-full px-6 py-3 text-sm font-semibold text-gray-700 dark:text-gray-300 bg-gradient-to-r from-gray-100 to-gray-200 dark:from-gray-700 dark:to-gray-600 rounded-xl hover:from-gray-200 hover:to-gray-300 dark:hover:from-gray-600 dark:hover:to-gray-500 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all duration-200 shadow-sm"
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              Reset All
            </motion.button>
          </motion.div>
        </div>

        {/* Enhanced Results Summary */}
        <motion.div 
          className="mt-6 p-4 bg-gray-50/50 dark:bg-gray-700/30 rounded-xl border border-gray-200/50 dark:border-gray-600/50"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.5 }}
        >
          <div className="flex items-center justify-between text-sm">
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <div className="h-2 w-2 bg-primary-500 rounded-full"></div>
                <span className="font-medium text-gray-900 dark:text-white">
                  {paginatedTransactions.length} of {filteredAndSortedTransactions.length} shown
                </span>
              </div>
              {filteredAndSortedTransactions.length !== transactions.length && (
                <span className="text-gray-500 dark:text-gray-400">
                  (filtered from {transactions.length} total)
                </span>
              )}
            </div>
            <div className="flex items-center space-x-2 text-xs text-gray-500 dark:text-gray-400">
              <FunnelIcon className="h-4 w-4" />
              <span>Advanced Filtering Active</span>
            </div>
          </div>
        </motion.div>
      </motion.div>

      {/* Spectacular Transactions Table */}
      <motion.div 
        className="bg-white/70 dark:bg-gray-800/70 backdrop-blur-xl shadow-2xl rounded-2xl border border-gray-200/50 dark:border-gray-700/50 overflow-hidden"
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.4, duration: 0.6 }}
      >
        <div className="overflow-x-auto">
          <table className="min-w-full">
            {/* Enhanced Table Header */}
            <thead className="bg-gradient-to-r from-gray-50/80 to-gray-100/80 dark:from-gray-900/80 dark:to-gray-800/80 backdrop-blur-sm">
              <tr>
                {[
                  { key: 'custom_order_id', label: 'Transaction ID', icon: CreditCardIcon },
                  { key: 'school_id', label: 'School ID', icon: BuildingLibraryIcon },
                  { key: 'gateway', label: 'Payment Gateway', icon: BanknotesIcon },
                  { key: 'order_amount', label: 'Order Amount', icon: null },
                  { key: 'transaction_amount', label: 'Final Amount', icon: null },
                  { key: 'status', label: 'Status', icon: null }
                ].map(({ key, label, icon: Icon }) => (
                  <motion.th
                    key={key}
                    className="px-6 py-4 text-left text-xs font-bold text-gray-600 dark:text-gray-300 uppercase tracking-wider cursor-pointer relative group"
                    onClick={() => handleSort(key)}
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <div className="flex items-center space-x-2 relative">
                      {Icon && <Icon className="h-4 w-4 text-gray-500 dark:text-gray-400" />}
                      <span className="group-hover:text-primary-600 dark:group-hover:text-primary-400 transition-colors">{label}</span>
                      <motion.div
                        className="text-gray-400 group-hover:text-primary-500 transition-colors"
                        animate={{ rotate: sortField === key && sortDirection === 'desc' ? 180 : 0 }}
                      >
                        {getSortIcon(key)}
                      </motion.div>
                    </div>
                    <motion.div
                      className="absolute bottom-0 left-0 h-0.5 bg-gradient-to-r from-primary-500 to-primary-600"
                      initial={{ width: 0 }}
                      whileHover={{ width: '100%' }}
                      transition={{ duration: 0.3 }}
                    />
                  </motion.th>
                ))}
              </tr>
            </thead>

            {/* Amazing Table Body with Hover Effects */}
            <tbody className="divide-y divide-gray-200/30 dark:divide-gray-700/30">
              <AnimatePresence>
                {paginatedTransactions.map((transaction, index) => {
                  const statusConfig = getStatusBadge(transaction.status);
                  const StatusIcon = statusConfig.icon;
                  const GatewayIcon = getGatewayIcon(transaction.gateway);
                  
                  return (
                    <motion.tr
                      key={`${transaction.collect_id}-${index}`}
                      className="group relative bg-white/50 dark:bg-gray-800/50 hover:bg-gradient-to-r hover:from-primary-50/30 hover:to-blue-50/30 dark:hover:from-primary-900/10 dark:hover:to-blue-900/10 transition-all duration-300 cursor-pointer"
                      initial={{ opacity: 0, y: 20 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -20 }}
                      transition={{ delay: index * 0.05, duration: 0.3 }}
                      whileHover={{ 
                        scale: 1.01,
                        transition: { duration: 0.2 }
                      }}
                    >
                      {/* Hover accent line */}
                      <motion.div
                        className="absolute left-0 top-0 h-full w-1 bg-gradient-to-b from-primary-500 to-primary-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                        initial={{ scaleY: 0 }}
                        whileHover={{ scaleY: 1 }}
                        transition={{ duration: 0.3 }}
                      />
                      
                      {/* Transaction ID */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-3">
                          <motion.div 
                            className="h-10 w-10 bg-gradient-to-r from-primary-500/10 to-indigo-500/10 dark:from-primary-400/20 dark:to-indigo-400/20 rounded-xl flex items-center justify-center group-hover:from-primary-500/20 group-hover:to-indigo-500/20 transition-all duration-300"
                            whileHover={{ rotate: 5 }}
                          >
                            <CreditCardIcon className="h-5 w-5 text-primary-600 dark:text-primary-400" />
                          </motion.div>
                          <div>
                            <div className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors">
                              {transaction.custom_order_id || transaction.collect_id || 'N/A'}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                              {transaction.collect_id ? 'Collect ID' : 'Order ID'}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* School ID */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <motion.div
                            className="h-8 w-8 bg-gradient-to-r from-indigo-500/10 to-purple-500/10 dark:from-indigo-400/20 dark:to-purple-400/20 rounded-lg flex items-center justify-center"
                            whileHover={{ scale: 1.1 }}
                          >
                            <BuildingLibraryIcon className="h-4 w-4 text-indigo-600 dark:text-indigo-400" />
                          </motion.div>
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                            {transaction.school_id || 'N/A'}
                          </span>
                        </div>
                      </td>

                      {/* Gateway */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="flex items-center space-x-2">
                          <motion.div
                            className="h-8 w-8 bg-gradient-to-r from-green-500/10 to-emerald-500/10 dark:from-green-400/20 dark:to-emerald-400/20 rounded-lg flex items-center justify-center"
                            whileHover={{ scale: 1.1, rotate: -5 }}
                          >
                            <GatewayIcon className="h-4 w-4 text-green-600 dark:text-green-400" />
                          </motion.div>
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors">
                            {transaction.gateway || 'N/A'}
                          </span>
                        </div>
                      </td>

                      {/* Order Amount */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-gray-900 dark:text-white group-hover:text-primary-700 dark:group-hover:text-primary-300 transition-colors">
                          {formatCurrency(transaction.order_amount)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Order Value</div>
                      </td>

                      {/* Transaction Amount */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <div className="text-sm font-bold text-green-700 dark:text-green-400 group-hover:text-green-800 dark:group-hover:text-green-300 transition-colors">
                          {formatCurrency(transaction.transaction_amount)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">Final Amount</div>
                      </td>

                      {/* Status Badge with Animation */}
                      <td className="px-6 py-4 whitespace-nowrap">
                        <motion.div
                          className={`inline-flex items-center space-x-2 px-3 py-2 rounded-full text-xs font-semibold border ${statusConfig.bg} ${statusConfig.text} ${statusConfig.border} shadow-sm group-hover:shadow-md transition-all duration-200`}
                          whileHover={{ scale: 1.05 }}
                          whileTap={{ scale: 0.95 }}
                        >
                          <motion.div
                            animate={{ rotate: transaction.status === 'pending' ? 360 : 0 }}
                            transition={{ duration: 2, repeat: transaction.status === 'pending' ? Infinity : 0, ease: "linear" }}
                          >
                            <StatusIcon className="h-4 w-4" />
                          </motion.div>
                          <span className="capitalize font-bold">{transaction.status || 'Unknown'}</span>
                        </motion.div>
                      </td>
                      
                      {/* Glow effect on hover */}
                      <motion.div
                        className="absolute inset-0 bg-gradient-to-r from-primary-500/5 to-blue-500/5 opacity-0 group-hover:opacity-100 transition-opacity duration-300 pointer-events-none rounded-lg"
                        initial={{ opacity: 0 }}
                        whileHover={{ opacity: 1 }}
                      />
                    </motion.tr>
                  );
                })}
              </AnimatePresence>
              
              {/* Empty State */}
              {paginatedTransactions.length === 0 && (
                <motion.tr
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  transition={{ delay: 0.3 }}
                >
                  <td colSpan={6} className="px-6 py-16">
                    <div className="text-center">
                      <motion.div
                        className="h-24 w-24 mx-auto mb-4 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center"
                        animate={{ 
                          scale: [1, 1.05, 1],
                          rotate: [0, 5, -5, 0]
                        }}
                        transition={{ 
                          duration: 3,
                          repeat: Infinity,
                          ease: "easeInOut"
                        }}
                      >
                        <CreditCardIcon className="h-12 w-12 text-gray-400 dark:text-gray-500" />
                      </motion.div>
                      <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-2">
                        {filteredAndSortedTransactions.length === 0 && transactions.length > 0 ? 
                          'No matching transactions found' : 
                          'No transactions available'
                        }
                      </h3>
                      <p className="text-gray-500 dark:text-gray-400 max-w-sm mx-auto">
                        {filteredAndSortedTransactions.length === 0 && transactions.length > 0 ? 
                          'Try adjusting your search filters to find what you\'re looking for.' : 
                          'Start by making some transactions to see them appear here.'
                        }
                      </p>
                    </div>
                  </td>
                </motion.tr>
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination */}
        {totalPages > 1 && (
          <div className="bg-white dark:bg-gray-800 px-4 py-3 border-t border-gray-200 dark:border-gray-700 sm:px-6">
            <div className="flex items-center justify-between">
              <div className="flex-1 flex justify-between sm:hidden">
                <button
                  onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                  disabled={currentPage === 1}
                  className="relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Previous
                </button>
                <button
                  onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                  disabled={currentPage === totalPages}
                  className="ml-3 relative inline-flex items-center px-4 py-2 border border-gray-300 dark:border-gray-600 text-sm font-medium rounded-md text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-800 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  Next
                </button>
              </div>
              <div className="hidden sm:flex-1 sm:flex sm:items-center sm:justify-between">
                <div>
                  <p className="text-sm text-gray-700 dark:text-gray-300">
                    Showing <span className="font-medium">{startIndex + 1}</span> to{' '}
                    <span className="font-medium">{Math.min(startIndex + itemsPerPage, filteredAndSortedTransactions.length)}</span>{' '}
                    of <span className="font-medium">{filteredAndSortedTransactions.length}</span> results
                  </p>
                </div>
                <div>
                  <nav className="relative z-0 inline-flex rounded-md shadow-sm -space-x-px" aria-label="Pagination">
                    <button
                      onClick={() => setCurrentPage(Math.max(1, currentPage - 1))}
                      disabled={currentPage === 1}
                      className="relative inline-flex items-center px-2 py-2 rounded-l-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronLeftIcon className="h-5 w-5" />
                    </button>
                    
                    {Array.from({ length: Math.min(5, totalPages) }, (_, i) => {
                      let pageNum;
                      if (totalPages <= 5) {
                        pageNum = i + 1;
                      } else if (currentPage <= 3) {
                        pageNum = i + 1;
                      } else if (currentPage >= totalPages - 2) {
                        pageNum = totalPages - 4 + i;
                      } else {
                        pageNum = currentPage - 2 + i;
                      }
                      
                      return (
                        <button
                          key={pageNum}
                          onClick={() => setCurrentPage(pageNum)}
                          className={`relative inline-flex items-center px-4 py-2 border text-sm font-medium ${
                            currentPage === pageNum
                              ? 'z-10 bg-primary-50 dark:bg-primary-900 border-primary-500 text-primary-600 dark:text-primary-200'
                              : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700'
                          }`}
                        >
                          {pageNum}
                        </button>
                      );
                    })}
                    
                    <button
                      onClick={() => setCurrentPage(Math.min(totalPages, currentPage + 1))}
                      disabled={currentPage === totalPages}
                      className="relative inline-flex items-center px-2 py-2 rounded-r-md border border-gray-300 dark:border-gray-600 bg-white dark:bg-gray-800 text-sm font-medium text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-700 disabled:opacity-50 disabled:cursor-not-allowed"
                    >
                      <ChevronRightIcon className="h-5 w-5" />
                    </button>
                  </nav>
                </div>
              </div>
            </div>
          </div>
        )}
      </motion.div>
    </motion.div>
  );
};

export default Transactions;
