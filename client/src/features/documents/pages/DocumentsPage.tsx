import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

const documents = [
  { title: "Training Policy", type: "PDF", updated: "2 hrs ago" },
  { title: "Compliance Checklist", type: "DOCX", updated: "Yesterday" },
  { title: "Annual Report", type: "PDF", updated: "3 days ago" },
];

export default function DocumentsPage() {
  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-semibold text-slate-900">Documents</h1>
          <p className="text-sm text-slate-600">Access shared files and policy documents.</p>
        </div>
        <Button className="bg-emerald-600 hover:bg-emerald-700">Upload File</Button>
      </div>

      <div className="space-y-3">
        {documents.map((document) => (
          <Card key={document.title}>
            <CardContent className="flex items-center justify-between py-4">
              <div>
                <h3 className="font-medium text-slate-900">{document.title}</h3>
                <p className="text-sm text-slate-600">{document.type} • Updated {document.updated}</p>
              </div>
              <Button variant="outline">Open</Button>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}