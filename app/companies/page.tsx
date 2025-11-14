'use client';

import { useState } from 'react';
import { useCRMStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search } from 'lucide-react';
import { Card } from '@/components/ui/card';

export default function CompaniesPage() {
  const [search, setSearch] = useState('');
  const companies = useCRMStore((state) => state.companies);

  const filteredCompanies = companies.filter(
    (company) =>
      company.name.toLowerCase().includes(search.toLowerCase()) ||
      company.industry?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Companies</h1>
          <p className="text-muted-foreground text-sm sm:text-base">Manage your business relationships</p>
        </div>
        <Button className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          Add Company
        </Button>
      </div>

      {/* Search Section */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search companies..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* Companies Grid */}
      <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
        {filteredCompanies.map((company) => (
          <Card key={company.id} className="p-4 sm:p-6 hover:shadow-lg transition-shadow cursor-pointer">
            <h3 className="text-base sm:text-lg font-semibold mb-2 line-clamp-2">{company.name}</h3>
            <p className="text-sm text-muted-foreground mb-2 line-clamp-1">{company.industry || 'No industry specified'}</p>
            <p className="text-sm mb-2 line-clamp-1">{company.city}, {company.country}</p>
            {company.website && (
              <a 
                href={company.website} 
                className="text-sm text-blue-500 hover:underline line-clamp-1 block" 
                target="_blank" 
                rel="noopener noreferrer"
              >
                {company.website}
              </a>
            )}
          </Card>
        ))}
      </div>

      {/* Empty State */}
      {filteredCompanies.length === 0 && (
        <div className="text-center py-12">
          <div className="mx-auto w-24 h-24 bg-muted rounded-full flex items-center justify-center mb-4">
            <Search className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-lg font-semibold mb-2">No companies found</h3>
          <p className="text-muted-foreground mb-4">
            {search ? 'Try adjusting your search query' : 'Get started by adding your first company'}
          </p>
          {!search && (
            <Button>
              <Plus className="mr-2 h-4 w-4" />
              Add Your First Company
            </Button>
          )}
        </div>
      )}
    </div>
  );
}
