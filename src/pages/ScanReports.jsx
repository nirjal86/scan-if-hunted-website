import React, { useState, useEffect } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Search, Filter, Download, FileText, AlertCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/MainLayout';
import { useToast } from '@/components/ui/use-toast';

const ScanReports = () => {
  const { toast } = useToast();
  const [reports, setReports] = useState([]);
  const [filteredReports, setFilteredReports] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedFilter, setSelectedFilter] = useState('All');

  const filters = ['All', 'Critical', 'High', 'Medium', 'Low', 'Clean'];

  useEffect(() => {
    // Load reports from localStorage
    const savedScans = JSON.parse(localStorage.getItem('malware_scans') || '[]');
    setReports(savedScans);
    setFilteredReports(savedScans);
  }, []);

  useEffect(() => {
    let filtered = reports;

    // Apply threat level filter
    if (selectedFilter !== 'All') {
      filtered = filtered.filter(report => report.threatLevel === selectedFilter);
    }

    // Apply search filter
    if (searchTerm) {
      filtered = filtered.filter(report => 
        report.fileName.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    setFilteredReports(filtered);
  }, [searchTerm, selectedFilter, reports]);

  const getThreatColor = (level) => {
    switch (level) {
      case 'Critical': return 'text-red-500 bg-red-500/10 border-red-500/30';
      case 'High': return 'text-orange-500 bg-orange-500/10 border-orange-500/30';
      case 'Medium': return 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30';
      case 'Low': return 'text-blue-500 bg-blue-500/10 border-blue-500/30';
      case 'Clean': return 'text-green-500 bg-green-500/10 border-green-500/30';
      default: return 'text-slate-500 bg-slate-500/10 border-slate-500/30';
    }
  };

  const handleExport = () => {
    toast({
      title: 'ðŸš§ Feature Coming Soon',
      description: 'Export functionality will be available soon!',
    });
  };

  return (
    <>
      <Helmet>
        <title>Scan Reports - Scan If Hunted</title>
        <meta name="description" content="View and manage your malware scan reports" />
      </Helmet>

      <MainLayout>
        <div className="space-y-6">
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-4">
            <div>
              <h1 className="text-3xl font-bold text-white mb-2">Scan Reports</h1>
              <p className="text-slate-400">View and filter your scan history</p>
            </div>
            <Button onClick={handleExport} className="bg-cyan-500 hover:bg-cyan-600">
              <Download className="w-4 h-4 mr-2" />
              Export Reports
            </Button>
          </div>

          {/* Search and Filters */}
          <div className="bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-6">
            <div className="flex flex-col md:flex-row gap-4">
              {/* Search */}
              <div className="flex-1 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-slate-500" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search by file name..."
                  className="w-full pl-10 pr-4 py-3 bg-slate-800 border border-slate-700 rounded-lg text-white placeholder-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500 focus:border-transparent transition-all"
                />
              </div>

              {/* Filter Buttons */}
              <div className="flex flex-wrap gap-2">
                {filters.map((filter) => (
                  <Button
                    key={filter}
                    onClick={() => setSelectedFilter(filter)}
                    variant={selectedFilter === filter ? 'default' : 'outline'}
                    className={selectedFilter === filter 
                      ? 'bg-cyan-500 hover:bg-cyan-600' 
                      : 'border-slate-700 text-slate-300 hover:bg-slate-800'
                    }
                  >
                    {filter}
                  </Button>
                ))}
              </div>
            </div>
          </div>

          {/* Reports Table */}
          <div className="bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg overflow-hidden">
            {filteredReports.length === 0 ? (
              <div className="text-center py-16">
                <FileText className="w-16 h-16 text-slate-600 mx-auto mb-4" />
                <p className="text-slate-400 mb-2">No reports found</p>
                <p className="text-slate-500 text-sm">Try adjusting your filters or search term</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-slate-800/50">
                    <tr>
                      <th className="text-left py-4 px-6 text-slate-400 font-medium">File Name</th>
                      <th className="text-left py-4 px-6 text-slate-400 font-medium">Scan Date</th>
                      <th className="text-left py-4 px-6 text-slate-400 font-medium">Threats Found</th>
                      <th className="text-left py-4 px-6 text-slate-400 font-medium">File Size</th>
                      <th className="text-left py-4 px-6 text-slate-400 font-medium">Threat Level</th>
                      <th className="text-left py-4 px-6 text-slate-400 font-medium">Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {filteredReports.map((report, index) => (
                      <motion.tr
                        key={index}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: index * 0.05 }}
                        className="border-t border-slate-800 hover:bg-slate-800/30 transition-colors cursor-pointer"
                        onClick={() => toast({ title: 'ðŸš§ Feature Coming Soon', description: 'Detailed report view will be available soon!' })}
                      >
                        <td className="py-4 px-6">
                          <div className="flex items-center gap-2">
                            <FileText className="w-4 h-4 text-cyan-400" />
                            <span className="text-white font-medium">{report.fileName}</span>
                          </div>
                        </td>
                        <td className="py-4 px-6 text-slate-400">
                          {new Date(report.scanDate).toLocaleDateString()}
                        </td>
                        <td className="py-4 px-6 text-white">{report.threatsFound || 0}</td>
                        <td className="py-4 px-6 text-slate-400">{report.fileSize || 'N/A'}</td>
                        <td className="py-4 px-6">
                          <span className={`px-3 py-1 rounded-full text-sm font-medium border ${getThreatColor(report.threatLevel)}`}>
                            {report.threatLevel}
                          </span>
                        </td>
                        <td className="py-4 px-6">
                          <span className="text-slate-300">{report.status}</span>
                        </td>
                      </motion.tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>
        </div>
      </MainLayout>
    </>
  );
};

export default ScanReports;

