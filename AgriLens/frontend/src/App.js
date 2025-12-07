import React, { useState, useRef, useEffect } from 'react';
import {
  Camera,
  Mic,
  MessageSquare,
  Upload,
  X,
  Loader2,
  ExternalLink,
  Leaf,
  ChevronLeft,
  ChevronRight,
  Bot,
  CloudRain,
  TrendingUp,
  Sparkles
} from 'lucide-react';

function App() {
  const [currentPage, setCurrentPage] = useState('home');
  const [currentSlide, setCurrentSlide] = useState(0);
  const [showChat, setShowChat] = useState(false);
  const [activeInput, setActiveInput] = useState('image');
  const [imagePreview, setImagePreview] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [textInput, setTextInput] = useState('');
  const [isRecording, setIsRecording] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [results, setResults] = useState(null);
  const fileInputRef = useRef(null);
  const mediaRecorderRef = useRef(null);

  const breakingNews = [
    {
      title: "New Wheat Rust Outbreak in Northern Karnataka",
      description: "Farmers report 30% crop loss in Belagavi district. Immediate action recommended.",
      date: "Dec 5, 2025",
      type: "Disease Alert",
      severity: "high"
    },
    {
      title: "Heavy Rainfall Expected This Week",
      description: "IMD predicts 80mm rainfall across coastal regions. Prepare drainage systems.",
      date: "Dec 6, 2025",
      type: "Weather",
      severity: "medium"
    },
    {
      title: "Tomato Late Blight Cases Rising in Maharashtra",
      description: "15% increase in reported cases. Copper fungicide recommended for prevention.",
      date: "Dec 4, 2025",
      type: "Disease Alert",
      severity: "high"
    },
    {
      title: "Cotton Crop Loss Due to Pink Bollworm",
      description: "Gujarat farmers face 40% yield reduction. New pest management protocols issued.",
      date: "Dec 3, 2025",
      type: "Crop Loss",
      severity: "critical"
    }
  ];

  const innovations = [
    {
      title: "Nano-Fertilizer Technology",
      description: "New nano-coated fertilizers increase nutrient absorption by 60% while reducing usage by 40%.",
      category: "Fertilizer",
      impact: "High Efficiency"
    },
    {
      title: "Precision Drip Irrigation System",
      description: "AI-powered drip systems save 70% water while improving yield by 35%.",
      category: "Method",
      impact: "Water Conservation"
    },
    {
      title: "Bio-Pesticide from Neem Extract",
      description: "Organic pest control solution effective against 20+ common pests with zero chemical residue.",
      category: "Innovation",
      impact: "Organic Farming"
    },
    {
      title: "Vertical Farming Modules",
      description: "Space-efficient vertical systems producing 10x yield per square meter in urban areas.",
      category: "Innovation",
      impact: "Urban Agriculture"
    },
    {
      title: "Smart Soil Sensors",
      description: "IoT sensors monitor pH, moisture, and nutrients in real-time with mobile alerts.",
      category: "Innovation",
      impact: "Smart Farming"
    },
    {
      title: "Organic Compost Accelerator",
      description: "New microbial formula reduces composting time from 90 days to just 21 days.",
      category: "Fertilizer",
      impact: "Soil Health"
    }
  ];

  useEffect(() => {
    const interval = setInterval(() => {
      setCurrentSlide((prev) => (prev + 1) % breakingNews.length);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  const nextSlide = () => setCurrentSlide((prev) => (prev + 1) % breakingNews.length);
  const prevSlide = () => setCurrentSlide((prev) => (prev - 1 + breakingNews.length) % breakingNews.length);

  const getSeverityColor = (severity) => {
    switch (severity) {
      case 'critical': return 'bg-red-500';
      case 'high': return 'bg-orange-500';
      case 'medium': return 'bg-yellow-500';
      default: return 'bg-blue-500';
    }
  };

  const handleImageUpload = (e) => {
    const file = e.target.files && e.target.files[0];
    if (file) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onloadend = () => setImagePreview(reader.result);
      reader.readAsDataURL(file);
    }
  };

  const startRecording = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const mediaRecorder = new MediaRecorder(stream);
      mediaRecorderRef.current = mediaRecorder;
      
      const chunks = [];
      mediaRecorder.ondataavailable = (e) => chunks.push(e.data);
      mediaRecorder.onstop = () => {
        setTextInput('Voice input recorded (transcription would appear here)');
      };
      
      mediaRecorder.start();
      setIsRecording(true);
    } catch (err) {
      alert('Microphone access denied');
    }
  };

  const stopRecording = () => {
    if (mediaRecorderRef.current && isRecording) {
      mediaRecorderRef.current.stop();
      mediaRecorderRef.current.stream.getTracks().forEach(track => track.stop());
      setIsRecording(false);
    }
  };

  const analyzeDisease = async () => {
    if (activeInput === 'image' && !selectedFile) {
      alert('Please upload an image first');
      return;
    }

    setIsAnalyzing(true);

    try {
      let data;

      if (activeInput === 'image') {
        const fd = new FormData();
        fd.append('image', selectedFile);
        fd.append('lat', '12.97');
        fd.append('lon', '77.59');

        const res = await fetch('http://127.0.0.1:5000/upload', {
          method: 'POST',
          body: fd
        });

        if (!res.ok) {
          throw new Error(`Backend error: ${res.status}`);
        }

        data = await res.json();
      } else {
        // temporary mock for text/voice
        data = {
          diagnosis: 'Possible nutrient deficiency',
          confidence: 0.65,
          weather: { humidity: 68 },
          follow_up: 'What is the soil type?',
          treatment: {
            name: 'Balanced Fertilizer',
            application: 'Apply NPK 10-10-10 every 2 weeks.'
          },
          products: [
            { store: 'Local Agro', url: 'https://example.com' }
          ]
        };
      }

      const confidencePercent = Math.round((data.confidence || 0) * 100);

      setResults({
        disease: data.diagnosis || 'Unknown condition',
        confidence: confidencePercent,
        description: data.description || `Detected condition: ${data.diagnosis}`,
        symptoms: data.symptoms || ['Lesions / spots detected (placeholder)'],
        treatment: {
          name: data.treatment?.name || 'Recommended treatment',
          application: data.treatment?.application || 'Follow local guidelines.',
          buyLinks: (data.products || []).map(p => ({
            store: p.store || 'Store',
            url: p.url || '#'
          }))
        },
        prevention: data.prevention || [
          'Remove heavily affected leaves',
          'Avoid water stagnation',
          'Monitor neighbouring plants'
        ]
      });
    } catch (err) {
      console.error(err);
      alert(`Analysis failed: ${err.message}. Is backend running on http://127.0.0.1:5000?`);
    } finally {
      setIsAnalyzing(false);
    }
  };

  // ============== Detector Page ==============
  if (currentPage === 'detector') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-green-50 to-emerald-100">
        <header className="bg-white shadow-sm border-b border-green-200">
          <div className="max-w-6xl mx-auto px-6 py-4 flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div className="bg-green-600 p-2 rounded-lg">
                <Leaf className="w-6 h-6 text-white" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-gray-800">AgriLens</h1>
                <p className="text-sm text-gray-600">Disease Detection</p>
              </div>
            </div>
            <button
              onClick={() => { setResults(null); setCurrentPage('home'); }}
              className="px-4 py-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition"
            >
              Back to Home
            </button>
          </div>
        </header>

        <main className="max-w-6xl mx-auto px-6 py-8">
          {!results ? (
            <div className="grid md:grid-cols-2 gap-8">
              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h2 className="text-xl font-semibold text-gray-800 mb-4">Upload Plant Information</h2>
                
                <div className="flex gap-2 mb-6">
                  <button
                    onClick={() => setActiveInput('image')}
                    className={`flex-1 py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition ${
                      activeInput === 'image' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Camera className="w-4 h-4" />
                    Image
                  </button>
                  <button
                    onClick={() => setActiveInput('voice')}
                    className={`flex-1 py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition ${
                      activeInput === 'voice' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <Mic className="w-4 h-4" />
                    Voice
                  </button>
                  <button
                    onClick={() => setActiveInput('text')}
                    className={`flex-1 py-2 px-4 rounded-lg flex items-center justify-center gap-2 transition ${
                      activeInput === 'text' ? 'bg-green-600 text-white' : 'bg-gray-100 text-gray-600 hover:bg-gray-200'
                    }`}
                  >
                    <MessageSquare className="w-4 h-4" />
                    Text
                  </button>
                </div>

                {activeInput === 'image' && (
                  <div>
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleImageUpload}
                      accept="image/*"
                      className="hidden"
                    />
                    {!imagePreview ? (
                      <button
                        onClick={() => fileInputRef.current && fileInputRef.current.click()}
                        className="w-full border-2 border-dashed border-gray-300 rounded-xl p-12 hover:border-green-500 hover:bg-green-50 transition flex flex-col items-center gap-3"
                      >
                        <Upload className="w-12 h-12 text-gray-400" />
                        <span className="text-gray-600 font-medium">Click to upload plant image</span>
                      </button>
                    ) : (
                      <div className="relative">
                        <img src={imagePreview} alt="Preview" className="w-full rounded-xl" />
                        <button
                          onClick={() => { setImagePreview(null); setSelectedFile(null); }}
                          className="absolute top-2 right-2 bg-red-500 text-white p-2 rounded-full hover:bg-red-600"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    )}
                  </div>
                )}

                {activeInput === 'voice' && (
                  <div className="flex flex-col items-center gap-6 py-8">
                    <div className={`w-24 h-24 rounded-full flex items-center justify-center ${
                      isRecording ? 'bg-red-100 animate-pulse' : 'bg-green-100'
                    }`}>
                      <Mic className={`w-12 h-12 ${isRecording ? 'text-red-600' : 'text-green-600'}`} />
                    </div>
                    <button
                      onClick={isRecording ? stopRecording : startRecording}
                      className={`px-8 py-3 rounded-lg font-medium transition ${
                        isRecording ? 'bg-red-600 hover:bg-red-700 text-white' : 'bg-green-600 hover:bg-green-700 text-white'
                      }`}
                    >
                      {isRecording ? 'Stop Recording' : 'Start Recording'}
                    </button>
                  </div>
                )}

                {activeInput === 'text' && (
                  <textarea
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Describe the symptoms..."
                    className="w-full h-40 p-4 border border-gray-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-green-500 resize-none"
                  />
                )}

                <button
                  onClick={analyzeDisease}
                  disabled={isAnalyzing || (activeInput === 'image' && !imagePreview && !selectedFile)}
                  className="w-full mt-6 bg-green-600 hover:bg-green-700 disabled:bg-gray-300 text-white py-3 rounded-xl font-medium transition flex items-center justify-center gap-2"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    'Analyze Disease'
                  )}
                </button>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">How It Works</h3>
                <ol className="space-y-3 text-gray-600">
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-medium">1</span>
                    <span>Upload image, record voice, or type symptoms</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-medium">2</span>
                    <span>AI analyzes and identifies the disease</span>
                  </li>
                  <li className="flex gap-3">
                    <span className="flex-shrink-0 w-6 h-6 bg-green-100 text-green-600 rounded-full flex items-center justify-center text-sm font-medium">3</span>
                    <span>Get treatment recommendations and medicine links</span>
                  </li>
                </ol>
              </div>
            </div>
          ) : (
            <div className="bg-white rounded-2xl shadow-lg p-8">
              <div className="flex justify-between items-start mb-6">
                <div>
                  <h2 className="text-2xl font-bold text-gray-800">{results.disease}</h2>
                  <p className="text-green-600 font-medium mt-1">Confidence: {results.confidence}%</p>
                </div>
                <button onClick={() => setResults(null)} className="text-gray-500 hover:text-gray-700">
                  <X className="w-6 h-6" />
                </button>
              </div>

              <div className="grid md:grid-cols-2 gap-6 mb-8">
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">Description</h3>
                  <p className="text-gray-600">{results.description}</p>
                </div>
                <div>
                  <h3 className="font-semibold text-gray-800 mb-3">Symptoms</h3>
                  <ul className="space-y-2">
                    {results.symptoms.map((s, i) => (
                      <li key={i} className="flex items-center gap-2 text-gray-600">
                        <span className="w-1.5 h-1.5 bg-green-600 rounded-full"></span>
                        {s}
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              <div className="bg-green-50 rounded-xl p-6">
                <h3 className="text-lg font-semibold text-gray-800 mb-3">Treatment</h3>
                <h4 className="font-medium text-green-700 mb-2">{results.treatment.name}</h4>
                <p className="text-gray-600 mb-4">{results.treatment.application}</p>
                
                <div className="flex flex-wrap gap-3">
                  {results.treatment.buyLinks.map((link, i) => (
                    <a
                      key={i}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center gap-2 bg-white px-4 py-2 rounded-lg border border-green-200 hover:border-green-400 transition"
                    >
                      <ExternalLink className="w-4 h-4 text-green-600" />
                      <span className="text-gray-700 font-medium">{link.store}</span>
                    </a>
                  ))}
                </div>
              </div>
            </div>
          )}
        </main>
      </div>
    );
  }

  // ============== Home page ==============
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm sticky top-0 z-40">
        <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="bg-green-600 p-2 rounded-lg">
              <Leaf className="w-6 h-6 text-white" />
            </div>
            <div>
              <h1 className="text-2xl font-bold text-gray-800">AgriLens</h1>
              <p className="text-sm text-gray-600">Smart Agriculture Platform</p>
            </div>
          </div>
          <button
            onClick={() => setCurrentPage('detector')}
            className="px-6 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg font-medium transition flex items-center gap-2"
          >
            <Camera className="w-4 h-4" />
            Detect Disease
          </button>
        </div>
      </header>

      {/* Weather & Rainfall Banner */}
      <div className="bg-gradient-to-r from-blue-600 to-blue-700 text-white py-4">
        <div className="max-w-7xl mx-auto px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <CloudRain className="w-6 h-6" />
            <div>
              <p className="font-semibold">Rainfall Prediction - Bengaluru Region</p>
              <p className="text-sm text-blue-100">Expected: 35mm tomorrow | 80mm this week</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-2xl font-bold">28°C</p>
            <p className="text-sm text-blue-100">Partly Cloudy</p>
          </div>
        </div>
      </div>

      {/* Breaking News Carousel */}
      <section className="bg-white border-b border-gray-200 py-8">
        <div className="max-w-7xl mx-auto px-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-2xl font-bold text-gray-800 flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-red-600" />
              Breaking News & Alerts
            </h2>
            <div className="flex gap-2">
              <button onClick={prevSlide} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition">
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button onClick={nextSlide} className="p-2 bg-gray-100 hover:bg-gray-200 rounded-lg transition">
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-red-50 to-orange-50 p-8 min-h-48">
            {breakingNews.map((news, idx) => (
              <div
                key={idx}
                className={`absolute inset-0 p-8 transition-all duration-500 ${
                  idx === currentSlide ? 'opacity-100 translate-x-0' : 'opacity-0 translate-x-full'
                }`}
              >
                <div className="flex items-start gap-4">
                  <span className={`px-3 py-1 ${getSeverityColor(news.severity)} text-white text-xs font-bold rounded-full`}>
                    {news.type.toUpperCase()}
                  </span>
                  <div className="flex-1">
                    <h3 className="text-2xl font-bold text-gray-800 mb-2">{news.title}</h3>
                    <p className="text-gray-600 mb-3">{news.description}</p>
                    <p className="text-sm text-gray-500">{news.date}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center gap-2 mt-4">
            {breakingNews.map((_, idx) => (
              <button
                key={idx}
                onClick={() => setCurrentSlide(idx)}
                className={`w-2 h-2 rounded-full transition ${
                  idx === currentSlide ? 'bg-green-600 w-8' : 'bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </section>

      {/* Innovations Section */}
      <section className="py-12 bg-gradient-to-br from-green-50 to-emerald-50">
        <div className="max-w-7xl mx-auto px-6">
          <h2 className="text-2xl font-bold text-gray-800 mb-2 flex items-center gap-2">
            <Sparkles className="w-6 h-6 text-yellow-500" />
            Agriculture Innovations & New Methods
          </h2>
          <p className="text-gray-600 mb-8">Latest fertilizers, farming techniques, and breakthrough technologies</p>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {innovations.map((item, idx) => (
              <div key={idx} className="bg-white rounded-xl shadow-md hover:shadow-xl transition p-6 border border-green-100">
                <div className="flex items-start justify-between mb-3">
                  <span className="px-3 py-1 bg-green-100 text-green-700 text-xs font-semibold rounded-full">
                    {item.category}
                  </span>
                  <span className="text-xs text-gray-500">{item.impact}</span>
                </div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">{item.title}</h3>
                <p className="text-gray-600 text-sm">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Chat Button */}
      <button
        onClick={() => setShowChat(!showChat)}
        className="fixed bottom-6 right-6 bg-green-600 hover:bg-green-700 text-white p-4 rounded-full shadow-2xl transition-all hover:scale-110 z-50"
      >
        <Bot className="w-6 h-6" />
      </button>

      {/* Chat Widget */}
      {showChat && (
        <div className="fixed bottom-24 right-6 w-96 bg-white rounded-2xl shadow-2xl border border-gray-200 z-50">
          <div className="bg-green-600 text-white p-4 rounded-t-2xl flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Bot className="w-5 h-5" />
              <span className="font-semibold">AgriBot Assistant</span>
            </div>
            <button onClick={() => setShowChat(false)} className="hover:bg-green-700 p-1 rounded">
              <X className="w-5 h-5" />
            </button>
          </div>
          <div className="h-96 p-4 overflow-y-auto bg-gray-50">
            <div className="bg-white rounded-lg p-3 shadow-sm mb-3">
              <p className="text-sm text-gray-800">👋 Hi! I'm your agriculture assistant. Ask me about:</p>
              <ul className="text-sm text-gray-600 mt-2 space-y-1">
                <li>• Disease identification</li>
                <li>• Fertilizer recommendations</li>
                <li>• Weather forecasts</li>
                <li>• Crop management tips</li>
              </ul>
            </div>
          </div>
          <div className="p-4 border-t border-gray-200">
            <div className="flex gap-2">
              <input
                type="text"
                name="chat"
                id="chat-input"
                placeholder="Type your question..."
                className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-green-500"
              />
              <button className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg transition">
                Send
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
