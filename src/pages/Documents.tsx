import { useState, useRef, useEffect } from "react"
import { 
  UploadCloud, FileText, CheckCircle2, Camera, AlertTriangle, 
  ArrowRight, Search, FileImage, X, Image as ImageIcon,
  Check, RefreshCw, FileUp, Activity
} from "lucide-react"
import { Button } from "../components/ui/Button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"
import { mockOcrResults } from "../data/mockData"
import { Link } from "react-router-dom"
import { useSession } from "../context/SessionContext"


type Step = 
  | 'HOME'
  | 'UPLOAD_MODE_SELECT'
  | 'SCANNING'
  | 'UPLOADING'
  | 'PREVIEW'
  | 'PROCESSING'
  | 'VERIFY'
  | 'FINISH';

export function Documents() {
  const { state, addDocument } = useSession();
  const [currentStep, setCurrentStep] = useState<Step>('HOME');
  const [activeDoc, setActiveDoc] = useState<typeof mockOcrResults[0] | null>(null);
  
  // Simulation states
  const [processingStage, setProcessingStage] = useState(0);
  const [showPoorQualityWarning, setShowPoorQualityWarning] = useState(false);
  const [selectedDocModal, setSelectedDocModal] = useState<typeof mockOcrResults[0] | null>(null);

  // Real upload states
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadSuccess, setUploadSuccess] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const [isFromScanner, setIsFromScanner] = useState(false);

  // Camera real states
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [cameraError, setCameraError] = useState<string | null>(null);

  // Keep the camera stream scoped to the scanning step.
  useEffect(() => {
    if (currentStep !== 'SCANNING') return;
    let cancelled = false;
    let stream: MediaStream | undefined;
    const video = videoRef.current;
    setCameraError(null);

    const start = async () => {
      try {
        stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (cancelled || !video) {
          stream.getTracks().forEach(track => track.stop());
          return;
        }
        video.srcObject = stream;
        await video.play();
      } catch (err) {
        stream?.getTracks().forEach(track => track.stop());
        if (!cancelled) {
          console.error("Camera access error:", err);
          setCameraError("Camera access is unavailable.");
        }
      }
    };
    void start();

    return () => {
      cancelled = true;
      stream?.getTracks().forEach(track => track.stop());
      if (video) video.srcObject = null;
    };
  }, [currentStep]);

  const captureDocument = () => {
    if (cameraError) return;
    if (videoRef.current && canvasRef.current && videoRef.current.readyState === 4) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth || 640;
      canvas.height = video.videoHeight || 480;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        canvas.toBlob((blob) => {
          if (blob) {
            const file = new File([blob], "scanned-document.jpg", { type: "image/jpeg" });
            setSelectedFile(file);
            setPreviewUrl(URL.createObjectURL(file));
            setIsFromScanner(true);
            setCurrentStep('PREVIEW');
          }
        }, 'image/jpeg');
      }
    } else {
      // Mock fallback if camera fails
      setIsFromScanner(true);
      setCurrentStep('PREVIEW');
    }
  };

  // Initialize with some mock data or empty based on preference, starting empty to show flow.
  // Actually, the requirements show a populated timeline at the end. I'll let the user "upload" doc1 as the demo.

  const startDemoUpload = () => {
    setActiveDoc(mockOcrResults[0]); // Use prescription for demo
    setCurrentStep('UPLOAD_MODE_SELECT');
  };

  const validateAndSetFile = (file: File) => {
    setUploadError(null);
    setUploadSuccess(false);
    
    // File size validation (10MB)
    if (file.size > 10 * 1024 * 1024) {
      setUploadError("File size is too large. Please choose a smaller document.");
      return;
    }
    
    // File type validation
    const validTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!validTypes.includes(file.type)) {
      setUploadError("Please upload a PDF, JPG or PNG file.");
      return;
    }
    
    setSelectedFile(file);
    setPreviewUrl(URL.createObjectURL(file));
    setIsFromScanner(false);
    
    // Auto-detect type roughly
    let defaultType = 'Other';
    const name = file.name.toLowerCase();
    if (name.includes('prescription')) defaultType = 'Prescription';
    else if (name.includes('lab') || name.includes('blood')) defaultType = 'Lab Report';
    else if (name.includes('discharge')) defaultType = 'Discharge Summary';
    else if (name.includes('investigation')) defaultType = 'Investigation Report';
    
    setActiveDoc({ ...mockOcrResults[0], type: defaultType, id: `doc-${Date.now()}` } as any);
    setCurrentStep('PREVIEW');
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) validateAndSetFile(file);
    if (e.target) e.target.value = ''; // Reset input
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    const file = e.dataTransfer.files?.[0];
    if (file) validateAndSetFile(file);
  };

  const executeDirectUpload = () => {
    if (!selectedFile || !activeDoc) return;
    
    setIsUploading(true);
    setUploadError(null);
    
    // Simulate upload progress
    setTimeout(() => {
       setIsUploading(false);
       setUploadSuccess(true);
       
       // Save after success
       setTimeout(() => {
          addDocument({
             id: activeDoc.id,
             type: activeDoc.type,
             date: new Date().toLocaleDateString(),
             extractedData: { "File Name": selectedFile.name, "File Size": (selectedFile.size / (1024 * 1024)).toFixed(2) + " MB" }
          });
          setActiveDoc(null);
          setSelectedFile(null);
          setPreviewUrl(null);
          setUploadSuccess(false);
          setCurrentStep('HOME');
       }, 1500);
    }, 2000);
  };

  const processDocument = async () => {
    // Maintain mock structure but give it a unique ID so it doesn't overwrite
    let currentDoc = activeDoc;
    if (!currentDoc) {
      currentDoc = { ...mockOcrResults[Math.floor(Math.random() * mockOcrResults.length)], id: `doc-${Date.now()}` } as any;
      setActiveDoc(currentDoc);
    } else if (currentDoc.id === 'doc1' || currentDoc.id === 'doc2' || currentDoc.id === 'doc3') {
      currentDoc = { ...currentDoc, id: `doc-${Date.now()}` } as any;
      setActiveDoc(currentDoc);
    }
    
    // Simulate OCR processing without calling actual tesseract to preserve rich data formatting
    simulateProcessing();
  };

  const simulateProcessing = () => {
    setCurrentStep('PROCESSING');
    setProcessingStage(0);
    
    const timer1 = setTimeout(() => setProcessingStage(1), 1000);
    const timer2 = setTimeout(() => setProcessingStage(2), 2500);
    const timer3 = setTimeout(() => setProcessingStage(3), 4000);
    const timer4 = setTimeout(() => {
      setProcessingStage(4);
      setTimeout(() => setCurrentStep('VERIFY'), 1000);
    }, 5500);

    return () => {
      clearTimeout(timer1); clearTimeout(timer2); clearTimeout(timer3); clearTimeout(timer4);
    };
  };

  const saveDocument = () => {
    if (activeDoc) {
      const flatExtracted: Record<string, string> = {};
      activeDoc.extractedFields.forEach(f => {
         flatExtracted[f.label] = f.value;
      });
      addDocument({
         id: activeDoc.id,
         type: activeDoc.type,
         date: activeDoc.date,
         extractedData: flatExtracted
      });
      setActiveDoc(null);
      setCurrentStep('HOME'); // Go back to home to see timeline, or finish.
    }
  };

  const renderHome = () => (
    <div className="max-w-3xl mx-auto space-y-8 animate-in fade-in">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-medical-950">Medical Records</h1>
        <p className="text-slate-600 text-lg">Manage your prescriptions, lab reports, and summaries.</p>
      </div>

      <Card className="border-medical-200 border-dashed border-2 bg-slate-50/50 hover:bg-slate-50 transition-colors cursor-pointer" onClick={startDemoUpload}>
        <CardContent className="flex flex-col items-center justify-center p-10 text-center">
          <div className="w-16 h-16 bg-medical-100 text-medical-700 rounded-full flex items-center justify-center shadow-sm mb-4">
            <FileUp className="w-8 h-8" />
          </div>
          <h3 className="text-xl font-semibold text-medical-900 mb-2">Add Your Medical Records</h3>
          <p className="text-slate-500 mb-6 max-w-md">Upload previous prescriptions, lab reports, discharge summaries, or other medical documents.</p>
          <Button size="lg" className="px-8 bg-medical-700 hover:bg-medical-800 text-lg">
            + Add Document
          </Button>
        </CardContent>
      </Card>

      {state.documents.length > 0 && (
        <div className="space-y-6 pt-8 border-t border-slate-200">
          <h3 className="text-2xl font-bold text-medical-900 flex items-center gap-2">
            <FileText className="w-6 h-6 text-medical-600" />
            Your Documents
          </h3>
          
          <div className="relative border-l-2 border-medical-200 ml-4 space-y-8 pb-4">
            {state.documents.map((doc) => (
              <div key={doc.id} className="relative pl-8">
                <div className="absolute -left-[11px] top-1.5 w-5 h-5 rounded-full bg-medical-700 border-4 border-white shadow-sm" />
                <div className="flex flex-col md:flex-row gap-4">
                  <div className="w-32 shrink-0 pt-1 text-slate-500 font-semibold">
                    {doc.date}
                  </div>
                  <Card className="flex-1 shadow-sm hover:shadow-md transition-shadow cursor-pointer border-slate-200" onClick={() => setSelectedDocModal(mockOcrResults.find(m => m.id === doc.id) || mockOcrResults[0])}>
                    <CardContent className="p-4 flex justify-between items-center">
                      <div>
                        <h4 className="text-lg font-bold text-medical-900">{doc.type}</h4>
                        <p className="text-slate-600">Processed successfully</p>
                      </div>
                      <Badge variant="success" className="px-3 py-1">Processed</Badge>
                    </CardContent>
                  </Card>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center pt-8">
            <Button size="lg" className="py-6 px-12 text-xl bg-success-600 hover:bg-success-700 w-full md:w-auto" onClick={() => setCurrentStep('FINISH')}>
              Complete Intake <CheckCircle2 className="w-6 h-6 ml-2" />
            </Button>
          </div>
        </div>
      )}

      {/* Document Detail Modal */}
      {selectedDocModal && (
        <div className="fixed inset-0 bg-slate-900/40 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl shadow-xl border-slate-200 animate-in zoom-in-95 duration-200">
            <CardHeader className="flex flex-row justify-between items-center border-b border-slate-100 bg-slate-50 rounded-t-xl pb-4">
              <div>
                <CardTitle className="text-2xl text-medical-900">{selectedDocModal.type}</CardTitle>
                <CardDescription className="text-base">{selectedDocModal.date}</CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={() => setSelectedDocModal(null)}>
                <X className="w-6 h-6 text-slate-500" />
              </Button>
            </CardHeader>
            <CardContent className="p-6">
              <div className="space-y-6">
                <div>
                  <h4 className="text-sm font-bold text-slate-500 uppercase tracking-wider mb-3">Extracted Information</h4>
                  <div className="grid grid-cols-2 gap-4">
                    {selectedDocModal.extractedFields.map((f, i) => (
                      <div key={i} className="bg-slate-50 p-3 rounded-lg border border-slate-100">
                        <p className="text-xs text-slate-500 mb-1">{f.label}</p>
                        <p className="font-semibold text-slate-900">{f.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
                <Button variant="outline" className="w-full py-6 text-lg border-medical-200 text-medical-700 hover:bg-medical-50">
                  <ImageIcon className="w-5 h-5 mr-2" /> View Original Document
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      )}
      
      {state.documents.length === 0 && (
         <div className="flex justify-start pt-8 border-t border-slate-200 mt-8">
            <Link to="/patient/pre-consultation">
               <Button variant="outline" size="lg" className="py-6 px-8 text-lg">Back to Pre-Consultation</Button>
            </Link>
         </div>
      )}
    </div>
  );

  const renderUploadModeSelect = () => (
    <div className="max-w-4xl mx-auto text-center space-y-12 animate-in fade-in">
      <div>
        <h2 className="text-4xl font-bold text-medical-950 mb-4">Add Your Medical Records</h2>
        <p className="text-xl text-slate-600">How would you like to add your document?</p>
      </div>

      <div className="grid sm:grid-cols-2 gap-8 max-w-3xl mx-auto">
        <Card className="cursor-pointer hover:border-medical-500 hover:shadow-lg transition-all" onClick={() => { setIsFromScanner(true); setCurrentStep('SCANNING'); }}>
          <CardContent className="p-10 flex flex-col items-center gap-6">
            <div className="w-24 h-24 bg-medical-50 rounded-full flex items-center justify-center text-medical-700">
              <Camera className="w-12 h-12" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Scan Document</h3>
              <p className="text-slate-500 text-lg">Use the camera to take a photo of your paper record.</p>
            </div>
          </CardContent>
        </Card>

        <Card className="cursor-pointer hover:border-medical-500 hover:shadow-lg transition-all" onClick={() => { setIsFromScanner(false); setCurrentStep('UPLOADING'); }}>
          <CardContent className="p-10 flex flex-col items-center gap-6">
            <div className="w-24 h-24 bg-medical-50 rounded-full flex items-center justify-center text-medical-700">
              <UploadCloud className="w-12 h-12" />
            </div>
            <div>
              <h3 className="text-2xl font-bold text-slate-900 mb-2">Upload Document</h3>
              <p className="text-slate-500 text-lg">Select a PDF or image from your device.</p>
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="pt-8">
        <p className="text-sm font-bold text-slate-400 uppercase tracking-widest mb-4">Supported Documents</p>
        <div className="flex flex-wrap justify-center gap-4">
          <Badge variant="outline" className="px-4 py-2 text-sm border-slate-200">Prescription</Badge>
          <Badge variant="outline" className="px-4 py-2 text-sm border-slate-200">Lab Report</Badge>
          <Badge variant="outline" className="px-4 py-2 text-sm border-slate-200">Discharge Summary</Badge>
          <Badge variant="outline" className="px-4 py-2 text-sm border-slate-200">Investigation Report</Badge>
        </div>
      </div>
      
      <div className="flex justify-center pt-8">
        <Button variant="ghost" size="lg" onClick={() => setCurrentStep('HOME')}>Cancel</Button>
      </div>
    </div>
  );

  const renderScanning = () => (
    <div className="max-w-2xl mx-auto animate-in zoom-in-95 duration-300">
      <Card className="border-slate-200 shadow-xl overflow-hidden bg-slate-900 text-white">
        <CardHeader className="bg-slate-950 border-b border-slate-800 text-center py-6">
          <CardTitle className="text-2xl font-semibold">Scan Document</CardTitle>
          <CardDescription className="text-slate-400 text-lg">Place the document inside the frame.</CardDescription>
        </CardHeader>
        <CardContent className="p-0 relative h-[500px] flex items-center justify-center bg-black">
          {cameraError ? (
            <div className="flex flex-col items-center justify-center p-6 text-center space-y-4">
              <AlertTriangle className="w-12 h-12 text-warning-500" />
              <p className="text-xl font-bold text-white">{cameraError}</p>
              <Button onClick={() => setCurrentStep('UPLOADING')} variant="outline" className="text-white border-white hover:bg-slate-800">
                Upload Image Instead
              </Button>
            </div>
          ) : (
            <>
              <video ref={videoRef} className="absolute inset-0 w-full h-full object-cover" playsInline muted />
              <canvas ref={canvasRef} className="hidden" />
              
              {/* Guide Frame */}
              <div className="relative w-3/4 h-3/4 border-2 border-white/50 rounded-xl flex items-center justify-center overflow-hidden pointer-events-none z-10">
                 <div className="absolute top-0 left-0 w-full h-1 bg-medical-400 shadow-[0_0_15px_3px_rgba(96,165,250,0.5)] animate-[bounce_3s_ease-in-out_infinite]"></div>
              </div>

              <button className="absolute top-4 right-4 p-2 bg-black/40 rounded-full hover:bg-black/60 transition-colors z-20">
                <RefreshCw className="w-6 h-6 text-white" />
              </button>
            </>
          )}
        </CardContent>
        <div className="p-6 bg-slate-950 flex justify-center border-t border-slate-800">
          <Button 
            size="lg" 
            className="w-20 h-20 rounded-full border-4 border-slate-300 bg-white hover:bg-slate-200 p-0 shadow-lg disabled:opacity-50"
            onClick={captureDocument}
            disabled={!!cameraError}
            aria-label="Capture"
          ></Button>
        </div>
      </Card>
      
      {/* Hidden button to simulate bad quality scan */}
      <div className="flex justify-end mt-2">
         <button className="text-xs text-transparent hover:text-slate-300" onClick={() => { setShowPoorQualityWarning(true); setCurrentStep('PREVIEW'); }}>simulate blur</button>
      </div>
    </div>
  );

  const renderUploading = () => (
    <div className="max-w-2xl mx-auto text-center space-y-8 animate-in fade-in">
      <h2 className="text-3xl font-bold text-medical-950">Upload Document</h2>
      
      {uploadError && (
        <Card className="border-warning-300 bg-warning-50 shadow-sm animate-in fade-in">
           <CardContent className="p-4 flex items-center justify-center gap-3">
              <AlertTriangle className="w-6 h-6 text-warning-600 shrink-0" />
              <p className="font-bold text-warning-800">{uploadError}</p>
           </CardContent>
        </Card>
      )}

      <Card 
        className="border-medical-200 border-dashed border-2 bg-slate-50 hover:bg-medical-50/50 transition-colors"
        onDragOver={handleDragOver}
        onDrop={handleDrop}
      >
        <CardContent className="flex flex-col items-center justify-center py-20 px-4">
          <div className="w-20 h-20 bg-white rounded-full flex items-center justify-center shadow-sm mb-6 text-medical-700">
            <FileUp className="w-10 h-10" />
          </div>
          <h3 className="text-2xl font-bold text-slate-900 mb-2">Drag and drop your document here</h3>
          <p className="text-slate-500 text-lg mb-8">Supported formats: PDF, JPG, PNG</p>
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileUpload} 
            className="hidden" 
            accept="image/jpeg,image/png,image/jpg,application/pdf" 
          />
          <Button size="lg" className="px-12 py-6 text-lg bg-medical-700 hover:bg-medical-800" onClick={() => fileInputRef.current?.click()}>
            Choose File
          </Button>
        </CardContent>
      </Card>
      
      <Button variant="ghost" size="lg" onClick={() => setCurrentStep('UPLOAD_MODE_SELECT')}>Cancel</Button>
    </div>
  );

  const renderPreview = () => {
    const isPdf = selectedFile?.type === 'application/pdf' || selectedFile?.name?.toLowerCase().endsWith('.pdf');
    const fileSizeStr = selectedFile ? (selectedFile.size / (1024 * 1024)).toFixed(2) + ' MB' : '';

    return (
      <div className="max-w-2xl mx-auto space-y-8 animate-in slide-in-from-right-8">
        <div className="text-center">
          <h2 className="text-3xl font-bold text-medical-950 mb-2">Document Preview</h2>
          <p className="text-lg text-slate-600">Please confirm your document details.</p>
        </div>

        {showPoorQualityWarning && isFromScanner && (
           <Card className="border-warning-300 bg-warning-50 shadow-sm animate-in fade-in">
              <CardContent className="p-6 flex items-start gap-4">
                 <AlertTriangle className="w-8 h-8 text-warning-600 shrink-0" />
                 <div>
                    <h4 className="text-lg font-bold text-warning-800">Document may be difficult to read.</h4>
                    <p className="text-warning-700 mb-3">Possible reasons: Image is blurry, document is tilted, or lighting is poor.</p>
                    <Button variant="outline" className="border-warning-300 text-warning-700 hover:bg-warning-100" onClick={() => {setShowPoorQualityWarning(false); setCurrentStep('SCANNING');}}>
                       Retake Document
                    </Button>
                 </div>
              </CardContent>
           </Card>
        )}

        {uploadError && !isFromScanner && (
           <Card className="border-warning-300 bg-warning-50 shadow-sm animate-in fade-in">
              <CardContent className="p-4 flex items-center gap-3">
                 <AlertTriangle className="w-6 h-6 text-warning-600 shrink-0" />
                 <p className="font-bold text-warning-800">{uploadError}</p>
              </CardContent>
           </Card>
        )}

        <Card className="border-slate-200 shadow-lg overflow-hidden relative">
          {uploadSuccess && (
            <div className="absolute inset-0 bg-white/80 backdrop-blur-sm z-20 flex flex-col items-center justify-center animate-in fade-in">
              <div className="w-16 h-16 bg-success-100 rounded-full flex items-center justify-center mb-4">
                 <CheckCircle2 className="w-10 h-10 text-success-600" />
              </div>
              <h3 className="text-2xl font-bold text-success-800">Document uploaded successfully</h3>
            </div>
          )}

          <div className="bg-slate-100 aspect-[3/4] flex items-center justify-center relative p-8">
             {previewUrl && !isPdf ? (
               <img src={previewUrl} alt="Document Preview" className="w-full h-full object-contain shadow-sm border border-slate-200" />
             ) : isPdf ? (
               <div className="w-full h-full bg-white shadow-sm border border-slate-200 flex flex-col items-center justify-center p-8 opacity-90">
                 <FileText className="w-24 h-24 text-red-500 mb-6" />
                 <span className="text-2xl font-bold text-slate-700 break-all text-center">{selectedFile?.name}</span>
                 <span className="text-lg text-slate-500 mt-2 font-semibold">PDF • {fileSizeStr}</span>
               </div>
             ) : (
               <div className="w-full h-full bg-white shadow-sm border border-slate-200 flex flex-col p-8 opacity-90">
                 <div className="h-4 w-1/3 bg-slate-200 rounded mb-8"></div>
                 <div className="space-y-4">
                   <div className="h-2 w-full bg-slate-100 rounded"></div>
                   <div className="h-2 w-5/6 bg-slate-100 rounded"></div>
                   <div className="h-2 w-4/6 bg-slate-100 rounded"></div>
                 </div>
               </div>
             )}
          </div>
          <CardContent className="p-6 bg-white border-t border-slate-100 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
             <div>
                <p className="text-sm font-semibold text-slate-400 uppercase">Document Type</p>
                <div className="flex items-center gap-3 mt-1">
                   <select 
                     value={activeDoc?.type || 'Other'}
                     onChange={(e) => setActiveDoc(prev => prev ? { ...prev, type: e.target.value } : { ...mockOcrResults[0], type: e.target.value, id: `doc-${Date.now()}` } as any)}
                     className="text-xl font-bold text-medical-900 bg-transparent border-none focus:ring-0 p-0 cursor-pointer"
                     disabled={isUploading || uploadSuccess}
                   >
                     <option value="Prescription">Prescription</option>
                     <option value="Lab Report">Lab Report</option>
                     <option value="Discharge Summary">Discharge Summary</option>
                     <option value="Investigation Report">Investigation Report</option>
                     <option value="Other">Other</option>
                   </select>
                   {isFromScanner && <Badge variant="success" className="bg-success-100 text-success-700 border-none">Confidence: 96%</Badge>}
                </div>
             </div>
             
             {!isFromScanner && selectedFile && (
                <div className="text-left md:text-right">
                   <p className="text-sm font-semibold text-slate-400 uppercase">File Details</p>
                   <p className="font-bold text-slate-700 truncate max-w-[200px]" title={selectedFile.name}>{selectedFile.name}</p>
                   <p className="text-sm font-medium text-slate-500">{fileSizeStr}</p>
                </div>
             )}
          </CardContent>
        </Card>

        <div className="grid grid-cols-2 gap-4">
          <Button 
             variant="outline" 
             size="lg" 
             className="py-8 text-xl" 
             onClick={() => {
                setSelectedFile(null);
                setPreviewUrl(null);
                setCurrentStep(isFromScanner ? 'SCANNING' : 'UPLOADING');
             }}
             disabled={isUploading || uploadSuccess}
          >
            {isFromScanner ? "Retake" : "Remove"}
          </Button>
          
          {isFromScanner ? (
            <Button size="lg" className="py-8 text-xl bg-medical-700 hover:bg-medical-800" onClick={processDocument}>
              Process Document <ArrowRight className="w-6 h-6 ml-2" />
            </Button>
          ) : (
            <Button 
               size="lg" 
               className="py-8 text-xl bg-medical-700 hover:bg-medical-800" 
               onClick={executeDirectUpload}
               disabled={isUploading || uploadSuccess}
            >
              {isUploading ? "Uploading..." : "Upload & Save"} {!isUploading && <UploadCloud className="w-6 h-6 ml-2" />}
            </Button>
          )}
        </div>
      </div>
    );
  };

  const renderProcessing = () => (
    <div className="max-w-lg mx-auto py-20 animate-in fade-in zoom-in-95 duration-500">
      <Card className="border-medical-200 shadow-xl overflow-hidden">
         <CardContent className="p-10 flex flex-col items-center">
            <div className="relative w-24 h-24 mb-8">
               <div className="absolute inset-0 border-4 border-medical-100 rounded-full"></div>
               <div className="absolute inset-0 border-4 border-medical-600 rounded-full border-t-transparent animate-spin"></div>
               <div className="absolute inset-0 flex items-center justify-center text-medical-600">
                  <Search className="w-8 h-8 animate-pulse" />
               </div>
            </div>
            
            <h2 className="text-3xl font-bold text-medical-950 mb-2">Reading your document...</h2>
            <p className="text-slate-500 text-lg mb-10 text-center">Please wait while we find important medical information.</p>
            
            <div className="w-full space-y-4">
               {[
                  { stage: 0, label: "Document uploaded" },
                  { stage: 1, label: "Image enhanced" },
                  { stage: 2, label: "Text detected" },
                  { stage: 3, label: "Extracting medical information", loading: true },
                  { stage: 4, label: "Structuring information" }
               ].map((item, idx) => {
                  const isCompleted = processingStage > item.stage;
                  const isCurrent = processingStage === item.stage;
                  const isPending = processingStage < item.stage;
                  
                  return (
                     <div key={idx} className={`flex items-center gap-4 transition-all duration-300 ${isPending ? 'opacity-30' : 'opacity-100'}`}>
                        {isCompleted ? (
                           <CheckCircle2 className="w-6 h-6 text-success-500 shrink-0" />
                        ) : isCurrent ? (
                           <div className="w-6 h-6 rounded-full border-2 border-medical-500 flex items-center justify-center shrink-0">
                              <div className="w-2 h-2 bg-medical-500 rounded-full animate-pulse"></div>
                           </div>
                        ) : (
                           <div className="w-6 h-6 rounded-full border-2 border-slate-300 shrink-0"></div>
                        )}
                        <span className={`text-lg font-medium ${isCurrent ? 'text-medical-800' : 'text-slate-700'}`}>
                           {item.label}
                        </span>
                     </div>
                  );
               })}
            </div>
         </CardContent>
      </Card>
    </div>
  );

  const renderVerify = () => (
    <div className="max-w-6xl mx-auto animate-in slide-in-from-bottom-8">
      <div className="text-center space-y-2 mb-8">
        <h2 className="text-3xl font-bold text-medical-950">Please check the information we found</h2>
        <p className="text-lg text-slate-600">Some information may have been read incorrectly. Please review before saving.</p>
      </div>

      <div className="flex flex-col lg:flex-row gap-8">
         {/* Original Document Preview - Left */}
          <div className="w-full lg:w-1/3">
             <Card className="border-slate-200 shadow-sm h-full bg-slate-100 p-4">
                <div className="w-full h-full min-h-[400px] bg-white border border-slate-200 shadow-sm relative overflow-hidden">
                   {previewUrl ? (
                     <img src={previewUrl} alt="Original Document" className="w-full h-full object-contain" />
                   ) : (
                     <>
                       <div className="absolute inset-0 flex items-center justify-center text-slate-300">
                          <FileImage className="w-16 h-16 opacity-50" />
                       </div>
                       <div className="relative z-10 w-full h-full border border-dashed border-slate-200 flex items-center justify-center">
                          <span className="text-sm text-slate-400 font-medium">Original Document</span>
                       </div>
                     </>
                   )}
                </div>
             </Card>
          </div>

         {/* Extracted Data - Right */}
         <div className="flex-1 flex flex-col">
            <Card className="border-medical-200 shadow-md flex-1">
               <CardHeader className="bg-medical-50 border-b border-medical-100 rounded-t-xl py-4 flex flex-row items-center justify-between">
                  <CardTitle className="text-xl text-medical-900 flex items-center gap-2">
                     <FileText className="w-6 h-6 text-medical-600" />
                     {activeDoc?.type || 'Prescription'}
                  </CardTitle>
                  <Badge variant="outline" className="bg-white">{activeDoc?.date}</Badge>
               </CardHeader>
               
               <CardContent className="p-6 space-y-6">
                   {activeDoc?.extractedFields.map((field, idx) => {
                     const isHighConfidence = field.confidence > 90;
                     return (
                        <div key={idx} className="bg-slate-50 border border-slate-200 p-4 rounded-xl flex flex-col md:flex-row md:items-center gap-4 transition-colors focus-within:border-medical-400 focus-within:ring-1 focus-within:ring-medical-400">
                           <div className="w-48 shrink-0">
                              <label className="text-sm font-bold text-slate-500 uppercase tracking-wider">{field.label}</label>
                           </div>
                           <div className="flex-1 relative">
                              <input 
                                 type="text" 
                                 value={field.value} 
                                 onChange={(e) => {
                                    if (activeDoc) {
                                       const newFields = [...activeDoc.extractedFields];
                                       newFields[idx].value = e.target.value;
                                       setActiveDoc({...activeDoc, extractedFields: newFields});
                                    }
                                 }}
                                 className="w-full bg-white border border-slate-300 rounded-lg px-4 py-3 text-lg font-medium text-slate-900 focus:outline-none"
                              />
                           </div>
                           <div className="shrink-0 flex items-center justify-end w-32">
                              {isHighConfidence ? (
                                 <Badge variant="success" className="bg-success-100 text-success-800 border-none font-semibold">
                                    <span className="w-2 h-2 rounded-full bg-success-500 mr-2"></span> {field.confidence}%
                                 </Badge>
                              ) : (
                                 <Badge variant="warning" className="bg-warning-100 text-warning-800 border-none font-semibold flex items-center">
                                    <AlertTriangle className="w-3.5 h-3.5 mr-1" /> Verify ({field.confidence}%)
                                 </Badge>
                              )}
                           </div>
                        </div>
                     )
                  })}
               </CardContent>
            </Card>

            <div className="flex justify-end gap-4 pt-8">
               <Button variant="outline" size="lg" className="py-6 px-8 text-lg" onClick={() => setCurrentStep('UPLOAD_MODE_SELECT')}>Discard</Button>
               <Button size="lg" className="py-6 px-12 text-lg bg-medical-700 hover:bg-medical-800" onClick={saveDocument}>
                  Confirm & Save <CheckCircle2 className="w-5 h-5 ml-2" />
               </Button>
            </div>
         </div>
      </div>
    </div>
  );

  const renderFinish = () => (
     <div className="max-w-2xl mx-auto py-12 text-center space-y-8 animate-in fade-in slide-in-from-bottom-8">
      <div className="mx-auto w-24 h-24 bg-medical-100 text-medical-700 rounded-full flex items-center justify-center">
         <Activity className="w-12 h-12" />
      </div>
      
      <div className="space-y-4">
         <h2 className="text-4xl font-bold text-medical-950">Your medical history is ready.</h2>
         <p className="text-xl text-slate-600 max-w-lg mx-auto">
            We've securely combined your pre-consultation answers with your uploaded documents.
         </p>
      </div>

      <Card className="max-w-md mx-auto shadow-sm border-slate-200 text-left">
         <CardContent className="p-6 space-y-4">
            <div className="flex items-center justify-between">
               <span className="text-lg font-medium text-slate-800">Patient History</span>
               <Badge variant="success" className="text-sm px-3 py-1 flex gap-1"><Check className="w-4 h-4"/> Completed</Badge>
            </div>
            <div className="h-px bg-slate-100 w-full"></div>
            <div className="flex items-center justify-between">
               <span className="text-lg font-medium text-slate-800">Medical Documents</span>
               <Badge variant="success" className="text-sm px-3 py-1 flex gap-1"><Check className="w-4 h-4"/> {state.documents.length} Processed</Badge>
            </div>
         </CardContent>
      </Card>
      
      <div className="pt-8 flex flex-col sm:flex-row gap-4 justify-center">
         <Link to="/patient/review">
            <Button size="lg" className="w-full py-6 text-lg bg-medical-700 hover:bg-medical-800">
               Review & Submit Case <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
         </Link>
      </div>
    </div>
  );


  return (
    <div className="min-h-[75vh] py-6">
      {currentStep === 'HOME' && renderHome()}
      {currentStep === 'UPLOAD_MODE_SELECT' && renderUploadModeSelect()}
      {currentStep === 'SCANNING' && renderScanning()}
      {currentStep === 'UPLOADING' && renderUploading()}
      {currentStep === 'PREVIEW' && renderPreview()}
      {currentStep === 'PROCESSING' && renderProcessing()}
      {currentStep === 'VERIFY' && renderVerify()}
      {currentStep === 'FINISH' && renderFinish()}
    </div>
  )
}

