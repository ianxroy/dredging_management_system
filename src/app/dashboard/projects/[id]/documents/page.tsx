
import { getProjects } from "@/app/actions";
import { ArrowLeft, Construction, FileText, FolderSearch, Image, Paperclip } from "lucide-react";
import { notFound } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";

export default async function ProjectDocumentsPage({ params }: { params: { id: string } }) {
  const projects = await getProjects();
  const project = projects.find((p) => p.id === params.id);

  if (!project) {
    return notFound();
  }

  const initialDocs = project.initialDocuments || [];
  const updateDocs = project.progressUpdates
    .filter(update => update.attachmentUrl)
    .map(update => ({
      url: update.attachmentUrl!,
      type: 'Progress Update Attachment',
      context: `${update.remarkCategory} - ${update.remarkSubCategory}`,
      date: update.date,
    }));
    
  const allDocs = [...initialDocs, ...updateDocs];

  const getFileIcon = (type: string) => {
    if (type.toLowerCase().includes('picture')) return <Image className="h-5 w-5" />;
    if (type.toLowerCase().includes('letter')) return <FileText className="h-5 w-5" />;
    return <Paperclip className="h-5 w-5" />;
  }

  const getFileNameFromUrl = (url: string) => {
    try {
        const decodedUrl = decodeURIComponent(url);
        const urlPath = new URL(decodedUrl).pathname;
        const fileName = urlPath.substring(urlPath.lastIndexOf('/') + 1);
        const cleanFileName = fileName.split('?')[0]; // Remove query params
        // Remove UUID-like prefixes
        return cleanFileName.replace(/^[a-zA-Z0-9-]{36}-/, '').replace(/^[a-zA-Z0-9]{20,}-/,'');
    } catch (e) {
        return "document.pdf"; // Fallback
    }
  };


  return (
    <div className="space-y-6">
      <div>
        <Button variant="outline" size="sm" asChild>
          <Link href={`/dashboard/projects/${project.id}`}>
            <ArrowLeft className="mr-2 h-4 w-4" />
            Back to Project Details
          </Link>
        </Button>
      </div>

       <Card>
        <CardHeader>
          <CardTitle className="font-headline text-2xl">Document Repository</CardTitle>
          <CardDescription>
            All documents and attachments for the project "{project.name}".
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-8">
            {allDocs.length > 0 ? (
                <div className="space-y-6">
                    <div>
                        <h3 className="text-lg font-semibold mb-2">Initial Request Documents</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                            {initialDocs.map((doc, index) => (
                                <div key={index} className="p-4 border rounded-lg flex items-center justify-between gap-4">
                                    <div className="flex items-center gap-3 overflow-hidden">
                                        <div className="text-muted-foreground flex-shrink-0">{getFileIcon(doc.type)}</div>
                                        <div className="overflow-hidden">
                                            <p className="font-medium truncate" title={getFileNameFromUrl(doc.url)}>{getFileNameFromUrl(doc.url)}</p>
                                            <p className="text-xs text-muted-foreground">{doc.type}</p>
                                        </div>
                                    </div>
                                    <Button size="sm" variant="outline" asChild>
                                        <Link href={doc.url} target="_blank" rel="noopener noreferrer">View</Link>
                                    </Button>
                                </div>
                            ))}
                        </div>
                    </div>
                     <div>
                        <h3 className="text-lg font-semibold mb-2">Progress Update Attachments</h3>
                        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                             {updateDocs.map((doc, index) => (
                                <div key={index} className="p-4 border rounded-lg flex flex-col gap-3">
                                    <div className="flex items-center justify-between gap-4">
                                        <div className="flex items-center gap-3 overflow-hidden">
                                            <div className="text-muted-foreground flex-shrink-0">{getFileIcon(doc.type)}</div>
                                            <div className="overflow-hidden">
                                                 <p className="font-medium truncate" title={getFileNameFromUrl(doc.url)}>{getFileNameFromUrl(doc.url)}</p>
                                                <p className="text-xs text-muted-foreground">{new Date(doc.date).toLocaleDateString()}</p>
                                            </div>
                                        </div>
                                        <Button size="sm" variant="outline" asChild>
                                            <Link href={doc.url} target="_blank" rel="noopener noreferrer">View</Link>
                                        </Button>
                                    </div>
                                    <Badge variant="secondary" className="w-fit">{doc.context}</Badge>
                                </div>
                            ))}
                        </div>
                    </div>
                </div>
            ) : (
             <div className="flex flex-col items-center justify-center text-center py-16 text-muted-foreground">
                <FolderSearch className="h-12 w-12 mb-4" />
                <h3 className="text-xl font-semibold">No Documents Found</h3>
                <p>This project does not have any documents attached yet.</p>
            </div>
            )}
        </CardContent>
      </Card>

    </div>
  );
}

    