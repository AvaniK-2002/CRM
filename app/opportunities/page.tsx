'use client';

import { useState } from 'react';
import { useCRMStore } from '@/lib/store';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Plus, Search, LayoutGrid, Table } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { OpportunityTable } from '@/components/opportunities/opportunity-table';
import { OpportunityKanban } from '@/components/opportunities/opportunity-kanban';
import { OpportunityDialog } from '@/components/opportunities/opportunity-dialog';

export default function OpportunitiesPage() {
  const [search, setSearch] = useState('');
  const [dialogOpen, setDialogOpen] = useState(false);
  const opportunities = useCRMStore((state) => state.opportunities);

  const filteredOpportunities = opportunities.filter(
    (opp) =>
      opp.title.toLowerCase().includes(search.toLowerCase()) ||
      opp.company?.name.toLowerCase().includes(search.toLowerCase()) ||
      opp.sector?.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* Header Section */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold">Opportunities</h1>
          <p className="text-muted-foreground text-sm sm:text-base">Track and manage your sales pipeline</p>
        </div>
        <Button onClick={() => setDialogOpen(true)} className="w-full sm:w-auto">
          <Plus className="mr-2 h-4 w-4" />
          <span className="hidden sm:inline">Add Opportunity</span>
          <span className="sm:hidden">Add</span>
        </Button>
      </div>

      {/* Search Section */}
      <div className="relative">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          placeholder="Search opportunities..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="pl-10"
        />
      </div>

      {/* View Toggle Tabs */}
      <Tabs defaultValue="kanban" className="space-y-4">
        <TabsList className="grid w-full grid-cols-2 sm:w-auto">
          <TabsTrigger value="kanban" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
            <LayoutGrid className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Kanban View</span>
            <span className="sm:hidden">Kanban</span>
          </TabsTrigger>
          <TabsTrigger value="table" className="flex items-center gap-1 sm:gap-2 text-xs sm:text-sm">
            <Table className="h-3 w-3 sm:h-4 sm:w-4" />
            <span className="hidden sm:inline">Table View</span>
            <span className="sm:hidden">Table</span>
          </TabsTrigger>
        </TabsList>

        <TabsContent value="kanban">
          <OpportunityKanban opportunities={filteredOpportunities} />
        </TabsContent>

        <TabsContent value="table">
          <OpportunityTable opportunities={filteredOpportunities} />
        </TabsContent>
      </Tabs>

      <OpportunityDialog open={dialogOpen} onOpenChange={setDialogOpen} />
    </div>
  );
}
