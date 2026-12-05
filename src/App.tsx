import { useCallback, useEffect, useRef, useState } from 'react';
import { Navbar } from './components/Navbar';
import { HeroHeader } from './components/HeroHeader';
import { AnalysisWorkspace } from './components/AnalysisWorkspace';
import { HowItWorks } from './components/HowItWorks';
import { SafetyResources } from './components/SafetyResources';
import { Footer } from './components/Footer';
import { SAMPLE_SCENARIOS } from './data/samples';
import {
  analyzeWithPipeline,
  fetchApiHealth,
  InputValidationError,
} from './engine/provider';
import type {
  AnalysisResult,
  ChannelType,
  EngineConnectionStatus,
  SampleScenario,
} from './types/scam';

const MIN_INPUT_LENGTH = 6;

export function App() {
  const [channel, setChannel] = useState<ChannelType>('sms');
  const [inputText, setInputText] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [engineStatus, setEngineStatus] =
    useState<EngineConnectionStatus>('checking');
  const [validationError, setValidationError] = useState<string | null>(null);
  const [result, setResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<AnalysisResult[]>([]);

  const textareaRef = useRef<HTMLTextAreaElement | null>(null);
  const requestSeqRef = useRef(0);

  useEffect(() => {
    let active = true;
    void fetchApiHealth().then((info) => {
      if (active) {
        setEngineStatus(info.status);
      }
    });
    return () => {
      active = false;
    };
  }, []);

  const executeAnalysis = useCallback(
    (textToScan: string, targetChannel: ChannelType) => {
      const trimmed = textToScan.trim();
      if (trimmed.length < MIN_INPUT_LENGTH) {
        setValidationError(
          'Paste a suspicious message, call line, or website link (at least 6 characters) to analyze.',
        );
        textareaRef.current?.focus();
        return;
      }

      const seq = ++requestSeqRef.current;
      setValidationError(null);
      setIsAnalyzing(true);

      void analyzeWithPipeline(trimmed, targetChannel)
        .then((scanResult) => {
          if (seq !== requestSeqRef.current) return;

          setResult(scanResult);
          setHistory((prev) => {
            const filtered = prev.filter(
              (item) =>
                item.inputText !== scanResult.inputText ||
                item.channel !== scanResult.channel,
            );
            return [scanResult, ...filtered].slice(0, 4);
          });
          setIsAnalyzing(false);

          const resultsNode = document.getElementById('results-area');
          if (resultsNode) {
            const rect = resultsNode.getBoundingClientRect();
            const isOutOfView =
              window.innerWidth < 1024 ||
              rect.top < 72 ||
              rect.top > window.innerHeight - 240;
            if (isOutOfView) {
              resultsNode.scrollIntoView({ behavior: 'smooth', block: 'start' });
            }
          }
        })
        .catch((err: unknown) => {
          if (seq !== requestSeqRef.current) return;
          setIsAnalyzing(false);
          if (err instanceof InputValidationError) {
            setValidationError(err.message);
            textareaRef.current?.focus();
            return;
          }
          setValidationError('Unable to complete analysis right now. Please try again.');
        });
    },
    [],
  );

  const handleChannelChange = (nextChannel: ChannelType) => {
    setChannel(nextChannel);
    if (validationError) {
      setValidationError(null);
    }
  };

  const handleInputChange = (value: string) => {
    setInputText(value);
    if (validationError && value.trim().length >= MIN_INPUT_LENGTH) {
      setValidationError(null);
    }
  };

  const handleSelectSample = (sample: SampleScenario) => {
    setChannel(sample.channel);
    setInputText(sample.content);
    setValidationError(null);
    executeAnalysis(sample.content, sample.channel);
  };

  const handleRunQuickSample = () => {
    const featured =
      SAMPLE_SCENARIOS.find((s) => s.id === 'whatsapp-digital-arrest') ??
      SAMPLE_SCENARIOS[0];
    if (featured) {
      handleSelectSample(featured);
    }
  };

  const handleRunSafeSample = () => {
    const safeSample =
      SAMPLE_SCENARIOS.find((s) => s.id === 'whatsapp-ordinary-personal') ??
      SAMPLE_SCENARIOS.find((s) => s.isSafeControl);
    if (safeSample) {
      handleSelectSample(safeSample);
    }
  };

  const handleClear = () => {
    requestSeqRef.current += 1;
    setInputText('');
    setValidationError(null);
    setIsAnalyzing(false);
    setResult(null);
    textareaRef.current?.focus();
  };

  const handleNavigateWorkspace = () => {
    document
      .getElementById('workspace')
      ?.scrollIntoView({ behavior: 'smooth', block: 'start' });
    window.setTimeout(() => textareaRef.current?.focus(), 250);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#f5f7fa] text-[#0B1528]">
      <Navbar onNavigateWorkspace={handleNavigateWorkspace} />
      <main className="flex-1">
        <HeroHeader />
        <AnalysisWorkspace
          channel={channel}
          inputText={inputText}
          isAnalyzing={isAnalyzing}
          engineStatus={engineStatus}
          validationError={validationError}
          result={result}
          history={history}
          textareaRef={textareaRef}
          onChannelChange={handleChannelChange}
          onInputChange={handleInputChange}
          onAnalyze={() => executeAnalysis(inputText, channel)}
          onSelectSample={handleSelectSample}
          onSelectHistory={(item) => {
            setChannel(item.channel);
            setInputText(item.inputText);
            setValidationError(null);
            setResult(item);
          }}
          onClear={handleClear}
          onRunQuickSample={handleRunQuickSample}
          onRunSafeSample={handleRunSafeSample}
        />
        <HowItWorks />
        <SafetyResources />
      </main>
      <Footer />
    </div>
  );
}

export default App;
