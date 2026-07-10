import React, { useEffect, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { HelpCircle, Shield, AlertTriangle, CheckCircle2, Terminal, Download as DownloadIcon } from 'lucide-react';
import MainLayout from '@/components/MainLayout';
import { Skeleton } from '@/components/ui/skeleton';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const FAQPage = () => {
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const t = setTimeout(() => setLoading(false), 550);
    return () => clearTimeout(t);
  }, []);

  const faqs = [
    {
      q: 'Why will it not run?',
      icon: <AlertTriangle className="w-5 h-5 text-amber-400" />,
      a: (
        <div className="space-y-3 text-slate-300">
          <p>Try these quick fixes in order:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Confirm your computer is running <b>Windows 10/11 64-bit</b>.</li>
            <li>Run <code className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">Scan_If_Hunted_Setup_v1.0.0.exe</code> and follow the setup wizard.</li>
            <li>After installation, launch Scan If Hunted from the Desktop shortcut or Start Menu.</li>
            <li>On Windows, if SmartScreen appears, click <b>More info</b>, then <b>Run anyway</b> only if you trust the source.</li>
            <li>If Windows blocks access to a folder, run as Administrator or choose a folder you have access to.</li>
          </ul>
        </div>
      )
    },
    {
      q: 'How to scan safely?',
      icon: <Shield className="w-5 h-5 text-cyan-400" />,
      a: (
        <div className="space-y-3 text-slate-300">
          <p>Safe scanning habits help avoid accidents and false alarms:</p>
          <ul className="list-disc pl-5 space-y-2">
            <li>Scan If Hunted is an <b>academic/prototype cybersecurity tool</b>, so treat results as project-supporting evidence rather than a commercial antivirus guarantee.</li>
            <li><b>Scan copies first</b> if you are unsure, especially on important system folders.</li>
            <li><b>Do not open detected files</b>; review the file path and source first.</li>
            <li>Suspicious files should only be handled in a safe, isolated lab environment.</li>
            <li><b>Quarantine</b> suspicious files before deleting, so you can restore if needed.</li>
            <li>Keep your OS and browser updated for better protection.</li>
            <li>If you are scanning downloads, prefer scanning your <b>Downloads</b> folder and external drives.</li>
          </ul>
        </div>
      )
    },
    {
      q: 'Download button does not start the download',
      icon: <DownloadIcon className="w-5 h-5 text-emerald-400" />,
      a: (
        <div className="space-y-3 text-slate-300">
          <ul className="list-disc pl-5 space-y-2">
            <li>Check if your browser blocked multiple downloads by looking for a small warning near the address bar.</li>
            <li>Try another browser such as Edge, Chrome, or Firefox.</li>
            <li>The installer file should be named <code className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">Scan_If_Hunted_Setup_v1.0.0.exe</code>.</li>
          </ul>
        </div>
      )
    },
    {
      q: 'How do I install it on Windows?',
      icon: <Terminal className="w-5 h-5 text-slate-200" />,
      a: (
        <div className="space-y-3 text-slate-300">
          <p>Use the Windows installer flow:</p>
          <ol className="list-decimal pl-5 space-y-2">
            <li>Download the Windows installer.</li>
            <li>Run <code className="px-2 py-0.5 rounded bg-slate-800 border border-slate-700">Scan_If_Hunted_Setup_v1.0.0.exe</code>.</li>
            <li>Follow the setup wizard.</li>
            <li>Launch Scan If Hunted from the Desktop shortcut or Start Menu.</li>
          </ol>
          <div className="mt-2 rounded-lg border border-cyan-500/25 bg-cyan-500/10 p-3 text-sm text-cyan-100">
            Supported platform: Windows 10/11 64-bit.
          </div>
        </div>
      )
    }
  ];

  return (
    <>
      <Helmet>
        <title>Help & FAQ - Scan If Hunted</title>
        <meta name="description" content="Help and FAQ for Scan If Hunted" />
      </Helmet>

      <MainLayout>
        <div className="space-y-8">
          <div className="text-center">
            <motion.div initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }}>
              <HelpCircle className="w-16 h-16 text-cyan-500 mx-auto mb-4" />
              <h1 className="text-4xl font-bold text-white mb-2">Help & FAQ</h1>
              <p className="text-slate-400 text-lg">Quick answers and safe usage tips</p>
            </motion.div>
          </div>

          <div className="premium-card bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-6">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-xl font-bold text-white">Need to download the app?</h2>
                <p className="text-slate-400">Go to the Download page and follow the Windows installer steps.</p>
              </div>
              <Link to="/download">
                <Button className="premium-button bg-cyan-600 hover:bg-cyan-700 text-white">Go to Download</Button>
              </Link>
            </div>
          </div>

          <div className="grid gap-4">
            {loading ? (
              <>
                <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-6">
                  <Skeleton className="h-6 w-56 mb-3" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-5/6" />
                </div>
                <div className="bg-slate-900/50 border border-slate-800 rounded-lg p-6">
                  <Skeleton className="h-6 w-44 mb-3" />
                  <Skeleton className="h-4 w-full mb-2" />
                  <Skeleton className="h-4 w-4/6" />
                </div>
              </>
            ) : (
              faqs.map((item, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: idx * 0.05 }}
                  className="premium-card bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-6"
                >
                  <div className="flex items-center gap-3 mb-3">
                    <div className="p-2 rounded-lg bg-slate-800/60 border border-slate-700">
                      {item.icon}
                    </div>
                    <h3 className="text-lg font-semibold text-white">{item.q}</h3>
                  </div>
                  {item.a}
                </motion.div>
              ))
            )}
          </div>

          <div className="text-center text-slate-400 text-sm">
            If you still face issues, check your browser downloads list and run the Windows installer again.
          </div>
        </div>
      </MainLayout>
    </>
  );
};

export default FAQPage;
