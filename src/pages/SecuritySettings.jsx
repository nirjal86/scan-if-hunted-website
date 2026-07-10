import React, { useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Shield, Smartphone, Clock, LogOut, QrCode } from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/MainLayout';
import { useToast } from '@/components/ui/use-toast';

const SecuritySettings = () => {
  const { toast } = useToast();
  const [twoFactorEnabled, setTwoFactorEnabled] = useState(false);

  const loginHistory = [
    { device: 'Windows PC - Chrome', location: 'New York, US', date: '2026-01-25 14:30', status: 'Current' },
    { device: 'iPhone 15 - Safari', location: 'New York, US', date: '2026-01-24 09:15', status: 'Active' },
    { device: 'MacBook Pro - Firefox', location: 'Boston, US', date: '2026-01-22 18:45', status: 'Expired' }
  ];

  const handleToggle2FA = () => {
    if (!twoFactorEnabled) {
      toast({
        title: 'ðŸš§ Feature Coming Soon',
        description: 'Two-factor authentication setup will be available soon!',
      });
    } else {
      setTwoFactorEnabled(false);
      toast({
        title: 'Success',
        description: 'Two-factor authentication disabled',
      });
    }
  };

  const handleSignOutAll = () => {
    toast({
      title: 'ðŸš§ Feature Coming Soon',
      description: 'Sign out all devices functionality will be available soon!',
    });
  };

  return (
    <>
      <Helmet>
        <title>Security Settings - Scan If Hunted</title>
        <meta name="description" content="Manage your security settings and authentication methods" />
      </Helmet>

      <MainLayout>
        <div className="space-y-8">
          <div>
            <h1 className="text-3xl font-bold text-white mb-2">Security Settings</h1>
            <p className="text-slate-400">Protect your account with advanced security features</p>
          </div>

          {/* Two-Factor Authentication */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-6"
          >
            <div className="flex items-start justify-between mb-6">
              <div>
                <h2 className="text-xl font-bold text-white mb-2 flex items-center gap-2">
                  <Smartphone className="w-5 h-5 text-cyan-400" />
                  Two-Factor Authentication
                </h2>
                <p className="text-slate-400">
                  Add an extra layer of security to your account
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input 
                  type="checkbox" 
                  checked={twoFactorEnabled}
                  onChange={handleToggle2FA}
                  className="sr-only peer"
                />
                <div className="w-11 h-6 bg-slate-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-cyan-800 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-cyan-500"></div>
              </label>
            </div>

            {twoFactorEnabled && (
              <div className="bg-slate-800/50 rounded-lg p-6 border border-slate-700">
                <div className="flex items-center justify-center mb-4">
                  <div className="bg-white p-4 rounded-lg">
                    <QrCode className="w-32 h-32 text-slate-900" />
                  </div>
                </div>
                <p className="text-center text-slate-400 text-sm">
                  Scan this QR code with your authenticator app
                </p>
              </div>
            )}
          </motion.div>

          {/* Login Activity */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-6"
          >
            <div className="flex items-center justify-between mb-6">
              <h2 className="text-xl font-bold text-white flex items-center gap-2">
                <Clock className="w-5 h-5 text-cyan-400" />
                Login Activity
              </h2>
              <Button 
                onClick={handleSignOutAll}
                variant="outline" 
                className="border-red-500 text-red-400 hover:bg-red-500/10"
              >
                <LogOut className="w-4 h-4 mr-2" />
                Sign Out All Devices
              </Button>
            </div>

            <div className="space-y-4">
              {loginHistory.map((session, index) => (
                <div
                  key={index}
                  className="bg-slate-800/50 rounded-lg p-4 border border-slate-700 hover:border-slate-600 transition-colors"
                >
                  <div className="flex items-start justify-between">
                    <div>
                      <p className="text-white font-medium mb-1">{session.device}</p>
                      <p className="text-slate-400 text-sm mb-1">{session.location}</p>
                      <p className="text-slate-500 text-xs">{session.date}</p>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium ${
                      session.status === 'Current' 
                        ? 'bg-cyan-500/10 text-cyan-400 border border-cyan-500/30'
                        : session.status === 'Active'
                        ? 'bg-green-500/10 text-green-400 border border-green-500/30'
                        : 'bg-slate-700 text-slate-400'
                    }`}>
                      {session.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Security Recommendations */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-slate-900/50 backdrop-blur-lg border border-slate-800 rounded-lg p-6"
          >
            <h2 className="text-xl font-bold text-white mb-4 flex items-center gap-2">
              <Shield className="w-5 h-5 text-cyan-400" />
              Security Recommendations
            </h2>
            
            <div className="space-y-3">
              <div className="flex items-start gap-3 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-white font-medium mb-1">Strong Password</p>
                  <p className="text-slate-400 text-sm">Your password meets security requirements</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-yellow-500/10 border border-yellow-500/30 rounded-lg">
                <div className="w-2 h-2 bg-yellow-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-white font-medium mb-1">Enable Two-Factor Authentication</p>
                  <p className="text-slate-400 text-sm">Add an extra layer of security to your account</p>
                </div>
              </div>
              
              <div className="flex items-start gap-3 p-3 bg-green-500/10 border border-green-500/30 rounded-lg">
                <div className="w-2 h-2 bg-green-500 rounded-full mt-2"></div>
                <div>
                  <p className="text-white font-medium mb-1">Email Verified</p>
                  <p className="text-slate-400 text-sm">Your email address has been verified</p>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </MainLayout>
    </>
  );
};

export default SecuritySettings;

