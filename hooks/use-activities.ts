'use client';

import { useState, useEffect } from 'react';
import { supabase } from '@/lib/supabase';
import { Activity } from '@/types';

export function useActivities() {
  const [activities, setActivities] = useState<Activity[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;

    async function fetchActivities() {
      try {
        setLoading(true);
        const { data, error } = await supabase
          .from('activities')
          .select(`
            *,
            contact:contacts(id, first_name, last_name),
            company:companies(id, name),
            opportunity:opportunities(id, title)
          `)
          .order('start_time', { ascending: true });

        if (error) throw error;

        if (isMounted) {
          setActivities(data || []);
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

    fetchActivities();

    // Set up real-time subscription
    const subscription = supabase
      .channel('activities_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'activities'
        },
        (payload) => {
          console.log('Real-time activity change received:', payload);
          
          if (payload.eventType === 'INSERT') {
            const newActivity = payload.new as Activity;
            setActivities(prev => [
              {
                ...newActivity,
                contact: payload.new.contact,
                company: payload.new.company,
                opportunity: payload.new.opportunity
              },
              ...prev
            ]);
          } else if (payload.eventType === 'UPDATE') {
            const updatedActivity = payload.new as Activity;
            setActivities(prev =>
              prev.map(activity =>
                activity.id === updatedActivity.id
                  ? {
                      ...updatedActivity,
                      contact: payload.new.contact,
                      company: payload.new.company,
                      opportunity: payload.new.opportunity
                    }
                  : activity
              )
            );
          } else if (payload.eventType === 'DELETE') {
            const deletedId = payload.old.id;
            setActivities(prev => prev.filter(activity => activity.id !== deletedId));
          }
        }
      )
      .subscribe();

    return () => {
      isMounted = false;
      subscription.unsubscribe();
    };
  }, []);

  const addActivity = async (activityData: Omit<Activity, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('activities')
        .insert([{
          ...activityData,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString()
        }])
        .select(`
          *,
          contact:contacts(id, first_name, last_name),
          company:companies(id, name),
          opportunity:opportunities(id, title)
        `)
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to add activity');
      throw err;
    }
  };

  const updateActivity = async (id: string, activityData: Omit<Activity, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const { data, error } = await supabase
        .from('activities')
        .update({
          ...activityData,
          updated_at: new Date().toISOString()
        })
        .eq('id', id)
        .select(`
          *,
          contact:contacts(id, first_name, last_name),
          company:companies(id, name),
          opportunity:opportunities(id, title)
        `)
        .single();

      if (error) throw error;
      return data;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update activity');
      throw err;
    }
  };

  const deleteActivity = async (id: string) => {
    try {
      const { error } = await supabase
        .from('activities')
        .delete()
        .eq('id', id);

      if (error) throw error;
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete activity');
      throw err;
    }
  };

  return {
    activities,
    loading,
    error,
    addActivity,
    updateActivity,
    deleteActivity
  };
}