'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Opportunity } from '@/types';

export function useOpportunities() {
  const [opportunities, setOpportunities] = useState<Opportunity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchOpportunities() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('opportunities')
          .select(`
            *,
            company:companies(id, name),
            contact:contacts(id, first_name, last_name)
          `)
          .order('created_at', { ascending: false });

        if (error) throw error;

        if (isMounted) {
          setOpportunities(data || []);
          setError(null);
        }
      } catch (err) {
        if (isMounted) {
          setError(err instanceof Error ? err.message : 'An error occurred');
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchOpportunities();

    // Set up real-time subscription
    const subscription = supabase
      .channel('opportunities_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'opportunities'
        },
        (payload) => {
          console.log('Real-time change received:', payload);
          
          if (payload.eventType === 'INSERT') {
            const newOpportunity = payload.new as Opportunity;
            setOpportunities(prev => [
              {
                ...newOpportunity,
                company: payload.new.company,
                contact: payload.new.contact
              },
              ...prev
            ]);
          } else if (payload.eventType === 'UPDATE') {
            const updatedOpportunity = payload.new as Opportunity;
            setOpportunities(prev =>
              prev.map(opp =>
                opp.id === updatedOpportunity.id
                  ? {
                      ...updatedOpportunity,
                      company: payload.new.company,
                      contact: payload.new.contact
                    }
                  : opp
              )
            );
          } else if (payload.eventType === 'DELETE') {
            const deletedId = payload.old.id;
            setOpportunities(prev => prev.filter(opp => opp.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const addOpportunity = async (opportunityData: Omit<Opportunity, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('opportunities')
        .insert([{
          ...opportunityData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select(`
          *,
          company:companies(id, name),
          contact:contacts(id, first_name, last_name)
        `)
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add opportunity');
      throw err;
    }
  };

  const updateOpportunity = async (id: string, opportunityData: Omit<Opportunity, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('opportunities')
        .update({
          ...opportunityData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select(`
          *,
          company:companies(id, name),
          contact:contacts(id, first_name, last_name)
        `)
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update opportunity');
      throw err;
    }
  };

  const deleteOpportunity = async (id: string) => {
    try {
      const { error } = await supabase
        .from('opportunities')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete opportunity');
      throw err;
    }
  };

  return {
    opportunities,
    loading,
    error,
    addOpportunity,
    updateOpportunity,
    deleteOpportunity
  };
}