import React from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Shield, Search, FileCheck, Lock, TrendingUp, Users, Award } from 'lucide-react';
import { Button } from '@/components/ui/button';

const HomePage = () => {
  const fadeUp = {
    hidden: { opacity: 0, y: 24 },
    visible: { opacity: 1, y: 0 }
  };

  const stagger = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.12
      }
    }
  };

  const features = [
    {
      icon: <Search className="w-8 h-8" />,
      title: 'Prototype Threat Detection',
      description: 'Academic malware detection workflow for scanning, review, and project reporting'
    },
    {
      icon: <FileCheck className="w-8 h-8" />,
      title: 'Report Import',
      description: 'Import Scan If Hunted JSON reports and review results in a clear dashboard'
    },
    {
      icon: <Lock className="w-8 h-8" />,
      title: 'Supabase Auth',
      description: 'Account access is handled with Supabase Auth rather than custom password storage'
    },
    {
      icon: <TrendingUp className="w-8 h-8" />,
      title: 'Windows Installer',
      description: 'Download the Scan If Hunted Windows 10/11 64-bit installer directly from the site'
    }
  ];

  const faqs = [
    {
      question: 'How does the malware detection work?',
      answer: 'Scan If Hunted is an academic prototype that supports malware detection and report review workflows for cybersecurity project use.'
    },
    {
      question: 'Is my data secure?',
      answer: 'Authentication is handled by Supabase, and imported reports are processed in the browser for the dashboard experience.'
    },
    {
      question: 'What file types can I scan?',
      answer: 'The website supports Scan If Hunted JSON reports plus PDF, DOCX, TXT, and JSON document imports for local summaries.'
    },
    {
      question: 'How long does a scan take?',
      answer: 'Scan time depends on the Windows app and the selected files or folders. Use isolated lab environments for suspicious samples.'
    }
  ];

  return (
    <>
      <Helmet>
        <title>Scan If Hunted | CyberShield Nepal</title>
        <meta name="description" content="Download Scan If Hunted, an academic Windows cybersecurity prototype by CyberShield Nepal for malware scan reporting and safe analysis workflows." />
      </Helmet>

      <div className="min-h-screen bg-slate-950 text-white">
        {/* Navigation */}
        <nav className="fixed top-0 left-0 right-0 z-50 bg-slate-950/80 backdrop-blur-lg border-b border-slate-800">
          <div className="container mx-auto px-4 py-4">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Shield className="w-8 h-8 text-cyan-500 float-slow" />
                <span className="text-xl font-bold">Scan If Hunted</span>
              </div>
              <div className="flex items-center gap-4">
                <Link to="/login">
                  <Button variant="ghost" className="premium-button text-white hover:text-cyan-400 transition-colors">
                    Login
                  </Button>
                </Link>
                <Link to="/signup">
                  <Button className="premium-button bg-cyan-500 hover:bg-cyan-600 text-white">
                    Create Account
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </nav>

        {/* Hero Section */}
        <section className="relative pt-32 pb-20 overflow-hidden">
          <div className="cyber-grid absolute inset-0 z-0 opacity-70" />
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1669054626218-f0b57b8ec632" 
              alt="Cybersecurity"
              className="w-full h-full object-cover opacity-20"
            />
            <div className="absolute inset-0 bg-gradient-to-b from-slate-950/50 via-slate-950/80 to-slate-950"></div>
          </div>

          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              variants={stagger}
              initial="hidden"
              animate="visible"
              className="text-center max-w-4xl mx-auto"
            >
              <motion.h1
                variants={fadeUp}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                className="text-5xl md:text-7xl font-bold mb-6 bg-gradient-to-r from-cyan-300 via-blue-400 to-emerald-300 bg-clip-text text-transparent"
              >
                Scan If Hunted
              </motion.h1>
              <motion.p
                variants={fadeUp}
                transition={{ duration: 0.65, ease: 'easeOut' }}
                className="text-xl md:text-2xl text-slate-300 mb-8"
              >
                A Windows cybersecurity prototype for malware scan reporting, safe analysis workflows, and academic project demonstration.
              </motion.p>
              <motion.div variants={fadeUp} className="flex flex-col sm:flex-row gap-4 justify-center">
                <Link to="/signup">
                  <Button size="lg" className="premium-button bg-cyan-500 hover:bg-cyan-600 text-white text-lg px-8 py-6">
                    Create Account
                  </Button>
                </Link>
                <Link to="/login">
                  <Button size="lg" variant="outline" className="premium-button border-cyan-500 text-cyan-400 hover:bg-cyan-500/10 text-lg px-8 py-6">
                    Login
                  </Button>
                </Link>
              </motion.div>
            </motion.div>
          </div>
        </section>

        {/* Features Section */}
        <section className="py-20 bg-slate-900/50">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-bold mb-4">Why Choose Scan If Hunted?</h2>
              <p className="text-slate-400 text-lg">Built for CyberShield Nepal project workflows</p>
            </motion.div>

            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {features.map((feature, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.02 }}
                  className="premium-card bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg border border-slate-700"
                >
                  <div className="text-cyan-400 mb-4">{feature.icon}</div>
                  <h3 className="text-xl font-semibold mb-2">{feature.title}</h3>
                  <p className="text-slate-400">{feature.description}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* Security Badges */}
        <motion.section
          initial={{ opacity: 0, y: 18 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.25 }}
          transition={{ duration: 0.5 }}
          className="py-20"
        >
          <div className="container mx-auto px-4">
            <div className="flex flex-wrap justify-center items-center gap-12 opacity-70">
              <div className="flex items-center gap-2">
                <Award className="w-8 h-8 text-cyan-400" />
                <span className="text-lg">Academic Prototype</span>
              </div>
              <div className="flex items-center gap-2">
                <Shield className="w-8 h-8 text-cyan-400" />
                <span className="text-lg">Windows 10/11</span>
              </div>
              <div className="flex items-center gap-2">
                <Lock className="w-8 h-8 text-cyan-400" />
                <span className="text-lg">Supabase Auth</span>
              </div>
              <div className="flex items-center gap-2">
                <Users className="w-8 h-8 text-cyan-400" />
                <span className="text-lg">Report Dashboard</span>
              </div>
            </div>
          </div>
        </motion.section>

        {/* FAQ Section */}
        <section className="py-20 bg-slate-900/50">
          <div className="container mx-auto px-4">
            <motion.div
              initial={{ opacity: 0 }}
              whileInView={{ opacity: 1 }}
              viewport={{ once: true }}
              className="text-center mb-16"
            >
              <h2 className="text-4xl font-bold mb-4">Frequently Asked Questions</h2>
            </motion.div>

            <div className="max-w-3xl mx-auto space-y-6">
              {faqs.map((faq, index) => (
                <motion.div
                  key={index}
                  initial={{ opacity: 0, x: -20 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ y: -3 }}
                  className="premium-card bg-slate-800/50 backdrop-blur-sm p-6 rounded-lg border border-slate-700"
                >
                  <h3 className="text-xl font-semibold mb-2 text-cyan-400">{faq.question}</h3>
                  <p className="text-slate-300">{faq.answer}</p>
                </motion.div>
              ))}
            </div>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20 relative overflow-hidden">
          <div className="absolute inset-0 z-0">
            <img 
              src="https://images.unsplash.com/photo-1694190614093-fd6d69af6327" 
              alt="Security"
              className="w-full h-full object-cover opacity-10"
            />
          </div>
          <div className="container mx-auto px-4 relative z-10">
            <motion.div
              initial={{ opacity: 0, scale: 0.9 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              className="text-center max-w-2xl mx-auto"
            >
              <h2 className="text-4xl font-bold mb-6">Ready to Try Scan If Hunted?</h2>
              <p className="text-xl text-slate-300 mb-8">
                Create an account to access the dashboard, download the Windows installer, and review scan reports.
              </p>
              <Link to="/signup">
                <Button size="lg" className="premium-button bg-cyan-500 hover:bg-cyan-600 text-white text-lg px-12 py-6">
                  Get Started Now
                </Button>
              </Link>
            </motion.div>
          </div>
        </section>

        {/* Footer */}
        <footer className="bg-slate-950 border-t border-slate-800 py-12">
          <div className="container mx-auto px-4">
            <div className="grid md:grid-cols-4 gap-8">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-6 h-6 text-cyan-500" />
                  <span className="font-bold text-lg">Scan If Hunted</span>
                </div>
                <p className="text-slate-400">Academic Windows cybersecurity prototype by CyberShield Nepal</p>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Product</h3>
                <ul className="space-y-2 text-slate-400">
                  <li><Link to="/download" className="hover:text-cyan-400 transition-colors">Download</Link></li>
                  <li><Link to="/help" className="hover:text-cyan-400 transition-colors">Help</Link></li>
                  <li><Link to="/reports" className="hover:text-cyan-400 transition-colors">Reports</Link></li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Company</h3>
                <ul className="space-y-2 text-slate-400">
                  <li><span className="text-slate-400">CyberShield Nepal</span></li>
                  <li><span className="text-slate-400">Academic project</span></li>
                  <li><span className="text-slate-400">Windows prototype</span></li>
                </ul>
              </div>
              <div>
                <h3 className="font-semibold mb-4">Legal</h3>
                <ul className="space-y-2 text-slate-400">
                  <li><span className="text-slate-400">Use in safe lab environments</span></li>
                  <li><span className="text-slate-400">No service-role keys in frontend</span></li>
                  <li><span className="text-slate-400">Prototype safety guidance included</span></li>
                </ul>
              </div>
            </div>
            <div className="border-t border-slate-800 mt-8 pt-8 text-center text-slate-400">
              <p>&copy; 2026 CyberShield Nepal. Scan If Hunted academic prototype.</p>
            </div>
          </div>
        </footer>
      </div>
    </>
  );
};

export default HomePage;

