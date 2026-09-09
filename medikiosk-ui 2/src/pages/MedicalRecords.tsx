import { useState } from "react"
import { Search, FileText, X, Image as ImageIcon } from "lucide-react"
import { mockOcrResults, getDocumentsForPatient } from "../data/mockData"
import { useSession } from "../context/SessionContext"
import { useAuth } from "../context/AuthContext"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "../components/ui/Card"
import { Button } from "../components/ui/Button"
import { Badge } from "../components/ui/Badge"

export function MedicalRecords() {
  const { state } = useSession();
  const { user } = useAuth();
  const [filter, setFilter] = useState("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedRecord, setSelectedRecord] = useState<any>(null);

  const patient = state.patient;
  const filters = ["All", "Prescriptions", "Lab Reports", "Discharge Summaries", "Other"];

  // Get patient-specific mock documents as fallback
  const patientId = user?.role === "PATIENT" ? user.patientId : null;
  const mockDocs = patientId ? getDocumentsForPatient(patientId) : [];

  // Merge: session documents (from live interaction) + mock documents (from data file)
  const sessionDocIds = new Set(state.documents.map(d => d.id));
  const extraMockDocs = mockDocs.filter(d => !sessionDocIds.has(d.id));

  const allRecords = [
    ...state.documents.map(doc => ({
      id: doc.id,
      title: doc.type,
      type: doc.type,
      date: doc.date,
      description: Object.entries(doc.extractedData).slice(0, 2).map(([k, v]) => `${k}: ${v}`).join(' • ') || 'Document processed',
      sourceDocId: doc.id,
      fields: Object.entries(doc.extractedData).map(([label, value]) => ({ label, value, confidence: 90 })),
    })),
    ...extraMockDocs.map(doc => ({
      id: doc.id,
      title: doc.type,
      type: doc.type,
      date: doc.date,
      description: doc.extractedFields.slice(0, 2).map(f => `${f.label}: ${f.value}`).join(' • ') || 'Document processed',
      sourceDocId: doc.id,
      fields: doc.extractedFields,
    })),
    ...state.healthJourney.map((ev, i) => ({
      id: `journey-${i}`,
      title: ev.title,
      type: 'Consultation',
      date: ev.year,
      description: ev.description || '',
      sourceDocId: null,
      fields: [],
    }))
  ];

  const filteredRecords = allRecords.filter(record => {
    const matchesSearch =
      record.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      record.type.toLowerCase().includes(searchQuery.toLowerCase());

    const recordTypeMap: Record<string, string> = {
      "Prescription": "Prescriptions",
      "Lab Report": "Lab Reports",
      "Discharge Summary": "Discharge Summaries",
      "Consultation": "Consultations",
    };

    const mappedType = recordTypeMap[record.type] || "Other";
    const matchesFilter = filter === "All" || mappedType === filter;

    return matchesSearch && matchesFilter;
  }).reverse();

  const getSourceDoc = (docId: string | null) => {
    if (!docId) return null;
    const fromState = state.documents.find(d => d.id === docId);
    if (fromState) return fromState;
    return mockOcrResults.find(d => d.id === docId) || null;
  };

  const getExtractedFields = (doc: any) => {
    if (!doc) return [];
    if ('extractedData' in doc) {
      return Object.entries(doc.extractedData).map(([label, value]) => ({ label, value: value as string }));
    }
    return (doc as any).extractedFields || [];
  };

  return (
    <div className="max-w-5xl mx-auto space-y-8 animate-in fade-in py-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-4xl font-bold text-medical-950">My Medical Records</h1>
          <p className="text-xl text-slate-600 mt-2">View your previous medical information in one place.</p>
        </div>
        {patient && (
          <Card className="bg-medical-50 border-medical-100 shadow-sm shrink-0">
            <CardContent className="p-4 flex gap-6">
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">Patient</p>
                <p className="font-semibold text-medical-900">{patient.name} ({patient.age})</p>
              </div>
              <div>
                <p className="text-xs font-bold text-slate-500 uppercase tracking-wider">ID</p>
                <p className="font-semibold text-medical-900">{patient.id}</p>
              </div>
            </CardContent>
          </Card>
        )}
      </div>

      <div className="space-y-6 bg-white p-6 rounded-2xl shadow-sm border border-slate-200">
        <div className="flex flex-col sm:flex-row gap-4 items-center justify-between">
          <div className="relative w-full max-w-md">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              <Search className="h-5 w-5 text-slate-400" />
            </div>
            <input
              type="text"
              className="block w-full pl-10 pr-3 py-3 border border-slate-300 rounded-lg bg-slate-50 text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-medical-500 text-lg"
              placeholder="Search medical records..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>

          <div className="flex flex-wrap gap-2 justify-end w-full sm:w-auto">
            {filters.map(f => (
              <button
                key={f}
                onClick={() => setFilter(f)}
                className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors border ${
                  filter === f
                    ? 'bg-medical-700 text-white border-medical-700 shadow-md'
                    : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-50'
                }`}
              >
                {f}
              </button>
            ))}
          </div>
        </div>

        <div className="space-y-4 pt-4 border-t border-slate-100">
          {filteredRecords.length === 0 ? (
            <div className="text-center py-12">
              <FileText className="w-12 h-12 text-slate-300 mx-auto mb-3" />
              <p className="text-slate-500 text-lg">
                {allRecords.length === 0
                  ? "No records yet. Complete your pre-consultation and add medical documents to see your history here."
                  : "No records found matching your search."}
              </p>
            </div>
          ) : (
            filteredRecords.map((record) => (
              <Card
                key={record.id}
                className="cursor-pointer hover:border-medical-400 hover:shadow-md transition-all group"
                onClick={() => setSelectedRecord(record)}
              >
                <CardContent className="p-5 flex items-center justify-between">
                  <div className="flex items-start gap-4">
                    <div className="w-12 h-12 rounded-xl bg-medical-50 text-medical-700 flex items-center justify-center shrink-0 group-hover:bg-medical-100 transition-colors">
                      <FileText className="w-6 h-6" />
                    </div>
                    <div>
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-lg font-bold text-slate-900">{record.title}</h3>
                        <Badge variant="outline" className="text-xs bg-white text-slate-500 border-slate-200 font-semibold uppercase tracking-wider">{record.type}</Badge>
                      </div>
                      <p className="text-slate-600 line-clamp-1">{record.description}</p>
                    </div>
                  </div>
                  <div className="text-right shrink-0 ml-4">
                    <p className="text-sm font-bold text-slate-900">{record.date}</p>
                  </div>
                </CardContent>
              </Card>
            ))
          )}
        </div>
      </div>

      {/* Record Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <Card className="w-full max-w-2xl shadow-2xl border-slate-200 animate-in zoom-in-95 duration-200">
            <CardHeader className="flex flex-row justify-between items-start border-b border-slate-100 bg-slate-50 rounded-t-xl pb-5">
              <div>
                <Badge variant="outline" className="mb-2 bg-white text-medical-700 border-medical-200 font-bold uppercase tracking-wider">
                  {selectedRecord.type}
                </Badge>
                <CardTitle className="text-2xl text-medical-950">{selectedRecord.title}</CardTitle>
                <CardDescription className="text-base text-slate-500 font-medium mt-1">{selectedRecord.date}</CardDescription>
              </div>
              <Button variant="ghost" size="icon" className="hover:bg-slate-200" onClick={() => setSelectedRecord(null)}>
                <X className="w-6 h-6 text-slate-500" />
              </Button>
            </CardHeader>

            <CardContent className="p-6 space-y-6">
              <div>
                <p className="text-slate-800 text-lg leading-relaxed">{selectedRecord.description}</p>
              </div>

              {selectedRecord.sourceDocId && getSourceDoc(selectedRecord.sourceDocId) && (
                <div className="bg-medical-50/50 border border-medical-100 rounded-xl p-5">
                  <h4 className="text-xs font-bold text-medical-800 uppercase tracking-wider mb-4">
                    Information from this record
                  </h4>
                  <div className="grid grid-cols-2 gap-4">
                    {getExtractedFields(getSourceDoc(selectedRecord.sourceDocId)).map((field: any, idx: number) => (
                      <div key={idx} className="bg-white p-3 rounded-lg border border-slate-200 shadow-sm">
                        <p className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-1">{field.label}</p>
                        <p className="font-semibold text-slate-900">{field.value}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <div className="pt-4 flex justify-between items-center border-t border-slate-100">
                <div></div>
                <div className="flex gap-3">
                  <Button variant="outline" size="lg" onClick={() => setSelectedRecord(null)}>Close</Button>
                  {selectedRecord.sourceDocId && (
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
