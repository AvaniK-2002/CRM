'use client';

import { useCRMStore } from '@/lib/store';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { 
  DollarSign, 
  Target, 
  TrendingUp, 
  TrendingDown, 
  Calendar, 
  Users,
  Activity,
  Eye,
  Clock,
  ArrowUpRight,
  ArrowDownRight,
  Zap,
  Star,
  RefreshCw,
  AlertCircle,
  CheckCircle,
  XCircle,
  Filter,
  Search,
  Bell
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  ResponsiveContainer, 
  XAxis, 
  YAxis, 
  Tooltip,
  LineChart,
  Line,
  Area,
  AreaChart,
  RadialBarChart,
  RadialBar
} from 'recharts';
import { format, subDays, addDays, isToday, isTomorrow, isPast } from 'date-fns';
import { useEffect, useState, useMemo } from 'react';

export default function Dashboard() {
  const opportunities = useCRMStore((state) => state.opportunities);
  const activities = useCRMStore((state) => state.activities);
  const expenses = useCRMStore((state) => state.expenses);
  const contacts = useCRMStore((state) => state.contacts);
  const companies = useCRMStore((state) => state.companies);
  const subscribeToRealtime = useCRMStore((state) => state.subscribeToRealtime);
  const loading = useCRMStore((state) => state.loading);

  const [lastUpdated, setLastUpdated] = useState(new Date());
  const [animateCards, setAnimateCards] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [selectedTimeframe, setSelectedTimeframe] = useState('30d');
  const [notifications, setNotifications] = useState(0);

  useEffect(() => {
    // Set up real-time subscriptions
    subscribeToRealtime();
    setLastUpdated(new Date());
    
    // Trigger card animations
    const timer = setTimeout(() => setAnimateCards(true), 100);
    return () => clearTimeout(timer);
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    setTimeout(() => {
      subscribeToRealtime();
      setLastUpdated(new Date());
      setRefreshing(false);
    }, 1000);
  };

  // Enhanced metrics calculations
  const metrics = useMemo(() => {
    const totalOpportunities = opportunities.length;
    const wonOpportunities = opportunities.filter(o => o.status === 'won').length;
    const lostOpportunities = opportunities.filter(o => o.status === 'lost').length;
    const qualifiedOpportunities = opportunities.filter(o => ['qualified', 'proposal', 'negotiation'].includes(o.status)).length;
    
    const totalRevenue = opportunities.filter(o => o.status === 'won').reduce((sum, o) => sum + Number(o.amount), 0);
    const forecastRevenue = opportunities.filter(o => !['won', 'lost'].includes(o.status)).reduce((sum, o) => sum + Number(o.forecast_amount || o.amount), 0);
    
    const winRate = totalOpportunities > 0 ? (wonOpportunities / totalOpportunities) * 100 : 0;
    const conversionRate = qualifiedOpportunities > 0 ? (wonOpportunities / qualifiedOpportunities) * 100 : 0;
    const avgDealSize = wonOpportunities > 0 ? totalRevenue / wonOpportunities : 0;
    
    const totalExpenses = expenses.reduce((sum, e) => sum + Number(e.amount), 0);
    const profitMargin = totalRevenue > 0 ? ((totalRevenue - totalExpenses) / totalRevenue) * 100 : 0;
    
    return {
      totalOpportunities,
      wonOpportunities,
      lostOpportunities,
      qualifiedOpportunities,
      totalRevenue,
      forecastRevenue,
      winRate,
      conversionRate,
      avgDealSize,
      totalExpenses,
      profitMargin
    };
  }, [opportunities, expenses]);

  // Enhanced pipeline data
  const pipelineData = useMemo(() => [
    { 
      name: 'Leads', 
      value: opportunities.filter(o => o.status === 'lead').length,
      color: '#6366f1',
      amount: opportunities.filter(o => o.status === 'lead').reduce((sum, o) => sum + Number(o.amount), 0)
    },
    { 
      name: 'Qualified', 
      value: opportunities.filter(o => o.status === 'qualified').length,
      color: '#3b82f6',
      amount: opportunities.filter(o => o.status === 'qualified').reduce((sum, o) => sum + Number(o.amount), 0)
    },
    { 
      name: 'Proposal', 
      value: opportunities.filter(o => o.status === 'proposal').length,
      color: '#06b6d4',
      amount: opportunities.filter(o => o.status === 'proposal').reduce((sum, o) => sum + Number(o.amount), 0)
    },
    { 
      name: 'Negotiation', 
      value: opportunities.filter(o => o.status === 'negotiation').length,
      color: '#10b981',
      amount: opportunities.filter(o => o.status === 'negotiation').reduce((sum, o) => sum + Number(o.amount), 0)
    },
    { 
      name: 'Won', 
      value: metrics.wonOpportunities,
      color: '#22c55e',
      amount: metrics.totalRevenue
    },
  ], [opportunities, metrics]);

  // Revenue trend data
  const revenueTrendData = useMemo(() => {
    const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'];
    const baseRevenue = metrics.totalRevenue;
    
    return months.map((month, index) => ({
      month,
      revenue: Math.max(0, baseRevenue * (0.8 + Math.random() * 0.4)),
      target: Math.max(0, baseRevenue * (0.9 + Math.random() * 0.2)),
      actual: index < 5 ? Math.max(0, baseRevenue * (0.7 + Math.random() * 0.3)) : baseRevenue
    }));
  }, [metrics.totalRevenue]);

  // Enhanced sector data
  const sectorData = useMemo(() => {
    const sectors = opportunities.reduce((acc: any[], opp) => {
      const sector = opp.sector || 'Unknown';
      const existing = acc.find(s => s.name === sector);
      if (existing) {
        existing.value += Number(opp.amount);
        existing.count += 1;
        existing.won += opp.status === 'won' ? 1 : 0;
      } else {
        acc.push({ name: sector, value: Number(opp.amount), count: 1, won: opp.status === 'won' ? 1 : 0 });
      }
      return acc;
    }, []);
    
    return sectors.map(sector => ({
      ...sector,
      winRate: sector.count > 0 ? (sector.won / sector.count) * 100 : 0
    }));
  }, [opportunities]);

  // Enhanced activity data
  const { todaysActivities, upcomingFollowups, overdueActivities, recentActivities } = useMemo(() => {
    const now = new Date();
    
    const todaysActivities = activities
      .filter(a => isToday(new Date(a.start_time)))
      .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
      
    const upcomingFollowups = activities
      .filter(a => a.status === 'scheduled' && new Date(a.start_time) > now)
      .sort((a, b) => new Date(a.start_time).getTime() - new Date(b.start_time).getTime());
      
    const overdueActivities = activities
      .filter(a => a.status === 'scheduled' && isPast(new Date(a.start_time)))
      .slice(0, 5);
      
    const recentActivities = activities
      .filter(a => a.status === 'completed')
      .sort((a, b) => {
        const aTime = new Date(b.updated_at || b.created_at || Date.now()).getTime();
        const bTime = new Date(a.updated_at || a.created_at || Date.now()).getTime();
        return aTime - bTime;
      })
      .slice(0, 5);

    return {
      todaysActivities,
      upcomingFollowups,
      overdueActivities,
      recentActivities
    };
  }, [activities]);

  // Performance insights
  const insights = useMemo(() => {
    const insights = [];
    
    if (metrics.winRate > 30) {
      insights.push({ type: 'success', message: 'Great win rate! Keep up the excellent work.', icon: CheckCircle });
    } else if (metrics.winRate < 15) {
      insights.push({ type: 'warning', message: 'Win rate could be improved. Focus on qualification.', icon: AlertCircle });
    }
    
    if (metrics.profitMargin > 20) {
      insights.push({ type: 'success', message: 'Healthy profit margins detected.', icon: TrendingUp });
    }
    
    if (overdueActivities.length > 0) {
      insights.push({ type: 'error', message: `${overdueActivities.length} overdue activities need attention.`, icon: XCircle });
    }
    
    return insights;
  }, [metrics.winRate, metrics.profitMargin, overdueActivities.length]);

  const COLORS = ['#3b82f6', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#84cc16'];

  return (
    <div className="space-y-6 p-4 sm:p-6">
      {/* Enhanced Header */}
      <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4">
        <div className="space-y-2">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-purple-600 rounded-xl flex items-center justify-center">
              <Activity className="h-6 w-6 text-white" />
            </div>
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
                Dashboard
              </h1>
              <div className="flex items-center gap-2 text-sm text-muted-foreground">
                <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                <span>Live updates active</span>
                <span>•</span>
                <span>Last updated: {format(lastUpdated, 'MMM dd, HH:mm')}</span>
              </div>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Bell className="h-4 w-4" />
            <span>{notifications} notifications</span>
          </div>
          <Button 
            onClick={handleRefresh} 
            disabled={refreshing}
            className="flex items-center gap-2"
            variant="outline"
          >
            <RefreshCw className={`h-4 w-4 ${refreshing ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Insights Banner */}
      {insights.length > 0 && (
        <Card className="border-l-4 border-l-blue-500 bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-950/20 dark:to-purple-950/20">
          <CardContent className="p-4">
            <div className="flex items-start gap-3">
              <div className="p-1 bg-blue-100 dark:bg-blue-900 rounded-full">
                <Eye className="h-4 w-4 text-blue-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-sm mb-2">Performance Insights</h3>
                <div className="space-y-1">
                  {insights.map((insight, index) => {
                    const Icon = insight.icon;
                    return (
                      <div key={index} className="flex items-center gap-2 text-sm">
                        <Icon className={`h-4 w-4 ${
                          insight.type === 'success' ? 'text-green-600' :
                          insight.type === 'warning' ? 'text-yellow-600' : 'text-red-600'
                        }`} />
                        <span>{insight.message}</span>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Key Performance Indicators */}
      <div className="grid gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-4">
        <Card className={`transition-all duration-700 hover:shadow-lg hover:scale-[1.02] ${animateCards ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <div className="p-2 bg-gradient-to-r from-green-400 to-emerald-500 rounded-full">
              <DollarSign className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-green-600">
              ${metrics.totalRevenue.toLocaleString()}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-xs bg-green-100 text-green-700">
                <ArrowUpRight className="h-3 w-3 mr-1" />
                +12.5%
              </Badge>
              <p className="text-xs text-muted-foreground">vs last month</p>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              {metrics.wonOpportunities} deals won
            </div>
          </CardContent>
        </Card>

        <Card className={`transition-all duration-700 hover:shadow-lg hover:scale-[1.02] ${animateCards ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '100ms' }}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Win Rate</CardTitle>
            <div className="p-2 bg-gradient-to-r from-blue-400 to-indigo-500 rounded-full">
              <Target className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-blue-600">
              {metrics.winRate.toFixed(1)}%
            </div>
            <div className="mt-2">
              <Progress value={metrics.winRate} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">
                {metrics.wonOpportunities} of {metrics.totalOpportunities} deals won
              </p>
            </div>
          </CardContent>
        </Card>

        <Card className={`transition-all duration-700 hover:shadow-lg hover:scale-[1.02] ${animateCards ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '200ms' }}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Pipeline Value</CardTitle>
            <div className="p-2 bg-gradient-to-r from-purple-400 to-pink-500 rounded-full">
              <TrendingUp className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-purple-600">
              ${metrics.forecastRevenue.toLocaleString()}
            </div>
            <div className="flex items-center gap-2 mt-2">
              <Badge variant="secondary" className="text-xs bg-purple-100 text-purple-700">
                {metrics.qualifiedOpportunities} active deals
              </Badge>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              Avg: ${(metrics.forecastRevenue / Math.max(metrics.qualifiedOpportunities, 1)).toLocaleString()}
            </div>
          </CardContent>
        </Card>

        <Card className={`transition-all duration-700 hover:shadow-lg hover:scale-[1.02] ${animateCards ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'}`} style={{ transitionDelay: '300ms' }}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium">Conversion Rate</CardTitle>
            <div className="p-2 bg-gradient-to-r from-orange-400 to-red-500 rounded-full">
              <Zap className="h-4 w-4 text-white" />
            </div>
          </CardHeader>
          <CardContent>
            <div className="text-2xl sm:text-3xl font-bold text-orange-600">
              {metrics.conversionRate.toFixed(1)}%
            </div>
            <div className="mt-2">
              <Progress value={metrics.conversionRate} className="h-2" />
              <p className="text-xs text-muted-foreground mt-1">Qualified to won</p>
            </div>
            <div className="mt-2 text-xs text-muted-foreground">
              Avg deal: ${metrics.avgDealSize.toLocaleString()}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Charts Section */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Revenue Trend with enhanced styling */}
        <Card className="transition-all duration-700 hover:shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Activity className="h-5 w-5 text-blue-600" />
              Revenue Trend & Targets
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <AreaChart data={revenueTrendData}>
                <defs>
                  <linearGradient id="colorRevenue" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                  </linearGradient>
                  <linearGradient id="colorTarget" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#ef4444" stopOpacity={0.2}/>
                    <stop offset="95%" stopColor="#ef4444" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <XAxis dataKey="month" />
                <YAxis />
                <Tooltip 
                  formatter={(value, name) => [`$${Number(value).toLocaleString()}`, name]}
                  labelStyle={{ color: '#374151' }}
                />
                <Area 
                  type="monotone" 
                  dataKey="revenue" 
                  stroke="#3b82f6" 
                  fillOpacity={1} 
                  fill="url(#colorRevenue)" 
                  strokeWidth={2}
                />
                <Line 
                  type="monotone" 
                  dataKey="target" 
                  stroke="#ef4444" 
                  strokeDasharray="5 5"
                  strokeWidth={2}
                  dot={{ fill: '#ef4444', strokeWidth: 2, r: 4 }}
                />
              </AreaChart>
            </ResponsiveContainer>
          </CardContent>
        </Card>

        {/* Enhanced Pipeline Funnel */}
        <Card className="transition-all duration-700 hover:shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-green-600" />
              Sales Pipeline
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={300}>
              <BarChart data={pipelineData} layout="horizontal">
                <XAxis type="number" />
                <YAxis dataKey="name" type="category" width={80} />
                <Tooltip 
                  formatter={(value, name) => [value, name === 'value' ? 'Opportunities' : 'Value']}
                  labelFormatter={(label) => `Stage: ${label}`}
                />
                <Bar dataKey="value" fill="#3b82f6" radius={[0, 4, 4, 0]}>
                  {pipelineData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
            <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
              {pipelineData.map((stage, index) => (
                <div key={index} className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: stage.color }} />
                  <span className="text-muted-foreground">{stage.name}: {stage.value}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Advanced Metrics Section */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Revenue by Sector with enhanced data */}
        <Card className="transition-all duration-700 hover:shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Star className="h-5 w-5 text-yellow-600" />
              Revenue by Sector
            </CardTitle>
          </CardHeader>
          <CardContent>
            <ResponsiveContainer width="100%" height={250}>
              <PieChart>
                <Pie
                  data={sectorData}
                  cx="50%"
                  cy="50%"
                  labelLine={false}
                  label={(entry) => entry.name.length > 8 ? entry.name.substring(0, 8) + '...' : entry.name}
                  outerRadius={60}
                  fill="#8884d8"
                  dataKey="value"
                >
                  {sectorData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                  ))}
                </Pie>
                <Tooltip formatter={(value) => `$${Number(value).toLocaleString()}`} />
              </PieChart>
            </ResponsiveContainer>
            <div className="mt-4 space-y-2">
              {sectorData.slice(0, 3).map((sector, index) => (
                <div key={index} className="flex justify-between items-center text-xs">
                  <span className="text-muted-foreground">{sector.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">${sector.value.toLocaleString()}</span>
                    <Badge variant="outline" className="text-xs">
                      {sector.winRate.toFixed(0)}% win
                    </Badge>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Today's Activities with enhanced styling */}
        <Card className="transition-all duration-700 hover:shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Calendar className="h-5 w-5 text-blue-600" />
              Today's Schedule
              <Badge variant="outline" className="ml-auto">
                {todaysActivities.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 max-h-64 overflow-y-auto">
              {todaysActivities.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Calendar className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No activities scheduled for today</p>
                </div>
              ) : (
                todaysActivities.map((activity, index) => (
                  <div key={activity.id} className={`flex items-start gap-3 rounded-lg border p-3 transition-all duration-300 hover:shadow-sm hover:bg-muted/50 ${animateCards ? 'translate-x-0 opacity-100' : 'translate-x-4 opacity-0'}`} style={{ transitionDelay: `${400 + index * 50}ms` }}>
                    <div className="mt-1 h-2 w-2 rounded-full bg-blue-500 flex-shrink-0" />
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(activity.start_time), 'HH:mm')} • {activity.type}
                      </p>
                      {activity.contact && (
                        <p className="text-xs text-muted-foreground truncate">
                          {activity.contact.first_name} {activity.contact.last_name}
                        </p>
                      )}
                    </div>
                    <Badge 
                      variant={activity.status === 'completed' ? 'default' : 'secondary'} 
                      className="text-xs"
                    >
                      {activity.status}
                    </Badge>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Enhanced Quick Stats */}
        <Card className="transition-all duration-700 hover:shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Eye className="h-5 w-5 text-purple-600" />
              Performance Metrics
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-2 rounded-lg bg-muted/50">
                <span className="text-sm text-muted-foreground">Avg Deal Size</span>
                <span className="font-bold text-green-600">${metrics.avgDealSize.toLocaleString()}</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-muted/50">
                <span className="text-sm text-muted-foreground">Profit Margin</span>
                <span className="font-bold text-blue-600">{metrics.profitMargin.toFixed(1)}%</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-muted/50">
                <span className="text-sm text-muted-foreground">Total Contacts</span>
                <span className="font-bold">{contacts.length}</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-muted/50">
                <span className="text-sm text-muted-foreground">Companies</span>
                <span className="font-bold">{companies.length}</span>
              </div>
              <div className="flex justify-between items-center p-2 rounded-lg bg-muted/50">
                <span className="text-sm text-muted-foreground">Total Expenses</span>
                <span className="font-bold text-red-600">${metrics.totalExpenses.toLocaleString()}</span>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Enhanced Recent Activities & Opportunities */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Recent Activities */}
        <Card className="transition-all duration-700 hover:shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Clock className="h-5 w-5 text-green-600" />
              Recent Activities
              <Badge variant="outline" className="ml-auto">
                {recentActivities.length}
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {recentActivities.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  <Clock className="h-8 w-8 mx-auto mb-2 opacity-50" />
                  <p className="text-sm">No recent activities</p>
                </div>
              ) : (
                recentActivities.map((activity) => (
                  <div key={activity.id} className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors">
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium truncate">{activity.title}</p>
                      <p className="text-xs text-muted-foreground">
                        {format(new Date(activity.updated_at || activity.created_at || Date.now()), 'MMM dd, HH:mm')} • {activity.type}
                      </p>
                    </div>
                    <div className="flex items-center gap-2">
                      <CheckCircle className="h-4 w-4 text-green-500" />
                      <Badge variant="default" className="text-xs">
                        Completed
                      </Badge>
                    </div>
                  </div>
                ))
              )}
            </div>
          </CardContent>
        </Card>

        {/* Top Opportunities with enhanced styling */}
        <Card className="transition-all duration-700 hover:shadow-lg">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <Target className="h-5 w-5 text-orange-600" />
              Top Opportunities
              <Badge variant="outline" className="ml-auto">
                Hot Deals
              </Badge>
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3">
              {opportunities
                .filter(o => !['won', 'lost'].includes(o.status))
                .sort((a, b) => Number(b.amount) - Number(a.amount))
                .slice(0, 5)
                .map((opp, index) => (
                  <div key={opp.id} className="flex items-center justify-between rounded-lg border p-3 hover:bg-muted/50 transition-colors group">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2 mb-1">
                        <p className="text-sm font-medium truncate">{opp.title}</p>
                        <Badge 
                          variant={opp.priority === 'high' ? 'destructive' : opp.priority === 'medium' ? 'default' : 'secondary'}
                          className="text-xs"
                        >
                          {opp.priority}
                        </Badge>
                      </div>
                      <div className="flex items-center gap-2 text-xs text-muted-foreground">
                        <p className="truncate">{opp.company?.name}</p>
                        <span>•</span>
                        <p>{opp.probability}% chance</p>
                      </div>
                    </div>
                    <div className="text-right ml-2">
                      <p className="text-sm font-bold text-green-600">${Number(opp.amount).toLocaleString()}</p>
                      <div className="flex items-center gap-1">
                        <div className="w-8 h-1 bg-gray-200 rounded-full">
                          <div 
                            className="h-1 bg-blue-500 rounded-full" 
                            style={{ width: `${opp.probability}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Overdue Activities Alert */}
      {overdueActivities.length > 0 && (
        <Card className="border-l-4 border-l-red-500 bg-red-50 dark:bg-red-950/20">
          <CardHeader>
            <CardTitle className="flex items-center gap-2 text-red-700 dark:text-red-400">
              <XCircle className="h-5 w-5" />
              Overdue Activities ({overdueActivities.length})
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {overdueActivities.map((activity) => (
                <div key={activity.id} className="flex items-center justify-between p-2 rounded bg-red-100 dark:bg-red-900/30">
                  <div>
                    <p className="text-sm font-medium">{activity.title}</p>
                    <p className="text-xs text-muted-foreground">
                      Due: {format(new Date(activity.start_time), 'MMM dd, HH:mm')}
                    </p>
                  </div>
                  <Badge variant="destructive">Overdue</Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}
    </div>
  );
}
