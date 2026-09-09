import { useState } from "react"
import { useSession } from "../context/SessionContext"
import { mockOcrResults, getPatientById } from "../data/mockData"
import { useAuth } from "../context/AuthContext"
import { Plus, ArrowRight, FileText, CheckCircle2, Image as ImageIcon, X } from "lucide-react"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card"
import { Badge } from "../components/ui/Badge"
import { Button } from "../components/ui/Button"

export function HealthJourney() {
  const { state } = useSession();
  const { user } = useAuth();
  const [selectedEvent, setSelectedEvent] = useState<any>(null);

  // Prefer session journey; fall back to patient's mock timeline
  const patientRecord = user?.role === "PATIENT" ? getPatientById(user.patientId) : null;
  const journeyEvents: any[] = state.healthJourney.length > 0
    ? state.healthJourney
    : (patientRecord?.timeline ?? []);

  const getSourceDoc = (docId: string | null) => {
    if (!docId) return null;
    const fromState = state.documents.find(d => d.id === docId);
    if (fromState) return fromState;
    // Fallback for mock data that might not be in state
    const fromMock = mockOcrResults.find(d => d.id === docId);
    if (fromMock) return fromMock;
    return null;
  };

  const renderComparison = () => (
    <Card className="mb-12 shadow-sm border-medical-200 bg-medical-50/30">
      <CardHeader className="border-b border-medical-100 pb-4">
        <CardTitle className="text-xl text-medical-900">Previous vs Current</CardTitle>
        <CardDescription>A quick summary of what has changed since your last visit.</CardDescription>
      </CardHeader>
      <CardContent className="pt-6">
        <div className="flex flex-col md:flex-row gap-8 relative">
          {/* Previous */}
          <div className="flex-1 space-y-4">
            <h4 className="font-bold text-slate-500 uppercase tracking-widest text-sm">Previous Visit (12 July 2026)</h4>
            <div className="bg-white p-4 rounded-xl border border-slate-200">
               <p className="text-sm font-semibold text-slate-500 mb-2">Current medication:</p>
               <ul className="space-y-1 text-slate-900 font-medium">
                  <li>• Metformin 500 mg</li>
               </ul>
            </div>
          </div>

          {/* Divider */}
          <div className="hidden md:flex items-center justify-center px-4">
            <ArrowRight className="w-8 h-8 text-slate-300" />
          </div>

          {/* Current */}
          <div className="flex-1 space-y-4">
            <h4 className="font-bold text-medical-700 uppercase tracking-widest text-sm">Current Visit (25 August 2026)</h4>
            <div className="bg-white p-4 rounded-xl border border-medical-200 shadow-sm ring-1 ring-medical-100">
               <p className="text-sm font-semibold text-slate-500 mb-2">Current medication:</p>
               <ul className="space-y-1 text-slate-900 font-medium">
                  <li>• Metformin 500 mg</li>
                  <li className="text-medical-700 font-bold flex items-center gap-2">
                     • Amlodipine 5 mg <Badge variant="success" className="text-[10px] h-5 px-1.5">+ New</Badge>
                  </li>
               </ul>
            </div>
          </div>
        </div>

        <div className="mt-6 flex items-center gap-3 bg-medical-100/50 text-medical-800 p-3 rounded-lg border border-medical-100">
          <Plus className="w-5 h-5 shrink-0" />
          <p className="font-semibold text-sm">New medication: Amlodipine 5 mg added for blood pressure control.</p>
        </div>
      </CardContent>
    </Card>
  );

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in py-6">
      <div className="text-center space-y-2 mb-8">
        <h1 className="text-4xl font-bold text-medical-950">My Health Journey</h1>
        <p className="text-xl text-slate-600">Your digital health timeline.</p>
      </div>

      {renderComparison()}

      <div className="relative pl-4 md:pl-8 py-8 space-y-12">
        {/* Vertical Line */}
        <div className="absolute top-0 bottom-0 left-[27px] md:left-[43px] w-1 bg-medical-100 rounded-full"></div>

        {journeyEvents.length === 0 && (
          <div className="text-center py-16 text-slate-400 ml-16">
            <p className="text-lg font-medium">No health history recorded yet.</p>
            <p className="text-sm mt-1">Your health journey will appear here after your consultation.</p>
          </div>
        )}

        {journeyEvents.map((event, index) => {
          const isLatest = index === journeyEvents.length - 1;

          return (
            <div key={event.id} className="relative flex items-start group">
              {/* Timeline dot */}
              <div className="absolute left-[11px] md:left-[27px] top-6 w-9 h-9 rounded-full border-4 border-white bg-medical-500 shadow-sm flex items-center justify-center shrink-0 z-10 transition-transform group-hover:scale-110">
                 {isLatest && <div className="absolute inset-0 rounded-full bg-medical-400 animate-ping opacity-50"></div>}
                 <div className="w-2.5 h-2.5 bg-white rounded-full"></div>
              </div>

              {/* Year Label */}
              <div className="hidden md:block w-32 shrink-0 pt-7 text-right pr-12">
                <span className={`text-2xl font-bold ${isLatest ? 'text-medical-700' : 'text-slate-400'}`}>
                   {event.year}
                </span>
              </div>

              {/* Event Card */}
              <div className="flex-1 ml-16 md:ml-0">
                 {/* Mobile Year Label */}
                 <div className="md:hidden mb-2 text-xl font-bold text-slate-400">{event.year}</div>
                 
                 <Card 
                   className={`cursor-pointer transition-all hover:shadow-md group-hover:border-medical-400 ${
                     isLatest ? 'border-medical-300 shadow-md ring-1 ring-medical-100 bg-medical-50/30' : 'border-slate-200 bg-white'
                   }`}
                   onClick={() => setSelectedEvent(event)}
                 >
                    <CardContent className="p-6">
                       <div className="flex justify-between items-start mb-3">
                          <Badge variant={isLatest ? "default" : "outline"} className={`uppercase tracking-widest font-bold text-xs ${isLatest ? 'bg-medical-700 text-white' : 'text-slate-500 bg-slate-50'}`}>
                             {event.type}
                          </Badge>
                          <span className="text-sm font-semibold text-slate-400">{event.date}</span>
                       </div>
                       <h3 className={`text-xl font-bold mb-2 ${isLatest ? 'text-medical-950' : 'text-slate-800'}`}>
                          {event.title}
                       </h3>
                       <p className="text-slate-600 text-lg leading-relaxed">
                          {event.description}
                       </p>
                       
                       {/* Embedded summary for latest event */}
                       {isLatest && (
                          <div className="mt-6 pt-4 border-t border-medical-200">
                             <div className="flex items-center gap-6">
                                <div className="flex items-center gap-2 text-success-700 font-semibold text-sm">
                                   <CheckCircle2 className="w-4 h-4" /> History Complete
                                </div>
                                <div className="flex items-center gap-2 text-success-700 font-semibold text-sm">
                                   <CheckCircle2 className="w-4 h-4" /> 3 Documents Processed
                                </div>
                             </div>
                             <Button size="sm" className="mt-4 bg-medical-700 hover:bg-medical-800">
                                View Current Summary
                             </Button>
                          </div>
                       )}

                       {/* Source Document Indicator */}
                       {!isLatest && event.sourceDocId && (
                          <div className="mt-4 flex items-center gap-2 text-medical-600 text-sm font-semibold">
                             <FileText className="w-4 h-4" />
                             Source: {getSourceDoc(event.sourceDocId)?.type}
                          </div>
                       )}
                    </CardContent>
                 </Card>
              </div>
            </div>
          );
        })}
      </div>

      {/* Record Detail Modal */}
      {selectedEvent && (
         <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
            <Card className="w-full max-w-2xl shadow-2xl border-slate-200 animate-in zoom-in-95 duration-200">
               <CardHeader className="flex flex-row justify-between items-start border-b border-slate-100 bg-slate-50 rounded-t-xl pb-5">
                  <div>
                     <Badge variant="outline" className="mb-2 bg-white text-medical-700 border-medical-200 font-bold uppercase tracking-wider">
                        {selectedEvent.type}
                     </Badge>
                     <CardTitle className="text-2xl text-medical-950">{selectedEvent.title}</CardTitle>
                     <CardDescription className="text-base text-slate-500 font-medium mt-1">{selectedEvent.date}</CardDescription>
                  </div>
                  <Button variant="ghost" size="icon" className="hover:bg-slate-200" onClick={() => setSelectedEvent(null)}>
                     <X className="w-6 h-6 text-slate-500" />
                  </Button>
               </CardHeader>
               
               <CardContent className="p-6 space-y-6">
                  <div>
                     <p className="text-slate-800 text-lg leading-relaxed">{selectedEvent.description}</p>
                  </div>

                  {/* Extract data if source exists */}
                  {selectedEvent.sourceDocId && getSourceDoc(selectedEvent.sourceDocId) && (
                     <div className="bg-medical-50/50 border border-medical-100 rounded-xl p-5">
                        <h4 className="text-xs font-bold text-medical-800 uppercase tracking-wider mb-4 flex items-center gap-2">
                           Extracted Information
                        </h4>
                        <div className="grid grid-cols-2 gap-4">
                           {(() => {
                              const doc = getSourceDoc(selectedEvent.sourceDocId);
                              if (!doc) return null;
                              
                              let fields = [];
                              if ('extractedData' in doc) {
                                 fields = Object.entries(doc.extractedData).map(([k,v]) => ({ label: k, value: v as string }));
                              } else {
                                 fields = (doc as any).extractedFields || [];
                              }

                              return fields.map((field: any, idx: number) => (
                                 <div key={idx} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                                    <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{field.label}</p>
                                    <p className="font-semibold text-slate-900">{field.value}</p>
                                 </div>
                              ));
                           })()}
                        </div>
                     </div>
                  )}

                  <div className="pt-4 flex justify-between items-center border-t border-slate-100">
                     {selectedEvent.sourceDocId ? (
                        <div className="flex flex-col">
                           <span className="text-xs font-bold text-slate-400 uppercase tracking-wider mb-1">Source Document</span>
                           <Badge variant="secondary" className="text-sm px-3 py-1 bg-slate-100 text-slate-700 hover:bg-slate-200 cursor-default">
                              <FileText className="w-3.5 h-3.5 mr-1.5" />
                              {getSourceDoc(selectedEvent.sourceDocId)?.type}
                           </Badge>
                        </div>
                     ) : (
                        <div></div>
                     )}
                     
                     <div className="flex gap-3 mt-4 sm:mt-0">
                        <Button variant="outline" size="lg" onClick={() => setSelectedEvent(null)}>Close</Button>
                        {selectedEvent.sourceDocId && (
                           <Button size="lg" className="bg-medical-700 hover:bg-medical-800">
                              <ImageIcon className="w-5 h-5 mr-2" /> View Original
                           </Button>
                        )}
                     </div>
                  </div>
               </CardContent>
            </Card>
         </div>
      )}
    </div>
  )
}
