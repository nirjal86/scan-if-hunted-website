import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Helmet } from 'react-helmet';
import { motion } from 'framer-motion';
import {
  Shield,
  Download,
  FileUp,
  Terminal,
  CheckCircle,
  AlertTriangle,
  FolderSearch,
  Sparkles,
  Bot,
  FileText,
  Trash2,
  Search,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import MainLayout from '@/components/MainLayout';
import { useToast } from '@/components/ui/use-toast';

// PDF + DOCX text extraction (browser-side)
import { getDocument, GlobalWorkerOptions } from 'pdfjs-dist/legacy/build/pdf';
import pdfWorkerSrc from 'pdfjs-dist/legacy/build/pdf.worker.min?url';
import * as mammoth from 'mammoth/mammoth.browser';

GlobalWorkerOptions.workerSrc = pdfWorkerSrc;

const STORAGE_KEY = 'malware_scans';

/**
 * ---------------------------
 *  Scan report import (JSON)
 * ---------------------------
 * Robust converter for "Scan If Hunted" exported JSON reports.
 * If the file doesn't look like a scan report, return [] so it can be handled as a normal document.
 */
function convertScanIfHuntedJsonToSiteScans(reportJson) {
  if (!reportJson || typeof reportJson !== 'object') return [];

  // Heuristic: must contain at least some of these keys
  const looksLikeScanReport =
    'scanned_directory' in reportJson ||
    'detections' in reportJson ||
    'detections_count' in reportJson ||
    'files_scanned' in reportJson;

  if (!looksLikeScanReport) return [];

  const startedAtUnix = reportJson.started_at_unix ?? reportJson.started_at_unix_seconds ?? null;

  const scanDate = startedAtUnix
    ? new Date(Number(startedAtUnix) * 1000).toISOString()
    : new Date().toISOString();

  const detectionsRaw = reportJson.detections;
  const detections = Array.isArray(detectionsRaw) ? detectionsRaw : [];

  const detectionsCount =
    typeof reportJson.detections_count === 'number'
      ? reportJson.detections_count
      : detections.length;

  const normalizeThreat = (risk) => {
    const r = String(risk || '').toLowerCase();
    if (r === 'critical') return 'Critical';
    if (r === 'high') return 'High';
    if (r === 'medium') return 'Medium';
    if (r === 'low') return 'Low';
    return detectionsCount > 0 ? 'Medium' : 'Clean';
  };

  // If no detections, create a single "clean scan" entry
  if (detections.length === 0) {
    return [
      {
        fileName: reportJson.scanned_directory || 'Scan (directory)',
        scanDate,
        threatLevel: 'Clean',
        status: reportJson.cancelled ? 'Cancelled' : 'Completed',
        source: 'Scan If Hunted',
        details: {
          scannedDirectory: reportJson.scanned_directory,
          totalFilesFound: reportJson.total_files_found,
          filesScanned: reportJson.files_scanned,
          filesSkipped: reportJson.files_skipped,
          readErrors: reportJson.read_errors,
          durationSeconds: reportJson.duration_seconds,
          engineNote: reportJson.engine_note,
          cancelled: reportJson.cancelled,
        },
      },
    ];
  }

  // Detection-based entries
  return detections.map((d) => ({
    fileName: d.file_name || d.path || 'Detected item',
    scanDate,
    threatLevel: normalizeThreat(d.risk),
    status: 'Detected',
    source: 'Scan If Hunted',
    details: {
      path: d.path,
      risk: d.risk,
      matchedSignatures: d.matched_signatures || [],
      potentialEffects: d.potential_effects || [],
      recommendations: d.recommendations || [],
      scannedDirectory: reportJson.scanned_directory,
      durationSeconds: reportJson.duration_seconds,
    },
  }));
}

/**
 * ---------------------------
 *  Document text extraction
 * ---------------------------
 */
async function extractTextFromPdf(file) {
  const ab = await file.arrayBuffer();
  const pdf = await getDocument({ data: ab }).promise;
  const pageTexts = [];

  for (let i = 1; i <= pdf.numPages; i += 1) {
    const page = await pdf.getPage(i);
    const content = await page.getTextContent();
    const strings = content.items
      .map((it) => ('str' in it ? it.str : ''))
      .filter(Boolean);

    // Keep page separation for better summaries/snippets
    pageTexts.push(strings.join(' '));
  }

  return pageTexts.join('\n\n');
}

async function extractTextFromDocx(file) {
  const ab = await file.arrayBuffer();
  const result = await mammoth.extractRawText({ arrayBuffer: ab });
  return result?.value || '';
}

async function extractTextFromTxt(file) {
  return await file.text();
}

async function extractTextFromJson(file) {
  // If it's not a scan report, we can still read it as text for summarization.
  const text = await file.text();
  try {
    const obj = JSON.parse(text);
    return JSON.stringify(obj, null, 2);
  } catch {
    return text;
  }
}

/**
 * ---------------------------
 *  Simple local "AI" assistant
 * ---------------------------
 * No external APIs required. This is designed for reliability:
 * - Extractive summary (top sentences)
 * - "Ask" returns most relevant sentences/snippets
 */
const STOPWORDS = new Set([
  'the','a','an','and','or','but','if','then','else','when','while','to','of','in','on','for','from','by','with','as','is','are','was','were',
  'be','been','being','it','this','that','these','those','at','into','over','under','about','between','after','before','during','within','without',
  'can','could','may','might','will','would','should','do','does','did','done','have','has','had','having','i','you','he','she','they','we','them',
  'our','your','their','my','me','him','her','its','not','no','yes','very','more','most','much','many','some','any','all','each','other'
]);

function splitIntoSentences(text) {
  // Lightweight sentence splitter that works decently for reports/logs.
  const cleaned = String(text || '').replace(/\s+/g, ' ').trim();
  if (!cleaned) return [];
  return cleaned
    .split(/(?<=[.!?])\s+|(?:\n{2,})/g)
    .map((s) => s.trim())
    .filter((s) => s.length >= 20);
}

function tokenize(text) {
  return String(text || '')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .split(/\s+/g)
    .filter(Boolean)
    .filter((w) => w.length >= 3 && !STOPWORDS.has(w));
}

function buildWordFreq(text) {
  const freq = new Map();
  for (const w of tokenize(text)) {
    freq.set(w, (freq.get(w) || 0) + 1);
  }
  return freq;
}

function scoreSentence(sentence, freq) {
  const words = tokenize(sentence);
  if (words.length === 0) return 0;
  let score = 0;
  for (const w of words) score += freq.get(w) || 0;
  // Slight preference for medium-length sentences
  const lenPenalty = Math.abs(words.length - 18) * 0.4;
  return score - lenPenalty;
}

function summarizeText(text, maxSentences = 5) {
  const sentences = splitIntoSentences(text);
  if (sentences.length === 0) return 'No readable text found in the uploaded file.';

  const freq = buildWordFreq(text);
  const ranked = sentences
    .map((s, idx) => ({ s, idx, score: scoreSentence(s, freq) }))
    .sort((a, b) => b.score - a.score)
    .slice(0, Math.min(maxSentences, sentences.length))
    .sort((a, b) => a.idx - b.idx)
    .map((x) => x.s);

  return ranked.join(' ');
}

function findRelevantSnippets(text, query, maxSnippets = 4) {
  const qTokens = new Set(tokenize(query));
  if (qTokens.size === 0) return [];

  const sentences = splitIntoSentences(text);
  const scored = sentences
    .map((s) => {
      const sTokens = tokenize(s);
      let overlap = 0;
      for (const t of sTokens) if (qTokens.has(t)) overlap += 1;
      return { s, overlap };
    })
    .filter((x) => x.overlap > 0)
    .sort((a, b) => b.overlap - a.overlap)
    .slice(0, maxSnippets)
    .map((x) => x.s);

  return scored;
}

const Dashboard = () => {
  const { toast } = useToast();
  const fadeUp = {
    hidden: { opacity: 0, y: 18 },
    visible: { opacity: 1, y: 0 }
  };

  const stagger = {
    hidden: {},
    visible: {
      transition: {
        staggerChildren: 0.08
      }
    }
  };

  /**
   * Animated intro (typewriter)
   */
  const introLines = useMemo(
    () => [
      'Protect your files before they become threats.',
      'Scan smart. Understand risk. Act fast.',
      'Import reports and get instant summaries â€” locally.',
    ],
    []
  );

  const [activeLine, setActiveLine] = useState(0);
  const [typed, setTyped] = useState('');
  const typingTimer = useRef(null);

  /**
   * Existing scan data (kept compatible)
   */
  const [recentScans, setRecentScans] = useState([]);

  useEffect(() => {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    setRecentScans(saved.slice(0, 8));
  }, []);

  useEffect(() => {
    const full = introLines[activeLine] || '';
    let i = 0;

    if (typingTimer.current) clearInterval(typingTimer.current);

    setTyped('');
    typingTimer.current = setInterval(() => {
      i += 1;
      setTyped(full.slice(0, i));
      if (i >= full.length) {
        clearInterval(typingTimer.current);
        setTimeout(() => setActiveLine((p) => (p + 1) % introLines.length), 1200);
      }
    }, 22);

    return () => {
      if (typingTimer.current) clearInterval(typingTimer.current);
    };
  }, [activeLine, introLines]);

  /**
   * File import + AI assistant state
   */
  const [docName, setDocName] = useState('');
  const [docType, setDocType] = useState('');
  const [docText, setDocText] = useState('');
  const [docSummary, setDocSummary] = useState('');
  const [question, setQuestion] = useState('');
  const [answers, setAnswers] = useState([]);
  const [isProcessing, setIsProcessing] = useState(false);

  const handleDownloadInstaller = () => {
    window.open('/downloads/Scan_If_Hunted_Setup_v1.0.0.exe', '_blank', 'noopener,noreferrer');
  };

  const resetAssistant = () => {
    setDocName('');
    setDocType('');
    setDocText('');
    setDocSummary('');
    setQuestion('');
    setAnswers([]);
  };

  const getThreatPill = (level) => {
    const l = String(level || '').toLowerCase();
    if (l === 'critical') return 'bg-red-500/15 text-red-300 border-red-500/30';
    if (l === 'high') return 'bg-orange-500/15 text-orange-300 border-orange-500/30';
    if (l === 'medium') return 'bg-yellow-500/15 text-yellow-300 border-yellow-500/30';
    if (l === 'low') return 'bg-blue-500/15 text-blue-300 border-blue-500/30';
    if (l === 'clean') return 'bg-green-500/15 text-green-300 border-green-500/30';
    return 'bg-slate-500/15 text-slate-200 border-slate-500/30';
  };

  const importScanReportJson = async (file) => {
    const text = await file.text();
    const reportJson = JSON.parse(text);
    const newScans = convertScanIfHuntedJsonToSiteScans(reportJson);

    if (newScans.length === 0) {
      return false; // not a scan report
    }

    const existing = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');
    const merged = [...newScans, ...existing].slice(0, 200);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(merged));
    setRecentScans(merged.slice(0, 8));

    toast({
      title: 'Scan report imported',
      description: `Imported ${newScans.length} record(s) into Recent Results.`,
    });

    return true;
  };

  const importAsDocumentForAssistant = async (file) => {
    setIsProcessing(true);
    setAnswers([]);
    setQuestion('');

    try {
      const ext = file.name.split('.').pop()?.toLowerCase() || '';
      const typeGuess =
        ext === 'pdf' ? 'PDF' : ext === 'docx' ? 'DOCX' : ext === 'txt' ? 'TXT' : ext === 'json' ? 'JSON' : 'File';

      let text = '';
      if (ext === 'pdf') text = await extractTextFromPdf(file);
      else if (ext === 'docx') text = await extractTextFromDocx(file);
      else if (ext === 'txt') text = await extractTextFromTxt(file);
      else if (ext === 'json') text = await extractTextFromJson(file);
      else throw new Error('Unsupported file type');

      const trimmed = String(text || '').trim();

      setDocName(file.name);
      setDocType(typeGuess);
      setDocText(trimmed);

      const summary = summarizeText(trimmed, 5);
      setDocSummary(summary);

      toast({
        title: 'Document loaded',
        description: 'Text extracted successfully. Summary is ready.',
      });
    } catch (e) {
      toast({
        title: 'Could not process this file',
        description: 'Please upload a valid PDF, DOCX, TXT, or JSON file.',
      });
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpload = async (file) => {
    if (!file) return;

    // Safety + performance guardrails (front-end only)
    const MAX_MB = 15;
    if (file.size > MAX_MB * 1024 * 1024) {
      toast({
        title: 'File too large',
        description: `Please upload files under ${MAX_MB}MB for smooth processing.`,
      });
      return;
    }

    const ext = file.name.split('.').pop()?.toLowerCase();
    const allowed = ['json', 'pdf', 'docx', 'txt'];
    if (!ext || !allowed.includes(ext)) {
      toast({
        title: 'Unsupported file',
        description: 'Supported: JSON, PDF, DOCX, TXT.',
      });
      return;
    }

    setIsProcessing(true);

    try {
      // Special case: JSON might be a scan report OR a generic document
      if (ext === 'json') {
        try {
          const ok = await importScanReportJson(file);
          if (ok) {
            setIsProcessing(false);
            return;
          }
        } catch {
          // If JSON parsing fails, treat it as a text document (handled below)
        }
      }

      // Otherwise: document import for AI assistant
      await importAsDocumentForAssistant(file);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleAsk = () => {
    const q = question.trim();
    if (!q) {
      toast({ title: 'Type a question', description: 'Ask something about the imported document.' });
      return;
    }
    if (!docText) {
      toast({ title: 'No document loaded', description: 'Import a PDF/DOCX/TXT/JSON first.' });
      return;
    }

    const snippets = findRelevantSnippets(docText, q, 4);
    if (snippets.length === 0) {
      setAnswers((prev) => [
        ...prev,
        { q, a: 'I could not find matching text for that question in this document. Try different keywords.' },
      ]);
      return;
    }

    setAnswers((prev) => [
      ...prev,
      {
        q,
        a: snippets.map((s, i) => `${i + 1}. ${s}`).join('\n'),
      },
    ]);
  };

  return (
    <>
      <Helmet>
        <title>Dashboard - Scan If Hunted</title>
        <meta
          name="description"
          content="Animated dashboard intro, scan report import, multi-format document import, and local AI assistant summarization."
        />
      </Helmet>

      <MainLayout>
        <div className="relative space-y-10">
          <div className="cyber-grid pointer-events-none absolute inset-x-0 top-0 h-96 opacity-30" />
          {/* HERO / INTRO (animated) */}
          <motion.section
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="premium-card relative overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/45 backdrop-blur-lg"
          >
            <div className="absolute inset-0 pointer-events-none">
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.8 }}
                className="absolute -top-24 -right-24 h-72 w-72 rounded-full bg-cyan-500/10 blur-3xl"
              />
              <motion.div
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ duration: 0.9, delay: 0.15 }}
                className="absolute -bottom-24 -left-24 h-72 w-72 rounded-full bg-purple-500/10 blur-3xl"
              />
            </div>

            <div className="relative p-6 md:p-10">
              <div className="flex items-start justify-between gap-6 flex-col lg:flex-row">
                <motion.div
                  variants={stagger}
                  initial="hidden"
                  animate="visible"
                  className="max-w-2xl"
                >
                  <motion.div variants={fadeUp} className="inline-flex items-center gap-2 rounded-full border border-slate-800 bg-slate-950/40 px-3 py-1 text-slate-200">
                    <Sparkles className="w-4 h-4" />
                    <span className="text-sm">Welcome to Scan If Hunted</span>
                  </motion.div>

                  <motion.h1 variants={fadeUp} className="mt-4 text-3xl md:text-4xl font-bold text-white leading-tight">
                    Your security dashboard â€” built for clarity and speed.
                  </motion.h1>

                  <motion.p variants={fadeUp} className="mt-3 text-slate-300 text-base md:text-lg min-h-[28px]">
                    <span className="text-cyan-300">{typed}</span>
                    <span className="inline-block w-2 ml-1 animate-pulse text-slate-400">|</span>
                  </motion.p>

                  <motion.div variants={fadeUp} className="mt-6 flex flex-col sm:flex-row gap-3">
                    <Button onClick={handleDownloadInstaller} className="premium-button bg-cyan-500 hover:bg-cyan-600 text-white shadow-lg shadow-cyan-500/15">
                      <Download className="w-5 h-5 mr-2" />
                      Download Scan If Hunted for Windows
                    </Button>

                    <label className="inline-flex">
                      <input
                        type="file"
                        accept=".json,.pdf,.docx,.txt,application/json,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain"
                        className="hidden"
                        onChange={(e) => handleUpload(e.target.files?.[0])}
                      />
                      <span className="premium-button inline-flex cursor-pointer items-center justify-center rounded-md border border-slate-700 bg-slate-950/30 px-4 py-2 text-slate-200 hover:bg-slate-800/40 transition">
                        <FileUp className="w-5 h-5 mr-2" />
                        Import (JSON/PDF/DOCX/TXT)
                      </span>
                    </label>
                  </motion.div>

                  <motion.div variants={stagger} className="mt-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <motion.div variants={fadeUp} className="premium-card rounded-xl border border-slate-800 bg-slate-950/25 p-4">
                      <div className="flex items-center gap-2 text-slate-200">
                        <Shield className="w-4 h-4 text-cyan-300" />
                        <span className="text-sm">Reliable import</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-400">
                        JSON scan reports import into your Recent Results automatically.
                      </p>
                    </motion.div>
                    <motion.div variants={fadeUp} className="premium-card rounded-xl border border-slate-800 bg-slate-950/25 p-4">
                      <div className="flex items-center gap-2 text-slate-200">
                        <FolderSearch className="w-4 h-4 text-purple-300" />
                        <span className="text-sm">Multi-format docs</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-400">
                        PDF/DOCX/TXT uploads extract text safely in the browser.
                      </p>
                    </motion.div>
                    <motion.div variants={fadeUp} className="premium-card rounded-xl border border-slate-800 bg-slate-950/25 p-4">
                      <div className="flex items-center gap-2 text-slate-200">
                        <Bot className="w-4 h-4 text-green-300" />
                        <span className="text-sm">Instant insights</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-400">
                        Get a clear summary and ask questions about the content.
                      </p>
                    </motion.div>
                  </motion.div>
                </motion.div>

                <div className="w-full lg:w-[420px]">
                  <motion.div
                    initial={{ opacity: 0, y: 18 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.25, duration: 0.45 }}
                    className="premium-card rounded-2xl border border-slate-800 bg-slate-950/25 p-5"
                  >
                    <div className="flex items-center justify-between">
                      <h3 className="text-white font-semibold">Quick Start</h3>
                      <span className="text-xs text-slate-400">Safe & local</span>
                    </div>

                    <ol className="mt-4 space-y-3 text-sm text-slate-300">
                      <li className="flex gap-3">
                        <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-cyan-500/15 text-cyan-300 border border-cyan-500/30">
                          1
                        </span>
                        <div>
                          <p className="text-slate-200">Import a file</p>
                          <p className="text-xs text-slate-400">Scan report JSON or documents (PDF/DOCX/TXT).</p>
                        </div>
                      </li>
                      <li className="flex gap-3">
                        <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-purple-500/15 text-purple-300 border border-purple-500/30">
                          2
                        </span>
                        <div>
                          <p className="text-slate-200">Auto-process</p>
                          <p className="text-xs text-slate-400">Reports go to Recent Results; documents load into the assistant.</p>
                        </div>
                      </li>
                      <li className="flex gap-3">
                        <span className="mt-0.5 inline-flex h-6 w-6 items-center justify-center rounded-full bg-green-500/15 text-green-300 border border-green-500/30">
                          3
                        </span>
                        <div>
                          <p className="text-slate-200">Read summary / Ask</p>
                          <p className="text-xs text-slate-400">Get a quick overview and relevant snippets.</p>
                        </div>
                      </li>
                    </ol>

                    <div className="premium-card mt-5 rounded-xl border border-slate-800 bg-slate-900/40 p-4">
                      <div className="flex items-center gap-2 text-slate-200">
                        <Terminal className="w-4 h-4" />
                        <span className="text-sm">Install scanner</span>
                      </div>
                      <p className="mt-2 text-xs text-slate-300">Run the Windows installer, then launch Scan If Hunted from Desktop or Start Menu.</p>
                      <p className="mt-2 text-xs text-slate-500">
                        Export JSON from the scanner to import scan results here.
                      </p>
                    </div>
                  </motion.div>
                </div>
              </div>

              {isProcessing ? (
                <div className="mt-6 rounded-xl border border-slate-800 bg-slate-950/20 p-4 text-sm text-slate-300">
                  Processingâ€¦ extracting text and preparing results.
                </div>
              ) : null}
            </div>
          </motion.section>

          {/* SECTION: About the website */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="premium-card rounded-2xl border border-slate-800 bg-slate-900/35 backdrop-blur-lg p-6 md:p-8"
          >
            <h2 className="text-2xl font-bold text-white">What this website does</h2>
            <p className="mt-3 text-slate-300 leading-relaxed">
              Scan If Hunted is a local-first security dashboard for tracking scan results, detection severity, and
              supporting evidence files. It helps you quickly interpret outcomes and decide next steps â€” without
              uploading your files to a remote server.
            </p>

            <div className="mt-5 grid grid-cols-1 md:grid-cols-3 gap-4">
              <div className="premium-card rounded-xl border border-slate-800 bg-slate-950/25 p-4">
                <p className="text-slate-200 font-semibold">Visibility</p>
                <p className="mt-1 text-sm text-slate-400">
                  View detections and scan details in a clean dashboard layout with risk-level labels.
                </p>
              </div>
              <div className="premium-card rounded-xl border border-slate-800 bg-slate-950/25 p-4">
                <p className="text-slate-200 font-semibold">Evidence-friendly</p>
                <p className="mt-1 text-sm text-slate-400">
                  Import supporting documents (PDF/DOCX/TXT) and get instant summaries to speed up reporting.
                </p>
              </div>
              <div className="premium-card rounded-xl border border-slate-800 bg-slate-950/25 p-4">
                <p className="text-slate-200 font-semibold">Local processing</p>
                <p className="mt-1 text-sm text-slate-400">
                  Text extraction and summaries are done in your browser to keep data on your machine.
                </p>
              </div>
            </div>
          </motion.section>

          {/* SECTION: Dedicated explanation of the Windows installer */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="premium-card rounded-2xl border border-slate-800 bg-slate-900/35 backdrop-blur-lg p-6 md:p-8"
          >
            <div className="flex items-start justify-between gap-4 flex-col md:flex-row">
              <div>
                <h2 className="text-2xl font-bold text-white">Scan If Hunted (Windows Installer)</h2>
                <p className="mt-2 text-slate-300 leading-relaxed max-w-3xl">
                  Scan If Hunted is provided as a Windows installer for Windows 10/11 64-bit. Install it once, launch it from Desktop or Start Menu, then export JSON reports for this dashboard.
                </p>
              </div>

              <Button onClick={handleDownloadInstaller} className="premium-button bg-cyan-500 hover:bg-cyan-600 text-white">
                <Download className="w-5 h-5 mr-2" />
                Download for Windows
              </Button>
            </div>

            <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
              <div className="premium-card rounded-xl border border-slate-800 bg-slate-950/25 p-5">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Sparkles className="w-4 h-4 text-cyan-300" />
                  Installer Details
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-slate-300 list-disc pl-5">
                  <li>Version 1.0.0 Windows installer</li>
                  <li>File name: Scan_If_Hunted_Setup_v1.0.0.exe</li>
                  <li>File size: about 94.7 MB</li>
                  <li>Publisher: CyberShield Nepal</li>
                  <li>No Python setup required</li>
                </ul>
              </div>

              <div className="premium-card rounded-xl border border-slate-800 bg-slate-950/25 p-5">
                <h3 className="text-white font-semibold flex items-center gap-2">
                  <Terminal className="w-4 h-4 text-purple-300" />
                  How to Install It
                </h3>

                <ol className="mt-3 space-y-2 text-sm text-slate-300 list-decimal pl-5">
                  <li>Download the setup file.</li>
                  <li>Run the installer.</li>
                  <li>Choose the installation location.</li>
                  <li>Launch Scan If Hunted from Desktop or Start Menu.</li>
                </ol>

                <p className="mt-3 text-sm text-slate-400">
                  After scanning, export a <span className="text-slate-200">JSON</span> report and import it with the Import button.
                </p>
              </div>
            </div>
          </motion.section>

          {/* SECTION: Imported scan results */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="premium-card rounded-2xl border border-slate-800 bg-slate-900/35 backdrop-blur-lg p-6 md:p-8"
          >
            <div className="flex items-center justify-between gap-4 flex-col md:flex-row">
              <div>
                <h2 className="text-2xl font-bold text-white">Recent Results</h2>
                <p className="mt-2 text-slate-400">
                  JSON scan reports populate this table. Entries are saved locally in your browser.
                </p>
              </div>

              <label className="inline-flex">
                <input
                  type="file"
                  accept=".json,application/json"
                  className="hidden"
                  onChange={(e) => handleUpload(e.target.files?.[0])}
                />
                <span className="premium-button inline-flex cursor-pointer items-center justify-center rounded-md bg-slate-950/30 px-4 py-2 text-slate-200 border border-slate-700 hover:bg-slate-800/40 transition">
                  <FileUp className="w-5 h-5 mr-2" />
                  Import Scan Report (JSON)
                </span>
              </label>
            </div>

            <div className="mt-6">
              {recentScans.length === 0 ? (
                <div className="premium-card text-center py-10 rounded-xl border border-slate-800 bg-slate-950/20">
                  <AlertTriangle className="w-10 h-10 text-slate-500 mx-auto mb-3" />
                  <p className="text-slate-300">No scan reports imported yet</p>
                  <p className="text-sm text-slate-500 mt-1">
                    Export a JSON report from â€œScan If Huntedâ€ and import it here.
                  </p>
                </div>
              ) : (
                <div className="overflow-x-auto rounded-xl border border-slate-800">
                  <table className="w-full">
                    <thead className="bg-slate-950/35">
                      <tr className="border-b border-slate-800">
                        <th className="text-left py-3 px-4 text-slate-400 font-medium">Item</th>
                        <th className="text-left py-3 px-4 text-slate-400 font-medium">Date</th>
                        <th className="text-left py-3 px-4 text-slate-400 font-medium">Threat</th>
                        <th className="text-left py-3 px-4 text-slate-400 font-medium">Source</th>
                      </tr>
                    </thead>
                    <tbody>
                      {recentScans.map((scan, idx) => (
                        <tr
                          key={idx}
                          className="border-b border-slate-800/60 hover:bg-slate-800/25 transition-colors"
                        >
                          <td className="py-3 px-4 text-white">
                            <div className="font-medium">{scan.fileName}</div>
                            {scan?.details?.path ? (
                              <div className="text-xs text-slate-500 mt-1 truncate max-w-[520px]">
                                {scan.details.path}
                              </div>
                            ) : null}
                          </td>
                          <td className="py-3 px-4 text-slate-300">
                            {scan.scanDate ? new Date(scan.scanDate).toLocaleString() : 'â€”'}
                          </td>
                          <td className="py-3 px-4">
                            <span
                              className={`inline-flex items-center rounded-full border px-3 py-1 text-xs font-semibold ${getThreatPill(
                                scan.threatLevel
                              )}`}
                            >
                              {scan.threatLevel || 'Unknown'}
                            </span>
                          </td>
                          <td className="py-3 px-4 text-slate-300">{scan.source || 'Website'}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </motion.section>

          {/* SECTION: AI assistant for imported documents */}
          <motion.section
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.45 }}
            className="premium-card rounded-2xl border border-slate-800 bg-slate-900/35 backdrop-blur-lg p-6 md:p-8"
          >
            <div className="flex items-start justify-between gap-4 flex-col md:flex-row">
              <div>
                <h2 className="text-2xl font-bold text-white flex items-center gap-2">
                  <Bot className="w-6 h-6 text-cyan-300" />
                  Document Assistant
                </h2>
                <p className="mt-2 text-slate-400 max-w-3xl">
                  Import a PDF, DOCX, TXT (or non-scan JSON). The assistant extracts text locally and provides a quick
                  summary plus relevant details when you ask questions.
                </p>
              </div>

              <div className="flex gap-2">
                <label className="inline-flex">
                  <input
                    type="file"
                    accept=".pdf,.docx,.txt,.json,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain,application/json"
                    className="hidden"
                    onChange={(e) => handleUpload(e.target.files?.[0])}
                  />
                  <span className="premium-button inline-flex cursor-pointer items-center justify-center rounded-md bg-slate-950/30 px-4 py-2 text-slate-200 border border-slate-700 hover:bg-slate-800/40 transition">
                    <FileText className="w-5 h-5 mr-2" />
                    Import Document
                  </span>
                </label>

                <Button
                  variant="outline"
                  className="premium-button border-slate-700 text-slate-200 hover:bg-slate-800/40"
                  onClick={resetAssistant}
                >
                  <Trash2 className="w-5 h-5 mr-2" />
                  Clear
                </Button>
              </div>
            </div>

            {!docText ? (
              <div className="premium-card mt-6 rounded-xl border border-slate-800 bg-slate-950/20 p-6 text-slate-300">
                <div className="flex items-start gap-3">
                  <AlertTriangle className="w-6 h-6 text-slate-500 mt-0.5" />
                  <div>
                    <p className="font-semibold text-slate-200">No document loaded</p>
                    <p className="text-sm text-slate-500 mt-1">
                      Use â€œImport Documentâ€ to upload a file. For PDF/DOCX/TXT, the assistant will extract only text.
                    </p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="mt-6 grid grid-cols-1 lg:grid-cols-2 gap-5">
                <div className="premium-card rounded-xl border border-slate-800 bg-slate-950/20 p-5">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="text-slate-200 font-semibold">Loaded file</p>
                      <p className="text-xs text-slate-500">{docName} â€¢ {docType}</p>
                    </div>
                    <span className="text-xs text-slate-400">
                      {docText.length.toLocaleString()} chars
                    </span>
                  </div>

                  <div className="mt-4">
                    <p className="text-slate-200 font-semibold">Summary</p>
                    <p className="mt-2 text-sm text-slate-300 leading-relaxed">
                      {docSummary || 'Summary will appear here.'}
                    </p>
                  </div>

                  <div className="mt-4 rounded-lg border border-slate-800 bg-slate-900/40 p-3">
                    <p className="text-xs text-slate-400">Preview (first 700 chars)</p>
                    <pre className="mt-2 text-xs text-slate-300 whitespace-pre-wrap break-words max-h-48 overflow-auto">
{docText.slice(0, 700)}
                    </pre>
                  </div>
                </div>

                <div className="premium-card rounded-xl border border-slate-800 bg-slate-950/20 p-5">
                  <p className="text-slate-200 font-semibold">Ask a question</p>
                  <p className="mt-1 text-sm text-slate-500">
                    The assistant returns the most relevant lines/snippets from the document.
                  </p>

                  <div className="mt-4 flex gap-2">
                    <input
                      value={question}
                      onChange={(e) => setQuestion(e.target.value)}
                      className="w-full rounded-md border border-slate-700 bg-slate-950/30 px-3 py-2 text-slate-200 placeholder:text-slate-500 focus:outline-none focus:ring-2 focus:ring-cyan-500/40"
                      placeholder="Example: What does the report say about detections_count or scanned_directory?"
                    />
                    <Button onClick={handleAsk} className="premium-button bg-cyan-500 hover:bg-cyan-600 text-white">
                      <Search className="w-5 h-5 mr-2" />
                      Ask
                    </Button>
                  </div>

                  <div className="mt-5 space-y-4">
                    {answers.length === 0 ? (
                      <div className="text-sm text-slate-500">
                        No questions asked yet.
                      </div>
                    ) : (
                      answers.map((x, idx) => (
                        <div key={idx} className="premium-card rounded-lg border border-slate-800 bg-slate-900/35 p-4">
                          <p className="text-sm text-slate-200 font-semibold">Q: {x.q}</p>
                          <pre className="mt-2 text-xs text-slate-300 whitespace-pre-wrap break-words">
{x.a}
                          </pre>
                        </div>
                      ))
                    )}
                  </div>

                  <div className="mt-5 text-xs text-slate-500">
                    Note: This assistant runs locally (no server). For huge PDFs or scanned-image PDFs, text extraction may be limited.
                  </div>
                </div>
              </div>
            )}
          </motion.section>
        </div>
      </MainLayout>
    </>
  );
};

export default Dashboard;


