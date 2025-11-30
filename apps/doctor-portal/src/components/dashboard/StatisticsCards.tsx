'use client';

import { Users, Video, Clock, TrendingUp, Calendar, CheckCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

interface Statistic {
  id: string;
  label: string;
  value: string | number;
  change?: number; // percentage change
  changeLabel?: string;
  icon: 'users' | 'video' | 'clock' | 'calendar' | 'check';
  trend?: 'up' | 'down' | 'neutral';
}

interface StatisticsCardsProps {
  statistics: Statistic[];
}

export function StatisticsCards({ statistics }: StatisticsCardsProps) {
  const getIcon = (iconName: string) => {
    switch (iconName) {
      case 'users':
        return Users;
      case 'video':
        return Video;
      case 'clock':
        return Clock;
      case 'calendar':
        return Calendar;
      case 'check':
        return CheckCircle;
      default:
        return Users;
    }
  };

  const getTrendColor = (trend?: string) => {
    switch (trend) {
      case 'up':
        return 'text-success-600';
      case 'down':
        return 'text-error-600';
      default:
        return 'text-secondary-600';
    }
  };

  const getTrendIcon = (trend?: string) => {
    if (trend === 'up' || trend === 'down') {
      return TrendingUp;
    }
    return null;
  };

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 lg:gap-6">
      {statistics.map((stat) => {
        const Icon = getIcon(stat.icon);
        const TrendIcon = getTrendIcon(stat.trend);
        const trendColor = getTrendColor(stat.trend);

        return (
          <div
            key={stat.id}
            className="bg-white rounded-xl shadow-soft border border-secondary-200 p-6 hover:shadow-medium transition-shadow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="p-3 bg-primary-50 rounded-lg">
                <Icon className="h-6 w-6 text-primary-600" />
              </div>
              {stat.change !== undefined && TrendIcon && (
                <div className={cn('flex items-center gap-1', trendColor)}>
                  <TrendIcon className={cn('h-4 w-4', stat.trend === 'down' && 'rotate-180')} />
                  <span className="text-sm font-medium">{Math.abs(stat.change)}%</span>
                </div>
              )}
            </div>

            <div>
              <p className="text-sm font-medium text-secondary-600 mb-1">{stat.label}</p>
              <p className="text-3xl font-bold text-secondary-900 mb-2">{stat.value}</p>
              {stat.changeLabel && <p className="text-xs text-secondary-500">{stat.changeLabel}</p>}
            </div>
          </div>
        );
      })}
    </div>
  );
}
