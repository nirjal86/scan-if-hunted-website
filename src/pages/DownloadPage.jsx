import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Download, Computer as Windows, CheckCircle, FolderOpen, HardDrive, MousePointerClick, Rocket, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { Skeleton } from '@/components/ui/skeleton';
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTrigger,
  AlertDialogCancel
} from '@/components/ui/alert-dialog';
import MainLayout from '@/components/MainLayout';
import { useToast } from '@/components/ui/use-toast';

const DownloadPage = () => {
  const { toast } = useToast();
  const [downloadProgress, setDownloadProgress] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [pageLoading, setPageLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setPageLoading(false), 650);
    return () => clearTimeout(t);
  }, []);


  const currentVersion = '1.0.0';
  const installerFileName = 'Scan_If_Hunted_Setup_v1.0.0.exe';
  const installerUrl = '/downloads/Scan_If_Hunted_Setup_v1.0.0.exe';

  const fadeUp = {
    hidden: { opacity: 0, y: 22 },
    visible: { opacity: 1, y: 0 }
  };

  const stagger = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.1
      }
    }
  };

  const systemRequirements = [
    { label: 'Platform', value: 'Windows 10/11 64-bit', icon: <Windows className="w-6 h-6" /> },
    { label: 'Disk space', value: 'Around 350 MB free disk space', icon: <HardDrive className="w-6 h-6" /> },
    { label: 'Runtime', value: 'No Python required', icon: <CheckCircle className="w-6 h-6" /> },
    { label: 'Memory', value: 'Recommended 4 GB RAM or higher', icon: <CheckCircle className="w-6 h-6" /> }
  ];

  const features = [
    'Windows installer for Scan If Hunted',
    'Academic/prototype malware detection system',
    'Desktop and Start Menu launch support',
    'No separate Python setup required'
  ];

  const changelog = [
    { version: '1.0.0', date: 'Jan 20, 2026', changes: ['Initial Windows installer release', 'Prepared for public website download'] }
  ];

  const installationSteps = [
    { icon: <Download className="w-5 h-5" />, title: 'Download the setup file' },
    { icon: <MousePointerClick className="w-5 h-5" />, title: 'Run the installer' },
    { icon: <FolderOpen className="w-5 h-5" />, title: 'Choose the installation location' },
    { icon: <Rocket className="w-5 h-5" />, title: 'Launch Scan If Hunted from Desktop or Start Menu' }
  ];

  const handleDownload = () => {
    setDownloading(true);
    setDownloadProgress(0);

    const a = document.createElement('a');
    a.href = installerUrl;
    a.download = installerFileName;
    document.body.appendChild(a);
    a.click();
    a.remove();

    const interval = setInterval(() => {
      setDownloadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setDownloading(false);
          toast({
            title: 'âœ… Download started',
            description: 'If it didn\'t start, check your browser downloads.',
          });
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  return (
    <>
      <Helmet>
        <title>Download - Scan If Hunted</title>
        <meta name="description" content="Download the Scan If Hunted Windows installer." />
      </Helmet>

      <MainLayout>
        <div className="relative space-y-8">
          <div className="cyber-grid pointer-events-none absolute inset-x-0 top-0 h-80 opacity-40" />
          {/* Header */}
          {pageLoading ? (
            <div className="text-center">
              <div className="flex flex-col items-center">
                <Skeleton className="h-16 w-16 rounded-full mb-4" />
                <Skeleton className="h-10 w-72 mb-3" />
                <Skeleton className="h-5 w-80" />
              </div>
            </div>
          ) : (
            <div className="text-center">
              <motion.div
                variants={stagger}
                initial="hidden"
                animate="visible"
                className="relative"
              >
                <motion.div variants={fadeUp} transition={{ duration: 0.45 }}>
                  <Shield className="w-16 h-16 text-cyan-500 mx-auto mb-4 float-slow" />
                </motion.div>
                <motion.h1 variants={fadeUp} transition={{ duration: 0.5 }} className="text-4xl font-bold text-white mb-2">
                  Download Scan If Hunted
                </motion.h1>
                <motion.p variants={fadeUp} transition={{ duration: 0.5 }} className="text-slate-400 text-lg">
                  Version {currentVersion} - Windows Installer
                </motion.p>
              </motion.div>
            </div>
          )}

          {/* Download Section */}
          {pageLoading ? (
            <div className="bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-8">
              <div className="text-center">
                <Skeleton className="h-8 w-64 mx-auto mb-3" />
                <Skeleton className="h-5 w-80 mx-auto mb-8" />
                <Skeleton className="h-24 w-full max-w-2xl mx-auto mb-6" />
                <Skeleton className="h-14 w-72 mx-auto" />
              </div>
            </div>
          ) : (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="premium-card relative overflow-hidden bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-8 text-center"
          >
            <div className="cyber-grid pointer-events-none absolute inset-0 opacity-25" />
            <div className="relative">
            <h2 className="text-2xl font-bold text-white mb-4">Windows Installer</h2>
            <p className="text-slate-400 mb-6">
              Download Scan If Hunted for Windows 10/11 64-bit.
            </p>
            
            
            <div className="mx-auto max-w-2xl grid gap-3 sm:grid-cols-3 text-left mb-6">
              <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
                <div className="text-xs text-slate-400">File</div>
                <div className="text-white font-semibold mt-1">{installerFileName}</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
                <div className="text-xs text-slate-400">Type</div>
                <div className="text-white font-semibold mt-1">Windows Installer</div>
              </div>
              <div className="rounded-lg border border-slate-800 bg-slate-950/40 p-4">
                <div className="text-xs text-slate-400">Publisher</div>
                <div className="text-white font-semibold mt-1">CyberShield Nepal</div>
              </div>
            </div>
{downloading ? (
              <div className="space-y-4">
                <div className="w-full bg-slate-800 rounded-full h-4 overflow-hidden border border-slate-700">
                  <motion.div
                    initial={{ width: 0 }}
                    animate={{ width: `${downloadProgress}%` }}
                    className="h-full bg-gradient-to-r from-cyan-500 to-blue-500"
                  />
                </div>
                <p className="text-slate-400">Downloading... {downloadProgress}%</p>
              </div>
            ) : (
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3">
              <Button 
                onClick={handleDownload}
                size="lg" 
                className="premium-button bg-cyan-500 hover:bg-cyan-600 text-white px-12 py-6 text-lg shadow-lg shadow-cyan-500/15"
              >
                <Download className="w-5 h-5 mr-2" />
                Download for Windows
              </Button>

              <AlertDialog>
                <AlertDialogTrigger asChild>
                  <Button size="lg" variant="outline" className="premium-button border-slate-700 text-slate-100 hover:bg-slate-800 px-10 py-6 text-lg">
                    How to Install
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent className="bg-slate-950 border border-slate-800 text-white">
                  <AlertDialogHeader>
                    <AlertDialogTitle>Install Scan If Hunted on Windows</AlertDialogTitle>
                    <AlertDialogDescription className="text-slate-300">
                      Follow these steps after downloading the setup file.
                    </AlertDialogDescription>
                  </AlertDialogHeader>

                  <div className="mt-2 space-y-3 text-slate-200">
                    {installationSteps.map((step, index) => (
                      <motion.div
                        key={step.title}
                        initial={{ opacity: 0, y: 8 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ delay: index * 0.06 }}
                        className="premium-card flex items-center gap-3 rounded-lg border border-slate-800 bg-slate-900/40 p-3"
                      >
                        <span className="inline-flex h-8 w-8 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                          {index + 1}
                        </span>
                        <span className="text-cyan-300">{step.icon}</span>
                        <span>{step.title}</span>
                      </motion.div>
                    ))}
                  </div>

                  <AlertDialogFooter>
                    <AlertDialogCancel className="border-slate-700 text-white hover:bg-slate-800">Close</AlertDialogCancel>
                    <Link to="/help">
                      <Button className="bg-cyan-600 hover:bg-cyan-700 text-white">Open FAQ</Button>
                    </Link>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
            )}

            <div className="mt-6 text-sm text-slate-500">
              <p>Platform: Windows 10/11 64-bit</p>
              <p>File size: about 94.7 MB</p>
            </div>
            </div>
          </motion.div>

                    )}
{pageLoading ? (
          <div className="space-y-6">
            <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-6">
              <Skeleton className="h-7 w-56 mb-4" />
              <div className="grid gap-4 sm:grid-cols-3">
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
                <Skeleton className="h-16" />
              </div>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-6">
              <Skeleton className="h-7 w-40 mb-4" />
              <div className="grid gap-3 sm:grid-cols-2">
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
                <Skeleton className="h-10" />
              </div>
            </div>
            <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-6">
              <Skeleton className="h-7 w-48 mb-4" />
              <Skeleton className="h-20 w-full" />
            </div>
          </div>
        ) : (
          <>
          {/* Installation Steps */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.45 }}
            className="premium-card bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-6"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Installation Steps</h2>
            <div className="grid md:grid-cols-4 gap-4">
              {installationSteps.map((step, index) => (
                <motion.div
                  key={step.title}
                  initial={{ opacity: 0, y: 14, scale: 0.98 }}
                  whileInView={{ opacity: 1, y: 0, scale: 1 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.08 }}
                  className="premium-card relative rounded-lg border border-slate-800 bg-slate-950/40 p-4"
                >
                  <div className="mb-4 flex items-center justify-between">
                    <span className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-cyan-500/30 bg-cyan-500/10 text-cyan-300">
                      {index + 1}
                    </span>
                    <span className="text-cyan-300">{step.icon}</span>
                  </div>
                  <p className="text-sm font-medium text-slate-100">{step.title}</p>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* System Requirements */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.2 }}
            className="premium-card bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-6"
          >
            <h2 className="text-2xl font-bold text-white mb-6">System Requirements</h2>
            <div className="grid md:grid-cols-2 gap-6">
              {systemRequirements.map((req, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 12 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                  className="premium-card flex items-start gap-4 p-4 bg-slate-800/30 rounded-lg border border-slate-800/70"
                >
                  <div className="text-cyan-400">{req.icon}</div>
                  <div>
                    <h3 className="text-white font-semibold mb-1">{req.label}</h3>
                    <p className="text-slate-400 text-sm">{req.value}</p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.25 }}
            className="bg-amber-500/10 border border-amber-500/30 rounded-lg p-6"
          >
            <h2 className="text-xl font-bold text-amber-100 mb-3">Safety Disclaimer</h2>
            <p className="text-amber-50/90 leading-relaxed">
              Scan If Hunted is an academic/prototype malware detection system. Do not test real malware on a normal personal computer. Suspicious files should be handled only in a safe, isolated environment.
            </p>
          </motion.div>
          {/* Features */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.3 }}
            className="premium-card bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-6"
          >
            <h2 className="text-2xl font-bold text-white mb-6">What's Included</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.06 }}
                  className="flex items-center gap-3"
                >
                  <CheckCircle className="w-5 h-5 text-green-400" />
                  <span className="text-slate-300">{feature}</span>
                </motion.div>
              ))}
            </div>
          </motion.div>

          {/* Changelog */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ delay: 0.4 }}
            className="premium-card bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-6"
          >
            <h2 className="text-2xl font-bold text-white mb-6">Version History</h2>
            <div className="space-y-6">
              {changelog.map((version, index) => (
                <div key={index} className="border-l-2 border-cyan-500 pl-4">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="text-white font-semibold">Version {version.version}</span>
                    <span className="text-slate-500 text-sm">- {version.date}</span>
                  </div>
                  <ul className="list-disc list-inside space-y-1 text-slate-400">
                    {version.changes.map((change, idx) => (
                      <li key={idx}>{change}</li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          </motion.div>
        
          </>
        )}</div>
      </MainLayout>
    </>
  );
};

export default DownloadPage;

