'use client';

import { useState } from 'react';
import { useCRMStore } from '@/lib/store';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Upload, FileJson, FileSpreadsheet, Download } from 'lucide-react';
import { Alert, AlertDescription } from '@/components/ui/alert';

export default function ImportPage() {
  const [importing, setImporting] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const importData = useCRMStore((state) => state.importData);

  const handleFileUpload = async (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setImporting(true);
    setResult(null);

    try {
      const text = await file.text();
      let data;

      if (file.name.endsWith('.json')) {
        data = JSON.parse(text);
      } else if (file.name.endsWith('.csv')) {
        data = parseCSV(text);
      } else {
        throw new Error('Unsupported file format');
      }

      await importData(data);
      setResult('Data imported successfully!');
    } catch (error) {
      setResult(`Error: ${error instanceof Error ? error.message : 'Unknown error'}`);
    } finally {
      setImporting(false);
    }
  };

  const parseCSV = (text: string) => {
    const lines = text.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const data: any = { companies: [], contacts: [], opportunities: [] };

    for (let i = 1; i < lines.length; i++) {
      if (!lines[i].trim()) continue;
      const values = lines[i].split(',').map(v => v.trim());
      const row: any = {};
      headers.forEach((header, index) => {
        row[header] = values[index];
      });

      if (row.company_name) {
        data.companies.push({
          name: row.company_name,
          industry: row.industry,
          website: row.website,
          phone: row.company_phone,
          city: row.city,
          country: row.country,
        });
      }

      if (row.first_name && row.last_name) {
        data.contacts.push({
          first_name: row.first_name,
          last_name: row.last_name,
          email: row.email,
          phone: row.phone,
          position: row.position,
        });
      }
    }

    return data;
  };

  const downloadSampleCSV = () => {
    const csv = `first_name,last_name,email,phone,position,company_name,industry,website,company_phone,city,country
John,Doe,john@example.com,+1234567890,CEO,Acme Corp,Technology,https://acme.com,+1234567891,New York,USA
Jane,Smith,jane@example.com,+1234567892,CTO,Tech Inc,Software,https://tech.com,+1234567893,San Francisco,USA`;

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-import.csv';
    a.click();
    URL.revokeObjectURL(url);
  };

  const downloadSampleJSON = () => {
    const json = {
      companies: [
        {
          name: 'Acme Corp',
          industry: 'Technology',
          website: 'https://acme.com',
          phone: '+1234567890',
          city: 'New York',
          country: 'USA',
        },
      ],
      contacts: [
        {
          first_name: 'John',
          last_name: 'Doe',
          email: 'john@example.com',
          phone: '+1234567890',
          position: 'CEO',
        },
      ],
      opportunities: [
        {
          title: 'Enterprise Deal',
          amount: 50000,
          forecast_amount: 50000,
          status: 'lead',
          sector: 'Technology',
          priority: 'high',
          probability: 50,
          owner: 'Sales Team',
        },
      ],
    };

    const blob = new Blob([JSON.stringify(json, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'sample-import.json';
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl sm:text-3xl font-bold">Import Data</h1>
        <p className="text-muted-foreground text-sm sm:text-base">Upload CSV or JSON files to import contacts, companies, and opportunities</p>
      </div>

      {/* Import Cards */}
      <div className="grid gap-4 sm:gap-6 grid-cols-1 lg:grid-cols-2">
        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <FileSpreadsheet className="h-4 w-4 sm:h-5 sm:w-5" />
              CSV Import
            </CardTitle>
            <CardDescription className="text-sm">Upload a CSV file with your data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" onClick={downloadSampleCSV} className="w-full">
              <Download className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Download Sample CSV</span>
              <span className="sm:hidden">Sample CSV</span>
            </Button>
            <div className="relative">
              <Input
                type="file"
                accept=".csv"
                onChange={handleFileUpload}
                disabled={importing}
                className="cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                id="csv-upload"
              />
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="pb-4">
            <CardTitle className="flex items-center gap-2 text-base sm:text-lg">
              <FileJson className="h-4 w-4 sm:h-5 sm:w-5" />
              JSON Import
            </CardTitle>
            <CardDescription className="text-sm">Upload a JSON file with structured data</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button variant="outline" onClick={downloadSampleJSON} className="w-full">
              <Download className="mr-2 h-4 w-4" />
              <span className="hidden sm:inline">Download Sample JSON</span>
              <span className="sm:hidden">Sample JSON</span>
            </Button>
            <div className="relative">
              <Input
                type="file"
                accept=".json"
                onChange={handleFileUpload}
                disabled={importing}
                className="cursor-pointer file:mr-4 file:py-2 file:px-4 file:rounded-lg file:border-0 file:bg-primary file:text-primary-foreground hover:file:bg-primary/90"
                id="json-upload"
              />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Result Alert */}
      {result && (
        <Alert>
          <AlertDescription>{result}</AlertDescription>
        </Alert>
      )}

      {/* Guidelines */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base sm:text-lg">Import Guidelines</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          <div>
            <h3 className="font-semibold mb-2 text-sm sm:text-base">CSV Format</h3>
            <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-muted-foreground">
              <li>First row must contain column headers</li>
              <li>Required fields for contacts: first_name, last_name</li>
              <li>Required fields for companies: company_name</li>
              <li>Optional fields: email, phone, position, industry, website, etc.</li>
            </ul>
          </div>
          <div>
            <h3 className="font-semibold mb-2 text-sm sm:text-base">JSON Format</h3>
            <ul className="list-disc list-inside space-y-1 text-xs sm:text-sm text-muted-foreground">
              <li>Root object should contain companies, contacts, and/or opportunities arrays</li>
              <li>Each array item should be an object with appropriate fields</li>
              <li>Download the sample JSON to see the exact structure</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

function Input({ className, ...props }: React.InputHTMLAttributes<HTMLInputElement> & { className?: string }) {
  return <input className={className} {...props} />;
}
